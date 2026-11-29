import { Link, useLocation, useParams } from "react-router-dom";
import { WA } from "@/components/ui/Icons.jsx";
import { useSettings } from "@/context/SettingsContext.jsx";
import { formatPrice, variantLabel } from "@/utils/format.js";
import { waLink } from "@/utils/whatsapp.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";

export default function OrderSuccess() {
  const { ref } = useParams();
  const order = useLocation().state;
  const { whatsapp } = useSettings();
  useDocumentTitle("Merci");
  const message = order
    ? `Salam N&A 👋 Je viens de passer la commande ${order.ref} (${formatPrice(order.total)}).\n${order.items.map((l) => `• ${l.name} (${variantLabel(l)}) x${l.qty}`).join("\n")}\nNom : ${order.customer_name} — ${order.city}`
    : `Salam N&A, ma commande ${ref}`;

  return (
    <section className="merci"><div className="wrap">
      <span className="surtitre">Commande reçue</span>
      <h1>Merci{order ? `, ${order.customer_name.split(" ")[0]}` : ""} !</h1>
      <p className="ar" style={{ textAlign: "center" }}>شكراً على ثقتك 💕</p>
      <p>Votre commande <b>{ref}</b> est bien enregistrée{order ? ` — total ${formatPrice(order.total)} à payer à la livraison` : ""}. On vous appelle très vite pour confirmer.</p>
      <div className="actions">
        <a className="btn btn--wa" href={waLink(whatsapp, message)} target="_blank" rel="noopener noreferrer"><WA /> Confirmer aussi sur WhatsApp</a>
        <Link className="btn btn--ligne" to={`/suivi?ref=${ref}`}>Suivre ma commande</Link>
      </div>
      <p className="petit">Gardez votre référence <b>{ref}</b> pour suivre la livraison.</p>
    </div></section>
  );
}
