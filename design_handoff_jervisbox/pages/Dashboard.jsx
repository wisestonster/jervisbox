function Dashboard({ onNavigate }) {
  const projects = window.MOCK_PROJECTS;
  const [filter, setFilter] = React.useState('all');

  const filtered = projects.filter(p => filter === 'all' || p.status === filter);

  const totalSealed = projects.filter(p => p.status === 'sealed').length;
  const totalEvents = projects.reduce((s, p) => s + p.events.length, 0);
  const totalHuman  = projects.reduce((s, p) => s + (p.stats?.humanEdits || 0), 0);
  const totalAI     = projects.reduce((s, p) => s + (p.stats?.aiOps || 0), 0);

  return (
    <div>
      <HashTicker />
      <div className="container py-48">
        {/* Header */}
        <div className="between mb-32" style={{ alignItems:'flex-end' }}>
          <div>
            <div className="eyebrow mb-8">Ledger of {window.WALLET.ens}</div>
            <h1 className="h2 serif">Your creative <em className="italic">record</em>.</h1>
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => onNavigate('upload')}>
            + New Record
          </button>
        </div>

        {/* Stats strip */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap: 24, marginBottom: 48 }}>
          <StatCell label="Sealed projects" value={totalSealed} sub="/ 4 total" />
          <StatCell label="Total events" value={totalEvents} sub="prompt · gen · edit · seal" />
          <StatCell label="Human edits" value={totalHuman} sub="hand-crafted moments" color="verified" />
          <StatCell label="AI operations" value={totalAI} sub="prompted & generated" color="seal" />
        </div>

        {/* Filter */}
        <div className="between mb-24">
          <div className="seg">
            <div className={'seg-item' + (filter === 'all' ? ' active' : '')} onClick={() => setFilter('all')}>All · {projects.length}</div>
            <div className={'seg-item' + (filter === 'sealed' ? ' active' : '')} onClick={() => setFilter('sealed')}>Sealed · {projects.filter(p=>p.status==='sealed').length}</div>
            <div className={'seg-item' + (filter === 'in-progress' ? ' active' : '')} onClick={() => setFilter('in-progress')}>In Progress · {projects.filter(p=>p.status==='in-progress').length}</div>
            <div className={'seg-item' + (filter === 'draft' ? ' active' : '')} onClick={() => setFilter('draft')}>Drafts · {projects.filter(p=>p.status==='draft').length}</div>
          </div>
          <div className="tiny">Sorted by last activity</div>
        </div>

        {/* Lifeline list */}
        <div className="col gap-16">
          {filtered.map(p => (
            <LifelineRow key={p.id} project={p} onOpen={() => onNavigate('project:' + p.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCell({ label, value, sub, color }) {
  const valueColor = color === 'verified' ? 'var(--verified)' : color === 'seal' ? 'var(--seal-2)' : 'var(--ink)';
  return (
    <div className="card-flat" style={{ padding: 20 }}>
      <div className="tiny">{label}</div>
      <div className="serif mt-8" style={{ fontSize: 48, lineHeight: 1, color: valueColor, letterSpacing:'-0.02em' }}>{value}</div>
      <div className="small ink-3 mt-8">{sub}</div>
    </div>
  );
}

function LifelineRow({ project, onOpen }) {
  const events = project.events;
  const n = events.length;

  return (
    <div className="lifeline-card" onClick={onOpen}>
      <div className="between">
        <div style={{ minWidth: 0 }}>
          <div className="row gap-12" style={{ marginBottom: 8 }}>
            <StatusBadge status={project.status} />
            <ChainBadge chain={project.chain} />
            <span className="tiny">· started {fmtDate(project.createdAt, { dateOnly: true })}</span>
          </div>
          <div className="serif" style={{ fontSize: 26, lineHeight: 1.15, letterSpacing:'-0.01em' }}>{project.title}</div>
          <div className="small ink-3 mt-8">{project.subtitle}</div>
        </div>
        <div className="col gap-8" style={{ alignItems:'flex-end', flexShrink: 0 }}>
          {project.status === 'sealed' ? (
            <>
              <span className="tiny">FINAL HASH</span>
              <span className="mono" style={{ fontSize:12 }}><ShortHash hash={project.finalHash} len={8} /></span>
            </>
          ) : (
            <>
              <span className="tiny">CURRENT STATE</span>
              <span className="mono" style={{ fontSize:12 }}><ShortHash hash={events[events.length-1].hash} len={8} /></span>
            </>
          )}
        </div>
      </div>

      {/* Lifeline track */}
      <div className="lifeline-track">
        <div className="lifeline-track-line" />
        {project.status === 'sealed' && <div className="lifeline-track-line-active" style={{ right: 0 }} />}
        {events.map((e, i) => {
          const pos = (i / Math.max(n - 1, 1)) * 100;
          const cls = e.kind === 'commit' ? 'commit' : (e.who === 'ai' ? 'ai' : 'human');
          return (
            <React.Fragment key={e.id}>
              <div className={'lifeline-node ' + cls} style={{ left: `calc(${pos}% )` }} title={e.label} />
              {(i === 0 || i === n - 1 || i === Math.floor(n/2)) && (
                <div className="lifeline-node-label" style={{ left: `calc(${pos}%)` }}>
                  {window.EVENT_KIND_META[e.kind]?.label || e.kind}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="between mt-16" style={{ paddingTop: 16, borderTop:'1px dashed var(--line-2)' }}>
        <div className="row gap-24">
          <span className="tiny">{project.stats.events} events</span>
          <span className="tiny" style={{ color:'var(--seal-2)' }}>◆ {project.stats.aiOps} AI</span>
          <span className="tiny" style={{ color:'var(--verified)' }}>◇ {project.stats.humanEdits} Human</span>
          <span className="tiny">· {project.stats.duration}</span>
        </div>
        <div className="row gap-8 tiny">
          Open detail <IconArrowRight />
        </div>
      </div>
    </div>
  );
}

window.Dashboard = Dashboard;
