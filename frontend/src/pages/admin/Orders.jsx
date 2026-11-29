import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageTitle from "@/components/admin/PageTitle.jsx";
import StatusBadge from "@/components/admin/StatusBadge.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { useDebounce } from "@/hooks/useDebounce.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { adminService } from "@/services/adminService.js";
import { ORDER_STATUS } from "@/constants/orderStatus.js";
import { formatDate, formatPrice } from "@/utils/format.js";
import { downloadCsv } from "@/utils/csv.js";

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") || "";
  const [search, setSearch] = useState(params.get("q") || "");
  const q = useDebounce(search, 250);
  const { data: orders, loading } = useAsync(() => adminService.orders({ status, q }), [status, q]);
  useDocumentTitle("Commandes");

  const exportCsv = () => downloadCsv("commandes-na.csv", [
    ["Réf", "Date", "Cliente", "Téléphone", "Ville", "Adresse", "Articles", "Total", "Statut"],
    ...orders.map((o) => [o.ref, o.created_at, o.customer_name, o.phone, o.city, o.address, o.items.map((i) => `${i.name} x${i.qty}`).join(" | "), o.total, ORDER_STATUS[o.status]])
  ]);

  return (
    <>
      <PageTitle title="Commandes"><button className="btn btn--ligne" onClick={exportCsv} disabled={!orders?.length}>Exporter CSV</button></PageTitle>
      <div className="adm-filtres">
        <div className="onglets">
          <button className={!status ? "actif" : ""} onClick={() => setParams({})}>Toutes</button>
          {Object.entries(ORDER_STATUS).map(([k, t]) => <button key={k} className={status === k ? "actif" : ""} onClick={() => setParams({ status: k })}>{t}</button>)}
        </div>
        <input type="search" placeholder="Réf, nom, téléphone, ville…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="carte-adm" style={{ padding: 0 }}>
        {loading ? <Loader /> : !orders?.length ? <p className="vide-adm">Aucune commande.</p> : (
          <table className="tab tab--liste">
            <thead><tr><th>Réf</th><th>Date</th><th>Cliente</th><th>Articles</th><th>Total</th><th>Statut</th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id}>
                <td><Link to={`/admin/commandes/${o.id}`}><b>{o.ref}</b></Link></td>
                <td><small>{formatDate(o.created_at)}</small></td>
                <td>{o.customer_name}<br /><small>{o.phone} · {o.city}</small></td>
                <td><small>{o.items.reduce((t, i) => t + i.qty, 0)} article(s)</small></td>
                <td>{formatPrice(o.total)}</td>
                <td><StatusBadge status={o.status} /></td>
              </tr>))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
