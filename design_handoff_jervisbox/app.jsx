// Root router

const ROUTES = ['landing', 'dashboard', 'upload', 'verify', 'settings']; // simple ones
// project detail: 'project:<id>'
// certificate:   'certificate:<id>'

function App() {
  const [route, setRoute] = React.useState(() => {
    const hash = window.location.hash.slice(1);
    if (hash) return hash;
    try { return localStorage.getItem('jb.route') || 'landing'; } catch (e) { return 'landing'; }
  });

  React.useEffect(() => {
    try { localStorage.setItem('jb.route', route); } catch (e) {}
    window.location.hash = route;
    window.scrollTo(0, 0);
  }, [route]);

  React.useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.slice(1);
      if (h && h !== route) setRoute(h);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [route]);

  const navigate = (r) => setRoute(r);

  // Parse compound routes
  let page = null;
  const [base, arg] = route.split(':');
  const showNav = base !== 'certificate';

  if (base === 'landing') page = <Landing onNavigate={navigate} />;
  else if (base === 'dashboard') page = <Dashboard onNavigate={navigate} />;
  else if (base === 'upload') page = <Upload onNavigate={navigate} />;
  else if (base === 'verify') page = <Verify onNavigate={navigate} />;
  else if (base === 'settings') page = <Settings onNavigate={navigate} />;
  else if (base === 'project') page = <ProjectDetail projectId={arg} onNavigate={navigate} />;
  else if (base === 'certificate') page = <Certificate projectId={arg} onNavigate={navigate} />;
  else page = <Landing onNavigate={navigate} />;

  return (
    <div className="app-shell" data-screen-label={base}>
      {showNav && <Nav route={base} onNavigate={navigate} />}
      {page}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
