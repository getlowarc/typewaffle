// App data, and how a passage gets chosen.
import { COMMON_WORDS, RARE_LETTER_WORDS } from './words.js';

export const state = { corpus: [], passages: [], runs: [], settings: {} };

async function call(method, route, body) {
  const res = await fetch(`/api/${route}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  Object.assign(state, data);
}

export const load = () => call('GET', 'state');
export async function saveRun(run) {
  await call('POST', 'runs', run);
  state.runs.push(run);
}
export const clearRuns = () => call('DELETE', 'runs');
export const savePassage = (passage) => call('POST', 'passages', passage);
export const deletePassage = (id) => call('DELETE', 'passages', { id });
export const openFolder = () => call('POST', 'folder');

export function setSetting(key, value) {
  state.settings[key] = value;
  return call('PUT', 'settings', { [key]: value });
}

const randomOf = (items) => items[Math.floor(Math.random() * items.length)];

function randomWords(pool, count) {
  const words = [];
  while (words.length < count) {
    const word = randomOf(pool);
    if (word !== words.at(-1)) words.push(word);
  }
  return words.join(' ');
}

// The letters missed most across recent runs; the awkward ones until there is history.
function weakLetters() {
  const misses = {};
  for (const run of state.runs.slice(-50)) {
    for (const [key, n] of Object.entries(run.missedKeys ?? {})) {
      if (/[a-z]/i.test(key)) misses[key.toLowerCase()] = (misses[key.toLowerCase()] ?? 0) + n;
    }
  }
  const worst = Object.keys(misses).sort((a, b) => misses[b] - misses[a]).slice(0, 5);
  return worst.length >= 3 ? worst : ['b', 'p', 'q', 'x', 'z'];
}

function weakKeyWords(count) {
  const letters = weakLetters();
  const all = [...COMMON_WORDS, ...RARE_LETTER_WORDS];
  // Draw from each weak letter in turn so a common letter can't crowd out a rare one.
  const pools = letters.map((l) => all.filter((w) => w.includes(l)));
  return Array.from({ length: count }, (_, i) => randomOf(pools[i % pools.length])).sort(() => Math.random() - .5).join(' ');
}

const digits = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('');
const numberGroups = (count) => Array.from({ length: count }, () => digits(2 + Math.floor(Math.random() * 4))).join(' ');

const generated = (theme, title, chars, make) => ({ id: `${theme}/${title}`, theme, title, chars, make });
const GENERATED = [
  generated('Common Words', '10 words', 50, () => randomWords(COMMON_WORDS, 10)),
  generated('Common Words', '25 words', 125, () => randomWords(COMMON_WORDS, 25)),
  generated('Common Words', '50 words', 250, () => randomWords(COMMON_WORDS, 50)),
  generated('Weak Keys', '10 words', 60, () => weakKeyWords(10)),
  generated('Weak Keys', '25 words', 150, () => weakKeyWords(25)),
  generated('Weak Keys', '50 words', 300, () => weakKeyWords(50)),
  generated('Numbers', 'Random Digits, Short', 40, () => numberGroups(9)),
  generated('Numbers', 'Random Digits, Long', 160, () => numberGroups(35)),
];

export const passages = () => [...state.corpus, ...state.passages, ...GENERATED];

// Every theme that holds passages, in alphabetical order.
export const themes = () => [...new Set(passages().map((p) => p.theme))].sort((a, b) => a.localeCompare(b));

export const size = (p) => p.chars ?? p.text.length;
const LENGTHS = { Short: [0, 130], Medium: [130, 220], Long: [220, Infinity] };

// A passage ready to type: generated ones get their text now.
export const open = (p) => ({ ...p, text: p.text ?? p.make() });

// A random passage from the theme, preferring the ones typed least.
// The Random theme leaves out generated passages.
export function pickPassage(theme, not) {
  const themed = passages().filter((p) => (theme === 'Random' ? p.text : p.theme === theme));
  const [min, max] = LENGTHS[state.settings.length] ?? [0, Infinity];
  const sized = themed.filter((p) => size(p) >= min && size(p) < max);
  let pool = sized.length ? sized : themed.length ? themed : state.corpus;
  if (pool.length > 1) pool = pool.filter((p) => p.id !== not);

  const plays = {};
  for (const run of state.runs) plays[run.passage] = (plays[run.passage] ?? 0) + 1;
  const fewest = Math.min(...pool.map((p) => plays[p.id] ?? 0));
  return open(randomOf(pool.filter((p) => (plays[p.id] ?? 0) === fewest)));
}

export const bestWpm = (id) => Math.max(0, ...state.runs.filter((r) => r.passage === id).map((r) => r.wpm));
