import { Request, Response } from "express";
import { createChirp, getChirps, getChirp, deleteChirp } from "../db/queries/chirps.js";
import { BadRequestError, NotFoundError, UnauthorizedError, ForbiddenError } from "../errors.js";
import { getBearerToken, validateJWT } from "../auth.js";
import { config } from "../config.js";


export async function handlerCreateChirp(req:Request, res: Response) {
  const body = req.body.body;
  let userId: string;

  try {
      const token = getBearerToken(req);
      userId = validateJWT(token, config.api.jwtSecret);
  } catch (error) {
      throw new UnauthorizedError("Invalid token");
  }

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


export async function handlerDeleteChirp(req: Request, res: Response) {

  const chirpId = req.params.chirpId;
  if (typeof chirpId !== "string"){
    throw new BadRequestError("Invalid chirp ID");
  }

  let userId: string;
  try {
      const token = getBearerToken(req);
      userId = validateJWT(token, config.api.jwtSecret);
  } catch (error) {
      throw new UnauthorizedError("Invalid token");
  }

  const chirp = await getChirp(chirpId);
  if (!chirp) {
      throw new NotFoundError("Chirp not found");
  }

  if (chirp.userId !== userId) {
      throw new ForbiddenError("You are not the author of this chirp");
  }

  await deleteChirp(chirpId);
  res.status(204).send();
}