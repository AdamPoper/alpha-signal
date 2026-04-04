

import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { Persistence } from '../persistence/persistence';
import { User, USER_QUERIES, USER_TABLE_NAME } from '../models/user';
import jwt from '../services/jwt.service';
import { createEntity } from '../util/util';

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

        res.status(200).json({ message: 'Login successful', jwt: token });
    } catch (error) {
        res.status(500).json({ error: 'Login failed' });
    }
};