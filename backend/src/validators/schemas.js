/* Schémas de validation (zod) */
import { z } from "zod";
import { isMoroccanPhone, normalizePhone } from "../utils/phone.js";

const txt = (max, msg) => z.string({ error: msg }).trim().max(max);
const prix = z.union([z.literal(""), z.null(), z.coerce.number().int().min(0)]).transform((v) => (v === "" ? null : v));
const liste = z.union([z.array(z.string()), z.string()]).transform((v) =>
  (Array.isArray(v) ? v : v.split(",")).map((x) => x.trim()).filter(Boolean).slice(0, 20));

export const cartItem = z.object({
  id: z.coerce.number().int().positive(),
  qty: z.coerce.number().int().min(1).max(20).default(1),
  size: z.string().optional().default(""),
  color: z.string().optional().default("")
});

export const quoteSchema = z.object({
  items: z.array(cartItem, { error: "Le panier est vide." }).min(1, "Le panier est vide.").max(50),
  coupon: z.string().trim().max(30).optional().default("")
});

export const orderSchema = quoteSchema.extend({
  name: txt(80).min(2, "Merci d'indiquer votre nom."),
  phone: z.string().refine(isMoroccanPhone, "Numéro de téléphone marocain invalide (ex. 06 12 34 56 78).").transform(normalizePhone),
  city: txt(60).min(2, "Merci d'indiquer votre ville."),
  address: txt(300).min(5, "Merci d'indiquer une adresse complète."),
  note: txt(500).optional().default("")
});

export const trackSchema = z.object({
  ref: z.string().trim().toUpperCase().min(4, "Référence invalide."),
  phone: z.string().transform(normalizePhone)
});

export const productQuerySchema = z.object({
  cat: z.string().optional(),
  q: z.string().max(80).optional(),
  sort: z.enum(["prix-asc", "prix-desc", "nouveau", ""]).optional(),
  featured: z.string().optional(),
  slugs: z.string().optional()
});

export const loginSchema = z.object({
  email: z.string().trim().email("Email invalide."),
  password: z.string().min(1, "Mot de passe requis.")
});

export const passwordSchema = z.object({
  current: z.string().min(1, "Mot de passe actuel requis."),
  next: z.string().min(6, "Le nouveau mot de passe doit faire au moins 6 caractères.")
});

export const productSchema = z.object({
  name: txt(120).min(2, "Le nom est obligatoire."),
  slug: z.string().trim().max(100).optional(),
  category_id: z.union([z.literal(""), z.null(), z.coerce.number().int().positive()]).transform((v) => (v === "" ? null : v)).optional().default(null),
  price: prix.optional().default(null),
  old_price: prix.optional().default(null),
  badge: z.string().trim().max(30).optional().nullable().transform((v) => v || null),
  description: txt(3000).optional().default(""),
  sizes: liste.optional().default([]),
  colors: liste.optional().default([]),
  images: z.array(z.string().regex(/^\/(img|uploads)\//, "Image invalide.")).max(10).optional().default([]),
  stock: z.coerce.number().int().min(0).default(0),
  active: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false)
});

export const categorySchema = z.object({
  name: txt(80).min(2, "Le nom est obligatoire."),
  slug: z.string().trim().max(80).optional(),
  name_ar: txt(80).optional().default(""),
  description: txt(300).optional().default(""),
  image: txt(300).optional().default("")
});

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/, "Code : 3 à 30 lettres ou chiffres."),
  type: z.enum(["pct", "fixe"]).default("pct"),
  value: z.coerce.number().int().min(1, "Valeur obligatoire."),
  min_total: z.coerce.number().int().min(0).default(0)
}).refine((c) => c.type !== "pct" || c.value <= 90, { message: "Maximum 90 %.", path: ["value"] });

export const orderUpdateSchema = z.object({
  status: z.enum(["nouvelle", "confirmee", "expediee", "livree", "annulee"]).optional(),
  admin_note: txt(1000).optional()
});

export const settingsSchema = z.object({
  whatsapp: z.string().transform((v) => v.replace(/\D/g, "")).pipe(z.string().min(9, "Numéro WhatsApp invalide.")),
  whatsappDisplay: txt(30),
  instagram: txt(200),
  announcement: txt(200).optional().default(""),
  shippingFee: z.coerce.number().int().min(0),
  freeShippingFrom: z.coerce.number().int().min(0)
});
