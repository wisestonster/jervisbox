# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

JervisBox ("Proof of Process") is now a working full-stack app: a no-bundler JSX frontend, an
Express + SQLite backend, and a Solidity contract anchoring sealed projects on-chain (Polygon Amoy
testnet by default, or any EVM chain you point it at). It started life as a static design prototype
(see `design_handoff_jervisbox/README.md` for the original screen-by-screen spec, data model, and
design tokens — still the canonical UI/UX reference) and was wired up to real infrastructure in place.

Three parts, three directories:
- **root** (`index.html`, `app.jsx`, `components/`, `pages/`, `data/`) — the frontend. Still plain JSX
  transformed live by Babel Standalone, no bundler, no `package.json` here.
- **`server/`** — Express API + `better-sqlite3` database. Serves the frontend's static files *and*
  `/api/*` on the same origin (one process, one port, no CORS).
- **`contracts/`** — a Hardhat project with `ProofRegistry.sol`, a one-function contract
  (`seal(bytes32 root, bytes calldata meta)`) that the frontend calls directly from the user's own
  wallet. The server never holds a user's private key — it only *verifies* transactions the browser
  already sent, by reading the `Sealed` event back off the chain.

## Running it

Three things need to be running together:

```bash
# 1. A chain — local Hardhat node for dev (no external network needed), or real Amoy later
cd contracts && npm install
npx hardhat node                              # leave running in its own terminal
npm run deploy:localhost                      # deploys + writes CONTRACT_ADDRESS/RPC_URL/CHAIN_ID
                                               # into ../server/.env automatically

# 2. The server (serves the API *and* the static frontend on the same port)
cd server && npm install
cp .env.example .env                          # if deploy:localhost hasn't already created/updated it
npm start                                     # http://localhost:3000
```

**On this machine** the app is served publicly at `https://jervisbox.eldi.co.kr` — Caddy
(`/etc/caddy/Caddyfile`) terminates TLS and reverse-proxies to the Express server on `PORT=8000`
(`server/.env`; the 3000 below is just the code default). Express trusts only loopback proxies
(`trust proxy`), so `req.secure` reflects the original HTTPS request and the session cookie gets
`Secure`. The SIWE sign-in message's domain is `PUBLIC_DOMAIN` (default `jervisbox.eldi.co.kr`) — keep it
matching the public host or MetaMask warns about a domain mismatch.

Then open `http://localhost:3000` and connect a browser wallet. For local dev, import one of the
private keys `hardhat node` prints into MetaMask and add a custom network at `http://127.0.0.1:8545`,
chain id `31337` — that account starts with 10,000 test ETH.

To point at real Polygon Amoy instead of the local chain, see `contracts/README.md` — it's purely an
env-var change (`AMOY_RPC_URL` + `DEPLOYER_PRIVATE_KEY` in `contracts/.env`, then
`npm run deploy:amoy`), no application code changes.

There are no automated tests, no lint config, and no type checker in this repo. Sanity-check backend
changes by hitting `/api/*` directly (see the routes below); sanity-check frontend changes by driving
the actual browser flow — connect wallet → create project → add an event (real file → wallet signs it) →
seal → verify → certificate.

## Architecture

### Frontend (no module system, same as before)

Every `.jsx`/`.js` file is loaded via a `<script type="text/babel" src="...">` tag in `index.html`, in
a fixed order (data → primitives/merkle/wallet → Nav/HashTicker/EventBadge → pages → `app.jsx`).
Cross-file references work by attaching everything to `window` at the bottom of each file
(`Object.assign(window, {...})` or `window.Foo = Foo`). **When adding a new file, add a matching
`<script>` tag to `index.html` in the right position** — nothing is imported/exported normally. `ethers`
(UMD build, from a CDN, same pattern as React/Babel) is now loaded the same way and available as
`window.ethers`.

**Routing** (`app.jsx`): hash-based, no router library. `window.location.hash` is the source of truth,
mirrored to `localStorage['jb.route']`. Simple routes are `landing | dashboard | upload | verify |
settings`; compound routes (`project:<id>`, `certificate:<id>`) parse via `route.split(':')`. The
`certificate` route hides the global `Nav` and must keep working with **no wallet connected** — it's a
public page.

