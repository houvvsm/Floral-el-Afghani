/* ==========================================================================
   Floral El Afghani — Global Bridge for Classic Scripts
   Exposes window.FEA_API, hydrates window.FEA_PRODUCTS, extends FEA_I18N,
   and dispatches "fea:ready".
   ========================================================================== */

import * as api from "./index.js";
import { toLegacy } from "./legacy.js";

window.FEA_API = api;

if (window.FEA_I18N) {
  Object.assign(window.FEA_I18N.fr || {}, {
    original_label: "Parfum original",
    inspired_by: "Inspiré de :",
    not_found_title: "Produit introuvable",
    not_found_desc: "La création demandée n'existe pas ou n'est plus disponible.",
    back_to_shop: "Retour à la boutique",
    load_error: "Impossible de charger les données.",
    retry: "Réessayer"
  });
  Object.assign(window.FEA_I18N.en || {}, {
    original_label: "Original perfume",
    inspired_by: "Inspired by:",
    not_found_title: "Product not found",
    not_found_desc: "The requested creation does not exist or is no longer available.",
    back_to_shop: "Back to boutique",
    load_error: "Unable to load data.",
    retry: "Retry"
  });
}

window.FEA_ORIGINALS = window.FEA_ORIGINALS || {};

try {
  const { items } = await api.getProducts({ pageSize: 100 });
  const legacyItems = items.map(toLegacy);

  for (const p of items) {
    if (p.type !== "diffuseur" && p.original && p.original.show) {
      window.FEA_ORIGINALS[p.id] = p.original;
    }
  }

  if (Array.isArray(window.FEA_PRODUCTS)) {
    window.FEA_PRODUCTS.splice(0, window.FEA_PRODUCTS.length, ...legacyItems);
  } else {
    window.FEA_PRODUCTS = legacyItems;
  }

  if (window.FEA && typeof window.FEA.onLangChange === "function") {
    // Re-render bag in case prices were updated by admin
    window.dispatchEvent(new CustomEvent("fea:hydrated"));
  }
} catch (err) {
  console.warn("[FEA Bridge] Failed to hydrate from API, using data.js fallback:", err);
}

window.dispatchEvent(new CustomEvent("fea:ready"));
