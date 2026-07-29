# Handoff: JervisBox — Proof of Process

## Overview
JervisBox is a web service that lets AI creators **prove the process** behind their work, not just store the file. For every meaningful step in a creative project — the prompt sent to an LLM, the reference images fed to Midjourney, the After Effects composite a human editor cut by hand, the final render — the app computes a SHA-256 hash locally and commits a Merkle root of those hashes to Ethereum or Polygon. The result is a timestamped, immutable **Certificate of Creative Provenance** with a public URL anyone can verify.

The core UX metaphor is a **lifeline**: each project is a horizontal timeline of hashed events (AI ops in amber, human edits in green, chain commits as ink-black nodes). The dashboard is not a grid of file thumbnails — it is a stack of lifelines. Hashes and timestamps are the visual protagonists, not metadata hidden in tooltips.

## About the Design Files
The files in this bundle are **design references created in HTML** — interactive prototypes showing intended look, layout, motion, and flow. They are **not production code to copy directly**. The intended path is to **recreate these designs in the target codebase's existing environment** (React + a modern stack is the natural fit; Next.js / Remix / Vite + React all work) using the codebase's established components, routing, and state patterns. If no environment exists yet, React + Tailwind (or CSS Modules) + a wallet library (wagmi / RainbowKit) + a hashing helper (SubtleCrypto for SHA-256) is a sensible baseline.

The prototype uses inline React via Babel Standalone for prototyping speed only — do not ship that pattern. Rebuild with a real build pipeline.

## Fidelity
**High-fidelity (hifi).** Colors, typography, spacing, hash-block styling, seal graphics, and micro-interactions (scramble hash, ticker, lifeline hover) are all final. The developer should recreate the UI pixel-perfectly and match the type ramp exactly. Interactions like wallet connection, actual on-chain calls, real file hashing, and Merkle tree construction are **mocked** in the prototype — they need real implementation. Placeholder image slots (striped SVGs labeled "img 1", "still 02", etc.) are intentional stand-ins for user-supplied media.

## Screens / Views

The app is a single-page React app with hash-based routing. Persist the current route to `localStorage` under key `jb.route` so refresh keeps the user in place.

### Routes
| Route hash | Screen |
|---|---|
| `#landing` | Landing (marketing) |
| `#dashboard` | User dashboard |
| `#upload` | New Record / Upload flow (4 steps) |
| `#project:<id>` | Project detail (timeline + inspector) |
| `#certificate:<id>` | Public certificate (no auth) |
| `#verify` | Public verify-a-hash page |
| `#settings` | Settings & wallet |

The **Certificate** route intentionally hides the global Nav — it renders standalone under a black "PUBLIC CERTIFICATE" bar so it feels like a shareable document, not an app screen.

---

### 1. Nav (global, all routes except Certificate)
- Sticky top, `1px solid var(--line)` bottom border, backdrop-blur, semi-transparent paper background.
- Left: brand mark `Jervis` (serif) + `Box` (serif italic, seal color) + eyebrow tag `PROOF OF PROCESS` (mono, 10px, uppercase, 0.16em tracking).
- Right: nav links (`Dashboard`, `New Record`, `Verify`, `Settings`), then a **wallet chip** — pill with green pulse dot + ENS name (`creator.eth`) + shortened address (`0x8f3A…C21e`).
- Active link: `var(--paper-3)` background, ink text. Hover: `var(--paper-2)` background.

### 2. Hash Ticker (top of Landing, Dashboard, Project Detail)
- 30px tall, `var(--paper-2)` background, `1px solid var(--line)` bottom.
- Left label: `◉ Live · Proofs on-chain` (mono, 10px, uppercase, 0.16em tracking) with `var(--paper-3)` background block.
- Right track: continuously scrolling row of recent proofs — each item shows `@user sealed <ProjectName> · 0x1a2b…3c4d · 4s ago`. Animation: `translateX(0 → -50%)` over 90s, linear, infinite. Duplicate the item array once to make the loop seamless.

### 3. Landing (`#landing`)

