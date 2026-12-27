import { Request, Response, NextFunction } from "express";

export function middlewareLogResponse(
  req: Request,
  res: Response,
  next: NextFunction
) {
    res.on("finish", () => {
        if (res.statusCode >= 400 ){
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`)
        }
    });
    next();
}


export function errorHandler(err:Error, req:Request, res:Response, next:NextFunction) {
    console.log(err);
    res.status(500).json({
        error: "Something went wrong on our end"
    });
}