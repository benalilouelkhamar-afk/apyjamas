/* Choix d'une couleur ou d'une taille */
export default function OptionPicker({ label, options, value, onChange, showValue = false }) {
  if (!options.length) return null;
  return (
    <div className="option">
      <h4>{label}{showValue && ` — ${value}`}</h4>
      <div className="choix" role="radiogroup" aria-label={label}>
        {options.map((o) => <button key={o} type="button" role="radio" aria-checked={o === value} className={o === value ? "actif" : ""} onClick={() => onChange(o)}>{o}</button>)}
      </div>
    </div>
  );
}
