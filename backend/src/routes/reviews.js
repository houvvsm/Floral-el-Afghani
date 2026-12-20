import { Router } from "express";
import { getReviews } from "../services/reviews.js";

const router = Router();

const handler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

router.get(
  "/",
  handler(async (_req, res) => {
    res.json(await getReviews());
  })
);

export default router;
