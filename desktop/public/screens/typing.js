import { el, header, backButton, stat } from '../ui.js';
import { state, saveRun } from '../state.js';
import { Session, averageSeconds, secondsAt, clock, round } from '../engine.js';
import { createHands } from '../hands.js';
import { click, thud } from '../sound.js';
import { go } from '../app.js';

export function typing({ passage, back = () => go('menu') }) {
  const { settings } = state;
  const session = new Session(passage.text);
  const goal = secondsAt(passage.text.length, settings.goalWpm);

  const stats = {
    wpm: stat('WPM', '0'),
    accuracy: stat('Accuracy', '100%'),
    time: stat('Time', '0:00'),
    pace: stat('Pace'),
    goal: stat('Goal', clock(goal)),
    average: stat('Average', clock(averageSeconds(passage.text, settings.averageWpm))),
  };

  const words = session.words.map((word) => el('span', {}, word));
  const text = el('div', { class: `passage ${passage.theme === 'Code' ? 'mono' : ''}` }, words.flatMap((w) => [w, ' ']));
  const big = el('div', { class: `word ${passage.theme === 'Code' ? 'mono' : ''}` });
  const hands = settings.showHands ? createHands(settings) : null;

  function draw() {
    words.forEach((node, i) => {
      node.className = i < session.index || session.done ? 'good' : i === session.index ? `current ${session.broken ? 'wrong' : ''}` : '';
    });
    const line = words[session.index];
    text.scrollTop = line.offsetTop - text.clientHeight / 2 + line.offsetHeight / 2;

    const { word, typed, good } = session;
    const letters = [...word + typed.slice(word.length)].map((letter, i) => {
      const tone = i < good ? 'good' : i < typed.length ? 'bad' : '';
      return el('span', { class: `${tone} ${i === typed.length ? 'caret' : ''}` }, letter);
    });
    if (typed.length >= word.length) letters.push(el('span', { class: 'caret end' }, '​'));
    big.replaceChildren(...letters);
    big.style.fontSize = `${Math.min(84, (innerWidth * 0.85) / Math.max(1, letters.length) / 0.62)}px`;

    hands?.next(session.next);
  }

  function drawStats() {
    if (!settings.showStats) return;
    const { projected } = session;
    stats.wpm.set(String(Math.round(session.wpm)));
    stats.accuracy.set(`${Math.floor(session.accuracy)}%`, session.accuracy >= settings.goalAccuracy ? '' : 'bad');
    stats.time.set(clock(session.seconds));
    stats.pace.set(clock(projected), projected === null ? '' : projected <= goal ? 'good' : 'bad');
  }

  function shake() {
    big.getAnimations().forEach((a) => a.cancel());
    big.animate([0, -9, 8, -5, 3, 0].map((x) => ({ translate: `${x}px 0` })), { duration: 240 });
  }

  async function finish() {
    const run = {
      date: new Date().toISOString(),
      passage: passage.id, theme: passage.theme, title: passage.title,
      goalWpm: settings.goalWpm,
      goalSeconds: round(goal, 2),
      averageSeconds: round(averageSeconds(passage.text, settings.averageWpm), 2),
      ...session.result(),
    };
    await saveRun(run).catch(console.error);
    if (text.isConnected) go('results', { passage, run });
  }

  function onKey(e) {
    if (e.key === 'Escape') return back();
    if (e.key === 'Tab') {
      e.preventDefault();
      return go('typing', { passage, back });
    }
    if (e.metaKey || (e.altKey && !e.ctrlKey) || session.done) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      session.backspace(e.ctrlKey);
      hands?.press(e.code, true);
      return draw();
    }
    if (e.key.length !== 1 || e.ctrlKey) return hands?.hold(e.code, true);
    e.preventDefault();
    if (e.repeat) return;

    const expected = session.next;
    const outcome = session.type(e.key);
    if (outcome === 'ignored') return;
    const ok = outcome === 'good';
    if (ok) hands?.hit(expected);
    else hands?.press(e.code, false);
    if (outcome === 'blocked') shake();
    if (!ok && settings.errorSound) thud();
    else if (settings.keySound) click();

    draw();
    drawStats();
    if (session.done) finish();
  }
  const onKeyUp = (e) => hands?.hold(e.code, false);
  const onFocus = () => hands?.start();
  const onBlur = () => { session.pause(); hands?.releaseAll(); hands?.stop(); };
  const ticker = setInterval(drawStats, 200);
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', onKeyUp);
  window.addEventListener('focus', onFocus);
  window.addEventListener('blur', onBlur);
  window.addEventListener('resize', draw);

  return {
    node: el('main', { class: 'screen typing' },
      header({
        left: backButton(back),
        title: passage.title,
        right: settings.showStats && el('div', { class: 'live' }, Object.values(stats)),
      }),
      el('div', { class: 'passage-area' }, text),
      big,
      hands && el('div', { class: 'hands' }, hands.node)),
    mounted: draw,
    destroy() {
      clearInterval(ticker);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', draw);
      hands?.stop();
    },
  };
}