**Wallet/auth** (`components/Wallet.jsx`): `WalletProvider`/`useWallet()` context, mounted in `app.jsx`
alongside `I18nProvider`. Wraps `window.ethereum` (EIP-1193) via `ethers.BrowserProvider`. `connect()`
drives the whole SIWE-style flow: `eth_requestAccounts` → `POST /api/auth/nonce` → `signer.signMessage`
→ `POST /api/auth/verify` → server sets an httpOnly session cookie. `ensureContractNetwork()` prompts
the wallet to switch/add whichever chain id the backend reports via `GET /api/chain` (so the frontend
never hardcodes a chain id/contract address — only the server's `.env` does) — critically, the
`rpcUrls` it hands to `wallet_addEthereumChain` is **`window.location.origin + '/rpc'`**, not the
server's real `RPC_URL`. The wallet runs in the user's own browser, which may only reach this app
through a forwarded/tunneled URL; it can never reach the server's private network address (e.g.
`http://127.0.0.1:8545` means *the user's own machine* from their browser, not the server's). All
chain RPC traffic for the added network is instead relayed through `server/src/routes/rpcProxy.js`
(`POST /rpc`, forwards to `chain.getProvider()`), which rides the same already-reachable origin the
page itself loaded from. Forgetting this and pointing a wallet network at the raw internal RPC URL is
exactly what caused a real "RPC endpoint returned too many errors" failure at the seal step.

**Merkle/hashing** (`components/merkle.js`): each event carries **two separate values**, not one
collapsed hash — an earlier version of this file folded a wallet signature into the stored hash itself
(`keccak256(signature)`), which made it impossible for anyone, even the original author, to later prove
an original file matched, since neither the plain content hash nor the raw signature survived. Current
design:
- `hash` = `keccak256(raw file bytes)` (via `contentHash(file)`, pure JS, no `crypto.subtle`/secure-context
  requirement) — the Merkle leaf / on-chain value. Anyone can reproduce this later from the original
  file alone with no wallet involved — this is what makes "verify with the original video/image" work
  (`pages/Verify.jsx`'s "Verify with a file" button calls `contentHash` client-side and checks the result
  against `/api/verify?hash=`, which already matches individual event hashes, not just the project's
  Merkle root).
- `signature` = `signer.signMessage(hash)`, stored alongside in `events.signature` (nullable — the
  synthetic seal-time `commit` event has none). Proves *who* vouched for that exact hash: anyone can
  `ethers.verifyMessage(hash, signature)` and compare the recovered address to the claimed author,
  without ever needing the private key. `server/src/routes/projects.js`'s `POST /:id/events` re-verifies
  this server-side and rejects a mismatch — never trust a client-submitted signature blindly.

`merkleRoot(leaves)` folds the `hash` values (not signatures) pairwise with `ethers.keccak256`; **this
exact folding algorithm is duplicated in `server/src/chain.js`** so the server can independently
recompute a project's root instead of trusting the client — keep the two in sync if you ever change it.
Note the degenerate case: with exactly one event, `merkleRoot` returns that single leaf unchanged (the
loop never runs), so a project's `finalHash` can equal its one event's `hash` — expected, not a bug.

**i18n** (`data/i18n.js`): unchanged — `I18N` dict keyed by `en`/`ko` via `useI18n()`. Keep both
languages' keys in sync.

**Data**: pages no longer read `window.MOCK_PROJECTS` — every page (`Dashboard`, `ProjectDetail`,
`Upload`, `Verify`, `Certificate`, `Settings`, `HashTicker`) fetches from `/api/*` with
`credentials: 'include'` where auth is required. `data/mock.js` now only keeps `makeHash` (decorative
`ScrambleHash` filler only) and `EVENT_KIND_META` (labels/icons) — there is no more fake project data.

**Styling** (`styles.css`): unchanged from the original prototype — two layers of CSS variables (a raw
palette like `--primary`/`--hairline` and an alias layer like `--seal`/`--verified`/`--line` mapping
onto it), and a spacing utility scale (`.gap-N`, `.mt-N`, `.mb-N`) that doesn't cover every `N` — check
`:root` / the utility block before assuming a class exists.

