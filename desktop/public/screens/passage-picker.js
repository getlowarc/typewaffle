import { el, dialog, list } from '../ui.js';
import { passages, themes, size, bestWpm } from '../state.js';

// Opens on the given theme, with the passage of that id highlighted.
export function passagePicker({ theme, id, onPick }) {
  if (!themes().includes(theme)) theme = themes()[0];
  const body = el('div', { class: 'picker' });

  function draw() {
    const items = passages().filter((p) => p.theme === theme).sort((a, b) => size(a) - size(b)).map((p) => {
      const best = bestWpm(p.id);
      return { key: p.id, label: p.title, meta: best ? `${Math.round(best)} WPM` : null, passage: p };
    });
    body.replaceChildren(
      list({ items: themes().map((t) => ({ key: t, label: t })), selected: theme, onPick: ({ key }) => { theme = key; draw(); } }),
      list({
        items,
        selected: id,
        onPick: ({ passage }) => { popup.close(); onPick(passage); },
      }),
    );
    for (const current of body.querySelectorAll('[aria-current]')) current.scrollIntoView({ block: 'nearest' });
  }

  const popup = dialog({ title: 'Passages', body, wide: true });
  draw();
}
