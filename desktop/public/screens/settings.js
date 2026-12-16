import { el, header, backButton, row, toggle, numberInput, segmented, button, confirmButton } from '../ui.js';
import { state, setSetting, clearRuns, openFolder } from '../state.js';
import { go } from '../app.js';
import { passageForm } from './passage-form.js';

export function settings() {
  const rows = el('div', { class: 'settings' });

  const on = (key, title, description) => row({
    title, description, control: toggle({ label: title, value: state.settings[key], onChange: (v) => setSetting(key, v) }),
  });
  const number = (key, title, description, min, max) => row({
    title, description, control: numberInput({ label: title, value: state.settings[key], min, max, onChange: (v) => setSetting(key, v) }),
  });
  const choice = (key, title, description, options) => row({
    title, description, control: segmented({ label: title, options, value: state.settings[key], onChange: (v) => setSetting(key, v) }),
  });

  function draw() {
    const edit = (passage) => passageForm({ passage, onSaved: draw });
    rows.replaceChildren(
      number('goalWpm', 'Goal speed', 'The words per minute you are aiming for.', 10, 250),
      number('goalAccuracy', 'Goal accuracy', 'The percentage of keys you want to hit first time.', 50, 100),
      number('averageWpm', 'Average typist', 'The words per minute behind the Average estimate.', 10, 250),
      choice('length', 'Passage length', 'Which passages Start and New choose from.', ['Any', 'Short', 'Medium', 'Long']),
      on('showHands', 'Hands', 'Show the keyboard and hands while typing.'),
      on('keyLabels', 'Key labels', 'Print letters on the keyboard.'),
      on('showStats', 'Live numbers', 'Show speed, accuracy and estimates while typing.'),
      choice('spaceThumb', 'Space thumb', 'The thumb that presses the spacebar.', ['Left', 'Right']),
      choice('sixKey', 'Number 6', 'The index finger that presses 6.', ['Left', 'Right']),
      on('keySound', 'Key sound', 'Click on every key.'),
      on('errorSound', 'Mistake sound', 'Play a low note on a wrong key.'),
      row({
        title: 'New passage', description: 'Add your own text to any theme.',
        control: button({ label: 'Add', icon: 'plus', onClick: () => edit() }),
      }),
      ...state.passages.map((p) => row({
        title: p.title, description: `${p.theme}, ${p.text.split(' ').length} words`,
        control: button({ label: 'Edit', onClick: () => edit(p) }),
      })),
      row({
        title: 'Files', description: 'Your times, settings and passages, saved as JSON.',
        control: button({ label: 'Open folder', onClick: openFolder }),
      }),
      row({
        title: 'Saved times', description: `${state.runs.length} finished ${state.runs.length === 1 ? 'passage' : 'passages'}.`,
        control: confirmButton({ label: 'Delete all', onConfirm: async () => { await clearRuns(); draw(); } }),
      }),
    );
  }
  draw();

  const onKey = (e) => { if (e.key === 'Escape' && !document.querySelector('dialog')) go('menu'); };
  document.addEventListener('keydown', onKey);
  return {
    node: el('main', { class: 'screen' },
      header({ left: backButton(() => go('menu')), title: 'Settings' }),
      el('div', { class: 'scroll' }, rows)),
    destroy: () => document.removeEventListener('keydown', onKey),
  };
}
