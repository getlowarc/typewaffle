// The round waffle logo: part of a keyboard, toasted into the pockets.
// Golden for light mode, chocolate for dark. Run `node logos/waffle-logo.mjs`.
import fs from 'node:fs';
import path from 'node:path';
import { GOLD, COCOA, pocket } from './waffle.mjs';

const TILT = 12;
// Each row with where its first key sits, in key widths, as on a real keyboard.
const ROWS = [['1234567', 1.5], ['QWERTYU', 2], ['ASDFGHJ', 2.25], ['ZXCVBNM', 2.75]];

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
      // A bare speck of a letter looks like a crumb, so it needs a fair piece showing.
      const readable = letters && Math.hypot(cx, cy) < inner + size * 0.14;
      parts.push(pocket(cx, cy, size, c, readable && char));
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
