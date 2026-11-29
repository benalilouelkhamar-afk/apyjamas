/* Point d'entrée Vercel : l'API Express tourne comme une fonction serverless */
import { createApp } from "../backend/src/app.js";
import { initDatabase } from "../backend/src/db/knex.js";

const app = createApp();
const ready = initDatabase();

export default async function handler(req, res) {
  await ready;
  return app(req, res);
}
