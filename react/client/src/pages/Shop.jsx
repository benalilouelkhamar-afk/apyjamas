import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api.js";
import { Grille } from "../components/ProductCard.jsx";
import { PageTete } from "../components/Layout.jsx";

const TITRES = { nuit: ["Nuisettes <em>&amp;</em> pyjamas", "ملابس النوم"], soiree: ["Robes de <em>soirée</em>", "فساتين السهرة"], raqs: ["Badla <em>Raqs Sharqi</em>", "بدلات الرقص الشرقي"], saidi: ["Badla <em>Saïdi</em>", "البدلة الصعيدية"] };

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") || "", sort = params.get("tri") || "", q = params.get("q") || "";
  const [cats, setCats] = useState([]);
  const [produits, setProduits] = useState(null);
  const [saisie, setSaisie] = useState(q);
  useEffect(() => { api("/categories").then(setCats); }, []);
  useEffect(() => {
    setProduits(null);
    const p = new URLSearchParams(); if (cat) p.set("cat", cat); if (sort) p.set("sort", sort); if (q) p.set("q", q);
    api("/products?" + p).then(setProduits);
  }, [cat, sort, q]);
  useEffect(() => { const t = setTimeout(() => maj({ q: saisie }), 350); return () => clearTimeout(t); }, [saisie]); // eslint-disable-line
  function maj(o) { const p = new URLSearchParams(params); Object.entries(o).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k))); setParams(p, { replace: true }); }
  const [t, ar] = TITRES[cat] || ["La <em>boutique</em>", cats.find((c) => c.slug === cat)?.name_ar || "كل المنتجات"];
  const titre = TITRES[cat] ? t : cat ? cats.find((c) => c.slug === cat)?.name || "" : t;

  return (
    <>
      <PageTete titre={titre} ar={ar} fil="Accueil / Boutique" />
      <section className="boutique"><div className="wrap">
        <div className="filtres">
          <div className="filtres__cats">
            <button className={!cat ? "actif" : ""} onClick={() => maj({ cat: "" })}>Tout</button>
            {cats.map((c) => <button key={c.id} className={cat === c.slug ? "actif" : ""} onClick={() => maj({ cat: c.slug })}>{c.name}</button>)}
          </div>
          <div className="filtres__droite">
            <input className="recherche" type="search" placeholder="Rechercher…" value={saisie} onChange={(e) => setSaisie(e.target.value)} />
            <span className="compte">{produits ? `${produits.length} pièce${produits.length > 1 ? "s" : ""}` : ""}</span>
            <select value={sort} onChange={(e) => maj({ tri: e.target.value })} aria-label="Trier">
              <option value="">Mise en avant</option><option value="nouveau">Nouveautés</option><option value="prix-asc">Prix croissant</option><option value="prix-desc">Prix décroissant</option>
            </select>
          </div>
        </div>
        <Grille produits={produits} vide="Aucune pièce ne correspond à votre recherche." />
      </div></section>
    </>
  );
}
