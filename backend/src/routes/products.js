import { Router } from "express";
import {
  getCategoryCounts,
  getFeaturedProducts,
  getProductByIdOrSlug,
  listProducts
} from "../services/products.js";

const router = Router();

const handler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Static routes must be registered before /:idOrSlug.
router.get(
  "/counts",
  handler(async (_req, res) => {
    res.json(await getCategoryCounts());
  })
);

router.get(
  "/featured",
  handler(async (_req, res) => {
    res.json(await getFeaturedProducts());
  })
);

router.get(
  "/",
  handler(async (req, res) => {
    res.json(await listProducts(req.query));
  })
);

router.get(
  "/:idOrSlug",
  handler(async (req, res) => {
    res.json(await getProductByIdOrSlug(req.params.idOrSlug));
  })
);

export default router;
