// Everything that touches disk: the built-in corpus, and the user's JSON files.
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export const DEFAULT_SETTINGS = {
  mode: null, // null follows Windows until the user picks light or dark
  theme: 'Random',
  goalWpm: 60,
  goalAccuracy: 96,
  averageWpm: 52,
  length: 'Any',
  showStats: true,
  showHands: true,
  keyLabels: true,
  sixKey: 'Right',
  spaceThumb: 'Right',
  keySound: false,
  errorSound: false,
};

// Reduce text to what a US keyboard can type, on one line.
export function normalize(text) {
  return String(text)
    .replace(/[‘’‚′]/g, "'")
    .replace(/[“”„″]/g, '"')
    .replace(/\s*[—―]\s*/g, ' - ')
    .replace(/[‐-–−]/g, '-')
    .replace(/…/g, '...')
    .normalize('NFKD')
    .replace(/\s+/g, ' ')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/ +/g, ' ')
    .trim();
}

export function parseCorpus(source, theme) {
  const passages = [];
  for (const block of source.replace(/\r/g, '').split(/^# /m).slice(1)) {
    const newline = block.indexOf('\n');
    const title = block.slice(0, newline).trim();
    const text = normalize(block.slice(newline));
    if (title && text) passages.push({ id: `${theme}/${title}`, theme, title, text });
  }
  return passages;
}

export function loadCorpus(dir) {
  const passages = [];
  for (const folder of [dir, path.join(dir, 'short')]) {
    for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.txt'))) {
      passages.push(...parseCorpus(fs.readFileSync(path.join(folder, file), 'utf8'), path.basename(file, '.txt')));
    }
  }
  return passages;
}

export class Store {
  constructor(dataDir, corpusDir) {
    this.dir = dataDir;
    fs.mkdirSync(dataDir, { recursive: true });
    this.corpus = loadCorpus(corpusDir);
    this.runs = this.#read('times.json', []);
    this.settings = { ...DEFAULT_SETTINGS, ...this.#read('settings.json', {}) };
    this.passages = this.#read('passages.json', []);
  }

  state() {
    return { corpus: this.corpus, passages: this.passages, runs: this.runs, settings: this.settings };
  }

  addRun(run) {
    if (!run || !Number.isFinite(run.wpm) || !Number.isFinite(run.seconds)) throw new Error('Invalid run');
    this.runs.push(run);
    this.#write('times.json', this.runs);
  }

  clearRuns() {
    this.runs = [];
    this.#write('times.json', this.runs);
  }

  saveSettings(changes) {
    for (const key of Object.keys(DEFAULT_SETTINGS)) {
      if (key in changes) this.settings[key] = changes[key];
    }
    this.#write('settings.json', this.settings);
  }

  savePassage({ id, theme, title, text }) {
    const clean = {
      id: id || `mine/${randomUUID()}`,
      theme: normalize(theme ?? '').slice(0, 40),
      title: normalize(title ?? '').slice(0, 80),
      text: normalize(text ?? '').slice(0, 5000).trim(),
    };
    if (!clean.theme || !clean.title || !clean.text) throw new Error('Invalid passage');
    const index = this.passages.findIndex((p) => p.id === clean.id);
    if (index >= 0) this.passages[index] = clean;
    else this.passages.push(clean);
    this.#write('passages.json', this.passages);
  }

  deletePassage(id) {
    this.passages = this.passages.filter((p) => p.id !== id);
    this.#write('passages.json', this.passages);
  }

  #read(name, fallback) {
    const file = path.join(this.dir, name);
    if (!fs.existsSync(file)) return fallback;
    const source = fs.readFileSync(file, 'utf8');
    try {
      return JSON.parse(source);
    } catch {
      // Keep the unreadable file instead of overwriting someone's history.
      fs.copyFileSync(file, `${file}.${Date.now()}.bad`);
      return fallback;
    }
  }

  // Write beside the file, then swap, so a crash can't leave half a file.
  // OneDrive can briefly lock the target; fall back to writing in place.
  #write(name, value) {
    const file = path.join(this.dir, name);
    const json = JSON.stringify(value, null, 2);
    const temp = `${file}.tmp`;
    fs.writeFileSync(temp, json);
    try {
      fs.renameSync(temp, file);
    } catch {
      fs.writeFileSync(file, json);
      fs.rmSync(temp, { force: true });
    }
  }
}
