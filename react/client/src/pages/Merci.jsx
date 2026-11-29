import { Link, useLocation, useParams } from "react-router-dom";
import { fmt, waLink } from "../api.js";
import { useSettings } from "../store.jsx";
import { WA } from "../components/Icons.jsx";

export default function Merci() {
  const { ref } = useParams();
  const o = useLocation().state;
  const s = useSettings();
  const msg = o ? `Salam N&A 👋 Je viens de passer la commande ${o.ref} (${fmt(o.total)}).\n${o.items.map((l) => `• ${l.name} (${[l.color, l.size].filter(Boolean).join(", ")}) x${l.qty}`).join("\n")}\nNom : ${o.customer_name} — ${o.city}` : `Salam N&A, ma commande ${ref}`;
  return (
    <section className="merci"><div className="wrap">
      <span className="surtitre">Commande reçue</span>
      <h1>Merci{o ? `, ${o.customer_name.split(" ")[0]}` : ""} !</h1>
      <p className="ar" style={{ textAlign: "center" }}>شكراً على ثقتك 💕</p>
      <p>Votre commande <b>{ref}</b> est bien enregistrée{o ? ` — total ${fmt(o.total)} à payer à la livraison` : ""}. On vous appelle très vite pour confirmer.</p>
      <div className="actions">
        <a className="btn btn--wa" href={waLink(s.whatsapp, msg)} target="_blank" rel="noopener"><WA /> Confirmer aussi sur WhatsApp</a>
        <Link className="btn btn--ligne" to={`/suivi?ref=${ref}`}>Suivre ma commande</Link>
      </div>
      <p className="petit">Gardez votre référence <b>{ref}</b> pour suivre la livraison.</p>
    </div></section>
  );
}
