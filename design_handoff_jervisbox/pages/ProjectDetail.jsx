function ProjectDetail({ projectId, onNavigate }) {
  const project = window.MOCK_PROJECTS.find(p => p.id === projectId);
  if (!project) {
    return <div className="container py-48"><div className="h3">Project not found.</div></div>;
  }

  const [selectedEvent, setSelectedEvent] = React.useState(project.events[0]);

  return (
    <div>
      <HashTicker />
      <div className="container py-48">
        {/* Breadcrumb */}
        <div className="row gap-8 mb-24 tiny">
          <a onClick={() => onNavigate('dashboard')} style={{cursor:'pointer'}}>Dashboard</a>
          <span>›</span>
          <span className="ink-2">{project.title}</span>
        </div>

        {/* Header */}
        <div className="between mb-48" style={{ alignItems:'flex-start' }}>
          <div style={{ maxWidth: 640 }}>
            <div className="row gap-12 mb-16">
              <StatusBadge status={project.status} />
              <ChainBadge chain={project.chain} />
              <span className="tiny">Started {fmtDate(project.createdAt, { dateOnly:true })}</span>
              {project.sealedAt && <span className="tiny">· Sealed {fmtDate(project.sealedAt, { dateOnly:true })}</span>}
            </div>
            <h1 className="h2 serif">{project.title}</h1>
            <p className="ink-2 mt-16" style={{ fontSize: 16 }}>{project.subtitle}</p>
          </div>
          <div className="row gap-12">
            {project.status === 'sealed' ? (
              <>
                <button className="btn btn-secondary" onClick={() => onNavigate('certificate:' + project.id)}>
                  Open certificate
                </button>
                <button className="btn btn-primary">
                  Share URL
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-secondary">+ Add event</button>
                <button className="btn btn-seal">Seal on {project.chain}</button>
              </>
            )}
          </div>
        </div>

        {/* Meta panel */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap: 0, marginBottom: 48 }}>
          <MetaCell label="Events" value={project.stats.events} first />
          <MetaCell label="AI ops" value={project.stats.aiOps} accent="seal" />
          <MetaCell label="Human edits" value={project.stats.humanEdits} accent="verified" />
          <MetaCell label="Duration" value={project.stats.duration} />
          <MetaCell label="Collaborators" value={project.stats.collaborators} last />
        </div>

        {/* Two-column: timeline + inspector */}
        <div style={{ display:'grid', gridTemplateColumns:'1.3fr 1fr', gap: 48 }}>
          {/* Timeline */}
          <div>
            <div className="between mb-24">
              <h3 className="h3 serif">Process Timeline</h3>
              <span className="tiny">{project.events.length} entries</span>
            </div>
            <div className="timeline">
              {project.events.map((e) => (
                <TimelineEntry
                  key={e.id}
                  event={e}
                  selected={selectedEvent?.id === e.id}
                  onClick={() => setSelectedEvent(e)}
                />
              ))}
            </div>
          </div>

          {/* Inspector */}
          <div>
            <div className="mb-24">
              <div className="eyebrow">Inspector</div>
              <div className="tiny mt-4 ink-4">Click any event to inspect its hash & payload.</div>
            </div>
            <EventInspector event={selectedEvent} project={project} />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetaCell({ label, value, first, last, accent }) {
  const color = accent === 'seal' ? 'var(--seal-2)' : accent === 'verified' ? 'var(--verified)' : 'var(--ink)';
  return (
    <div style={{
      padding: '20px 24px',
      borderLeft: first ? '1px solid var(--line)' : 'none',
      borderRight: '1px solid var(--line)',
      borderTop: '1px solid var(--line)',
      borderBottom: '1px solid var(--line)',
    }}>
      <div className="tiny">{label}</div>
      <div className="mt-8 serif" style={{ fontSize: 32, lineHeight: 1, color, letterSpacing:'-0.01em' }}>{value}</div>
    </div>
  );
}

function TimelineEntry({ event, selected, onClick }) {
  const cls = event.kind === 'commit' ? 'seal' : event.who === 'human' ? 'verified' : '';
  return (
    <div
      className={'timeline-item ' + cls}
      onClick={onClick}
      style={{
        cursor:'pointer',
        padding: '10px 14px 10px 10px',
        marginLeft: -14,
        borderRadius: 6,
        background: selected ? 'var(--paper-2)' : 'transparent',
        transition: 'background 0.15s',
        borderLeft: selected ? '1px solid var(--ink-4)' : '1px solid transparent',
      }}
    >
      <EventBadge event={event} compact={false} />
    </div>
  );
}

function EventInspector({ event, project }) {
  if (!event) return null;
  const meta = window.EVENT_KIND_META[event.kind];

  return (
    <div className="card" style={{ padding: 28 }}>
      <div className="row between mb-24">
        <div className="row gap-12">
          <div style={{
            width: 44, height: 44, borderRadius: 8,
            background: event.who === 'ai' ? 'var(--seal-soft)' : event.who === 'human' ? 'var(--verified-soft)' : 'var(--paper-3)',
            color: event.who === 'ai' ? 'var(--seal-2)' : event.who === 'human' ? 'var(--verified)' : 'var(--ink)',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <EventGlyph kind={event.kind} size={24} />
          </div>
          <div>
            <div className="tiny">{meta.label}</div>
            <div className="h4 mt-4">{event.label}</div>
          </div>
        </div>
      </div>

      <div className="col gap-24">
        <InspectorRow label="Timestamp (UTC)">
          <span className="mono" style={{ fontSize: 13 }}>{fmtTimeUTC(event.ts)}</span>
        </InspectorRow>

        <InspectorRow label="Actor">
          <div className="row gap-8">
            {event.who === 'ai' && <span className="badge badge-ai">AI</span>}
            {event.who === 'human' && <span className="badge badge-human">Human</span>}
            {event.who === 'chain' && <span className="badge">Chain</span>}
            {event.model && <span className="mono small">{event.model}</span>}
          </div>
        </InspectorRow>

        {event.count && (
          <InspectorRow label="Files bundled">
            <span className="mono" style={{ fontSize: 13 }}>{event.count} files · directory hash</span>
          </InspectorRow>
        )}

        <InspectorRow label="SHA-256">
          <div className="hash-block">{event.hash}</div>
        </InspectorRow>

        {event.kind === 'prompt' && <SamplePromptBlock />}
        {event.kind === 'reference' && <SampleReferenceBlock />}
        {event.kind === 'image' && <SampleGenBlock kind="image" count={event.count || 24} />}
        {event.kind === 'video' && <SampleGenBlock kind="video" count={event.count || 8} />}
        {event.kind === 'edit' && <SampleEditBlock />}
        {event.kind === 'commit' && <SampleCommitBlock project={project} event={event} />}
      </div>
    </div>
  );
}

function InspectorRow({ label, children }) {
  return (
    <div className="col gap-8">
      <div className="tiny">{label}</div>
      {children}
    </div>
  );
}

function SamplePromptBlock() {
  return (
    <div className="col gap-8">
      <div className="tiny">Payload preview</div>
      <div style={{ padding:16, background:'var(--paper-2)', borderRadius: 6, fontSize: 14, lineHeight: 1.6, fontStyle:'italic', color:'var(--ink-2)' }}>
        "A rain-soaked Tokyo alley at 3AM, neon signs reflected in puddles, a lone figure with an umbrella. 
        Blade Runner cinematography, anamorphic lens flare, cinematic — shot on Arri Alexa. 8k, hyperreal."
      </div>
      <div className="row gap-16 tiny mt-8">
        <span>· 342 tokens</span>
        <span>· temp 0.7</span>
        <span>· seed 88291</span>
      </div>
    </div>
  );
}

function SampleReferenceBlock() {
  return (
    <div className="col gap-8">
      <div className="tiny">Reference bundle · 6 stills</div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap: 6 }}>
        {['still 01','still 02','still 03','still 04','still 05','still 06'].map((n,i) => (
          <div key={i} className="placeholder" style={{ aspectRatio:'16/9' }}>{n}</div>
        ))}
      </div>
    </div>
  );
}

function SampleGenBlock({ kind, count }) {
  return (
    <div className="col gap-8">
      <div className="tiny">Generated outputs · {count} {kind === 'image' ? 'stills' : 'clips'}</div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 6 }}>
        {[...Array(Math.min(count, 4))].map((_,i) => (
          <div key={i} className="placeholder" style={{ aspectRatio: kind === 'image' ? '1' : '16/9' }}>
            {kind === 'image' ? `img ${i+1}` : `clip ${i+1}`}
          </div>
        ))}
      </div>
      {count > 4 && <div className="tiny">+{count - 4} more in bundle</div>}
    </div>
  );
}

