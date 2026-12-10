const config = require('../config/env');

function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'The requested API endpoint was not found.' });
}

function errorHandler(err, _req, res, _next) {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload is too large.' });
  }
  if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return res.status(409).json({ error: 'A record with that unique value already exists.' });
  }

  const status = err.status || 500;
  const message =
    status >= 500 && config.isProduction
      ? 'An unexpected server error occurred. Please try again later.'
      : err.message || 'An unexpected server error occurred.';

  if (!config.isTest && status >= 500) {
    // Log only non-sensitive error message (never request bodies, cookies, or tokens)
    console.error('[CareCircle Server Error]', err.message);
  }

  return res.status(status).json({ error: message });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
