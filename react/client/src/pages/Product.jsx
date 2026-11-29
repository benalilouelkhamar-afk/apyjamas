import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, fmt, waLink } from "../api.js";
import { useCart, useSettings } from "../store.jsx";
import { Grille, Prix } from "../components/ProductCard.jsx";
import { WA } from "../components/Icons.jsx";
import NotFound from "./NotFound.jsx";

export default function Product() {
  const { slug } = useParams();
  const { add } = useCart();
  const s = useSettings();
  const [p, setP] = useState(undefined);
  const [img, setImg] = useState(0);
  const [taille, setTaille] = useState("");
  const [couleur, setCouleur] = useState("");
  const [qte, setQte] = useState(1);
  useEffect(() => {
    setP(undefined); setImg(0); setQte(1);
    api("/products/" + slug).then((d) => { setP(d); setTaille(d.sizes[0] || ""); setCouleur(d.colors[0] || ""); document.title = `${d.name} — N&A`; }).catch(() => setP(null));
  }, [slug]);
  if (p === null) return <NotFound />;
  if (!p) return <div className="wrap" style={{ padding: "6rem 0", color: "var(--gris)" }}>Chargement…</div>;

  const surDevis = p.price == null, epuise = p.stock <= 0;
  const msg = `Salam N&A 👋\nJe voudrais ${surDevis ? "le prix de" : "commander"} :\n• ${p.name}\n  Couleur : ${couleur} — Taille : ${taille}${surDevis ? "" : ` — Qté : ${qte}\n  Prix : ${fmt(p.price * qte)}`}\n${location.href}`;

  return (
    <>
      <div className="wrap"><div className="fiche">
        <div className="galerie">
          <div className="galerie__mini">{p.images.map((src, i) => <button key={src} className={i === img ? "actif" : ""} onClick={() => setImg(i)}><img src={src} alt="" /></button>)}</div>
          <div className="galerie__grande"><img src={p.images[img]} alt={p.name} /></div>
        </div>
        <div className="fiche__info">
          <p className="fil"><Link to="/boutique">Boutique</Link> / <Link to={`/boutique?cat=${p.category_slug}`}>{p.category_name}</Link></p>
          <span className="cat">{p.badge || p.category_name}</span>
          <h1>{p.name}</h1>
          <Prix p={p} />
          <p className="desc">{p.description}</p>
          {p.colors.length > 0 && <div className="option"><h4>Couleur — {couleur}</h4><div className="choix">{p.colors.map((c) => <button key={c} className={c === couleur ? "actif" : ""} onClick={() => setCouleur(c)}>{c}</button>)}</div></div>}
          {p.sizes.length > 0 && <div className="option"><h4>Taille</h4><div className="choix">{p.sizes.map((t) => <button key={t} className={t === taille ? "actif" : ""} onClick={() => setTaille(t)}>{t}</button>)}</div></div>}
          {!surDevis && !epuise && <div className="option"><h4>Quantité</h4><div className="qte">
            <button onClick={() => setQte(Math.max(1, qte - 1))}>−</button>
            <input value={qte} inputMode="numeric" onChange={(e) => setQte(Math.max(1, Math.min(p.stock, parseInt(e.target.value) || 1)))} />
            <button onClick={() => setQte(Math.min(p.stock, qte + 1))}>+</button></div>
            {p.stock <= 3 && <p className="stock-bas">Plus que {p.stock} en stock</p>}</div>}
          <div className="fiche__actions">
            {!surDevis && (epuise
              ? <button className="btn btn--noir" disabled style={{ opacity: .5 }}>Épuisé</button>
              : <button className="btn btn--noir" onClick={() => add(p, taille, couleur, qte)}>Ajouter au panier</button>)}
            <a className="btn btn--wa" href={waLink(s.whatsapp, msg)} target="_blank" rel="noopener"><WA /> {surDevis ? "Demander le prix sur WhatsApp" : epuise ? "Être prévenue du retour" : "Commander sur WhatsApp"}</a>
          </div>
          <div className="accordeon">
            <details open><summary>Livraison</summary><p>Livraison partout au Maroc{s.shippingFee ? ` (${s.shippingFee} DH${s.freeShippingFrom ? `, offerte dès ${s.freeShippingFrom} DH` : ""})` : ", offerte"}. Paiement à la livraison, colis neutre et discret.</p></details>
            <details><summary>Tailles</summary><p>En cas de doute, envoyez-nous votre taille habituelle et votre poids sur WhatsApp : on vous conseille avant l'envoi.</p></details>
            <details><summary>Échange</summary><p>Pour des raisons d'hygiène, la lingerie et les nuisettes ne sont ni reprises ni échangées. Vérifiez la taille avec nous avant de commander.</p></details>
          </div>
        </div>
      </div></div>
      {p.similaires.length > 0 && <section style={{ paddingTop: "2rem" }}><div className="wrap">
        <div className="titre"><h2>Vous aimerez <em>aussi</em></h2></div>
        <Grille produits={p.similaires} />
      </div></section>}
    </>
  );
}
