import { useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "@/components/admin/PageTitle.jsx";
import Toggle from "@/components/admin/Toggle.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { adminService } from "@/services/adminService.js";
import { catalogService } from "@/services/catalogService.js";
import { formatPrice } from "@/utils/format.js";

export default function Products() {
  const { data: products, loading, reload } = useAsync(() => adminService.products(), []);
  const { data: categories } = useAsync(() => catalogService.getCategories(), []);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  useDocumentTitle("Produits");

  const toggle = async (p, field) => { await adminService.saveProduct(p.id, { ...p, [field]: !p[field] }); reload(); };
  const list = (products || []).filter((p) => (!cat || p.category_slug === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <PageTitle title="Produits"><Link className="btn btn--noir" to="/admin/produits/nouveau">+ Nouveau produit</Link></PageTitle>
      <div className="adm-filtres">
        <div className="onglets">
          <button className={!cat ? "actif" : ""} onClick={() => setCat("")}>Tous</button>
          {(categories || []).map((c) => <button key={c.id} className={cat === c.slug ? "actif" : ""} onClick={() => setCat(c.slug)}>{c.name}</button>)}
        </div>
        <input type="search" placeholder="Rechercher un produit…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="carte-adm" style={{ padding: 0 }}>
        {loading && !products ? <Loader /> : !list.length ? <p className="vide-adm">Aucun produit.</p> : (
          <table className="tab tab--liste">
            <thead><tr><th></th><th>Produit</th><th>Prix</th><th>Stock</th><th>En ligne</th><th>Vedette</th></tr></thead>
            <tbody>{list.map((p) => (
              <tr key={p.id} className={p.active ? "" : "inactif"}>
                <td>{p.images[0] && <img className="vignette-adm" src={p.images[0]} alt="" />}</td>
                <td><Link to={`/admin/produits/${p.id}`}><b>{p.name}</b></Link><br /><small>{p.category_name}{p.badge ? ` · ${p.badge}` : ""}</small></td>
                <td>{p.price == null ? <small>Sur WhatsApp</small> : <>{formatPrice(p.price)}{p.old_price ? <><br /><s><small>{formatPrice(p.old_price)}</small></s></> : null}</>}</td>
                <td><b className={p.stock <= 0 ? "rouge" : p.stock <= 3 ? "orange" : ""}>{p.stock}</b></td>
                <td><Toggle on={p.active} onChange={() => toggle(p, "active")} label="En ligne" /></td>
                <td><button className={"etoile" + (p.featured ? " on" : "")} onClick={() => toggle(p, "featured")} aria-label="Vedette">★</button></td>
              </tr>))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
