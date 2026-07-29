function Nav({ route, onNavigate }) {
  const w = window.WALLET;
  const link = (id, label) => (
    <a
      className={'nav-link' + (route === id ? ' active' : '')}
      onClick={(e) => { e.preventDefault(); onNavigate(id); }}
      href={'#' + id}
    >{label}</a>
  );
  return (
    <nav className="nav">
      <div className="nav-inner">
        <div className="brand" onClick={() => onNavigate('landing')}>
          <span className="brand-mark">Jervis<em>Box</em></span>
          <span className="brand-tag">Proof of Process</span>
        </div>
        <div className="nav-links">
          {link('dashboard', 'Dashboard')}
          {link('upload', 'New Record')}
          {link('verify', 'Verify')}
          {link('settings', 'Settings')}
          <button className="wallet-chip" onClick={() => onNavigate('settings')}>
            <span className="wallet-dot" />
            <span>{w.ens}</span>
            <span className="ink-4">/</span>
            <span className="ink-4">{w.address}</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
window.Nav = Nav;
