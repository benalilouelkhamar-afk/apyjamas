import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { Grille } from "../components/ProductCard.jsx";
import { useSettings } from "../store.jsx";

export default function Home() {
  const s = useSettings();
  const [cats, setCats] = useState([]);
  const [vedettes, setVedettes] = useState(null);
  const [soiree, setSoiree] = useState(null);
  const [mos, setMos] = useState([]);
  useEffect(() => {
    api("/categories").then(setCats);
    api("/products?featured=1").then((l) => setVedettes(l.slice(0, 4)));
    api("/products?cat=soiree").then((l) => setSoiree(l.filter((p) => !p.featured).slice(0, 4)));
    api("/products?slugs=badla-perles-ivoire,robe-voile-noire,babydoll-plumes,badla-ciel-or,robe-leopard-franges,badla-rouge-cristal").then(setMos);
  }, []);

  return (
    <>
      <section className="heros" style={{ padding: 0 }}>
        <div className="wrap">
          <div>
            <span className="surtitre">Lingerie · Nuit · Raqs Sharqi</span>
            <h1>Le jour, <em>sitt ed-dar.</em><br />La nuit, la reine.</h1>
            <span className="ar">فالنهار ستّ الدار، وفالليل ملكة الدار 👑</span>
            <p>Nuisettes en dentelle, robes qui épousent la silhouette et badlas brodées perle par perle. Choisies pour vous plaire, à des prix qui restent doux.</p>
            <div className="actions">
              <Link to="/boutique" className="btn btn--or">Découvrir la boutique</Link>
              <Link to="/raqs-sharqi" className="btn">Collection Raqs Sharqi</Link>
            </div>
            <div className="heros__chiffres">
              <div><b>54K</b><span>clientes sur Instagram</span></div>
              <div><b>810+</b><span>modèles publiés</span></div>
              <div><b>🇲🇦</b><span>livré partout</span></div>
            </div>
          </div>
          <div className="heros__photos">
            <div className="niche niche--1"><img src="/img/produits/robe-rose-fendue.webp" alt="Robe rose fendue N&A" /></div>
            <div className="niche niche--2"><img src="/img/produits/nuisette-dentelle-ivoire.webp" alt="Nuisette dentelle ivoire" /></div>
            <svg className="heros__sceau" viewBox="0 0 120 120" aria-hidden="true">
              <defs><path id="cercle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs>
              <text fontFamily="Jost" fontSize="9.4" letterSpacing="3.4" fill="currentColor"><textPath href="#cercle">SEXY · CONFORTABLE · ABORDABLE ·</textPath></text>
              <path transform="translate(44 48) scale(.75)" fill="currentColor" d="M3 24h38v3H3zM4 22 1 6l11 8 10-13 10 13 11-8-3 16z" />
            </svg>
          </div>
        </div>
      </section>

      <section><div className="wrap">
        <div className="titre"><h2>Quatre <em>univers</em>,<br />une seule boutique</h2><p>De la nuisette du quotidien à la tenue de scène, commandez en deux minutes, payez à la livraison.</p></div>
        <div className="univers">
          {cats.map((c) => (
            <Link key={c.id} to={`/boutique?cat=${c.slug}`}><img src={c.image} alt={c.name} loading="lazy" />
              <div className="legende"><span className="ar">{c.name_ar}</span><h3>{c.name}</h3><p>{c.description}</p></div></Link>
          ))}
        </div>
      </div></section>

      <div className="confiance"><div className="wrap">
        <div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 8h17v14H2zM19 13h6l4 5v4h-10z" /><circle cx="8" cy="24" r="2.5" /><circle cx="24" cy="24" r="2.5" /></svg><div><h4>Livraison partout au Maroc</h4><p>{s.freeShippingFrom ? `Offerte dès ${s.freeShippingFrom} DH.` : "De Tanger à Laâyoune."}</p></div></div>
        <div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3" y="8" width="26" height="17" rx="1" /><circle cx="16" cy="16.5" r="3.5" /></svg><div><h4>Paiement à la livraison</h4><p>Vous payez quand vous recevez.</p></div></div>
        <div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="4" y="9" width="24" height="17" /><path d="m4 9 12 9 12-9" /></svg><div><h4>Colis discret</h4><p>Emballage neutre, sans mention.</p></div></div>
        <div><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M16 4l3.5 7.5L28 13l-6 6 1.5 8.5L16 23.5 8.5 27.5 10 19l-6-6 8.5-1.5z" /></svg><div><h4>Conseil taille</h4><p>On vous répond sur WhatsApp.</p></div></div>
      </div></div>

      <section><div className="wrap">
        <div className="titre"><h2>Les <em>coups de cœur</em></h2><Link className="lien" to="/boutique">Toute la boutique</Link></div>
        <Grille produits={vedettes} />
      </div></section>

      <section className="raqs"><div className="wrap">
        <div className="raqs__visuel">
          <img className="vitrine" src="/img/boutique/vitrine-raqs.webp" alt="Vitrine des badlas au showroom N&A" />
          <img className="vignette" src="/img/produits/badla-ciel-or.webp" alt="Badla bleu ciel et or" />
        </div>
        <div>
          <span className="surtitre">Professional & handmade</span>
          <h2>Des badlas qui <em>brillent</em> avant même la musique.</h2>
          <span className="ar">بدلة رقص شرقي مصنوعة يدوياً بتفاصيل اللؤلؤ والكريستال</span>
          <p>Chaque badla de la collection passe par la main d'une brodeuse : perles, cristaux, pièces dorées cousues une à une. Pour la scène, un mariage, ou juste pour vous.</p>
          <ul className="details">
            <li><b>01</b><span>Soutien-gorge structuré, ajusté à votre taille avant l'envoi.</span></li>
            <li><b>02</b><span>Ceinture rebrodée, franges et chaînettes qui suivent chaque mouvement.</span></li>
            <li><b>03</b><span>Jupe en voile fluide, fentes hautes, coloris au choix.</span></li>
          </ul>
          <Link to="/raqs-sharqi" className="btn btn--or">Voir la collection</Link>
        </div>
      </div></section>

      <section><div className="wrap">
        <div className="titre"><h2>Pour vos <em>soirées</em></h2><Link className="lien" to="/boutique?cat=soiree">Toutes les robes</Link></div>
        <Grille produits={soiree} />
      </div></section>

      <div className="citation"><div className="wrap">
        <blockquote>« Nos vidéos sont réelles, nos pièces aussi : ce que vous voyez en story, c'est ce que vous recevez. »</blockquote>
        <span className="ar">راه فيديوهاتنا REAL ماشي AI 😏❤️‍🔥</span>
        <small>— L'équipe N&A</small>
      </div></div>

      <section style={{ paddingTop: 0 }}><div className="wrap">
        <div className="insta-tete"><span className="surtitre">Sur Instagram</span><h2>Suivez <a href={s.instagram} target="_blank" rel="noopener">@n_apyjamas</a></h2></div>
        <div className="mosaique">{mos.map((p) => <Link key={p.id} to={`/produit/${p.slug}`}><img src={p.images[0]} alt={p.name} loading="lazy" /></Link>)}</div>
      </div></section>
    </>
  );
}
