import { WA } from "@/components/ui/Icons.jsx";
import { useSettings } from "@/context/SettingsContext.jsx";
import { waLink } from "@/utils/whatsapp.js";

export default function WhatsAppFloat() {
  const { whatsapp } = useSettings();
  return <a className="wa-flottant" href={waLink(whatsapp, "Salam N&A, je voudrais une information 🙂")} target="_blank" rel="noopener noreferrer" aria-label="Nous écrire sur WhatsApp"><WA /></a>;
}
