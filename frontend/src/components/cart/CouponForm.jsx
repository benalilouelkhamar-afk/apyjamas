import { useState } from "react";

export default function CouponForm({ initial = "", onApply }) {
  const [code, setCode] = useState(initial);
  return (
    <form className="coupon" onSubmit={(e) => { e.preventDefault(); onApply(code.trim()); }}>
      <input placeholder="Code promo" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} aria-label="Code promo" />
      <button className="btn btn--ligne">Appliquer</button>
    </form>
  );
}
