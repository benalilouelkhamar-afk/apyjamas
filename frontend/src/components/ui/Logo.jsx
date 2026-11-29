import { Couronne } from "./Icons.jsx";

export default function Logo({ subtitle = "Lingerie & Belly Dance" }) {
  return <span className="logo"><Couronne /><b>N&amp;A</b><small>{subtitle}</small></span>;
}
