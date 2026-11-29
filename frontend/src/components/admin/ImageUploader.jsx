import { useRef, useState } from "react";
import { adminService } from "@/services/adminService.js";

/* Photos d'un produit : upload, suppression, réordonnancement par glisser-déposer */
export default function ImageUploader({ images, onChange, onError }) {
  const input = useRef();
  const dragged = useRef(null);
  const [uploading, setUploading] = useState(false);

  async function upload(files) {
    if (!files?.length) return;
    setUploading(true);
    try { onChange([...images, ...(await adminService.uploadImages(files))]); }
    catch (e) { onError?.(e.message); }
    setUploading(false);
  }
  const move = (from, to) => { const next = [...images]; const [m] = next.splice(from, 1); next.splice(to, 0, m); onChange(next); };

  return (
    <div className="photos" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) upload(e.dataTransfer.files); }}>
      {images.map((src, i) => (
        <div key={src} className="photo" draggable onDragStart={() => (dragged.current = i)}
          onDrop={(e) => { e.stopPropagation(); if (dragged.current !== null) move(dragged.current, i); dragged.current = null; }}>
          <img src={src} alt="" />{i === 0 && <span>Principale</span>}
          <button type="button" onClick={() => onChange(images.filter((_, j) => j !== i))} aria-label="Retirer la photo">×</button>
        </div>
      ))}
      <button type="button" className="photo photo--ajout" onClick={() => input.current.click()}>
        {uploading ? "Envoi…" : "+ Ajouter des photos"}<small>ou glissez-les ici</small>
      </button>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
    </div>
  );
}