### Backend (`server/`)

Express app (`src/index.js`) serves the repo root as static files *and* mounts `/api/*` — single
origin, no CORS. `src/db.js` opens `data/jervisbox.sqlite` (gitignored, created on first run) and
applies `src/schema.sql` (users/nonces/projects/events/settings) idempotently on every boot.

- `src/auth.js` — nonce issuance + SIWE-style message verification (`ethers.verifyMessage`) + JWT
  session cookie helpers. `requireAuth` middleware guards project/settings routes;
  `verify`/`certificate` routes stay public on purpose.
- `src/chain.js` — the on-chain half: `merkleRoot()` (see above), `confirmSealedOnChain()` fetches a
  transaction receipt, parses the contract's `Sealed` log, and checks the root + project id (encoded as
  UTF-8 bytes in `meta`) match what's being claimed. Reads `CONTRACT_ADDRESS`/`RPC_URL` from `.env` and
  the ABI from `src/chain/ProofRegistry.abi.json` (written by the contracts deploy script — not
  hand-maintained).
- `src/routes/*` — one file per resource (`auth`, `projects`, `verify`, `certificate`, `settings`,
  `ticker`, `chain`, `rpcProxy`, `faucet`, `explorer`, `admin`). `POST /api/projects/:id/seal` is the key one:
  the **frontend** already sent the real transaction with the user's own wallet; this endpoint just
  recomputes the Merkle root server-side from its own stored events and cross-checks it against the
  on-chain log before marking a project sealed. `GET /api/verify` does the same live on-chain re-check
  on every lookup, not just at seal time. `rpcProxy.js` (mounted at `POST /rpc`, outside `/api`)
  forwards raw JSON-RPC to `chain.getProvider()` — see the Wallet/auth note above for why this exists.
  `faucet.js` (`POST /api/faucet`, auth required, 30s per-wallet cooldown) sends 5 test MATIC from
  `chain.sendFaucetFunds()` — only enabled when `FAUCET_PRIVATE_KEY` is set in `server/.env`, which
  `contracts/scripts/deploy.js` only ever writes for the `localhost` network (Hardhat's publicly-known
  Account #0 key — never do this for `amoy`). The frontend only shows the Faucet button in
  `pages/Settings.jsx` when `GET /api/chain`'s `faucetAvailable` is true. `explorer.js` (public,
  `GET /api/explorer/blocks|block/:number|tx/:hash`) is a minimal built-in block explorer — added
  because this dev environment has no Docker for a real one (Blockscout, etc.). It reads live off
  `chain.getProvider()`/`chain.getContract()` and decodes the `Sealed` event's `meta` back to a UTF-8
  project id for readability. `pages/Explorer.jsx` (routes `explorer`, `block:<n>`, `tx:<hash>`) is the
  frontend for it; the Nav link only shows when `chainConfig.configured` is true. Every "view on-chain"
  action in the app (Upload's sealed screen, `ProjectDetail`'s commit event, `Certificate`, `Verify`'s
  match state) navigates to `tx:<hash>` in this in-app explorer rather than linking out to a public
  explorer like PolygonScan — intentional, since local Hardhat transactions don't exist on any public
  site anyway. `common.viewExplorer` is the shared i18n key for that button label.

**Admin dashboard** (`server/src/routes/admin.js` + `server/src/auth.js`'s `isAdmin`/`requireAdmin`,
`pages/Admin.jsx`, routes `admin` / `adminproject:<id>`): a fixed allowlist, not a DB flag —
`ADMIN_ADDRESSES` in `server/.env` (comma-separated, case-insensitive). Reuses the normal wallet
session; there's no separate admin login. `GET /api/auth/me` and `POST /api/auth/verify` both return
`isAdmin` so `useWallet().isAdmin` is available app-wide without an extra round-trip; the Nav link and
every admin page/route gate on it (client-side for UX, but `requireAdmin` on the server is the real
enforcement — never trust the client-side check alone when adding a new admin endpoint). Read-only:
structured views over `users`/`projects`/`events` (overview counts, all-users, all-projects across
every owner, single-project detail bypassing the normal ownership check) — deliberately **not** a raw
SQL console, to avoid an injection/arbitrary-query surface.

