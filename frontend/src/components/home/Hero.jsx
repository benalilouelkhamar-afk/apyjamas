import { Link } from "react-router-dom";

export default function Hero() {
  return (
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
  );
}
