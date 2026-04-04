import { RowDataPacket } from "mysql2";
import GenericEntity from "./generic-entity";

export const USER_TABLE_NAME = 'user_info';

export interface User extends GenericEntity, RowDataPacket {
    id: number;
    username: string;
    password: string;
    google_id?: string;
    first_name: string;
    last_name: string;
    full_name: string;
    created_at: number;
}

export const USER_QUERIES = {
    SELECT_BY_USERNAME: `SELECT * FROM ${USER_TABLE_NAME} WHERE username = ?;`,
    SELECT_BY_USER_ID: `SELECT * FROM ${USER_TABLE_NAME} WHERE id = ?;`,
    SELECT_BY_GOOGLE_ID: `SELECT * FROM ${USER_TABLE_NAME} WHERE google_id = ?;`,
};