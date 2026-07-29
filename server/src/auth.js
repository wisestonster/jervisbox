const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { verifyMessage } = require('ethers');
const db = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-insecure-secret';
const SESSION_COOKIE = 'jb_session';
const NONCE_TTL_MS = 5 * 60 * 1000;
const SESSION_TTL = '7d';
const DOMAIN = 'jervisbox.local';

function issueNonce(walletAddress) {
  const address = walletAddress.toLowerCase();
  const nonce = crypto.randomBytes(16).toString('hex');
  const expiresAt = new Date(Date.now() + NONCE_TTL_MS).toISOString();
  db.prepare('INSERT INTO nonces (nonce, wallet_address, expires_at, used) VALUES (?, ?, ?, 0)')
    .run(nonce, address, expiresAt);

  const issuedAt = new Date().toISOString();
  const message =
    `${DOMAIN} wants you to sign in with your Ethereum account:\n${address}\n\n` +
    `Sign in to JervisBox.\n\n` +
    `Nonce: ${nonce}\nIssued At: ${issuedAt}`;
  return { nonce, message };
}

function extractNonce(message) {
  const match = /Nonce: (\w+)/.exec(message || '');
  return match ? match[1] : null;
}

function extractAddress(message) {
  const match = /account:\n(0x[a-fA-F0-9]{40})/.exec(message || '');
  return match ? match[1].toLowerCase() : null;
}

// Verifies a signed SIWE-style message: checks the signature recovers the claimed
// address, and that the embedded nonce was issued to that address, unused, and unexpired.
function verifyLogin(message, signature) {
  const nonce = extractNonce(message);
  const claimedAddress = extractAddress(message);
  if (!nonce || !claimedAddress) return { ok: false, error: 'Malformed sign-in message.' };

  let recovered;
  try {
    recovered = verifyMessage(message, signature).toLowerCase();
  } catch (e) {
    return { ok: false, error: 'Invalid signature.' };
  }
  if (recovered !== claimedAddress) {
    return { ok: false, error: 'Signature does not match the claimed address.' };
  }

  const row = db.prepare('SELECT * FROM nonces WHERE nonce = ?').get(nonce);
  if (!row || row.wallet_address !== recovered) {
    return { ok: false, error: 'Unknown nonce.' };
  }
  if (row.used) return { ok: false, error: 'Nonce already used.' };
  if (new Date(row.expires_at).getTime() < Date.now()) {
    return { ok: false, error: 'Nonce expired — request a new one.' };
  }

  db.prepare('UPDATE nonces SET used = 1 WHERE nonce = ?').run(nonce);
  ensureUserRow(recovered);

  return { ok: true, address: recovered };
}

// A signed JWT is self-contained proof of "who", independent of the DB — so a
// session issued before a DB reset/migration can still decode to a valid
// address that no longer has user/settings rows. Rather than 500 on every
// authenticated route touched by such a session, backfill on the way in.
function ensureUserRow(address) {
  db.prepare('INSERT OR IGNORE INTO users (wallet_address, created_at) VALUES (?, ?)')
    .run(address, new Date().toISOString());
  db.prepare('INSERT OR IGNORE INTO settings (wallet_address) VALUES (?)').run(address);
}

function setSessionCookie(res, address) {
  const token = jwt.sign({ sub: address }, JWT_SECRET, { expiresIn: SESSION_TTL });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE);
}

function readSession(req) {
  const token = req.cookies && req.cookies[SESSION_COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return payload.sub;
  } catch (e) {
    return null;
  }
}

function requireAuth(req, res, next) {
  const address = readSession(req);
  if (!address) return res.status(401).json({ error: 'Wallet sign-in required.' });
  ensureUserRow(address);
  req.walletAddress = address;
  next();
}

function attachSession(req, res, next) {
  req.walletAddress = readSession(req);
  next();
}

// Admin wallets are a fixed allowlist from env, not a DB flag — keeps "who is
// an admin" a deploy-time decision, not something reachable through any API.
function isAdmin(address) {
  if (!address) return false;
  const allowlist = (process.env.ADMIN_ADDRESSES || '')
    .split(',')
    .map((a) => a.trim().toLowerCase())
    .filter(Boolean);
  return allowlist.includes(address.toLowerCase());
}

function requireAdmin(req, res, next) {
  if (!isAdmin(req.walletAddress)) return res.status(403).json({ error: 'Admin access required.' });
  next();
}

module.exports = {
  issueNonce,
  verifyLogin,
  setSessionCookie,
  clearSessionCookie,
  requireAuth,
  attachSession,
  isAdmin,
  requireAdmin,
};