function SampleEditBlock() {
  return (
    <div className="col gap-8">
      <div className="tiny">Working file</div>
      <div className="file-chip">
        <span className="ext">AEP</span>
        <span>NeonTokyo_v3_final.aep</span>
        <span className="ink-4">· 284 MB</span>
      </div>
      <div className="row gap-8 mt-8">
        <div className="file-chip"><span className="ext">PSD</span><span>title_card.psd</span></div>
        <div className="file-chip"><span className="ext">WAV</span><span>score_stems.wav</span></div>
      </div>
    </div>
  );
}

function SampleCommitBlock({ project, event }) {
  return (
    <div className="col gap-16">
      <div className="verify-result match" style={{ padding: 20 }}>
        <div className="row gap-12 mb-8">
          <span className="dot-verified" />
          <span className="mono" style={{ fontSize: 12, letterSpacing:'0.06em' }}>SEALED ON {project.chain.toUpperCase()}</span>
        </div>
        <div className="small">Block confirmed · gas paid · immutable record</div>
      </div>
      <div className="col gap-8">
        <div className="tiny">Transaction</div>
        <div className="hash-block">{event.hash}</div>
      </div>
      <button className="btn btn-secondary btn-sm" style={{ alignSelf:'flex-start' }}>
        View on {project.chain === 'polygon' ? 'PolygonScan' : 'Etherscan'} ↗
      </button>
    </div>
  );
}

window.ProjectDetail = ProjectDetail;
