import "dotenv/config";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

const results = [];
function log(name, ok, detail = "") {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} - ${name}${detail ? ` :: ${detail}` : ""}`);
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function postJson(base, path, body) {
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function getJson(base, path) {
  const res = await fetch(`${base}${path}`);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function main() {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const createdOrderIds = [];
  const stockBefore = new Map();
  const counterBefore = new Map();
  const year = new Date().getFullYear();

  const rememberStock = async (variantId) => {
    if (stockBefore.has(variantId)) return;
    const v = await prisma.productVariant.findUnique({ where: { id: variantId }, select: { stock: true } });
    if (v) stockBefore.set(variantId, v.stock);
  };

  try {
    const setting = await prisma.setting.findUnique({ where: { id: 1 } });
    assert(setting && setting.cities, "settings row missing");
    const city = Object.keys(setting.cities).find((c) => Number(setting.cities[c]) > 0) || Object.keys(setting.cities)[0];
    const cityFee = Number(setting.cities[city]);

    const products = await prisma.product.findMany({
      where: { status: "published" },
      include: { variants: { orderBy: { id: "asc" } } },
      orderBy: { createdAt: "asc" }
    });
    const withStock = products.find((p) => p.variants.some((v) => v.stock >= 2));
    const withStock2 = products.find((p) => p.id !== withStock?.id && p.variants.some((v) => v.stock >= 1)) || withStock;
    const expensive = products
      .map((p) => ({ p, v: p.variants[0] }))
      .filter((x) => x.v)
      .sort((a, b) => b.v.price - a.v.price)[0];
    const draft = await prisma.product.findFirst({ where: { status: "draft" }, include: { variants: true } });

    assert(withStock, "need a published product with stock");
    const v1 = withStock.variants.find((v) => v.stock >= 2);
    const v2 = (withStock2?.variants.find((v) => v.stock >= 1) || v1);
    const vExp = expensive.v;

    // record counter for year we may touch
    const c = await prisma.orderCounter.findUnique({ where: { year } });
    if (c) counterBefore.set(year, c.last);

    // 1) Valid order (totals recomputed from DB) + tampered price ignored + payment forced to cod
    try {
      await rememberStock(v1.id);
      const before = (await prisma.productVariant.findUnique({ where: { id: v1.id }, select: { stock: true } })).stock;
      const payload = {
        customer: { name: "Test Client", phone: "0612345678", city, address: "12 rue test", note: "ok" },
        items: [{ productId: withStock.id, variantId: v1.id, qty: 2, unitPrice: 1, name: "FAKE", label: "FAKE" }],
        payment: "card"
      };
      const res = await postJson(base, "/api/v1/orders", payload);
      if (res.data?.id) createdOrderIds.push(res.data.id);
      const expectedSubtotal = v1.price * 2;
      const expectedDelivery = expectedSubtotal >= setting.freeShippingThreshold ? 0 : cityFee;
      const after = (await prisma.productVariant.findUnique({ where: { id: v1.id }, select: { stock: true } })).stock;
      assert(res.status === 201, `status ${res.status}`);
      assert(res.data.payment === "cod", `payment was ${res.data.payment}`);
      assert(res.data.subtotal === expectedSubtotal, `subtotal ${res.data.subtotal} != ${expectedSubtotal}`);
      assert(res.data.deliveryFee === expectedDelivery, `deliveryFee ${res.data.deliveryFee} != ${expectedDelivery}`);
      assert(res.data.total === expectedSubtotal + expectedDelivery, `total mismatch`);
      assert(res.data.customer.phone === "0612345678", "phone mismatch");
      assert(res.data.customer.name === "Test Client", "name mismatch");
      assert(res.data.items.length === 1, "items length");
      assert(res.data.items[0].name === withStock.name, "name not from DB");
      assert(res.data.items[0].label === v1.label, "label not from DB");
      assert(res.data.items[0].unitPrice === v1.price, "unitPrice not from DB");
      assert(res.data.items[0].qty === 2, "qty mismatch");
      assert(res.data.status === "pending", "status not pending");
      assert(Array.isArray(res.data.statusHistory) && res.data.statusHistory.length === 1, "statusHistory missing");
      assert(res.data.statusHistory[0].status === "pending", "history status");
      assert(/^EA-\d{4}-\d{4}$/.test(res.data.number), `bad number ${res.data.number}`);
      assert(typeof res.data.createdAt === "string", "createdAt missing");
      assert(!("userId" in res.data), "userId leaked");
      assert(after === before - 2, `stock not decremented (${before} -> ${after})`);
      assert(res.data.items[0].unitPrice !== 1, "tampered price was used");
      log("valid order (DB totals), card->cod, tampered price ignored, stock decremented", true);
    } catch (e) {
      log("valid order (DB totals), card->cod, tampered price ignored, stock decremented", false, e.message);
    }

    // 2) explicit tampered price on another order (isolated)
    try {
      await rememberStock(v2.id);
      const before = (await prisma.productVariant.findUnique({ where: { id: v2.id }, select: { stock: true } })).stock;
      const res = await postJson(base, "/api/v1/orders", {
        customer: { name: "Tamper", phone: "+212612345679", city, address: "Adr" },
        items: [{ productId: withStock2.id, variantId: v2.id, qty: 1, unitPrice: 999999 }],
        payment: "cod"
      });
      if (res.data?.id) createdOrderIds.push(res.data.id);
      const after = (await prisma.productVariant.findUnique({ where: { id: v2.id }, select: { stock: true } })).stock;
      assert(res.status === 201, `status ${res.status}`);
      assert(res.data.items[0].unitPrice === v2.price, `used tampered price ${res.data.items[0].unitPrice}`);
      assert(res.data.subtotal === v2.price, "subtotal wrong");
      assert(after === before - 1, "stock not decremented");
      log("tampered price ignored (isolated)", true);
    } catch (e) {
      log("tampered price ignored (isolated)", false, e.message);
    }

    // 3) invalid phone
    try {
      const res = await postJson(base, "/api/v1/orders", {
        customer: { name: "Bad phone", phone: "123", city, address: "Adr" },
        items: [{ productId: withStock.id, variantId: v1.id, qty: 1 }]
      });
      assert(res.status === 400, `status ${res.status}`);
      assert(res.data.code === "INVALID_PHONE", `code ${res.data.code}`);
      log("invalid phone => 400 INVALID_PHONE", true);
    } catch (e) {
      log("invalid phone => 400 INVALID_PHONE", false, e.message);
    }

    // 4) unknown city
    try {
      const res = await postJson(base, "/api/v1/orders", {
        customer: { name: "Bad city", phone: "0612345678", city: "Atlantis", address: "Adr" },
        items: [{ productId: withStock.id, variantId: v1.id, qty: 1 }]
      });
      assert(res.status === 400, `status ${res.status}`);
      assert(res.data.code === "INVALID_CITY", `code ${res.data.code}`);
      log("unknown city => 400 INVALID_CITY", true);
    } catch (e) {
      log("unknown city => 400 INVALID_CITY", false, e.message);
    }

    // 5) draft/unknown product
    try {
      const draftId = draft?.id || "prod-does-not-exist";
      const draftVariant = draft?.variants?.[0]?.id || "var-does-not-exist";
      const res = await postJson(base, "/api/v1/orders", {
        customer: { name: "Draft", phone: "0612345678", city, address: "Adr" },
        items: [{ productId: draftId, variantId: draftVariant, qty: 1 }]
      });
      assert(res.status === 404, `status ${res.status}`);
      assert(res.data.code === "PRODUCT_NOT_FOUND", `code ${res.data.code}`);
      log("draft/unknown product => 404 PRODUCT_NOT_FOUND", true);
    } catch (e) {
      log("draft/unknown product => 404 PRODUCT_NOT_FOUND", false, e.message);
    }

    // 6) quantity above stock (409 and stock unchanged)
    try {
      await rememberStock(v1.id);
      const before = (await prisma.productVariant.findUnique({ where: { id: v1.id }, select: { stock: true } })).stock;
      const tooMuch = before + 1; // above stock but within MAX_QTY
      const res = await postJson(base, "/api/v1/orders", {
        customer: { name: "Too much", phone: "0612345678", city, address: "Adr" },
        items: [{ productId: withStock.id, variantId: v1.id, qty: tooMuch }]
      });
      const after = (await prisma.productVariant.findUnique({ where: { id: v1.id }, select: { stock: true } })).stock;
      assert(res.status === 409, `status ${res.status}`);
      assert(res.data.code === "OUT_OF_STOCK", `code ${res.data.code}`);
      assert(after === before, `stock changed ${before} -> ${after}`);
      log("qty above stock => 409 OUT_OF_STOCK and stock unchanged", true);
    } catch (e) {
      log("qty above stock => 409 OUT_OF_STOCK and stock unchanged", false, e.message);
    }

    // 7) free shipping above threshold
    try {
      await rememberStock(vExp.id);
      const target = Number(setting.freeShippingThreshold);
      const qty = Math.ceil((target + 1) / vExp.price); // ensure >= threshold
      const safeQty = Math.min(qty, vExp.stock, 20);
      let res;
      let usedQty = safeQty;
      if (safeQty >= 1 && vExp.price * safeQty >= target) {
        const before = (await prisma.productVariant.findUnique({ where: { id: vExp.id }, select: { stock: true } })).stock;
        if (before >= safeQty) {
          res = await postJson(base, "/api/v1/orders", {
            customer: { name: "Free ship", phone: "0612345678", city, address: "Adr" },
            items: [{ productId: expensive.p.id, variantId: vExp.id, qty: safeQty }]
          });
          if (res.data?.id) createdOrderIds.push(res.data.id);
        }
      }
      if (!res) {
        // fallback: use any in-stock product and assert threshold rule
        const any = products.map((p) => ({ p, v: p.variants.find((vv) => vv.stock >= 1) })).find((x) => x.v);
        usedQty = Math.min(any.v.stock, 20);
        await rememberStock(any.v.id);
        res = await postJson(base, "/api/v1/orders", {
          customer: { name: "Free ship", phone: "0612345678", city, address: "Adr" },
          items: [{ productId: any.p.id, variantId: any.v.id, qty: usedQty }]
        });
        if (res.data?.id) createdOrderIds.push(res.data.id);
        const subtotal = any.v.price * usedQty;
        const expectedDelivery = subtotal >= setting.freeShippingThreshold ? 0 : cityFee;
        assert(res.status === 201, `status ${res.status}`);
        assert(res.data.deliveryFee === expectedDelivery, `delivery ${res.data.deliveryFee} != ${expectedDelivery}`);
        assert(res.data.total === subtotal + expectedDelivery, "total mismatch");
        log("free shipping rule applied (threshold comparison)", true);
      } else {
        const subtotal = vExp.price * usedQty;
        assert(res.status === 201, `status ${res.status}`);
        assert(subtotal >= target, "test setup did not reach threshold");
        assert(res.data.deliveryFee === 0, `deliveryFee ${res.data.deliveryFee} != 0`);
        assert(res.data.total === subtotal, "total should equal subtotal");
        log("free shipping above threshold => deliveryFee 0", true);
      }
    } catch (e) {
      log("free shipping above threshold => deliveryFee 0", false, e.message);
    }

    // 8) tracking: right phone (200), wrong phone / wrong number (same 404)
    try {
      await rememberStock(v1.id);
      const before = (await prisma.productVariant.findUnique({ where: { id: v1.id }, select: { stock: true } })).stock;
      assert(before >= 1, "no stock left for tracking test");
      const created = await postJson(base, "/api/v1/orders", {
        customer: { name: "Track Me", phone: "0699999999", city, address: "Adr" },
        items: [{ productId: withStock.id, variantId: v1.id, qty: 1 }]
      });
      if (created.data?.id) createdOrderIds.push(created.data.id);
      assert(created.status === 201, `create status ${created.status}`);
      const num = created.data.number;

      const ok = await getJson(base, `/api/v1/orders/${encodeURIComponent(num)}?phone=${encodeURIComponent("0699999999")}`);
      const wrongPhone = await getJson(base, `/api/v1/orders/${encodeURIComponent(num)}?phone=${encodeURIComponent("0611111111")}`);
      const wrongNum = await getJson(base, `/api/v1/orders/${encodeURIComponent("EA-1999-9999")}?phone=${encodeURIComponent("0699999999")}`);

      assert(ok.status === 200, `ok status ${ok.status}`);
      assert(ok.data.number === num, "tracking number mismatch");
      assert(!("userId" in ok.data), "userId leaked on tracking");
      assert(wrongPhone.status === 404, `wrong phone status ${wrongPhone.status}`);
      assert(wrongNum.status === 404, `wrong number status ${wrongNum.status}`);
      assert(wrongPhone.data.code === "ORDER_NOT_FOUND", `wrong phone code ${wrongPhone.data.code}`);
      assert(wrongNum.data.code === "ORDER_NOT_FOUND", `wrong number code ${wrongNum.data.code}`);
      assert(wrongPhone.data.message === wrongNum.data.message, "mismatch message differs (leaks info)");
      log("tracking: right phone 200, wrong phone/number same 404, no userId", true);
    } catch (e) {
      log("tracking: right phone 200, wrong phone/number same 404, no userId", false, e.message);
    }

  } finally {
    // cleanup: delete created orders (items + history cascade) and restore stock
    try {
      if (createdOrderIds.length) {
        await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
      }
      for (const [variantId, stock] of stockBefore.entries()) {
        await prisma.productVariant.update({ where: { id: variantId }, data: { stock } });
      }
      // restore counters
      for (const [y, last] of counterBefore.entries()) {
        await prisma.orderCounter.update({ where: { year: y }, data: { last } }).catch(() => {});
      }
      // if no counter existed before but we created one and we removed all orders for that year, clean counter row
      if (!counterBefore.has(year)) {
        const remaining = await prisma.order.count({ where: { number: { startsWith: `EA-${year}-` } } });
        if (remaining === 0) await prisma.orderCounter.deleteMany({ where: { year } }).catch(() => {});
      }
      console.log(`CLEANUP - deleted ${createdOrderIds.length} test order(s), restored ${stockBefore.size} variant stock value(s)`);
    } catch (e) {
      console.log(`CLEANUP_FAIL - ${e.message}`);
    }

    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log(`SUMMARY - ${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
}

main().catch(async (e) => {
  console.error(`FATAL - ${e.message}`);
  try { await prisma.$disconnect(); } catch {}
  process.exit(1);
});
