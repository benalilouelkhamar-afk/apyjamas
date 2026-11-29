import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageHeader from "@/components/layout/PageHeader.jsx";
import ProductGrid from "@/components/product/ProductGrid.jsx";
import ErrorMessage from "@/components/ui/ErrorMessage.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { useDebounce } from "@/hooks/useDebounce.js";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.js";
import { catalogService } from "@/services/catalogService.js";
import { CATEGORY_TITLES } from "@/constants/shop.js";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const cat = params.get("cat") || "", sort = params.get("tri") || "", q = params.get("q") || "";
  const [search, setSearch] = useState(q);
  const debounced = useDebounce(search);
  const categories = useAsync(() => catalogService.getCategories(), []);
  const products = useAsync(() => catalogService.getProducts({ cat, sort, q }), [cat, sort, q]);

  const update = (changes) => {
    const p = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    setParams(p, { replace: true });
  };
  useEffect(() => { if (debounced !== q) update({ q: debounced }); }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = categories.data?.find((c) => c.slug === cat);
  const [title, arabic] = CATEGORY_TITLES[cat] || [current?.name || "La <em>boutique</em>", current?.name_ar || "كل المنتجات"];
  useDocumentTitle(current?.name || "Boutique");
  const list = products.loading ? null : products.data;

  return (
    <>
      <PageHeader title={title} arabic={arabic} breadcrumb="Accueil / Boutique" />
      <section className="boutique"><div className="wrap">
        <div className="filtres">
          <div className="filtres__cats">
            <button className={!cat ? "actif" : ""} onClick={() => update({ cat: "" })}>Tout</button>
            {categories.data?.map((c) => <button key={c.id} className={cat === c.slug ? "actif" : ""} onClick={() => update({ cat: c.slug })}>{c.name}</button>)}
          </div>
          <div className="filtres__droite">
            <input className="recherche" type="search" placeholder="Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Rechercher" />
            <span className="compte">{list ? `${list.length} pièce${list.length > 1 ? "s" : ""}` : ""}</span>
            <select value={sort} onChange={(e) => update({ tri: e.target.value })} aria-label="Trier">
              <option value="">Mise en avant</option><option value="nouveau">Nouveautés</option><option value="prix-asc">Prix croissant</option><option value="prix-desc">Prix décroissant</option>
            </select>
          </div>
        </div>
        <ErrorMessage>{products.error?.message}</ErrorMessage>
        <ProductGrid products={list} emptyText="Aucune pièce ne correspond à votre recherche." />
      </div></section>
    </>
  );
}