**Hero (padding: 80px 0 120px)**
- Two-column grid, `1.4fr 1fr`, gap 80px, align-end.
- Left column:
  - Eyebrow: horizontal 40px line + `A creator's ledger · 2026` (mono, 12px, uppercase, 0.24em tracking, seal-2 color).
  - Title: Instrument Serif, `clamp(64px, 10vw, 148px)`, line-height 0.9, letter-spacing -0.03em. Two lines: `Proof isn't a file.` + `<em>It's the process.</em>` (italic, seal-2 color).
  - Subhead: Geist 18px, `var(--ink-2)`, max-width 560px, "JervisBox는 AI 크리에이터가 남긴 프롬프트, 참조 에셋, 사람의 손끝이 들어간 편집까지…"
  - Two CTAs: primary ink button "Start a Record" + arrow icon, secondary "Verify a hash".
- Right column:
  - `.card-flat` at padding 28. Eyebrow `LAST BLOCK · POLYGON`, then a giant scrambling hash (JetBrains Mono, `clamp(20px, 3.5vw, 44px)`, line-height 1.15, word-break break-all). Below a dashed divider: TIMESTAMP (mono) on the left, STATUS (verified badge with green pulse dot) on the right.
  - **Scramble animation**: on each interval (3.2s) generate a new random 66-char hash, then reveal it left-to-right over 2.2s while the un-revealed portion cycles through random hex chars every rAF tick. Component: `<ScrambleHash target={hash} duration={2200} />`.

**Manifesto section (`var(--paper-2)` background, `1px solid var(--line)` top, padding 80px)**
- Two-column grid `1fr 1.6fr`, gap 80px.
- Left: eyebrow `WHY JERVISBOX`, then h2 (Instrument Serif, `clamp(36px,5vw,64px)`) reading `Vimeo는 <em>파일을 담고,</em>` newline `JervisBox는 <em style="color:seal-2">과정을 기록한다.</em>`.
- Right: numbered list (CSS counter, mono `01`/`02`/`03` prefix in seal-2 tint), three items — "프롬프트부터 렌더링, 사람의 손질까지" / "파일은 로컬에, 증거는 온체인에" / "공개 URL 하나면 검증 끝". Each: h4 title + small ink-2 description.

**Anatomy of a proof section (padding 80px)**
- Centered eyebrow + h2 italic serif: "한 프로젝트의 라이프라인".
- Full-width SVG lifeline (viewBox 1200×200): horizontal ink line from x=40 to x=1160 at y=100, then 8 nodes positioned at x=80, 220, 360, 500, 640, 780, 920, 1080. Node label below (mono 10px uppercase), step number above (mono 9px). Nodes colored by actor: AI = seal fill + seal-2 stroke r=7, HUMAN = verified fill r=7, CHAIN = ink fill r=12 (bigger for the final commit).
- Legend row below, centered: three color-dot + label pairs.

**Certificate teaser (padding 80px, top border)**
- Two columns `1fr 1.2fr` gap 64. Left is copy + CTA. Right is a rotated (-1.2deg) mini certificate showing seal, title, hash, chain — hint at the real certificate page.

**Footer**
- Top border, padding 40 0 60. Brand mark + tagline on left, links + version `v0.4 · beta` (mono) on right.

### 4. Dashboard (`#dashboard`)

**Header**
- Eyebrow `LEDGER OF creator.eth`, h2 serif `Your creative <em>record</em>.`, right-aligned primary CTA `+ New Record`.

**Stats strip** (4 columns, gap 24, margin-bottom 48)
- Four `.card-flat` cells (padding 20). Each: tiny label + huge serif number (48px, letter-spacing -0.02em) + small ink-3 sub-caption.
- Cells: `Sealed projects`, `Total events`, `Human edits` (verified green), `AI operations` (seal amber).

**Filter row**
- Segmented control (paper-2 bg, 3px padding, 1px border): `All · 4` / `Sealed · 2` / `In Progress · 1` / `Drafts · 1`. Active pill: paper bg, subtle shadow.
- Right side: tiny caption `Sorted by last activity`.

