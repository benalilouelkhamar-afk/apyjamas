import knex from "knex";
import { knexConfig } from "./config.js";

export const db = knex(knexConfig);

/* au démarrage : applique les migrations et remplit la base si elle est vide */
export async function initDatabase() {
  await db.migrate.latest();
  const { n } = await db("categories").count({ n: "*" }).first();
  if (Number(n) === 0) {
    await db.seed.run();
    return true;
  }
  return false;
}

/* INSERT qui renvoie l'id créé, quel que soit le moteur (RETURNING n'existe pas en MySQL) */
export async function insertId(query) {
  const supportsReturning = !["mysql2", "mysql"].includes(db.client.config.client);
  const [row] = await (supportsReturning ? query.returning("id") : query);
  return typeof row === "object" ? row.id : row;
}
