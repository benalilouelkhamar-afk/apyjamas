export default function Toggle({ on, onChange, label }) {
  return <button type="button" className={"interrupteur" + (on ? " on" : "")} onClick={() => onChange(!on)} aria-pressed={on} aria-label={label} />;
}
