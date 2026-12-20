import express from "express";
import health from "./routes/health.js";

const app = express();

app.use(express.json());
app.use("/api/v1", health);

export default app;
