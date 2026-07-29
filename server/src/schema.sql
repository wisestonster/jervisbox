CREATE TABLE IF NOT EXISTS users (
  wallet_address TEXT PRIMARY KEY,
  created_at     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS nonces (
  nonce          TEXT PRIMARY KEY,
  wallet_address TEXT NOT NULL,
  expires_at     TEXT NOT NULL,
  used           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS projects (
  id            TEXT PRIMARY KEY,
  owner_wallet  TEXT NOT NULL REFERENCES users(wallet_address),
  title         TEXT NOT NULL,
  subtitle      TEXT,
  category      TEXT,
  status        TEXT NOT NULL DEFAULT 'draft',
  chain         TEXT,
  created_at    TEXT NOT NULL,
  sealed_at     TEXT,
  final_hash    TEXT,
  tx_hash       TEXT
);

CREATE TABLE IF NOT EXISTS events (
  id          TEXT PRIMARY KEY,
  project_id  TEXT NOT NULL REFERENCES projects(id),
  kind        TEXT NOT NULL,
  who         TEXT NOT NULL,
  label       TEXT NOT NULL,
  model       TEXT,
  count       INTEGER,
  ts          TEXT NOT NULL,
  hash        TEXT NOT NULL,
  -- Wallet signature over `hash` (personal_sign). NULL for the synthetic
  -- 'commit' event added at seal time, which isn't a user-signed artifact.
  -- Lets anyone later recover the signer address from (hash, signature) —
  -- via ecrecover — without needing the private key, proving authorship.
  signature   TEXT,
  sort_index  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  wallet_address TEXT PRIMARY KEY REFERENCES users(wallet_address),
  default_chain  TEXT NOT NULL DEFAULT 'polygon',
  auto_hash      INTEGER NOT NULL DEFAULT 1,
  auto_seal      INTEGER NOT NULL DEFAULT 0,
  public_index   INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_events_project ON events(project_id);
CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects(owner_wallet);
