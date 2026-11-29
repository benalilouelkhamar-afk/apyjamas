import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ProductGallery from "@/components/product/ProductGallery.jsx";
import OptionPicker from "@/components/product/OptionPicker.jsx";
import Price from "@/components/product/Price.jsx";
import ProductGrid from "@/components/product/ProductGrid.jsx";
import QuantityInput from "@/components/ui/QuantityInput.jsx";
import Accordion from "@/components/ui/Accordion.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { WA } from "@/components/ui/Icons.jsx";
import NotFound from "./NotFound.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { useCart } from "@/context/CartContext.jsx";
import { useSettings } from "@/context/SettingsContext.jsx";
import { catalogService } from "@/services/catalogService.js";
import { formatPrice } from "@/utils/format.js";
import { waLink } from "@/utils/whatsapp.js";

export default function ProductDetail() {
  const { slug } = useParams();
  const { data: p, error, loading } = useAsync(() => catalogService.getProduct(slug), [slug]);
  const { addItem } = useCart();
  const settings = useSettings();
  /* choix de l'utilisatrice, remis à zéro quand on change de produit */
  const [choice, setChoice] = useState({});
  useDocumentTitle(p?.name);

  if (error?.status === 404) return <NotFound />;
  if (loading || !p) return <Loader />;

  const current = choice.id === p.id ? choice : { id: p.id, size: p.sizes[0] || "", color: p.colors[0] || "", qty: 1 };
  const { size, color, qty } = current;
  const pick = (k) => (v) => setChoice({ ...current, [k]: v });
  const setSize = pick("size"), setColor = pick("color"), setQty = pick("qty");

  const onQuote = p.price == null, soldOut = p.stock <= 0;
  const message = `Salam N&A 👋\nJe voudrais ${onQuote ? "le prix de" : "commander"} :\n• ${p.name}\n  Couleur : ${color} — Taille : ${size}${onQuote ? "" : ` — Qté : ${qty}\n  Prix : ${formatPrice(p.price * qty)}`}\n${window.location.href}`;
  const shipping = settings.shippingFee ? `${settings.shippingFee} DH${settings.freeShippingFrom ? `, offerte dès ${settings.freeShippingFrom} DH` : ""}` : "offerte";

  return (
    <>
      <div className="wrap"><div className="fiche">
        <ProductGallery key={p.id} images={p.images} alt={p.name} />
        <div className="fiche__info">
          <p className="fil"><Link to="/boutique">Boutique</Link> / <Link to={`/boutique?cat=${p.category_slug}`}>{p.category_name}</Link></p>
          <span className="cat">{p.badge || p.category_name}</span>
          <h1>{p.name}</h1>
          <Price product={p} />
          <p className="desc">{p.description}</p>
          <OptionPicker label="Couleur" options={p.colors} value={color} onChange={setColor} showValue />
          <OptionPicker label="Taille" options={p.sizes} value={size} onChange={setSize} />
          {!onQuote && !soldOut && (
            <div className="option"><h4>Quantité</h4><QuantityInput value={qty} onChange={setQty} max={Math.min(20, p.stock)} />
              {p.stock <= 3 && <p className="stock-bas">Plus que {p.stock} en stock</p>}</div>
          )}
          <div className="fiche__actions">
            {!onQuote && (soldOut
              ? <button className="btn btn--noir" disabled>Épuisé</button>
              : <button className="btn btn--noir" onClick={() => addItem(p, { size, color, qty })}>Ajouter au panier</button>)}
            <a className="btn btn--wa" href={waLink(settings.whatsapp, message)} target="_blank" rel="noopener noreferrer">
              <WA /> {onQuote ? "Demander le prix sur WhatsApp" : soldOut ? "Être prévenue du retour" : "Commander sur WhatsApp"}
            </a>
          </div>
          <Accordion items={[
            ["Livraison", `Livraison partout au Maroc (${shipping}). Paiement à la livraison, colis neutre et discret.`],
            ["Tailles", "En cas de doute, envoyez-nous votre taille habituelle et votre poids sur WhatsApp : on vous conseille avant l'envoi."],
            ["Échange", "Pour des raisons d'hygiène, la lingerie et les nuisettes ne sont ni reprises ni échangées. Vérifiez la taille avec nous avant de commander."]
          ]} />
        </div>
      </div></div>
      {p.related.length > 0 && (
        <section style={{ paddingTop: "2rem" }}><div className="wrap">
          <div className="titre"><h2>Vous aimerez <em>aussi</em></h2></div>
          <ProductGrid products={p.related} />
        </div></section>
      )}
    </>
  );
}
