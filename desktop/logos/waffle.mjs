// Colors, letters and pockets shared by the logo and the banner.
export const GOLD = { crust: '#bd7a2c', ridge: '#edbb69', pocket: '#d99b48', wall: '#bb7a30', toast: '#844714' };
export const COCOA = { crust: '#4f2d1c', ridge: '#a8744f', pocket: '#8b5a3b', wall: '#693f27', toast: '#391b0d' };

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
  8: 'M 0 -.1 Q -.58 -.1 -.58 -.55 Q -.58 -1 0 -1 Q .58 -1 .58 -.55 Q .58 -.1 0 -.1 Q -.7 -.1 -.7 .45 Q -.7 1 0 1 Q .7 1 .7 .45 Q .7 -.1 0 -.1',
  9: 'M -.5 .85 Q .7 .9 .7 -.3 Q .7 -1 0 -1 Q -.7 -1 -.7 -.38 Q -.7 .2 -.05 .2 Q .55 .2 .7 -.3',
  0: 'M 0 -1 Q .7 -1 .7 0 Q .7 1 0 1 Q -.7 1 -.7 0 Q -.7 -1 0 -1 Z',
  I: 'M 0 -1 V 1 M -.45 -1 H .45 M -.45 1 H .45',
  O: 'M 0 -1 Q .78 -1 .78 0 Q .78 1 0 1 Q -.78 1 -.78 0 Q -.78 -1 0 -1 Z',
  P: 'M -.65 1 V -1 H .05 Q .7 -1 .7 -.42 Q .7 .16 .05 .16 H -.65',
  K: 'M -.65 -1 V 1 M .68 -1 L -.65 .25 M -.1 -.25 L .72 1',
  L: 'M -.55 -1 V 1 H .68',
  '-': 'M -.5 0 H .5',
  '=': 'M -.6 -.35 H .6 M -.6 .35 H .6',
  ';': 'M 0 -.4 V -.39 M .05 .55 L -.15 1',
  "'": 'M 0 -1 V -.5',
  ',': 'M .05 .6 L -.15 1.05',
  '.': 'M 0 .9 V .91',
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

export const n = (x) => Number(x.toFixed(2));
const box = (x, y, w, h, r, fill) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(r)}" fill="${fill}"/>`;

// One pocket with its middle at (x, y). Leave out char for an empty one.
export function pocket(x, y, size, c, char) {
  const letter = char && `<path d="${GLYPHS[char]}" transform="translate(${n(x)} ${n(y + size * 0.045)}) scale(${n(size * 0.245)})" fill="none" stroke="${c.toast}" stroke-width=".5" stroke-linecap="round" stroke-linejoin="round"/>`;
  return box(x - size / 2, y - size / 2, size, size, size * 0.17, c.wall)
    + box(x - size / 2, y - size / 2 + size * 0.09, size, size * 0.91, size * 0.17, c.pocket)
    + (letter || '');
}