**Lifeline rows** (stacked, gap 16)
Each row is `.lifeline-card` — 24px 28px padding, 1px `var(--line)` border, radius 10px. Hover: border → `var(--ink-4)`. Structure:
1. **Top row** (between): left side = row of badges (StatusBadge, ChainBadge, tiny `· started YYYY.MM.DD`), title (serif 26px, letter-spacing -0.01em), small ink-3 subtitle. Right side = column, alignitems flex-end: tiny label `FINAL HASH` or `CURRENT STATE`, then mono short hash `0x1a2b3c4d…5e6f7a8b`.
2. **Lifeline track** (60px tall, margin 20 0 8):
   - Dashed 1px line at y=30 across the full width (line-2 color). If sealed, an ink line overlays it from 0 to 100%.
   - Nodes positioned by index: `left: (i / (n-1)) * 100%`, top 24px, translateX(-50%). 12×12 circle, 1.5px paper border, 1px outer color-matched shadow. AI = seal fill, HUMAN = verified fill, COMMIT (final) = 14×14 ink fill.
   - Labels below (mono 9px uppercase, ink-3, translateX -50%) only on first, middle, and last node.
3. **Footer row** (between, top border dashed, padding-top 16): left = row of tiny stats (`X events`, seal-2 `◆ N AI`, verified `◇ N Human`, `· duration`), right = tiny `Open detail →`.

Clicking anywhere on the card navigates to `#project:<id>`.

### 5. Project Detail (`#project:<id>`)

**Breadcrumb**: `Dashboard › <project title>` (tiny mono).

**Header row** (between, align flex-start, margin-bottom 48)
- Left (max-width 640): row of badges (StatusBadge, ChainBadge, tiny date info), h2 serif title, ink-2 subtitle (16px).
- Right: two buttons. If sealed: secondary `Open certificate` + primary `Share URL`. Otherwise: secondary `+ Add event` + seal button `Seal on <chain>`.

**Meta strip** (5 columns, no gaps, share borders — a table-like row)
- Each cell has left/right/top/bottom border 1px `var(--line)`. Padding 20 24. Tiny label + huge serif value (32px). Cells: Events / AI ops (seal) / Human edits (verified) / Duration / Collaborators.

**Two-column layout**: `1.3fr 1fr` gap 48.

Left: **Process Timeline**
- Section header (between): h3 serif `Process Timeline` + tiny `N entries`.
- `.timeline` vertical list with `::before` continuous 1px line at left, and each `.timeline-item` has a 9×9 node marker at left -28px. Node color: default ink outline, `.seal` → seal fill, `.verified` → verified fill.
- Each entry is clickable. Selected entry: paper-2 background, ink-4 left border, transitions 0.15s. Content = the shared **EventBadge** component (see below).

Right: **Inspector**
- Eyebrow `Inspector` + hint tiny `Click any event to inspect its hash & payload.`
- `.card` (padding 28) showing the selected event:
  - Top row: 44×44 rounded glyph tile (color matches actor), then eyebrow + h4 label.
  - Rows (col gap 24): TIMESTAMP (mono 13), ACTOR (badges + model name), FILES BUNDLED (if applicable), SHA-256 (`.hash-block` — mono 12, paper-2 bg, dashed border, word-break break-all, padding 10 12).
  - Then a **payload preview** that varies by event kind:
    - `prompt`: italic ink-2 text in a paper-2 box + tiny meta (tokens, temp, seed).
    - `reference`: 3-col grid of striped placeholders labeled "still 01".."still 06".
    - `image`/`video`: 4-col grid of placeholders labeled "img 1".."img 4", with "+N more in bundle" caption.
    - `edit`: `.file-chip` pills (mono, PSD/AEP/WAV extension in ink weight-600).
    - `commit`: green verify-result box "SEALED ON POLYGON · Block confirmed · gas paid · immutable record" + tx hash + "View on PolygonScan ↗" button.

### 6. Upload Flow (`#upload`) — 4 steps

**Stepper (top)**
- Row of `.stepper-item` pills separated by 40px 1px `var(--line-2)` lines. Each pill: 20px numbered circle + label. States: `active` (ink border, paper bg), `done` (verified green + checkmark circle).
- Steps: `Project` → `Events` → `Chain` → `Seal`.

**Step 1 · Project info** (`.card` padding 40)
- h3 serif `먼저, 프로젝트를 기술해 주세요.` + ink-3 small hint.
- Fields: title input, description textarea, category select + author (mono, readonly, `creator.eth`).
- Footer: `Step 1 of 4` tiny + primary "Continue →" (disabled/40% opacity until title filled).

