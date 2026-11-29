import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <section className="heros" style={{ padding: 0 }}><div className="wrap" style={{ gridTemplateColumns: "1fr", textAlign: "center", minHeight: "60vh" }}>
      <div><span className="surtitre">Erreur 404</span><h1>Cette page <em>a filé.</em></h1><span className="ar" style={{ textAlign: "center" }}>الصفحة غير موجودة</span>
        <div className="actions" style={{ justifyContent: "center" }}><Link to="/" className="btn btn--or">Retour à l'accueil</Link></div></div>
    </div></section>
  );
}
