// Small shared primitives

function ShortHash({ hash, len = 6 }) {
  if (!hash) return null;
  const s = hash.startsWith('0x') ? hash.slice(2) : hash;
  const disp = `${hash.slice(0, len + 2)}…${s.slice(-len)}`;
  return <span className="mono">{disp}</span>;
}

// Text scramble that settles on the final string
function ScrambleHash({ target, duration = 1600, className = '' }) {
  const [text, setText] = React.useState(target);
  const startRef = React.useRef(null);
  const rafRef = React.useRef(null);
  const chars = '0123456789abcdef';

  React.useEffect(() => {
    startRef.current = performance.now();
    const tick = (t) => {
      const el = (t - startRef.current) / duration;
      if (el >= 1) { setText(target); return; }
      // reveal from left to right
      const revealed = Math.floor(el * target.length);
      let out = target.slice(0, revealed);
      for (let i = revealed; i < target.length; i++) {
        const c = target[i];
        if (c === 'x' || c === '0' && i === 0) out += c;
        else out += chars[Math.floor(Math.random() * chars.length)];
      }
      setText(out);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return <span className={'scramble-hash ' + className}>{text}</span>;
}

function ChainBadge({ chain }) {
  if (chain === 'ethereum') return <span className="badge badge-eth">Ξ Ethereum</span>;
  if (chain === 'polygon')  return <span className="badge badge-polygon">◇ Polygon</span>;
  return <span className="badge">{chain}</span>;
}

function StatusBadge({ status }) {
  if (status === 'sealed')      return <span className="badge badge-verified"><span className="dot-verified" /> Sealed</span>;
  if (status === 'in-progress') return <span className="badge"><span className="dot-pending" /> In Progress</span>;
  return <span className="badge">Draft</span>;
}

function IconArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 12h16m-6-6l6 6-6 6" />
    </svg>
  );
}

function fmtDate(iso, opts = {}) {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  if (opts.dateOnly) return `${y}.${m}.${day}`;
  return `${y}.${m}.${day} · ${hh}:${mm}`;
}
function fmtTimeUTC(iso) {
  const d = new Date(iso);
  return d.toISOString().replace('T',' ').slice(0,19) + ' UTC';
}

Object.assign(window, { ShortHash, ScrambleHash, ChainBadge, StatusBadge, IconArrowRight, fmtDate, fmtTimeUTC });
