/* Configuration centralisée (variables d'environnement avec valeurs par défaut) */
import "./load-env.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  isTest: process.env.NODE_ENV === "test",
  corsOrigin: (process.env.CORS_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim()),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-a-changer",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  db: {
    client: process.env.DB_CLIENT || "better-sqlite3",
    filename: path.resolve(ROOT, process.env.DB_FILENAME || "./data/boutique.db"),
    url: process.env.DATABASE_URL
  },
  uploadDir: path.resolve(ROOT, process.env.UPLOAD_DIR || "./uploads"),
  admin: { email: process.env.ADMIN_EMAIL || "admin@na-store.ma", password: process.env.ADMIN_PASSWORD || "na2026" }
};

if (env.nodeEnv === "production" && env.jwtSecret === "dev-secret-a-changer") {
  console.warn("⚠  JWT_SECRET n'est pas défini : définissez-le dans .env avant la mise en ligne.");
}
