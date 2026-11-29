export default function Loader({ label = "Chargement…" }) {
  return <p className="chargement" aria-busy="true">{label}</p>;
}
