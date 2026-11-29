/* Erreur métier avec code HTTP, renvoyée telle quelle au client */
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
  static badRequest(m, d) { return new ApiError(400, m, d); }
  static unauthorized(m = "Non autorisé.") { return new ApiError(401, m); }
  static notFound(m = "Ressource introuvable.") { return new ApiError(404, m); }
  static conflict(m) { return new ApiError(409, m); }
}
