import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "na_cart";
const COUPON_KEY = "na_coupon";
const read = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; } };

export function CartProvider({ children }) {
  const [items, setItems] = useState(read);
  const [coupon, setCouponState] = useState(() => sessionStorage.getItem(COUPON_KEY) || "");
  const [toast, setToast] = useState("");

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }, [items]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const addItem = useCallback((product, { size, color, qty = 1 } = {}) => {
    size = size || product.sizes[0] || "";
    color = color || product.colors[0] || "";
    setItems((list) => {
      const i = list.findIndex((l) => l.id === product.id && l.size === size && l.color === color);
      if (i >= 0) return list.map((l, j) => (j === i ? { ...l, qty: Math.min(20, l.qty + qty) } : l));
      return [...list, { id: product.id, slug: product.slug, name: product.name, image: product.images[0], price: product.price, size, color, qty }];
    });
    setToast(`« ${product.name} » ajouté au panier`);
  }, []);

  const updateQty = useCallback((index, qty) => setItems((l) => l.map((x, j) => (j === index ? { ...x, qty: Math.max(1, Math.min(20, qty)) } : x))), []);
  const removeItem = useCallback((index) => setItems((l) => l.filter((_, j) => j !== index)), []);
  const clearCart = useCallback(() => { setItems([]); setCouponState(""); sessionStorage.removeItem(COUPON_KEY); }, []);
  const setCoupon = useCallback((code) => { setCouponState(code); code ? sessionStorage.setItem(COUPON_KEY, code) : sessionStorage.removeItem(COUPON_KEY); }, []);

  const value = useMemo(() => ({
    items, coupon, toast, count: items.reduce((t, l) => t + l.qty, 0),
    addItem, updateQty, removeItem, clearCart, setCoupon, notify: setToast
  }), [items, coupon, toast, addItem, updateQty, removeItem, clearCart, setCoupon]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart doit être utilisé dans <CartProvider>");
  return ctx;
}
