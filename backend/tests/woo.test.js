/* Mode WooCommerce : l'API parle à un faux WooCommerce (même format que wc/v3) */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import crypto from "node:crypto";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const KEY = "ck_test", SECRET = "cs_test";
const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

/* ---------- faux WooCommerce ---------- */
const cats = [{ id: 15, slug: "non-classe", name: "Non classé", count: 0, description: "", image: null, menu_order: 0 },
  { id: 20, slug: "nuit", name: "Nuisettes &amp; Pyjamas", count: 2, description: "<p>Dentelle</p>", image: { src: "http://wc/n.webp" }, menu_order: 1 }];
const products = [
  { id: 88, slug: "ensemble-mariee", name: "Ensemble Mariée", status: "publish", type: "variable", price: "349", regular_price: "", on_sale: true,
    price_html: '<del aria-hidden="true"><span class="woocommerce-Price-amount amount"><bdi>420&nbsp;<span>د.م.</span></bdi></span></del> <ins>349</ins>',
    short_description: "<p>Satin &amp; tulle</p>", description: "", categories: [{ id: 20, slug: "nuit", name: "Nuisettes &amp; Pyjamas" }],
    attributes: [{ name: "Couleur", options: ["Blanc"] }, { name: "Taille", options: ["S", "M", "L"] }], images: [{ src: "http://wc/a.webp" }],
    stock_status: "instock", manage_stock: true, stock_quantity: 12, featured: true, menu_order: 0, meta_data: [{ key: "_na_badge", value: "Best-seller" }] },
  { id: 93, slug: "nuisette-ivoire", name: "Nuisette ivoire", status: "publish", type: "simple", price: "249", regular_price: "249", on_sale: false, price_html: "",
    short_description: "Dentelle", categories: [{ id: 20, slug: "nuit", name: "Nuisettes" }], attributes: [{ name: "Taille", options: ["M", "L"] }],
    images: [{ src: "http://wc/b.webp" }], stock_status: "instock", manage_stock: false, stock_quantity: null, featured: false, menu_order: 1, meta_data: [] },
  { id: 152, slug: "badla-pro", name: "Badla Professional", status: "publish", type: "simple", price: "", regular_price: "", on_sale: false, price_html: "",
    short_description: "", categories: [{ id: 20, slug: "nuit", name: "Nuisettes" }], attributes: [], images: [], stock_status: "instock", manage_stock: false, featured: false, menu_order: 2, meta_data: [] }
];
const variations = { 88: ["S", "M", "L"].map((t, i) => ({ id: 900 + i, attributes: [{ name: "Couleur", option: "Blanc" }, { name: "Taille", option: t }] })) };
const orders = new Map();
let lastOrderBody = null, badSignatures = 0;

function checkOAuth(req, url) {
  const q = Object.fromEntries(url.searchParams);
  const sig = q.oauth_signature; delete q.oauth_signature;
  const norm = Object.keys(q).sort().map((k) => `${enc(k)}=${enc(q[k])}`).join("&");
  const base = [req.method, enc(`http://${req.headers.host}${url.pathname}`), enc(norm)].join("&");
  const ok = q.oauth_consumer_key === KEY && sig === crypto.createHmac("sha256", `${SECRET}&`).update(base).digest("base64");
  if (!ok) badSignatures++;
  return ok;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const send = (code, data, pages = 1) => { res.writeHead(code, { "content-type": "application/json", "x-wp-totalpages": String(pages) }); res.end(JSON.stringify(data)); };
  if (!checkOAuth(req, url)) return send(401, { code: "woocommerce_rest_authentication_error", message: "Signature invalide" });
  const p = url.pathname.replace("/boutique/wp-json/wc/v3/", "");
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    if (p === "products") return send(200, products);
    if (p === "products/categories") return send(200, cats);
    const v = p.match(/^products\/(\d+)\/variations$/);
    if (v) return send(200, variations[v[1]] || []);
    if (p === "coupons") return send(200, url.searchParams.get("code") === "bienvenue10" ? [{ code: "bienvenue10", amount: "10.00", discount_type: "percent", minimum_amount: "200.00" }] : []);
    if (p === "orders" && req.method === "POST") {
      const o = JSON.parse(body); lastOrderBody = o;
      const id = 1000 + orders.size;
      const line_items = o.line_items.map((l, i) => {
        const prod = products.find((x) => x.id === l.product_id);
        const price = Number(prod.price);
        return { id: i + 1, product_id: l.product_id, variation_id: l.variation_id || 0, name: prod.name, quantity: l.quantity, price, subtotal: String(price * l.quantity), total: String(price * l.quantity), meta_data: l.meta_data || [{ key: "pa_taille", value: "M" }], image: { src: prod.images[0]?.src || "" } };
      });
      const sub = line_items.reduce((t, l) => t + Number(l.subtotal), 0);
      const disc = o.coupon_lines ? Math.round(sub * 0.1) : 0;
      const order = { id, number: `NA-${id}`, status: o.status, date_created: "2026-11-30T10:00:00", billing: o.billing, customer_note: o.customer_note, line_items,
        shipping_total: o.shipping_lines[0].total, discount_total: String(disc), total: String(sub - disc + Number(o.shipping_lines[0].total)), coupon_lines: o.coupon_lines || [] };
      orders.set(id, order);
      return send(201, order);
    }
    const g = p.match(/^orders\/(\d+)$/);
    if (g) return orders.has(Number(g[1])) ? send(200, orders.get(Number(g[1]))) : send(404, { code: "woocommerce_rest_shop_order_invalid_id", message: "ID non valide." });
    send(404, { code: "rest_no_route", message: "Aucune route" });
  });
});

