import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Logo, Sac, WA } from "./Icons.jsx";
import { useCart, useSettings } from "../store.jsx";
import { waLink } from "../api.js";

export default function Layout() {
  const { count, toast } = useCart();
  const s = useSettings();
  const [ouvert, setOuvert] = useState(false);
  const { pathname, search } = useLocation();
  useEffect(() => { setOuvert(false); window.scrollTo(0, 0); }, [pathname, search]);
  const bandeau = [s.announcement?.split("·")[0]?.trim() || "Livraison partout au Maroc", "Paiement à la livraison", "Emballage discret", "Commandes en gros sur WhatsApp", "Badlas brodées à la main"];
  if (s.freeShippingFrom) bandeau.splice(1, 0, `Livraison offerte dès ${s.freeShippingFrom} DH`);
  const nuit = pathname === "/boutique" && search.includes("cat=nuit");

  return (
    <>
      <div className="bandeau"><div className="bandeau__piste">{[...bandeau, ...bandeau].map((t, i) => <span key={i}>{t}</span>)}</div></div>
      <header className="entete"><div className="wrap">
        <nav className={"nav" + (ouvert ? " ouvert" : "")} id="nav">
          <NavLink to="/boutique" className={({ isActive }) => (isActive && !nuit ? "actif" : "")} end>Boutique</NavLink>
          <Link to="/boutique?cat=nuit" className={nuit ? "actif" : ""}>Nuit</Link>
          <NavLink to="/raqs-sharqi" className={({ isActive }) => (isActive ? "actif" : "")}>Raqs Sharqi</NavLink>
          <NavLink to="/showroom" className={({ isActive }) => (isActive ? "actif" : "")}>Le showroom</NavLink>
          <NavLink to="/contact" className={({ isActive }) => (isActive ? "actif" : "")}>Contact</NavLink>
          <NavLink to="/suivi" className={({ isActive }) => "nav-m " + (isActive ? "actif" : "")}>Suivre ma commande</NavLink>
        </nav>
        <button className="burger" aria-label="Menu" onClick={() => setOuvert(!ouvert)}><span /><span /><span /></button>
        <Link to="/" aria-label="Accueil N&A"><Logo /></Link>
        <div className="outils">
          <Link className="cache-m" to="/suivi">Suivi</Link>
          <Link to="/panier" className="panier-btn" aria-label="Panier"><Sac /><span className="cache-m">Panier</span>{count > 0 && <i>{count}</i>}</Link>
        </div>
      </div></header>

      <main><Outlet /></main>

      <footer className="pied"><div className="wrap">
        <div className="pied__haut">
          <div><Link to="/"><Logo /></Link>
            <p style={{ marginTop: "1.2rem", maxWidth: 300 }}>Lingerie, nuisettes et tenues de danse orientale. Sexy · Confortable · Abordable.</p>
            <p className="ar" style={{ marginTop: ".8rem", color: "var(--or)" }}>دلّعي راسك 👑</p></div>
          <div><h4>Collections</h4><ul>
            <li><Link to="/boutique?cat=nuit">Nuisettes & Pyjamas</Link></li><li><Link to="/boutique?cat=soiree">Robes de soirée</Link></li>
            <li><Link to="/boutique?cat=raqs">Badla Raqs Sharqi</Link></li><li><Link to="/boutique?cat=saidi">Badla Saïdi</Link></li></ul></div>
          <div><h4>Aide</h4><ul>
            <li><Link to="/suivi">Suivre ma commande</Link></li><li><Link to="/contact#faq">Livraison & paiement</Link></li>
            <li><Link to="/contact#gros">Vente en gros</Link></li><li><Link to="/showroom">Notre showroom</Link></li></ul></div>
          <div><h4>Nous écrire</h4><ul>
            <li><a href={waLink(s.whatsapp, "Salam N&A 👋")} target="_blank" rel="noopener">WhatsApp {s.whatsappDisplay}</a></li>
            <li><a href={s.instagram} target="_blank" rel="noopener">@n_apyjamas</a></li><li>Livraison partout au Maroc 🇲🇦</li></ul></div>
        </div>
        <div className="pied__bas"><span>© {new Date().getFullYear()} N&A Store — tous droits réservés</span><Link to="/admin">Espace admin</Link></div>
      </div></footer>
      <a className="wa-flottant" href={waLink(s.whatsapp, "Salam N&A, je voudrais une information 🙂")} target="_blank" rel="noopener" aria-label="WhatsApp"><WA /></a>
      <div className={"toast" + (toast ? " vu" : "")}>{toast}</div>
    </>
  );
}

export function PageTete({ titre, ar, fil }) {
  return (
    <div className="page-tete">
      {fil && <p className="fil">{fil}</p>}
      <h1 dangerouslySetInnerHTML={{ __html: titre }} />
      {ar && <span className="ar">{ar}</span>}
    </div>
  );
}
