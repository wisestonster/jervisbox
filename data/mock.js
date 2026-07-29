// Shared constants — real data now comes from the /api/* backend
// (see server/). makeHash is still useful purely for the ScrambleHash
// decorative reveal animation; EVENT_KIND_META drives labels/icons.

const HEX = '0123456789abcdef';
function makeHash(seed) {
  let h = '';
  let s = seed || Date.now();
  for (let i = 0; i < 64; i++) {
    s = (s * 9301 + 49297) % 233280;
    h += HEX[Math.floor((s / 233280) * 16)];
  }
  return '0x' + h;
}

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

Object.assign(window, { EVENT_KIND_META, makeHash });
