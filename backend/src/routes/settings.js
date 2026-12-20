import { Router } from "express";
import { getPublicSettings } from "../services/settings.js";

const router = Router();

const handler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

router.get(
  "/public",
  handler(async (_req, res) => {
    res.json(await getPublicSettings());
  })
);

export default router;
