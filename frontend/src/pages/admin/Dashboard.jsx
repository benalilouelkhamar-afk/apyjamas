import { Link } from "react-router-dom";
import PageTitle from "@/components/admin/PageTitle.jsx";
import StatCard from "@/components/admin/StatCard.jsx";
import StatusBadge from "@/components/admin/StatusBadge.jsx";
import SalesChart from "@/components/admin/SalesChart.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { adminService } from "@/services/adminService.js";
import { ORDER_STATUS } from "@/constants/orderStatus.js";
import { formatDate, formatPrice } from "@/utils/format.js";

export default function Dashboard() {
  const { data: s } = useAsync(() => adminService.stats(), []);
  useDocumentTitle("Tableau de bord");
  if (!s) return <Loader />;
  return (
    <>
      <PageTitle title="Tableau de bord"><Link className="btn btn--noir" to="/admin/produits/nouveau">+ Nouveau produit</Link></PageTitle>
      <div className="kpis">
        <StatCard label="Chiffre d'affaires du mois" value={formatPrice(s.revenueMonth)} hint={`Total : ${formatPrice(s.revenue)}`} />
        <StatCard label="Commandes" value={s.orders} hint={`${s.byStatus.livree} livrées`} />
        <StatCard label="À traiter" value={s.pending} alert hint={<Link to="/admin/commandes?status=nouvelle">Voir les nouvelles →</Link>} />
        <StatCard label="Produits" value={s.products} hint={`${s.lowStock.length} en stock bas`} />
      </div>
      <div className="adm-grille2">
        <div className="carte-adm"><h2>Ventes des 14 derniers jours</h2><SalesChart series={s.serie} /></div>
        <div className="carte-adm">
          <h2>Commandes par statut</h2>
          <ul className="repartition">{Object.keys(ORDER_STATUS).map((k) => <li key={k}><StatusBadge status={k} /><b>{s.byStatus[k]}</b></li>)}</ul>
        </div>
      </div>
      <div className="adm-grille2">
        <div className="carte-adm">
          <h2>Dernières commandes <Link to="/admin/commandes">Tout voir</Link></h2>
          {s.recent.length ? (
            <table className="tab"><tbody>{s.recent.map((o) => (
              <tr key={o.id}>
                <td><Link to={`/admin/commandes/${o.id}`}><b>{o.ref}</b></Link><br /><small>{formatDate(o.created_at)}</small></td>
                <td>{o.customer_name}<br /><small>{o.city}</small></td><td>{formatPrice(o.total)}</td><td><StatusBadge status={o.status} /></td>
              </tr>))}</tbody></table>
          ) : <p className="vide-adm">Aucune commande pour le moment.</p>}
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
