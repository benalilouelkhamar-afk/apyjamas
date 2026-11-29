import { useEffect, useState } from "react";
import PageTitle from "@/components/admin/PageTitle.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { useSettings } from "@/context/SettingsContext.jsx";
import { adminService } from "@/services/adminService.js";
import { authService } from "@/services/authService.js";

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [message, setMessage] = useState("");
  const [pwd, setPwd] = useState({ current: "", next: "" });
  const [pwdMessage, setPwdMessage] = useState("");
  const { reload: reloadShopSettings } = useSettings();
  useDocumentTitle("Réglages");

  useEffect(() => { adminService.settings().then(setSettings).catch((e) => setMessage(e.message)); }, []);
  if (!settings) return message ? <p className="erreur">{message}</p> : <Loader />;
  const field = (k) => (e) => setSettings({ ...settings, [k]: e.target.value });

  async function save(e) {
    e.preventDefault(); setMessage("");
    try {
      setSettings(await adminService.saveSettings(settings));
      reloadShopSettings?.();
      setMessage("Réglages enregistrés ✔");
      setTimeout(() => setMessage(""), 2500);
    } catch (err) { setMessage(err.message); }
  }
  async function changePassword(e) {
    e.preventDefault(); setPwdMessage("");
    try { await authService.changePassword(pwd.current, pwd.next); setPwd({ current: "", next: "" }); setPwdMessage("Mot de passe changé ✔"); }
    catch (err) { setPwdMessage(err.message); }
  }

  return (
    <>
      <PageTitle title="Réglages" />
      <div className="adm-grille2 large">
        <form className="carte-adm" onSubmit={save}>
          <h2>Boutique</h2>
          <label className="champ">Numéro WhatsApp <small>(format international, ex. 212660700499)</small><input value={settings.whatsapp} onChange={field("whatsapp")} /></label>
          <label className="champ">Numéro affiché<input value={settings.whatsappDisplay} onChange={field("whatsappDisplay")} /></label>
          <label className="champ">Lien Instagram<input value={settings.instagram} onChange={field("instagram")} /></label>
          <label className="champ">Message du bandeau<input value={settings.announcement} onChange={field("announcement")} /></label>
          <h2 style={{ marginTop: "1.4rem" }}>Livraison</h2>
          <label className="champ">Frais de livraison (DH)<input type="number" min="0" value={settings.shippingFee} onChange={field("shippingFee")} /></label>
          <label className="champ">Livraison offerte dès (DH) <small>0 = jamais</small><input type="number" min="0" value={settings.freeShippingFrom} onChange={field("freeShippingFrom")} /></label>
          <button className="btn btn--noir">Enregistrer</button> <span className="ok">{message}</span>
        </form>
        <form className="carte-adm" onSubmit={changePassword}>
          <h2>Mot de passe admin</h2>
          <label className="champ">Mot de passe actuel<input type="password" required value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} /></label>
          <label className="champ">Nouveau mot de passe<input type="password" required minLength="6" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} /></label>
          <button className="btn btn--noir">Changer</button> <span className="ok">{pwdMessage}</span>
        </form>
      </div>
    </>
  );
}
