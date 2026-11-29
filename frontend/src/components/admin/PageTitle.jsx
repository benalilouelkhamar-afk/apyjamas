export default function PageTitle({ title, children }) {
  return <div className="adm__tete"><h1>{title}</h1><div className="adm__actions">{children}</div></div>;
}
