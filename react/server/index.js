/* N&A — API Express */
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { db, row, getSettings, setSettings, STATUTS, UPLOAD_DIR, DATA_DIR } from "./db.js";
import { seed } from "./seed.js";

const ici = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 4000;

/* secret JWT : variable d'env, sinon généré une fois et gardé dans data/ */
const SECRET = process.env.JWT_SECRET || (() => {
  const f = path.join(DATA_DIR, ".jwt-secret");
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString("hex"));
  return fs.readFileSync(f, "utf8");
})();

if (seed()) console.log("Base initialisée avec les produits N&A (admin : admin@na-store.ma / na2026)");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "7d" }));

/* ---------- outils ---------- */
const err = (res, code, message) => res.status(code).json({ error: message });
const slugify = (s) => s.toString().normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80) || "produit";
const uniqueSlug = (base, id = 0) => {
  let s = slugify(base), i = 2;
  while (db.prepare("SELECT id FROM products WHERE slug = ? AND id != ?").get(s, id)) s = `${slugify(base)}-${i++}`;
  return s;
};
const produitsSQL = `SELECT p.*, c.slug AS category_slug, c.name AS category_name FROM products p LEFT JOIN categories c ON c.id = p.category_id`;
const str = (v, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const entier = (v) => (v === null || v === "" || v === undefined ? null : Math.max(0, Math.round(Number(v)) || 0));

function auth(req, res, next) {
  const h = req.headers.authorization || "";
  try {
    req.admin = jwt.verify(h.replace(/^Bearer /, ""), SECRET);
    next();
  } catch {
    err(res, 401, "Session expirée, reconnectez-vous.");
  }
}

/* calcule un panier côté serveur (prix toujours lus en base) */
function calculer(items, codeCoupon) {
  const s = getSettings();
  if (!Array.isArray(items) || !items.length) throw new Error("Le panier est vide.");
  const lignes = items.slice(0, 50).map((it) => {
    const p = row(db.prepare("SELECT * FROM products WHERE id = ? AND active = 1").get(Number(it.id)));
    if (!p) throw new Error("Un produit du panier n'est plus disponible.");
    if (p.price == null) throw new Error(`« ${p.name} » se commande sur WhatsApp.`);
    const qty = Math.min(20, Math.max(1, parseInt(it.qty) || 1));
    if (p.stock < qty) throw new Error(`Stock insuffisant pour « ${p.name} » (reste ${p.stock}).`);
    const size = p.sizes.includes(it.size) ? it.size : p.sizes[0] || "";
    const color = p.colors.includes(it.color) ? it.color : p.colors[0] || "";
    return { id: p.id, slug: p.slug, name: p.name, image: p.images[0] || "", price: p.price, qty, size, color, total: p.price * qty };
  });
  const subtotal = lignes.reduce((t, l) => t + l.total, 0);
  let discount = 0, coupon = null;
  if (codeCoupon) {
    const c = db.prepare("SELECT * FROM coupons WHERE code = ? COLLATE NOCASE AND active = 1").get(String(codeCoupon).trim());
    if (!c) throw new Error("Code promo invalide.");
    if (subtotal < c.min_total) throw new Error(`Ce code est valable dès ${c.min_total} DH d'achat.`);
    discount = c.type === "pct" ? Math.round((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
    coupon = c.code;
  }
  const shipping = s.freeShippingFrom && subtotal - discount >= s.freeShippingFrom ? 0 : s.shippingFee;
  return { items: lignes, subtotal, discount, shipping, total: subtotal - discount + shipping, coupon };
}

/* ================= API publique ================= */
app.get("/api/settings", (req, res) => {
  const { whatsapp, whatsappDisplay, instagram, shippingFee, freeShippingFrom, announcement, shopName } = getSettings();
  res.json({ whatsapp, whatsappDisplay, instagram, shippingFee, freeShippingFrom, announcement, shopName });
});

app.get("/api/categories", (req, res) => {
  res.json(db.prepare(`SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.active = 1) AS count FROM categories c ORDER BY position, id`).all());
});

app.get("/api/products", (req, res) => {
  const { cat, q, sort, featured, slugs } = req.query;
  const w = ["p.active = 1"], args = [];
  if (cat) { w.push("c.slug = ?"); args.push(cat); }
  if (q) { w.push("(p.name LIKE ? OR p.description LIKE ?)"); args.push(`%${q}%`, `%${q}%`); }
  if (featured) w.push("p.featured = 1");
  if (slugs) { const l = String(slugs).split(",").slice(0, 30); w.push(`p.slug IN (${l.map(() => "?").join(",")})`); args.push(...l); }
  const ordre = { "prix-asc": "p.price IS NULL, p.price ASC", "prix-desc": "p.price DESC", nouveau: "p.id DESC" }[sort] || "p.position, p.id";
  const liste = db.prepare(`${produitsSQL} WHERE ${w.join(" AND ")} ORDER BY ${ordre}`).all(...args).map(row);
  if (slugs) { const l = String(slugs).split(","); liste.sort((a, b) => l.indexOf(a.slug) - l.indexOf(b.slug)); }
  res.json(liste);
});

app.get("/api/products/:slug", (req, res) => {
  const p = row(db.prepare(`${produitsSQL} WHERE p.slug = ? AND p.active = 1`).get(req.params.slug));
  if (!p) return err(res, 404, "Produit introuvable.");
  const similaires = db.prepare(`${produitsSQL} WHERE p.active = 1 AND p.category_id = ? AND p.id != ? ORDER BY p.position LIMIT 4`).all(p.category_id, p.id).map(row);
  res.json({ ...p, similaires });
});

app.post("/api/cart/quote", (req, res) => {
  try { res.json(calculer(req.body.items, req.body.coupon)); }
  catch (e) { err(res, 400, e.message); }
});

app.post("/api/orders", (req, res) => {
  const b = req.body || {};
  const name = str(b.name, 80), phone = str(b.phone, 20).replace(/[^\d+]/g, ""), city = str(b.city, 60), address = str(b.address, 300);
  if (!name || !city || !address) return err(res, 400, "Merci de remplir nom, ville et adresse.");
  if (!/^(\+212|0)[5-7]\d{8}$/.test(phone)) return err(res, 400, "Numéro de téléphone marocain invalide (ex. 06 12 34 56 78).");
  try {
    const ref = db.transaction(() => {
      const c = calculer(b.items, b.coupon);
      const dec = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?");
      for (const l of c.items) if (!dec.run(l.qty, l.id, l.qty).changes) throw new Error(`Stock insuffisant pour « ${l.name} ».`);
      if (c.coupon) db.prepare("UPDATE coupons SET uses = uses + 1 WHERE code = ?").run(c.coupon);
      const ref = "NA-" + crypto.randomBytes(3).toString("hex").toUpperCase();
      db.prepare(`INSERT INTO orders(ref, customer_name, phone, city, address, note, items, subtotal, shipping, discount, total, coupon)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`).run(ref, name, phone, city, address, str(b.note, 500), JSON.stringify(c.items), c.subtotal, c.shipping, c.discount, c.total, c.coupon);
      return ref;
    })();
    res.status(201).json(row(db.prepare("SELECT * FROM orders WHERE ref = ?").get(ref)));
  } catch (e) { err(res, 400, e.message); }
});

/* suivi : référence + téléphone */
app.get("/api/orders/track", (req, res) => {
  const ref = str(req.query.ref, 20).toUpperCase(), phone = str(req.query.phone, 20).replace(/[^\d+]/g, "");
  const o = db.prepare("SELECT ref, customer_name, city, items, subtotal, shipping, discount, total, status, created_at, updated_at, phone FROM orders WHERE ref = ?").get(ref);
  if (!o || o.phone.slice(-8) !== phone.slice(-8)) return err(res, 404, "Aucune commande avec cette référence et ce numéro.");
  delete o.phone;
  res.json(row(o));
});

/* ================= API admin ================= */
app.post("/api/admin/login", (req, res) => {
  const a = db.prepare("SELECT * FROM admins WHERE email = ? COLLATE NOCASE").get(str(req.body?.email, 120));
  if (!a || !bcrypt.compareSync(String(req.body?.password || ""), a.password_hash)) return err(res, 401, "Email ou mot de passe incorrect.");
  res.json({ token: jwt.sign({ id: a.id, email: a.email, name: a.name }, SECRET, { expiresIn: "7d" }), admin: { email: a.email, name: a.name } });
});
app.get("/api/admin/me", auth, (req, res) => res.json(req.admin));
app.put("/api/admin/password", auth, (req, res) => {
  const a = db.prepare("SELECT * FROM admins WHERE id = ?").get(req.admin.id);
  if (!bcrypt.compareSync(String(req.body.current || ""), a.password_hash)) return err(res, 400, "Mot de passe actuel incorrect.");
  if (String(req.body.next || "").length < 6) return err(res, 400, "Le nouveau mot de passe doit faire au moins 6 caractères.");
  db.prepare("UPDATE admins SET password_hash = ? WHERE id = ?").run(bcrypt.hashSync(req.body.next, 10), a.id);
  res.json({ ok: true });
});

app.get("/api/admin/stats", auth, (req, res) => {
  const ok = "status != 'annulee'";
  const g = (sql, ...a) => db.prepare(sql).get(...a);
  const jours = db.prepare(`SELECT date(created_at) d, COUNT(*) n, SUM(total) ca FROM orders WHERE ${ok} AND created_at >= date('now','-13 days') GROUP BY d`).all();
  const serie = [...Array(14)].map((_, i) => {
    const d = new Date(Date.now() - (13 - i) * 864e5).toISOString().slice(0, 10);
    const j = jours.find((x) => x.d === d);
    return { date: d, orders: j?.n || 0, revenue: j?.ca || 0 };
  });
  res.json({
    revenue: g(`SELECT COALESCE(SUM(total),0) v FROM orders WHERE ${ok}`).v,
    revenueMonth: g(`SELECT COALESCE(SUM(total),0) v FROM orders WHERE ${ok} AND created_at >= date('now','start of month')`).v,
    orders: g("SELECT COUNT(*) v FROM orders").v,
    pending: g("SELECT COUNT(*) v FROM orders WHERE status = 'nouvelle'").v,
    products: g("SELECT COUNT(*) v FROM products").v,
    lowStock: db.prepare("SELECT id, name, stock, images FROM products WHERE stock <= 3 AND active = 1 ORDER BY stock LIMIT 6").all().map(row),
    byStatus: Object.fromEntries(STATUTS.map((s) => [s, g("SELECT COUNT(*) v FROM orders WHERE status = ?", s).v])),
    top: db.prepare(`SELECT json_extract(j.value,'$.name') name, SUM(json_extract(j.value,'$.qty')) qty, SUM(json_extract(j.value,'$.total')) total
      FROM orders o, json_each(o.items) j WHERE o.${ok} GROUP BY name ORDER BY qty DESC LIMIT 5`).all(),
    serie,
    recent: db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 6").all().map(row)
  });
});

/* commandes */
app.get("/api/admin/orders", auth, (req, res) => {
  const { status, q } = req.query, w = [], a = [];
  if (status && STATUTS.includes(status)) { w.push("status = ?"); a.push(status); }
  if (q) { w.push("(ref LIKE ? OR customer_name LIKE ? OR phone LIKE ? OR city LIKE ?)"); a.push(...Array(4).fill(`%${q}%`)); }
  res.json(db.prepare(`SELECT * FROM orders ${w.length ? "WHERE " + w.join(" AND ") : ""} ORDER BY id DESC LIMIT 500`).all(...a).map(row));
});
app.get("/api/admin/orders/:id", auth, (req, res) => {
  const o = row(db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id));
  o ? res.json(o) : err(res, 404, "Commande introuvable.");
});
app.patch("/api/admin/orders/:id", auth, (req, res) => {
  const o = db.prepare("SELECT * FROM orders WHERE id = ?").get(req.params.id);
  if (!o) return err(res, 404, "Commande introuvable.");
  const status = req.body.status ?? o.status;
  if (!STATUTS.includes(status)) return err(res, 400, "Statut inconnu.");
  db.transaction(() => {
    /* annulation : on remet le stock ; ré-activation : on le reprend */
    const items = JSON.parse(o.items);
    const st = db.prepare("UPDATE products SET stock = stock + ? WHERE id = ?");
    if (status === "annulee" && o.status !== "annulee") items.forEach((l) => st.run(l.qty, l.id));
    if (o.status === "annulee" && status !== "annulee") items.forEach((l) => st.run(-l.qty, l.id));
    db.prepare("UPDATE orders SET status = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?")
      .run(status, req.body.admin_note !== undefined ? str(req.body.admin_note, 1000) : o.admin_note, o.id);
  })();
  res.json(row(db.prepare("SELECT * FROM orders WHERE id = ?").get(o.id)));
});
app.delete("/api/admin/orders/:id", auth, (req, res) => {
  db.prepare("DELETE FROM orders WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

/* produits */
app.get("/api/admin/products", auth, (req, res) => {
  res.json(db.prepare(`${produitsSQL} ORDER BY p.position, p.id`).all().map(row));
});
app.get("/api/admin/products/:id", auth, (req, res) => {
  const p = row(db.prepare(`${produitsSQL} WHERE p.id = ?`).get(req.params.id));
  p ? res.json(p) : err(res, 404, "Produit introuvable.");
});
function lireProduit(b, id = 0) {
  const name = str(b.name, 120);
  if (!name) throw new Error("Le nom est obligatoire.");
  const liste = (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((x) => String(x).trim()).filter(Boolean).slice(0, 20);
  return {
    name, slug: uniqueSlug(b.slug || name, id),
    category_id: b.category_id ? Number(b.category_id) : null,
    price: entier(b.price), old_price: entier(b.old_price), badge: str(b.badge, 30) || null,
    description: str(b.description, 3000), sizes: JSON.stringify(liste(b.sizes)), colors: JSON.stringify(liste(b.colors)),
    images: JSON.stringify((Array.isArray(b.images) ? b.images : []).filter((s) => typeof s === "string" && /^\/(img|uploads)\//.test(s)).slice(0, 10)),
    stock: entier(b.stock) ?? 0, active: b.active === false ? 0 : 1, featured: b.featured ? 1 : 0
  };
}
app.post("/api/admin/products", auth, (req, res) => {
  try {
    const p = lireProduit(req.body);
    p.position = db.prepare("SELECT COALESCE(MAX(position),0)+1 v FROM products").get().v;
    const id = db.prepare(`INSERT INTO products(name, slug, category_id, price, old_price, badge, description, sizes, colors, images, stock, active, featured, position)
      VALUES(@name,@slug,@category_id,@price,@old_price,@badge,@description,@sizes,@colors,@images,@stock,@active,@featured,@position)`).run(p).lastInsertRowid;
    res.status(201).json(row(db.prepare("SELECT * FROM products WHERE id = ?").get(id)));
  } catch (e) { err(res, 400, e.message); }
});
app.put("/api/admin/products/:id", auth, (req, res) => {
  const id = Number(req.params.id);
  if (!db.prepare("SELECT id FROM products WHERE id = ?").get(id)) return err(res, 404, "Produit introuvable.");
  try {
    const p = lireProduit(req.body, id);
    db.prepare(`UPDATE products SET name=@name, slug=@slug, category_id=@category_id, price=@price, old_price=@old_price, badge=@badge, description=@description,
      sizes=@sizes, colors=@colors, images=@images, stock=@stock, active=@active, featured=@featured WHERE id=@id`).run({ ...p, id });
    res.json(row(db.prepare("SELECT * FROM products WHERE id = ?").get(id)));
  } catch (e) { err(res, 400, e.message); }
});
app.delete("/api/admin/products/:id", auth, (req, res) => {
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

/* upload d'images */
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, f, cb) => cb(null, Date.now().toString(36) + "-" + crypto.randomBytes(3).toString("hex") + path.extname(f.originalname).toLowerCase())
  }),
  limits: { fileSize: 6 * 1024 * 1024, files: 10 },
  fileFilter: (req, f, cb) => cb(null, /^image\/(jpeg|png|webp|gif|avif)$/.test(f.mimetype))
});
app.post("/api/admin/upload", auth, upload.array("images", 10), (req, res) => {
  if (!req.files?.length) return err(res, 400, "Aucune image valide (jpg, png, webp, max 6 Mo).");
  res.json(req.files.map((f) => "/uploads/" + f.filename));
});

/* catégories */
app.post("/api/admin/categories", auth, (req, res) => {
  const name = str(req.body.name, 80);
  if (!name) return err(res, 400, "Le nom est obligatoire.");
  try {
    const id = db.prepare("INSERT INTO categories(slug, name, name_ar, description, image, position) VALUES(?,?,?,?,?,(SELECT COALESCE(MAX(position),0)+1 FROM categories))")
      .run(slugify(req.body.slug || name), name, str(req.body.name_ar, 80), str(req.body.description, 300), str(req.body.image, 300)).lastInsertRowid;
    res.status(201).json(db.prepare("SELECT * FROM categories WHERE id = ?").get(id));
  } catch { err(res, 400, "Ce lien (slug) existe déjà."); }
});
app.put("/api/admin/categories/:id", auth, (req, res) => {
  const name = str(req.body.name, 80);
  if (!name) return err(res, 400, "Le nom est obligatoire.");
  try {
    db.prepare("UPDATE categories SET name=?, slug=?, name_ar=?, description=?, image=? WHERE id=?")
      .run(name, slugify(req.body.slug || name), str(req.body.name_ar, 80), str(req.body.description, 300), str(req.body.image, 300), req.params.id);
    res.json(db.prepare("SELECT * FROM categories WHERE id = ?").get(req.params.id));
  } catch { err(res, 400, "Ce lien (slug) existe déjà."); }
});
app.delete("/api/admin/categories/:id", auth, (req, res) => {
  db.prepare("DELETE FROM categories WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

/* coupons */
app.get("/api/admin/coupons", auth, (req, res) => res.json(db.prepare("SELECT * FROM coupons ORDER BY id DESC").all()));
app.post("/api/admin/coupons", auth, (req, res) => {
  const code = str(req.body.code, 30).toUpperCase().replace(/\s/g, "");
  const value = entier(req.body.value);
  if (!code || !value) return err(res, 400, "Code et valeur obligatoires.");
  if (req.body.type === "pct" && value > 90) return err(res, 400, "Maximum 90 %.");
  try {
    const id = db.prepare("INSERT INTO coupons(code, type, value, min_total, active) VALUES(?,?,?,?,1)")
      .run(code, req.body.type === "fixe" ? "fixe" : "pct", value, entier(req.body.min_total) || 0).lastInsertRowid;
    res.status(201).json(db.prepare("SELECT * FROM coupons WHERE id = ?").get(id));
  } catch { err(res, 400, "Ce code existe déjà."); }
});
app.patch("/api/admin/coupons/:id", auth, (req, res) => {
  db.prepare("UPDATE coupons SET active = ? WHERE id = ?").run(req.body.active ? 1 : 0, req.params.id);
  res.json(db.prepare("SELECT * FROM coupons WHERE id = ?").get(req.params.id));
});
app.delete("/api/admin/coupons/:id", auth, (req, res) => {
  db.prepare("DELETE FROM coupons WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

/* réglages */
app.get("/api/admin/settings", auth, (req, res) => res.json(getSettings()));
app.put("/api/admin/settings", auth, (req, res) => {
  const b = req.body || {};
  setSettings({
    whatsapp: str(b.whatsapp, 20).replace(/\D/g, ""),
    whatsappDisplay: str(b.whatsappDisplay, 30),
    instagram: str(b.instagram, 200),
    announcement: str(b.announcement, 200),
    shippingFee: entier(b.shippingFee) ?? 0,
    freeShippingFrom: entier(b.freeShippingFrom) ?? 0
  });
  res.json(getSettings());
});

/* clientes (déduites des commandes) */
app.get("/api/admin/customers", auth, (req, res) => {
  res.json(db.prepare(`SELECT phone, MAX(customer_name) name, MAX(city) city, COUNT(*) orders, SUM(CASE WHEN status != 'annulee' THEN total ELSE 0 END) spent, MAX(created_at) last
    FROM orders GROUP BY phone ORDER BY last DESC`).all());
});

app.use("/api", (req, res) => err(res, 404, "Route inconnue."));

/* production : on sert le build React */
const dist = path.join(ici, "..", "client", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist, { maxAge: "1h", index: false }));
  app.get(/.*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use((e, req, res, next) => {
  console.error(e);
  err(res, e instanceof multer.MulterError ? 400 : 500, e instanceof multer.MulterError ? "Image trop lourde (max 6 Mo)." : "Erreur serveur.");
});

app.listen(PORT, () => console.log(`API N&A → http://localhost:${PORT}`));
