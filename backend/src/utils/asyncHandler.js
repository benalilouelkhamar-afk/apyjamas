/* Express 5 gère déjà les promesses rejetées ; ce wrapper reste utile pour la lisibilité */
export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
