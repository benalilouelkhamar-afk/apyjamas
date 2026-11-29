import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "@/components/layout/PageHeader.jsx";
import CartLine from "@/components/cart/CartLine.jsx";
import CouponForm from "@/components/cart/CouponForm.jsx";
import OrderSummary from "@/components/cart/OrderSummary.jsx";
import ErrorMessage from "@/components/ui/ErrorMessage.jsx";
import { useCart } from "@/context/CartContext.jsx";
import { useCartQuote } from "@/hooks/useCartQuote.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";

export default function Cart() {
  const { items, coupon, setCoupon, updateQty, removeItem } = useCart();
  const { quote, error } = useCartQuote(items, coupon);
  const navigate = useNavigate();
  useDocumentTitle("Panier");
  useEffect(() => { if (error && coupon) setCoupon(""); }, [error]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader title="Votre <em>panier</em>" arabic="سلة المشتريات" breadcrumb="Accueil / Panier" />
      <div className="wrap"><div className="panier">
        {!items.length ? (
          <div className="vide" style={{ gridColumn: "1/-1" }}>
            <h2>Votre panier est vide</h2>
            <p style={{ color: "var(--gris)", marginBottom: "2rem" }}>Les plus belles pièces vous attendent.</p>
            <Link to="/boutique" className="btn btn--noir">Voir la boutique</Link>
          </div>
        ) : (
          <>
            <div>
              {items.map((item, i) => <CartLine key={`${item.id}-${item.size}-${item.color}`} item={item} onQty={(q) => updateQty(i, q)} onRemove={() => removeItem(i)} />)}
              <ErrorMessage>{error}</ErrorMessage>
              <CouponForm initial={coupon} onApply={setCoupon} />
            </div>
            <OrderSummary quote={quote}>
              <button className="btn btn--noir btn--plein" disabled={!quote} onClick={() => navigate("/commande")}>Passer la commande</button>
              <Link to="/boutique" className="lien" style={{ display: "inline-block", marginTop: "1rem" }}>Continuer mes achats</Link>
            </OrderSummary>
          </>
        )}
      </div></div>
    </>
  );
}
