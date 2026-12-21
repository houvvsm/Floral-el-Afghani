import { Router } from "express";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import { createOrder, trackOrder } from "../services/orders.js";
import { ApiError } from "../lib/errors.js";

const router = Router();

const handler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

function rateLimitHandler(_req, _res, next) {
  next(new ApiError(429, "RATE_LIMITED", "Trop de requêtes. Réessayez plus tard."));
}

const createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler
});

const trackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const ip = ipKeyGenerator(req.ip || "");
    const number = String(req.params.number || "").trim().toLowerCase();
    return `${ip}:${number}`;
  },
  handler: rateLimitHandler
});

router.post(
  "/",
  createLimiter,
  handler(async (req, res) => {
    const order = await createOrder(req.body || {});
    res.status(201).json(order);
  })
);

router.get(
  "/:number",
  trackLimiter,
  handler(async (req, res) => {
    const order = await trackOrder({ number: req.params.number, phone: req.query.phone });
    res.json(order);
  })
);

export default router;
