const express = require('express');
const crypto = require('crypto');
const { verifyMessage, getBytes } = require('ethers');
const db = require('../db');
const chain = require('../chain');
const { requireAuth } = require('../auth');
const { formatProject } = require('../format');

const router = express.Router();
router.use(requireAuth);

function getEvents(projectId) {
  return db.prepare('SELECT * FROM events WHERE project_id = ? ORDER BY sort_index ASC').all(projectId);
}

function getOwnedProject(id, wallet) {
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if (!row || row.owner_wallet !== wallet) return null;
  return row;
}

router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM projects WHERE owner_wallet = ? ORDER BY created_at DESC')
    .all(req.walletAddress);
  res.json(rows.map((row) => formatProject(row, getEvents(row.id))));
});

router.post('/', (req, res) => {
  const { title, subtitle, category } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'title is required.' });

  const id = 'p_' + crypto.randomBytes(8).toString('hex');
  const createdAt = new Date().toISOString();
  db.prepare(
    'INSERT INTO projects (id, owner_wallet, title, subtitle, category, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, req.walletAddress, title.trim(), subtitle || '', category || null, 'draft', createdAt);

  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  res.status(201).json(formatProject(row, []));
});

router.get('/:id', (req, res) => {
  const row = getOwnedProject(req.params.id, req.walletAddress);
  if (!row) return res.status(404).json({ error: 'Project not found.' });
  res.json(formatProject(row, getEvents(row.id)));
});

router.post('/:id/events', (req, res) => {
  const row = getOwnedProject(req.params.id, req.walletAddress);
  if (!row) return res.status(404).json({ error: 'Project not found.' });
  if (row.status === 'sealed') return res.status(409).json({ error: 'Project is already sealed.' });

  const { kind, who, label, model, count, hash, signature, ts } = req.body;
  if (!kind || !who || !label || !hash || !signature) {
    return res.status(400).json({ error: 'kind, who, label, hash, and signature are required.' });
  }
  if (!/^0x[a-fA-F0-9]{64}$/.test(hash)) {
    return res.status(400).json({ error: 'hash must be a 0x-prefixed 32-byte hex string.' });
  }

  // The client claims this wallet signed `hash` — recover the actual signer
  // from (hash, signature) and reject anything that doesn't match the
  // authenticated session. Without this, a client could submit any old
  // signature alongside a hash and we'd store it as if it were authentic.
  let recoveredSigner;
  try {
    recoveredSigner = verifyMessage(getBytes(hash), signature).toLowerCase();
  } catch (e) {
    return res.status(400).json({ error: 'Invalid signature.' });
  }
  if (recoveredSigner !== req.walletAddress) {
    return res.status(400).json({ error: 'Signature does not match the signed-in wallet.' });
  }

  const nextIndex = db
    .prepare('SELECT COALESCE(MAX(sort_index), -1) + 1 AS n FROM events WHERE project_id = ?')
    .get(row.id).n;
  const id = 'ev_' + crypto.randomBytes(8).toString('hex');
  db.prepare(
    'INSERT INTO events (id, project_id, kind, who, label, model, count, ts, hash, signature, sort_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(id, row.id, kind, who, label, model || null, count ?? null, ts || new Date().toISOString(), hash, signature, nextIndex);

  if (row.status === 'draft') {
    db.prepare('UPDATE projects SET status = ? WHERE id = ?').run('in-progress', row.id);
  }

  const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(row.id);
  res.status(201).json(formatProject(updated, getEvents(row.id)));
});

router.delete('/:id/events/:eventId', (req, res) => {
  const row = getOwnedProject(req.params.id, req.walletAddress);
  if (!row) return res.status(404).json({ error: 'Project not found.' });
  if (row.status === 'sealed') return res.status(409).json({ error: 'Project is already sealed.' });

  db.prepare('DELETE FROM events WHERE id = ? AND project_id = ?').run(req.params.eventId, row.id);
  res.json(formatProject(row, getEvents(row.id)));
});

router.post('/:id/seal', async (req, res) => {
  const row = getOwnedProject(req.params.id, req.walletAddress);
  if (!row) return res.status(404).json({ error: 'Project not found.' });
  if (row.status === 'sealed') return res.status(409).json({ error: 'Project is already sealed.' });

  const { chain: chainName, txHash, merkleRoot } = req.body;
  if (!chainName || !txHash || !merkleRoot) {
    return res.status(400).json({ error: 'chain, txHash, and merkleRoot are required.' });
  }

  const events = getEvents(row.id);
  if (!events.length) return res.status(400).json({ error: 'Add at least one event before sealing.' });

  const recomputedRoot = chain.merkleRoot(events.map((e) => e.hash));
  if (recomputedRoot.toLowerCase() !== merkleRoot.toLowerCase()) {
    return res.status(400).json({ error: "Submitted Merkle root doesn't match the project's events." });
  }

  const confirmation = await chain.confirmSealedOnChain({
    txHash,
    expectedRoot: merkleRoot,
    expectedProjectId: row.id,
  });
  if (!confirmation.ok) return res.status(409).json({ error: confirmation.error });

  const sealedAt = new Date().toISOString();
  db.prepare('UPDATE projects SET status = ?, chain = ?, sealed_at = ?, final_hash = ?, tx_hash = ? WHERE id = ?')
    .run('sealed', chainName, sealedAt, merkleRoot, txHash, row.id);

  const commitIndex = events.length;
  db.prepare(
    'INSERT INTO events (id, project_id, kind, who, label, ts, hash, sort_index) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    'ev_' + crypto.randomBytes(8).toString('hex'),
    row.id,
    'commit',
    'chain',
    `Sealed on ${chainName === 'polygon' ? 'Polygon' : 'Ethereum'}`,
    sealedAt,
    txHash,
    commitIndex
  );

  const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(row.id);
  res.json(formatProject(updated, getEvents(row.id)));
});

module.exports = router;
