const crypto = require('crypto');

function generateId() {
  return crypto.randomUUID();
}

/**
 * Generates a random, non-sequential public reference code (e.g. CC-8F4K-92M7).
 * Never exposes sequential database IDs.
 */
function generatePublicReference() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(8);
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `CC-${code.slice(0, 4)}-${code.slice(4, 8)}`;
}

function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function safeCompare(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = {
  generateId,
  generatePublicReference,
  generateCsrfToken,
  safeCompare,
};
