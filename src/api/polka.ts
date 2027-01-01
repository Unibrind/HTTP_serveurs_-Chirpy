import { Request, Response } from "express";
import { upgradeUser } from "../db/queries/users.js";
import { NotFoundError } from "../errors.js";


export async function handlerPolkaWebhook(req: Request, res: Response) {
    if (req.body.event !== "user.upgraded") {
        res.status(204).send();
        return;
    }

    const userId = req.body.data.userId;
    const user = await upgradeUser(userId);
    if (!user) {
        throw new NotFoundError("User not found");
    }
    
    res.status(204).send();
}