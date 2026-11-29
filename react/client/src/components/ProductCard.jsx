import { Link } from "react-router-dom";
import { fmt } from "../api.js";
import { useCart } from "../store.jsx";

export function Prix({ p }) {
  if (p.price == null) return <div className="prix"><span className="devis">Prix sur WhatsApp</span></div>;
  return p.old_price
    ? <div className="prix"><span className="promo">{fmt(p.price)}</span><s>{fmt(p.old_price)}</s></div>
    : <div className="prix"><span>{fmt(p.price)}</span></div>;
}
export function Badge({ b }) {
  if (!b) return null;
  const cls = b === "Promo" ? "badge--promo" : b === "Fait main" ? "badge--main" : "";
  return <span className={"badge " + cls}>{b}</span>;
}

export default function ProductCard({ p }) {
  const { add } = useCart();
  const epuise = p.stock <= 0;
  return (
    <article className="carte revele vu">
      <div className="carte__media">
        <Link to={`/produit/${p.slug}`} className="carte__img">
          {epuise ? <span className="badge">Épuisé</span> : <Badge b={p.badge} />}
          <img src={p.images[0]} alt={p.name} loading="lazy" />
          {p.images[1] && <img src={p.images[1]} alt="" loading="lazy" />}
        </Link>
        {p.price == null || epuise || p.sizes.length > 1 || p.colors.length > 1
          ? <Link className="carte__ajout" to={`/produit/${p.slug}`} style={{ textAlign: "center" }}>{epuise ? "Voir" : "Choisir"}</Link>
          : <button className="carte__ajout" onClick={() => add(p)}>Ajouter au panier</button>}
      </div>
      <div className="carte__info">
        <span className="cat">{p.category_name}</span>
        <h3><Link to={`/produit/${p.slug}`}>{p.name}</Link></h3>
        <Prix p={p} />
        {p.colors.length > 1 && <div className="pastilles"><span>{p.colors.length} couleurs</span></div>}
      </div>
    </article>
  );
}

export function Grille({ produits, vide = "Aucun produit." }) {
  if (!produits) return <div className="grille">{[0, 1, 2, 3].map((i) => <div key={i} className="carte squelette"><div className="carte__img" /></div>)}</div>;
  if (!produits.length) return <p style={{ color: "var(--gris)" }}>{vide}</p>;
  return <div className="grille">{produits.map((p) => <ProductCard key={p.id} p={p} />)}</div>;
}
