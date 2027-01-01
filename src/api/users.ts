import { Request, Response } from "express";
import { createUser, getUserByEmail, updateUser } from "../db/queries/users.js";
import { hashPassword, checkPasswordHash, makeJWT, makeRefreshToken, getBearerToken, validateJWT } from "../auth.js";
import { User } from "../db/schema.js";
import { UnauthorizedError } from "../errors.js";
import { config } from "../config.js";
import { createRefreshToken, userForRefreshToken, revokeRefreshToken } from "../db/queries/refresh_tokens.js";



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
        email: user.email,
        isChirpyRed: user.isChirpyRed,
    };

    res.status(201).json(userResponse);
}



type LoginResponse = UserResponse & {
    token: string;
    refreshToken: string;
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

    const JWT = makeJWT(user.id, 3600, config.api.jwtSecret);
    const refreshToken = makeRefreshToken();
    const expiresAt = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
    await createRefreshToken({
        token: refreshToken,
        userId: user.id,
        expiresAt: expiresAt,
        revokedAt: null
    })

    const userResponse: LoginResponse = {
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
        token: JWT,
        refreshToken: refreshToken,
        isChirpyRed: user.isChirpyRed,
    };
    res.status(200).json(userResponse);
}


export async function handlerRefresh(req: Request, res: Response) {
    const token = getBearerToken(req);
    const user = await userForRefreshToken(token);
    if (!user){
        throw new UnauthorizedError("Invalid refresh token");
    }
    const JWT = makeJWT(user.users.id, 3600, config.api.jwtSecret);

    res.status(200).json({ token: JWT });
}


export async function handlerRevoke(req: Request, res: Response) {
    const token = getBearerToken(req);
    await revokeRefreshToken(token);
    res.sendStatus(204);
}


export async function handlerUpdateUser(req: Request, res: Response) {
    const token = getBearerToken(req);
    const userId = validateJWT(token, config.api.jwtSecret);
    const email = req.body.email;
    const password = req.body.password;
    const hashedPassword = await hashPassword(password);
    const user = await updateUser(userId, email, hashedPassword);

    const userResponse = {
        id: user.id,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        email: user.email,
        isChirpyRed: user.isChirpyRed,
    }
    res.status(200).json(userResponse);
}