**Step 2 · Events** (`.card` padding 40)
- h3 serif `창작 과정을 기록합니다.` + hint "각 파일/에셋은 로컬에서 SHA-256으로 해싱됩니다. 파일은 업로드되지 않습니다."
- Right side of header: tiny "N events queued".
- List of already-added events: each `.card-flat` (padding 16) shows a compact EventBadge + right-side `✕` remove button. Below the badge: short hash mono 12.
- Add-event area:
  - Collapsed: `.dropzone` (1.5px dashed border, radius 10, padding 40, center-aligned) with serif 22px `+ Drop files or add an event` and small ink-3 hint.
  - Expanded: `.card` with paper-2 bg. Row of two fields (Type select + Label input), a smaller inner dropzone, and Primary "Compute hash & add" + Ghost "Cancel".
  - **Hashing state**: replaces the form with center-aligned column — tiny label `HASHING · SHA-256`, big ScrambleHash animation (duration 1400), and small "파일을 로컬에서 해싱하는 중…" caption.
- Footer: Ghost `← Back` + Primary `Choose chain →`.

**Step 3 · Chain** (`.card` padding 40)
- Two chain option cards (Polygon, Ethereum). Each: 24px padding, radius 10, border 1px. Selected → `var(--ink)` border, `var(--paper-2)` bg. Contains:
  - Top row: serif 24 chain name + ChainBadge + right-side custom 20px radio dot (ink fill when selected).
  - Small ink-3 description.
  - Dashed top divider then 3 stat cells (mono 14): Est. cost, Confirmation, Class.
- Below cards: `.card-flat` (padding 20) merkle summary — tiny `Merkle summary` label, mono `N leaves → 1 root` + mono ink-3 `≈ 32NB on-chain payload`.

**Step 4 · Seal**
- **Review state**: `.card` padding 40. h3 serif `Review & seal.`. Bulleted review rows (between, dashed bottom border, padding-bottom 16): Project, Events (`N · will be merged into a single Merkle root`), Chain (ChainBadge), Author (mono), Certificate note. Footer buttons: `← Back` + big **seal**-color CTA `Seal on Polygon/Ethereum`.
- **Sealing state**: full-card center-aligned. Eyebrow `COMMITTING TO POLYGON`, big ScrambleHash (24px, duration 2200), caption "Building Merkle tree · signing transaction · waiting for block confirmation…". 2.4s mock delay.
- **Sealed state**: full-card center-aligned. Big 88px circular seal badge saying `SEALED`, h2 serif `Record sealed on Polygon.`, ink-2 line with project name in italic serif, then centered final Merkle root, then two CTAs: secondary `View on PolygonScan ↗` + primary `Back to Dashboard`.

### 7. Certificate (`#certificate:<id>`) — public, no Nav
- Top black bar (ink bg, paper text, padding 10 32): `PUBLIC CERTIFICATE` (tiny) + mono URL `jervisbox.io/c/<id>`, right side buttons `Copy URL` + `Download PDF`.
- Main container: `.container-narrow` (max 880px), padding 60 32 120.
- `.certificate` block: paper bg, 1px line border, 64px 72px padding. Corner accent brackets via `::before` (top-left, no bottom/right border, 40×40 1px ink) and `::after` (bottom-right, same idea inverted).
- Header row (between, flex-start):
  - Left: tiny `CERTIFICATE OF CREATIVE PROVENANCE` + mono `№ JB-2026-00847 · issued by JervisBox`.
  - Right: **circular seal** — 88×88 circle, seal fill, white text. Inside: serif 12 `SEALED`, mono 9 `07·24`. Box-shadow `0 0 0 4px paper, 0 0 0 5px seal` for the ringed stamp effect. Pseudo-element (dashed seal-2 circle, 14px inset, 50% opacity) adds the outer perforation ring.
- Title block (mb 48): serif 64 `<Project Title>` + serif italic 22 ink-3 subtitle.
- Author + date grid (2 cols, gap 32, bottom border 1px line, padding-bottom 32):
  - Left col: tiny `AUTHORED BY` / serif 24 `creator.eth` / mono small ink-3 `0x8f3A…C21e`.
  - Right col: tiny `SEALED ON` / serif 24 formatted date / mono small ink-3 UTC time.
