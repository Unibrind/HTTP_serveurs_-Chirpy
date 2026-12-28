import express from "express";
import "./db/migrate.js";
import { handlerReadiness } from "./api/readiness.js";
import { middlewareLogResponse, errorHandler } from "./middleware.js";
import { middlewareMetricsInc, config } from "./config.js";
import { handlerMetrics, handlerReset } from "./api/metrics.js";
import { handlerValidateChirp } from "./api/validate_chirp.js";
import { handlerCreateUser } from "./api/users.js";




const app = express();

app.use(middlewareLogResponse);
app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));
app.use(express.json());
app.get("/api/healthz", handlerReadiness);
app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", handlerReset);
app.post("/api/validate_chirp", handlerValidateChirp);
app.post("/api/users", handlerCreateUser)
app.use(errorHandler);

app.listen(config.api.port, () => {
  console.log(`Server is running at http://localhost:${config.api.port}`);
});
