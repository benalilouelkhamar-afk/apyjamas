/* Seed : catégories, produits, code promo, réglages et compte admin */
import bcrypt from "bcryptjs";
import { CATEGORIES, PRODUITS } from "../seed-data/catalogue.js";
import { env } from "../../config/env.js";

const VEDETTES = ["peignoir-tulle-blanc", "robe-lacets-bordeaux", "nuisette-dentelle-ivoire", "badla-saidi-bordeaux"];
const img = (s) => s.replace(/^images\//, "/img/");

export async function seed(knex) {
  for (const t of ["order_items", "orders", "products", "categories", "coupons", "settings", "admins"]) await knex(t).del();

  const ids = {};
  for (const [i, c] of CATEGORIES.entries()) {
    const [row] = await knex("categories").insert({ slug: c.id, name: c.nom, name_ar: c.ar, description: c.texte, image: img(c.image), position: i }).returning("id");
    ids[c.id] = typeof row === "object" ? row.id : row;
  }

  await knex("products").insert(PRODUITS.map((p, i) => ({
    slug: p.id, name: p.nom, category_id: ids[p.categorie], price: p.prix, old_price: p.ancienPrix, badge: p.badge,
    description: p.description, sizes: JSON.stringify(p.tailles), colors: JSON.stringify(p.couleurs),
    images: JSON.stringify(p.images.map(img)), stock: p.prix == null ? 2 : 12, featured: VEDETTES.includes(p.id), position: i
  })));

  await knex("coupons").insert({ code: "BIENVENUE10", type: "pct", value: 10, min_total: 200 });
  await knex("settings").insert([
    ["shopName", "N&A"], ["whatsapp", "212660700499"], ["whatsappDisplay", "+212 660-700499"],
    ["instagram", "https://www.instagram.com/n_apyjamas/"], ["announcement", "Livraison partout au Maroc"],
    ["shippingFee", 30], ["freeShippingFrom", 299]
  ].map(([key, value]) => ({ key, value: JSON.stringify(value) })));
  await knex("admins").insert({ email: env.admin.email, password_hash: await bcrypt.hash(env.admin.password, 10), name: "Admin N&A" });
}
