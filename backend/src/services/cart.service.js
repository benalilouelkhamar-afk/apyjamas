import { db } from "../db/knex.js";
import { ApiError } from "../utils/ApiError.js";
import { getSettings } from "./settings.service.js";
import { toProduct } from "./product.service.js";

/* Calcule le panier côté serveur : prix, stock, code promo, livraison.
   Le client n'envoie jamais de prix. */
export async function quoteCart(items, couponCode, trx = db) {
  const settings = await getSettings(trx);
  const ids = [...new Set(items.map((i) => i.id))];
  const produits = new Map((await trx("products").whereIn("id", ids).andWhere("active", true)).map((r) => [r.id, toProduct(r)]));

  const lines = items.map((it) => {
    const p = produits.get(it.id);
    if (!p) throw ApiError.badRequest("Un produit du panier n'est plus disponible.");
    if (p.price == null) throw ApiError.badRequest(`« ${p.name} » se commande sur WhatsApp.`);
    const dejaDemande = items.filter((x) => x.id === it.id).reduce((t, x) => t + x.qty, 0);
    if (p.stock < dejaDemande) throw ApiError.badRequest(`Stock insuffisant pour « ${p.name} » (reste ${p.stock}).`);
    return {
      product_id: p.id, slug: p.slug, name: p.name, image: p.images[0] || "", price: p.price, qty: it.qty,
      size: p.sizes.includes(it.size) ? it.size : p.sizes[0] || "",
      color: p.colors.includes(it.color) ? it.color : p.colors[0] || "",
      total: p.price * it.qty
    };
  });

  const subtotal = lines.reduce((t, l) => t + l.total, 0);
  let discount = 0, coupon = null;
  if (couponCode) {
    const c = await trx("coupons").whereRaw("upper(code) = ?", [couponCode.toUpperCase()]).andWhere("active", true).first();
    if (!c) throw ApiError.badRequest("Code promo invalide.");
    if (subtotal < c.min_total) throw ApiError.badRequest(`Ce code est valable dès ${c.min_total} DH d'achat.`);
    discount = c.type === "pct" ? Math.round((subtotal * c.value) / 100) : Math.min(c.value, subtotal);
    coupon = c.code;
  }
  const shipping = settings.freeShippingFrom && subtotal - discount >= settings.freeShippingFrom ? 0 : settings.shippingFee;
  return { items: lines, subtotal, discount, shipping, total: subtotal - discount + shipping, coupon };
}
