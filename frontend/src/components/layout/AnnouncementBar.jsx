import { useSettings } from "@/context/SettingsContext.jsx";

export default function AnnouncementBar() {
  const s = useSettings();
  const messages = [s.announcement || "Livraison partout au Maroc", "Paiement à la livraison", "Emballage discret", "Commandes en gros sur WhatsApp", "Badlas brodées à la main"];
  if (s.freeShippingFrom) messages.splice(1, 0, `Livraison offerte dès ${s.freeShippingFrom} DH`);
  return <div className="bandeau"><div className="bandeau__piste">{[...messages, ...messages].map((t, i) => <span key={i}>{t}</span>)}</div></div>;
}
