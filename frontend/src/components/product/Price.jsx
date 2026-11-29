import { formatPrice } from "@/utils/format.js";

export default function Price({ product: p }) {
  if (p.price == null) return <div className="prix"><span className="devis">Prix sur WhatsApp</span></div>;
  return p.old_price
    ? <div className="prix"><span className="promo">{formatPrice(p.price)}</span><s>{formatPrice(p.old_price)}</s></div>
    : <div className="prix"><span>{formatPrice(p.price)}</span></div>;
}
