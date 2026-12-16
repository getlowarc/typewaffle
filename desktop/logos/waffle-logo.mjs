// The round waffle logo: part of a keyboard, toasted into the pockets.
// Golden for light mode, chocolate for dark. Run `node logos/waffle-logo.mjs`.
import fs from 'node:fs';
import path from 'node:path';

const GOLD = { crust: '#bd7a2c', ridge: '#edbb69', pocket: '#d99b48', wall: '#bb7a30', toast: '#844714' };
const COCOA = { crust: '#4f2d1c', ridge: '#a8744f', pocket: '#8b5a3b', wall: '#693f27', toast: '#391b0d' };

const TILT = 12;
// Each row with where its first key sits, in key widths, as on a real keyboard.
const ROWS = [['1234567', 1.5], ['QWERTYU', 2], ['ASDFGHJ', 2.25], ['ZXCVBNM', 2.75]];

// Block letters as strokes in a box from -1 to 1. Straight stems and flat bars,
// so every letter plainly sits at the same angle as its pocket.
const GLYPHS = {
  1: 'M -.5 -.6 L .05 -1 V 1 M -.5 1 H .6',
  2: 'M -.65 -.55 Q -.6 -1 0 -1 Q .65 -1 .65 -.45 Q .65 -.1 .2 .3 L -.65 1 H .7',
  3: 'M -.6 -1 H .6 L 0 -.2 Q .68 -.2 .68 .4 Q .68 1 0 1 Q -.5 1 -.68 .65',
  4: 'M .35 1 V -1 L -.75 .45 H .75',
  5: 'M .6 -1 H -.5 L -.6 -.15 Q -.3 -.35 .05 -.35 Q .68 -.3 .68 .32 Q .68 1 0 1 Q -.5 1 -.7 .65',
  6: 'M .5 -.85 Q -.7 -.9 -.7 .3 Q -.7 1 0 1 Q .7 1 .7 .38 Q .7 -.2 .05 -.2 Q -.55 -.2 -.7 .3',
  7: 'M -.65 -1 H .65 L -.2 1',
  T: 'M -.75 -1 H .75 M 0 -1 V 1',
  Y: 'M -.75 -1 L 0 0 L .75 -1 M 0 0 V 1',
  U: 'M -.7 -1 V .3 Q -.7 1 0 1 Q .7 1 .7 .3 V -1',
  G: 'M .7 -.6 Q .5 -1 0 -1 Q -.75 -1 -.75 0 Q -.75 1 0 1 Q .72 1 .72 .1 H .15',
  H: 'M -.68 -1 V 1 M .68 -1 V 1 M -.68 0 H .68',
  J: 'M .5 -1 V .35 Q .5 1 -.1 1 Q -.6 1 -.68 .5',
  B: 'M -.62 -1 V 1 H .05 Q .7 1 .7 .47 Q .7 -.05 .05 -.05 H -.62 M .05 -.05 Q .58 -.05 .58 -.52 Q .58 -1 .05 -1 H -.62',
  N: 'M -.7 1 V -1 L .7 1 V -1',
  M: 'M -.88 1 V -1 L 0 .3 L .88 -1 V 1',
  Q: 'M 0 -1 Q .78 -1 .78 0 Q .78 1 0 1 Q -.78 1 -.78 0 Q -.78 -1 0 -1 Z M .25 .45 L .8 1.05',
  W: 'M -.95 -1 L -.5 1 L 0 -.35 L .5 1 L .95 -1',
  E: 'M .62 -1 H -.6 V 1 H .62 M -.6 0 H .45',
  R: 'M -.65 1 V -1 H .05 Q .68 -1 .68 -.45 Q .68 .1 .05 .1 H -.65 M .1 .1 L .72 1',
  A: 'M -.78 1 L 0 -1 L .78 1 M -.48 .35 H .48',
  S: 'M .65 -.6 Q .55 -1 0 -1 Q -.65 -1 -.65 -.5 Q -.65 -.08 0 0 Q .68 .08 .68 .5 Q .68 1 0 1 Q -.6 1 -.7 .58',
  D: 'M -.65 -1 V 1 H -.1 Q .75 1 .75 0 Q .75 -1 -.1 -1 Z',
  F: 'M .62 -1 H -.6 V 1 M -.6 0 H .42',
  Z: 'M -.65 -1 H .65 L -.65 1 H .68',
  X: 'M -.7 -1 L .7 1 M .7 -1 L -.7 1',
  C: 'M .7 -.55 Q .5 -1 0 -1 Q -.75 -1 -.75 0 Q -.75 1 0 1 Q .5 1 .7 .55',
  V: 'M -.8 -1 L 0 1 L .8 -1',
};

