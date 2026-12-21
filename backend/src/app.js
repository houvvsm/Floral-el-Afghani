import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import health from "./routes/health.js";
import products from "./routes/products.js";
import reviews from "./routes/reviews.js";
import settings from "./routes/settings.js";
import orders from "./routes/orders.js";
import { ApiError } from "./lib/errors.js";

const app = express();

app.use(express.json());
app.use("/api/v1", health);
app.use("/api/v1/products", products);
app.use("/api/v1/reviews", reviews);
app.use("/api/v1/settings", settings);
app.use("/api/v1/orders", orders);

app.use("/api/v1", (_req, res) => {
  res.status(404).json({ code: "NOT_FOUND", message: "Route inconnue." });
});

const frontendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../frontend");

app.use((req, res, next) => {
  let pathname;
  try {
    pathname = decodeURIComponent(req.path).replace(/\\/g, "/");
  } catch {
    return res.status(404).end();
  }
  if (pathname.split("/").some((segment) => segment.startsWith("."))) {
    return res.status(404).end();
  }
  next();
});

app.use(express.static(frontendDir, { dotfiles: "ignore" }));

function redact(message) {
  return String(message).replace(
    /(postgres(?:ql)?|mysql|mongodb(?:\+srv)?|mssql|redis|amqp|file):\/\/[^\s"'<>]+/gi,
    "[redacted]"
  );
}

app.use((error, _req, res, _next) => {
  const isApiError = error instanceof ApiError;
  const candidate = Number(error?.status);
  const status =
    isApiError || (Number.isInteger(candidate) && candidate >= 400 && candidate < 600)
      ? candidate
      : 500;

  const body = {
    code: isApiError ? error.code : status === 400 ? "VALIDATION_ERROR" : `HTTP_${status}`,
    message: isApiError
      ? error.message
      : redact(error?.message || `Erreur serveur (${status}).`)
  };

  if (isApiError && error.fields) body.fields = error.fields;
  if (error?.fields && !isApiError) body.fields = error.fields;

  res.status(status).json(body);
});

export default app;
