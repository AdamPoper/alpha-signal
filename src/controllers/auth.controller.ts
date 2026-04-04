

import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { Persistence } from '../persistence/persistence';
import { User, USER_QUERIES, USER_TABLE_NAME } from '../models/user';
import jwt, { generateToken } from '../services/jwt.service';
import { createEntity } from '../util/util';
import {OAuth2Client} from 'google-auth-library';
import dotenv from 'dotenv';

dotenv.config();

const oAuth2Client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const register = async (req: Request, res: Response) => {
    try {
        const { username, password, first_name, last_name, google_id } = req.body;

        // Validate required fields
        if (!username || !password || !first_name || !last_name) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const existingUser = await Persistence.selectEntityByNamedQuery<User>(
            USER_QUERIES.SELECT_BY_USERNAME,
            [username]
        ).then(user => user)
        .catch(error => {
            console.error('Error querying for existing user:', error);
            throw error;
        });

        if (existingUser) {
            return res.status(409).json({ error: 'Username already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = createEntity<User>({
            username,
            password: hashedPassword,
            first_name,
            last_name,
            full_name: `${first_name.trim()} ${last_name.trim()}`,
            google_id: google_id || null,
        });

        // Persist to database
        const [result] = await Persistence.persistEntity<User>(USER_TABLE_NAME, user)
            .then(result => result)
            .catch(error => {
                console.error('Error inserting user into database:', error);
                throw error;
            });
        const userId = result.insertId;

        const token = jwt.generateToken(userId);

        res.status(201).json({ message: 'User registered successfully', jwt: token });
    } catch (error) {
        res.status(500).json({ error: 'Registration failed' });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        // Validate required fields
        if (!username || !password) {
            return res.status(400).json({ error: 'Missing username or password' });
        }

        const user = await Persistence.selectEntityByNamedQuery<User>(
            USER_QUERIES.SELECT_BY_USERNAME,
            [username]
        );

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Compare passwords
        const passwordMatch = await bcrypt.compare(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.generateToken(user.id);

        res.status(200).json({ message: 'Login successful', jwt: token, user });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
};

export const googleAuthenticate = async (req: Request, res: Response) => {
    try {
        const { token } = req.body;

        const ticket = await oAuth2Client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload || !payload.email) {
            return res.status(400).send('Invalid Google token');
        }

        const email = payload.email;
        const name = payload.name;
        const firstName = payload.given_name;
        const lastName = payload.family_name;
        const googleId = payload.sub;

        console.log('Google auth payload:', payload);

        // If the user has previously logged in with Google, their username will be their email.
        let user = await Persistence.selectEntityByNamedQuery<User>(
            USER_QUERIES.SELECT_BY_USERNAME,
            [email]
        );

        if (!user) {
            user = await createEntity<User>({
                username: email,
                password: null, // No password since it's Google auth
                first_name: firstName || '',
                last_name: lastName || '',
                full_name: name || '',
                google_id: googleId,
            });

            const [result] = await Persistence.persistEntity<User>(USER_TABLE_NAME, user);
            user.id = result.insertId;
        }

        const jwt = generateToken(user.id);

        res.json({ message: 'Successfully authenticated with Google', token: jwt });
    } catch (err) {
        console.error(err);
        res.status(401).send('Google auth failed');
    }
}