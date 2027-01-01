import "./db/migrate.js";
import express from "express";
import { handlerPolkaWebhook } from "./api/polka.js";
import { handlerReadiness } from "./api/readiness.js";
import { middlewareMetricsInc, config } from "./config.js";
import { handlerMetrics, handlerReset } from "./api/metrics.js";
import { middlewareLogResponse, errorHandler } from "./middleware.js";
import { handlerCreateChirp, handlerGetChirps, handlerGetChirp, handlerDeleteChirp } from "./api/chirps.js";
import { handlerCreateUser, handlerLogin, handlerRefresh, handlerRevoke, handlerUpdateUser } from "./api/users.js";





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
app.delete("/api/chirps/:chirpId", handlerDeleteChirp);
app.post("/api/users", handlerCreateUser);
app.put("/api/users", handlerUpdateUser);
app.post("/api/login", handlerLogin);
app.post("/api/refresh", handlerRefresh);
app.post("/api/revoke", handlerRevoke);
app.post("/api/polka/webhooks", handlerPolkaWebhook);
app.use(errorHandler);

app.listen(config.api.port, () => {
  console.log(`Server is running at http://localhost:${config.api.port}`);
});
