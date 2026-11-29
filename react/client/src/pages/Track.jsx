import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, dateFr, fmt } from "../api.js";
import { PageTete } from "../components/Layout.jsx";

const ETAPES = [["nouvelle", "Reçue"], ["confirmee", "Confirmée"], ["expediee", "Expédiée"], ["livree", "Livrée"]];

export default function Track() {
  const [p] = useSearchParams();
  const [ref, setRef] = useState(p.get("ref") || "");
  const [tel, setTel] = useState(JSON.parse(localStorage.getItem("na_client") || "{}").phone || "");
  const [o, setO] = useState(null);
  const [erreur, setErreur] = useState("");
  async function chercher(e) {
    e.preventDefault(); setErreur(""); setO(null);
    try { setO(await api(`/orders/track?ref=${encodeURIComponent(ref)}&phone=${encodeURIComponent(tel)}`)); } catch (err) { setErreur(err.message); }
  }
  const idx = o ? ETAPES.findIndex(([k]) => k === o.status) : -1;
  return (
    <>
      <PageTete titre="Suivre ma <em>commande</em>" ar="تتبع طلبك" fil="Accueil / Suivi" />
      <section><div className="wrap suivi">
        <form className="form" onSubmit={chercher}>
          <label>Référence<input required placeholder="NA-XXXXXX" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} /></label>
          <label>Téléphone utilisé<input required type="tel" value={tel} onChange={(e) => setTel(e.target.value)} /></label>
          <button className="btn btn--noir" style={{ justifyContent: "center" }}>Rechercher</button>
          {erreur && <p className="erreur">{erreur}</p>}
        </form>
        {o && <div className="suivi__res">
          <h2>Commande {o.ref}</h2><p style={{ color: "var(--gris)" }}>Passée le {dateFr(o.created_at)} · {o.city}</p>
          {o.status === "annulee" ? <p className="erreur">Cette commande a été annulée.</p> :
            <ol className="etapes">{ETAPES.map(([k, t], i) => <li key={k} className={i <= idx ? "fait" : ""}><span />{t}</li>)}</ol>}
          {o.items.map((l, i) => <div className="ligne-panier" key={i}><img src={l.image} alt="" /><div><h3>{l.name}</h3><small>{[l.color, l.size].filter(Boolean).join(" · ")} × {l.qty}</small></div><div className="px">{fmt(l.total)}</div></div>)}
          <p className="l total" style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem" }}><span>Total</span><b>{fmt(o.total)}</b></p>
        </div>}
      </div></section>
    </>
  );
}
