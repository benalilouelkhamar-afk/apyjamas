import { db } from "../db/knex.js";
import { slugify } from "../utils/slugify.js";
import { ApiError } from "../utils/ApiError.js";

export const listCategories = () =>
  db("categories as c").select("c.*", db("products as p").count("*").whereRaw("p.category_id = c.id").andWhere("p.active", true).as("count"))
    .orderBy(["c.position", "c.id"]);

const row = (d) => ({ name: d.name, slug: slugify(d.slug || d.name), name_ar: d.name_ar, description: d.description, image: d.image });

export async function createCategory(d) {
  if (await db("categories").where({ slug: slugify(d.slug || d.name) }).first()) throw ApiError.conflict("Cette catégorie existe déjà.");
  const { max } = await db("categories").max({ max: "position" }).first();
  const [r] = await db("categories").insert({ ...row(d), position: (max || 0) + 1 }).returning("id");
  return db("categories").where({ id: typeof r === "object" ? r.id : r }).first();
}

export async function updateCategory(id, d) {
  if (await db("categories").where({ slug: slugify(d.slug || d.name) }).andWhereNot({ id }).first()) throw ApiError.conflict("Ce lien (slug) existe déjà.");
  if (!(await db("categories").where({ id }).update({ ...row(d), updated_at: db.fn.now() }))) throw ApiError.notFound("Catégorie introuvable.");
  return db("categories").where({ id }).first();
}

export async function deleteCategory(id) {
  if (!(await db("categories").where({ id }).del())) throw ApiError.notFound("Catégorie introuvable.");
}
