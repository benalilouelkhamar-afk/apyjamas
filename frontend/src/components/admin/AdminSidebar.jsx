import { Link, NavLink } from "react-router-dom";
import Logo from "@/components/ui/Logo.jsx";

const MENU = [
  ["/admin", "Tableau de bord", "◇"], ["/admin/commandes", "Commandes", "▤"], ["/admin/produits", "Produits", "◈"],
  ["/admin/categories", "Catégories", "▦"], ["/admin/coupons", "Codes promo", "%"], ["/admin/clientes", "Clientes", "☺"], ["/admin/reglages", "Réglages", "⚙"]
];

export default function AdminSidebar({ open, pending, email, onLogout }) {
  return (
    <aside className={"adm__side" + (open ? " ouvert" : "")}>
      <Link to="/admin" className="adm__logo"><Logo subtitle="Administration" /></Link>
      <nav>
        {MENU.map(([to, label, icon]) => (
          <NavLink key={to} to={to} end={to === "/admin"}><span className="ico">{icon}</span>{label}{to === "/admin/commandes" && pending > 0 && <em>{pending}</em>}</NavLink>
        ))}
      </nav>
      <div className="adm__bas">
        <a href="/" target="_blank" rel="noopener noreferrer">↗ Voir la boutique</a>
        <button onClick={onLogout}>Déconnexion</button>
        {email && <small>{email}</small>}
      </div>
    </aside>
  );
}
