import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { Tete } from "./AdminLayout.jsx";

export default function Categories() {
  const [l, setL] = useState([]);
  const [f, setF] = useState(null);
  const [erreur, setErreur] = useState("");
  const charger = () => api("/categories").then(setL);
  useEffect(() => { charger(); }, []);
  async function enr(e) {
    e.preventDefault(); setErreur("");
    try { await api(f.id ? "/admin/categories/" + f.id : "/admin/categories", { method: f.id ? "PUT" : "POST", admin: true, body: f }); setF(null); charger(); }
    catch (err) { setErreur(err.message); }
  }
  return (
    <>
      <Tete titre="Catégories"><button className="btn btn--noir" onClick={() => setF({ name: "", name_ar: "", description: "", image: "" })}>+ Nouvelle catégorie</button></Tete>
      <div className="adm-grille2 large">
        <div className="carte-adm" style={{ padding: 0 }}>
          <table className="tab tab--liste"><thead><tr><th></th><th>Nom</th><th>Produits</th><th></th></tr></thead>
            <tbody>{l.map((c) => (
              <tr key={c.id}><td>{c.image && <img className="vignette-adm" src={c.image} alt="" />}</td><td><b>{c.name}</b> <span className="ar">{c.name_ar}</span><br /><small>/{c.slug}</small></td><td>{c.count}</td>
                <td><button className="lien" onClick={() => setF(c)}>Modifier</button></td></tr>))}</tbody></table>
        </div>
        {f && <form className="carte-adm" onSubmit={enr}>
          <h2>{f.id ? "Modifier" : "Nouvelle catégorie"}</h2>
          <label className="champ">Nom<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="champ">Nom en arabe<input dir="rtl" value={f.name_ar} onChange={(e) => setF({ ...f, name_ar: e.target.value })} /></label>
          <label className="champ">Description<input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
          <label className="champ">Image (chemin)<input value={f.image} onChange={(e) => setF({ ...f, image: e.target.value })} placeholder="/img/produits/... ou /uploads/..." /></label>
          {erreur && <p className="erreur">{erreur}</p>}
          <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
            <button className="btn btn--noir">Enregistrer</button>
            <button type="button" className="btn btn--ligne" onClick={() => setF(null)}>Fermer</button>
            {f.id && <button type="button" className="lien-rouge" onClick={async () => { if (confirm("Supprimer cette catégorie ? Les produits resteront sans catégorie.")) { await api("/admin/categories/" + f.id, { method: "DELETE", admin: true }); setF(null); charger(); } }}>Supprimer</button>}
          </div>
        </form>}
      </div>
    </>
  );
}
