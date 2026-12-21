import { prisma } from "../lib/prisma.js";
import { ApiError } from "../lib/errors.js";

const MAX_QTY = 99;

function normalizePhone(phone) {
  return String(phone || "").replace(/\s+/g, "");
}

function isValidMoroccanPhone(phone) {
  const clean = normalizePhone(phone);
  return /^(?:\+212|0)[5-7]\d{8}$/.test(clean);
}

function cleanString(value, max = 200) {
  return String(value ?? "").trim().slice(0, max);
}

function badRequest(code, message, fields = null) {
  return new ApiError(400, code, message, fields);
}

function notFound() {
  return new ApiError(404, "ORDER_NOT_FOUND", "Aucune commande trouvée avec ce numéro et ce téléphone.");
}

function toOrderResponse(order) {
  return {
    id: order.id,
    number: order.number,
    customer: {
      name: order.customerName,
      phone: order.customerPhone,
      city: order.customerCity,
      address: order.customerAddress,
      note: order.customerNote || ""
    },
    items: order.items.map((it) => ({
      kind: it.kind,
      productId: it.productId,
      variantId: it.variantId,
      name: it.name,
      label: it.label,
      unitPrice: it.unitPriceCents,
      qty: it.quantity
    })),
    subtotal: order.subtotalCents,
    deliveryFee: order.deliveryFeeCents,
    total: order.totalCents,
    payment: order.payment,
    status: order.status,
    statusHistory: order.statusHistory.map((h) => ({
      status: h.status,
      at: h.createdAt instanceof Date ? h.createdAt.toISOString() : new Date(h.createdAt).toISOString(),
      by: h.byName,
      note: h.note || ""
    })),
    createdAt: order.createdAt instanceof Date ? order.createdAt.toISOString() : new Date(order.createdAt).toISOString()
  };
}

function validateCustomer(raw = {}) {
  const fields = {};
  const name = cleanString(raw.name, 120);
  const phone = normalizePhone(raw.phone);
  const city = cleanString(raw.city, 80);
  const address = cleanString(raw.address, 300);
  const note = cleanString(raw.note || "", 500);

  if (!name) fields.name = "Nom requis.";
  if (!address) fields.address = "Adresse requise.";
  if (!phone || !isValidMoroccanPhone(phone)) {
    throw badRequest(
      "INVALID_PHONE",
      "Numéro de téléphone marocain invalide.",
      { phone: phone ? "Numéro de téléphone marocain invalide." : "Téléphone requis." }
    );
  }
  if (!city) fields.city = "Ville requise.";

  if (Object.keys(fields).length) {
    throw badRequest("VALIDATION_ERROR", "Données client invalides.", fields);
  }

  return { name, phone, city, address, note };
}

function normalizeItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw badRequest("EMPTY_ITEMS", "Le panier est vide.");
  }
  if (rawItems.length > 50) {
    throw badRequest("VALIDATION_ERROR", "Trop d'articles.", { items: "Maximum 50 lignes." });
  }

  const merged = new Map();
  for (const line of rawItems) {
    if (!line || typeof line !== "object") {
      throw badRequest("VALIDATION_ERROR", "Article invalide.");
    }
    if (line.kind === "custom-pack") {
      throw badRequest("CUSTOM_PACK_NOT_SUPPORTED_YET", "Les coffrets personnalisés ne sont pas encore disponibles.");
    }
    if (line.kind && line.kind !== "product") {
      throw badRequest("VALIDATION_ERROR", "Type d'article invalide.");
    }

    const productId = cleanString(line.productId, 100);
    const variantId =
      line.variantId === undefined || line.variantId === null || line.variantId === ""
        ? null
        : cleanString(line.variantId, 100);
    const qty = Number(line.qty);

    if (!productId) {
      throw badRequest("VALIDATION_ERROR", "productId requis.", { productId: "productId requis." });
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      throw badRequest("INVALID_QTY", "Quantité invalide.", { qty: "Quantité invalide." });
    }
    if (qty > MAX_QTY) {
      throw badRequest("INVALID_QTY", `Quantité maximale: ${MAX_QTY}.`, { qty: `Quantité maximale: ${MAX_QTY}.` });
    }

    const key = `${productId}__${variantId || ""}`;
    const prev = merged.get(key);
    if (prev) {
      prev.qty += qty;
      if (prev.qty > MAX_QTY) {
        throw badRequest("INVALID_QTY", `Quantité maximale: ${MAX_QTY}.`, { qty: `Quantité maximale: ${MAX_QTY}.` });
      }
    } else {
      merged.set(key, { kind: "product", productId, variantId, qty });
    }
  }

  return Array.from(merged.values());
}

function pickVariant(product, variantId) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  if (!variants.length) {
    throw new ApiError(400, "VARIANT_NOT_FOUND", "Variante introuvable.");
  }
  if (!variantId) return variants[0];
  const found = variants.find((v) => v.id === variantId);
  if (!found) {
    throw new ApiError(400, "VARIANT_NOT_FOUND", "Variante introuvable.");
  }
  return found;
}

