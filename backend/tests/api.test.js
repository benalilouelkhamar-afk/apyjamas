/* Tests de l'API : node --test tests/  (base SQLite temporaire) */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "na-test-"));
process.env.NODE_ENV = "test";
process.env.DB_FILENAME = path.join(tmp, "test.db");
process.env.UPLOAD_DIR = path.join(tmp, "uploads");

const { default: request } = await import("supertest");
const { createApp } = await import("../src/app.js");
const { db, initDatabase } = await import("../src/db/knex.js");

let app, token;
before(async () => { await initDatabase(); app = createApp(); });
after(async () => { await db.destroy(); fs.rmSync(tmp, { recursive: true, force: true }); });

const client = { name: "Salma Test", phone: "0661234567", city: "Casablanca", address: "Maarif, rue 12" };

test("catalogue : catégories et produits filtrés", async () => {
  const cats = await request(app).get("/api/categories").expect(200);
  assert.equal(cats.body.length, 4);
  const nuit = await request(app).get("/api/products?cat=nuit&sort=prix-asc").expect(200);
  assert.equal(nuit.body.length, 4);
  assert.ok(nuit.body[0].price <= nuit.body[1].price);
  assert.ok(Array.isArray(nuit.body[0].images));
  await request(app).get("/api/products/nexiste-pas").expect(404);
});

test("devis : prix lus en base + code promo", async () => {
  const p = (await request(app).get("/api/products/nuisette-fleurie")).body;
  const r = await request(app).post("/api/cart/quote").send({ items: [{ id: p.id, qty: 2, price: 1 }], coupon: "bienvenue10" }).expect(200);
  assert.equal(r.body.subtotal, p.price * 2);
  assert.equal(r.body.discount, Math.round(p.price * 2 * 0.1));
  await request(app).post("/api/cart/quote").send({ items: [{ id: p.id, qty: 1 }], coupon: "FAUX" }).expect(400);
});

test("commande : validation, stock et suivi", async () => {
  const p = (await request(app).get("/api/products/robe-rose-fendue")).body;
  const bad = await request(app).post("/api/orders").send({ ...client, phone: "1234", items: [{ id: p.id, qty: 1 }] }).expect(400);
  assert.match(bad.body.error, /téléphone/);

  const ok = await request(app).post("/api/orders").send({ ...client, items: [{ id: p.id, qty: 2 }] }).expect(201);
  assert.match(ok.body.ref, /^NA-[0-9A-F]{6}$/);
  assert.equal(ok.body.items.length, 1);
  const apres = (await request(app).get("/api/products/robe-rose-fendue")).body;
  assert.equal(apres.stock, p.stock - 2);

  const t = await request(app).get(`/api/orders/track?ref=${ok.body.ref}&phone=+212661234567`).expect(200);
  assert.equal(t.body.status, "nouvelle");
  assert.equal(t.body.phone, undefined);
  await request(app).get(`/api/orders/track?ref=${ok.body.ref}&phone=0700000000`).expect(404);

  await request(app).post("/api/orders").send({ ...client, items: [{ id: p.id, qty: 20 }] }).expect(400);
});

test("produit « prix sur WhatsApp » non commandable", async () => {
  const p = (await request(app).get("/api/products/badla-perles-ivoire")).body;
  assert.equal(p.price, null);
  await request(app).post("/api/orders").send({ ...client, items: [{ id: p.id, qty: 1 }] }).expect(400);
});

test("admin : connexion et protection", async () => {
  await request(app).get("/api/admin/stats").expect(401);
  await request(app).post("/api/admin/login").send({ email: "admin@na-store.ma", password: "faux" }).expect(401);
  const r = await request(app).post("/api/admin/login").send({ email: "admin@na-store.ma", password: "na2026" }).expect(200);
  token = r.body.token;
  const s = await request(app).get("/api/admin/stats").set("authorization", "Bearer " + token).expect(200);
  assert.equal(s.body.orders, 1);
  assert.equal(s.body.serie.length, 14);
});

test("admin : cycle de vie d'une commande (annulation remet le stock)", async () => {
  const auth = { authorization: "Bearer " + token };
  const [o] = (await request(app).get("/api/admin/orders").set(auth)).body;
  const avant = (await request(app).get("/api/products/robe-rose-fendue")).body.stock;
  await request(app).patch(`/api/admin/orders/${o.id}`).set(auth).send({ status: "inconnu" }).expect(400);
  const c = await request(app).patch(`/api/admin/orders/${o.id}`).set(auth).send({ status: "annulee", admin_note: "test" }).expect(200);
  assert.equal(c.body.status, "annulee");
  assert.equal((await request(app).get("/api/products/robe-rose-fendue")).body.stock, avant + 2);
});

test("admin : produits, catégories, coupons, réglages", async () => {
  const auth = { authorization: "Bearer " + token };
  await request(app).post("/api/admin/products").set(auth).send({ name: "" }).expect(400);
  const p = await request(app).post("/api/admin/products").set(auth)
    .send({ name: "Pyjama satin", price: 229, sizes: "S, M", colors: ["Rose"], stock: 5, images: ["/img/produits/nuisette-fleurie.webp"] }).expect(201);
  assert.equal(p.body.slug, "pyjama-satin");
  assert.deepEqual(p.body.sizes, ["S", "M"]);
  const u = await request(app).put(`/api/admin/products/${p.body.id}`).set(auth).send({ ...p.body, price: "", active: false }).expect(200);
  assert.equal(u.body.price, null);
  await request(app).get("/api/products/pyjama-satin").expect(404);
  await request(app).delete(`/api/admin/products/${p.body.id}`).set(auth).expect(204);

  const c = await request(app).post("/api/admin/categories").set(auth).send({ name: "Lingerie" }).expect(201);
  await request(app).post("/api/admin/categories").set(auth).send({ name: "Lingerie" }).expect(409);
  await request(app).delete(`/api/admin/categories/${c.body.id}`).set(auth).expect(204);

  await request(app).post("/api/admin/coupons").set(auth).send({ code: "TROP", type: "pct", value: 95 }).expect(400);
  const k = await request(app).post("/api/admin/coupons").set(auth).send({ code: "ete20", value: 20 }).expect(201);
  assert.equal(k.body.code, "ETE20");

  const s = await request(app).put("/api/admin/settings").set(auth)
    .send({ whatsapp: "+212 600 000000", whatsappDisplay: "+212 600-000000", instagram: "https://instagram.com/x", shippingFee: 25, freeShippingFrom: 0 }).expect(200);
  assert.equal(s.body.whatsapp, "212600000000");
  assert.equal((await request(app).get("/api/settings")).body.shippingFee, 25);
});

test("admin : upload d'image", async () => {
  const r = await request(app).post("/api/admin/upload").set("authorization", "Bearer " + token)
    .attach("images", Buffer.from("RIFF0000WEBPVP8 "), { filename: "a.webp", contentType: "image/webp" }).expect(201);
  assert.match(r.body[0], /^\/uploads\/.+\.webp$/);
});
