import fs from "node:fs";
import path from "node:path";
import { env, ROOT } from "../config/env.js";

const sqlite = env.db.client === "better-sqlite3" || env.db.client === "sqlite3";
const mysql = env.db.client === "mysql2" || env.db.client === "mysql";
if (sqlite) fs.mkdirSync(path.dirname(env.db.filename), { recursive: true });

/* MySQL / MariaDB (XAMPP, WAMP, phpMyAdmin…) : DATABASE_URL ou DB_HOST / DB_USER / DB_PASSWORD / DB_NAME */
const mysqlConnection = () => ({
  ...(env.db.url ? { uri: env.db.url } : { host: env.db.host, port: env.db.port, user: env.db.user, password: env.db.password, database: env.db.name }),
  charset: "utf8mb4",
  dateStrings: true,      // dates renvoyées comme "2026-11-29 02:19:53" (comme SQLite)
  decimalNumbers: true    // SUM() renvoyé en nombre et non en texte
});

const connection = sqlite ? { filename: env.db.filename } : mysql ? mysqlConnection() : env.db.url;

export const knexConfig = {
  client: mysql ? "mysql2" : env.db.client,
  connection,
  useNullAsDefault: sqlite,
  pool: sqlite ? { afterCreate: (conn, done) => { conn.pragma("foreign_keys = ON"); conn.pragma("journal_mode = WAL"); done(); } } : { min: 0, max: 10 },
  migrations: { directory: path.join(ROOT, "src/db/migrations"), loadExtensions: [".js"] },
  seeds: { directory: path.join(ROOT, "src/db/seeds"), loadExtensions: [".js"] }
};
