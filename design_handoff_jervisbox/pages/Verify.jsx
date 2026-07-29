function Verify({ onNavigate }) {
  const [input, setInput] = React.useState('');
  const [state, setState] = React.useState('idle'); // idle | checking | match | nomatch
  const [matchedProject, setMatchedProject] = React.useState(null);

  function check() {
    if (!input.trim()) return;
    setState('checking');
    setTimeout(() => {
      // Simple mock: if input contains the substring of any project hash, match
      const p = window.MOCK_PROJECTS.find(pj => 
        pj.finalHash && (pj.finalHash.includes(input.trim().slice(0, 8)) || input.trim().length >= 60)
      );
      if (p) {
        setMatchedProject(p);
        setState('match');
      } else {
        setMatchedProject(null);
        setState('nomatch');
      }
    }, 1400);
  }

  function fillSample() {
    const p = window.MOCK_PROJECTS[0];
    setInput(p.finalHash);
    setState('idle');
  }

  return (
    <div>
      <div className="container-narrow py-48">
        <div className="mb-48">
          <div className="eyebrow mb-8">Verify a proof</div>
          <h1 className="h2 serif">해시를 붙여넣으세요.</h1>
          <p className="ink-2 mt-16" style={{ fontSize: 16, maxWidth: 560 }}>
            SHA-256 해시 또는 트랜잭션 해시를 입력하면 JervisBox 원장에서 매칭되는 기록을 찾아 요약해 드립니다. 
            지갑이 없어도 <em className="italic serif">누구나</em> 검증할 수 있어요.
          </p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <div className="field">
            <label className="field-label">Hash to verify</label>
            <textarea
              className="textarea mono-input"
              placeholder="0x…  (64 hex chars)"
              value={input}
              onChange={e => setInput(e.target.value)}
              style={{ minHeight: 72, fontSize: 13 }}
            />
          </div>
          <div className="row between mt-16">
            <button className="btn btn-ghost btn-sm" onClick={fillSample}>Use a sample hash →</button>
            <button className="btn btn-primary" onClick={check} disabled={!input.trim()} style={{ opacity: input.trim() ? 1 : 0.4 }}>
              Verify
            </button>
          </div>
        </div>

        {state === 'checking' && (
          <div className="card mt-24" style={{ padding: 32, textAlign:'center' }}>
            <div className="eyebrow mb-16">Searching ledger…</div>
            <div className="hash-mono-lg" style={{ fontSize: 18 }}>
              <ScrambleHash target={input} duration={1200} />
            </div>
          </div>
        )}

        {state === 'match' && matchedProject && (
          <div className="verify-result match mt-24">
            <div className="row gap-12 mb-24">
              <div style={{ width: 40, height: 40, borderRadius: '50%', background:'var(--verified)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--serif)', fontSize: 20 }}>✓</div>
              <div>
                <div className="serif" style={{ fontSize: 28, letterSpacing:'-0.01em' }}>Match found.</div>
                <div className="small ink-2 mt-4">이 해시는 JervisBox 원장의 sealed 프로젝트와 일치합니다.</div>
              </div>
            </div>

            <div className="col gap-16" style={{ paddingTop: 24, borderTop:'1px solid color-mix(in oklch, var(--verified) 30%, transparent)' }}>
              <VerifyRow label="Project">
                <span className="serif" style={{ fontSize: 20 }}>{matchedProject.title}</span>
              </VerifyRow>
              <VerifyRow label="Author"><span className="mono small">creator.eth · 0x8f3A…C21e</span></VerifyRow>
              <VerifyRow label="Sealed"><span className="mono small">{fmtTimeUTC(matchedProject.sealedAt)}</span></VerifyRow>
              <VerifyRow label="Chain"><ChainBadge chain={matchedProject.chain} /></VerifyRow>
              <VerifyRow label="Events sealed">{matchedProject.stats.events} · {matchedProject.stats.aiOps} AI, {matchedProject.stats.humanEdits} human</VerifyRow>
            </div>

            <div className="row gap-8 mt-24">
              <button className="btn btn-primary btn-sm" onClick={() => onNavigate('certificate:' + matchedProject.id)}>Open certificate</button>
              <button className="btn btn-secondary btn-sm">View on-chain ↗</button>
            </div>
          </div>
        )}

        {state === 'nomatch' && (
          <div className="verify-result nomatch mt-24">
            <div className="row gap-12">
              <div style={{ width: 40, height: 40, borderRadius: '50%', background:'var(--danger)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:'var(--serif)', fontSize: 24 }}>·</div>
              <div>
                <div className="serif" style={{ fontSize: 24 }}>No match.</div>
                <div className="small ink-2 mt-4">이 해시는 JervisBox 원장에 등록되어 있지 않거나, 아직 체인에 커밋되지 않았습니다.</div>
              </div>
            </div>
          </div>
        )}

        {/* Explainer */}
        <div className="mt-48">
          <div className="eyebrow mb-16">What Verify does</div>
          <div className="numbered col gap-16">
            <div>
              <div className="h4">JervisBox 인덱스 조회</div>
              <div className="small ink-3 mt-4">먼저 저희 서버의 공개 인덱스에서 해시를 찾습니다. 매칭 시 프로젝트 요약과 Certificate 링크를 반환합니다.</div>
            </div>
            <div>
              <div className="h4">On-chain 크로스체크</div>
              <div className="small ink-3 mt-4">Polygon과 Ethereum의 트랜잭션 페이로드와 대조하여, 서버 인덱스가 조작되지 않았음을 함께 검증합니다.</div>
            </div>
            <div>
              <div className="h4">Zero-trust</div>
              <div className="small ink-3 mt-4">JervisBox를 신뢰하지 않아도 됩니다. 원장 URL과 트랜잭션 해시만 있으면 언제든 독립적으로 재검증할 수 있어요.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function VerifyRow({ label, children }) {
  return (
    <div className="row between">
      <span className="tiny">{label}</span>
      <span>{children}</span>
    </div>
  );
}

window.Verify = Verify;
