import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "@/components/ui/Logo.jsx";
import { Sac } from "@/components/ui/Icons.jsx";
import { useCart } from "@/context/CartContext.jsx";

const actif = ({ isActive }) => (isActive ? "actif" : "");

export default function Header() {
  const { count } = useCart();
  const { pathname, search } = useLocation();
  /* le menu mobile se referme tout seul quand on change de page */
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname + search;
  const nuit = pathname === "/boutique" && new URLSearchParams(search).get("cat") === "nuit";

  return (
    <header className="entete"><div className="wrap">
      <nav className={"nav" + (open ? " ouvert" : "")} aria-label="Navigation principale">
        <NavLink to="/boutique" end className={({ isActive }) => (isActive && !nuit ? "actif" : "")}>Boutique</NavLink>
        <Link to="/boutique?cat=nuit" className={nuit ? "actif" : ""}>Nuit</Link>
        <NavLink to="/raqs-sharqi" className={actif}>Raqs Sharqi</NavLink>
        <NavLink to="/showroom" className={actif}>Le showroom</NavLink>
        <NavLink to="/contact" className={actif}>Contact</NavLink>
        <NavLink to="/suivi" className={(p) => "nav-m " + actif(p)}>Suivre ma commande</NavLink>
      </nav>
      <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpenAt(open ? null : pathname + search)}><span /><span /><span /></button>
      <Link to="/" aria-label="Accueil N&A"><Logo /></Link>
      <div className="outils">
        <Link className="cache-m" to="/suivi">Suivi</Link>
        <Link to="/panier" className="panier-btn" aria-label={`Panier (${count})`}><Sac /><span className="cache-m">Panier</span>{count > 0 && <i>{count}</i>}</Link>
      </div>
    </div></header>
  );
}
