// The README banner and the social card: the name toasted into rows of keys.
// Run `node logos/banner.mjs`.
import fs from 'node:fs';
import path from 'node:path';
import { GOLD, COCOA, pocket } from './waffle.mjs';

const OUT = path.join(import.meta.dirname, '..', '..', '.github', 'images');
// The banner's other keys are toasted less, so the name stands out.
const faint = (c, toast) => ({ ...c, toast });

// Keys running left to right, with the middle of the row at x.
function row(chars, x, y, pitch, c) {
  return [...chars].map((char, i) => pocket(x + (i - (chars.length - 1) / 2) * pitch, y, pitch * 0.78, c, char === ' ' ? null : char)).join('');
}

function banner(c, light) {
  const [w, h, pitch] = [1280, 290, 116];
  const keys = row('1234567890-=', w / 2 + 0.25 * pitch, h / 2 - pitch, pitch, light)
    + row(' TYPEWAFFLE ', w / 2, h / 2, pitch, c)
    + row("ASDFGHJKL;' ", w / 2 + 0.3 * pitch, h / 2 + pitch, pitch, light);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h + 12}"><defs><clipPath id="inside"><rect x="16" y="16" width="${w - 32}" height="${h - 32}" rx="26"/></clipPath></defs><rect y="12" width="${w}" height="${h}" rx="40" fill="${c.crust}"/><rect width="${w}" height="${h}" rx="40" fill="${c.ridge}"/><g clip-path="url(#inside)">${keys}</g></svg>\n`;
}

// 1280 by 640 is the size GitHub asks for.
function card(c) {
  const [w, h, pitch] = [1280, 640, 176];
  const rows = [['          ', 0.5], ['  TYPE  ', -0.25], [' WAFFLE ', 0.25], ['         ', 0.1]];
  const keys = rows.map(([chars, shift], i) => row(chars, w / 2 + shift * pitch, h / 2 + (i - 1.5) * pitch, pitch, c)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${c.ridge}"/>${keys}</svg>\n`;
}

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'banner.svg'), banner(GOLD, faint(GOLD, '#bd7f38')));
fs.writeFileSync(path.join(OUT, 'banner-dark.svg'), banner(COCOA, faint(COCOA, '#6b422a')));
fs.writeFileSync(path.join(import.meta.dirname, 'social-card.svg'), card(GOLD));