import { RowDataPacket } from "mysql2";
import GenericEntity from "./generic-entity";

export const USER_TABLE_NAME = 'user';

export interface User extends GenericEntity, RowDataPacket {
    id: number;
    username: string;
    password: string;
    google_id: string;
    first_name: string;
    last_name: string;
}