import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();
const SECRET = process.env.JWT_SECRET;

if (!SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables');
}

export function generateToken(userId: number) {
    return jwt.sign({ userId }, SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string) {
    return jwt.verify(token, SECRET);
}

export default {
    generateToken,
    verifyToken,
};