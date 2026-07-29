const express = require('express');
const chain = require('../chain');
const { requireAuth } = require('../auth');

const router = express.Router();
router.use(requireAuth);

const COOLDOWN_MS = 30 * 1000;
const lastRequestAt = new Map(); // wallet_address -> timestamp, in-memory is fine for a local dev faucet

router.post('/', async (req, res) => {
  if (!chain.isFaucetAvailable()) {
    return res.status(400).json({ error: 'Faucet is only available on the local test network.' });
  }

  const last = lastRequestAt.get(req.walletAddress) || 0;
  const waitMs = COOLDOWN_MS - (Date.now() - last);
  if (waitMs > 0) {
    return res.status(429).json({ error: `Please wait ${Math.ceil(waitMs / 1000)}s before requesting again.` });
  }

  try {
    lastRequestAt.set(req.walletAddress, Date.now());
    const txHash = await chain.sendFaucetFunds(req.walletAddress);
    res.json({ txHash, amount: '5' });
  } catch (e) {
    res.status(500).json({ error: e.message || 'Faucet transfer failed.' });
  }
});

module.exports = router;
