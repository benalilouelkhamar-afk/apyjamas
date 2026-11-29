import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, dateFr, fmt, waLink } from "../../api.js";
import { Tete } from "./AdminLayout.jsx";

export default function Customers() {
  const [l, setL] = useState(null);
  useEffect(() => { api("/admin/customers", { admin: true }).then(setL); }, []);
  return (
    <>
      <Tete titre="Clientes" />
      <div className="carte-adm" style={{ padding: 0 }}>
        {!l ? <p className="adm__charge">Chargement…</p> : !l.length ? <p className="vide-adm">Les clientes apparaîtront ici après leurs premières commandes.</p> :
          <table className="tab tab--liste"><thead><tr><th>Cliente</th><th>Ville</th><th>Commandes</th><th>Total dépensé</th><th>Dernière</th><th></th></tr></thead>
            <tbody>{l.map((c) => (
              <tr key={c.phone}><td><b>{c.name}</b><br /><small>{c.phone}</small></td><td>{c.city}</td>
                <td><Link to={`/admin/commandes?q=${c.phone}`}>{c.orders}</Link></td><td>{fmt(c.spent)}</td><td><small>{dateFr(c.last)}</small></td>
                <td><a className="lien" target="_blank" rel="noopener" href={waLink(c.phone.replace(/^0/, "212").replace(/^\+/, ""), `Salam ${c.name} 👋 Ici N&A.`)}>WhatsApp</a></td></tr>))}</tbody></table>}
      </div>
    </>
  );
}
