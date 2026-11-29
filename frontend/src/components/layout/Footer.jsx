import { Link } from "react-router-dom";
import Logo from "@/components/ui/Logo.jsx";
import { useSettings } from "@/context/SettingsContext.jsx";
import { waLink } from "@/utils/whatsapp.js";

export default function Footer() {
  const s = useSettings();
  return (
    <footer className="pied"><div className="wrap">
      <div className="pied__haut">
        <div>
          <Link to="/"><Logo /></Link>
          <p style={{ marginTop: "1.2rem", maxWidth: 300 }}>Lingerie, nuisettes et tenues de danse orientale. Sexy · Confortable · Abordable.</p>
          <p className="ar" style={{ marginTop: ".8rem", color: "var(--or)" }}>دلّعي راسك 👑</p>
        </div>
        <div><h4>Collections</h4><ul>
          <li><Link to="/boutique?cat=nuit">Nuisettes & Pyjamas</Link></li>
          <li><Link to="/boutique?cat=soiree">Robes de soirée</Link></li>
          <li><Link to="/boutique?cat=raqs">Badla Raqs Sharqi</Link></li>
          <li><Link to="/boutique?cat=saidi">Badla Saïdi</Link></li>
        </ul></div>
        <div><h4>Aide</h4><ul>
          <li><Link to="/suivi">Suivre ma commande</Link></li>
          <li><Link to="/contact#faq">Livraison & paiement</Link></li>
          <li><Link to="/contact#gros">Vente en gros</Link></li>
          <li><Link to="/showroom">Notre showroom</Link></li>
        </ul></div>
        <div><h4>Nous écrire</h4><ul>
          <li><a href={waLink(s.whatsapp, "Salam N&A 👋")} target="_blank" rel="noopener noreferrer">WhatsApp {s.whatsappDisplay}</a></li>
          <li><a href={s.instagram} target="_blank" rel="noopener noreferrer">@n_apyjamas</a></li>
          <li>Livraison partout au Maroc 🇲🇦</li>
        </ul></div>
      </div>
      <div className="pied__bas"><span>© {new Date().getFullYear()} N&A Store — tous droits réservés</span><Link to="/admin">Espace admin</Link></div>
    </div></footer>
  );
}
