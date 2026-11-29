import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageTitle from "@/components/admin/PageTitle.jsx";
import ImageUploader from "@/components/admin/ImageUploader.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { adminService } from "@/services/adminService.js";
import { catalogService } from "@/services/catalogService.js";
import { BADGES } from "@/constants/shop.js";

const EMPTY = { name: "", category_id: "", price: "", old_price: "", badge: "", description: "", sizes: "S, M, L", colors: "", images: [], stock: 10, active: true, featured: false };

const toForm = (p) => ({ ...p, sizes: p.sizes.join(", "), colors: p.colors.join(", "), price: p.price ?? "", old_price: p.old_price ?? "", badge: p.badge || "", category_id: p.category_id ?? "" });
const toBody = (f) => ({ ...f, price: f.price === "" ? null : f.price, old_price: f.old_price === "" ? null : f.old_price });

export default function ProductForm() {
  const { id } = useParams();
  const isNew = id === "nouveau";
  const navigate = useNavigate();
  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useDocumentTitle(isNew ? "Nouveau produit" : form?.name || "Produit");

  useEffect(() => {
    catalogService.getCategories().then((c) => {
      setCategories(c);
      if (isNew) setForm((f) => ({ ...f, category_id: f.category_id || c[0]?.id || "" }));
    });
    if (!isNew) adminService.product(id).then((p) => setForm(toForm(p))).catch((e) => setError(e.message));
  }, [id, isNew]);

  if (!form) return error ? <p className="erreur">{error}</p> : <Loader />;
  const field = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function save(e) {
    e.preventDefault(); setSaving(true); setError("");
    try {
      const p = await adminService.saveProduct(isNew ? null : id, toBody(form));
      navigate(isNew ? `/admin/produits/${p.id}` : "/admin/produits", { replace: true });
    } catch (err) { setError(err.message); }
    setSaving(false);
  }
  async function remove() {
    if (!window.confirm(`Supprimer « ${form.name} » ?`)) return;
    await adminService.deleteProduct(id);
    navigate("/admin/produits");
  }

  return (
    <form onSubmit={save}>
      <PageTitle title={isNew ? "Nouveau produit" : form.name}>
        <Link className="btn btn--ligne" to="/admin/produits">Annuler</Link>
        {!isNew && <a className="btn btn--ligne" href={`/produit/${form.slug}`} target="_blank" rel="noopener noreferrer">Voir ↗</a>}
        <button className="btn btn--noir" disabled={saving}>{saving ? "…" : "Enregistrer"}</button>
      </PageTitle>
      {error && <p className="erreur">{error}</p>}
      <div className="adm-grille2 large">
        <div>
          <div className="carte-adm">
            <label className="champ">Nom du produit<input required value={form.name} onChange={field("name")} /></label>
            <label className="champ">Description<textarea rows="5" value={form.description} onChange={field("description")} /></label>
          </div>
          <div className="carte-adm">
            <h2>Photos <small>(la première est la photo principale, glissez pour réordonner)</small></h2>
            <ImageUploader images={form.images} onChange={(images) => setForm((f) => ({ ...f, images }))} onError={setError} />
          </div>
          <div className="carte-adm">
            <h2>Variantes</h2>
            <label className="champ">Tailles <small>(séparées par des virgules)</small><input value={form.sizes} onChange={field("sizes")} placeholder="S, M, L, XL" /></label>
            <label className="champ">Couleurs <small>(séparées par des virgules)</small><input value={form.colors} onChange={field("colors")} placeholder="Noir, Bordeaux" /></label>
          </div>
        </div>
        <div>
          <div className="carte-adm">
            <h2>Publication</h2>
            <label className="case"><input type="checkbox" checked={form.active} onChange={field("active")} /> En ligne sur la boutique</label>
            <label className="case"><input type="checkbox" checked={form.featured} onChange={field("featured")} /> Coup de cœur (accueil)</label>
            <label className="champ">Catégorie<select value={form.category_id} onChange={field("category_id")}><option value="">—</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="champ">Badge<select value={form.badge} onChange={field("badge")}><option value="">Aucun</option>{BADGES.map((b) => <option key={b}>{b}</option>)}</select></label>
          </div>
          <div className="carte-adm">
            <h2>Prix & stock</h2>
            <label className="champ">Prix (DH) <small>vide = « Prix sur WhatsApp »</small><input type="number" min="0" value={form.price} onChange={field("price")} /></label>
            <label className="champ">Ancien prix barré (DH)<input type="number" min="0" value={form.old_price} onChange={field("old_price")} /></label>
            <label className="champ">Stock<input type="number" min="0" required value={form.stock} onChange={field("stock")} /></label>
          </div>
          {!isNew && <button type="button" className="lien-rouge" onClick={remove}>Supprimer ce produit</button>}
        </div>
      </div>
    </form>
  );
}
