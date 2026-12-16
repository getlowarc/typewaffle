import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Session, splitEdges, secondsAt, averageSeconds } from '../public/engine.js';
import { Store, normalize } from '../store.js';

function session(text) {
  const time = { ms: 0 };
  const s = new Session(text, () => time.ms);
  const type = (keys, step = 100) => [...keys].map((k) => { const r = s.type(k); time.ms += step; return r; });
  return { s, time, type };
}

test('a wrong word cannot be left until it is fixed', () => {
  const { s, type } = session('the cat');
  type('teh');
  assert.equal(s.next, 'Backspace');
  assert.deepEqual(type(' '), ['blocked']);
  assert.equal(s.index, 0);
  s.backspace(); s.backspace();
  assert.equal(s.next, 'h');
  type('he ');
  assert.equal(s.index, 1);
  assert.equal(s.mistakes.length, 1);
});

test('space on an unfinished word is refused and counted', () => {
  const { s, type } = session('the cat');
  assert.deepEqual(type('th '), ['good', 'good', 'blocked']);
  assert.equal(s.typed, 'th');
  assert.deepEqual(s.mistakes, [{ at: 2, key: 'e', word: 0 }]);
});

test('an extra letter instead of space counts against space', () => {
  const { s, type } = session('the cat');
  type('thee');
  assert.equal(s.mistakes[0].key, ' ');
  assert.equal(s.next, 'Backspace');
});

test('finishes on the last letter, with the right speed', () => {
  const { s, type } = session('abcde fghi'); // 10 characters, 9 gaps
  type('abcde fghi', 1000);
  assert.ok(s.done);
  assert.equal(s.seconds, 9);
  assert.equal(Math.round(s.wpm * 10) / 10, 13.3);
  assert.equal(s.accuracy, 100);
});

test('projection and pausing', () => {
  const { s, time, type } = session('aaaaa aaaa');
  type('aaaaa', 1000);
  assert.equal(s.projected, 10);
  s.pause();
  time.ms += 60000;
  type(' ');
  assert.ok(s.seconds < 6);
});

test('splits add up to the total time', () => {
  const text = 'the quick brown fox jumps over the lazy dog again and again';
  const { s, type } = session(text);
  type(text, 137);
  const total = s.splits().reduce((sum, x) => sum + x.seconds, 0);
  assert.ok(Math.abs(total - s.seconds) < 0.05);
  assert.equal(splitEdges(text.length).at(-1), text.length);
  assert.equal(splitEdges(3).length, 1);
});

test('estimates', () => {
  assert.equal(secondsAt(300, 60), 60);
  assert.ok(averageSeconds('12345', 50) > averageSeconds('abcde', 50));
});

test('pasted text becomes typeable', () => {
  assert.equal(normalize('“Café” — it’s\n\n  5–6…'), '"Cafe" - it\'s 5-6...');
});

test('corpus is clean, and data survives a restart', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'typing-'));
  const corpus = path.join(import.meta.dirname, '..', 'corpus');
  const store = new Store(dir, corpus);
  assert.equal(new Set(store.corpus.map((p) => p.id)).size, store.corpus.length, 'duplicate titles');
  for (const p of store.corpus) assert.match(p.text, /^[\x21-\x7E]+( [\x21-\x7E]+)*$/, p.id);

  store.addRun({ wpm: 50, seconds: 10 });
  store.savePassage({ theme: 'Mine', title: 'One', text: 'Hello ‘there’' });
  store.saveSettings({ goalWpm: 80, junk: 1 });
  const again = new Store(dir, corpus);
  assert.equal(again.runs.length, 1);
  assert.equal(again.passages[0].text, "Hello 'there'");
  assert.equal(again.settings.goalWpm, 80);
  assert.equal('junk' in again.settings, false);
  assert.throws(() => store.savePassage({ theme: 'x', title: '', text: 'y' }));

  fs.writeFileSync(path.join(dir, 'times.json'), '{broken');
  new Store(dir, corpus);
  assert.ok(fs.readdirSync(dir).some((f) => f.endsWith('.bad')));
  fs.rmSync(dir, { recursive: true });
});
