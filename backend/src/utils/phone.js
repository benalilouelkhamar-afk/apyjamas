/* Numéros marocains : 06/07/05 + 8 chiffres, ou +212 */
export const normalizePhone = (p) => String(p || "").replace(/[^\d+]/g, "").replace(/^\+?212/, "0");
export const isMoroccanPhone = (p) => /^0[5-7]\d{8}$/.test(normalizePhone(p));
