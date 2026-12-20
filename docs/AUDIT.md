# Floral El Afghani — Frontend Audit

## 1. File Moves (`git mv`)

| Old Path | New Path |
| :--- | :--- |
| `index.html` | `frontend/pages/index.html` |
| `shop.html` | `frontend/pages/shop.html` |
| `product.html` | `frontend/pages/product.html` |
| `collections.html` | `frontend/pages/collections.html` |
| `maison.html` | `frontend/pages/maison.html` |
| `contact.html` | `frontend/pages/contact.html` |
| `styles.css` | `frontend/css/styles.css` |
| `data.js` | `frontend/js/data.js` |
| `shared.js` | `frontend/js/shared.js` |
| `assets/atelier-ingredients.jpg` | `frontend/assets/atelier-ingredients.jpg` |
| `assets/diffuser.jpg` | `frontend/assets/diffuser.jpg` |
| `assets/favicon.png` | `frontend/assets/favicon.png` |
| `assets/hero-perfume.jpg` | `frontend/assets/hero-perfume.jpg` |
| `assets/hero-trio.jpg` | `frontend/assets/hero-trio.jpg` |
| `assets/logo.png` | `frontend/assets/logo.png` |
| `assets/perfume-femme.jpg` | `frontend/assets/perfume-femme.jpg` |
| `assets/perfume-homme.jpg` | `frontend/assets/perfume-homme.jpg` |
| *(new)* | `frontend/index.html` (redirect to `pages/index.html`) |
| *(new)* | `tools/check-paths.mjs` |
| *(new)* | `docs/AUDIT.md` |

## 2. Page Inventory

| Page | Status | Notes |
| :--- | :--- | :--- |
| Home | **Exists** | `frontend/pages/index.html` |
| Catalogue | **Exists** | `frontend/pages/shop.html` |
| Product | **Exists** | `frontend/pages/product.html` |
| Collections | **Exists** | `frontend/pages/collections.html` |
| Maison / Contact | **Exists** | `frontend/pages/maison.html`, `frontend/pages/contact.html` |
| Cart | **Partial** | Slide-out bag drawer in `frontend/js/shared.js` (no standalone `cart.html`) |
| Checkout | **Partial** | Modal inside `frontend/js/shared.js` (no standalone `checkout.html`, no WhatsApp redirect) |
| Order confirmation | **Missing** | Handled inline inside the checkout modal |
| Tracking | **Missing** | — |
| Login / Register / Account | **Missing** | — |
| Admin (`pages/admin/`) | **Missing** | — |

## 3. Design System (`frontend/css/styles.css`)

- **CSS Variables (`:root`, lines 6–28):**
  - `--bg-dark: #0b0b0d`, `--bg-obsidian: #1c1c1c`, `--bg-card-dark: #141417`, `--bg-light: #ffffff`, `--bg-offwhite: #f6f5f2`
  - `--gold: #dfba62`, `--gold-bright: #f2d27a`, `--gold-dark: #b89135`
  - `--ink-white: #ffffff`, `--ink-muted-dark: #a0a0ab`, `--ink-dark: #111114`, `--ink-muted-light: #5c5c66`
  - `--border-dark: rgba(255, 255, 255, 0.1)`, `--border-light: rgba(17, 17, 20, 0.1)`, `--border-gold: rgba(223, 186, 98, 0.4)`
  - `--radius-sm: 10px`, `--radius-md: 16px`, `--radius-lg: 22px`, `--t-fast: 0.25s cubic-bezier(0.16, 1, 0.3, 1)`
- **Fonts:** `Plus Jakarta Sans` (`--font-display` / `--font-sans`) and `Cormorant Garamond` (`--font-serif`) loaded via Google Fonts.
- **Breakpoints (`styles.css`, lines 920–975):** `1024px` (tablet/2-col) and `760px` (mobile 1-col + collapsible `.nav-center`).
- **Class Naming & Reusable Components:**
  - Layout: `.wrap`, `.sec-dark`, `.sec-light`, `.sec-head-row`
  - Header/Footer: `.site-header` (with `.scrolled` pill + `@keyframes goldBorderTravel`), `.brand-left`, `.nav-center`, `.bag-trigger`, `.site-footer` (`frontend/js/shared.js`)
  - Buttons/Inputs: `.btn-gold-pill`, `.btn-ghost-pill`, `.arch-input`, `.eyebrow`, `.heading-xl`, `.heading-lg`
  - Cards/Overlays: `.boutique-card`, `.territory-card`, `.format-card`, `.review-card`, `.bag-drawer`, `.modal-wrap`, `.toast`

