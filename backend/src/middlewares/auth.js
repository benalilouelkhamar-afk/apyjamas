import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

/* Vérifie le jeton Bearer de l'admin */
export function requireAdmin(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!token) return next(ApiError.unauthorized("Connexion requise."));
  try {
    req.admin = jwt.verify(token, env.jwtSecret);
    next();
  } catch {
    next(ApiError.unauthorized("Session expirée, reconnectez-vous."));
  }
}
