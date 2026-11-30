/* Catalogue lu depuis WooCommerce, converti au format attendu par le frontend */
import { wooAll } from "./client.js";
import { ApiError } from "../../utils/ApiError.js";

const TTL = 60_000; // les produits sont gardés 1 minute en mémoire
let cache = { at: 0, products: null, categories: null };
export const clearCatalogCache = () => { cache = { at: 0, products: null, categories: null }; };

const AR = { nuit: "ملابس النوم", soiree: "فساتين السهرة", raqs: "بدلات الرقص الشرقي", saidi: "البدلة الصعيدية" };
const strip = (html = "") => html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#8217;|&rsquo;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const num = (v) => (v === "" || v == null ? null : Math.round(Number(v)));
const attr = (p, ...names) => (p.attributes || []).find((a) => names.includes(a.name.toLowerCase()))?.options || [];

/* ancien prix d'un produit variable en promo : lu dans price_html (<del>…</del>) */
function oldPriceFromHtml(html = "") {
  const m = html.match(/<del[^>]*>([\s\S]*?)<\/del>/);
  if (!m) return null;
  const n = strip(m[1]).match(/\d+(?:[\s.,]\d{3})*(?:[.,]\d{1,2})?/);
  if (!n) return null;
  const v = Number(n[0].replace(/[\s.,](?=\d{3}\b)/g, "").replace(",", "."));
  return Number.isFinite(v) ? Math.round(v) : null;
}

export function toProduct(p) {
  const cat = (p.categories || []).find((c) => c.slug !== "non-classe" && c.slug !== "uncategorized") || p.categories?.[0] || {};
  const price = num(p.price);
  let old = p.on_sale ? num(p.regular_price) || oldPriceFromHtml(p.price_html) : null;
  if (old != null && price != null && old <= price) old = null;
  const badge = (p.meta_data || []).find((m) => m.key === "_na_badge")?.value || (p.on_sale ? "Promo" : null);
  const stock = p.stock_status === "outofstock" ? 0 : p.manage_stock && p.stock_quantity != null ? p.stock_quantity : 99;
  return {
    id: p.id, slug: p.slug, name: strip(p.name),
    category_id: cat.id || null, category_slug: cat.slug || "", category_name: strip(cat.name || ""),
    price, old_price: old, badge: badge || null,
    description: strip(p.short_description || p.description),
    sizes: attr(p, "taille", "tailles", "size", "pa_taille"),
    colors: attr(p, "couleur", "couleurs", "color", "pa_couleur"),
    images: (p.images || []).map((i) => i.src),
    stock, active: p.status === "publish", featured: !!p.featured,
    position: p.menu_order ?? 0, type: p.type,
    created_at: p.date_created
  };
}

async function load() {
  if (cache.products && Date.now() - cache.at < TTL) return cache;
  const [products, categories] = await Promise.all([
    wooAll("products", { status: "publish" }),
    wooAll("products/categories", { hide_empty: "true" })
  ]);
  cache = { at: Date.now(), products: products.map(toProduct), categories };
  return cache;
}

export async function listCategories() {
  const { categories } = await load();
  return categories
    .filter((c) => !["non-classe", "uncategorized"].includes(c.slug))
    .sort((a, b) => (a.menu_order ?? 0) - (b.menu_order ?? 0) || a.id - b.id)
    .map((c) => ({ id: c.id, slug: c.slug, name: strip(c.name), name_ar: AR[c.slug] || "", description: strip(c.description), image: c.image?.src || "", count: c.count }));
}

export async function listProducts({ cat, q, sort, featured, slugs } = {}) {
  let list = (await load()).products;
  if (cat) list = list.filter((p) => p.category_slug === cat);
  if (q) { const s = q.toLowerCase(); list = list.filter((p) => p.name.toLowerCase().includes(s) || p.description.toLowerCase().includes(s)); }
  if (featured) list = list.filter((p) => p.featured);
  const slugList = slugs ? slugs.split(",").slice(0, 30) : null;
  if (slugList) list = list.filter((p) => slugList.includes(p.slug)).sort((a, b) => slugList.indexOf(a.slug) - slugList.indexOf(b.slug));
  else if (sort === "prix-asc") list = [...list].sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  else if (sort === "prix-desc") list = [...list].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  else if (sort === "nouveau") list = [...list].sort((a, b) => b.id - a.id);
  else list = [...list].sort((a, b) => a.position - b.position || a.id - b.id);
  return list;
}

export async function getProductBySlug(slug) {
  const all = await listProducts();
  const p = all.find((x) => x.slug === slug);
  if (!p) throw ApiError.notFound("Produit introuvable.");
  return { ...p, related: all.filter((x) => x.category_id === p.category_id && x.id !== p.id).slice(0, 4) };
}

export async function getProductsByIds(ids) {
  const all = (await load()).products;
  return new Map(all.filter((p) => ids.includes(p.id)).map((p) => [p.id, p]));
}
