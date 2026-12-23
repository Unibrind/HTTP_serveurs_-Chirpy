import { Request, Response, NextFunction } from "express";

type APIConfig = {
  fileServerHits: number;
};

export const config: APIConfig = {
    fileServerHits: 0,
};

export function middlewareMetricsInc(
  req: Request,
  res: Response,
  next: NextFunction,
) {
    config.fileServerHits += 1;
    next();
}
