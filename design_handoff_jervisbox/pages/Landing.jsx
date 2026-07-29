function Landing({ onNavigate }) {
  const [heroHash, setHeroHash] = React.useState(window.makeHash(Math.floor(Math.random()*9999)));
  React.useEffect(() => {
    const t = setInterval(() => setHeroHash(window.makeHash(Math.floor(Math.random()*99999))), 3200);
    return () => clearInterval(t);
  }, []);

  return (
    <div>
      <HashTicker />

      {/* HERO */}
      <section className="hero">
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'1.4fr 1fr', gap: 80, alignItems:'end' }}>
            <div>
              <div className="hero-eyebrow">A creator's ledger · 2026</div>
              <h1 className="hero-title">
                Proof isn't a file.<br/>
                <em>It's the process.</em>
              </h1>
              <p className="hero-sub">
                JervisBox는 AI 크리에이터가 남긴 프롬프트, 참조 에셋, 사람의 손끝이 들어간 편집까지 
                모든 창작의 순간을 해싱하고 블록체인에 새깁니다. 파일은 다른 곳에 두세요. 
                여기엔 <em>당신이 그것을 만들었다는 증거</em>가 남습니다.
              </p>
              <div className="row gap-12">
                <button className="btn btn-primary btn-lg" onClick={() => onNavigate('upload')}>
                  Start a Record <IconArrowRight />
                </button>
                <button className="btn btn-secondary btn-lg" onClick={() => onNavigate('verify')}>
                  Verify a hash
                </button>
              </div>
            </div>

            {/* Live hash preview */}
            <div>
              <div className="card-flat" style={{ padding: 28 }}>
                <div className="eyebrow mb-16">Last block · Polygon</div>
                <div className="hash-mono-lg">
                  <ScrambleHash target={heroHash} duration={2200} />
                </div>
                <div className="mt-24 divider-dashed" style={{ paddingTop: 16 }} />
                <div className="row between">
                  <div className="col gap-4">
                    <span className="tiny">TIMESTAMP</span>
                    <span className="mono" style={{ fontSize: 13 }}>{fmtTimeUTC(new Date().toISOString())}</span>
                  </div>
                  <div className="col gap-4" style={{ alignItems:'flex-end' }}>
                    <span className="tiny">STATUS</span>
                    <span className="badge badge-verified"><span className="dot-verified" /> Sealed</span>
                  </div>
                </div>
              </div>
              <div className="mt-16 small ink-3">
                실시간 스크램블은 데모용입니다. 실제 서비스에서는 커밋 시점에 SHA-256이 산출됩니다.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="py-80" style={{ borderTop:'1px solid var(--line)', background: 'var(--paper-2)' }}>
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1.6fr', gap: 80 }}>
            <div>
              <div className="eyebrow mb-16">Why JervisBox</div>
              <h2 className="h2">
                Vimeo는 <em className="italic serif">파일을 담고,</em><br/>
                JervisBox는 <em className="italic serif" style={{ color:'var(--seal-2)' }}>과정을 기록한다.</em>
              </h2>
            </div>
            <div className="col gap-32">
              <div className="numbered col gap-24">
                <div>
                  <div className="h4">프롬프트부터 렌더링, 사람의 손질까지</div>
                  <div className="small ink-2 mt-8">한 편의 영상이 완성되기까지 거친 모든 단계 — GPT 프롬프트, Midjourney 시드, After Effects 컴포지션 파일 — 각 스텝의 SHA-256 해시가 순서대로 체인에 새겨집니다.</div>
                </div>
                <div>
                  <div className="h4">파일은 로컬에, 증거는 온체인에</div>
                  <div className="small ink-2 mt-8">원본 파일은 업로드하지 않습니다. 해시값만 커밋되므로 초고화질 원본은 안전하게 당신의 저장소에 남습니다. 언제든 파일을 다시 해싱해 원본성을 증명할 수 있습니다.</div>
                </div>
                <div>
                  <div className="h4">공개 URL 하나면 검증 끝</div>
                  <div className="small ink-2 mt-8">클라이언트, 심사위원, 소셜 팔로워 누구에게든 Certificate URL을 보내세요. 브라우저에서 즉시 열람할 수 있고, 이더스캔·폴리곤스캔에서 원본 트랜잭션을 확인할 수 있습니다.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIFELINE GRAPHIC — the anatomy */}
      <section className="py-80">
        <div className="container">
          <div className="text-center mb-48">
            <div className="eyebrow mb-16">Anatomy of a proof</div>
            <h2 className="h2 serif italic">한 프로젝트의 라이프라인</h2>
          </div>

          <div style={{ position:'relative', padding:'40px 0' }}>
            <svg viewBox="0 0 1200 200" className="lifeline-svg" style={{ width:'100%', height:'auto' }}>
              <line className="line" x1="40" y1="100" x2="1160" y2="100" />
              {/* nodes */}
              {[
                {x:80,  label:'PROMPT',     who:'ai'},
                {x:220, label:'REF · IMG',  who:'human'},
                {x:360, label:'GEN v1',     who:'ai'},
                {x:500, label:'GEN v2',     who:'ai'},
                {x:640, label:'EDIT · AE',  who:'human'},
                {x:780, label:'SFX',        who:'ai'},
                {x:920, label:'FINAL CUT',  who:'human'},
                {x:1080,label:'SEAL',       who:'chain'},
              ].map((n, i) => (
                <g key={i}>
                  <circle
                    className={n.who === 'chain' ? 'node-seal' : n.who === 'ai' ? 'node' : 'node-verified'}
                    cx={n.x} cy={100}
                    r={n.who === 'chain' ? 12 : 7}
                    style={ n.who === 'ai' ? { fill:'var(--seal)', stroke:'var(--seal-2)', strokeWidth: 1 }
                          : n.who === 'human' ? { fill:'var(--verified)', stroke:'none' }
                          : { fill:'var(--ink)', stroke:'none' } }
                  />
                  <text x={n.x} y={140} textAnchor="middle" style={{ fontFamily:'JetBrains Mono', fontSize:10, letterSpacing:'0.14em', fill:'var(--ink-3)' }}>
                    {n.label}
                  </text>
                  <text x={n.x} y={78} textAnchor="middle" style={{ fontFamily:'JetBrains Mono', fontSize:9, letterSpacing:'0.08em', fill:'var(--ink-4)' }}>
                    {String(i+1).padStart(2,'0')}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="row gap-24 mt-32" style={{ justifyContent:'center' }}>
            <div className="row gap-8"><span style={{ width:10, height:10, background:'var(--seal)', borderRadius:'50%' }} /><span className="small">AI 산출물 (프롬프트, 생성)</span></div>
            <div className="row gap-8"><span style={{ width:10, height:10, background:'var(--verified)', borderRadius:'50%' }} /><span className="small">사람의 손질 (편집, 컴포지션)</span></div>
            <div className="row gap-8"><span style={{ width:10, height:10, background:'var(--ink)', borderRadius:'50%' }} /><span className="small">체인 커밋</span></div>
          </div>
        </div>
      </section>

      {/* SAMPLE CERTIFICATE PREVIEW */}
      <section className="py-80" style={{ borderTop:'1px solid var(--line)' }}>
        <div className="container">
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1.2fr', gap: 64, alignItems:'center' }}>
            <div>
              <div className="eyebrow mb-16">Certificate</div>
              <h2 className="h2 serif mb-24">공개 증명서, <em className="italic" style={{color:'var(--seal-2)'}}>단 하나의 URL</em>.</h2>
              <p className="ink-2" style={{ fontSize:16, lineHeight:1.6 }}>
                Sealed 상태가 되면 프로젝트마다 공개 Certificate URL이 발급됩니다. 클라이언트에게 보내거나, 
                포트폴리오에 걸어두거나, SNS 프로필에 링크하세요. QR 스캔 한 번으로 
                누구든 이 작업의 진위와 시간을 확인할 수 있습니다.
              </p>
              <button className="btn btn-secondary mt-32" onClick={() => onNavigate('certificate:p_neon-tokyo')}>
                Sample certificate 보기 <IconArrowRight />
              </button>
            </div>
            <div style={{ transform:'rotate(-1.2deg)', transformOrigin:'center' }}>
              <div className="certificate" style={{ padding: 40 }}>
                <div className="row between mb-24">
                  <div className="col gap-4">
                    <div className="tiny">CERTIFICATE OF CREATIVE PROVENANCE</div>
                    <div className="mono" style={{ fontSize: 10, color:'var(--ink-3)' }}>№ JB-2026-00847</div>
                  </div>
                  <div className="certificate-seal">
                    <div style={{ fontFamily:'var(--serif)', fontSize: 11 }}>SEALED</div>
                    <div className="mono" style={{ fontSize: 9, marginTop: 3, letterSpacing:'0.1em' }}>07·24</div>
                  </div>
                </div>
                <div className="serif" style={{ fontSize: 32, lineHeight: 1.1, letterSpacing:'-0.01em' }}>
                  Neon Tokyo<br/>
                  <span className="italic ink-3" style={{ fontSize: 20 }}>a short film</span>
                </div>
                <div className="mt-24 divider-dashed" style={{ paddingTop: 16 }} />
                <div className="col gap-8">
                  <div className="tiny">FINAL HASH · SHA-256</div>
                  <div className="mono" style={{ fontSize: 11, wordBreak:'break-all', lineHeight: 1.5 }}>
                    0xa3f21c88b7d4e5f6091c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a
                  </div>
                </div>
                <div className="mt-24 row between">
                  <div className="col gap-4">
                    <div className="tiny">Author</div>
                    <div className="mono" style={{ fontSize:12 }}>creator.eth</div>
                  </div>
                  <div className="col gap-4" style={{ alignItems:'flex-end' }}>
                    <div className="tiny">Chain</div>
                    <ChainBadge chain="polygon" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container between" style={{ alignItems:'flex-end' }}>
          <div>
            <div className="brand-mark">Jervis<em style={{ color:'var(--seal-2)', fontStyle:'italic' }}>Box</em></div>
            <div className="tiny mt-8">Proof of Process · An open record for creators.</div>
          </div>
          <div className="row gap-24 small ink-3">
            <a onClick={() => onNavigate('dashboard')} style={{cursor:'pointer'}}>Dashboard</a>
            <a onClick={() => onNavigate('verify')} style={{cursor:'pointer'}}>Verify</a>
            <a onClick={() => onNavigate('settings')} style={{cursor:'pointer'}}>Settings</a>
            <span className="mono">v0.4 · beta</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

window.Landing = Landing;
