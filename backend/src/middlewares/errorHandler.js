import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

import { env } from "../config/env.js";

export function notFound(req, res, next) {
  next(ApiError.notFound(`Route inconnue : ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof multer.MulterError) err = ApiError.badRequest(err.code === "LIMIT_FILE_SIZE" ? "Image trop lourde (max 6 Mo)." : "Envoi de fichier invalide.");
  if (err?.type === "entity.parse.failed") err = ApiError.badRequest("JSON invalide.");
  const status = err.status || 500;
  if (status >= 500 && !env.isTest) console.error(err);
  const visible = status < 500 || err instanceof ApiError;
  res.status(status).json({ error: visible ? err.message : "Erreur serveur.", ...(err.details ? { details: err.details } : {}) });
}
