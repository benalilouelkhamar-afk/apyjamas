import { useEffect, useState } from "react";
import { api, fmt } from "../../api.js";
import { Tete } from "./AdminLayout.jsx";

export default function Coupons() {
  const [l, setL] = useState([]);
  const [f, setF] = useState({ code: "", type: "pct", value: 10, min_total: 0 });
  const [erreur, setErreur] = useState("");
  const charger = () => api("/admin/coupons", { admin: true }).then(setL);
  useEffect(() => { charger(); }, []);
  async function creer(e) {
    e.preventDefault(); setErreur("");
    try { await api("/admin/coupons", { method: "POST", admin: true, body: f }); setF({ code: "", type: "pct", value: 10, min_total: 0 }); charger(); }
    catch (err) { setErreur(err.message); }
  }
  return (
    <>
      <Tete titre="Codes promo" />
      <div className="adm-grille2 large">
        <div className="carte-adm" style={{ padding: 0 }}>
          <table className="tab tab--liste"><thead><tr><th>Code</th><th>Remise</th><th>Minimum</th><th>Utilisations</th><th>Actif</th><th></th></tr></thead>
            <tbody>{l.map((c) => (
              <tr key={c.id}><td><b>{c.code}</b></td><td>{c.type === "pct" ? `${c.value} %` : fmt(c.value)}</td><td>{c.min_total ? fmt(c.min_total) : "—"}</td><td>{c.uses}</td>
                <td><button className={"interrupteur" + (c.active ? " on" : "")} onClick={async () => { await api("/admin/coupons/" + c.id, { method: "PATCH", admin: true, body: { active: !c.active } }); charger(); }} /></td>
                <td><button className="lien-rouge" onClick={async () => { await api("/admin/coupons/" + c.id, { method: "DELETE", admin: true }); charger(); }}>Supprimer</button></td></tr>))}</tbody></table>
        </div>
        <form className="carte-adm" onSubmit={creer}>
          <h2>Nouveau code</h2>
          <label className="champ">Code<input required value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} placeholder="RAMADAN15" /></label>
          <label className="champ">Type<select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option value="pct">Pourcentage</option><option value="fixe">Montant fixe (DH)</option></select></label>
          <label className="champ">Valeur<input type="number" min="1" required value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></label>
          <label className="champ">Achat minimum (DH)<input type="number" min="0" value={f.min_total} onChange={(e) => setF({ ...f, min_total: e.target.value })} /></label>
          {erreur && <p className="erreur">{erreur}</p>}
          <button className="btn btn--noir">Créer le code</button>
        </form>
      </div>
    </>
  );
}
