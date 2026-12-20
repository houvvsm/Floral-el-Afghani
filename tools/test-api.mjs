import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import * as api from "../frontend/js/api/index.js";
import { toLegacy } from "../frontend/js/api/legacy.js";
import { buildSeedProducts } from "../frontend/js/api/seed.js";

const results = [];

async function test(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS: ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.error(`FAIL: ${name}\n  ${err.stack || err.message}`);
  }
}

await test("Seed loads 12 products", async () => {
  const res = await api.getProducts();
  assert.equal(res.total, 12);
  assert.equal(res.items.length, 12);
});

await test("Filter by category (homme) and type (diffuseur)", async () => {
  const men = await api.getProducts({ category: "homme" });
  assert.equal(men.total, 4);
  const diff = await api.getProducts({ type: "diffuseur" });
  assert.equal(diff.total, 4);
});

await test("Search products by query", async () => {
  const res = await api.getProducts({ q: "Tom Ford" });
  assert.equal(res.total, 1);
  assert.equal(res.items[0].id, "tom-ford-30ml");
});

await test("Category counts match 12 / 4 / 4 / 4", async () => {
  const counts = await api.getCategoryCounts();
  assert.equal(counts.total, 12);
  assert.equal(counts.byCategory.homme, 4);
  assert.equal(counts.byCategory.femme, 4);
  assert.equal(counts.byType.diffuseur, 4);
});

let guestOrder;
await test("Guest order succeeds, ignores client fake price, computes delivery fee, decreases stock", async () => {
  const before = await api.getProduct("tom-ford-30ml");
  const stockBefore = before.variants[0].stock;

  guestOrder = await api.createOrder({
    customer: { name: "Client Test", phone: "0612345678", city: "Casablanca", address: "Maarif" },
    items: [{ productId: "tom-ford-30ml", variantId: "tom-ford-30ml-default", qty: 2, unitPrice: 1 }] // fake unitPrice=1 ignored
  });

  assert.equal(guestOrder.number, "EA-2026-0001");
  assert.equal(guestOrder.subtotal, 20000); // 2 * 100 DH
  assert.equal(guestOrder.deliveryFee, 2000); // Casablanca 20 DH (< 300 DH)
  assert.equal(guestOrder.total, 22000);
  assert.equal(guestOrder.status, "pending");

  const after = await api.getProduct("tom-ford-30ml");
  assert.equal(after.variants[0].stock, stockBefore - 2);
});

await test("Rejects invalid Moroccan phone and unknown city", async () => {
  await assert.rejects(
    () =>
      api.createOrder({
        customer: { name: "Test", phone: "12345", city: "Casablanca", address: "Maarif" },
        items: [{ productId: "tom-ford-30ml", qty: 1 }]
      }),
    (e) => e.status === 400 && e.code === "INVALID_PHONE"
  );

  await assert.rejects(
    () =>
      api.createOrder({
        customer: { name: "Test", phone: "0612345678", city: "Inconnue", address: "Maarif" },
        items: [{ productId: "tom-ford-30ml", qty: 1 }]
      }),
    (e) => e.status === 400 && e.code === "INVALID_CITY"
  );
});

await test("trackOrder succeeds with matching number + phone and fails with wrong phone", async () => {
  const found = await api.trackOrder({ number: guestOrder.number, phone: "0612345678" });
  assert.equal(found.id, guestOrder.id);

  await assert.rejects(
    () => api.trackOrder({ number: guestOrder.number, phone: "0699999999" }),
    (e) => e.status === 404
  );
});

await test("Register, login, getMe, and normal user receives 403 on admin endpoints", async () => {
  const reg = await api.register({
    name: "Nadia",
    email: "nadia@test.ma",
    phone: "0622334455",
    password: "Password123!"
  });
  assert.equal(reg.user.role, "user");

  const me = await api.getMe();
  assert.equal(me.email, "nadia@test.ma");

  await assert.rejects(() => api.getAdminStats(), (e) => e.status === 403 && e.code === "FORBIDDEN");
  await api.logout();
  assert.equal(await api.getMe(), null);
});

await test("Admin status transitions (valid & invalid), stock restore on cancel, and audit logs", async () => {
  const { user } = await api.login({ email: "admin@elafghani.test", password: "Admin2026!" });
  assert.equal(user.role, "admin");

  // Valid: pending -> confirmed -> shipped
  const confirmed = await api.updateOrderStatus(guestOrder.id, { status: "confirmed", note: "OK WhatsApp" });
  assert.equal(confirmed.status, "confirmed");
  assert.equal(confirmed.statusHistory.length, 2);

  // Invalid: confirmed -> pending (backwards)
  await assert.rejects(
    () => api.updateOrderStatus(guestOrder.id, { status: "pending" }),
    (e) => e.status === 409 && e.code === "INVALID_TRANSITION"
  );

  // Valid: confirmed -> cancelled restores stock
  const cancelled = await api.updateOrderStatus(guestOrder.id, { status: "cancelled", note: "Client annulé" });
  assert.equal(cancelled.status, "cancelled");
  const prod = await api.getProduct("tom-ford-30ml");
  assert.equal(prod.variants[0].stock, 50);

  // Invalid: cancelled -> confirmed (final state)
  await assert.rejects(
    () => api.updateOrderStatus(guestOrder.id, { status: "confirmed" }),
    (e) => e.status === 409
  );

  const logs = await api.listLogs();
  assert.ok(logs.items.some((l) => l.action === "login"));
  assert.ok(logs.items.some((l) => l.action === "create" && l.entity === "order"));
  assert.ok(logs.items.some((l) => l.action === "status_change"));
});

await test("Custom pack lines are accepted in createOrder", async () => {
  await api.logout();
  const packOrder = await api.createOrder({
    customer: { name: "Pack Client", phone: "0655443322", city: "Rabat", address: "Agdal" },
    items: [
      {
        kind: "custom-pack",
        customTitle: "Coffret Sur-Mesure (3×30ml)",
        customSub: "Tom Ford · Dior Intense · Armani You",
        customPrice: 25000,
        customImg: "../assets/hero-perfume.jpg",
        qty: 1
      }
    ]
  });
  assert.equal(packOrder.subtotal, 25000);
  assert.equal(packOrder.deliveryFee, 3500);
  assert.equal(packOrder.total, 28500);
});

await test("toLegacy(seed) deeply equals every original data.js entry", async () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync("frontend/js/data.js", "utf8"), sandbox);
  const original = JSON.parse(JSON.stringify(sandbox.window.FEA_PRODUCTS));
  const seed = buildSeedProducts();

  assert.equal(seed.length, original.length);
  for (let i = 0; i < seed.length; i += 1) {
    assert.deepEqual(toLegacy(seed[i]), original[i]);
  }
});

const failed = results.filter((r) => !r.ok).length;
console.log(`\nSummary: ${results.length - failed}/${results.length} passed.`);
if (failed > 0) process.exit(1);
