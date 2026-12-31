import { db } from "../index.js";
import { refreshTokens, NewRefreshToken } from "../schema.js";



export async function createRefreshToken(token: NewRefreshToken) {
    const [result] = await db
    .insert(refreshTokens)
    .values(token)
    .onConflictDoNothing()
    .returning();
    return result;
}