const n = (x) => Number(x.toFixed(2));
const box = (x, y, w, h, r, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"/>`;

// center: the spot on the keyboard in the middle of the waffle, as [key widths, row].
// letters: false gives the plain waffle for very small sizes.
function draw(id, c, { pitch, center, letters = true }) {
  const size = pitch * 0.78;
  const inner = 113; // pockets stop here, leaving a rim
  const parts = [];
  ROWS.forEach(([chars, start], row) => {
    [...chars].forEach((char, i) => {
      const cx = (start + i - center[0]) * pitch;
      const cy = (row - center[1]) * pitch;
      // Skip pockets with next to nothing showing.
      if (Math.hypot(Math.max(0, Math.abs(cx) - size / 2), Math.max(0, Math.abs(cy) - size / 2)) > inner - 5) return;
      parts.push(box(cx - size / 2, cy - size / 2, size, size, size * 0.17, c.wall));
      parts.push(box(cx - size / 2, cy - size / 2 + size * 0.09, size, size * 0.91, size * 0.17, c.pocket));
      // A bare speck of a letter looks like a crumb, so it needs a fair piece showing.
      if (letters && Math.hypot(cx, cy) < inner + size * 0.14) parts.push(`<path d="${GLYPHS[char]}" transform="translate(${n(cx)} ${n(cy + size * 0.045)}) scale(${n(size * 0.245)})" fill="none" stroke="${c.toast}" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round"/>`);
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><clipPath id="${id}"><circle cx="128" cy="124" r="${inner}"/></clipPath></defs><circle cx="128" cy="133" r="122" fill="${c.crust}"/><circle cx="128" cy="124" r="122" fill="${c.ridge}"/><g clip-path="url(#${id})"><g transform="translate(128 124) rotate(${TILT})">${parts.join('')}</g></g></svg>\n`;
}

const LOGOS = { logo: { pitch: 51, center: [4.17, 1.47] }, 'logo-small': { pitch: 72, center: [4.12, 1.5], letters: false } };
const svgs = {};
for (const [name, options] of Object.entries(LOGOS)) {
  svgs[name] = { light: draw(name, GOLD, options), dark: draw(`${name}-dark`, COCOA, options) };
  fs.writeFileSync(path.join(import.meta.dirname, `${name}.svg`), svgs[name].light);
  fs.writeFileSync(path.join(import.meta.dirname, `${name}-dark.svg`), svgs[name].dark);
}

// The app uses the same files.
const APP = path.join(import.meta.dirname, '..', 'public');
for (const mode of ['light', 'dark']) {
  const suffix = mode === 'dark' ? '-dark' : '';
  fs.writeFileSync(path.join(APP, `logo${suffix}.svg`), svgs.logo[mode]);
  fs.writeFileSync(path.join(APP, `icon${suffix}.svg`), svgs['logo-small'][mode]);
}

const sized = (svg, px) => svg.replace('<svg ', `<svg width="${px}" height="${px}" `);
const half = (mode) => `<section class="${mode}">${sized(svgs.logo[mode], 440)}<div>${[128, 64, 48].map((px) => sized(svgs.logo[mode], px)).join('')}</div><div>${[48, 32, 16].map((px) => sized(svgs['logo-small'][mode], px)).join('')}</div></section>`;
fs.writeFileSync(path.join(import.meta.dirname, 'logo.html'), `<!doctype html><meta charset="utf-8"><title>Logo</title><style>*{margin:0;box-sizing:border-box}body{display:flex;overflow:hidden}section{flex:1;display:grid;gap:26px;justify-items:center;padding:40px;height:100vh;align-content:start}.light{background:#f3ece0}.dark{background:#241d19}div{display:flex;gap:26px;align-items:center}</style>${half('light')}${half('dark')}`);
