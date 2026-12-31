import express from "express";
import "./db/migrate.js";
import { handlerReadiness } from "./api/readiness.js";
import { middlewareLogResponse, errorHandler } from "./middleware.js";
import { middlewareMetricsInc, config } from "./config.js";
import { handlerMetrics, handlerReset } from "./api/metrics.js";
import { handlerCreateUser, handlerLogin, handlerRefresh, handlerRevoke } from "./api/users.js";
import { handlerCreateChirp, handlerGetChirps, handlerGetChirp } from "./api/chirps.js";





const app = express();

app.use(middlewareLogResponse);
app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));
app.use(express.json());
app.get("/api/healthz", handlerReadiness);
app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", handlerReset);
app.post("/api/chirps", handlerCreateChirp);
app.get("/api/chirps", handlerGetChirps);
app.get("/api/chirps/:chirpId", handlerGetChirp);
app.post("/api/users", handlerCreateUser);
app.post("/api/login", handlerLogin);
app.post("/api/refresh", handlerRefresh);
app.post("/api/revoke", handlerRevoke);
app.use(errorHandler);

app.listen(config.api.port, () => {
  console.log(`Server is running at http://localhost:${config.api.port}`);
});
