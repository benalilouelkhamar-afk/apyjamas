const CLASSES = { Promo: "badge--promo", "Fait main": "badge--main" };

export default function Badge({ label }) {
  if (!label) return null;
  return <span className={`badge ${CLASSES[label] || ""}`}>{label}</span>;
}
