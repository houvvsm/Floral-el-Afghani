/* ==========================================================================
   Floral El Afghani — Mock REST Backend (localStorage + Node Memory Fallback)
   ========================================================================== */

import { CONFIG } from "../config.js";
import { isValidMoroccanPhone, newId, nextOrderNumber, normalizePhone, sha256Hex, sleep } from "../utils.js";
import { ApiError } from "./errors.js";
import { buildSeedProducts, buildSeedUsers, SEED_REVIEWS, SEED_SETTINGS } from "./seed.js";

const KEYS = {
  PRODUCTS: "fea_db_products",
  USERS: "fea_db_users",
  ORDERS: "fea_db_orders",
  LOGS: "fea_db_logs",
  SETTINGS: "fea_db_settings",
  REVIEWS: "fea_db_reviews",
  SESSION: "fea_db_session"
};

/* Storage adapter with in-memory fallback for Node tests */
const memStore = new Map();
const storage = {
  getItem(k) {
    if (typeof globalThis.localStorage !== "undefined") {
      return globalThis.localStorage.getItem(k);
    }
    return memStore.has(k) ? memStore.get(k) : null;
  },
  setItem(k, v) {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.setItem(k, v);
    } else {
      memStore.set(k, v);
    }
  },
  removeItem(k) {
    if (typeof globalThis.localStorage !== "undefined") {
      globalThis.localStorage.removeItem(k);
    } else {
      memStore.delete(k);
    }
  }
};

function read(key, fallback) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  storage.setItem(key, JSON.stringify(value));
}

async function simulateLatency() {
  const [min, max] = CONFIG.MOCK_LATENCY_MS || [200, 400];
  const ms = min + Math.floor(Math.random() * (max - min + 1));
  await sleep(ms);
}

let seedPromise = null;
async function ensureSeeded() {
  if (read(KEYS.PRODUCTS, null)) return;
  if (!seedPromise) {
    seedPromise = (async () => {
      if (!read(KEYS.PRODUCTS, null)) write(KEYS.PRODUCTS, buildSeedProducts());
      if (!read(KEYS.REVIEWS, null)) write(KEYS.REVIEWS, SEED_REVIEWS);
      if (!read(KEYS.SETTINGS, null)) write(KEYS.SETTINGS, SEED_SETTINGS);
      if (!read(KEYS.USERS, null)) write(KEYS.USERS, await buildSeedUsers());
      if (!read(KEYS.ORDERS, null)) write(KEYS.ORDERS, []);
      if (!read(KEYS.LOGS, null)) write(KEYS.LOGS, []);
    })();
  }
  await seedPromise;
}

function appendLog(actor, action, entity, entityId, details = "") {
  const logs = read(KEYS.LOGS, []);
  logs.unshift({
    id: newId("log"),
    at: new Date().toISOString(),
    actorId: actor?.id || "guest",
    actorName: actor?.name || "Client invité",
    action,
    entity,
    entityId,
    details
  });
  write(KEYS.LOGS, logs);
}

function getSessionUser() {
  const session = read(KEYS.SESSION, null);
  if (!session?.userId) return null;
  const users = read(KEYS.USERS, []);
  return users.find((u) => u.id === session.userId) || null;
}

function sanitizeUser(u) {
  if (!u) return null;
  const { passwordHash, salt, ...safe } = u;
  return safe;
}

function requireAdmin() {
  const user = getSessionUser();
  if (!user) {
    throw new ApiError(401, "UNAUTHORIZED", "Authentification requise.");
  }
  if (user.role !== "admin") {
    throw new ApiError(403, "FORBIDDEN", "Accès réservé à l'administration.");
  }
  return user;
}

const ALLOWED_TRANSITIONS = {
  pending: new Set(["confirmed", "cancelled"]),
  confirmed: new Set(["shipped", "cancelled"]),
  shipped: new Set(["delivered", "cancelled"]),
  delivered: new Set(),
  cancelled: new Set()
};

