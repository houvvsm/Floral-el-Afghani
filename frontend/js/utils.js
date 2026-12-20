/* ==========================================================================
   Floral El Afghani — Shared Utilities
   ========================================================================== */

export function formatMoney(centimes) {
  const dh = Math.round(Number(centimes || 0) / 100);
  return `${dh} DH`;
}

export function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function newId(prefix = "id") {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

export function nextOrderNumber(existingOrders = [], year = new Date().getFullYear()) {
  const prefix = `EA-${year}-`;
  let maxSeq = 0;
  for (const o of existingOrders) {
    if (typeof o?.number === "string" && o.number.startsWith(prefix)) {
      const n = parseInt(o.number.slice(prefix.length), 10);
      if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(4, "0")}`;
}

export function isValidMoroccanPhone(phone) {
  const clean = String(phone || "").replace(/\s+/g, "");
  return /^(?:\+212|0)[5-7]\d{8}$/.test(clean);
}

export function normalizePhone(phone) {
  return String(phone || "").replace(/\s+/g, "");
}

export async function sha256Hex(input) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error("Web Crypto subtle API indisponible");
  }
  const bytes = new TextEncoder().encode(String(input));
  const buf = await subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
