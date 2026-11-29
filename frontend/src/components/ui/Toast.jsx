export default function Toast({ message }) {
  return <div className={"toast" + (message ? " vu" : "")} role="status" aria-live="polite">{message}</div>;
}
