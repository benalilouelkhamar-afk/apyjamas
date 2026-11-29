import { Router } from "express";
import publicRoutes from "./public.routes.js";
import adminRoutes from "./admin/index.js";

const api = Router();
api.get("/health", (req, res) => res.json({ ok: true }));
api.use("/", publicRoutes);
api.use("/admin", adminRoutes);
export default api;
