import { db, insertId } from "../db/knex.js";
import { ApiError } from "../utils/ApiError.js";

const norm = (c) => c && { ...c, active: !!c.active };
export const listCoupons = async () => (await db("coupons").orderBy("id", "desc")).map(norm);

export async function createCoupon(d) {
  if (await db("coupons").where({ code: d.code }).first()) throw ApiError.conflict("Ce code existe déjà.");
  const r = await insertId(db("coupons").insert(d));
  return norm(await db("coupons").where({ id: r }).first());
}

export async function setCouponActive(id, active) {
  if (!(await db("coupons").where({ id }).update({ active: !!active, updated_at: db.fn.now() }))) throw ApiError.notFound("Code introuvable.");
  return norm(await db("coupons").where({ id }).first());
}

export async function deleteCoupon(id) {
  if (!(await db("coupons").where({ id }).del())) throw ApiError.notFound("Code introuvable.");
}
