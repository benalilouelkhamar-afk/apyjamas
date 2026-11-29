import Database from "better-sqlite3";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const ici = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.DATA_DIR || path.join(ici, "data");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const db = new Database(path.join(DATA_DIR, "boutique.db"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_ar TEXT DEFAULT '',
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  position INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  price INTEGER,                 -- en DH ; NULL = prix sur WhatsApp
  old_price INTEGER,
  badge TEXT,
  description TEXT DEFAULT '',
  sizes TEXT DEFAULT '[]',
  colors TEXT DEFAULT '[]',
  images TEXT DEFAULT '[]',
  stock INTEGER DEFAULT 10,
  active INTEGER DEFAULT 1,
  featured INTEGER DEFAULT 0,
  position INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  note TEXT DEFAULT '',
  items TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  shipping INTEGER NOT NULL DEFAULT 0,
  discount INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  coupon TEXT,
  status TEXT NOT NULL DEFAULT 'nouvelle',
  admin_note TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL DEFAULT 'pct',  -- pct | fixe
  value INTEGER NOT NULL,
  min_total INTEGER DEFAULT 0,
  active INTEGER DEFAULT 1,
  uses INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT DEFAULT ''
);
`);

export const STATUTS = ["nouvelle", "confirmee", "expediee", "livree", "annulee"];

const JSON_COLS = ["sizes", "colors", "images", "items"];
export function row(r) {
  if (!r) return r;
  const o = { ...r };
  for (const c of JSON_COLS) if (typeof o[c] === "string") o[c] = JSON.parse(o[c]);
  for (const c of ["active", "featured"]) if (c in o) o[c] = !!o[c];
  return o;
}

export function getSettings() {
  const s = Object.fromEntries(db.prepare("SELECT key, value FROM settings").all().map((r) => [r.key, JSON.parse(r.value)]));
  return {
    shopName: "N&A",
    whatsapp: "212660700499",
    whatsappDisplay: "+212 660-700499",
    instagram: "https://www.instagram.com/n_apyjamas/",
    shippingFee: 0,
    freeShippingFrom: 0,
    announcement: "Livraison partout au Maroc · Paiement à la livraison",
    ...s
  };
}
export function setSettings(obj) {
  const st = db.prepare("INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  db.transaction(() => { for (const [k, v] of Object.entries(obj)) st.run(k, JSON.stringify(v)); })();
}
