/* Panier, commandes et suivi via WooCommerce */
import { wooFetch } from "./client.js";
import { getProductsByIds, clearCatalogCache } from "./catalog.js";
import { getSettings } from "../settings.service.js";
import { ApiError } from "../../utils/ApiError.js";

/* statuts WooCommerce → statuts du site */
const STATUS = { pending: "nouvelle", "on-hold": "nouvelle", processing: "nouvelle", confirmee: "confirmee", expediee: "expediee", completed: "livree", cancelled: "annulee", refunded: "annulee", failed: "annulee" };

const couponOk = (code) => /^[A-Za-z0-9_-]{2,30}$/.test(code);

async function findCoupon(code) {
  if (!couponOk(code)) throw ApiError.badRequest("Code promo invalide.");
  const { data } = await wooFetch("coupons", { query: { code: code.toLowerCase() } });
  const c = data.find((x) => x.code.toLowerCase() === code.toLowerCase());
  if (!c) throw ApiError.badRequest("Code promo invalide.");
  if (c.date_expires && new Date(c.date_expires) < new Date()) throw ApiError.badRequest("Ce code promo a expiré.");
  if (c.usage_limit && c.usage_count >= c.usage_limit) throw ApiError.badRequest("Ce code promo n'est plus disponible.");
  return c;
}

/* même calcul que la version SQL : le client n'envoie jamais de prix */
export async function quoteCart(items, couponCode) {
  const settings = await getSettings();
  const produits = await getProductsByIds([...new Set(items.map((i) => i.id))]);
  const lines = items.map((it) => {
    const p = produits.get(it.id);
    if (!p) throw ApiError.badRequest("Un produit du panier n'est plus disponible.");
    if (p.price == null) throw ApiError.badRequest(`« ${p.name} » se commande sur WhatsApp.`);
    const demande = items.filter((x) => x.id === it.id).reduce((t, x) => t + x.qty, 0);
    if (p.stock < demande) throw ApiError.badRequest(`Stock insuffisant pour « ${p.name} » (reste ${p.stock}).`);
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
    const c = await findCoupon(couponCode);
    const min = Number(c.minimum_amount || 0);
    if (min && subtotal < min) throw ApiError.badRequest(`Ce code est valable dès ${Math.round(min)} DH d'achat.`);
    const amount = Number(c.amount || 0);
    discount = c.discount_type === "percent" ? Math.round((subtotal * amount) / 100) : Math.min(Math.round(amount), subtotal);
    coupon = c.code.toUpperCase();
  }
  const shipping = settings.freeShippingFrom && subtotal - discount >= settings.freeShippingFrom ? 0 : settings.shippingFee;
  return { items: lines, subtotal, discount, shipping, total: subtotal - discount + shipping, coupon };
}

/* trouve la variation qui correspond à la taille / couleur choisies */
async function findVariation(productId, size, color) {
  const { data } = await wooFetch(`products/${productId}/variations`, { query: { per_page: 100 } });
  const want = { taille: size, couleur: color };
  const match = data.find((v) => v.attributes.every((a) => {
    const k = a.name.toLowerCase().replace(/^pa_/, "");
    return !want[k] || a.option.toLowerCase() === String(want[k]).toLowerCase();
  }));
  return match?.id;
}

function toOrder(o) {
  return {
    id: o.id, ref: o.number?.startsWith("NA-") ? o.number : `NA-${o.number || o.id}`,
    customer_name: [o.billing?.first_name, o.billing?.last_name].filter(Boolean).join(" "),
    phone: o.billing?.phone || "", city: o.billing?.city || "", address: o.billing?.address_1 || "",
    note: o.customer_note || "",
    subtotal: Math.round((o.line_items || []).reduce((t, l) => t + Number(l.subtotal), 0)),
    shipping: Math.round(Number(o.shipping_total || 0)),
    discount: Math.round(Number(o.discount_total || 0)),
    total: Math.round(Number(o.total || 0)),
    coupon: o.coupon_lines?.[0]?.code?.toUpperCase() || null,
    status: STATUS[o.status] || "nouvelle",
    created_at: (o.date_created || "").replace("T", " "),
    items: (o.line_items || []).map((l) => {
      const meta = (k) => (l.meta_data || []).find((m) => m.key.toLowerCase().replace(/^pa_/, "") === k)?.value || "";
      return { id: l.id, product_id: l.product_id, name: l.name.split(" - ")[0], slug: "", image: l.image?.src || "", size: meta("taille"), color: meta("couleur"), price: Math.round(Number(l.price)), qty: l.quantity, total: Math.round(Number(l.total)) };
    })
  };
}

export async function createOrder(input) {
  const q = await quoteCart(input.items, input.coupon);
  const line_items = [];
  for (const l of q.items) {
    const variation_id = await findVariation(l.product_id, l.size, l.color).catch(() => undefined);
    line_items.push({
      product_id: l.product_id, quantity: l.qty,
      ...(variation_id ? { variation_id } : {}),
      ...(variation_id ? {} : { meta_data: [l.size && { key: "Taille", value: l.size }, l.color && { key: "Couleur", value: l.color }].filter(Boolean) })
    });
  }
  const { data } = await wooFetch("orders", {
    method: "POST",
    body: {
      status: "processing", payment_method: "cod", payment_method_title: "Paiement à la livraison", set_paid: false,
      billing: { first_name: input.name, phone: input.phone, city: input.city, address_1: input.address, country: "MA" },
      shipping: { first_name: input.name, city: input.city, address_1: input.address, country: "MA" },
      customer_note: input.note || "",
      line_items,
      shipping_lines: [{ method_id: q.shipping ? "flat_rate" : "free_shipping", method_title: q.shipping ? "Livraison à domicile" : "Livraison offerte", total: String(q.shipping) }],
      ...(q.coupon ? { coupon_lines: [{ code: q.coupon.toLowerCase() }] } : {}),
      meta_data: [{ key: "_na_source", value: "site-react" }]
    }
  });
  clearCatalogCache(); // le stock a bougé
  return toOrder(data);
}

export async function trackOrder(ref, phone) {
  const id = Number(String(ref).replace(/\D/g, ""));
  const notFound = ApiError.notFound("Aucune commande avec cette référence et ce numéro.");
  if (!id) throw notFound;
  let o;
  try { ({ data: o } = await wooFetch(`orders/${id}`)); } catch (e) { if (e.status === 404) throw notFound; throw e; }
  const digits = (s) => String(s || "").replace(/\D/g, "").slice(-9);
  if (digits(o.billing?.phone) !== digits(phone)) throw notFound;
  const { phone: _p, address: _a, ...publique } = toOrder(o);
  return publique;
}
