import { Request, Response } from "express";

export function handlerValidateChirp(req:Request, res:Response){
  const body = req.body.body;
  if (typeof body !== "string"){
    return res.status(400).json({ error: "Something went wrong" });
  }
  else if (body.length > 140){
    return res.status(400).json({ error: "Chirp is too long" });
  }
  else {
    return res.status(200).json({ "valid": true });
  }
}