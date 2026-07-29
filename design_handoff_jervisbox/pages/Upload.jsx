function Upload({ onNavigate }) {
  const [step, setStep] = React.useState(1);
  const [projectName, setProjectName] = React.useState('');
  const [projectDesc, setProjectDesc] = React.useState('');
  const [events, setEvents] = React.useState([
    { id:'draft-1', kind:'prompt',    who:'ai',    label:'Concept prompt', model:'GPT-5', ts: new Date().toISOString(), hash: window.makeHash(701) },
    { id:'draft-2', kind:'reference', who:'human', label:'Mood board · 8 stills',   ts: new Date().toISOString(), hash: window.makeHash(702) },
  ]);
  const [chain, setChain] = React.useState('polygon');
  const [sealing, setSealing] = React.useState(false);
  const [sealed, setSealed] = React.useState(false);
  const [finalHash, setFinalHash] = React.useState(null);

  function next() { setStep(s => Math.min(s + 1, 4)); }
  function back() { setStep(s => Math.max(s - 1, 1)); }

  function commit() {
    setSealing(true);
    setTimeout(() => {
      setFinalHash(window.makeHash(Date.now()));
      setSealed(true);
      setSealing(false);
    }, 2400);
  }

  return (
    <div>
      <div className="container-narrow py-48">
        <div className="row gap-8 mb-24 tiny">
          <a onClick={() => onNavigate('dashboard')} style={{cursor:'pointer'}}>Dashboard</a>
          <span>›</span>
          <span className="ink-2">New record</span>
        </div>

        <div className="mb-32">
          <div className="eyebrow mb-8">Create a proof</div>
          <h1 className="h2 serif">A new record.</h1>
        </div>

        <Stepper step={step} />

        {step === 1 && <Step1 projectName={projectName} setProjectName={setProjectName} projectDesc={projectDesc} setProjectDesc={setProjectDesc} onNext={next} />}
        {step === 2 && <Step2 events={events} setEvents={setEvents} onNext={next} onBack={back} />}
        {step === 3 && <Step3 chain={chain} setChain={setChain} onNext={next} onBack={back} events={events} />}
        {step === 4 && <Step4 sealing={sealing} sealed={sealed} finalHash={finalHash} onCommit={commit} chain={chain} onBack={back} onDone={() => onNavigate('dashboard')} projectName={projectName} events={events} />}
      </div>
    </div>
  );
}

