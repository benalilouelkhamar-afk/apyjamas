import { useRef, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { useCart } from "../store.jsx";
import { PageTete } from "../components/Layout.jsx";
import { Recap, useQuote } from "./Cart.jsx";

const VILLES = ["Casablanca", "Rabat", "Marrakech", "Fès", "Tanger", "Agadir", "Meknès", "Oujda", "Kénitra", "Tétouan", "Salé", "Témara", "El Jadida", "Nador", "Béni Mellal", "Mohammedia", "Safi", "Khouribga", "Laâyoune", "Dakhla"];

export default function Checkout() {
  const { items, clear } = useCart();
  const coupon = sessionStorage.getItem("na_coupon") || "";
  const [q, erreurQ] = useQuote(items, coupon);
  const [f, setF] = useState(() => JSON.parse(localStorage.getItem("na_client") || "{}"));
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const nav = useNavigate();
  const fini = useRef(false);
  if (!items.length && !fini.current) return <Navigate to="/panier" replace />;
  const ch = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function valider(e) {
    e.preventDefault();
    setEnvoi(true); setErreur("");
    try {
      const o = await api("/orders", { method: "POST", body: { ...f, coupon, items: items.map(({ id, qty, size, color }) => ({ id, qty, size, color })) } });
      localStorage.setItem("na_client", JSON.stringify({ name: f.name, phone: f.phone, city: f.city, address: f.address }));
      sessionStorage.removeItem("na_coupon");
      fini.current = true;
      nav(`/merci/${o.ref}`, { state: o, replace: true });
      clear();
    } catch (err) { setErreur(err.message); setEnvoi(false); }
  }

  return (
    <>
      <PageTete titre="Finaliser la <em>commande</em>" ar="إتمام الطلب" fil="Panier / Commande" />
      <div className="wrap"><div className="panier">
        <form className="form" onSubmit={valider} id="checkout">
          <h2 className="sous-titre">Vos informations de livraison</h2>
          <p style={{ color: "var(--gris)", marginTop: "-.4rem" }}>Paiement en espèces à la livraison. On vous appelle pour confirmer avant l'envoi.</p>
          <label>Nom complet<input required value={f.name || ""} onChange={ch("name")} autoComplete="name" /></label>
          <label>Téléphone<input required type="tel" placeholder="06 12 34 56 78" value={f.phone || ""} onChange={ch("phone")} autoComplete="tel" /></label>
          <label>Ville<input required list="villes" value={f.city || ""} onChange={ch("city")} /><datalist id="villes">{VILLES.map((v) => <option key={v} value={v} />)}</datalist></label>
          <label>Adresse complète<textarea required rows="2" value={f.address || ""} onChange={ch("address")} placeholder="Quartier, rue, n°, repère…" /></label>
          <label>Note (facultatif)<textarea rows="2" value={f.note || ""} onChange={ch("note")} placeholder="Taille habituelle, horaire de livraison…" /></label>
          {(erreur || erreurQ) && <p className="erreur">{erreur || erreurQ}</p>}
          <button className="btn btn--noir" style={{ justifyContent: "center" }} disabled={envoi || !q}>{envoi ? "Envoi…" : "Confirmer la commande"}</button>
          <Link to="/panier" className="lien" style={{ justifySelf: "start" }}>← Modifier le panier</Link>
        </form>
        <Recap q={q}>
          <div className="recap-items">{q?.items.map((l, i) => <div key={i}><img src={l.image} alt="" /><span>{l.name}<small>{[l.color, l.size].filter(Boolean).join(" · ")} × {l.qty}</small></span></div>)}</div>
        </Recap>
      </div></div>
    </>
  );
}
