// Draws the waffle logos, each in golden (light) and chocolate (dark).
import fs from 'node:fs';
import path from 'node:path';

const GOLD = { edge: '#c98635', ridge: '#eab45f', shine: '#f6cd85', pocket: '#cf8e3d', deep: '#a9682a', letter: '#fff3d9', syrup: '#7a3d17', syrupDeep: '#55270d', gloss: '#b3672f', butter: '#fbe38e', butterSide: '#dfb94f', butterInk: '#8a5a1c', plate: '#f4ead6', key: '#fff6e2', keySide: '#d9bd8d', keyInk: '#7a4a1b' };
const COCOA = { edge: '#3a2116', ridge: '#7d4f36', shine: '#95644a', pocket: '#58341f', deep: '#3a2013', letter: '#f3dcbc', syrup: '#e39a3c', syrupDeep: '#b36f20', gloss: '#f8c677', butter: '#fbe38e', butterSide: '#d0a640', butterInk: '#6d4415', plate: '#2c211b', key: '#e9d3b1', keySide: '#a98860', keyInk: '#4b2c19' };

// Letters as strokes, so no font is needed. Drawn in a box from -1 to 1.
const LETTERS = {
  W: 'M -1 -.8 L -.5 .8 L 0 -.35 L .5 .8 L 1 -.8',
  A: 'M -.8 .85 L 0 -.85 L .8 .85 M -.5 .28 H .5',
  S: 'M .66 -.55 C .42 -1.02 -.68 -1 -.66 -.42 C -.62 .16 .72 -.12 .7 .44 C .68 1.02 -.5 1 -.74 .5',
  D: 'M -.62 -.85 V .85 H -.12 C 1.02 .85 1.02 -.85 -.12 -.85 Z',
};
const WASD = { '0,-1': 'W', '-1,0': 'A', '0,0': 'S', '1,0': 'D' };

const VERSIONS = {
  'a-syrup': { angle: 12, pitch: 80, shift: [0, 38], style: 'pocket', syrup: ['0,-1'] },
  'b-butter': { angle: 12, pitch: 80, shift: [0, 38], style: 'pocket', butter: ['0,-1'] },
  'c-keycaps': { angle: 12, pitch: 80, shift: [0, 38], style: 'key', syrup: ['0,-1'] },
  'd-round': { angle: 12, pitch: 62, shift: [0, 30], style: 'pocket', round: true, syrup: ['0,-1'] },
  // No letters: the one to use where the icon is tiny.
  'e-tiny': { angle: 14, pitch: 124, shift: [54, 50], style: 'pocket', plain: true, syrup: ['-1,0'] },
};

