export default function QuantityInput({ value, onChange, min = 1, max = 20, small = false }) {
  const set = (v) => onChange(Math.max(min, Math.min(max, v)));
  return (
    <div className={"qte" + (small ? " petit" : "")}>
      <button type="button" onClick={() => set(value - 1)} aria-label="Moins">−</button>
      <input value={value} inputMode="numeric" aria-label="Quantité" onChange={(e) => set(parseInt(e.target.value) || min)} />
      <button type="button" onClick={() => set(value + 1)} aria-label="Plus">+</button>
    </div>
  );
}
