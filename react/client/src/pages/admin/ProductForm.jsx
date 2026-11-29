import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, getToken } from "../../api.js";
import { Tete } from "./AdminLayout.jsx";

const VIDE = { name: "", category_id: "", price: "", old_price: "", badge: "", description: "", sizes: "S, M, L", colors: "", images: [], stock: 10, active: true, featured: false };

export default function ProductForm() {
  const { id } = useParams();
  const nouveau = id === "nouveau";
  const [f, setF] = useState(nouveau ? VIDE : null);
  const [cats, setCats] = useState([]);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [upl, setUpl] = useState(false);
  const fichier = useRef();
  const glisse = useRef(null);
  const nav = useNavigate();
  useEffect(() => {
    api("/categories").then((c) => { setCats(c); if (nouveau) setF((x) => ({ ...x, category_id: x.category_id || c[0]?.id || "" })); });
    if (!nouveau) api("/admin/products/" + id, { admin: true }).then((p) => setF({ ...p, sizes: p.sizes.join(", "), colors: p.colors.join(", "), price: p.price ?? "", old_price: p.old_price ?? "", badge: p.badge || "" }));
  }, [id]); // eslint-disable-line
  if (!f) return <p className="adm__charge">Chargement…</p>;
  const ch = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function envoyerImages(files) {
    if (!files.length) return;
    setUpl(true); setErreur("");
    const fd = new FormData(); [...files].forEach((x) => fd.append("images", x));
    try {
      const r = await fetch("/api/admin/upload", { method: "POST", headers: { authorization: "Bearer " + getToken() }, body: fd });
      const d = await r.json(); if (!r.ok) throw new Error(d.error);
      setF((x) => ({ ...x, images: [...x.images, ...d] }));
    } catch (e) { setErreur(e.message); }
    setUpl(false);
  }
  const deplacer = (de, vers) => setF((x) => { const im = [...x.images]; const [m] = im.splice(de, 1); im.splice(vers, 0, m); return { ...x, images: im }; });

  async function enregistrer(e) {
    e.preventDefault(); setEnvoi(true); setErreur("");
    try {
      const body = { ...f, price: f.price === "" ? null : f.price, old_price: f.old_price === "" ? null : f.old_price };
      const p = await api(nouveau ? "/admin/products" : "/admin/products/" + id, { method: nouveau ? "POST" : "PUT", admin: true, body });
      nav(nouveau ? `/admin/produits/${p.id}` : "/admin/produits", { replace: true });
    } catch (err) { setErreur(err.message); }
    setEnvoi(false);
  }
  async function supprimer() {
    if (!confirm(`Supprimer « ${f.name} » ?`)) return;
    await api("/admin/products/" + id, { method: "DELETE", admin: true });
    nav("/admin/produits");
  }

  return (
    <form onSubmit={enregistrer}>
      <Tete titre={nouveau ? "Nouveau produit" : f.name}>
        <Link className="btn btn--ligne" to="/admin/produits">Annuler</Link>
        {!nouveau && <a className="btn btn--ligne" href={`/produit/${f.slug}`} target="_blank" rel="noopener">Voir ↗</a>}
        <button className="btn btn--noir" disabled={envoi}>{envoi ? "…" : "Enregistrer"}</button>
      </Tete>
      {erreur && <p className="erreur">{erreur}</p>}
      <div className="adm-grille2 large">
        <div>
          <div className="carte-adm">
            <label className="champ">Nom du produit<input required value={f.name} onChange={ch("name")} /></label>
            <label className="champ">Description<textarea rows="5" value={f.description} onChange={ch("description")} /></label>
          </div>
          <div className="carte-adm">
            <h2>Photos <small>(la première est la photo principale — glissez pour réordonner)</small></h2>
            <div className="photos"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) envoyerImages(e.dataTransfer.files); }}>
              {f.images.map((src, i) => (
                <div key={src} className="photo" draggable onDragStart={() => (glisse.current = i)} onDrop={(e) => { e.stopPropagation(); if (glisse.current !== null) deplacer(glisse.current, i); glisse.current = null; }}>
                  <img src={src} alt="" />{i === 0 && <span>Principale</span>}
                  <button type="button" onClick={() => setF({ ...f, images: f.images.filter((_, j) => j !== i) })} aria-label="Retirer">×</button>
                </div>
              ))}
              <button type="button" className="photo photo--ajout" onClick={() => fichier.current.click()}>{upl ? "Envoi…" : "+ Ajouter des photos"}<small>ou glissez-les ici</small></button>
              <input ref={fichier} type="file" accept="image/*" multiple hidden onChange={(e) => { envoyerImages(e.target.files); e.target.value = ""; }} />
            </div>
          </div>
          <div className="carte-adm">
            <h2>Variantes</h2>
            <label className="champ">Tailles <small>(séparées par des virgules)</small><input value={f.sizes} onChange={ch("sizes")} placeholder="S, M, L, XL" /></label>
            <label className="champ">Couleurs <small>(séparées par des virgules)</small><input value={f.colors} onChange={ch("colors")} placeholder="Noir, Bordeaux" /></label>
          </div>
        </div>
        <div>
          <div className="carte-adm">
            <h2>Publication</h2>
            <label className="case"><input type="checkbox" checked={f.active} onChange={ch("active")} /> En ligne sur la boutique</label>
            <label className="case"><input type="checkbox" checked={f.featured} onChange={ch("featured")} /> Coup de cœur (accueil)</label>
            <label className="champ">Catégorie<select value={f.category_id || ""} onChange={ch("category_id")}><option value="">—</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            <label className="champ">Badge<select value={f.badge} onChange={ch("badge")}><option value="">Aucun</option>{["Nouveau", "Best-seller", "Promo", "Fait main"].map((b) => <option key={b}>{b}</option>)}</select></label>
          </div>
          <div className="carte-adm">
            <h2>Prix & stock</h2>
            <label className="champ">Prix (DH) <small>vide = « Prix sur WhatsApp »</small><input type="number" min="0" value={f.price} onChange={ch("price")} /></label>
            <label className="champ">Ancien prix barré (DH)<input type="number" min="0" value={f.old_price} onChange={ch("old_price")} /></label>
            <label className="champ">Stock<input type="number" min="0" required value={f.stock} onChange={ch("stock")} /></label>
          </div>
          {!nouveau && <button type="button" className="lien-rouge" onClick={supprimer}>Supprimer ce produit</button>}
        </div>
      </div>
    </form>
  );
}
