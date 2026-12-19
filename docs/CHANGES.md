# CHANGES.md — Task 3: Wire Product Views to the API

## 1. Files Created
- `frontend/js/ready.js` — Classic readiness queue (`window.FEA_WHEN_READY`) listening for `"fea:ready"` with immediate `file://` firing and 1500ms fallback + console warning.
- `frontend/js/api/legacy.js` — Exports `toLegacy(product)` converting API product shapes back to exact `data.js` objects (prices divided by 100).
- `frontend/css/features.css` — Styles for `.fea-original-slot`, `.fea-loading-box`, and `.fea-error-box` using existing CSS tokens (`--bg-dark`, `--border-dark`, `--gold`, `--ink-muted-dark`, `--radius-sm`, `--radius-md`).

## 2. Files Edited
- `frontend/js/api/bridge.js` (lines 1–50): Hydrates `window.FEA_PRODUCTS` in-place via `getProducts({ pageSize: 100 })` + `toLegacy()`, populates `window.FEA_ORIGINALS`, extends `window.FEA_I18N` with FR/EN original-perfume and error/not-found strings, and dispatches `"fea:ready"`.
- `frontend/pages/index.html`:
  - Line 13: Added `<link rel="stylesheet" href="../css/features.css" />`.
  - Line 226: Added `id="reviewsGrid"` to `.reviews-grid`.
  - Lines 269–309 & 475–487: Added `ready.js` before `data.js`/`shared.js`, `bridge.js` at end of `body`, wrapped initialization in `FEA_WHEN_READY(...)`, and wired `renderHomeQuartet()` / `renderReviews()` to `FEA_API` with retry fallback.
- `frontend/pages/shop.html`:
  - Line 12: Added `<link rel="stylesheet" href="../css/features.css" />`.
  - Lines 69–196: Added `ready.js` + `bridge.js`, wrapped init in `FEA_WHEN_READY(...)`, wired category counts to `FEA_API.getCategoryCounts()`, product list to `FEA_API.getProducts(...)`, and added `.fea-original-slot` when `product.original.show === true`.
- `frontend/pages/product.html`:
  - Line 12: Added `<link rel="stylesheet" href="../css/features.css" />`.
  - Lines 36–175: Added `ready.js` + `bridge.js`, wrapped init in `FEA_WHEN_READY(...)`, wired product lookup to `FEA_API.getProduct(...)`, related products to `FEA_API.getProducts({ category })`, added `"Produit introuvable"` (FR/EN) state, and added `.fea-original-slot` when `original.show === true`.
- `tools/test-api.mjs` (lines 1–6 & 168–178): Added `toLegacy(seed)` deep-equality test against `frontend/js/data.js` via Node `vm`.

## 3. "Parfum original" Layout Choice
- On **catalogue cards** (`shop.html`), `.fea-original-slot` renders as a compact horizontal row (`44×44px` thumbnail + `"Parfum original"` label + `"Inspiré de : {inspiredBy}"` caption) directly above `.card-price-row`. On **product detail** (`product.html`), the same `.fea-original-slot` renders below the Add to Bag action row. When `product.original.show` is `false` (or for diffusers), nothing is rendered, keeping the card pixel-identical to the baseline.
