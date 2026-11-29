import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, dateFr, fmt } from "../../api.js";
import { Statut, STATUTS, Tete } from "./AdminLayout.jsx";

export default function Dashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api("/admin/stats", { admin: true }).then(setS); }, []);
  if (!s) return <p className="adm__charge">Chargement…</p>;
  const max = Math.max(1, ...s.serie.map((j) => j.revenue));
  return (
    <>
      <Tete titre="Tableau de bord"><Link className="btn btn--noir" to="/admin/produits/nouveau">+ Nouveau produit</Link></Tete>
      <div className="kpis">
        <div className="kpi"><span>Chiffre d'affaires du mois</span><b>{fmt(s.revenueMonth)}</b><small>Total : {fmt(s.revenue)}</small></div>
        <div className="kpi"><span>Commandes</span><b>{s.orders}</b><small>{s.byStatus.livree} livrées</small></div>
        <div className="kpi kpi--alerte"><span>À traiter</span><b>{s.pending}</b><small><Link to="/admin/commandes?status=nouvelle">Voir les nouvelles →</Link></small></div>
        <div className="kpi"><span>Produits</span><b>{s.products}</b><small>{s.lowStock.length} en stock bas</small></div>
      </div>
      <div className="adm-grille2">
        <div className="carte-adm">
          <h2>Ventes des 14 derniers jours</h2>
          <div className="barres">{s.serie.map((j) => (
            <div key={j.date} className="barre" title={`${j.date} : ${fmt(j.revenue)} (${j.orders} cmd)`}>
              <i style={{ height: `${(j.revenue / max) * 100}%` }} /><small>{j.date.slice(8)}</small>
            </div>))}
          </div>
        </div>
        <div className="carte-adm">
          <h2>Commandes par statut</h2>
          <ul className="repartition">{Object.entries(STATUTS).map(([k, t]) => <li key={k}><Statut s={k} /><b>{s.byStatus[k]}</b></li>)}</ul>
        </div>
      </div>
      <div className="adm-grille2">
        <div className="carte-adm">
          <h2>Dernières commandes <Link to="/admin/commandes">Tout voir</Link></h2>
          {s.recent.length ? <table className="tab"><tbody>{s.recent.map((o) => (
            <tr key={o.id}><td><Link to={`/admin/commandes/${o.id}`}><b>{o.ref}</b></Link><br /><small>{dateFr(o.created_at)}</small></td><td>{o.customer_name}<br /><small>{o.city}</small></td><td>{fmt(o.total)}</td><td><Statut s={o.status} /></td></tr>
          ))}</tbody></table> : <p className="vide-adm">Aucune commande pour le moment.</p>}
        </div>
        <div className="carte-adm">
          <h2>Meilleures ventes</h2>
          {s.top.length ? <ol className="top">{s.top.map((t) => <li key={t.name}><span>{t.name}</span><b>{t.qty} vendus</b></li>)}</ol> : <p className="vide-adm">Pas encore de ventes.</p>}
          <h2 style={{ marginTop: "1.6rem" }}>Stock bas</h2>
          {s.lowStock.map((p) => <Link key={p.id} to={`/admin/produits/${p.id}`} className="mini-prod"><img src={p.images[0]} alt="" /><span>{p.name}</span><b className={p.stock <= 0 ? "rouge" : ""}>{p.stock}</b></Link>)}
        </div>
      </div>
    </>
  );
}
