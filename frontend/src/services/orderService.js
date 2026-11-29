import { http, qs } from "./http.js";

const toItems = (items) => items.map(({ id, qty, size, color }) => ({ id, qty, size, color }));

export const orderService = {
  quote: (items, coupon) => http("/cart/quote", { method: "POST", body: { items: toItems(items), coupon } }),
  create: (customer, items, coupon) => http("/orders", { method: "POST", body: { ...customer, coupon, items: toItems(items) } }),
  track: (ref, phone) => http(`/orders/track${qs({ ref, phone })}`)
};