/* ---------- Public API ---------- */
export async function getProducts({ type = "", category = "", q = "", sort = "featured", page = 1, pageSize = 24 } = {}) {
  await ensureSeeded();
  await simulateLatency();

  let list = read(KEYS.PRODUCTS, []).filter((p) => p.status === "published");
  if (type) list = list.filter((p) => p.type === type);
  if (category) {
    if (category === "diffuseur") list = list.filter((p) => p.type === "diffuseur");
    else list = list.filter((p) => p.category === category);
  }
  if (q) {
    const needle = String(q).trim().toLowerCase();
    list = list.filter((p) => {
      const desc = typeof p.description === "string" ? p.description : `${p.description?.fr || ""} ${p.description?.en || ""}`;
      return p.name.toLowerCase().includes(needle) || desc.toLowerCase().includes(needle);
    });
  }

  if (sort === "price-asc") {
    list.sort((a, b) => (a.variants[0]?.price || 0) - (b.variants[0]?.price || 0));
  } else if (sort === "price-desc") {
    list.sort((a, b) => (b.variants[0]?.price || 0) - (a.variants[0]?.price || 0));
  }

  const total = list.length;
  const start = (Math.max(1, page) - 1) * pageSize;
  const items = list.slice(start, start + pageSize);
  return { items, total, page, pageSize };
}

export async function getProduct(idOrSlug) {
  await ensureSeeded();
  await simulateLatency();
  const list = read(KEYS.PRODUCTS, []);
  const found = list.find((p) => (p.id === idOrSlug || p.slug === idOrSlug) && p.status === "published");
  if (!found) {
    throw new ApiError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
  }
  return found;
}

export async function getCategoryCounts() {
  await ensureSeeded();
  await simulateLatency();
  const list = read(KEYS.PRODUCTS, []).filter((p) => p.status === "published");
  const byType = { parfum: 0, diffuseur: 0 };
  const byCategory = { homme: 0, femme: 0, maison: 0, bureau: 0, voiture: 0 };
  for (const p of list) {
    if (byType[p.type] !== undefined) byType[p.type] += 1;
    if (byCategory[p.category] !== undefined) byCategory[p.category] += 1;
  }
  return { total: list.length, byType, byCategory };
}

export async function getFeaturedProducts() {
  await ensureSeeded();
  await simulateLatency();
  return read(KEYS.PRODUCTS, []).filter((p) => p.status === "published" && p.featured);
}

export async function getReviews() {
  await ensureSeeded();
  await simulateLatency();
  return read(KEYS.REVIEWS, []);
}

export async function getSettingsPublic() {
  await ensureSeeded();
  await simulateLatency();
  const s = read(KEYS.SETTINGS, SEED_SETTINGS);
  return {
    cities: s.cities,
    freeShippingThreshold: s.freeShippingThreshold,
    whatsappNumber: s.whatsappNumber
  };
}

/* ---------- Auth API ---------- */
export async function register({ name, email, phone, password }) {
  await ensureSeeded();
  await simulateLatency();
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!name || !cleanEmail || !password || password.length < 6) {
    throw new ApiError(400, "VALIDATION_ERROR", "Veuillez remplir tous les champs requis (mot de passe 6 caractères min).");
  }
  if (!isValidMoroccanPhone(phone)) {
    throw new ApiError(400, "INVALID_PHONE", "Numéro de téléphone marocain invalide.");
  }
  const users = read(KEYS.USERS, []);
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    throw new ApiError(409, "EMAIL_EXISTS", "Un compte existe déjà avec cet e-mail.");
  }

  const salt = newId("salt");
  const user = {
    id: newId("u"),
    name: String(name).trim(),
    email: cleanEmail,
    phone: normalizePhone(phone),
    salt,
    passwordHash: await sha256Hex(`${salt}:${password}`),
    role: "user",
    createdAt: new Date().toISOString()
  };
  users.push(user);
  write(KEYS.USERS, users);
  write(KEYS.SESSION, { userId: user.id, role: user.role, token: newId("tok") });
  appendLog(user, "register", "user", user.id, cleanEmail);
  return { user: sanitizeUser(user) };
}

export async function login({ email, password }) {
  await ensureSeeded();
  await simulateLatency();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const users = read(KEYS.USERS, []);
  const user = users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "E-mail ou mot de passe incorrect.");
  }
  const hash = await sha256Hex(`${user.salt}:${password}`);
  if (hash !== user.passwordHash) {
    throw new ApiError(401, "INVALID_CREDENTIALS", "E-mail ou mot de passe incorrect.");
  }
  write(KEYS.SESSION, { userId: user.id, role: user.role, token: newId("tok") });
  appendLog(user, "login", "user", user.id, user.role);
  return { user: sanitizeUser(user) };
}

export async function logout() {
  await ensureSeeded();
  await simulateLatency();
  storage.removeItem(KEYS.SESSION);
  return { ok: true };
}

