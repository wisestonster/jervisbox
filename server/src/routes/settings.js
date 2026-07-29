const express = require('express');
const db = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();
router.use(requireAuth);

function toApi(row) {
  return {
    defaultChain: row.default_chain,
    autoHash: Boolean(row.auto_hash),
    autoSeal: Boolean(row.auto_seal),
    publicIndex: Boolean(row.public_index),
  };
}

router.get('/', (req, res) => {
  const row = db.prepare('SELECT * FROM settings WHERE wallet_address = ?').get(req.walletAddress);
  res.json(toApi(row));
});

router.put('/', (req, res) => {
  const { defaultChain, autoHash, autoSeal, publicIndex } = req.body;
  db.prepare(
    'UPDATE settings SET default_chain = ?, auto_hash = ?, auto_seal = ?, public_index = ? WHERE wallet_address = ?'
  ).run(
    defaultChain || 'polygon',
    autoHash ? 1 : 0,
    autoSeal ? 1 : 0,
    publicIndex ? 1 : 0,
    req.walletAddress
  );
  const row = db.prepare('SELECT * FROM settings WHERE wallet_address = ?').get(req.walletAddress);
  res.json(toApi(row));
});

module.exports = router;
