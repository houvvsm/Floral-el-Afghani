# BACKEND_HANDOFF.md — Floral El Afghani

Contrat REST complet entre `frontend/js/api/mock.js` et `frontend/js/api/http.js`.
Pour basculer vers le vrai backend, il suffit de passer `CONFIG.USE_MOCK` à `false` dans `frontend/js/config.js`.

> **Important :** Les comptes démo (`admin@elafghani.test`, `client@elafghani.test`) et les données de `seed.js` ne doivent **jamais** être livrés lorsque `USE_MOCK = false`.

## 1. Placeholders à confirmer

- **Stock initial :** `50` par variante dans `seed.js` (aucun stock n'existait dans `data.js`).
- **Frais de livraison par ville (`config.js`):** Casablanca `2000` (20 DH), Rabat `3500` (35 DH), Marrakech/Tanger/Fès `4000` (40 DH), Agadir/Autre `4500` (45 DH).
- **Seuil de livraison gratuite (`config.js`):** `30000` (300 DH).

## 2. Endpoints REST & Signatures

### Public
| Fonction JS | Route REST | Réponse JSON |
| :--- | :--- | :--- |
| `getProducts({type, category, q, sort, page, pageSize})` | `GET /api/v1/products` | `{ items: Product[], total, page, pageSize }` |
| `getProduct(idOrSlug)` | `GET /api/v1/products/:slug` | `Product` (`404 PRODUCT_NOT_FOUND`) |
| `getCategoryCounts()` | `GET /api/v1/products/counts` | `{ total, byType: { parfum, diffuseur }, byCategory }` |
| `getFeaturedProducts()` | `GET /api/v1/products/featured` | `Product[]` |
| `getReviews()` | `GET /api/v1/reviews` | `Review[]` |
| `getSettingsPublic()` | `GET /api/v1/settings/public` | `{ cities, freeShippingThreshold, whatsappNumber }` |

### Auth
| Fonction JS | Route REST | Requête / Réponse |
| :--- | :--- | :--- |
| `register({name, email, phone, password})` | `POST /api/v1/auth/register` | `{ user }` (`400`, `409 EMAIL_EXISTS`) |
| `login({email, password})` | `POST /api/v1/auth/login` | `{ user }` (`401 INVALID_CREDENTIALS`) |
| `logout()` | `POST /api/v1/auth/logout` | `{ ok: true }` |
| `getMe()` | `GET /api/v1/me` | `User \| null` |

### Commandes
| Fonction JS | Route REST | Requête / Réponse |
| :--- | :--- | :--- |
| `createOrder({customer, items, payment})` | `POST /api/v1/orders` | `Order` (`400`, `404`, `409 OUT_OF_STOCK`) |
| `trackOrder({number, phone})` | `GET /api/v1/orders/:number?phone=` | `Order` (`404 ORDER_NOT_FOUND`) |
| `getMyOrders()` | `GET /api/v1/me/orders` | `Order[]` (`401 UNAUTHORIZED`) |

### Administration (`role === 'admin'` requis, sinon `403 FORBIDDEN`)
| Fonction JS | Route REST |
| :--- | :--- |
| `getAdminStats()` | `GET /api/v1/admin/stats` |
| `listAdminProducts()` | `GET /api/v1/admin/products` |
| `createProduct(data)` | `POST /api/v1/admin/products` (`409 SLUG_EXISTS`) |
| `updateProduct(id, data)` | `PUT /api/v1/admin/products/:id` |
| `deleteProduct(id)` | `DELETE /api/v1/admin/products/:id` (soft delete `status: 'deleted'`) |
| `uploadImage(file)` | `POST /api/v1/admin/uploads` (`multipart/form-data` -> `{ url }`) |
| `listAdminOrders({status, q, page})` | `GET /api/v1/admin/orders` |
| `getAdminOrder(id)` | `GET /api/v1/admin/orders/:id` |
| `updateOrderStatus(id, {status, note})` | `PATCH /api/v1/admin/orders/:id/status` (`409 INVALID_TRANSITION`) |
| `listAdminCustomers()` | `GET /api/v1/admin/customers` |
| `listLogs({q, action, page})` | `GET /api/v1/admin/logs` |
| `exportLogsCsv()` | `GET /api/v1/admin/logs/export` (`text/csv`) |
| `getSettings()` / `updateSettings(data)` | `GET/PUT /api/v1/admin/settings` |

## 3. Règles métier

- **Prix :** toujours stockés en **centimes** (`100 DH` = `10000`) et recalculés côté serveur depuis la base pour les produits normaux. Les lignes `kind: 'custom-pack'` doivent être **validées côté serveur** (composition 3×30ml et tarif coffret fixe).
- **Statuts de commande :** `pending` → `confirmed` | `cancelled` ; `confirmed` → `shipped` | `cancelled` ; `shipped` → `delivered` | `cancelled` ; `delivered` et `cancelled` sont finaux.
- **Annulation :** toute transition vers `cancelled` restaure le stock des produits de la commande.
- **Audit :** chaque connexion, création de commande, action produit/paramètre et changement de statut écrit dans `logs`.

## 4. Checklist Backend

- [ ] Authentification par cookie `HttpOnly; Secure; SameSite=Lax` et hash `bcrypt`/`argon2`.
- [ ] Vérification stricte `role === 'admin'` côté serveur sur `/api/v1/admin/*`.
- [ ] Validation serveur des coffrets (`custom-pack`) et calcul atomique du stock en transaction SQL.
- [ ] Génération séquentielle atomique de `EA-YYYY-XXXX`.
- [ ] Envoi d'e-mail transactionnel SMTP lors de `POST /orders`.
- [ ] Stockage des images uploadées (S3 / Cloudflare R2 / Cloudinary) au lieu de Data URLs.
