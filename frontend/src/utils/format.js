export const formatPrice = (n) => (n == null ? "" : `${Number(n).toLocaleString("fr-FR")} DH`);

/* dates SQL (UTC, "2026-11-29 01:48:00") → affichage local */
export const formatDate = (s) => {
  if (!s) return "";
  const d = new Date(String(s).includes("T") ? s : String(s).replace(" ", "T") + "Z");
  return d.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
};

export const variantLabel = (item) => [item.color, item.size].filter(Boolean).join(" · ");
