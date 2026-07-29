function HashTicker() {
  const items = window.RECENT_HASHES;
  const loop = [...items, ...items];
  return (
    <div className="ticker" role="marquee" aria-label="Recent on-chain proofs">
      <div className="ticker-label">◉ Live · Proofs on-chain</div>
      <div className="ticker-track">
        {loop.map((it, i) => (
          <span key={i} className="ticker-item">
            <span className="dot" />
            <span className="ink-2">{it.user}</span>
            <span className="ink-4">sealed</span>
            <span className="ink">{it.project}</span>
            <span className="ink-4">·</span>
            <ShortHash hash={it.hash} len={4} />
            <span className="time">· {it.time}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
window.HashTicker = HashTicker;
