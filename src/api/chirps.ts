import { Request, Response } from "express";
import { createChirp, getChirps, getChirp } from "../db/queries/chirps.js";
import { BadRequestError, NotFoundError } from "../errors.js";



export async function handlerCreateChirp(req:Request, res: Response) {
    const body = req.body.body;
    const userId = req.body.userId;

  if (typeof body !== "string"){
    return res.status(400).json({ error: "Something went wrong" });
  }
  else if (body.length > 140){
    throw new BadRequestError("Chirp is too long. Max length is 140");
  }
  else {
    const badWords = ["kerfuffle", "sharbert", "fornax"];
    const words = body.split(" ");
    const lowerWords = body.toLowerCase().split(" ");

    for (let i = 0; i < lowerWords.length; i++) {
      if (badWords.includes(lowerWords[i])){
        words[i] = "****";
      }
    }
    const cleanText = words.join(" ")
    const chirp = await createChirp({body:cleanText, userId});
    res.status(201).json(chirp);
  }
}


export async function handlerGetChirps(req: Request, res: Response) {
  const chirps = await getChirps();
  res.status(200).json(chirps);
}


export async function handlerGetChirp(req: Request, res: Response) {
  const chirpId = req.params.chirpId;

  if (typeof chirpId !== "string") {
      throw new BadRequestError("Invalid chirp ID");
  }
  const chirp = await getChirp(chirpId);

  if (!chirp) {
      throw new NotFoundError("Chirp not found");
  }

  res.status(200).json(chirp);
}