export async function getMe() {
  await ensureSeeded();
  await simulateLatency();
  return sanitizeUser(getSessionUser());
}

/* ---------- Orders API ---------- */
export async function createOrder({ customer, items, payment = "cod" }) {
  await ensureSeeded();
  await simulateLatency();

  if (!customer?.name || !customer?.address) {
    throw new ApiError(400, "VALIDATION_ERROR", "Nom et adresse sont obligatoires.");
  }
  if (!isValidMoroccanPhone(customer.phone)) {
    throw new ApiError(400, "INVALID_PHONE", "Numéro de téléphone marocain invalide.");
  }
  const settings = read(KEYS.SETTINGS, SEED_SETTINGS);
  if (!Object.prototype.hasOwnProperty.call(settings.cities, customer.city)) {
    throw new ApiError(400, "INVALID_CITY", "Ville de livraison non reconnue.");
  }
  if (!Array.isArray(items) || !items.length) {
    throw new ApiError(400, "EMPTY_ITEMS", "Le panier est vide.");
  }

  const products = read(KEYS.PRODUCTS, []);
  const normalizedItems = [];

  for (const line of items) {
    const qty = Number(line.qty || 0);
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new ApiError(400, "INVALID_QTY", "Quantité invalide.");
    }
    if (line.kind === "custom-pack") {
      // NOTE: Backend must validate custom pack pricing & composition server-side.
      const unitPrice = Math.round(Number(line.customPrice || 0));
      if (unitPrice <= 0) {
        throw new ApiError(400, "INVALID_PACK_PRICE", "Prix du coffret invalide.");
      }
      normalizedItems.push({
        kind: "custom-pack",
        productId: line.productId || newId("pack"),
        variantId: null,
        name: String(line.customTitle || "Coffret Sur-Mesure"),
        label: String(line.customSub || ""),
        unitPrice,
        qty
      });
    } else {
      const prod = products.find((p) => p.id === line.productId && p.status === "published");
      if (!prod) {
        throw new ApiError(404, "PRODUCT_NOT_FOUND", `Produit introuvable : ${line.productId}`);
      }
      const variant = (line.variantId ? prod.variants.find((v) => v.id === line.variantId) : prod.variants[0]) || prod.variants[0];
      if (!variant) {
        throw new ApiError(400, "VARIANT_NOT_FOUND", "Variante introuvable.");
      }
      if (variant.stock < qty) {
        throw new ApiError(409, "OUT_OF_STOCK", `Stock insuffisant pour ${prod.name}.`);
      }
      variant.stock -= qty;
      normalizedItems.push({
        kind: "product",
        productId: prod.id,
        variantId: variant.id,
        name: prod.name,
        label: variant.label,
        unitPrice: variant.price, // Always recomputed from DB
        qty
      });
    }
  }

  write(KEYS.PRODUCTS, products);

  const subtotal = normalizedItems.reduce((s, it) => s + it.unitPrice * it.qty, 0);
  const cityFee = settings.cities[customer.city];
  const deliveryFee = subtotal >= settings.freeShippingThreshold ? 0 : cityFee;
  const total = subtotal + deliveryFee;

  const orders = read(KEYS.ORDERS, []);
  const user = getSessionUser();
  const number = nextOrderNumber(orders);
  const now = new Date().toISOString();

  const order = {
    id: newId("ord"),
    number,
    userId: user ? user.id : null,
    customer: {
      name: String(customer.name).trim(),
      phone: normalizePhone(customer.phone),
      city: customer.city,
      address: String(customer.address).trim(),
      note: String(customer.note || "").trim()
    },
    items: normalizedItems,
    subtotal,
    deliveryFee,
    total,
    payment: payment || "cod",
    status: "pending",
    statusHistory: [
      {
        status: "pending",
        at: now,
        by: user ? user.name : "Client invité",
        note: "Commande enregistrée"
      }
    ],
    createdAt: now
  };

  orders.unshift(order);
  write(KEYS.ORDERS, orders);
  appendLog(user, "create", "order", order.id, `${order.number} (${total} centimes)`);
  return order;
}

export async function trackOrder({ number, phone }) {
  await ensureSeeded();
  await simulateLatency();
  const cleanNum = String(number || "").trim().toLowerCase();
  const cleanPhone = normalizePhone(phone);
  const found = read(KEYS.ORDERS, []).find(
    (o) => o.number.toLowerCase() === cleanNum && o.customer.phone === cleanPhone
  );
  if (!found) {
    throw new ApiError(404, "ORDER_NOT_FOUND", "Aucune commande trouvée avec ce numéro et ce téléphone.");
  }
  return found;
}

