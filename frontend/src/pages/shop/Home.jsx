import { Link } from "react-router-dom";
import Hero from "@/components/home/Hero.jsx";
import CategoryShowcase from "@/components/home/CategoryShowcase.jsx";
import TrustBar from "@/components/home/TrustBar.jsx";
import RaqsBanner from "@/components/home/RaqsBanner.jsx";
import InstagramMosaic from "@/components/home/InstagramMosaic.jsx";
import ProductGrid from "@/components/product/ProductGrid.jsx";
import { useAsync } from "@/hooks/useAsync.js";
import { catalogService } from "@/services/catalogService.js";

const MOSAIC = "badla-perles-ivoire,robe-voile-noire,babydoll-plumes,badla-ciel-or,robe-leopard-franges,badla-rouge-cristal";

export default function Home() {
  const categories = useAsync(() => catalogService.getCategories(), []);
  const featured = useAsync(() => catalogService.getProducts({ featured: 1 }), []);
  const evening = useAsync(() => catalogService.getProducts({ cat: "soiree" }), []);
  const mosaic = useAsync(() => catalogService.getProducts({ slugs: MOSAIC }), []);

  return (
    <>
      <Hero />
      <CategoryShowcase categories={categories.data || []} />
      <TrustBar />
      <section><div className="wrap">
        <div className="titre"><h2>Les <em>coups de cœur</em></h2><Link className="lien" to="/boutique">Toute la boutique</Link></div>
        <ProductGrid products={featured.data?.slice(0, 4)} />
      </div></section>
      <RaqsBanner />
      <section><div className="wrap">
        <div className="titre"><h2>Pour vos <em>soirées</em></h2><Link className="lien" to="/boutique?cat=soiree">Toutes les robes</Link></div>
        <ProductGrid products={evening.data?.filter((p) => !p.featured).slice(0, 4)} />
      </div></section>
      <div className="citation"><div className="wrap">
        <blockquote>« Nos vidéos sont réelles, nos pièces aussi : ce que vous voyez en story, c'est ce que vous recevez. »</blockquote>
        <span className="ar">راه فيديوهاتنا REAL ماشي AI 😏❤️‍🔥</span>
        <small>— L'équipe N&A</small>
      </div></div>
      <InstagramMosaic products={mosaic.data || []} />
    </>
  );
}
