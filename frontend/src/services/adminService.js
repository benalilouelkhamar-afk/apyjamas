/* Appels de l'espace d'administration (tous authentifiés) */
import { http, qs } from "./http.js";

const a = (path, opts = {}) => http(`/admin${path}`, { ...opts, auth: true });

export const adminService = {
  stats: () => a("/stats"),

  orders: (params) => a(`/orders${qs(params)}`),
  order: (id) => a(`/orders/${id}`),
  updateOrder: (id, data) => a(`/orders/${id}`, { method: "PATCH", body: data }),
  deleteOrder: (id) => a(`/orders/${id}`, { method: "DELETE" }),
  customers: () => a("/customers"),

  products: () => a("/products"),
  product: (id) => a(`/products/${id}`),
  saveProduct: (id, data) => (id ? a(`/products/${id}`, { method: "PUT", body: data }) : a("/products", { method: "POST", body: data })),
  deleteProduct: (id) => a(`/products/${id}`, { method: "DELETE" }),
  uploadImages: (files) => {
    const fd = new FormData();
    [...files].forEach((f) => fd.append("images", f));
    return a("/upload", { method: "POST", formData: fd });
  },

  saveCategory: (id, data) => (id ? a(`/categories/${id}`, { method: "PUT", body: data }) : a("/categories", { method: "POST", body: data })),
  deleteCategory: (id) => a(`/categories/${id}`, { method: "DELETE" }),

  coupons: () => a("/coupons"),
  createCoupon: (data) => a("/coupons", { method: "POST", body: data }),
  toggleCoupon: (id, active) => a(`/coupons/${id}`, { method: "PATCH", body: { active } }),
  deleteCoupon: (id) => a(`/coupons/${id}`, { method: "DELETE" }),

  settings: () => a("/settings"),
  saveSettings: (data) => a("/settings", { method: "PUT", body: data })
};
