import { useState } from "react";
import PageTitle from "@/components/admin/PageTitle.jsx";
import Toggle from "@/components/admin/Toggle.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { adminService } from "@/services/adminService.js";
import { formatPrice } from "@/utils/format.js";

const EMPTY = { code: "", type: "pct", value: 10, min_total: 0 };

export default function Coupons() {
  const { data: coupons, loading, reload } = useAsync(() => adminService.coupons(), []);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  useDocumentTitle("Codes promo");
  const field = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function create(e) {
    e.preventDefault(); setError("");
    try { await adminService.createCoupon(form); setForm(EMPTY); reload(); }
    catch (err) { setError(err.message); }
  }
  const toggle = async (c) => { await adminService.toggleCoupon(c.id, !c.active); reload(); };
  const remove = async (c) => { if (window.confirm(`Supprimer le code ${c.code} ?`)) { await adminService.deleteCoupon(c.id); reload(); } };

  return (
    <>
      <PageTitle title="Codes promo" />
      <div className="adm-grille2 large">
        <div className="carte-adm" style={{ padding: 0 }}>
          {loading && !coupons ? <Loader /> : !coupons?.length ? <p className="vide-adm">Aucun code promo.</p> : (
            <table className="tab tab--liste">
              <thead><tr><th>Code</th><th>Remise</th><th>Minimum</th><th>Utilisations</th><th>Actif</th><th></th></tr></thead>
              <tbody>{coupons.map((c) => (
                <tr key={c.id}>
                  <td><b>{c.code}</b></td>
                  <td>{c.type === "pct" ? `${c.value} %` : formatPrice(c.value)}</td>
                  <td>{c.min_total ? formatPrice(c.min_total) : "—"}</td>
                  <td>{c.uses}</td>
                  <td><Toggle on={!!c.active} onChange={() => toggle(c)} label="Actif" /></td>
                  <td><button className="lien-rouge" onClick={() => remove(c)}>Supprimer</button></td>
                </tr>))}</tbody>
            </table>
          )}
        </div>
        <form className="carte-adm" onSubmit={create}>
          <h2>Nouveau code</h2>
          <label className="champ">Code<input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="RAMADAN15" /></label>
          <label className="champ">Type<select value={form.type} onChange={field("type")}><option value="pct">Pourcentage</option><option value="fixe">Montant fixe (DH)</option></select></label>
          <label className="champ">Valeur<input type="number" min="1" required value={form.value} onChange={field("value")} /></label>
          <label className="champ">Achat minimum (DH)<input type="number" min="0" value={form.min_total} onChange={field("min_total")} /></label>
          {error && <p className="erreur">{error}</p>}
          <button className="btn btn--noir">Créer le code</button>
        </form>
      </div>
    </>
  );
}
