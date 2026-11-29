/* Charge backend/.env s il existe (serveur et Knex CLI). Les variables déjà définies gardent la priorité. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const f = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.env");
if (fs.existsSync(f) && typeof process.loadEnvFile === "function") process.loadEnvFile(f);
