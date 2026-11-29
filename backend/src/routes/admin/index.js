import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAdmin } from "../../middlewares/auth.js";
import { validate } from "../../middlewares/validate.js";
import { uploadImages } from "../../middlewares/upload.js";
import { loginSchema, passwordSchema, productSchema, categorySchema, couponSchema, orderUpdateSchema, settingsSchema } from "../../validators/schemas.js";
import * as auth from "../../controllers/auth.controller.js";
import * as admin from "../../controllers/admin.controller.js";
import * as order from "../../controllers/order.controller.js";
import { env } from "../../config/env.js";

const r = Router();
const limiteLogin = rateLimit({ windowMs: 15 * 60 * 1000, limit: env.isTest ? 1000 : 10, message: { error: "Trop de tentatives de connexion, réessayez plus tard." } });

/* authentification */
r.post("/login", limiteLogin, validate(loginSchema), auth.login);
r.use(requireAdmin);
r.get("/me", auth.me);
r.put("/password", validate(passwordSchema), auth.changePassword);

r.get("/stats", admin.dashboard);

/* commandes & clientes */
r.get("/orders", order.list);
r.get("/orders/:id", order.show);
r.patch("/orders/:id", validate(orderUpdateSchema), order.update);
r.delete("/orders/:id", order.remove);
r.get("/customers", order.customers);

/* catalogue */
r.get("/products", admin.listProducts);
r.get("/products/:id", admin.showProduct);
r.post("/products", validate(productSchema), admin.createProduct);
r.put("/products/:id", validate(productSchema), admin.updateProduct);
r.delete("/products/:id", admin.deleteProduct);
r.post("/upload", uploadImages, admin.upload);

r.post("/categories", validate(categorySchema), admin.createCategory);
r.put("/categories/:id", validate(categorySchema), admin.updateCategory);
r.delete("/categories/:id", admin.deleteCategory);

r.get("/coupons", admin.listCoupons);
r.post("/coupons", validate(couponSchema), admin.createCoupon);
r.patch("/coupons/:id", admin.toggleCoupon);
r.delete("/coupons/:id", admin.deleteCoupon);

r.get("/settings", admin.getSettings);
r.put("/settings", validate(settingsSchema), admin.updateSettings);

export default r;