## 4. Hardcoded Data Spots & Seed JSON Draft

- **`frontend/js/data.js` (lines 5–218):** `window.FEA_PRODUCTS` array with 12 products (4 Homme at 100 DH, 4 Femme at 100 DH, 4 Diffuseurs at 49 DH).
- **`frontend/js/data.js` (lines 220–327):** `window.FEA_I18N` bilingual FR/EN dictionary.
- **`frontend/pages/index.html` (lines 48–252):** Hardcoded trust strip items, territory cards, 3 format cards, 3 client reviews, and featured IDs `["tom-ford-30ml", "coco-mademoiselle-30ml", "dior-intense-30ml", "diffuseur-maison-mangue"]`.
- **`frontend/pages/shop.html` (lines 27–38):** Hardcoded category counts (`12`, `4`, `4`, `4`).

```json
[
  { "id": "armani-you-30ml", "name": "Armani You 30ml", "type": "parfum", "category": "homme", "price": 10000 },
  { "id": "dior-intense-30ml", "name": "Dior Intense 30ml", "type": "parfum", "category": "homme", "price": 10000 },
  { "id": "lacoste-blanc-30ml", "name": "Lacoste Blanc 30ml", "type": "parfum", "category": "homme", "price": 10000 },
  { "id": "tom-ford-30ml", "name": "Tom Ford 30ml", "type": "parfum", "category": "homme", "price": 10000 },
  { "id": "coco-mademoiselle-30ml", "name": "Coco Mademoiselle 30ml", "type": "parfum", "category": "femme", "price": 10000 },
  { "id": "jadore-30ml", "name": "J’adore 30ml", "type": "parfum", "category": "femme", "price": 10000 },
  { "id": "la-vie-est-belle-30ml", "name": "La vie est belle 30ml", "type": "parfum", "category": "femme", "price": 10000 },
  { "id": "scandal-femme-30ml", "name": "Scandal Femme 30ml", "type": "parfum", "category": "femme", "price": 10000 },
  { "id": "diffuseur-bureau-vanille", "name": "Diffuseur Bureau Vanille", "type": "diffuseur", "category": "bureau", "price": 4900 },
  { "id": "diffuseur-maison-mangue", "name": "Diffuseur Maison Mangue", "type": "diffuseur", "category": "maison", "price": 4900 },
  { "id": "diffuseur-voiture-ananas", "name": "Diffuseur Voiture Ananas", "type": "diffuseur", "category": "voiture", "price": 4900 },
  { "id": "diffuseur-voiture-peche", "name": "Diffuseur Voiture Pêche", "type": "diffuseur", "category": "voiture", "price": 4900 }
]
```

## 5. Script Loading, Globals & Cart Logic

- **Script Loading:** Classic global `<script>` tags (not ES modules): `../js/data.js` followed by `../js/shared.js`, then inline page `<script>` blocks.
- **Globals:** `window.FEA_PRODUCTS`, `window.FEA_I18N` (`data.js`), and `window.FEA` (`shared.js`).
- **Cart & `localStorage`:** Managed inside `frontend/js/shared.js` using `fea_lang` (default `"fr"`) and `fea_cart` (array of `{ id, qty }` or custom pack `{ id, qty, customTitle, customSub, customPrice, customImg }`).

## 6. Dead Links & Runtime Paths

- **Dead links (`href="#"`):** None found in `frontend/pages/*.html`.
- **Runtime-built paths:** `product.html?id=${p.id}`, `shop.html?cat=...`, and `p.image` / `rec.image` template interpolations in `shared.js`, `index.html`, `shop.html`, and `product.html` (all verified to point to `../assets/...` via `data.js`).
