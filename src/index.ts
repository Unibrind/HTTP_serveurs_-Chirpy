import express from "express";
import { handlerReadiness } from "./api/readiness.js";
import { middlewareLogResponse } from "./middleware.js";
import { middlewareMetricsInc } from "./config.js";
import { handlerMetrics, handlerReset } from "./api/metrics.js";



const app = express();
const PORT = 8080;

app.use(middlewareLogResponse);
app.use("/app", middlewareMetricsInc);
app.use("/app", express.static("./src/app"));
app.get("/healthz", handlerReadiness);
app.get("/metrics", handlerMetrics);
app.get("/reset", handlerReset)


app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