- Hash block (mb 40): tiny `FINAL MERKLE ROOT · SHA-256` + `.hash-mono-lg` (mono 24, break-all).
- Stats row (4 columns, gap 24, bottom border): tiny label + serif 28 value.
- Process summary (mb 40): tiny `PROCESS SUMMARY` label, then a 3-column table `auto 1fr auto`, column-gap 24, row-gap 14:
  - Col 1: mono 11 ink-3 index `01`..`NN`.
  - Col 2: label + (if AI) ink-3 small ` · Model Name`.
  - Col 3: actor badge + short mono hash.
- On-chain record row (grid `1fr 160px`, gap 40, bottom border):
  - Left col: tiny `ON-CHAIN RECORD`, badge row (ChainBadge + verified badge), then Transaction tx hash mono small break-all, then small secondary button `View on PolygonScan ↗`.
  - Right col: **QR code placeholder** — 140×140, layered CSS backgrounds (conic + repeating-conic + linear-gradient checker) with three corner finder squares (32×32, 6px ink border, paper inside) positioned top-left/top-right/bottom-left. This is a stylized placeholder; the developer should replace it with a real QR encoding the certificate URL.
- "How to verify" block: tiny label + 4-line small ink-2 numbered list.
- Sign-off row: serif italic 32 `creator.eth` on left with tiny `SIGNATURE · 0x8f3A…C21e`; right side "issued by" + brand mark `JervisBox` + tiny url.
- Below the certificate: `.card-flat` share strip (padding 20) — URL + 4 secondary small buttons `Copy link` / `Embed` / `Download PDF` / `SVG card`.

### 8. Verify (`#verify`) — public, unauth
- `.container-narrow` layout.
- Header block: eyebrow `VERIFY A PROOF`, h2 serif `해시를 붙여넣으세요.`, ink-2 subhead 16px explaining the flow.
- `.card` padding 32:
  - Field label `HASH TO VERIFY`, mono textarea (min-h 72, 13px, placeholder `0x…  (64 hex chars)`).
  - Footer row: Ghost `Use a sample hash →` on left, Primary `Verify` on right (opacity 0.4 when empty).
- **Checking state**: `.card` padding 32 center-aligned. Eyebrow `SEARCHING LEDGER…` + ScrambleHash of the input, 1.2s.
- **Match state**: `.verify-result.match` — verified-green-tinted bg + verified border. Content:
  - Row: 40×40 green circle with serif `✓` + column with serif 28 `Match found.` + small ink-2 line.
  - Info rows (between): Project (serif 20), Author (mono small), Sealed (mono small UTC), Chain (ChainBadge), Events sealed (`N · X AI, Y human`).
  - Action row: primary small `Open certificate` + secondary small `View on-chain ↗`.
- **No-match state**: `.verify-result.nomatch` — red-tinted bg + danger border. Row: 40×40 danger-color circle with serif dot + serif 24 `No match.` + small ink-2 explanation.
- Below results: **"What Verify does"** — eyebrow + numbered list (h4 title + small ink-3 description × 3): JervisBox 인덱스 조회 / On-chain 크로스체크 / Zero-trust.

### 9. Settings (`#settings`)
- `.container-narrow`. Eyebrow `PREFERENCES`, h2 serif `Settings & wallet.`
- **Wallet card** (`.card` padding 32):
  - Header between: left = tiny `CONNECTED WALLET` + serif 28 `creator.eth` + mono small ink-3 address & balances. Right = column flex-end: verified badge + ghost small `Disconnect`.
  - Dashed divider then row: `.file-chip` `MetaMask · primary` + secondary small `+ Add wallet`.
- **Sealing defaults card**: h4 `Sealing defaults` + 4 SettingRows (h4 + description on left, control on right, dashed bottom divider):
  1. **Default chain** — segmented control `Polygon | Ethereum`.
  2. **Auto-hash on drop** — custom pill toggle (44×24, ink bg when on).
  3. **Auto-seal when idle** — toggle.
  4. **Public index** — toggle.
- **Ledger export card**: 1px danger-tinted border. h4 + small ink-3 blurb + two secondary small buttons (`Export JSON` / `Export PDF`).

