import PageHeader from "@/components/layout/PageHeader.jsx";
import { useSettings } from "@/context/SettingsContext.jsx";
import { waLink } from "@/utils/whatsapp.js";

export default function Showroom() {
  const s = useSettings();
  return (
    <>
      <PageHeader title="Notre <em>histoire</em>" arabic="من نحن" breadcrumb="Accueil / Le showroom" />
      <section><div className="wrap histoire">
        <img src="/img/boutique/vitrine-saidi.webp" alt="Les vitrines éclairées du showroom N&A" />
        <div>
          <span className="surtitre">N&A · Lingerie & Belly Dance 🇲🇦🇪🇬</span>
          <h2>Entre le Maroc et l'Égypte, <em>un goût pour ce qui brille.</em></h2>
          <p>N&A est née sur Instagram, d'une idée simple : que chaque femme puisse se sentir belle chez elle, sans dépenser une fortune. Nuisettes, lingerie, robes du soir : on choisit des pièces sexy mais confortables, et on garde des prix abordables.</p>
          <p>Puis il y a eu la danse. Nos badlas viennent de la tradition égyptienne du raqs sharqi : perles, cristaux, pièces dorées brodées à la main. Aujourd'hui elles ont leurs propres vitrines au showroom, éclairées comme des bijoux.</p>
          <p>Plus de 54 000 clientes nous suivent, et beaucoup nous envoient leurs photos : vous les retrouvez dans nos stories « Client reviews ».</p>
        </div>
      </div></section>
      <section style={{ background: "var(--creme)" }}><div className="wrap">
        <div className="titre"><h2>Ce qui nous <em>tient à cœur</em></h2></div>
        <div className="valeurs">
          <article><b>01</b><h3>Sexy</h3><p>Des coupes qui mettent en valeur toutes les silhouettes, du S au XXL.</p></article>
          <article><b>02</b><h3>Confortable</h3><p>Matières douces, dentelles qui ne grattent pas, tailles vérifiées avec vous.</p></article>
          <article><b>03</b><h3>Abordable</h3><p>Des nuisettes dès 199 DH, la livraison souvent offerte, et des promos régulières.</p></article>
        </div>
      </div></section>
      <section><div className="wrap histoire">
        <div>
          <span className="surtitre">Le showroom</span>
          <h2>Venez <em>essayer.</em></h2>
          <p>Nos vitrines en bois éclairées accueillent les badlas, les nuisettes de mariée et les nouveautés de la semaine. Demandez l'adresse et les horaires sur WhatsApp : on vous envoie la localisation.</p>
          <p style={{ marginTop: "2rem" }}><a className="btn btn--noir" href={waLink(s.whatsapp, "Salam N&A, pouvez-vous m'envoyer la localisation du showroom ?")} target="_blank" rel="noopener">Recevoir la localisation</a></p>
        </div>
        <img src="/img/boutique/vitrine-raqs.webp" alt="Vitrine des badlas de danse" style={{ aspectRatio: "3/4" }} />
      </div></section>
    </>
  );
}
