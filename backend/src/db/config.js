import fs from "node:fs";
import path from "node:path";
import { env, ROOT } from "../config/env.js";

const sqlite = env.db.client === "better-sqlite3" || env.db.client === "sqlite3";
if (sqlite) fs.mkdirSync(path.dirname(env.db.filename), { recursive: true });

export const knexConfig = {
  client: env.db.client,
  connection: sqlite ? { filename: env.db.filename } : env.db.url,
  useNullAsDefault: sqlite,
  pool: sqlite ? { afterCreate: (conn, done) => { conn.pragma("foreign_keys = ON"); conn.pragma("journal_mode = WAL"); done(); } } : { min: 0, max: 10 },
  migrations: { directory: path.join(ROOT, "src/db/migrations"), loadExtensions: [".js"] },
  seeds: { directory: path.join(ROOT, "src/db/seeds"), loadExtensions: [".js"] }
};
