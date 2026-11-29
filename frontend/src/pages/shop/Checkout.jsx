import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import PageHeader from "@/components/layout/PageHeader.jsx";
import OrderSummary from "@/components/cart/OrderSummary.jsx";
import ErrorMessage from "@/components/ui/ErrorMessage.jsx";
import { useCart } from "@/context/CartContext.jsx";
import { useCartQuote } from "@/hooks/useCartQuote.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { orderService } from "@/services/orderService.js";
import { CITIES } from "@/constants/shop.js";
import { variantLabel } from "@/utils/format.js";

const SAVED = "na_customer";

export default function Checkout() {
  const { items, coupon, clearCart } = useCart();
  const { quote, error: quoteError } = useCartQuote(items, coupon);
  const [form, setForm] = useState(() => JSON.parse(localStorage.getItem(SAVED) || "{}"));
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  useDocumentTitle("Commande");

  if (!items.length && !done) return <Navigate to="/panier" replace />;
  const field = (k) => ({ value: form[k] || "", onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  async function submit(e) {
    e.preventDefault();
    setSending(true); setError("");
    try {
      const order = await orderService.create(form, items, coupon);
      localStorage.setItem(SAVED, JSON.stringify({ name: form.name, phone: form.phone, city: form.city, address: form.address }));
      setDone(true);
      navigate(`/merci/${order.ref}`, { state: order, replace: true });
      clearCart();
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
  }

  return (
    <>
      <PageHeader title="Finaliser la <em>commande</em>" arabic="إتمام الطلب" breadcrumb="Panier / Commande" />
      <div className="wrap"><div className="panier">
        <form className="form" onSubmit={submit} id="checkout">
          <h2 className="sous-titre">Vos informations de livraison</h2>
          <p style={{ color: "var(--gris)", marginTop: "-.4rem" }}>Paiement en espèces à la livraison. On vous appelle pour confirmer avant l'envoi.</p>
          <label>Nom complet<input required autoComplete="name" {...field("name")} /></label>
          <label>Téléphone<input required type="tel" autoComplete="tel" placeholder="06 12 34 56 78" {...field("phone")} /></label>
          <label>Ville<input required list="villes" {...field("city")} /><datalist id="villes">{CITIES.map((c) => <option key={c} value={c} />)}</datalist></label>
          <label>Adresse complète<textarea required rows="2" placeholder="Quartier, rue, n°, repère…" {...field("address")} /></label>
          <label>Note (facultatif)<textarea rows="2" placeholder="Taille habituelle, horaire de livraison…" {...field("note")} /></label>
          <ErrorMessage>{error || quoteError}</ErrorMessage>
          <button className="btn btn--noir btn--plein" disabled={sending || !quote}>{sending ? "Envoi…" : "Confirmer la commande"}</button>
          <Link to="/panier" className="lien" style={{ justifySelf: "start" }}>← Modifier le panier</Link>
        </form>
        <OrderSummary quote={quote}>
          <div className="recap-items">
            {quote?.items.map((l, i) => <div key={i}><img src={l.image} alt="" /><span>{l.name}<small>{variantLabel(l)} × {l.qty}</small></span></div>)}
          </div>
        </OrderSummary>
      </div></div>
    </>
  );
}
