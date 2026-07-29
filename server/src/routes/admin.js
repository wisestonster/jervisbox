const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin } = require('../auth');
const { formatProject } = require('../format');

const router = express.Router();
router.use(requireAuth, requireAdmin);

function getEvents(projectId) {
  return db.prepare('SELECT * FROM events WHERE project_id = ? ORDER BY sort_index ASC').all(projectId);
}

router.get('/overview', (req, res) => {
  const userCount = db.prepare('SELECT COUNT(*) c FROM users').get().c;
  const projectCount = db.prepare('SELECT COUNT(*) c FROM projects').get().c;
  const sealedCount = db.prepare("SELECT COUNT(*) c FROM projects WHERE status = 'sealed'").get().c;
  const eventCount = db.prepare('SELECT COUNT(*) c FROM events').get().c;
  res.json({ userCount, projectCount, sealedCount, eventCount });
});

router.get('/users', (req, res) => {
  const users = db
    .prepare(
      `SELECT u.wallet_address, u.created_at,
              (SELECT COUNT(*) FROM projects p WHERE p.owner_wallet = u.wallet_address) AS project_count,
              (SELECT COUNT(*) FROM projects p WHERE p.owner_wallet = u.wallet_address AND p.status = 'sealed') AS sealed_count
       FROM users u ORDER BY u.created_at DESC`
    )
    .all();
  res.json(
    users.map((u) => ({
      walletAddress: u.wallet_address,
      createdAt: u.created_at,
      projectCount: u.project_count,
      sealedCount: u.sealed_count,
    }))
  );
});

router.get('/projects', (req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
  res.json(
    rows.map((row) => ({
      ownerWallet: row.owner_wallet,
      ...formatProject(row, getEvents(row.id)),
    }))
  );
});

router.get('/projects/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Project not found.' });
  res.json({ ownerWallet: row.owner_wallet, project: formatProject(row, getEvents(row.id)) });
});

module.exports = router;
