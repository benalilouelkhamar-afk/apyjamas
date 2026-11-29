import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, dateFr, fmt, waLink } from "../../api.js";
import { Statut, STATUTS, Tete } from "./AdminLayout.jsx";

export default function OrderDetail() {
  const { id } = useParams();
  const [o, setO] = useState(null);
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");
  const nav = useNavigate();
  useEffect(() => { api("/admin/orders/" + id, { admin: true }).then((d) => { setO(d); setNote(d.admin_note || ""); }); }, [id]);
  if (!o) return <p className="adm__charge">Chargement…</p>;
  async function maj(body) {
    const d = await api("/admin/orders/" + id, { method: "PATCH", admin: true, body });
    setO(d); setMsg("Enregistré ✔"); setTimeout(() => setMsg(""), 2000);
  }
  const tel = o.phone.replace(/^0/, "212").replace(/^\+/, "");
  const textes = {
    confirmee: `Salam ${o.customer_name} 👋 Votre commande N&A ${o.ref} (${fmt(o.total)}) est confirmée. Livraison sous 24 à 72 h. Merci 💕`,
    expediee: `Salam ${o.customer_name}, votre commande N&A ${o.ref} vient d'être expédiée 🚚 Préparez ${fmt(o.total)} pour le livreur. Merci !`,
    nouvelle: `Salam ${o.customer_name} 👋 Ici N&A. Nous avons bien reçu votre commande ${o.ref} (${fmt(o.total)}). Pouvez-vous nous confirmer l'adresse : ${o.address}, ${o.city} ?`
  };
  return (
    <>
      <Tete titre={`Commande ${o.ref}`}>
        <Link className="btn btn--ligne" to="/admin/commandes">← Retour</Link>
        <button className="btn btn--ligne" onClick={() => window.print()}>Imprimer</button>
      </Tete>
      <div className="adm-grille2 large">
        <div className="carte-adm">
          <h2>Articles <Statut s={o.status} /></h2>
          {o.items.map((l, i) => (
            <div key={i} className="mini-prod"><img src={l.image} alt="" /><span>{l.name}<br /><small>{[l.color, l.size].filter(Boolean).join(" · ")} — {fmt(l.price)} × {l.qty}</small></span><b>{fmt(l.total)}</b></div>
          ))}
          <div className="totaux">
            <div><span>Sous-total</span><span>{fmt(o.subtotal)}</span></div>
            {o.discount > 0 && <div><span>Remise ({o.coupon})</span><span>− {fmt(o.discount)}</span></div>}
            <div><span>Livraison</span><span>{o.shipping ? fmt(o.shipping) : "Offerte"}</span></div>
            <div className="t"><span>Total à encaisser</span><span>{fmt(o.total)}</span></div>
          </div>
        </div>
        <div>
          <div className="carte-adm">
            <h2>Cliente</h2>
            <p><b>{o.customer_name}</b><br /><a href={`tel:${o.phone}`}>{o.phone}</a><br />{o.address}<br />{o.city}</p>
            {o.note && <p className="note-client">« {o.note} »</p>}
            <p><small>Passée le {dateFr(o.created_at)}</small></p>
            <a className="btn btn--wa" style={{ width: "100%", justifyContent: "center" }} target="_blank" rel="noopener" href={waLink(tel, textes[o.status] || `Salam ${o.customer_name}, ici N&A au sujet de votre commande ${o.ref}.`)}>Écrire sur WhatsApp</a>
          </div>
          <div className="carte-adm">
            <h2>Statut</h2>
            <div className="statuts">{Object.entries(STATUTS).map(([k, t]) => <button key={k} className={o.status === k ? "actif" : ""} onClick={() => maj({ status: k })}>{t}</button>)}</div>
            <p><small>Annuler une commande remet les articles en stock.</small></p>
            <label className="champ">Note interne<textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <button className="btn btn--noir" onClick={() => maj({ admin_note: note })}>Enregistrer la note</button> <span className="ok">{msg}</span>
            <hr />
            <button className="lien-rouge" onClick={async () => { if (confirm("Supprimer définitivement cette commande ?")) { await api("/admin/orders/" + id, { method: "DELETE", admin: true }); nav("/admin/commandes"); } }}>Supprimer la commande</button>
          </div>
        </div>
      </div>
    </>
  );
}