---

## Interactions & Behavior

### Global
- **Routing**: hash-based (`window.location.hash`). Reading & writing `localStorage.jb.route` on every route change lets refresh preserve state. Scroll to top on route change. Listen for `hashchange` events too so browser back/forward works.
- **Nav visibility**: hide the global Nav on `#certificate:...` — that page is designed to feel like a shareable document, not an app screen.

### Hash Ticker
- Auto-scrolls indefinitely; CSS animation only, no JS. Duplicate items so the second half seamlessly re-enters after the first half exits.
- Ticker items should include live-updating relative timestamps in production (`4s ago`, `1m ago`) — the mock uses static strings.

### Scramble Hash
- On mount and on every `target` prop change: start rAF loop. Elapsed `t / duration`.
  - Reveal chars from left to right: `revealedCount = floor(elapsed * target.length)`.
  - For each un-revealed position: emit a random hex char.
  - Keep the leading `0x` static.
- At `elapsed >= 1`, snap to `target` and stop.
- Used on Landing hero (auto-refresh every 3.2s), Upload Step 2 hashing state (duration 1400), Upload Step 4 sealing state (duration 2200), Verify checking state (duration 1200).

### Lifeline node hover (Dashboard)
- Not implemented in the prototype but recommended: on hover of a node, show a tooltip with event kind + timestamp + short hash. Popover positioning should stay inside the card.

### Timeline entry click (Project Detail)
- Sets selectedEvent → Inspector re-renders. Selected entry gets `var(--paper-2)` bg + `var(--ink-4)` left border. No animation, just background transition 0.15s.

### Upload flow
- Step 1 → 2 gated by non-empty title.
- Step 2 add-event flow: click dropzone → expand form → fill fields → "Compute hash & add" triggers 1400ms mock hashing state → new event appended, form collapses.
- Remove event: `✕` button, no confirmation (drafts are cheap).
- Step 3 chain selection: click card. Selected state = ink border + paper-2 bg + filled radio dot.
- Step 4 "Seal on X" → 2400ms mock delay → sealed state. Real implementation: build Merkle tree client-side, request wallet signature, submit transaction, poll for confirmation.

### Verify
- `Verify` button: 1400ms mock check → match or no-match state. Real impl: query index API + on-chain cross-check.
- "Use a sample hash →" fills input with the first mock project's finalHash so demos always find a match.

### Toggle (Settings)
- Custom pill: 44×24 rounded 999. Off = `var(--paper-3)` bg. On = `var(--ink)` bg. Thumb: 18×18 white circle, position `left: 3px` off / `left: 23px` on. Transition `left 0.15s`.

---

## State Management

Global state (React context or Zustand/Jotai in production):
- `route: string` — current hash route.
- `wallet: { address, ens, chainDefault }`.
- `projects: Project[]` — user's projects, hydrated from an API on load.
- `settings: { defaultChain, autoHash, autoSeal, publicIndex }`.

Per-route local state:
- **Upload**: `step (1-4)`, `projectName`, `projectDesc`, `events[]`, `chain`, `sealing`, `sealed`, `finalHash`.
- **Project Detail**: `selectedEvent`.
- **Dashboard**: `filter ('all' | 'sealed' | 'in-progress' | 'draft')`.
- **Verify**: `input`, `state ('idle' | 'checking' | 'match' | 'nomatch')`, `matchedProject`.

Data types:
```ts
type EventKind = 'prompt' | 'reference' | 'image' | 'video' | 'audio' | 'edit' | 'commit' | 'license';
type EventActor = 'ai' | 'human' | 'chain';

interface ProofEvent {
  id: string;
  kind: EventKind;
  who: EventActor;
  label: string;
  model?: string;          // e.g. "Midjourney v7"
  count?: number;          // for bundled files
  ts: string;              // ISO
  hash: string;            // "0x" + 64 hex
  payload?: unknown;       // prompt text, file refs, etc. (server-side, never uploaded to chain)
}

interface Project {
  id: string;
  title: string;
  subtitle: string;
  status: 'sealed' | 'in-progress' | 'draft';
  chain: 'ethereum' | 'polygon';
  createdAt: string;
  sealedAt?: string;
  finalHash?: string;      // Merkle root
  txHash?: string;
  events: ProofEvent[];
  stats: {
    events: number;
    humanEdits: number;
    aiOps: number;
    duration: string;
    collaborators: number;
  };
}
```

