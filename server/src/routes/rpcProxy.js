const express = require('express');
const chain = require('../chain');

const router = express.Router();

// Proxies raw JSON-RPC to whatever chain the server is configured for
// (chain.js's provider). This exists because the frontend runs in the user's
// own browser, which may reach this app only through a forwarded/tunneled
// URL — it can never reach the sandbox's internal RPC_URL (e.g.
// http://127.0.0.1:8545) directly, since "127.0.0.1" from the user's own
// machine means their own machine, not this one. Routing wallet RPC traffic
// through this same already-reachable origin sidesteps that entirely.
async function forwardOne(item) {
  try {
    const result = await chain.getProvider().send(item.method, item.params || []);
    return { jsonrpc: '2.0', id: item.id, result };
  } catch (e) {
    const code = typeof e.code === 'number' ? e.code : -32603;
    return { jsonrpc: '2.0', id: item.id, error: { code, message: e.shortMessage || e.message || 'RPC error' } };
  }
}

router.post('/', async (req, res) => {
  if (!chain.isConfigured()) {
    const err = { jsonrpc: '2.0', id: req.body && req.body.id != null ? req.body.id : null, error: { code: -32000, message: 'Chain is not configured on the server yet.' } };
    return res.status(503).json(err);
  }
  if (Array.isArray(req.body)) {
    return res.json(await Promise.all(req.body.map(forwardOne)));
  }
  res.json(await forwardOne(req.body || {}));
});

module.exports = router;