async function generateOrderNumber(tx, now = new Date()) {
  const year = now.getFullYear();
  const counter = await tx.orderCounter.upsert({
    where: { year },
    create: { year, last: 1 },
    update: { last: { increment: 1 } },
    select: { last: true }
  });
  return `EA-${year}-${String(counter.last).padStart(4, "0")}`;
}

export async function createOrder(payload = {}) {
  const customer = validateCustomer(payload.customer || {});
  // Payment is forced to COD regardless of client input.
  const payment = "cod";
  const requestedItems = normalizeItems(payload.items);

  const setting = await prisma.setting.findUnique({
    where: { id: 1 },
    select: { cities: true, freeShippingThreshold: true }
  });
  if (!setting) {
    throw new ApiError(404, "SETTINGS_NOT_FOUND", "Paramètres introuvables.");
  }

  const cities =
    setting.cities && typeof setting.cities === "object" && !Array.isArray(setting.cities)
      ? setting.cities
      : null;
  if (!cities || !Object.prototype.hasOwnProperty.call(cities, customer.city)) {
    throw badRequest("INVALID_CITY", "Ville de livraison non reconnue.", { city: "Ville de livraison non reconnue." });
  }
  const cityFee = Number(cities[customer.city]);
  if (!Number.isFinite(cityFee) || cityFee < 0) {
    throw new ApiError(500, "SETTINGS_INVALID", "Configuration de livraison invalide.");
  }
  const freeShippingThreshold = Number(setting.freeShippingThreshold);
  if (!Number.isFinite(freeShippingThreshold) || freeShippingThreshold < 0) {
    throw new ApiError(500, "SETTINGS_INVALID", "Configuration de livraison invalide.");
  }

  const productIds = [...new Set(requestedItems.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: { variants: true }
  });
  const productMap = new Map(products.map((p) => [p.id, p]));

  // Resolve items and compute prices from DB (ignore any client price/name/label).
  const resolved = [];
  for (const line of requestedItems) {
    const product = productMap.get(line.productId);
    if (!product || product.status !== "published") {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", `Produit introuvable : ${line.productId}`);
    }
    const variant = pickVariant(product, line.variantId);
    resolved.push({
      kind: "product",
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      label: variant.label,
      unitPriceCents: variant.price,
      quantity: line.qty,
      meta: null
    });
  }

  const subtotalCents = resolved.reduce((sum, it) => sum + it.unitPriceCents * it.quantity, 0);
  const deliveryFeeCents = subtotalCents >= freeShippingThreshold ? 0 : Math.round(cityFee);
  const totalCents = subtotalCents + deliveryFeeCents;

  const now = new Date();

  const order = await prisma.$transaction(async (tx) => {
    // Conditional stock decrement per variant (merge already done). Race-safe.
    for (const item of resolved) {
      const updated = await tx.productVariant.updateMany({
        where: {
          id: item.variantId,
          productId: item.productId,
          stock: { gte: item.quantity },
          product: { status: "published" }
        },
        data: { stock: { decrement: item.quantity } }
      });
      if (updated.count !== 1) {
        // Distinguish missing/unpublished vs insufficient stock.
        const current = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          select: { stock: true, productId: true, product: { select: { status: true } } }
        });
        if (!current || current.productId !== item.productId || current.product.status !== "published") {
          throw new ApiError(404, "PRODUCT_NOT_FOUND", `Produit introuvable : ${item.productId}`);
        }
        throw new ApiError(409, "OUT_OF_STOCK", `Stock insuffisant pour ${item.name}.`);
      }
    }

    const number = await generateOrderNumber(tx, now);

    return tx.order.create({
      data: {
        number,
        userId: null,
        customerName: customer.name,
        customerPhone: customer.phone,
        customerCity: customer.city,
        customerAddress: customer.address,
        customerNote: customer.note || null,
        subtotalCents,
        deliveryFeeCents,
        totalCents,
        payment,
        status: "pending",
        items: {
          create: resolved.map((it) => ({
            kind: it.kind,
            productId: it.productId,
            variantId: it.variantId,
            name: it.name,
            label: it.label,
            unitPriceCents: it.unitPriceCents,
            quantity: it.quantity,
            meta: it.meta
          }))
        },
        statusHistory: {
          create: {
            status: "pending",
            note: "Commande enregistrée",
            byName: "Client invité",
            createdAt: now
          }
        }
      },
      include: {
        items: { orderBy: { id: "asc" } },
        statusHistory: { orderBy: { createdAt: "asc" } }
      }
    });
  });

  void payment;
  return toOrderResponse(order);
}

export async function trackOrder({ number, phone } = {}) {
  const cleanNumber = cleanString(number, 40);
  const cleanPhone = normalizePhone(phone);

  if (!cleanNumber || !cleanPhone || !isValidMoroccanPhone(cleanPhone)) {
    throw notFound();
  }

  const order = await prisma.order.findFirst({
    where: {
      number: { equals: cleanNumber, mode: "insensitive" },
      customerPhone: cleanPhone
    },
    include: {
      items: { orderBy: { id: "asc" } },
      statusHistory: { orderBy: { createdAt: "asc" } }
    }
  });

  if (!order) {
    throw notFound();
  }

  return toOrderResponse(order);
}
