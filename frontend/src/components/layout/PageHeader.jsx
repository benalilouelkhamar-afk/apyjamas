/* Bandeau de titre des pages intérieures. `title` accepte <em> pour l'italique. */
export default function PageHeader({ title, arabic, breadcrumb }) {
  return (
    <div className="page-tete">
      {breadcrumb && <p className="fil">{breadcrumb}</p>}
      <h1 dangerouslySetInnerHTML={{ __html: title }} />
      {arabic && <span className="ar">{arabic}</span>}
    </div>
  );
}
