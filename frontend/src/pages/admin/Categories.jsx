import { useState } from "react";
import PageTitle from "@/components/admin/PageTitle.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { adminService } from "@/services/adminService.js";
import { catalogService } from "@/services/catalogService.js";

const EMPTY = { name: "", name_ar: "", description: "", image: "" };

export default function Categories() {
  const { data: categories, loading, reload } = useAsync(() => catalogService.getCategories(), []);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  useDocumentTitle("Catégories");
  const field = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault(); setError("");
    try { await adminService.saveCategory(form.id, form); setForm(null); reload(); }
    catch (err) { setError(err.message); }
  }
  async function remove() {
    if (!window.confirm("Supprimer cette catégorie ? Les produits resteront sans catégorie.")) return;
    await adminService.deleteCategory(form.id); setForm(null); reload();
  }

  return (
    <>
      <PageTitle title="Catégories"><button className="btn btn--noir" onClick={() => { setError(""); setForm(EMPTY); }}>+ Nouvelle catégorie</button></PageTitle>
      <div className="adm-grille2 large">
        <div className="carte-adm" style={{ padding: 0 }}>
          {loading && !categories ? <Loader /> : (
            <table className="tab tab--liste">
              <thead><tr><th></th><th>Nom</th><th>Produits</th><th></th></tr></thead>
              <tbody>{(categories || []).map((c) => (
                <tr key={c.id}>
                  <td>{c.image && <img className="vignette-adm" src={c.image} alt="" />}</td>
                  <td><b>{c.name}</b> <span className="ar">{c.name_ar}</span><br /><small>/{c.slug}</small></td>
                  <td>{c.count}</td>
                  <td><button className="lien" onClick={() => { setError(""); setForm(c); }}>Modifier</button></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
        {form && (
          <form className="carte-adm" onSubmit={save}>
            <h2>{form.id ? "Modifier" : "Nouvelle catégorie"}</h2>
            <label className="champ">Nom<input required value={form.name} onChange={field("name")} /></label>
            <label className="champ">Nom en arabe<input dir="rtl" value={form.name_ar || ""} onChange={field("name_ar")} /></label>
            <label className="champ">Description<input value={form.description || ""} onChange={field("description")} /></label>
            <label className="champ">Image (chemin)<input value={form.image || ""} onChange={field("image")} placeholder="/img/produits/... ou /uploads/..." /></label>
            {error && <p className="erreur">{error}</p>}
            <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
              <button className="btn btn--noir">Enregistrer</button>
              <button type="button" className="btn btn--ligne" onClick={() => setForm(null)}>Fermer</button>
              {form.id && <button type="button" className="lien-rouge" onClick={remove}>Supprimer</button>}
            </div>
          </form>
        )}
      </div>
    </>
  );
}
