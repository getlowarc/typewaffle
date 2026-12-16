// Typing rules and timing math. No DOM in here.

const EXTRA_LETTERS = 6;

export class Session {
  constructor(text, now = () => performance.now()) {
    this.text = text;
    this.words = text.split(' ');
    this.starts = [];
    this.words.reduce((at, word) => (this.starts.push(at), at + word.length + 1), 0);
    this.now = now;
    this.index = 0;
    this.typed = '';
    this.correct = 0;
    this.mistakes = [];
    this.charTimes = new Array(text.length).fill(0);
    this.startedAt = null;
    this.pausedAt = null;
    this.endedAt = null;
  }

  get word() { return this.words[this.index]; }
  get done() { return this.endedAt !== null; }

  // Letters typed correctly before the first wrong one.
  get good() {
    let i = 0;
    while (i < this.typed.length && this.typed[i] === this.word[i]) i++;
    return i;
  }

  get broken() { return this.good < this.typed.length; }
  get position() { return this.starts[this.index] + this.good; }

  // What the typist should press now: a character, or 'Backspace'.
  get next() {
    if (this.done) return null;
    if (this.broken) return 'Backspace';
    return this.word[this.typed.length] ?? ' ';
  }

  get seconds() {
    if (this.startedAt === null) return 0;
    return ((this.endedAt ?? this.pausedAt ?? this.now()) - this.startedAt) / 1000;
  }

  pause() {
    if (this.startedAt !== null && !this.done) this.pausedAt ??= this.now();
  }

  #tick() {
    if (this.startedAt === null) this.startedAt = this.now();
    if (this.pausedAt !== null) {
      this.startedAt += this.now() - this.pausedAt;
      this.pausedAt = null;
    }
  }

  // Returns 'good', 'bad', 'blocked' (space refused) or 'ignored'.
  type(char) {
    if (this.done) return 'ignored';
    const expected = this.next;

    if (expected === 'Backspace') {
      if (char === ' ') return 'blocked';
      if (this.typed.length < this.word.length + EXTRA_LETTERS) this.typed += char;
      return 'bad'; // already counted when the word first went wrong
    }
    if (char === ' ' && expected !== ' ' && this.typed === '') return 'ignored';

    this.#tick();
    const at = this.position;

    if (char !== expected) {
      this.mistakes.push({ at, key: expected, word: this.index });
      if (char === ' ') return 'blocked';
      this.typed += char;
      return 'bad';
    }

    this.correct++;
    this.charTimes[at] = this.seconds;
    if (char === ' ') {
      this.index++;
      this.typed = '';
    } else {
      this.typed += char;
      if (at === this.text.length - 1) this.endedAt = this.now();
    }
    return 'good';
  }

  backspace(wholeWord = false) {
    if (!this.done) this.typed = wholeWord ? '' : this.typed.slice(0, -1);
  }

  get accuracy() {
    const total = this.correct + this.mistakes.length;
    return total ? (this.correct / total) * 100 : 100;
  }

  get wpm() {
    const chars = this.done ? this.text.length : this.position;
    return this.seconds > 0 ? wpm(chars, this.seconds) : 0;
  }

  // Finishing time for the whole passage if the current pace holds.
  get projected() {
    if (this.done) return this.seconds;
    return this.position > 0 && this.seconds > 1 ? (this.seconds * this.text.length) / this.position : null;
  }

  result() {
    const keys = {};
    for (const { key } of this.mistakes) keys[key] = (keys[key] ?? 0) + 1;
    return {
      wpm: round(this.wpm),
      accuracy: round(this.accuracy),
      seconds: round(this.seconds, 2),
      characters: this.text.length,
      words: this.words.length,
      mistakes: this.mistakes.length,
      missedKeys: keys,
      missedWords: [...new Set(this.mistakes.map((m) => this.words[m.word]))],
      splits: this.splits(),
    };
  }

  // The passage cut into equal runs of characters, each timed.
  splits() {
    const edges = splitEdges(this.text.length);
    let last = 0;
    return edges.map((end, i) => {
      const time = this.charTimes[end - 1];
      const seconds = round(time - last, 2);
      last = time;
      const start = edges[i - 1] ?? 0;
      return { seconds, mistakes: this.mistakes.filter((m) => m.at >= start && m.at < end).length };
    });
  }
}

export function splitEdges(length) {
  const count = Math.max(1, Math.min(10, Math.round(length / 12)));
  return Array.from({ length: count }, (_, i) => Math.round((length * (i + 1)) / count));
}

export const wpm = (chars, seconds) => (chars / 5) / (seconds / 60);
export const secondsAt = (chars, speed) => (chars / 5 / speed) * 60;

// Capitals, digits and symbols cost an average typist more than plain letters.
export function averageSeconds(text, speed) {
  let effort = 0;
  for (const c of text) effort += /[a-z ]/.test(c) ? 1 : /[.,']/.test(c) ? 1.15 : 1.6;
  return secondsAt(effort, speed);
}

export function round(n, places = 1) {
  return Math.round(n * 10 ** places) / 10 ** places;
}

export function clock(seconds) {
  if (seconds === null || !Number.isFinite(seconds)) return '-';
  const s = Math.round(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
