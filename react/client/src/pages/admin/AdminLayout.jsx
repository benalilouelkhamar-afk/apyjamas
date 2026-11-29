import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { api, getToken, setToken } from "../../api.js";
import { Logo } from "../../components/Icons.jsx";
import "../../styles/admin.css";

const MENU = [
  ["/admin", "Tableau de bord", "◇"], ["/admin/commandes", "Commandes", "▤"], ["/admin/produits", "Produits", "◈"],
  ["/admin/categories", "Catégories", "▦"], ["/admin/coupons", "Codes promo", "%"], ["/admin/clientes", "Clientes", "☺"], ["/admin/reglages", "Réglages", "⚙"]
];

export default function AdminLayout() {
  const [me, setMe] = useState(null);
  const [nouv, setNouv] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => { if (getToken()) api("/admin/me", { admin: true }).then(setMe).catch(() => {}); }, []);
  useEffect(() => { setOuvert(false); if (getToken()) api("/admin/stats", { admin: true }).then((s) => setNouv(s.pending)).catch(() => {}); }, [pathname]);
  if (!getToken()) return <Navigate to="/admin/login" replace />;
  return (
    <div className="adm">
      <aside className={"adm__side" + (ouvert ? " ouvert" : "")}>
        <Link to="/admin" className="adm__logo"><Logo petit="Administration" /></Link>
        <nav>{MENU.map(([to, t, i]) => <NavLink key={to} to={to} end={to === "/admin"}><span className="ico">{i}</span>{t}{to === "/admin/commandes" && nouv > 0 && <em>{nouv}</em>}</NavLink>)}</nav>
        <div className="adm__bas">
          <a href="/" target="_blank" rel="noopener">↗ Voir la boutique</a>
          <button onClick={() => { setToken(null); nav("/admin/login"); }}>Déconnexion</button>
          {me && <small>{me.email}</small>}
        </div>
      </aside>
      <div className="adm__main">
        <button className="adm__burger" onClick={() => setOuvert(!ouvert)}>☰ Menu</button>
        <Outlet />
      </div>
    </div>
  );
}

export function Tete({ titre, children }) {
  return <div className="adm__tete"><h1>{titre}</h1><div className="adm__actions">{children}</div></div>;
}

export const STATUTS = { nouvelle: "Nouvelle", confirmee: "Confirmée", expediee: "Expédiée", livree: "Livrée", annulee: "Annulée" };
export const Statut = ({ s }) => <span className={"statut statut--" + s}>{STATUTS[s] || s}</span>;
