import { http, qs } from "./http.js";

export const catalogService = {
  getSettings: () => http("/settings"),
  getCategories: () => http("/categories"),
  getProducts: (params) => http(`/products${qs(params)}`),
  getProduct: (slug) => http(`/products/${encodeURIComponent(slug)}`)
};
