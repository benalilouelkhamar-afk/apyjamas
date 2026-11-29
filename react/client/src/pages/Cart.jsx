import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, fmt } from "../api.js";
import { useCart, useSettings } from "../store.jsx";
import { PageTete } from "../components/Layout.jsx";

export function useQuote(items, coupon) {
  const [q, setQ] = useState(null);
  const [erreur, setErreur] = useState("");
  useEffect(() => {
    if (!items.length) { setQ(null); return; }
    api("/cart/quote", { method: "POST", body: { items: items.map(({ id, qty, size, color }) => ({ id, qty, size, color })), coupon } })
      .then((d) => { setQ(d); setErreur(""); }).catch((e) => setErreur(e.message));
  }, [JSON.stringify(items), coupon]); // eslint-disable-line
  return [q, erreur];
}

export function Recap({ q, children }) {
  const s = useSettings();
  if (!q) return null;
  const manque = s.freeShippingFrom && q.shipping > 0 ? s.freeShippingFrom - (q.subtotal - q.discount) : 0;
  return (
    <aside className="recap">
      <h2>Récapitulatif</h2>
      <div className="l"><span>Sous-total</span><span>{fmt(q.subtotal)}</span></div>
      {q.discount > 0 && <div className="l"><span>Code {q.coupon}</span><span>− {fmt(q.discount)}</span></div>}
      <div className="l"><span>Livraison</span><span>{q.shipping ? fmt(q.shipping) : "Offerte"}</span></div>
      {manque > 0 && <p className="astuce">Plus que <b>{fmt(manque)}</b> pour la livraison offerte.</p>}
      <div className="l total"><span>Total à payer à la livraison</span><span>{fmt(q.total)}</span></div>
      {children}
    </aside>
  );
}

export default function Cart() {
  const { items, setQty, remove } = useCart();
  const [code, setCode] = useState(sessionStorage.getItem("na_coupon") || "");
  const [coupon, setCoupon] = useState(code);
  const [q, erreur] = useQuote(items, coupon);
  const nav = useNavigate();
  useEffect(() => { if (erreur && coupon) { setCoupon(""); sessionStorage.removeItem("na_coupon"); } }, [erreur]); // eslint-disable-line

  return (
    <>
      <PageTete titre="Votre <em>panier</em>" ar="سلة المشتريات" fil="Accueil / Panier" />
      <div className="wrap"><div className="panier">
        {!items.length ? (
          <div className="vide" style={{ gridColumn: "1/-1" }}><h2>Votre panier est vide</h2><p style={{ color: "var(--gris)", marginBottom: "2rem" }}>Les plus belles pièces vous attendent.</p><Link to="/boutique" className="btn btn--noir">Voir la boutique</Link></div>
        ) : (<>
          <div>
            {items.map((l, i) => (
              <div className="ligne-panier" key={i}>
                <Link to={`/produit/${l.slug}`}><img src={l.image} alt="" /></Link>
                <div><h3><Link to={`/produit/${l.slug}`}>{l.name}</Link></h3><small>{[l.color, l.size].filter(Boolean).join(" · ")} · {fmt(l.price)}</small>
                  <div className="ligne-actions"><div className="qte petit"><button onClick={() => setQty(i, l.qty - 1)}>−</button><input value={l.qty} readOnly /><button onClick={() => setQty(i, l.qty + 1)}>+</button></div>
                    <button className="suppr" onClick={() => remove(i)}>Retirer</button></div></div>
                <div className="px">{fmt(l.price * l.qty)}</div>
              </div>
            ))}
            {erreur && <p className="erreur">{erreur}</p>}
            <form className="coupon" onSubmit={(e) => { e.preventDefault(); setCoupon(code.trim()); sessionStorage.setItem("na_coupon", code.trim()); }}>
              <input placeholder="Code promo" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
              <button className="btn btn--ligne">Appliquer</button>
            </form>
          </div>
          <Recap q={q}>
            <button className="btn btn--noir" style={{ justifyContent: "center", width: "100%", marginTop: "1.2rem" }} disabled={!q} onClick={() => nav("/commande")}>Passer la commande</button>
            <Link to="/boutique" className="lien" style={{ display: "inline-block", marginTop: "1rem" }}>Continuer mes achats</Link>
          </Recap>
        </>)}
      </div></div>
    </>
  );
}
