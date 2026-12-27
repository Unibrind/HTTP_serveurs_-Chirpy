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