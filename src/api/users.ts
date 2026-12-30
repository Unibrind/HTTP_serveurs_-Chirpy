import { Request, Response } from "express";
import { createUser, getUserByEmail } from "../db/queries/users.js";
import { hashPassword, checkPasswordHash,makeJWT } from "../auth.js";
import { User } from "../db/schema.js";
import { UnauthorizedError } from "../errors.js";
import { config } from "../config.js";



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



type LoginResponse = UserResponse & {
    token: string;
};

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


    let expiresInSeconds = req.body.expiresInSeconds;
    if (expiresInSeconds === undefined){
        expiresInSeconds = 3600;
    } else {
         expiresInSeconds = Math.min(expiresInSeconds, 3600);
    }


    const JWT = makeJWT(user.id, expiresInSeconds, config.api.jwtSecret);
    const userResponse: LoginResponse = {
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
        token: JWT
    };
    res.status(200).json(userResponse);
}