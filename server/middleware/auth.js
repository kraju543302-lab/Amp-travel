const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { HttpError } = require('../utils/helpers');

// Requires a valid admin JWT in the Authorization: Bearer <token> header.
function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return next(new HttpError(401, 'Authentication required.'));
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    req.admin = { id: payload.id, email: payload.email };
    next();
  } catch {
    next(new HttpError(401, 'Session expired. Please log in again.'));
  }
}

module.exports = { requireAdmin };
