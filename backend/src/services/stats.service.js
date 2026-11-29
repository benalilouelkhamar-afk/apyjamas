import { db } from "../db/knex.js";
import { STATUSES, listOrders } from "./order.service.js";
import { toProduct } from "./product.service.js";

export async function getDashboard() {
  const valides = () => db("orders").whereNot("status", "annulee");
  const debutMois = new Date(); debutMois.setUTCDate(1); debutMois.setUTCHours(0, 0, 0, 0);
  const depuis = new Date(Date.now() - 13 * 864e5); depuis.setUTCHours(0, 0, 0, 0);

  const [{ revenue }] = await valides().sum({ revenue: "total" });
  const [{ revenueMonth }] = await valides().where("created_at", ">=", debutMois.toISOString().slice(0, 19).replace("T", " ")).sum({ revenueMonth: "total" });
  const [{ orders }] = await db("orders").count({ orders: "*" });
  const [{ products }] = await db("products").count({ products: "*" });
  const parStatut = await db("orders").select("status").count({ n: "*" }).groupBy("status");
  const recentes = await valides().where("created_at", ">=", depuis.toISOString().slice(0, 19).replace("T", " ")).select("created_at", "total");
  const serie = [...Array(14)].map((_, i) => {
    const d = new Date(depuis.getTime() + i * 864e5).toISOString().slice(0, 10);
    const jour = recentes.filter((o) => String(o.created_at).slice(0, 10) === d);
    return { date: d, orders: jour.length, revenue: jour.reduce((t, o) => t + o.total, 0) };
  });
  const top = await db("order_items as i").join("orders as o", "o.id", "i.order_id").whereNot("o.status", "annulee")
    .select("i.name").sum({ qty: "i.qty", total: "i.total" }).groupBy("i.name").orderBy("qty", "desc").limit(5);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, Number(parStatut.find((x) => x.status === s)?.n || 0)]));

  return {
    revenue: Number(revenue || 0), revenueMonth: Number(revenueMonth || 0), orders: Number(orders), products: Number(products),
    pending: byStatus.nouvelle, byStatus, serie, top,
    lowStock: (await db("products").where("active", true).andWhere("stock", "<=", 3).orderBy("stock").limit(6)).map(toProduct),
    recent: (await listOrders()).slice(0, 6)
  };
}
