const express = require('express');
const db = require('../db');

const router = express.Router();

function timeAgo(iso) {
  const ms = Date.now() - new Date(iso).getTime();
  const s = Math.max(1, Math.floor(ms / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

function shortAddress(addr) {
  return addr.slice(0, 6) + '…' + addr.slice(-4);
}

// Public — recent sealed proofs across every user, for the landing/dashboard HashTicker.
router.get('/', (req, res) => {
  const rows = db
    .prepare("SELECT * FROM projects WHERE status = 'sealed' ORDER BY sealed_at DESC LIMIT 8")
    .all();
  res.json(
    rows.map((row) => ({
      id: row.id,
      hash: row.final_hash,
      user: shortAddress(row.owner_wallet),
      project: row.title,
      time: timeAgo(row.sealed_at),
      chain: row.chain,
    }))
  );
});

module.exports = router;
