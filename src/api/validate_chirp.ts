import { Request, Response } from "express";
import { BadRequestError } from "../errors.js";

export async function handlerValidateChirp(req:Request, res:Response){
  const body = req.body.body;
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
    return res.status(200).json({ "cleanedBody": words.join(" ") });
  }
}