### Real implementation notes (not in prototype)
- **Local hashing**: use `crypto.subtle.digest('SHA-256', arrayBuffer)`. For large files, hash in streams if you add a Web Worker. Never upload the file.
- **Merkle tree**: build client-side. On-chain payload is just the 32-byte root + a small header (project id, count, chain).
- **Wallet**: wagmi + RainbowKit. Support MetaMask + WalletConnect at minimum. Show ENS if present, else `0x1234…5678`.
- **On-chain**: a minimal `ProofRegistry` contract on Polygon + Ethereum with a single `seal(bytes32 root, bytes calldata meta)` function that emits an event; index this event server-side for the Verify search.
- **Public certificate**: the certificate page must render server-side (or from a static snapshot) so social crawlers get proper OG images. Add OG image generation that composes the seal, title, and hash.
- **QR code**: real QR encoding the certificate URL (e.g. `qrcode` npm). Replace the CSS placeholder.

---

## Design Tokens

### Color (defined as CSS custom properties in `oklch`)
| Token | Value | Purpose |
|---|---|---|
| `--paper` | `oklch(0.985 0.006 85)` | Base warm off-white |
| `--paper-2` | `oklch(0.965 0.008 85)` | Card / muted fill |
| `--paper-3` | `oklch(0.94 0.010 85)` | Emphasized muted fill |
| `--ink` | `oklch(0.20 0.015 60)` | Primary text / primary buttons |
| `--ink-2` | `oklch(0.36 0.015 60)` | Body text |
| `--ink-3` | `oklch(0.55 0.012 60)` | Meta / captions |
| `--ink-4` | `oklch(0.72 0.010 60)` | Placeholder / disabled |
| `--line` | `oklch(0.88 0.010 70)` | Borders |
| `--line-2` | `oklch(0.82 0.012 70)` | Dashed dividers |
| `--seal` | `oklch(0.66 0.16 55)` | Amber seal accent (AI, seal graphic) |
| `--seal-2` | `oklch(0.55 0.17 40)` | Deep amber (italic titles, seal button) |
| `--seal-soft` | `oklch(0.94 0.05 70)` | Amber-tinted fills |
| `--verified` | `oklch(0.55 0.13 155)` | Verified green (Human, sealed status) |
| `--verified-soft` | `oklch(0.93 0.06 155)` | Green-tinted fills |
| `--pending` | `oklch(0.62 0.14 85)` | In-progress dot |
| `--danger` | `oklch(0.55 0.19 25)` | No-match / errors |
| `--eth` | `oklch(0.55 0.06 270)` | Ethereum chain badge |
| `--polygon` | `oklch(0.55 0.20 305)` | Polygon chain badge |

### Typography
| Family | Usage |
|---|---|
| `Instrument Serif` (Google Fonts) | All display headlines; italic used for accent/emphasis. |
| `Geist` (Google Fonts) | UI + body copy (weights 300, 400, 500, 600, 700). |
| `JetBrains Mono` (Google Fonts) | Every hash, timestamp, transaction id, tiny meta labels. **This is a protagonist typeface, not utility.** |

**Type scale** (see `styles.css` for `.h1`/`.h2`/`.h3`/`.h4`/`.small`/`.tiny`/`.eyebrow`):
- `.h1`: serif, `clamp(56px, 8vw, 120px)`, line-height 0.95, tracking -0.02em.
- `.h2`: serif, `clamp(36px, 5vw, 64px)`, line-height 1.02, tracking -0.015em.
- `.h3`: serif, 28px, line-height 1.1, tracking -0.01em.
- `.h4`: 18px, 500 weight, tracking -0.005em.
- Hero title: serif, `clamp(64px, 10vw, 148px)`, line-height 0.9, tracking -0.03em.
- Hash-mono-lg: mono, `clamp(20px, 3.5vw, 44px)`, line-height 1.15, tracking -0.01em, word-break break-all.
- `.eyebrow`: mono 11px, uppercase, letter-spacing 0.14em, ink-3.
- `.small`: 13px, ink-3.
- `.tiny`: mono 11px, ink-3, letter-spacing 0.04em.

