export default function Accordion({ items, openFirst = true }) {
  return (
    <div className="accordeon">
      {items.map(([title, text], i) => <details key={title} open={openFirst && i === 0}><summary>{title}</summary><p>{text}</p></details>)}
    </div>
  );
}
