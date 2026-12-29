import { Request, Response } from "express";
import { createUser, getUserByEmail } from "../db/queries/users.js";
import { hashPassword, checkPasswordHash } from "../auth.js";
import { User } from "../db/schema.js";
import { UnauthorizedError } from "../errors.js";


type UserResponse = Omit<User, "hashedPassword">;
export async function handlerCreateUser(req:Request, res: Response) {
    const email = req.body.email;
    const password = req.body.password;
    const hashedPassword = await hashPassword(password);

    const user = await createUser({ 
        email: email,
        hashedPassword: hashedPassword
     });
    const userResponse: UserResponse = {
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email
    };

    res.status(201).json(userResponse);
}


export async function handlerLogin(req: Request, res: Response) {
    const email = req.body.email;
    const password = req.body.password;
    const user = await getUserByEmail(email);
    if (!user) {
        throw new UnauthorizedError("Incorrect email or password");
    }

    const passwordMatch = await checkPasswordHash(password, user.hashedPassword);
    if (!passwordMatch) {
        throw new UnauthorizedError("Incorrect email or password");
    }

    const userResponse: UserResponse = {
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email
    };
    res.status(200).json(userResponse);
}