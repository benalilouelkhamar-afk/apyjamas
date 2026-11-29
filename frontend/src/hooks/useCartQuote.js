import { useEffect, useState } from "react";
import { orderService } from "@/services/orderService.js";

/* Demande au serveur le calcul du panier (prix, remise, livraison) */
export function useCartQuote(items, coupon) {
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const key = JSON.stringify(items.map(({ id, qty, size, color }) => [id, qty, size, color])) + coupon;
  useEffect(() => {
    if (!items.length) return;
    let actif = true;
    orderService.quote(items, coupon)
      .then((q) => { if (actif) { setQuote(q); setError(""); } })
      .catch((e) => actif && setError(e.message));
    return () => { actif = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return { quote: items.length ? quote : null, error };
}
