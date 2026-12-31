import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { randomBytes } from "crypto";
import { UnauthorizedError } from "./errors.js";
import type { JwtPayload } from "jsonwebtoken";
import type { Request } from "express";




export async function hashPassword(password: string): Promise<string> {
    return await argon2.hash(password);
}


export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
    return await argon2.verify(hash, password);
}



type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;
export function makeJWT(userID: string, expiresIn: number, secret: string): string{
    const iat = Math.floor(Date.now() / 1000);
    const payload = {
        iss: "chirpy",
        sub: userID,
        iat: iat,
        exp: iat + expiresIn
    }
    return jwt.sign(payload, secret)
}


export function validateJWT(tokenString: string, secret: string): string {
    let decodedPayload: JwtPayload | string;

    try {
        decodedPayload = jwt.verify(tokenString, secret);
    } catch (error) {
        throw new UnauthorizedError("Invalid token");
    }

    if (typeof decodedPayload === "string") {
        throw new UnauthorizedError("Invalid token");
    }

    if (!decodedPayload.sub) {
        throw new UnauthorizedError("Token payload is missing the user ID");
    }

    return decodedPayload.sub;
}


export function extractBearerToken(authorization: string | undefined): string {
    if (!authorization){
        throw new UnauthorizedError("Authorization header is required");
    }

    if (!authorization.startsWith("Bearer ")){
        throw new UnauthorizedError("Invalid authorization header");
    }

    const token = authorization.slice(7).trim();
    if(!token){
        throw new UnauthorizedError("Invalid Token")
    }
    return token;
}


export function getBearerToken(req: Request): string{
    const header = req.get("Authorization");
    return extractBearerToken(header);
}


export function makeRefreshToken(): string {
    const hexEncoded = randomBytes(32).toString("hex");
    return hexEncoded;
}