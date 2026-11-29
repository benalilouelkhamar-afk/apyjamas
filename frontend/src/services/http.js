/* Client HTTP commun : préfixe l'URL de l'API, gère le JSON, le jeton admin et les erreurs */
import { tokenStorage } from "./tokenStorage.js";

const BASE = (import.meta.env.VITE_API_URL || "") + "/api";

export class HttpError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}

export async function http(path, { method = "GET", body, auth = false, formData, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth && tokenStorage.get()) headers.Authorization = `Bearer ${tokenStorage.get()}`;

  const res = await fetch(BASE + path, { method, headers, signal, body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined) });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && auth) {
    tokenStorage.clear();
    window.dispatchEvent(new Event("na:logout"));
  }
  if (!res.ok) throw new HttpError(res.status, data.error || "Erreur réseau, réessayez.", data.details);
  return data;
}

/* construit une query string en ignorant les valeurs vides */
export const qs = (params = {}) => {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));
  const s = p.toString();
  return s ? `?${s}` : "";
};
