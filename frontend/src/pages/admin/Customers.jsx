import { Link } from "react-router-dom";
import PageTitle from "@/components/admin/PageTitle.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { adminService } from "@/services/adminService.js";
import { formatDate, formatPrice } from "@/utils/format.js";
import { toInternational, waLink } from "@/utils/whatsapp.js";

export default function Customers() {
  const { data: customers, loading } = useAsync(() => adminService.customers(), []);
  useDocumentTitle("Clientes");

  return (
    <>
      <PageTitle title="Clientes" />
      <div className="carte-adm" style={{ padding: 0 }}>
        {loading ? <Loader /> : !customers?.length ? <p className="vide-adm">Les clientes apparaîtront ici après leurs premières commandes.</p> : (
          <table className="tab tab--liste">
            <thead><tr><th>Cliente</th><th>Ville</th><th>Commandes</th><th>Total dépensé</th><th>Dernière</th><th></th></tr></thead>
            <tbody>{customers.map((c) => (
              <tr key={c.phone}>
                <td><b>{c.name}</b><br /><small>{c.phone}</small></td>
                <td>{c.city}</td>
                <td><Link to={`/admin/commandes?q=${encodeURIComponent(c.phone)}`}>{c.orders}</Link></td>
                <td>{formatPrice(c.spent)}</td>
                <td><small>{formatDate(c.last)}</small></td>
                <td><a className="lien" target="_blank" rel="noopener noreferrer" href={waLink(toInternational(c.phone), `Salam ${c.name} 👋 Ici N&A.`)}>WhatsApp</a></td>
              </tr>))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
