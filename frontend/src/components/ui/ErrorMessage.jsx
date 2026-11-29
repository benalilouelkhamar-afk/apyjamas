export default function ErrorMessage({ children }) {
  if (!children) return null;
  return <p className="erreur" role="alert">{children}</p>;
}