export async function getMyOrders() {
  await ensureSeeded();
  await simulateLatency();
  const user = getSessionUser();
  if (!user) {
    throw new ApiError(401, "UNAUTHORIZED", "Connexion requise.");
  }
  return read(KEYS.ORDERS, []).filter((o) => o.userId === user.id);
}

/* ---------- Admin API (role === 'admin' enforced) ---------- */
export async function getAdminStats() {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();

  const orders = read(KEYS.ORDERS, []);
  const products = read(KEYS.PRODUCTS, []).filter((p) => p.status !== "deleted");
  const today = new Date().toISOString().slice(0, 10);

  const ordersToday = orders.filter((o) => o.createdAt.startsWith(today)).length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const confirmedRevenue = orders
    .filter((o) => ["confirmed", "shipped", "delivered"].includes(o.status))
    .reduce((s, o) => s + o.total, 0);
  const lowStockProducts = products.filter((p) => p.variants.some((v) => v.stock <= 5));

  return {
    ordersToday,
    pendingOrders,
    confirmedRevenue,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    latestOrders: orders.slice(0, 5)
  };
}

export async function listAdminProducts() {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();
  return read(KEYS.PRODUCTS, []).filter((p) => p.status !== "deleted");
}

export async function createProduct(data) {
  await ensureSeeded();
  await simulateLatency();
  const admin = requireAdmin();
  const products = read(KEYS.PRODUCTS, []);
  const slug = String(data.slug || data.id || data.name || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (!data.name || !slug) {
    throw new ApiError(400, "VALIDATION_ERROR", "Nom et slug requis.");
  }
  if (products.some((p) => p.slug === slug && p.status !== "deleted")) {
    throw new ApiError(409, "SLUG_EXISTS", "Ce slug est déjà utilisé.");
  }

  const created = {
    id: newId("prod"),
    slug,
    name: data.name,
    type: data.type || "parfum",
    category: data.category || "homme",
    description: data.description || "",
    notes: data.notes || { top: "", heart: "", base: "" },
    image: data.image || data.images?.[0]?.url || "../assets/perfume-homme.jpg",
    images: data.images || [],
    original: data.original || { image: null, inspiredBy: null, show: false },
    variants: data.variants || [{ id: newId("var"), label: "30 ml", price: 10000, comparePrice: null, stock: 50 }],
    featured: Boolean(data.featured),
    status: data.status || "published",
    createdAt: new Date().toISOString()
  };

  products.unshift(created);
  write(KEYS.PRODUCTS, products);
  appendLog(admin, "create", "product", created.id, created.name);
  return created;
}

export async function updateProduct(id, data) {
  await ensureSeeded();
  await simulateLatency();
  const admin = requireAdmin();
  const products = read(KEYS.PRODUCTS, []);
  const idx = products.findIndex((p) => p.id === id && p.status !== "deleted");
  if (idx === -1) {
    throw new ApiError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
  }
  if (data.slug && products.some((p) => p.slug === data.slug && p.id !== id && p.status !== "deleted")) {
    throw new ApiError(409, "SLUG_EXISTS", "Ce slug est déjà utilisé.");
  }

  products[idx] = { ...products[idx], ...data };
  write(KEYS.PRODUCTS, products);
  appendLog(admin, "update", "product", id, products[idx].name);
  return products[idx];
}

export async function deleteProduct(id) {
  await ensureSeeded();
  await simulateLatency();
  const admin = requireAdmin();
  const products = read(KEYS.PRODUCTS, []);
  const idx = products.findIndex((p) => p.id === id && p.status !== "deleted");
  if (idx === -1) {
    throw new ApiError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
  }
  products[idx].status = "deleted"; // Soft delete
  write(KEYS.PRODUCTS, products);
  appendLog(admin, "delete", "product", id, products[idx].name);
  return { ok: true };
}

export async function uploadImage(file) {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();
  if (typeof FileReader === "undefined" || typeof document === "undefined") {
    return { url: "data:image/jpeg;base64," };
  }
  const url = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new ApiError(400, "UPLOAD_ERROR", "Lecture du fichier impossible."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new ApiError(400, "UPLOAD_ERROR", "Image invalide."));
      img.onload = () => {
        let { width, height } = img;
        const maxDim = 1200;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  return { url };
}

export async function listAdminOrders({ status = "", q = "", page = 1, pageSize = 25 } = {}) {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();

  let list = read(KEYS.ORDERS, []);
  if (status) list = list.filter((o) => o.status === status);
  if (q) {
    const n = String(q).trim().toLowerCase();
    list = list.filter((o) => o.number.toLowerCase().includes(n) || o.customer.phone.includes(n));
  }
  const total = list.length;
  const start = (Math.max(1, page) - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), total, page, pageSize };
}

export async function getAdminOrder(id) {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();
  const found = read(KEYS.ORDERS, []).find((o) => o.id === id);
  if (!found) {
    throw new ApiError(404, "ORDER_NOT_FOUND", "Commande introuvable.");
  }
  return found;
}

export async function updateOrderStatus(id, { status, note = "" }) {
  await ensureSeeded();
  await simulateLatency();
  const admin = requireAdmin();

  const orders = read(KEYS.ORDERS, []);
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) {
    throw new ApiError(404, "ORDER_NOT_FOUND", "Commande introuvable.");
  }

  const order = orders[idx];
  const allowed = ALLOWED_TRANSITIONS[order.status];
  if (!allowed || !allowed.has(status)) {
    throw new ApiError(409, "INVALID_TRANSITION", `Transition de "${order.status}" vers "${status}" non autorisée.`);
  }

  // Restore stock if cancelling
  if (status === "cancelled") {
    const products = read(KEYS.PRODUCTS, []);
    for (const item of order.items) {
      if (item.kind === "custom-pack") continue;
      const prod = products.find((p) => p.id === item.productId);
      const variant = prod?.variants.find((v) => v.id === item.variantId);
      if (variant) variant.stock += item.qty;
    }
    write(KEYS.PRODUCTS, products);
  }

  order.status = status;
  order.statusHistory.push({
    status,
    at: new Date().toISOString(),
    by: admin.name,
    note: String(note || "")
  });
  write(KEYS.ORDERS, orders);
  appendLog(admin, "status_change", "order", order.id, `${order.number} -> ${status}`);
  return order;
}

