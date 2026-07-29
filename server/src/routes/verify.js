const express = require('express');
const db = require('../db');
const chain = require('../chain');
const { formatProject } = require('../format');

const router = express.Router();

function getEvents(projectId) {
  return db.prepare('SELECT * FROM events WHERE project_id = ? ORDER BY sort_index ASC').all(projectId);
}

// Public, unauthenticated: matches a pasted hash against either a project's
// sealed Merkle root or any individual event hash, then re-confirms the
// sealed project live against the chain (the "on-chain cross-check" promised
// on the Verify page) rather than trusting the DB alone.
router.get('/', async (req, res) => {
  const input = (req.query.hash || '').trim().toLowerCase();
  if (!input) return res.status(400).json({ error: 'hash query param is required.' });

  let project = db
    .prepare("SELECT * FROM projects WHERE status = 'sealed' AND lower(final_hash) = ?")
    .get(input);

  let matchedEventRow = null;
  if (!project) {
    matchedEventRow = db.prepare('SELECT * FROM events WHERE lower(hash) = ?').get(input);
    if (matchedEventRow) {
      project = db.prepare("SELECT * FROM projects WHERE id = ? AND status = 'sealed'").get(matchedEventRow.project_id);
      if (!project) matchedEventRow = null; // event exists but its project isn't sealed — no verifiable match
    }
  }

  if (!project) return res.json({ match: false });

  const onChain = await chain.confirmSealedOnChain({
    txHash: project.tx_hash,
    expectedRoot: project.final_hash,
    expectedProjectId: project.id,
  });

  res.json({
    match: true,
    onChainVerified: onChain.ok,
    onChainError: onChain.ok ? undefined : onChain.error,
    project: formatProject(project, getEvents(project.id)),
    matchedEvent: matchedEventRow
      ? { id: matchedEventRow.id, label: matchedEventRow.label, kind: matchedEventRow.kind, hasSignature: Boolean(matchedEventRow.signature) }
      : null,
  });
});

module.exports = router;
