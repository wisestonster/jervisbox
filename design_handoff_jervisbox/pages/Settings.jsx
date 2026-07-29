function Settings({ onNavigate }) {
  const [defaultChain, setDefaultChain] = React.useState(window.WALLET.chainDefault);
  const [autoHash, setAutoHash] = React.useState(true);
  const [autoSeal, setAutoSeal] = React.useState(false);
  const [publicIndex, setPublicIndex] = React.useState(true);

  return (
    <div>
      <div className="container-narrow py-48">
        <div className="mb-48">
          <div className="eyebrow mb-8">Preferences</div>
          <h1 className="h2 serif">Settings & wallet.</h1>
        </div>

        {/* Wallet */}
        <div className="card mb-24" style={{ padding: 32 }}>
          <div className="between mb-24">
            <div>
              <div className="tiny mb-4">CONNECTED WALLET</div>
              <div className="serif" style={{ fontSize: 28 }}>creator.eth</div>
              <div className="mono small mt-4 ink-3">0x8f3A2b4c…F21e · 0.42 ETH · 128 MATIC</div>
            </div>
            <div className="col gap-8" style={{ alignItems:'flex-end' }}>
              <span className="badge badge-verified"><span className="dot-verified" /> Connected</span>
              <button className="btn btn-ghost btn-sm">Disconnect</button>
            </div>
          </div>
          <div className="divider-dashed mt-16" style={{ paddingTop: 16 }} />
          <div className="row gap-8">
            <div className="file-chip" style={{ border:'1px solid var(--line)' }}>
              <span>MetaMask</span>
              <span className="ink-4">· primary</span>
            </div>
            <button className="btn btn-secondary btn-sm">+ Add wallet</button>
          </div>
        </div>

        {/* Defaults */}
        <div className="card mb-24" style={{ padding: 32 }}>
          <div className="h4 mb-24">Sealing defaults</div>

          <div className="col gap-24">
            <SettingRow
              label="Default chain"
              desc="새 프로젝트를 만들 때 미리 선택되는 체인."
            >
              <div className="seg">
                <div className={'seg-item' + (defaultChain === 'polygon' ? ' active' : '')} onClick={() => setDefaultChain('polygon')}>Polygon</div>
                <div className={'seg-item' + (defaultChain === 'ethereum' ? ' active' : '')} onClick={() => setDefaultChain('ethereum')}>Ethereum</div>
              </div>
            </SettingRow>

            <SettingRow
              label="Auto-hash on drop"
              desc="파일이 드롭되는 즉시 로컬에서 해싱합니다. 파일은 전송되지 않아요."
            >
              <Toggle on={autoHash} setOn={setAutoHash} />
            </SettingRow>

            <SettingRow
              label="Auto-seal when idle"
              desc="24시간 편집이 없으면 자동으로 스냅샷을 만들어 커밋합니다."
            >
              <Toggle on={autoSeal} setOn={setAutoSeal} />
            </SettingRow>

            <SettingRow
              label="Public index"
              desc="Certificate URL을 공개하고 Verify 검색 대상에 포함합니다."
            >
              <Toggle on={publicIndex} setOn={setPublicIndex} />
            </SettingRow>
          </div>
        </div>

        {/* Danger */}
        <div className="card" style={{ padding: 32, borderColor:'color-mix(in oklch, var(--danger) 30%, var(--line))' }}>
          <div className="h4 mb-8">Ledger export</div>
          <p className="small ink-3 mb-24">모든 프로젝트의 해시 원장을 JSON 또는 PDF로 다운로드합니다. 원본 파일은 포함되지 않습니다.</p>
          <div className="row gap-8">
            <button className="btn btn-secondary btn-sm">Export JSON</button>
            <button className="btn btn-secondary btn-sm">Export PDF</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingRow({ label, desc, children }) {
  return (
    <div className="row between" style={{ alignItems:'flex-start', paddingBottom: 20, borderBottom:'1px dashed var(--line-2)' }}>
      <div style={{ maxWidth: 460 }}>
        <div className="h4">{label}</div>
        <div className="small ink-3 mt-4">{desc}</div>
      </div>
      <div>{children}</div>
    </div>
  );
}

function Toggle({ on, setOn }) {
  return (
    <button
      onClick={() => setOn(!on)}
      style={{
        width: 44, height: 24,
        borderRadius: 999,
        background: on ? 'var(--ink)' : 'var(--paper-3)',
        border:'none',
        position:'relative',
        cursor:'pointer',
        transition:'background 0.15s',
        padding: 0,
      }}
    >
      <div style={{
        position:'absolute',
        top: 3, left: on ? 23 : 3,
        width: 18, height: 18,
        borderRadius:'50%',
        background: 'var(--paper)',
        transition: 'left 0.15s',
        boxShadow:'0 1px 3px rgba(0,0,0,0.15)',
      }} />
    </button>
  );
}

window.Settings = Settings;
