import { Link } from "react-router-dom";
import QuantityInput from "@/components/ui/QuantityInput.jsx";
import { formatPrice, variantLabel } from "@/utils/format.js";

export default function CartLine({ item, onQty, onRemove }) {
  return (
    <div className="ligne-panier">
      <Link to={`/produit/${item.slug}`}><img src={item.image} alt="" /></Link>
      <div>
        <h3><Link to={`/produit/${item.slug}`}>{item.name}</Link></h3>
        <small>{variantLabel(item)} · {formatPrice(item.price)}</small>
        {onQty && <div className="ligne-actions"><QuantityInput small value={item.qty} onChange={onQty} /><button className="suppr" onClick={onRemove}>Retirer</button></div>}
        {!onQty && <small> × {item.qty}</small>}
      </div>
      <div className="px">{formatPrice(item.price * item.qty)}</div>
    </div>
  );
}
