import { prisma } from "../lib/prisma.js";
import { ApiError } from "../lib/errors.js";

const TYPES = new Set(["parfum", "diffuseur"]);
const SORTS = new Set(["featured", "price-asc", "price-desc"]);
const DEFAULT_IMAGE = "../assets/perfume-homme.jpg";
const DEFAULT_NUM = "N° 00";
const DEFAULT_PAGE_SIZE = 24; // mock.js

const PRODUCT_INCLUDE = { variants: true };

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function descriptionText(description) {
  if (typeof description === "string") return description;
  if (description && typeof description === "object") {
    return `${description.fr || ""} ${description.en || ""}`;
  }
  return "";
}

function lowestPrice(product) {
  const prices = asArray(product.variants)
    .map((variant) => Number(variant?.price))
    .filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : 0;
}

function createdAtString(value) {
  if (value instanceof Date) return value.toISOString();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value ?? "") : date.toISOString();
}

// Maps a Prisma Product to the exact public Product shape produced by mock.js.
function toApiProduct(product) {
  const images = asArray(product.images);
  const variants = asArray(product.variants).map(({ id, label, price, comparePrice, stock }) => ({
    id,
    label,
    price,
    comparePrice,
    stock
  }));
  const firstVariant = variants[0] || null;

  return {
    id: product.id,
    num: product.num ?? DEFAULT_NUM,
    name: product.name,
    category: product.category,
    subCategory: product.type === "diffuseur" ? product.category : null,
    price: firstVariant ? firstVariant.price : 0,
    format: firstVariant ? firstVariant.label : "",
    image: images[0]?.url ?? DEFAULT_IMAGE,
    intensity: product.intensity,
    longevity: product.longevity,
    chord: product.chord,
    description: product.description,
    notes: product.notes,
    slug: product.slug,
    type: product.type,
    images,
    original: product.original ?? { image: null, inspiredBy: null, show: false },
    variants,
    featured: product.featured,
    status: product.status,
    createdAt: createdAtString(product.createdAt)
  };
}

function notFound() {
  return new ApiError(404, "PRODUCT_NOT_FOUND", "Produit introuvable.");
}

function validateListParams(raw = {}) {
  const fields = {};

  const type = raw.type === undefined ? "" : String(raw.type);
  if (type && !TYPES.has(type)) {
    fields.type = "type doit être parfum ou diffuseur.";
  }

  const category = raw.category === undefined ? "" : String(raw.category);
  const q = raw.q === undefined ? "" : String(raw.q).trim();

  const sort = raw.sort === undefined ? "featured" : String(raw.sort);
  if (!SORTS.has(sort)) {
    fields.sort = "sort doit être featured, price-asc ou price-desc.";
  }

  let page = 1;
  if (raw.page !== undefined) {
    const value = String(raw.page);
    if (!/^[1-9]\d*$/.test(value)) {
      fields.page = "page doit être un entier supérieur ou égal à 1.";
    } else {
      page = Number(value);
    }
  }

  let pageSize = DEFAULT_PAGE_SIZE;
  if (raw.pageSize !== undefined) {
    const value = String(raw.pageSize);
    const number = Number(value);
    if (!/^\d+$/.test(value) || !Number.isInteger(number) || number < 1 || number > 100) {
      fields.pageSize = "pageSize doit être compris entre 1 et 100.";
    } else {
      pageSize = number;
    }
  }

  if (Object.keys(fields).length) {
    throw new ApiError(400, "VALIDATION_ERROR", "Paramètres de requête invalides.", fields);
  }

  return { type, category, q, sort, page, pageSize };
}

export async function getCategoryCounts() {
  const products = await prisma.product.findMany({
    where: { status: "published" },
    select: { type: true, category: true }
  });

  const byType = { parfum: 0, diffuseur: 0 };
  const byCategory = { homme: 0, femme: 0, maison: 0, bureau: 0, voiture: 0 };

  for (const product of products) {
    if (byType[product.type] !== undefined) byType[product.type] += 1;
    if (byCategory[product.category] !== undefined) byCategory[product.category] += 1;
  }

  return { total: products.length, byType, byCategory };
}

export async function getFeaturedProducts() {
  const products = await prisma.product.findMany({
    where: { status: "published", featured: true },
    include: PRODUCT_INCLUDE,
    orderBy: { createdAt: "asc" }
  });

  return products.map(toApiProduct);
}

export async function getProductByIdOrSlug(idOrSlug) {
  const key = String(idOrSlug ?? "");
  if (!key) throw notFound();

  const product = await prisma.product.findFirst({
    where: {
      OR: [{ id: key }, { slug: key }],
      status: "published"
    },
    include: PRODUCT_INCLUDE
  });

  if (!product) throw notFound();
  return toApiProduct(product);
}

export async function listProducts(query = {}) {
  const { type, category, q, sort, page, pageSize } = validateListParams(query);

  const where = { status: "published" };
  if (type) where.type = type;
  if (category) {
    // mock.js treats category=diffuseur as a type filter.
    if (category === "diffuseur") where.type = "diffuseur";
    else where.category = category;
  }

  const products = await prisma.product.findMany({
    where,
    include: PRODUCT_INCLUDE,
    orderBy: [{ featured: "desc" }, { createdAt: "asc" }]
  });

  let list = products;

  if (q) {
    const needle = q.toLowerCase();
    list = list.filter((product) => {
      const name = String(product.name ?? "").toLowerCase();
      const description = descriptionText(product.description).toLowerCase();
      return name.includes(needle) || description.includes(needle);
    });
  }

  if (sort !== "featured") {
    const direction = sort === "price-asc" ? 1 : -1;
    list = [...list].sort((a, b) => {
      const difference = lowestPrice(a) - lowestPrice(b);
      if (difference !== 0) return difference * direction;
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(a.createdAt) - new Date(b.createdAt);
    });
  }

  const total = list.length;
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize).map(toApiProduct);

  return { items, total, page, pageSize };
}
