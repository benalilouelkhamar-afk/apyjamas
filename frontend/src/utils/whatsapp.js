export const waLink = (number, text = "") => `https://wa.me/${String(number).replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/* 06xxxxxxxx → 2126xxxxxxxx */
export const toInternational = (phone) => String(phone).replace(/[^\d]/g, "").replace(/^0/, "212");
