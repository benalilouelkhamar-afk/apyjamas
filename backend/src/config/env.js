/* Configuration centralisée (variables d'environnement avec valeurs par défaut) */
import "./load-env.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/* Sur Vercel, seul /tmp est inscriptible (et il est vidé entre deux démarrages) */
const onVercel = Boolean(process.env.VERCEL);
const writable = (p, fallback) => (p ? path.resolve(ROOT, p) : onVercel ? fallback : null);

export const env = {
  onVercel,
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || "development",
  isTest: process.env.NODE_ENV === "test",
  corsOrigin: (process.env.CORS_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim()),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-a-changer",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  db: {
    client: process.env.DB_CLIENT || "better-sqlite3",
    filename: writable(process.env.DB_FILENAME, "/tmp/boutique.db") || path.resolve(ROOT, "./data/boutique.db"),
    url: process.env.DATABASE_URL,
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    name: process.env.DB_NAME || "na_boutique"
  },
  /* source du catalogue et des commandes : "local" (base SQL) ou "woocommerce" (API REST) */
  dataSource: (process.env.DATA_SOURCE || "local").toLowerCase(),
  woo: {
    url: (process.env.WC_URL || "").replace(/\/+$/, ""),
    key: process.env.WC_CONSUMER_KEY || "",
    secret: process.env.WC_CONSUMER_SECRET || ""
  },
  uploadDir: writable(process.env.UPLOAD_DIR, "/tmp/uploads") || path.resolve(ROOT, "./uploads"),
  admin: { email: process.env.ADMIN_EMAIL || "admin@na-store.ma", password: process.env.ADMIN_PASSWORD || "na2026" }
};

if (env.nodeEnv === "production" && env.jwtSecret === "dev-secret-a-changer") {
  console.warn("⚠  JWT_SECRET n'est pas défini : définissez-le dans .env avant la mise en ligne.");
}
