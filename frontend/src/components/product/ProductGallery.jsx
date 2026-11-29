import { useState } from "react";

export default function ProductGallery({ images, alt }) {
  const [current, setCurrent] = useState(0);
  return (
    <div className="galerie">
      <div className="galerie__mini">
        {images.map((src, i) => <button key={src} className={i === current ? "actif" : ""} onClick={() => setCurrent(i)} aria-label={`Photo ${i + 1}`}><img src={src} alt="" /></button>)}
      </div>
      <div className="galerie__grande"><img src={images[current]} alt={alt} /></div>
    </div>
  );
}
