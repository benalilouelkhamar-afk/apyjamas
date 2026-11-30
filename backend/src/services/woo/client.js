/* Client de l'API REST WooCommerce (wc/v3).
   - en HTTPS : authentification Basic (clé + secret)
   - en HTTP (ex. XAMPP en local) : signature OAuth 1.0a, exigée par WooCommerce */
import crypto from "node:crypto";
import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

const enc = (s) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

function oauthParams(method, url, query) {
  const params = {
    ...query,
    oauth_consumer_key: env.woo.key,
    oauth_nonce: crypto.randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA256",
    oauth_timestamp: String(Math.floor(Date.now() / 1000))
  };
  const normalized = Object.keys(params).sort().map((k) => `${enc(k)}=${enc(String(params[k]))}`).join("&");
  const base = [method.toUpperCase(), enc(url), enc(normalized)].join("&");
  params.oauth_signature = crypto.createHmac("sha256", `${env.woo.secret}&`).update(base).digest("base64");
  return params;
}

export async function wooFetch(path, { method = "GET", query = {}, body } = {}) {
  if (!env.woo.url || !env.woo.key || !env.woo.secret) throw new ApiError(500, "WooCommerce n'est pas configuré (WC_URL, WC_CONSUMER_KEY, WC_CONSUMER_SECRET).");
  const url = `${env.woo.url}/wp-json/wc/v3/${path.replace(/^\//, "")}`;
  const https = url.startsWith("https://");
  const params = https ? query : oauthParams(method, url, query);
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString();
  const headers = { Accept: "application/json" };
  if (https) headers.Authorization = "Basic " + Buffer.from(`${env.woo.key}:${env.woo.secret}`).toString("base64");
  if (body) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(qs ? `${url}?${qs}` : url, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(20000) });
  } catch (e) {
    throw new ApiError(502, `Boutique WooCommerce injoignable (${e.cause?.code || e.message}).`);
  }
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) {
    const err = new ApiError(res.status === 404 ? 404 : res.status >= 500 ? 502 : 400, data?.message ? `WooCommerce : ${data.message}` : `WooCommerce a répondu ${res.status}.`);
    err.wooCode = data?.code;
    throw err;
  }
  if (data === null) throw new ApiError(502, "Réponse WooCommerce illisible : vérifiez les permaliens (Réglages > Permaliens > Titre de la publication).");
  return { data, total: Number(res.headers.get("x-wp-totalpages") || 1) };
}

/* récupère toutes les pages d'une liste */
export async function wooAll(path, query = {}) {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const { data, total } = await wooFetch(path, { query: { ...query, per_page: 100, page } });
    out.push(...data);
    if (page >= total) break;
  }
  return out;
}
