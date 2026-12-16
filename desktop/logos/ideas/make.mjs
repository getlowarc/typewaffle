// Draws every logo version. Run `node logos/make.mjs` after changing one.
import fs from 'node:fs';
import path from 'node:path';

const SIZE = 256;
const BLUE = { back: '#47698a', side: '#2c4660', key: '#f2f5f6', under: '#b3c3d0', down: '#729dc4', downEdge: '#557fa5' };
const LIGHT = { back: '#ccd4ce', side: '#a9b4ac', key: '#fbfcfa', under: '#a3aea6', down: '#47698a', downEdge: '#34526e' };
const DARK = { back: '#1c2124', side: '#101315', key: '#454f55', under: '#0c0e10', down: '#84bb90', downEdge: '#5e966b' };

// angle: clockwise degrees. pitch: key spacing. shift: where the grid sits.
// stagger: how far each row slides, as a fraction of a key. pressed: [column, row].
const VERSIONS = {
  '1-classic': { ...BLUE, angle: 12, pitch: 92, pressed: [[0, 0]] },
  '2-light': { ...LIGHT, angle: 12, pitch: 92, pressed: [[0, 0]] },
  '3-two-down': { ...DARK, angle: 12, pitch: 76, shift: [38, 34], pressed: [[0, 0], [-2, -1]] },
  '4-close-up': { ...BLUE, angle: 14, pitch: 128, shift: [56, 50], pressed: [[-1, 0]] },
  '4-close-up-dark': { back: '#22384c', side: '#0f1b26', key: '#50687d', under: '#16242f', down: '#9cc4e6', downEdge: '#6f9abf', angle: 14, pitch: 128, shift: [56, 50], pressed: [[-1, 0]] },
  '5-staggered': { ...LIGHT, angle: 10, pitch: 84, stagger: 0.3, pressed: [[0, 0], [1, -1]], down2: '#3a7a4b', down2Edge: '#2a5d38' },
  '6-flat': { ...BLUE, angle: 12, pitch: 92, pressed: [[0, 0]], flat: true, key: '#f2f5f6', down: '#729dc4' },
};

function draw(name, v) {
  const gap = v.pitch * 0.12;
  const width = v.pitch - gap;
  const depth = v.flat ? 0 : v.pitch * 0.09;
  const radius = v.pitch * 0.17;
  const [sx, sy] = v.shift ?? [0, 0];
  const n = (x) => Number(x.toFixed(1));
  const rect = (x, y, w, h, r, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"/>`;

  const keys = [];
  for (let row = -4; row <= 4; row++) {
    for (let col = -4; col <= 4; col++) {
      const x = col * v.pitch + sx + row * v.pitch * (v.stagger ?? 0) - width / 2;
      const y = row * v.pitch + sy - width / 2;
      // Leave out keys that never reach the icon.
      const turn = (v.angle * Math.PI) / 180;
      const [cx, cy] = [x + width / 2, y + width / 2];
      const [px, py] = [cx * Math.cos(turn) - cy * Math.sin(turn), cx * Math.sin(turn) + cy * Math.cos(turn)];
      const reach = SIZE / 2 + width * 0.62;
      if (Math.abs(px) > reach || Math.abs(py) > reach) continue;

      const which = v.pressed.findIndex(([c, r]) => c === col && r === row);
      if (which >= 0) {
        const fill = which === 1 && v.down2 ? v.down2 : v.down;
        const edge = which === 1 && v.down2 ? v.down2Edge : v.downEdge;
        // Pressed: sunk into its socket, smaller, with no side showing.
        const inset = width * (v.flat ? 0.11 : 0.06);
        if (!v.flat) keys.push(rect(x, y, width, width, radius, v.side), rect(x + inset, y + inset + depth * 0.3, width - inset * 2, width - inset * 2, radius * 0.85, edge));
        keys.push(rect(x + inset, y + inset + depth * 0.65, width - inset * 2, width - inset * 2 - depth * 0.35, radius * 0.8, fill));
      } else {
        if (depth) keys.push(rect(x, y, width, width, radius, v.under));
        keys.push(rect(x, y - depth * 0.35, width, width - depth * 0.75, radius, v.key));
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}"><defs><clipPath id="edge-${name}"><rect width="${SIZE}" height="${SIZE}" rx="58"/></clipPath></defs><g clip-path="url(#edge-${name})"><rect width="${SIZE}" height="${SIZE}" fill="${v.back}"/><g transform="translate(${SIZE / 2} ${SIZE / 2}) rotate(${v.angle})">${keys.join('')}</g></g></svg>\n`;
}

const svgs = Object.entries(VERSIONS).map(([name, v]) => {
  const svg = draw(name, v);
  fs.writeFileSync(path.join(import.meta.dirname, `${name}.svg`), svg);
  return [name, svg];
});

const sized = (svg, px) => svg.replace('<svg ', `<svg width="${px}" height="${px}" `);
const card = ([name, svg]) => `<figure>${sized(svg, 190)}<div>${sized(svg, 64)}${sized(svg, 32)}${sized(svg, 16)}</div><figcaption>${name.slice(0, 1)}</figcaption></figure>`;
const word = (svg, text) => `<p>${sized(svg, 60)}<span>${text}</span></p>`;
const half = (mode) => `<section class="${mode}"><main>${svgs.filter(([name]) => !name.endsWith('dark')).map(card).join('')}</main><footer>${word(svgs[mode === 'dark' ? 4 : 3][1], 'Keyslant')}${word(svgs[1][1], 'Skewkey')}${word(svgs[0][1], 'Clackwise')}</footer></section>`;
fs.writeFileSync(path.join(import.meta.dirname, 'preview.html'), `<!doctype html><meta charset="utf-8"><title>Logos</title><style>
*{box-sizing:border-box;margin:0}body{font:600 20px 'Segoe UI Variable Display','Segoe UI',sans-serif}
section{padding:34px 40px}.light{background:#e9ece8;color:#272d2b}.dark{background:#22272a;color:#dde2df}
main{display:grid;grid-template-columns:repeat(6,190px);gap:26px;justify-content:center}
figure{display:grid;gap:14px;justify-items:center}figure div{display:flex;gap:14px;align-items:center;height:64px}
footer{display:flex;justify-content:center;gap:70px;padding-top:30px}p{display:flex;align-items:center;gap:16px;font-size:40px;letter-spacing:-.01em}
</style>${half('light')}${half('dark')}`);
