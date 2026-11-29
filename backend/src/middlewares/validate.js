import { ApiError } from "../utils/ApiError.js";

/* Valide req.body / req.query avec un schéma zod et remplace par la version nettoyée */
export const validate = (schema, source = "body") => (req, res, next) => {
  const r = schema.safeParse(req[source] ?? {});
  if (!r.success) {
    const first = r.error.issues[0];
    return next(ApiError.badRequest(first?.message || "Données invalides.", r.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }))));
  }
  if (source === "query") req.validQuery = r.data; else req[source] = r.data;
  next();
};
