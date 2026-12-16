import { el, header, button, stat, segmented, toolbar } from '../ui.js';
import { state, setSetting, pickPassage, open } from '../state.js';
import { clock, round, secondsAt, splitEdges, wpm } from '../engine.js';
import { chart } from '../chart.js';
import { passagePicker } from './passage-picker.js';
import { go } from '../app.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function splitChart(run, text) {
  const edges = splitEdges(text.length);
  const goal = secondsAt(text.length / edges.length, run.goalWpm);
  let elapsed = 0;
  return chart({
    kind: 'bar', unit: 's', name: 'Split times in seconds', goal, goalLabel: `Goal ${goal.toFixed(1)}s`,
    format: (v) => v.toFixed(1),
    points: run.splits.map(({ seconds, mistakes }, i) => {
      const start = edges[i - 1] ?? 0;
      elapsed += seconds;
      return {
        value: seconds, label: String(i + 1), tone: seconds <= goal ? 'good' : 'bad',
        tip: [
          `${seconds.toFixed(1)}s`,
          `${Math.round(wpm(edges[i] - start, seconds || 0.01))} WPM`,
          `${clock(elapsed)} total`,
          plural(mistakes, 'mistake'),
          text.slice(start, edges[i]).trim(),
        ],
      };
    }),
  });
}

function historyChart(run) {
  const runs = state.runs.slice(-40);
  return chart({
    kind: 'line', name: 'Words per minute over time', goal: run.goalWpm, goalLabel: `Goal ${run.goalWpm}`,
    format: (v) => String(Math.round(v)),
    points: runs.map((r, i) => ({
      value: r.wpm, label: String(state.runs.length - runs.length + i + 1), tone: r.wpm >= run.goalWpm ? 'good' : 'bad',
      tip: [`${Math.round(r.wpm)} WPM`, `${Math.floor(r.accuracy)}% accuracy`, r.title, new Date(r.date).toLocaleDateString()],
    })),
  });
}

export function results({ passage, run }) {
  const { settings, runs } = state;
  const tone = (good) => (good ? 'good' : 'bad');
  const earlier = runs.filter((r) => r.passage === run.passage && r.date !== run.date);
  const best = Math.max(run.wpm, ...earlier.map((r) => r.wpm));
  const recent = runs.slice(-10);
  const splits = run.splits.map((s) => s.seconds);
  const missed = Object.entries(run.missedKeys).sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([key]) => (key === ' ' ? 'Space' : key)).join('  ');

  const play = (chosen) => go('typing', { passage: chosen, back: () => go('results', { passage, run }) });
  const restart = () => play(passage);
  const next = () => play(pickPassage(settings.theme, passage.id));
  const pick = () => passagePicker({
    theme: passage.theme,
    id: passage.id,
    onPick: (chosen) => {
      if (settings.theme !== 'Random') setSetting('theme', chosen.theme);
      play(open(chosen));
    },
  });
  const practice = () => {
    const pool = [...run.missedWords].sort(() => Math.random() - .5);
    const text = Array.from({ length: Math.max(8, pool.length * 3) }, (_, i) => pool[i % pool.length]).join(' ');
    play({ id: 'Missed Words', theme: 'Missed Words', title: 'Missed Words', text });
  };

  const graph = el('div', { class: 'panel' });
  const showGraph = (view) => graph.replaceChildren(
    el('div', {}, segmented({ label: 'Graph', options: ['Splits', 'History'], value: view, onChange: showGraph })),
    view === 'Splits' ? splitChart(run, passage.text) : historyChart(run));
  showGraph('Splits');

  // No shortcut on Space: people often type one after the last word.
  const onKey = (e) => {
    if (document.querySelector('dialog')) return;
    if (e.key === 'Enter' && !e.target.closest('button')) next();
    else if (e.key === 'Tab' && e.target === document.body) restart();
    else if (e.key === 'Escape') go('menu');
    else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', onKey);

  return {
    node: el('main', { class: 'screen' },
      header({ title: passage.title }),
      el('div', { class: 'results' },
        graph,
        el('div', { class: 'panel' },
          stat('WPM', String(Math.round(run.wpm)), tone(run.wpm >= run.goalWpm), 'hero'),
          el('div', { class: 'stat-grid' },
            stat('Accuracy', `${round(run.accuracy)}%`, tone(run.accuracy >= settings.goalAccuracy)),
            stat('Mistakes', String(run.mistakes)),
            stat('Time', clock(run.seconds), tone(run.seconds <= run.goalSeconds)),
            stat('Goal time', clock(run.goalSeconds)),
            stat('Average typist', clock(run.averageSeconds)),
            stat('Passage best', `${Math.round(best)} WPM`),
            stat('Fastest split', `${Math.min(...splits).toFixed(1)}s`),
            stat('Slowest split', `${Math.max(...splits).toFixed(1)}s`),
            stat('Last 10 average', `${Math.round(recent.reduce((sum, r) => sum + r.wpm, 0) / Math.max(1, recent.length))} WPM`),
            missed && stat('Missed keys', missed)))),
      toolbar(
        button({ label: 'New', icon: 'next', kind: 'primary', onClick: next }),
        button({ label: 'Restart', icon: 'restart', onClick: restart }),
        button({ label: 'Pick', icon: 'list', onClick: pick }),
        run.missedWords.length > 0 && button({ label: 'Missed words', icon: 'target', onClick: practice }),
        button({ label: 'Menu', icon: 'home', onClick: () => go('menu') }))),
    destroy: () => document.removeEventListener('keydown', onKey),
  };
}
