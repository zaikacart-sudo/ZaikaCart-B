const crypto = require('crypto');

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

const verifyPassword = (password, storedHash) => {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;

  const calculated = crypto.scryptSync(password, salt, 64);
  const saved = Buffer.from(hash, 'hex');
  return saved.length === calculated.length && crypto.timingSafeEqual(saved, calculated);
};

module.exports = { hashPassword, verifyPassword };
