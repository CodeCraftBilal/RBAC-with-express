import { UserModel } from "../models/user.model.js";
import { hash } from 'bcrypt';
import type { Role } from "../types/user.types.js";

export async function createUser(name:string, email: string, password: string, role: Role) {
    const hashedPassword = await hash(password, 10)

    const user = await UserModel.insertOne({name, email, hashedPassword, role});

    return user
}

export async function findUserByEmail(email: string) {
    const user = await UserModel.findOne({
        email
    })

    return user;
}