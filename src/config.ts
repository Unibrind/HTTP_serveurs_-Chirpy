process.env.DB_URL
import { Request, Response, NextFunction } from "express";



process.loadEnvFile();

type APIConfig = {
  fileServerHits: number,
  dbURL: string;
};

export const config: APIConfig = {
    fileServerHits: 0,
    dbURL: envOrThrow("DB_URL")
};

export function middlewareMetricsInc(
  req: Request,
  res: Response,
  next: NextFunction,
) {
    config.fileServerHits += 1;
    next();
}


function envOrThrow(key: string): string{
  if (process.env[key] === undefined){
    throw new Error("process.env[key] dont existe")
  }
  return process.env[key];
}