import{ config } from "../config.js";
import { Request, Response } from "express";
import { ForbiddenError } from "../errors.js";
import { deleteAllUsers } from "../db/queries/users.js";


export function handlerMetrics(req: Request, res:Response){
    res.set("Content-Type", "text/html; charset=utf-8");
    res.send(`
<html>
  <body>
    <h1>Welcome, Chirpy Admin</h1>
    <p>Chirpy has been visited ${config.api.fileServerHits} times!</p>
  </body>
</html>
`);
}

export async function handlerReset(req: Request, res: Response) {
  if (config.api.platform !== "dev"){
    throw new ForbiddenError("Reset is forbidden outside of dev environment")
  }
  await deleteAllUsers()

  config.api.fileServerHits = 0;
  res.sendStatus(200);


}