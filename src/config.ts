import { Request, Response, NextFunction } from "express";
import type { MigrationConfig } from "drizzle-orm/migrator";




const migrationConfig: MigrationConfig = {
  migrationsFolder: "./src/db/migrations",
};
process.loadEnvFile();


type APIConfig = {
  fileServerHits: number;
  port: number;
  platform: string;
  jwtSecret: string;
};


type DBConfig = {
  url: string;
  migrationConfig: MigrationConfig;
};


export const config: { api: APIConfig; db: DBConfig } = {
  api: {
    fileServerHits: 0,
    port: Number(envOrThrow("PORT")),
    platform: envOrThrow("PLATFORM"),
    jwtSecret: envOrThrow("JWT_SECRET")
  },
  db: {
    url: envOrThrow("DB_URL"),
    migrationConfig: migrationConfig,
  },
};


export function middlewareMetricsInc(
  req: Request,
  res: Response,
  next: NextFunction,
) {
    config.api.fileServerHits += 1;
    next();
}


function envOrThrow(key: string): string{
  if (process.env[key] === undefined){
    throw new Error("process.env[key] dont existe")
  }
  return process.env[key];
}