/* ---------- application en mode WooCommerce ---------- */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "na-woo-"));
let app, db;
before(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  Object.assign(process.env, {
    NODE_ENV: "test", DB_FILENAME: path.join(tmp, "t.db"), UPLOAD_DIR: path.join(tmp, "up"), DATA_SOURCE: "woocommerce",
    WC_URL: `http://127.0.0.1:${server.address().port}/boutique/`, WC_CONSUMER_KEY: KEY, WC_CONSUMER_SECRET: SECRET
  });
  const knex = await import("../src/db/knex.js");
  db = knex.db; await knex.initDatabase();
  app = (await import("../src/app.js")).createApp();
});
after(async () => { await db.destroy(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

const request = (await import("supertest")).default;

test("woo : catégories et produits convertis au format du site", async () => {
  const c = await request(app).get("/api/categories").expect(200);
  assert.deepEqual(c.body.map((x) => x.slug), ["nuit"]);
  assert.equal(c.body[0].name, "Nuisettes & Pyjamas");
  assert.equal(c.body[0].name_ar, "ملابس النوم");

  const list = await request(app).get("/api/products?cat=nuit&sort=prix-asc").expect(200);
  assert.deepEqual(list.body.map((p) => p.slug), ["nuisette-ivoire", "ensemble-mariee", "badla-pro"]);
  const m = list.body.find((p) => p.slug === "ensemble-mariee");
  assert.equal(m.price, 349);
  assert.equal(m.old_price, 420);
  assert.equal(m.badge, "Best-seller");
  assert.deepEqual(m.sizes, ["S", "M", "L"]);
  assert.equal(m.description, "Satin & tulle");
  assert.equal(list.body.find((p) => p.slug === "badla-pro").price, null);

  const one = await request(app).get("/api/products/ensemble-mariee").expect(200);
  assert.equal(one.body.related.length, 2);
  await request(app).get("/api/products/inconnu").expect(404);
  const s = await request(app).get("/api/settings").expect(200);
  assert.equal(s.body.source, "woocommerce");
  assert.equal(badSignatures, 0);
});

test("woo : panier, commande puis suivi", async () => {
  const items = [{ id: 88, qty: 1, size: "M", color: "Blanc" }, { id: 93, qty: 1, size: "L" }];
  const q = await request(app).post("/api/cart/quote").send({ items, coupon: "BIENVENUE10" }).expect(200);
  assert.equal(q.body.subtotal, 598);
  assert.equal(q.body.discount, 60);
  assert.equal(q.body.coupon, "BIENVENUE10");
  await request(app).post("/api/cart/quote").send({ items, coupon: "FAUX" }).expect(400);
  await request(app).post("/api/cart/quote").send({ items: [{ id: 152, qty: 1 }] }).expect(400);

  const o = await request(app).post("/api/orders").send({ items, coupon: "BIENVENUE10", name: "Salma Test", phone: "06 61 23 45 67", city: "Casablanca", address: "Maarif, rue 12" }).expect(201);
  assert.match(o.body.ref, /^NA-\d+$/);
  assert.equal(lastOrderBody.payment_method, "cod");
  assert.equal(lastOrderBody.line_items[0].variation_id, 901);
  assert.equal(lastOrderBody.billing.phone, "0661234567");
  assert.deepEqual(lastOrderBody.coupon_lines, [{ code: "bienvenue10" }]);

  const t = await request(app).get(`/api/orders/track?ref=${o.body.ref}&phone=0661234567`).expect(200);
  assert.equal(t.body.status, "nouvelle");
  assert.equal(t.body.items.length, 2);
  assert.equal(t.body.phone, undefined);
  await request(app).get(`/api/orders/track?ref=${o.body.ref}&phone=0700000000`).expect(404);
  await request(app).get("/api/orders/track?ref=NA-9999&phone=0661234567").expect(404);
  assert.equal(badSignatures, 0);
});
