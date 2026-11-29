import crypto from "node:crypto";
import { db } from "../db/knex.js";
import { ApiError } from "../utils/ApiError.js";
import { quoteCart } from "./cart.service.js";

export const STATUSES = ["nouvelle", "confirmee", "expediee", "livree", "annulee"];

async function withItems(orders) {
  if (!orders.length) return orders;
  const items = await db("order_items").whereIn("order_id", orders.map((o) => o.id)).orderBy("id");
  return orders.map((o) => ({ ...o, items: items.filter((i) => i.order_id === o.id) }));
}

export async function createOrder(input) {
  return db.transaction(async (trx) => {
    const q = await quoteCart(input.items, input.coupon, trx);
    for (const l of q.items) {
      const n = await trx("products").where("id", l.product_id).andWhere("stock", ">=", l.qty).decrement("stock", l.qty);
      if (!n) throw ApiError.badRequest(`Stock insuffisant pour « ${l.name} ».`);
    }
    if (q.coupon) await trx("coupons").where("code", q.coupon).increment("uses", 1);
    const ref = "NA-" + crypto.randomBytes(3).toString("hex").toUpperCase();
    const [row] = await trx("orders").insert({
      ref, customer_name: input.name, phone: input.phone, city: input.city, address: input.address, note: input.note,
      subtotal: q.subtotal, shipping: q.shipping, discount: q.discount, total: q.total, coupon: q.coupon
    }).returning("id");
    const orderId = typeof row === "object" ? row.id : row;
    await trx("order_items").insert(q.items.map((l) => ({ ...l, order_id: orderId })));
    return orderId;
  }).then(getOrder);
}

export async function getOrder(id) {
  const o = await db("orders").where({ id }).first();
  if (!o) throw ApiError.notFound("Commande introuvable.");
  return (await withItems([o]))[0];
}

export async function trackOrder(ref, phone) {
  const o = await db("orders").where({ ref }).first();
  if (!o || o.phone.slice(-8) !== phone.slice(-8)) throw ApiError.notFound("Aucune commande avec cette référence et ce numéro.");
  const [full] = await withItems([o]);
  const { phone: _p, address: _a, admin_note: _n, ...publique } = full;
  return publique;
}

export async function listOrders({ status, q } = {}) {
  const query = db("orders").orderBy("id", "desc").limit(500);
  if (status && STATUSES.includes(status)) query.where({ status });
  if (q) query.where((w) => ["ref", "customer_name", "phone", "city"].forEach((c, i) => (i ? w.orWhereLike(c, `%${q}%`) : w.whereLike(c, `%${q}%`))));
  return withItems(await query);
}

export async function updateOrder(id, { status, admin_note }) {
  const o = await getOrder(id);
  await db.transaction(async (trx) => {
    /* annuler remet le stock ; réactiver le reprend */
    if (status && status !== o.status) {
      const sens = status === "annulee" ? 1 : o.status === "annulee" ? -1 : 0;
      if (sens) for (const it of o.items) if (it.product_id) await trx("products").where("id", it.product_id).increment("stock", sens * it.qty);
    }
    await trx("orders").where({ id }).update({
      ...(status ? { status } : {}), ...(admin_note !== undefined ? { admin_note } : {}), updated_at: trx.fn.now()
    });
  });
  return getOrder(id);
}

export async function deleteOrder(id) {
  if (!(await db("orders").where({ id }).del())) throw ApiError.notFound("Commande introuvable.");
}

export async function listCustomers() {
  return db("orders").select("phone").max({ name: "customer_name", city: "city", last: "created_at" }).count({ orders: "*" })
    .sum({ spent: db.raw("CASE WHEN status != 'annulee' THEN total ELSE 0 END") })
    .groupBy("phone").orderBy("last", "desc");
}
