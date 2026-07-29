// Mock data for JervisBox

const HEX = '0123456789abcdef';
function makeHash(seed) {
  // deterministic-ish
  let h = '';
  let s = seed || Date.now();
  for (let i = 0; i < 64; i++) {
    s = (s * 9301 + 49297) % 233280;
    h += HEX[Math.floor((s / 233280) * 16)];
  }
  return '0x' + h;
}

const MOCK_PROJECTS = [
  {
    id: 'p_neon-tokyo',
    title: 'Neon Tokyo — Short Film',
    subtitle: '3분 AI 단편, Runway + After Effects 하이브리드',
    status: 'sealed',       // sealed | in-progress | draft
    chain: 'polygon',
    createdAt: '2026-07-12T09:14:00Z',
    sealedAt: '2026-07-24T18:02:11Z',
    finalHash: makeHash(101),
    txHash: makeHash(102),
    events: [
      { id:'e1', kind:'prompt',   who:'ai',    label:'Initial concept prompt', model:'GPT-5', ts:'2026-07-12T09:14:00Z', hash: makeHash(1) },
      { id:'e2', kind:'reference',who:'human', label:'Reference: Blade Runner stills (6)', ts:'2026-07-12T10:02:00Z', hash: makeHash(2) },
      { id:'e3', kind:'image',    who:'ai',    label:'Midjourney v7 — key frames', model:'Midjourney v7', ts:'2026-07-13T14:31:00Z', hash: makeHash(3), count: 24 },
      { id:'e4', kind:'video',    who:'ai',    label:'Runway Gen-4 shot renders', model:'Runway Gen-4', ts:'2026-07-15T11:08:00Z', hash: makeHash(4), count: 8 },
      { id:'e5', kind:'edit',     who:'human', label:'AE composite v1 (16 layers)', ts:'2026-07-18T22:47:00Z', hash: makeHash(5) },
      { id:'e6', kind:'audio',    who:'ai',    label:'Suno v4 score + SFX', model:'Suno v4', ts:'2026-07-20T09:15:00Z', hash: makeHash(6) },
      { id:'e7', kind:'edit',     who:'human', label:'Final grade + sound mix', ts:'2026-07-24T17:44:00Z', hash: makeHash(7) },
      { id:'e8', kind:'commit',   who:'chain', label:'Sealed on Polygon', ts:'2026-07-24T18:02:11Z', hash: makeHash(102) },
    ],
    stats: { events: 47, humanEdits: 12, aiOps: 35, duration: '12d 8h', collaborators: 2 },
  },
  {
    id: 'p_moss',
    title: 'Moss — Album cover art',
    subtitle: 'Indie band 5th EP',
    status: 'sealed',
    chain: 'ethereum',
    createdAt: '2026-06-28T13:00:00Z',
    sealedAt: '2026-07-02T19:22:03Z',
    finalHash: makeHash(201),
    txHash: makeHash(202),
    events: [
      { id:'e1', kind:'prompt', who:'ai', label:'Mood board prompt', model:'Claude', ts:'2026-06-28T13:00:00Z', hash: makeHash(21) },
      { id:'e2', kind:'image',  who:'ai', label:'Flux Pro — variants', model:'Flux Pro', ts:'2026-06-29T10:20:00Z', hash: makeHash(22), count: 12 },
      { id:'e3', kind:'edit',   who:'human', label:'PSD retouch + typography', ts:'2026-06-30T21:11:00Z', hash: makeHash(23) },
      { id:'e4', kind:'commit', who:'chain', label:'Sealed on Ethereum', ts:'2026-07-02T19:22:03Z', hash: makeHash(202) },
    ],
    stats: { events: 18, humanEdits: 5, aiOps: 13, duration: '4d 6h', collaborators: 1 },
  },
  {
    id: 'p_ad',
    title: 'Hyundai IONIQ 7 — Spec ad (draft)',
    subtitle: 'Client pitch, WIP',
    status: 'in-progress',
    chain: 'polygon',
    createdAt: '2026-07-25T08:00:00Z',
    events: [
      { id:'e1', kind:'prompt',    who:'ai',    label:'Brief → concept expansion', model:'GPT-5', ts:'2026-07-25T08:00:00Z', hash: makeHash(31) },
      { id:'e2', kind:'reference', who:'human', label:'Client mood deck (12 slides)', ts:'2026-07-25T10:44:00Z', hash: makeHash(32) },
      { id:'e3', kind:'video',     who:'ai',    label:'Sora storyboard renders', model:'Sora 2', ts:'2026-07-26T15:15:00Z', hash: makeHash(33), count: 6 },
      { id:'e4', kind:'edit',      who:'human', label:'Editor cut v0.3', ts:'2026-07-27T23:02:00Z', hash: makeHash(34) },
    ],
    stats: { events: 12, humanEdits: 3, aiOps: 9, duration: '3d ongoing', collaborators: 3 },
  },
  {
    id: 'p_botanica',
    title: 'Botanica — animated loop',
    subtitle: 'Personal experiment',
    status: 'draft',
    chain: 'polygon',
    createdAt: '2026-07-27T20:00:00Z',
    events: [
      { id:'e1', kind:'prompt', who:'ai', label:'Style exploration', model:'Claude', ts:'2026-07-27T20:00:00Z', hash: makeHash(41) },
      { id:'e2', kind:'image',  who:'ai', label:'Ideogram v3 — patterns', model:'Ideogram v3', ts:'2026-07-27T21:30:00Z', hash: makeHash(42), count: 8 },
    ],
    stats: { events: 4, humanEdits: 0, aiOps: 4, duration: '3h ongoing', collaborators: 1 },
  },
];

const RECENT_HASHES = [
  { hash: makeHash(501), user: '@momoka.eth',    project: 'Kyoto Rain', time: '4s ago', chain: 'polygon' },
  { hash: makeHash(502), user: '@atlasvisual',   project: 'Terra Vol.2', time: '17s ago', chain: 'ethereum' },
  { hash: makeHash(503), user: '@studio_paper',  project: 'Client pitch — Q3', time: '31s ago', chain: 'polygon' },
  { hash: makeHash(504), user: '@lune.mp4',      project: 'Loop 043', time: '48s ago', chain: 'polygon' },
  { hash: makeHash(505), user: '@northroom',     project: 'Album trailer', time: '1m ago', chain: 'ethereum' },
  { hash: makeHash(506), user: '@aki.frames',    project: 'Wedding film draft', time: '1m ago', chain: 'polygon' },
  { hash: makeHash(507), user: '@monokrom',      project: 'Cover art', time: '2m ago', chain: 'ethereum' },
  { hash: makeHash(508), user: '@lyra.studio',   project: 'BRAND — spring reel', time: '2m ago', chain: 'polygon' },
];

const WALLET = {
  address: '0x8f3A…C21e',
  ens: 'creator.eth',
  chainDefault: 'polygon',
};

const EVENT_KIND_META = {
  prompt:    { label: 'PROMPT',     glyph: '❝' },
  reference: { label: 'REFERENCE',  glyph: '⤴' },
  image:     { label: 'IMAGE GEN',  glyph: '◆' },
  video:     { label: 'VIDEO GEN',  glyph: '▶' },
  audio:     { label: 'AUDIO GEN',  glyph: '♪' },
  edit:      { label: 'HUMAN EDIT', glyph: '✎' },
  commit:    { label: 'ON-CHAIN',   glyph: '⛓' },
  license:   { label: 'LICENSE',    glyph: '§' },
};

Object.assign(window, { MOCK_PROJECTS, RECENT_HASHES, WALLET, EVENT_KIND_META, makeHash });
