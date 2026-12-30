import { describe, it, expect, beforeAll } from "vitest";
import { makeJWT, validateJWT, hashPassword, checkPasswordHash, extractBearerToken } from "./auth.js";
import { BadRequestError } from "./errors.js";



describe("Password Hashing", () => {
    const password1 = "correctPassword123!";
    const password2 = "anotherPassword456!";
    let hash1: string;
    let hash2: string;

    beforeAll(async () => {
        hash1 = await hashPassword(password1);
        hash2 = await hashPassword(password2);
    });

    it("should return true for the correct password", async () => {
        const result = await checkPasswordHash(password1, hash1);
        expect(result).toBe(true);
    });

    it("should return false for an incorrect password", async() => {
        const result = await checkPasswordHash(password2, hash1);
        expect(result).toBe(false);
    });
});


describe("JWT", () => {
    const userID = "user-123";
    const secret = "test-secret";
    
    it("Vérifier que le résultat correspond", () => {
        const token = makeJWT(userID, 60, secret);
        const result = validateJWT(token, secret);
        expect(result).toBe(userID);
    });

    it("Vérifier que cet appel déclenche une erreur", () => {
        const token = makeJWT(userID, 60, secret);
        expect(() => validateJWT(token, "wrong-secret")).toThrow();
    });

    it("vérifier que les tokens expirés sont rejetés", () => {
        const token = makeJWT(userID, -1, secret);
        expect(() => validateJWT(token, secret)).toThrow();
    });
});



describe("Bearer Token", () => {
    const authorization = "Bearer abc123";
    
    it("Vérifier que le résultat correspond", () => {
        const token  = extractBearerToken(authorization);
        expect(token).toBe("abc123");
    });

    it("Vérifier que cet appel déclenche une erreur", () => {
        expect(() => extractBearerToken(undefined)).toThrow(BadRequestError);;
    });

    it("Vérifier que cet appel déclenche une erreur", () => {
        expect(() => extractBearerToken("Basic abc123")).toThrow(BadRequestError);;
    });
});