import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, fmt } from "../../api.js";
import { Tete } from "./AdminLayout.jsx";

export default function Products() {
  const [l, setL] = useState(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [cats, setCats] = useState([]);
  const charger = () => api("/admin/products", { admin: true }).then(setL);
  useEffect(() => { charger(); api("/categories").then(setCats); }, []);
  const basculer = async (p, champ) => {
    await api("/admin/products/" + p.id, { method: "PUT", admin: true, body: { ...p, [champ]: !p[champ] } });
    charger();
  };
  const liste = (l || []).filter((p) => (!cat || p.category_slug === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <Tete titre="Produits"><Link className="btn btn--noir" to="/admin/produits/nouveau">+ Nouveau produit</Link></Tete>
      <div className="adm-filtres">
        <div className="onglets"><button className={!cat ? "actif" : ""} onClick={() => setCat("")}>Tous</button>{cats.map((c) => <button key={c.id} className={cat === c.slug ? "actif" : ""} onClick={() => setCat(c.slug)}>{c.name}</button>)}</div>
        <input type="search" placeholder="Rechercher un produit…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="carte-adm" style={{ padding: 0 }}>
        {!l ? <p className="adm__charge">Chargement…</p> :
          <table className="tab tab--liste"><thead><tr><th></th><th>Produit</th><th>Prix</th><th>Stock</th><th>En ligne</th><th>Vedette</th></tr></thead>
            <tbody>{liste.map((p) => (
              <tr key={p.id} className={p.active ? "" : "inactif"}>
                <td><img className="vignette-adm" src={p.images[0]} alt="" /></td>
                <td><Link to={`/admin/produits/${p.id}`}><b>{p.name}</b></Link><br /><small>{p.category_name}{p.badge ? ` · ${p.badge}` : ""}</small></td>
                <td>{p.price == null ? <small>Sur WhatsApp</small> : <>{fmt(p.price)}{p.old_price ? <><br /><s><small>{fmt(p.old_price)}</small></s></> : null}</>}</td>
                <td><b className={p.stock <= 0 ? "rouge" : p.stock <= 3 ? "orange" : ""}>{p.stock}</b></td>
                <td><button className={"interrupteur" + (p.active ? " on" : "")} onClick={() => basculer(p, "active")} aria-label="En ligne" /></td>
                <td><button className={"etoile" + (p.featured ? " on" : "")} onClick={() => basculer(p, "featured")} aria-label="Vedette">★</button></td>
              </tr>))}</tbody></table>}
      </div>
    </>
  );
}
