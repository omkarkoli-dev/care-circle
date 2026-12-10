const { generateCsrfToken, safeCompare } = require('../utils/crypto');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function ensureCsrfToken(req, _res, next) {
  if (req.session && !req.session.csrfToken) {
    req.session.csrfToken = generateCsrfToken();
  }
  next();
}

function verifyCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }
  const sessionToken = req.session?.csrfToken;
  const headerToken = req.get('X-CSRF-Token');

  if (!sessionToken || !headerToken || !safeCompare(sessionToken, headerToken)) {
    return res.status(403).json({
      error: 'Invalid or missing CSRF token. Please refresh the page and try again.',
      code: 'CSRF_INVALID',
    });
  }
  return next();
}

module.exports = {
  ensureCsrfToken,
  verifyCsrf,
};
