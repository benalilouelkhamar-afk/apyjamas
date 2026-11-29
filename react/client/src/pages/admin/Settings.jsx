import { useEffect, useState } from "react";
import { api } from "../../api.js";
import { Tete } from "./AdminLayout.jsx";

export default function Settings() {
  const [s, setS] = useState(null);
  const [ok, setOk] = useState("");
  const [mdp, setMdp] = useState({ current: "", next: "" });
  const [msgMdp, setMsgMdp] = useState("");
  useEffect(() => { api("/admin/settings", { admin: true }).then(setS); }, []);
  if (!s) return <p className="adm__charge">Chargement…</p>;
  const ch = (k) => (e) => setS({ ...s, [k]: e.target.value });
  return (
    <>
      <Tete titre="Réglages" />
      <div className="adm-grille2 large">
        <form className="carte-adm" onSubmit={async (e) => { e.preventDefault(); setS(await api("/admin/settings", { method: "PUT", admin: true, body: s })); setOk("Réglages enregistrés ✔"); setTimeout(() => setOk(""), 2500); }}>
          <h2>Boutique</h2>
          <label className="champ">Numéro WhatsApp <small>(format international, ex. 212660700499)</small><input value={s.whatsapp} onChange={ch("whatsapp")} /></label>
          <label className="champ">Numéro affiché<input value={s.whatsappDisplay} onChange={ch("whatsappDisplay")} /></label>
          <label className="champ">Lien Instagram<input value={s.instagram} onChange={ch("instagram")} /></label>
          <label className="champ">Message du bandeau<input value={s.announcement} onChange={ch("announcement")} /></label>
          <h2 style={{ marginTop: "1.4rem" }}>Livraison</h2>
          <label className="champ">Frais de livraison (DH)<input type="number" min="0" value={s.shippingFee} onChange={ch("shippingFee")} /></label>
          <label className="champ">Livraison offerte dès (DH) <small>0 = jamais</small><input type="number" min="0" value={s.freeShippingFrom} onChange={ch("freeShippingFrom")} /></label>
          <button className="btn btn--noir">Enregistrer</button> <span className="ok">{ok}</span>
        </form>
        <form className="carte-adm" onSubmit={async (e) => { e.preventDefault(); setMsgMdp(""); try { await api("/admin/password", { method: "PUT", admin: true, body: mdp }); setMdp({ current: "", next: "" }); setMsgMdp("Mot de passe changé ✔"); } catch (err) { setMsgMdp(err.message); } }}>
          <h2>Mot de passe admin</h2>
          <label className="champ">Mot de passe actuel<input type="password" required value={mdp.current} onChange={(e) => setMdp({ ...mdp, current: e.target.value })} /></label>
          <label className="champ">Nouveau mot de passe<input type="password" required minLength="6" value={mdp.next} onChange={(e) => setMdp({ ...mdp, next: e.target.value })} /></label>
          <button className="btn btn--noir">Changer</button> <span className="ok">{msgMdp}</span>
        </form>
      </div>
    </>
  );
}
