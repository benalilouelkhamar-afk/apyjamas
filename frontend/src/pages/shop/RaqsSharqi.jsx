import { useEffect, useState } from "react";
import { catalogService } from "@/services/catalogService.js";
import { waLink } from "@/utils/whatsapp.js";
import ProductGrid from "@/components/product/ProductGrid.jsx";
import { useSettings } from "@/context/SettingsContext.jsx";

export default function RaqsSharqi() {
  const s = useSettings();
  const [l, setL] = useState(null);
  useEffect(() => { Promise.all([catalogService.getProducts({ cat: "raqs" }), catalogService.getProducts({ cat: "saidi" })]).then(([a, b]) => setL([...a, ...b])); }, []);
  return (
    <>
      <section className="raqs" style={{ padding: "5.5rem 0" }}><div className="wrap">
        <div>
          <span className="surtitre">Collection Raqs Sharqi</span>
          <h2 style={{ fontSize: "clamp(2.8rem,5.4vw,4.8rem)" }}>Brodées à la main, <em>faites pour danser.</em></h2>
          <span className="ar">تحفة فنية لعاشقات التميز والفخامة 👑</span>
          <p>Badlas professionnelles en perles et cristal, modèles à franges dorées, et notre badla saïdi rayée lamée, revenue à la demande générale. Chaque pièce peut être ajustée à vos mesures.</p>
          <ul className="details">
            <li><b>✦</b><span>Pièces « Professional » : prix et délais sur WhatsApp.</span></li>
            <li><b>✦</b><span>Modèles standard expédiés sous 48 h.</span></li>
            <li><b>✦</b><span>Accessoires assortis : colliers plastron, voiles, jarretières.</span></li>
          </ul>
          <a className="btn btn--wa" href={waLink(s.whatsapp, "Salam N&A, je cherche une badla de danse. Pouvez-vous me conseiller ?")} target="_blank" rel="noopener">Être conseillée sur WhatsApp</a>
        </div>
        <div className="raqs__visuel"><img className="vitrine" src="/img/boutique/vitrine-saidi.webp" alt="Vitrine des badlas saïdi" style={{ aspectRatio: 1, maxHeight: 560 }} /></div>
      </div></section>
      <section><div className="wrap">
        <div className="titre"><h2>Toute la <em>collection</em></h2><p>Badlas de scène, modèles à franges et badla saïdi.</p></div>
        <ProductGrid products={l} />
      </div></section>
    </>
  );
}
