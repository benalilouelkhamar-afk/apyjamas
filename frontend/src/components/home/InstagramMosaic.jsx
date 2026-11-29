import { Link } from "react-router-dom";
import { useSettings } from "@/context/SettingsContext.jsx";

export default function InstagramMosaic({ products }) {
  const { instagram } = useSettings();
  return (
    <section style={{ paddingTop: 0 }}><div className="wrap">
      <div className="insta-tete"><span className="surtitre">Sur Instagram</span><h2>Suivez <a href={instagram} target="_blank" rel="noopener noreferrer">@n_apyjamas</a></h2></div>
      <div className="mosaique">{products.map((p) => <Link key={p.id} to={`/produit/${p.slug}`}><img src={p.images[0]} alt={p.name} loading="lazy" /></Link>)}</div>
    </div></section>
  );
}
