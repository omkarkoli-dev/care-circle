const rateLimit = require('express-rate-limit');
const config = require('../config/env');

function createLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max: config.isTest ? max * 2 : max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message },
  });
}

const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.',
});

const requestCreateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many assistance requests submitted recently. Please wait before submitting another.',
});

module.exports = {
  authLimiter,
  requestCreateLimiter,
};
