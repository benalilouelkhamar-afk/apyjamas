import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { PageTete } from "../components/Layout.jsx";
import { useSettings } from "../store.jsx";
import { waLink } from "../api.js";

const FAQ = [
  ["Comment commander ?", "Ajoutez vos pièces au panier, remplissez vos informations et validez : c'est tout. On vous appelle pour confirmer. Vous pouvez aussi commander directement sur WhatsApp."],
  ["Quels sont les délais de livraison ?", "24 à 72 h selon votre ville. Les badlas « Professional » faites main ont un délai annoncé avant la commande."],
  ["Comment je paie ?", "En espèces, à la livraison. Vous ne payez rien avant d'avoir reçu votre colis."],
  ["Le colis est-il discret ?", "Oui, toujours. Emballage neutre, aucune mention du contenu à l'extérieur."],
  ["Puis-je échanger ?", "Pour des raisons d'hygiène, il n'y a pas d'échange sur la lingerie et les nuisettes. C'est pour ça qu'on vérifie la taille avec vous avant l'envoi."],
  ["Comment suivre ma commande ?", "Avec la référence reçue après la commande (NA-XXXXXX) et votre numéro, sur la page « Suivre ma commande »."]
];

export default function Contact() {
  const s = useSettings();
  const { hash } = useLocation();
  const [f, setF] = useState({});
  useEffect(() => { if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 100); }, [hash]);
  return (
    <>
      <PageTete titre="On vous <em>répond</em>" ar="تواصلي معنا" fil="Accueil / Contact" />
      <section><div className="wrap contact">
        <div className="contact__carte">
          <h2>N&A Store</h2>
          <dl>
            <div><dt>WhatsApp</dt><dd><a href={waLink(s.whatsapp, "Salam N&A 👋")} target="_blank" rel="noopener">{s.whatsappDisplay}</a></dd></div>
            <div><dt>Instagram</dt><dd><a href={s.instagram} target="_blank" rel="noopener">@n_apyjamas</a></dd></div>
            <div><dt>Livraison</dt><dd>Partout au Maroc, paiement à la livraison</dd></div>
            <div><dt>Showroom</dt><dd>Localisation envoyée sur WhatsApp</dd></div>
          </dl>
        </div>
        <form className="form" onSubmit={(e) => { e.preventDefault(); window.open(waLink(s.whatsapp, `Salam N&A, je suis ${f.nom} (${f.ville}).\n${f.message}`), "_blank"); }}>
          <h2 className="sous-titre">Écrivez-nous</h2>
          <label>Prénom<input required onChange={(e) => setF({ ...f, nom: e.target.value })} /></label>
          <label>Ville<input required onChange={(e) => setF({ ...f, ville: e.target.value })} /></label>
          <label>Message<textarea rows="5" required placeholder="Taille, modèle, question…" onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
          <button className="btn btn--wa" style={{ justifyContent: "center" }}>Envoyer sur WhatsApp</button>
        </form>
      </div></section>
      <section id="faq" style={{ background: "var(--creme)" }}><div className="wrap faq">
        <div className="titre"><h2>Questions <em>fréquentes</em></h2></div>
        <div className="accordeon">{FAQ.map(([q, r], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{r}</p></details>)}</div>
      </div></section>
      <div className="gros" id="gros"><div className="wrap">
        <h2>Vente en gros</h2><span className="ar">لطلب الجملة</span>
        <p>Boutiques et revendeuses : tarifs dégressifs sur les nuisettes, la lingerie et les badlas. Contactez-nous avec la liste des modèles qui vous intéressent.</p>
        <a className="btn btn--or" href={waLink(s.whatsapp, "Salam N&A, je voudrais les tarifs de gros (الجملة).")} target="_blank" rel="noopener">Demander les tarifs de gros</a>
      </div></div>
    </>
  );
}