### Spacing
Padding utilities `--gap-4/6/8/12/16/20/24/32/48`, margin utilities `mt-8..mt-64`, `mb-8..mb-48`, `py-16/24/48/80`. Follow an 8-point grid.

### Radius
- `--radius: 4px` — badges, small inputs, hash blocks.
- `--radius-lg: 10px` — cards, lifeline cards, dropzone.
- 6px on buttons and inputs.
- 999px on pills (wallet chip, toggle, stepper).

### Shadows
Deliberately minimal — this is a paper design.
- Seg control active pill: `box-shadow: 0 1px 2px rgba(0,0,0,0.04)`.
- Certificate seal ring: `box-shadow: 0 0 0 4px var(--paper), 0 0 0 5px var(--seal)`.
- Toggle thumb: `box-shadow: 0 1px 3px rgba(0,0,0,0.15)`.

### Badges
- `.badge`: 3px 8px padding, radius 4, mono 10px uppercase, letter-spacing 0.06em, 1px `var(--line-2)` border.
- `.badge-verified`: verified border, verified color, verified-soft bg.
- `.badge-seal`: seal border, seal-2 color, seal-soft bg.
- `.badge-ai`: seal-tinted variant.
- `.badge-human`: verified-tinted variant.
- `.badge-eth` / `.badge-polygon`: chain-tinted borders and text, no fill.

---

## Assets

The prototype does **not** ship any raster images. All imagery is:
- **Striped SVG placeholders** (`.placeholder`): 45deg repeating linear gradient of paper-3 lines on paper-2, dashed border. Aspect ratios: default 16/9, `.square` 1/1, `.tall` 3/4. Label centered in mono uppercase (e.g. "still 01").
- **Anatomy lifeline SVG**: inline in `pages/Landing.jsx` (viewBox 1200×200, 8 nodes).
- **Event kind glyphs**: inline SVG in `components/EventBadge.jsx` — one small icon per EventKind (prompt = 3 lines, reference = frame with mountain, image = frame with circle + peaks, video = frame + play flag, audio = speaker, edit = pencil, commit = ringed dot, license = shield). Stroke 1.4, current-color, no fills.
- **Certificate seal**: pure CSS + one dashed pseudo-element ring.
- **QR code**: layered CSS backgrounds + three finder squares as a stylized placeholder — **replace with real QR encoding of the certificate URL** in production.
- **Google Fonts**: Instrument Serif, Geist, JetBrains Mono — loaded from Google Fonts.

The developer should:
- Replace placeholder image slots with actual thumbnails (uploaded content).
- Replace QR placeholder with real QR generation.
- Consider a subtle paper-texture background for the Certificate page (very low opacity noise) if pushing print realism further — currently omitted to keep the aesthetic clean.

---

## Files

The prototype source in this project (each also copied into this handoff folder):
- `index.html` — shell, loads fonts + scripts.
- `styles.css` — all design tokens, layout, components.
- `app.jsx` — hash-based router + route persistence.
- `data/mock.js` — mock projects, ticker items, wallet, event kind meta.
- `components/primitives.jsx` — `ShortHash`, `ScrambleHash`, `ChainBadge`, `StatusBadge`, `IconArrowRight`, `fmtDate`, `fmtTimeUTC`.
- `components/Nav.jsx` — global nav.
- `components/HashTicker.jsx` — scrolling ticker.
- `components/EventBadge.jsx` — event glyph + inline badge (shared across dashboard, timeline, upload, certificate).
- `pages/Landing.jsx` — marketing page.
- `pages/Dashboard.jsx` — lifeline rows + stats.
- `pages/ProjectDetail.jsx` — timeline + inspector.
- `pages/Upload.jsx` — 4-step new-record flow.
- `pages/Certificate.jsx` — public certificate.
- `pages/Verify.jsx` — hash verification page.
- `pages/Settings.jsx` — wallet + defaults.

Open `index.html` in a browser to explore the full flow. All navigation happens via hash routes so you can deep-link into any screen (e.g. `index.html#certificate:p_neon-tokyo`).
