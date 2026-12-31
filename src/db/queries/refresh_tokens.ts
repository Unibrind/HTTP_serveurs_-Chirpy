import { db } from "../index.js";
import { eq, and, gt, isNull } from "drizzle-orm";
import { refreshTokens, NewRefreshToken, users  } from "../schema.js";



export async function createRefreshToken(token: NewRefreshToken) {
    const [result] = await db
    .insert(refreshTokens)
    .values(token)
    .onConflictDoNothing()
    .returning();
    return result;
}


export async function userForRefreshToken(token: string) {
    const [result] = await db
        .select()
        .from(refreshTokens)
        .innerJoin(users, eq(refreshTokens.userId, users.id))
        .where(
            and(
                eq(refreshTokens.token, token),
                gt(refreshTokens.expiresAt, new Date()),
                isNull(refreshTokens.revokedAt)
            )
        );

    return result;
}


export async function revokeRefreshToken(token: string) {
    await db
        .update(refreshTokens)
        .set({
            revokedAt: new Date(),
            updatedAt: new Date()
        })
        .where(
            eq(refreshTokens.token, token)
        );
}