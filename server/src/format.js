function formatEvent(row) {
  const event = { id: row.id, kind: row.kind, who: row.who, label: row.label, ts: row.ts, hash: row.hash };
  if (row.model) event.model = row.model;
  if (row.count !== null && row.count !== undefined) event.count = row.count;
  // Public on purpose — a signature only proves who signed already-public
  // data; publishing it can't be used to forge a signature over anything else.
  if (row.signature) event.signature = row.signature;
  return event;
}

function durationLabel(startIso, endIso) {
  const start = new Date(startIso).getTime();
  const end = endIso ? new Date(endIso).getTime() : Date.now();
  const ms = Math.max(0, end - start);
  const suffix = endIso ? '' : ' ongoing';
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  if (days > 0) return `${days}d ${hours}h${suffix}`;
  const minutes = Math.floor((ms % 3600000) / 60000);
  if (hours > 0) return `${hours}h ${minutes}m${suffix}`;
  return `${minutes}m${suffix}`;
}

// No multi-user collaboration feature exists yet — every project has exactly
// one owner/author, so `collaborators` is always 1. Kept as a field (rather
// than dropped) because the frontend's meta strip already renders it.
function formatProject(row, eventRows) {
  const events = eventRows.map(formatEvent);
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || '',
    status: row.status,
    chain: row.chain || undefined,
    createdAt: row.created_at,
    sealedAt: row.sealed_at || undefined,
    finalHash: row.final_hash || undefined,
    txHash: row.tx_hash || undefined,
    events,
    stats: {
      events: events.length,
      humanEdits: eventRows.filter((e) => e.who === 'human').length,
      aiOps: eventRows.filter((e) => e.who === 'ai').length,
      duration: durationLabel(row.created_at, row.sealed_at),
      collaborators: 1,
    },
  };
}

module.exports = { formatEvent, formatProject, durationLabel };
