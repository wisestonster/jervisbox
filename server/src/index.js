require('dotenv').config({ path: __dirname + '/../.env' });

const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');

const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const verifyRoutes = require('./routes/verify');
const certificateRoutes = require('./routes/certificate');
const settingsRoutes = require('./routes/settings');
const tickerRoutes = require('./routes/ticker');
const chainRoutes = require('./routes/chain');
const rpcProxyRoutes = require('./routes/rpcProxy');
const faucetRoutes = require('./routes/faucet');
const explorerRoutes = require('./routes/explorer');
const adminRoutes = require('./routes/admin');
const chain = require('./chain');

const app = express();
// Public traffic arrives through Caddy on the same machine (TLS terminated
// there). Trusting only loopback proxies makes req.secure/req.protocol reflect
// the original HTTPS request without letting outside clients spoof
// X-Forwarded-* headers.
app.set('trust proxy', 'loopback');
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/verify', verifyRoutes);
app.use('/api/certificate', certificateRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/ticker', tickerRoutes);
app.use('/api/chain', chainRoutes);
app.use('/api/faucet', faucetRoutes);
app.use('/api/explorer', explorerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/rpc', rpcProxyRoutes);

// Short public certificate URL — this is the address the Certificate page's
// "Copy URL" / "Embed" / SVG card hand out. Hands off to the hash route the
// SPA actually understands. Public on purpose, same as /api/certificate.
app.get('/c/:id', (req, res) => {
  res.redirect(302, `/#certificate:${encodeURIComponent(req.params.id)}`);
});

// Serves the existing static frontend (index.html, app.jsx, styles.css,
// components/, pages/, data/) from the repo root — one origin, no CORS.
const staticRoot = path.join(__dirname, '..', '..');
app.use(express.static(staticRoot));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`JervisBox server listening on http://localhost:${PORT}`);
  console.log(
    chain.isConfigured()
      ? `Chain: configured (contract ${process.env.CONTRACT_ADDRESS})`
      : 'Chain: NOT configured — deploy the contract in ../contracts to enable sealing/verification.'
  );
});
