import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "@/components/layout/PageHeader.jsx";
import CartLine from "@/components/cart/CartLine.jsx";
import ErrorMessage from "@/components/ui/ErrorMessage.jsx";
import { orderService } from "@/services/orderService.js";
import { ORDER_STATUS, TRACKING_STEPS } from "@/constants/orderStatus.js";
import { formatDate, formatPrice } from "@/utils/format.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";

export default function TrackOrder() {
  const [params] = useSearchParams();
  const [ref, setRef] = useState(params.get("ref") || "");
  const [phone, setPhone] = useState(() => JSON.parse(localStorage.getItem("na_customer") || "{}").phone || "");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  useDocumentTitle("Suivi de commande");

  async function search(e) {
    e.preventDefault(); setError(""); setOrder(null);
    try { setOrder(await orderService.track(ref, phone)); } catch (err) { setError(err.message); }
  }
  const step = order ? TRACKING_STEPS.indexOf(order.status) : -1;

  return (
    <>
      <PageHeader title="Suivre ma <em>commande</em>" arabic="تتبع طلبك" breadcrumb="Accueil / Suivi" />
      <section><div className="wrap suivi">
        <form className="form" onSubmit={search}>
          <label>Référence<input required placeholder="NA-XXXXXX" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} /></label>
          <label>Téléphone utilisé<input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          <button className="btn btn--noir btn--plein">Rechercher</button>
          <ErrorMessage>{error}</ErrorMessage>
        </form>
        {order && (
          <div className="suivi__res">
            <h2>Commande {order.ref}</h2>
            <p style={{ color: "var(--gris)" }}>Passée le {formatDate(order.created_at)} · {order.city}</p>
            {order.status === "annulee"
              ? <ErrorMessage>Cette commande a été annulée.</ErrorMessage>
              : <ol className="etapes">{TRACKING_STEPS.map((s, i) => <li key={s} className={i <= step ? "fait" : ""}><span />{ORDER_STATUS[s]}</li>)}</ol>}
            {order.items.map((l) => <CartLine key={l.id} item={l} />)}
            <p className="suivi__total"><span>Total</span><b>{formatPrice(order.total)}</b></p>
          </div>
        )}
      </div></section>
    </>
  );
}
