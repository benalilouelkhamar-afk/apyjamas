import { formatPrice } from "@/utils/format.js";

export default function SalesChart({ series }) {
  const max = Math.max(1, ...series.map((d) => d.revenue));
  return (
    <div className="barres">
      {series.map((d) => (
        <div key={d.date} className="barre" title={`${d.date} : ${formatPrice(d.revenue)} (${d.orders} commande(s))`}>
          <i style={{ height: `${(d.revenue / max) * 100}%` }} /><small>{d.date.slice(8)}</small>
        </div>
      ))}
    </div>
  );
}
