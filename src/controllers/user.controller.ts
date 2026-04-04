import { Request, Response } from "express";
import { Persistence } from "../persistence/persistence";
import { User, USER_QUERIES } from "../models/user";

export const getUserProfile = async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId;
        console.log(userId);
        const user = await Persistence.selectEntityByNamedQuery<User>(
            USER_QUERIES.SELECT_BY_USER_ID,
            [userId]
        );
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Failed to get user profile' });
    }
}