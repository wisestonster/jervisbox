const express = require('express');
const db = require('../db');
const { formatProject } = require('../format');

const router = express.Router();

function getEvents(projectId) {
  return db.prepare('SELECT * FROM events WHERE project_id = ? ORDER BY sort_index ASC').all(projectId);
}

// Public, unauthenticated — a Certificate URL must work for anyone, no wallet needed.
router.get('/:id', (req, res) => {
  const row = db.prepare("SELECT * FROM projects WHERE id = ? AND status = 'sealed'").get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Certificate not found.' });
  res.json({ project: formatProject(row, getEvents(row.id)), owner: row.owner_wallet });
});

module.exports = router;
