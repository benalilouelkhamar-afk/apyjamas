import { db } from "../db/knex.js";
import { slugify } from "../utils/slugify.js";
import { ApiError } from "../utils/ApiError.js";

/* convertit une ligne SQL en objet produit propre */
export function toProduct(r) {
  if (!r) return r;
  return {
    ...r,
    sizes: JSON.parse(r.sizes || "[]"), colors: JSON.parse(r.colors || "[]"), images: JSON.parse(r.images || "[]"),
    active: !!r.active, featured: !!r.featured
  };
}

const base = () => db("products as p").leftJoin("categories as c", "c.id", "p.category_id")
  .select("p.*", "c.slug as category_slug", "c.name as category_name");

export async function listProducts({ cat, q, sort, featured, slugs } = {}, { includeInactive = false } = {}) {
  const query = base();
  if (!includeInactive) query.where("p.active", true);
  if (cat) query.where("c.slug", cat);
  if (q) query.where((w) => w.whereLike("p.name", `%${q}%`).orWhereLike("p.description", `%${q}%`));
  if (featured) query.where("p.featured", true);
  const slugList = slugs ? slugs.split(",").slice(0, 30) : null;
  if (slugList) query.whereIn("p.slug", slugList);
  if (sort === "prix-asc") query.orderByRaw("p.price IS NULL, p.price ASC");
  else if (sort === "prix-desc") query.orderBy("p.price", "desc");
  else if (sort === "nouveau") query.orderBy("p.id", "desc");
  else query.orderBy([{ column: "p.position" }, { column: "p.id" }]);
  const list = (await query).map(toProduct);
  if (slugList) list.sort((a, b) => slugList.indexOf(a.slug) - slugList.indexOf(b.slug));
  return list;
}

export async function getProductBySlug(slug) {
  const p = toProduct(await base().where({ "p.slug": slug, "p.active": true }).first());
  if (!p) throw ApiError.notFound("Produit introuvable.");
  const related = (await base().where("p.active", true).andWhere("p.category_id", p.category_id).andWhereNot("p.id", p.id).orderBy("p.position").limit(4)).map(toProduct);
  return { ...p, related };
}

export async function getProductById(id) {
  const p = toProduct(await base().where("p.id", id).first());
  if (!p) throw ApiError.notFound("Produit introuvable.");
  return p;
}

async function uniqueSlug(name, id = 0) {
  const root = slugify(name);
  let slug = root, i = 2;
  while (await db("products").where({ slug }).andWhereNot({ id }).first()) slug = `${root}-${i++}`;
  return slug;
}

const toRow = async (data, id) => ({
  name: data.name, slug: await uniqueSlug(data.slug || data.name, id), category_id: data.category_id,
  price: data.price, old_price: data.old_price, badge: data.badge, description: data.description,
  sizes: JSON.stringify(data.sizes), colors: JSON.stringify(data.colors), images: JSON.stringify(data.images),
  stock: data.stock, active: data.active, featured: data.featured
});

export async function createProduct(data) {
  const { max } = await db("products").max({ max: "position" }).first();
  const [row] = await db("products").insert({ ...(await toRow(data, 0)), position: (max || 0) + 1 }).returning("id");
  return getProductById(typeof row === "object" ? row.id : row);
}

export async function updateProduct(id, data) {
  await getProductById(id);
  await db("products").where({ id }).update({ ...(await toRow(data, id)), updated_at: db.fn.now() });
  return getProductById(id);
}

export async function deleteProduct(id) {
  const n = await db("products").where({ id }).del();
  if (!n) throw ApiError.notFound("Produit introuvable.");
}
