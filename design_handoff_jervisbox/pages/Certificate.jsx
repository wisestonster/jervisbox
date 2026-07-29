function Certificate({ projectId, onNavigate }) {
  const project = window.MOCK_PROJECTS.find(p => p.id === projectId) || window.MOCK_PROJECTS[0];

  return (
    <div style={{ background: 'var(--paper-2)', minHeight: 'calc(100vh - 55px)' }}>
      {/* Public bar */}
      <div style={{ background:'var(--ink)', color:'var(--paper)', padding:'10px 32px' }}>
        <div className="container between">
          <div className="row gap-12">
            <span className="tiny" style={{ color:'var(--paper)' }}>PUBLIC CERTIFICATE</span>
            <span className="mono" style={{ fontSize: 11, color:'oklch(0.75 0.01 60)' }}>jervisbox.io/c/{project.id}</span>
          </div>
          <div className="row gap-12">
            <button className="btn btn-sm" style={{ background:'transparent', color:'var(--paper)', border:'1px solid oklch(0.4 0.015 60)' }}>Copy URL</button>
            <button className="btn btn-sm" style={{ background:'var(--paper)', color:'var(--ink)' }}>Download PDF</button>
          </div>
        </div>
      </div>

      <div className="container-narrow" style={{ padding:'60px 32px 120px' }}>
        <div className="certificate">
          {/* Header */}
          <div className="row between mb-48" style={{ alignItems:'flex-start' }}>
            <div>
              <div className="tiny">CERTIFICATE OF CREATIVE PROVENANCE</div>
              <div className="mono mt-4" style={{ fontSize: 11, color:'var(--ink-3)' }}>№ JB-2026-00847 · issued by JervisBox</div>
            </div>
            <div className="certificate-seal">
              <div style={{ fontFamily:'var(--serif)', fontSize: 12 }}>SEALED</div>
              <div className="mono" style={{ fontSize: 9, marginTop: 4, letterSpacing:'0.12em' }}>
                {project.sealedAt ? new Date(project.sealedAt).toISOString().slice(5,10).replace('-','·') : '07·24'}
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="mb-48">
            <div className="serif" style={{ fontSize: 64, lineHeight: 1, letterSpacing:'-0.02em' }}>
              {project.title}
            </div>
            <div className="serif italic mt-16 ink-3" style={{ fontSize: 22 }}>
              {project.subtitle}
            </div>
          </div>

          {/* Author + date */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap: 32, marginBottom: 40, paddingBottom: 32, borderBottom:'1px solid var(--line)' }}>
            <div className="col gap-4">
              <div className="tiny">AUTHORED BY</div>
              <div className="serif" style={{ fontSize: 24 }}>creator.eth</div>
              <div className="mono small ink-3">0x8f3A…C21e</div>
            </div>
            <div className="col gap-4">
              <div className="tiny">SEALED ON</div>
              <div className="serif" style={{ fontSize: 24 }}>
                {project.sealedAt ? new Date(project.sealedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'July 24, 2026'}
              </div>
              <div className="mono small ink-3">{project.sealedAt ? fmtTimeUTC(project.sealedAt) : '18:02:11 UTC'}</div>
            </div>
          </div>

          {/* Hash */}
          <div className="mb-40">
            <div className="tiny mb-16">FINAL MERKLE ROOT · SHA-256</div>
            <div className="hash-mono-lg" style={{ fontSize: 24 }}>{project.finalHash || '0xa3f21c88b7d4e5f6091c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a'}</div>
          </div>

          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 24, marginBottom: 40, paddingBottom: 32, borderBottom:'1px solid var(--line)' }}>
            <CertStat label="Events" value={project.stats.events} />
            <CertStat label="AI ops" value={project.stats.aiOps} />
            <CertStat label="Human edits" value={project.stats.humanEdits} />
            <CertStat label="Duration" value={project.stats.duration} small />
          </div>

          {/* Process summary */}
          <div className="mb-40">
            <div className="tiny mb-24">PROCESS SUMMARY</div>
            <div style={{ display:'grid', gridTemplateColumns:'auto 1fr auto', columnGap: 24, rowGap: 14, alignItems:'baseline' }}>
              {project.events.map((e, i) => (
                <React.Fragment key={e.id}>
                  <div className="mono" style={{ fontSize: 11, color:'var(--ink-3)' }}>{String(i+1).padStart(2, '0')}</div>
                  <div>
                    <span style={{ fontSize: 14 }}>{e.label}</span>
                    {e.model && <span className="ink-3 small"> · {e.model}</span>}
                  </div>
                  <div className="row gap-8">
                    {e.who === 'ai' && <span className="badge badge-ai">AI</span>}
                    {e.who === 'human' && <span className="badge badge-human">Human</span>}
                    {e.who === 'chain' && <span className="badge">Chain</span>}
                    <span className="mono" style={{ fontSize:11, color:'var(--ink-3)' }}><ShortHash hash={e.hash} len={4} /></span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Chain */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 160px', gap: 40, alignItems:'center', marginBottom: 40, paddingBottom: 32, borderBottom:'1px solid var(--line)' }}>
            <div>
              <div className="tiny mb-8">ON-CHAIN RECORD</div>
              <div className="row gap-12 mb-8">
                <ChainBadge chain={project.chain} />
                <span className="badge badge-verified"><span className="dot-verified" /> Confirmed</span>
              </div>
              <div className="col gap-4 mt-16">
                <div className="tiny">Transaction</div>
                <div className="mono small" style={{ wordBreak:'break-all' }}>{project.txHash || '0x1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f'}</div>
              </div>
              <button className="btn btn-secondary btn-sm mt-16" style={{ alignSelf:'flex-start' }}>
                View on {project.chain === 'polygon' ? 'PolygonScan' : 'Etherscan'} ↗
              </button>
            </div>
            {/* QR placeholder */}
            <div style={{
              width: 140, height: 140,
              background: `
                conic-gradient(from 0deg at 20% 20%, var(--ink) 0 25%, transparent 0 100%),
                repeating-conic-gradient(var(--ink) 0% 8%, var(--paper) 8% 16%)
              `,
              border: '1px solid var(--line)',
              padding: 8,
              backgroundColor: 'var(--paper)',
              position:'relative'
            }}>
              <div style={{ position:'absolute', inset: 8, backgroundImage:
                `linear-gradient(45deg, var(--ink) 25%, transparent 25%, transparent 75%, var(--ink) 75%),
                 linear-gradient(45deg, var(--ink) 25%, transparent 25%, transparent 75%, var(--ink) 75%)`,
                backgroundSize:'12px 12px', backgroundPosition:'0 0, 6px 6px', opacity: 0.85
              }} />
              <div style={{ position:'absolute', top: 12, left: 12, width: 32, height: 32, border:'6px solid var(--ink)', background:'var(--paper)' }} />
              <div style={{ position:'absolute', top: 12, right: 12, width: 32, height: 32, border:'6px solid var(--ink)', background:'var(--paper)' }} />
              <div style={{ position:'absolute', bottom: 12, left: 12, width: 32, height: 32, border:'6px solid var(--ink)', background:'var(--paper)' }} />
            </div>
          </div>

          {/* Footer / verification note */}
          <div className="mt-32">
            <div className="tiny mb-16">HOW TO VERIFY</div>
            <div className="col gap-8" style={{ fontSize: 14, lineHeight: 1.7, color:'var(--ink-2)' }}>
              <div>1. Copy the Merkle root above.</div>
              <div>2. Fetch transaction on {project.chain === 'polygon' ? 'PolygonScan' : 'Etherscan'}.</div>
              <div>3. Compare on-chain payload with the root — they must match byte-for-byte.</div>
              <div>4. Optionally, request the original files from the author and re-hash locally.</div>
            </div>
          </div>

          {/* Sign-off */}
          <div className="mt-48 row between" style={{ paddingTop: 32, borderTop:'1px dashed var(--line-2)' }}>
            <div>
              <div className="serif italic" style={{ fontSize: 32, letterSpacing:'-0.01em' }}>creator.eth</div>
              <div className="tiny mt-4">SIGNATURE · 0x8f3A…C21e</div>
            </div>
            <div className="text-right">
              <div className="tiny">issued by</div>
              <div className="serif mt-4" style={{ fontSize: 20 }}>Jervis<em className="italic" style={{ color:'var(--seal-2)' }}>Box</em></div>
              <div className="tiny mt-4">jervisbox.io</div>
            </div>
          </div>
        </div>

        {/* Share strip */}
        <div className="mt-32 card-flat" style={{ padding: 20 }}>
          <div className="between">
            <div>
              <div className="tiny mb-4">SHARE THIS RECORD</div>
              <div className="mono small">jervisbox.io/c/{project.id}</div>
            </div>
            <div className="row gap-8">
              <button className="btn btn-secondary btn-sm">Copy link</button>
              <button className="btn btn-secondary btn-sm">Embed</button>
              <button className="btn btn-secondary btn-sm">Download PDF</button>
              <button className="btn btn-secondary btn-sm">SVG card</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CertStat({ label, value, small }) {
  return (
    <div className="col gap-4">
      <div className="tiny">{label}</div>
      <div className="serif" style={{ fontSize: small ? 20 : 28, lineHeight: 1, letterSpacing:'-0.01em' }}>{value}</div>
    </div>
  );
}

window.Certificate = Certificate;
