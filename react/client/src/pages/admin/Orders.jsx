import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, dateFr, fmt } from "../../api.js";
import { Statut, STATUTS, Tete } from "./AdminLayout.jsx";

export default function Orders() {
  const [p, setP] = useSearchParams();
  const status = p.get("status") || "";
  const [q, setQ] = useState("");
  const [l, setL] = useState(null);
  useEffect(() => {
    const t = setTimeout(() => api(`/admin/orders?status=${status}&q=${encodeURIComponent(q)}`, { admin: true }).then(setL), 250);
    return () => clearTimeout(t);
  }, [status, q]);
  function exporter() {
    const lignes = [["Ref", "Date", "Cliente", "Téléphone", "Ville", "Adresse", "Articles", "Total", "Statut"],
      ...l.map((o) => [o.ref, o.created_at, o.customer_name, o.phone, o.city, o.address, o.items.map((i) => `${i.name} x${i.qty}`).join(" | "), o.total, STATUTS[o.status]])];
    const csv = "﻿" + lignes.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "commandes-na.csv"; a.click();
  }
  return (
    <>
      <Tete titre="Commandes"><button className="btn btn--ligne" onClick={exporter} disabled={!l?.length}>Exporter CSV</button></Tete>
      <div className="adm-filtres">
        <div className="onglets">
          <button className={!status ? "actif" : ""} onClick={() => setP({})}>Toutes</button>
          {Object.entries(STATUTS).map(([k, t]) => <button key={k} className={status === k ? "actif" : ""} onClick={() => setP({ status: k })}>{t}</button>)}
        </div>
        <input type="search" placeholder="Réf, nom, téléphone, ville…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="carte-adm" style={{ padding: 0 }}>
        {!l ? <p className="adm__charge">Chargement…</p> : !l.length ? <p className="vide-adm">Aucune commande.</p> :
          <table className="tab tab--liste"><thead><tr><th>Réf</th><th>Date</th><th>Cliente</th><th>Articles</th><th>Total</th><th>Statut</th></tr></thead>
            <tbody>{l.map((o) => (
              <tr key={o.id}>
                <td><Link to={`/admin/commandes/${o.id}`}><b>{o.ref}</b></Link></td>
                <td><small>{dateFr(o.created_at)}</small></td>
                <td>{o.customer_name}<br /><small>{o.phone} · {o.city}</small></td>
                <td><small>{o.items.reduce((t, i) => t + i.qty, 0)} article(s)</small></td>
                <td>{fmt(o.total)}</td>
                <td><Statut s={o.status} /></td>
              </tr>))}</tbody></table>}
      </div>
    </>
  );
}
