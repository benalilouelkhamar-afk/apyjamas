import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import PageTitle from "@/components/admin/PageTitle.jsx";
import StatusBadge from "@/components/admin/StatusBadge.jsx";
import Loader from "@/components/ui/Loader.jsx";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { adminService } from "@/services/adminService.js";
import { ORDER_STATUS } from "@/constants/orderStatus.js";
import { formatDate, formatPrice, variantLabel } from "@/utils/format.js";
import { toInternational, waLink } from "@/utils/whatsapp.js";

const messages = (o) => ({
  nouvelle: `Salam ${o.customer_name} 👋 Ici N&A. Nous avons bien reçu votre commande ${o.ref} (${formatPrice(o.total)}). Pouvez-vous nous confirmer l'adresse : ${o.address}, ${o.city} ?`,
  confirmee: `Salam ${o.customer_name} 👋 Votre commande N&A ${o.ref} (${formatPrice(o.total)}) est confirmée. Livraison sous 24 à 72 h. Merci 💕`,
  expediee: `Salam ${o.customer_name}, votre commande N&A ${o.ref} vient d'être expédiée 🚚 Préparez ${formatPrice(o.total)} pour le livreur. Merci !`
});

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState("");
  const navigate = useNavigate();
  useDocumentTitle(order ? `Commande ${order.ref}` : "Commande");
  useEffect(() => { adminService.order(id).then((o) => { setOrder(o); setNote(o.admin_note || ""); }); }, [id]);
  if (!order) return <Loader />;

  async function update(data) {
    setOrder(await adminService.updateOrder(id, data));
    setSaved("Enregistré ✔"); setTimeout(() => setSaved(""), 2000);
  }
  async function remove() {
    if (!window.confirm("Supprimer définitivement cette commande ?")) return;
    await adminService.deleteOrder(id);
    navigate("/admin/commandes");
  }
  const text = messages(order)[order.status] || `Salam ${order.customer_name}, ici N&A au sujet de votre commande ${order.ref}.`;

  return (
    <>
      <PageTitle title={`Commande ${order.ref}`}>
        <Link className="btn btn--ligne" to="/admin/commandes">← Retour</Link>
        <button className="btn btn--ligne" onClick={() => window.print()}>Imprimer</button>
      </PageTitle>
      <div className="adm-grille2 large">
        <div className="carte-adm">
          <h2>Articles <StatusBadge status={order.status} /></h2>
          {order.items.map((l) => (
            <div key={l.id} className="mini-prod"><img src={l.image} alt="" /><span>{l.name}<br /><small>{variantLabel(l)} — {formatPrice(l.price)} × {l.qty}</small></span><b>{formatPrice(l.total)}</b></div>
          ))}
          <div className="totaux">
            <div><span>Sous-total</span><span>{formatPrice(order.subtotal)}</span></div>
            {order.discount > 0 && <div><span>Remise ({order.coupon})</span><span>− {formatPrice(order.discount)}</span></div>}
            <div><span>Livraison</span><span>{order.shipping ? formatPrice(order.shipping) : "Offerte"}</span></div>
            <div className="t"><span>Total à encaisser</span><span>{formatPrice(order.total)}</span></div>
          </div>
        </div>
        <div>
          <div className="carte-adm">
            <h2>Cliente</h2>
            <p><b>{order.customer_name}</b><br /><a href={`tel:${order.phone}`}>{order.phone}</a><br />{order.address}<br />{order.city}</p>
            {order.note && <p className="note-client">« {order.note} »</p>}
            <p><small>Passée le {formatDate(order.created_at)}</small></p>
            <a className="btn btn--wa btn--plein" target="_blank" rel="noopener noreferrer" href={waLink(toInternational(order.phone), text)}>Écrire sur WhatsApp</a>
          </div>
          <div className="carte-adm">
            <h2>Statut</h2>
            <div className="statuts">{Object.entries(ORDER_STATUS).map(([k, t]) => <button key={k} className={order.status === k ? "actif" : ""} onClick={() => update({ status: k })}>{t}</button>)}</div>
            <p><small>Annuler une commande remet les articles en stock.</small></p>
            <label className="champ">Note interne<textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <button className="btn btn--noir" onClick={() => update({ admin_note: note })}>Enregistrer la note</button> <span className="ok">{saved}</span>
            <hr />
            <button className="lien-rouge" onClick={remove}>Supprimer la commande</button>
          </div>
        </div>
      </div>
    </>
  );
}
