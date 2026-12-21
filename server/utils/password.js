const crypto = require("crypto");

// Passwords are stored as  s1$<salt>$<scrypt hash>.
const PREFIX = "s1$";

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString("base64");
  const hash = crypto.scryptSync(String(plain), salt, 32).toString("base64");
  return `${PREFIX}${salt}$${hash}`;
}

const isHashed = (stored) => typeof stored === "string" && stored.startsWith(PREFIX);

// Plain-text values (seed data, older rows) still work once; the login
// controllers replace them with a hash after a successful login.
function verifyPassword(plain, stored) {
  if (typeof plain !== "string" || !plain || !stored) return false;
  if (!isHashed(stored)) return plain === stored;
  const [, salt, hash] = stored.split("$");
  const expected = Buffer.from(hash, "base64");
  const actual = crypto.scryptSync(plain, salt, expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

module.exports = { hashPassword, verifyPassword, isHashed };