**QR code** (`pages/Certificate.jsx`'s `TxQrCode`): a real, scannable QR — `qrcode-generator` (UMD, CDN,
same loading pattern as React/ethers) generates an SVG client-side encoding
`${origin}/#tx/<txHash>`-equivalent (`${origin}/#tx:<txHash>`), i.e. the exact same in-app explorer URL
the "View in explorer" button navigates to. Clicking the QR in-browser does the same navigation too.
No longer the striped CSS placeholder the original design prototype shipped with.

`server/src/format.js` shapes DB rows into the exact `Project`/`ProofEvent` JSON shape the frontend
expects (see `design_handoff_jervisbox/README.md`'s TS interfaces) — there's no ORM, just hand-written
SQL in each route plus this shared formatter.

### Contracts (`contracts/`)

Hardhat project, `ProofRegistry.sol` is intentionally minimal (one function, one event, no stored
state — the backend is the index). `scripts/deploy.js` deploys and **also** writes
`CONTRACT_ADDRESS`/`RPC_URL`/`CHAIN_ID` into `server/.env` and the ABI into
`server/src/chain/ProofRegistry.abi.json` automatically — never hand-edit those, just redeploy.
**Persistent local chain** (`scripts/persistent-node.js`): on this machine the local chain runs as the
systemd user service `jervisbox-chain` (and the Express server as `jervisbox-server`), both enabled at
boot. Plain `hardhat node` is in-memory only, so the wrapper journals every block's signed raw txs +
timestamp to `contracts/chain-data/journal.jsonl` (gitignored) and, on start, replays them into a fresh
node (genesis time via `JB_GENESIS_TIMESTAMP` → `networks.hardhat.initialDate`) — tx hashes, contract
address, block numbers/timestamps/hashes come back identical, so the DB's stored `tx_hash`es keep
verifying across reboots. Don't start a second `npx hardhat node` on 8545 while the service is up; use
`systemctl --user restart jervisbox-chain`. Not journaled: cheat-code state changes (`hardhat_setBalance`,
`hardhat_setCode`, …) — only real txs survive. To start over on an empty chain, stop the service, move the
journal away, start it, then `npm run deploy:localhost`.

`hardhat.config.js` defines `localhost` (default, no external network) and `amoy` (real testnet, needs
your own `AMOY_RPC_URL`/`DEPLOYER_PRIVATE_KEY` in `contracts/.env`) — switching between them is purely
config, see `contracts/README.md`.

## Conventions to follow when editing

- Route/page components in `pages/` end in `window.PageName = PageName;` — follow the same pattern for
  new pages, and wire them into `app.jsx`'s route dispatch and `index.html`'s script list.
- Keep all `React.useState`/`useEffect` calls unconditional and above any early return in page
  components (a prior version of `ProjectDetail.jsx` broke this — don't reintroduce it).
- All in-app links use `onClick={(e) => { e.preventDefault(); onNavigate(id) }}` with a matching `href`
  — keep that pattern so hash routing keeps working.
- Only hashes ever cross the network from the browser to the server — never add a code path that
  uploads real file contents; that's a deliberate product constraint, not an oversight.
- The server never holds or needs a user's private key. On-chain writes are always signed client-side
  by the connected wallet; the server only reads chain state to verify.
- Sessions are stateless JWTs, not DB-backed — a cookie issued before a DB reset can still decode to a
  valid address with no matching `users`/`settings` row. `requireAuth` (`server/src/auth.js`) backfills
  those rows on every request for this reason; don't add a route that reads/writes a per-wallet table
  without going through `requireAuth` (or otherwise calling `ensureUserRow`) first.
- Page components that fetch on mount (`Dashboard`, `ProjectDetail`, `Settings`) check `res.ok` and keep
  a `loadError` state with a retry button — don't go back to a bare `.catch(() => {})` that leaves the
  page silently blank on failure; that exact pattern caused real, hard-to-diagnose bug reports.
