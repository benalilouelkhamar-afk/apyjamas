import { Link } from "react-router-dom";
import { useCart } from "@/context/CartContext.jsx";
import Price from "./Price.jsx";
import Badge from "./Badge.jsx";

export default function ProductCard({ product: p }) {
  const { addItem } = useCart();
  const soldOut = p.stock <= 0;
  const needsChoice = p.price == null || soldOut || p.sizes.length > 1 || p.colors.length > 1;
  const url = `/produit/${p.slug}`;

  return (
    <article className="carte">
      <div className="carte__media">
        <Link to={url} className="carte__img">
          {soldOut ? <Badge label="Épuisé" /> : <Badge label={p.badge} />}
          <img src={p.images[0]} alt={p.name} loading="lazy" />
          {p.images[1] && <img src={p.images[1]} alt="" loading="lazy" />}
        </Link>
        {needsChoice
          ? <Link className="carte__ajout" to={url} style={{ textAlign: "center" }}>{soldOut ? "Voir" : "Choisir"}</Link>
          : <button className="carte__ajout" onClick={() => addItem(p)}>Ajouter au panier</button>}
      </div>
      <div className="carte__info">
        <span className="cat">{p.category_name}</span>
        <h3><Link to={url}>{p.name}</Link></h3>
        <Price product={p} />
        {p.colors.length > 1 && <div className="pastilles"><span>{p.colors.length} couleurs</span></div>}
      </div>
    </article>
  );
}
