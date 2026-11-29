import { db } from "../db/knex.js";

const DEFAULTS = { shopName: "N&A", whatsapp: "212660700499", whatsappDisplay: "+212 660-700499", instagram: "https://www.instagram.com/n_apyjamas/", announcement: "", shippingFee: 0, freeShippingFrom: 0 };

export async function getSettings(trx = db) {
  const rows = await trx("settings").select();
  return { ...DEFAULTS, ...Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.value)])) };
}

export async function updateSettings(values) {
  await db.transaction(async (trx) => {
    for (const [key, v] of Object.entries(values)) {
      await trx("settings").insert({ key, value: JSON.stringify(v) }).onConflict("key").merge();
    }
  });
  return getSettings();
}