const n = (x) => Number(x.toFixed(1));
const box = (x, y, w, h, r, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"/>`;
const letter = (char, x, y, s, colour) => `<path d="${LETTERS[char]}" transform="translate(${n(x)} ${n(y)}) scale(${n(s)})" fill="none" stroke="${colour}" stroke-width=".42" stroke-linecap="round" stroke-linejoin="round"/>`;

function draw(id, v, c) {
  const size = v.pitch * 0.76;
  const r = size * 0.2;
  const parts = [];
  for (let row = -3; row <= 3; row++) {
    for (let col = -3; col <= 3; col++) {
      const at = `${col},${row}`;
      const [cx, cy] = [col * v.pitch + v.shift[0], row * v.pitch + v.shift[1]];
      const [x, y] = [cx - size / 2, cy - size / 2];
      const char = v.plain ? null : WASD[at];
      const ink = size * 0.25;

      // Ridge highlight, then the pocket: dark at the top where the wall casts a shadow.
      parts.push(box(x - 2.5, y - 1, size + 5, size + 6, r + 3, c.shine), box(x, y, size, size, r, c.deep));
      if (v.syrup?.includes(at)) {
        parts.push(box(x, y + size * 0.05, size, size * 0.95, r, c.syrupDeep), box(x + size * 0.04, y + size * 0.12, size * 0.92, size * 0.84, r * 0.9, c.syrup));
        parts.push(`<path d="M ${n(x + size * 0.17)} ${n(y + size * 0.42)} Q ${n(x + size * 0.16)} ${n(y + size * 0.25)} ${n(x + size * 0.36)} ${n(y + size * 0.24)}" fill="none" stroke="${c.gloss}" stroke-width="${n(size * 0.075)}" stroke-linecap="round"/>`);
        if (char) parts.push(letter(char, cx, cy + size * 0.06, ink, c.letter));
      } else if (v.butter?.includes(at)) {
        // Butter sits proud of the waffle, turned a touch, melting at one corner.
        parts.push(`<g transform="rotate(-9 ${n(cx)} ${n(cy)})">${box(x - 2, y + 1, size + 4, size + 5, r, c.butterSide)}${box(x - 2, y - 6, size + 4, size + 3, r, c.butter)}${letter(char, cx, cy - 4, ink, c.butterInk)}</g>`);
      } else if (v.style === 'key' && char) {
        parts.push(box(x, y + size * 0.1, size, size * 0.9, r, c.keySide), box(x, y - size * 0.02, size, size * 0.9, r, c.key), letter(char, cx, cy - size * 0.07, ink, c.keyInk));
      } else {
        parts.push(box(x, y + size * 0.1, size, size * 0.9, r, c.pocket));
        if (char) parts.push(letter(char, cx, cy + size * 0.05, ink, c.letter));
      }
    }
  }
  const grid = `<g transform="translate(128 128) rotate(${v.angle})">${parts.join('')}</g>`;
  const clip = v.round ? '<circle cx="128" cy="124" r="112"/>' : '<rect width="256" height="256" rx="58"/>';
  const under = v.round ? `<circle cx="128" cy="134" r="119" fill="${c.edge}"/><circle cx="128" cy="124" r="119" fill="${c.ridge}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><defs><clipPath id="${id}">${clip}</clipPath></defs>${under}<g clip-path="url(#${id})"><rect width="256" height="256" fill="${c.ridge}"/>${grid}</g></svg>\n`;
}

const made = Object.entries(VERSIONS).map(([name, v]) => {
  const pair = { light: draw(`w-${name}`, v, GOLD), dark: draw(`w-${name}-dark`, v, COCOA) };
  fs.writeFileSync(path.join(import.meta.dirname, `waffle-${name}.svg`), pair.light);
  fs.writeFileSync(path.join(import.meta.dirname, `waffle-${name}-dark.svg`), pair.dark);
  return [name, pair];
});

const sized = (svg, px) => svg.replace('<svg ', `<svg width="${px}" height="${px}" `);
const half = (mode) => `<section class="${mode}"><main>${made.map(([name, p]) => `<figure>${sized(p[mode], 210)}<div>${sized(p[mode], 64)}${sized(p[mode], 32)}${sized(p[mode], 16)}</div><figcaption>${name[0].toUpperCase()}</figcaption></figure>`).join('')}</main><p>${sized(made[0][1][mode], 64)}Typefast</p></section>`;
fs.writeFileSync(path.join(import.meta.dirname, 'waffles.html'), `<!doctype html><meta charset="utf-8"><title>Waffles</title><style>
*{box-sizing:border-box;margin:0}body{font:600 20px 'Segoe UI Variable Display','Segoe UI',sans-serif;overflow:hidden}
section{padding:34px 40px 26px}.light{background:#f3ece0;color:#3b2a1d}.dark{background:#241d19;color:#efe3d3}
main{display:grid;grid-template-columns:repeat(5,210px);gap:34px;justify-content:center}
figure{display:grid;gap:12px;justify-items:center}figure div{display:flex;gap:16px;align-items:center;height:64px}
p{display:flex;justify-content:center;align-items:center;gap:18px;font-size:44px;padding-top:18px}
</style>${half('light')}${half('dark')}`);
