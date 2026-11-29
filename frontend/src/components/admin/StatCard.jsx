export default function StatCard({ label, value, hint, alert = false }) {
  return <div className={"kpi" + (alert ? " kpi--alerte" : "")}><span>{label}</span><b>{value}</b>{hint && <small>{hint}</small>}</div>;
}
