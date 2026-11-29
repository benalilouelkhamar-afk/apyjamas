import ProductCard from "./ProductCard.jsx";

export default function ProductGrid({ products, emptyText = "Aucun produit." }) {
  if (!products) return <div className="grille">{[0, 1, 2, 3].map((i) => <div key={i} className="carte squelette"><div className="carte__img" /></div>)}</div>;
  if (!products.length) return <p className="vide-texte">{emptyText}</p>;
  return <div className="grille">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>;
}
