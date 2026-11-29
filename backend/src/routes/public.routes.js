import { Router } from "express";
import rateLimit from "express-rate-limit";
import { validate } from "../middlewares/validate.js";
import { productQuerySchema, quoteSchema, orderSchema, trackSchema } from "../validators/schemas.js";
import * as catalog from "../controllers/catalog.controller.js";
import * as order from "../controllers/order.controller.js";
import { env } from "../config/env.js";

const r = Router();
const limiteCommandes = rateLimit({ windowMs: 10 * 60 * 1000, limit: env.isTest ? 1000 : 20, standardHeaders: true, legacyHeaders: false, message: { error: "Trop de tentatives, réessayez dans quelques minutes." } });

r.get("/settings", catalog.getPublicSettings);
r.get("/categories", catalog.getCategories);
r.get("/products", validate(productQuerySchema, "query"), catalog.getProducts);
r.get("/products/:slug", catalog.getProduct);
r.post("/cart/quote", validate(quoteSchema), order.quote);
r.post("/orders", limiteCommandes, validate(orderSchema), order.create);
r.get("/orders/track", validate(trackSchema, "query"), order.track);

export default r;
