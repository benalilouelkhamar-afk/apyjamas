import { useSettings } from "@/context/SettingsContext.jsx";
import { formatPrice } from "@/utils/format.js";

/* Récapitulatif calculé par le serveur (quote) */
export default function OrderSummary({ quote, children }) {
  const s = useSettings();
  if (!quote) return <aside className="recap"><h2>Récapitulatif</h2><p className="vide-texte">Calcul…</p></aside>;
  const missing = s.freeShippingFrom && quote.shipping > 0 ? s.freeShippingFrom - (quote.subtotal - quote.discount) : 0;
  return (
    <aside className="recap">
      <h2>Récapitulatif</h2>
      <div className="l"><span>Sous-total</span><span>{formatPrice(quote.subtotal)}</span></div>
      {quote.discount > 0 && <div className="l"><span>Code {quote.coupon}</span><span>− {formatPrice(quote.discount)}</span></div>}
      <div className="l"><span>Livraison</span><span>{quote.shipping ? formatPrice(quote.shipping) : "Offerte"}</span></div>
      {missing > 0 && <p className="astuce">Plus que <b>{formatPrice(missing)}</b> pour la livraison offerte.</p>}
      <div className="l total"><span>Total à payer à la livraison</span><span>{formatPrice(quote.total)}</span></div>
      {children}
    </aside>
  );
}
