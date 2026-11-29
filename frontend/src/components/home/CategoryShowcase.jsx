import { Link } from "react-router-dom";

export default function CategoryShowcase({ categories }) {
  return (
    <section><div className="wrap">
      <div className="titre"><h2>Quatre <em>univers</em>,<br />une seule boutique</h2><p>De la nuisette du quotidien à la tenue de scène, commandez en deux minutes, payez à la livraison.</p></div>
      <div className="univers">
        {categories.map((c) => (
          <Link key={c.id} to={`/boutique?cat=${c.slug}`}>
            <img src={c.image} alt={c.name} loading="lazy" />
            <div className="legende"><span className="ar">{c.name_ar}</span><h3>{c.name}</h3><p>{c.description}</p></div>
          </Link>
        ))}
      </div>
    </div></section>
  );
}
