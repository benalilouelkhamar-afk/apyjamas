/* petit client pour l'API */
const TOKEN = "na_admin_token";
export const getToken = () => localStorage.getItem(TOKEN);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN, t) : localStorage.removeItem(TOKEN));

export async function api(path, { method = "GET", body, admin = false, form } = {}) {
  const headers = {};
  if (body) headers["content-type"] = "application/json";
  if (admin && getToken()) headers.authorization = "Bearer " + getToken();
  const r = await fetch("/api" + path, { method, headers, body: form || (body ? JSON.stringify(body) : undefined) });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && admin) { setToken(null); if (!location.pathname.endsWith("/login")) location.href = "/admin/login"; }
  if (!r.ok) throw new Error(data.error || "Erreur réseau");
  return data;
}

export const fmt = (n) => (n == null ? "" : Number(n).toLocaleString("fr-FR") + " DH");
export const waLink = (num, text) => `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
export const dateFr = (s) => new Date(s.replace(" ", "T") + (s.includes("Z") ? "" : "Z")).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
