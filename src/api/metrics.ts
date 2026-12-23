import{ config } from "../config.js";
import { Request, Response } from "express";

export function handlerMetrics(req: Request, res:Response){
    res.send(`Hits: ${config.fileServerHits}`);
}

export function handlerReset(req: Request, res: Response) {
    config.fileServerHits = 0;
    res.sendStatus(200);
}