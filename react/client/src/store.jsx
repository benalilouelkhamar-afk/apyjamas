import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "./api.js";

/* ---------- réglages boutique ---------- */
const SettingsCtx = createContext({});
export function SettingsProvider({ children }) {
  const [s, setS] = useState({ whatsapp: "212660700499", whatsappDisplay: "+212 660-700499", instagram: "https://www.instagram.com/n_apyjamas/", shippingFee: 0, freeShippingFrom: 0 });
  useEffect(() => { api("/settings").then(setS).catch(() => {}); }, []);
  return <SettingsCtx.Provider value={s}>{children}</SettingsCtx.Provider>;
}
export const useSettings = () => useContext(SettingsCtx);

/* ---------- panier (localStorage) ---------- */
const CartCtx = createContext(null);
const KEY = "na_panier_v2";
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } });
  const [toast, setToast] = useState("");
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 2600); return () => clearTimeout(t); }, [toast]);

  const add = useCallback((p, size, color, qty = 1) => {
    size = size || p.sizes[0] || ""; color = color || p.colors[0] || "";
    setItems((list) => {
      const i = list.findIndex((l) => l.id === p.id && l.size === size && l.color === color);
      if (i >= 0) return list.map((l, j) => (j === i ? { ...l, qty: Math.min(20, l.qty + qty) } : l));
      return [...list, { id: p.id, slug: p.slug, name: p.name, image: p.images[0], price: p.price, size, color, qty }];
    });
    setToast(`« ${p.name} » ajouté au panier`);
  }, []);
  const setQty = (i, qty) => setItems((l) => l.map((x, j) => (j === i ? { ...x, qty: Math.max(1, Math.min(20, qty)) } : x)));
  const remove = (i) => setItems((l) => l.filter((_, j) => j !== i));
  const clear = () => setItems([]);
  const count = items.reduce((t, l) => t + l.qty, 0);
  return <CartCtx.Provider value={{ items, add, setQty, remove, clear, count, toast, setToast }}>{children}</CartCtx.Provider>;
}
export const useCart = () => useContext(CartCtx);
