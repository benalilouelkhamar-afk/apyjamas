import { Link } from "react-router-dom";

export default function RaqsBanner() {
  return (
    <section className="raqs"><div className="wrap">
      <div className="raqs__visuel">
        <img className="vitrine" src="/img/boutique/vitrine-raqs.webp" alt="Vitrine des badlas au showroom N&A" />
        <img className="vignette" src="/img/produits/badla-ciel-or.webp" alt="Badla bleu ciel et or" />
      </div>
      <div>
        <span className="surtitre">Professional & handmade</span>
        <h2>Des badlas qui <em>brillent</em> avant même la musique.</h2>
        <span className="ar">بدلة رقص شرقي مصنوعة يدوياً بتفاصيل اللؤلؤ والكريستال</span>
        <p>Chaque badla de la collection passe par la main d'une brodeuse : perles, cristaux, pièces dorées cousues une à une. Pour la scène, un mariage, ou juste pour vous.</p>
        <ul className="details">
          <li><b>01</b><span>Soutien-gorge structuré, ajusté à votre taille avant l'envoi.</span></li>
          <li><b>02</b><span>Ceinture rebrodée, franges et chaînettes qui suivent chaque mouvement.</span></li>
          <li><b>03</b><span>Jupe en voile fluide, fentes hautes, coloris au choix.</span></li>
        </ul>
        <Link to="/raqs-sharqi" className="btn btn--or">Voir la collection</Link>
      </div>
    </div></section>
  );
}
