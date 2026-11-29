/* Remplit la base avec les catégories, produits, un compte admin et un coupon.
   node server/seed.js          -> seulement si la base est vide
   node server/seed.js --reset  -> vide tout et recommence */
import bcrypt from "bcryptjs";
import { db, setSettings } from "./db.js";
import { CATEGORIES, PRODUITS } from "./seed-data.js";

export function seed({ reset = false } = {}) {
  if (reset) db.exec("DELETE FROM orders; DELETE FROM products; DELETE FROM categories; DELETE FROM coupons; DELETE FROM admins; DELETE FROM settings;");
  if (db.prepare("SELECT COUNT(*) n FROM categories").get().n > 0) return false;

  const insCat = db.prepare("INSERT INTO categories(slug, name, name_ar, description, image, position) VALUES(?,?,?,?,?,?)");
  const insProd = db.prepare(`INSERT INTO products(slug, name, category_id, price, old_price, badge, description, sizes, colors, images, stock, featured, position)
    VALUES(@slug,@name,@category_id,@price,@old_price,@badge,@description,@sizes,@colors,@images,@stock,@featured,@position)`);
  const vedettes = ["peignoir-tulle-blanc", "robe-lacets-bordeaux", "nuisette-dentelle-ivoire", "badla-saidi-bordeaux"];

  db.transaction(() => {
    const ids = {};
    CATEGORIES.forEach((c, i) => { ids[c.id] = insCat.run(c.id, c.nom, c.ar, c.texte, c.image.replace("images/", "/img/"), i).lastInsertRowid; });
    PRODUITS.forEach((p, i) => insProd.run({
      slug: p.id, name: p.nom, category_id: ids[p.categorie], price: p.prix, old_price: p.ancienPrix, badge: p.badge,
      description: p.description, sizes: JSON.stringify(p.tailles), colors: JSON.stringify(p.couleurs),
      images: JSON.stringify(p.images.map((s) => s.replace("images/", "/img/"))),
      stock: p.prix == null ? 2 : 12, featured: vedettes.includes(p.id) ? 1 : 0, position: i
    }));
    db.prepare("INSERT INTO coupons(code, type, value, min_total) VALUES('BIENVENUE10','pct',10,200)").run();
    const email = process.env.ADMIN_EMAIL || "admin@na-store.ma";
    const mdp = process.env.ADMIN_PASSWORD || "na2026";
    db.prepare("INSERT INTO admins(email, password_hash, name) VALUES(?,?,?)").run(email, bcrypt.hashSync(mdp, 10), "Admin N&A");
    setSettings({ shippingFee: 30, freeShippingFrom: 299 });
  })();
  return true;
}

if (process.argv[1] && process.argv[1].endsWith("seed.js")) {
  const fait = seed({ reset: process.argv.includes("--reset") });
  console.log(fait ? "Base remplie ✔  (admin : admin@na-store.ma / na2026)" : "La base contient déjà des données (utilisez --reset).");
}
