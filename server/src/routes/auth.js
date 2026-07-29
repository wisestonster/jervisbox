const express = require('express');
const { issueNonce, verifyLogin, setSessionCookie, clearSessionCookie, attachSession, isAdmin } = require('../auth');

const router = express.Router();

router.post('/nonce', (req, res) => {
  const address = (req.body.address || '').trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return res.status(400).json({ error: 'A valid wallet address is required.' });
  }
  const { message } = issueNonce(address);
  res.json({ message });
});

router.post('/verify', (req, res) => {
  const { message, signature } = req.body;
  if (!message || !signature) {
    return res.status(400).json({ error: 'message and signature are required.' });
  }
  const result = verifyLogin(message, signature);
  if (!result.ok) return res.status(401).json({ error: result.error });
  setSessionCookie(res, result.address);
  res.json({ address: result.address, isAdmin: isAdmin(result.address) });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get('/me', attachSession, (req, res) => {
  res.json({ address: req.walletAddress || null, isAdmin: isAdmin(req.walletAddress) });
});

module.exports = router;