export async function listAdminCustomers() {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();

  const users = read(KEYS.USERS, []).filter((u) => u.role === "user");
  const orders = read(KEYS.ORDERS, []);
  const map = new Map();

  for (const u of users) {
    map.set(u.phone, {
      id: u.id,
      type: "registered",
      name: u.name,
      email: u.email,
      phone: u.phone,
      orderCount: 0,
      createdAt: u.createdAt
    });
  }

  for (const o of orders) {
    const key = o.customer.phone;
    if (map.has(key)) {
      map.get(key).orderCount += 1;
    } else {
      map.set(key, {
        id: `guest-${key}`,
        type: "guest",
        name: o.customer.name,
        email: null,
        phone: key,
        orderCount: 1,
        createdAt: o.createdAt
      });
    }
  }

  return Array.from(map.values());
}

export async function listLogs({ q = "", action = "", page = 1, pageSize = 50 } = {}) {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();

  let list = read(KEYS.LOGS, []);
  if (action) list = list.filter((l) => l.action === action);
  if (q) {
    const n = String(q).trim().toLowerCase();
    list = list.filter(
      (l) => l.actorName.toLowerCase().includes(n) || l.details.toLowerCase().includes(n) || l.entity.toLowerCase().includes(n)
    );
  }
  const total = list.length;
  const start = (Math.max(1, page) - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), total, page, pageSize };
}

export async function exportLogsCsv() {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();
  const logs = read(KEYS.LOGS, []);
  const header = "id,at,actorId,actorName,action,entity,entityId,details\n";
  const rows = logs
    .map((l) =>
      [l.id, l.at, l.actorId, l.actorName, l.action, l.entity, l.entityId, l.details]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");
  return header + rows;
}

export async function getSettings() {
  await ensureSeeded();
  await simulateLatency();
  requireAdmin();
  return read(KEYS.SETTINGS, SEED_SETTINGS);
}

export async function updateSettings(data) {
  await ensureSeeded();
  await simulateLatency();
  const admin = requireAdmin();
  const next = { ...read(KEYS.SETTINGS, SEED_SETTINGS), ...data };
  write(KEYS.SETTINGS, next);
  appendLog(admin, "update", "settings", "global", "Paramètres mis à jour");
  return next;
}
