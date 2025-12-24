const crypto = require('crypto');

function donorId() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 16);
}

function transactionId() {
  return `TXN_${crypto.randomUUID().replace(/-/g, '').slice(0, 14)}`;
}

module.exports = { donorId, transactionId };
