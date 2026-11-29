import { useSettings } from "@/context/SettingsContext.jsx";

export default function TrustBar() {
  const s = useSettings();
  const items = [
    [<><path d="M2 8h17v14H2zM19 13h6l4 5v4h-10z" /><circle cx="8" cy="24" r="2.5" /><circle cx="24" cy="24" r="2.5" /></>, "Livraison partout au Maroc", s.freeShippingFrom ? `Offerte dès ${s.freeShippingFrom} DH.` : "De Tanger à Laâyoune."],
    [<><rect x="3" y="8" width="26" height="17" rx="1" /><circle cx="16" cy="16.5" r="3.5" /></>, "Paiement à la livraison", "Vous payez quand vous recevez."],
    [<><rect x="4" y="9" width="24" height="17" /><path d="m4 9 12 9 12-9" /></>, "Colis discret", "Emballage neutre, sans mention."],
    [<path d="M16 4l3.5 7.5L28 13l-6 6 1.5 8.5L16 23.5 8.5 27.5 10 19l-6-6 8.5-1.5z" />, "Conseil taille", "On vous répond sur WhatsApp."]
  ];
  return (
    <div className="confiance"><div className="wrap">
      {items.map(([icon, title, text]) => (
        <div key={title}><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4">{icon}</svg><div><h4>{title}</h4><p>{text}</p></div></div>
      ))}
    </div></div>
  );
}