function Stepper({ step }) {
  const steps = ['Project', 'Events', 'Chain', 'Seal'];
  return (
    <div className="stepper">
      {steps.map((s, i) => {
        const n = i + 1;
        const state = n < step ? 'done' : n === step ? 'active' : '';
        return (
          <React.Fragment key={s}>
            <div className={'stepper-item ' + state}>
              <span className="stepper-num">{n < step ? '✓' : n}</span>
              <span>{s}</span>
            </div>
            {i < steps.length - 1 && <div className="stepper-line" />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

/* ===== STEP 1 ===== */
function Step1({ projectName, setProjectName, projectDesc, setProjectDesc, onNext }) {
  const canGo = projectName.trim().length > 0;
  return (
    <div className="card" style={{ padding: 40 }}>
      <h3 className="h3 serif mb-8">먼저, 프로젝트를 기술해 주세요.</h3>
      <p className="ink-3 small mb-32">이 정보는 Certificate 상단에 표시됩니다.</p>

      <div className="col gap-24">
        <div className="field">
          <label className="field-label">Project title</label>
          <input className="input" placeholder="예: Neon Tokyo — Short Film" value={projectName} onChange={e => setProjectName(e.target.value)} />
        </div>
        <div className="field">
          <label className="field-label">Short description</label>
          <textarea className="textarea" placeholder="이 프로젝트가 무엇인지 한 두 문장으로." value={projectDesc} onChange={e => setProjectDesc(e.target.value)} />
        </div>
        <div className="row gap-12">
          <div className="field" style={{ flex: 1 }}>
            <label className="field-label">Category</label>
            <select className="select">
              <option>AI short film</option>
              <option>Album / cover art</option>
              <option>Commercial / ad</option>
              <option>Music video</option>
              <option>Experimental / loop</option>
              <option>Other</option>
            </select>
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label className="field-label">Author</label>
            <input className="input mono-input" value="creator.eth" readOnly />
          </div>
        </div>
      </div>

      <div className="row between mt-32" style={{ paddingTop: 24, borderTop:'1px dashed var(--line-2)' }}>
        <div className="tiny">Step 1 of 4</div>
        <button className="btn btn-primary" disabled={!canGo} onClick={onNext} style={{ opacity: canGo ? 1 : 0.4 }}>
          Continue <IconArrowRight />
        </button>
      </div>
    </div>
  );
}

/* ===== STEP 2 ===== */
function Step2({ events, setEvents, onNext, onBack }) {
  const [showAdd, setShowAdd] = React.useState(false);
  const [newKind, setNewKind] = React.useState('image');
  const [newLabel, setNewLabel] = React.useState('');
  const [hashing, setHashing] = React.useState(false);

  function addEvent() {
    setHashing(true);
    setTimeout(() => {
      const kindWho = ['prompt','image','video','audio'].includes(newKind) ? 'ai' : 'human';
      setEvents(e => [...e, {
        id: 'ev-' + Date.now(),
        kind: newKind,
        who: kindWho,
        label: newLabel || `New ${newKind}`,
        ts: new Date().toISOString(),
        hash: window.makeHash(Date.now()),
      }]);
      setNewLabel('');
      setShowAdd(false);
      setHashing(false);
    }, 1400);
  }

  return (
    <div className="col gap-24">
      <div className="card" style={{ padding: 40 }}>
        <div className="between mb-24">
          <div>
            <h3 className="h3 serif">창작 과정을 기록합니다.</h3>
            <p className="ink-3 small mt-8">각 파일/에셋은 로컬에서 SHA-256으로 해싱됩니다. 파일은 업로드되지 않습니다.</p>
          </div>
          <span className="tiny">{events.length} events queued</span>
        </div>

        <div className="col gap-8 mb-24">
          {events.map((e, i) => (
            <div key={e.id} className="card-flat" style={{ padding: 16 }}>
              <div className="row between" style={{ alignItems:'flex-start' }}>
                <EventBadge event={e} compact={true} />
                <button className="btn btn-ghost btn-sm" onClick={() => setEvents(list => list.filter(x => x.id !== e.id))}>
                  ✕
                </button>
              </div>
              <div className="mt-8" style={{ paddingLeft: 52 }}>
                <span className="hash" style={{ fontSize:12 }}><ShortHash hash={e.hash} len={8} /></span>
              </div>
            </div>
          ))}
        </div>

        {!showAdd ? (
          <div className="dropzone" onClick={() => setShowAdd(true)}>
            <div className="serif" style={{ fontSize: 22 }}>+ Drop files or add an event</div>
            <div className="small ink-3 mt-8">Prompts · references · generated outputs · human edits · finals</div>
          </div>
        ) : (
          <div className="card" style={{ padding: 24, background:'var(--paper-2)' }}>
            {hashing ? (
              <div className="col gap-12 text-center py-24">
                <div className="tiny">HASHING · SHA-256</div>
                <div className="hash-mono-lg" style={{ fontSize: 22 }}>
                  <ScrambleHash target={window.makeHash(999)} duration={1400} />
                </div>
                <div className="small ink-3">파일을 로컬에서 해싱하는 중…</div>
              </div>
            ) : (
              <div className="col gap-16">
                <div className="row gap-12">
                  <div className="field" style={{ flex: 1 }}>
                    <label className="field-label">Type</label>
                    <select className="select" value={newKind} onChange={e => setNewKind(e.target.value)}>
                      <option value="prompt">Prompt</option>
                      <option value="reference">Reference asset</option>
                      <option value="image">AI image generation</option>
                      <option value="video">AI video generation</option>
                      <option value="audio">AI audio / SFX</option>
                      <option value="edit">Human edit (PSD/AE/etc.)</option>
                      <option value="license">External license</option>
                    </select>
                  </div>
                  <div className="field" style={{ flex: 2 }}>
                    <label className="field-label">Label</label>
                    <input className="input" placeholder="e.g. Midjourney v7 — key frames" value={newLabel} onChange={e => setNewLabel(e.target.value)} />
                  </div>
                </div>
                <div className="dropzone" style={{ padding: 24 }}>
                  <div className="small">여기에 파일을 드롭하거나 클릭해서 선택</div>
                  <div className="tiny mt-8">JervisBox는 해시만 계산합니다 · 원본은 로컬에 남습니다</div>
                </div>
                <div className="row gap-8">
                  <button className="btn btn-primary" onClick={addEvent}>Compute hash & add</button>
                  <button className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="row between">
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <button className="btn btn-primary" onClick={onNext}>
          Choose chain <IconArrowRight />
        </button>
      </div>
    </div>
  );
}

/* ===== STEP 3 ===== */
function Step3({ chain, setChain, onNext, onBack, events }) {
  const chains = [
    { id:'polygon', name:'Polygon', tag:'POS · low fee', cost:'≈ $0.02', speed:'≈ 3s', desc:'Recommended for high-frequency records.' },
    { id:'ethereum', name:'Ethereum', tag:'L1 · strongest guarantee', cost:'≈ $4.20', speed:'≈ 15s', desc:'For final seals with maximum permanence.' },
  ];

  return (
    <div className="col gap-24">
      <div className="card" style={{ padding: 40 }}>
        <h3 className="h3 serif mb-8">체인을 선택하세요.</h3>
        <p className="ink-3 small mb-32">각 이벤트의 해시를 Merkle root로 묶어 한 번의 트랜잭션으로 커밋합니다.</p>

        <div className="col gap-12">
          {chains.map(c => (
            <div
              key={c.id}
              onClick={() => setChain(c.id)}
              style={{
                padding: 24,
                borderRadius: 10,
                border: '1px solid ' + (chain === c.id ? 'var(--ink)' : 'var(--line)'),
                cursor:'pointer',
                background: chain === c.id ? 'var(--paper-2)' : 'var(--paper)',
                transition: 'border 0.15s',
              }}
            >
              <div className="between">
                <div>
                  <div className="row gap-12">
                    <div className="serif" style={{ fontSize: 24, letterSpacing:'-0.01em' }}>{c.name}</div>
                    <ChainBadge chain={c.id} />
                  </div>
                  <div className="small ink-3 mt-8">{c.desc}</div>
                </div>
                <div style={{ width: 20, height: 20, borderRadius:'50%', border: '1.5px solid ' + (chain === c.id ? 'var(--ink)' : 'var(--line-2)'), background: chain === c.id ? 'var(--ink)' : 'transparent', flexShrink: 0 }} />
              </div>
              <div className="row gap-32 mt-16" style={{ paddingTop: 16, borderTop:'1px dashed var(--line-2)' }}>
                <div className="col gap-4"><div className="tiny">Est. cost</div><div className="mono" style={{ fontSize: 14 }}>{c.cost}</div></div>
                <div className="col gap-4"><div className="tiny">Confirmation</div><div className="mono" style={{ fontSize: 14 }}>{c.speed}</div></div>
                <div className="col gap-4"><div className="tiny">Class</div><div className="mono" style={{ fontSize: 14 }}>{c.tag}</div></div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-32 card-flat" style={{ padding: 20 }}>
          <div className="tiny mb-8">Merkle summary</div>
          <div className="row between">
            <div className="mono small">{events.length} leaves → 1 root</div>
            <div className="mono small ink-3">≈ {events.length * 32}B on-chain payload</div>
          </div>
        </div>
      </div>

      <div className="row between">
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <button className="btn btn-primary" onClick={onNext}>Review & seal <IconArrowRight /></button>
      </div>
    </div>
  );
}

/* ===== STEP 4 ===== */
function Step4({ sealing, sealed, finalHash, onCommit, chain, onBack, onDone, projectName, events }) {
  if (sealed) {
    return (
      <div className="col gap-24">
        <div className="card" style={{ padding: 48, textAlign:'center' }}>
          <div style={{ display:'inline-flex', width: 88, height: 88, borderRadius:'50%', background:'var(--seal)', color:'white', alignItems:'center', justifyContent:'center', marginBottom: 24, fontFamily:'var(--serif)', fontSize: 14 }}>
            SEALED
          </div>
          <h3 className="h2 serif mb-16">Record sealed on {chain === 'polygon' ? 'Polygon' : 'Ethereum'}.</h3>
          <p className="ink-2 mb-32">이 순간부터 <em className="italic serif">{projectName || 'your record'}</em>는 변경 불가능한 시간 증거를 갖습니다.</p>

          <div className="col gap-8 text-center mb-32">
            <div className="tiny">FINAL MERKLE ROOT</div>
            <div className="hash-mono-lg" style={{ fontSize: 20 }}>{finalHash}</div>
          </div>

          <div className="row gap-12" style={{ justifyContent:'center' }}>
            <button className="btn btn-secondary">View on {chain === 'polygon' ? 'PolygonScan' : 'Etherscan'} ↗</button>
            <button className="btn btn-primary" onClick={onDone}>Back to Dashboard</button>
          </div>
        </div>
      </div>
    );
  }

  if (sealing) {
    return (
      <div className="card" style={{ padding: 64, textAlign:'center' }}>
        <div className="eyebrow mb-24">Committing to {chain}</div>
        <div className="hash-mono-lg mb-24" style={{ fontSize: 24 }}>
          <ScrambleHash target={window.makeHash(555)} duration={2200} />
        </div>
        <div className="small ink-3">Building Merkle tree · signing transaction · waiting for block confirmation…</div>
      </div>
    );
  }

  return (
    <div className="col gap-24">
      <div className="card" style={{ padding: 40 }}>
        <h3 className="h3 serif mb-8">Review & seal.</h3>
        <p className="ink-3 small mb-32">아래 요약을 확인한 뒤 커밋하세요. 커밋된 기록은 수정할 수 없습니다.</p>

        <div className="col gap-16">
          <ReviewRow label="Project">{projectName || <span className="ink-3">(no title)</span>}</ReviewRow>
          <ReviewRow label="Events">{events.length} · will be merged into a single Merkle root</ReviewRow>
          <ReviewRow label="Chain"><ChainBadge chain={chain} /></ReviewRow>
          <ReviewRow label="Author"><span className="mono small">creator.eth · 0x8f3A…C21e</span></ReviewRow>
          <ReviewRow label="Certificate">공개 URL이 자동 발급되며, 검색 엔진 인덱싱은 옵션입니다.</ReviewRow>
        </div>
      </div>

      <div className="row between">
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <button className="btn btn-seal btn-lg" onClick={onCommit}>Seal on {chain === 'polygon' ? 'Polygon' : 'Ethereum'}</button>
      </div>
    </div>
  );
}

function ReviewRow({ label, children }) {
  return (
    <div className="row between" style={{ paddingBottom: 16, borderBottom: '1px dashed var(--line-2)' }}>
      <span className="tiny">{label}</span>
      <span style={{ fontSize: 14 }}>{children}</span>
    </div>
  );
}

window.Upload = Upload;
