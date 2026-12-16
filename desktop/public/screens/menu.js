import { el, button, header, brand } from '../ui.js';
import { wheel } from '../wheel.js';
import { state, setSetting, themes, passages, pickPassage, open } from '../state.js';
import { go, isDark, applyMode } from '../app.js';
import { passagePicker } from './passage-picker.js';

// The passage chosen in the picker. Turning the wheel clears it.
let picked = null;

export function menu() {
  // It may have been edited or deleted, or the theme changed, since the menu was last open.
  picked = passages().find((p) => p.id === picked?.id && p.theme === state.settings.theme) ?? null;

  const start = () => go('typing', { passage: picked ? open(picked) : pickPassage(state.settings.theme) });
  const makeStart = () => button({ label: 'Start', detail: picked?.title, kind: 'primary huge', onClick: start });
  let startButton = makeStart();
  const choose = (passage) => {
    picked = passage;
    const fresh = makeStart();
    startButton.replaceWith(fresh);
    startButton = fresh;
  };
  const pick = () => passagePicker({
    theme: state.settings.theme,
    id: picked?.id,
    onPick: (passage) => {
      picker.spinTo(passage.theme);
      choose(passage);
      startButton.focus();
    },
  });

  const modeButton = () => button({
    label: isDark() ? 'Light mode' : 'Dark mode',
    icon: isDark() ? 'sun' : 'moon',
    iconOnly: true,
    onClick: (e) => {
      setSetting('mode', isDark() ? 'light' : 'dark');
      applyMode();
      e.currentTarget.replaceWith(modeButton());
    },
  });

  const options = ['Random', ...themes()];
  if (!options.includes(state.settings.theme)) setSetting('theme', 'Random');
  const picker = wheel({ items: options, value: state.settings.theme, onChange: (theme) => { setSetting('theme', theme); choose(null); } });

  const onKey = (e) => {
    if (document.querySelector('dialog')) return;
    if (e.key === 'ArrowDown') picker.move(1);
    else if (e.key === 'ArrowUp') picker.move(-1);
    else if (e.key === 'Enter' && !e.target.closest('button')) start();
    else return;
    e.preventDefault();
  };
  document.addEventListener('keydown', onKey);

  return {
    node: el('main', { class: 'screen' },
      header({
        left: brand(),
        right: [
          button({ label: 'Passages', icon: 'list', iconOnly: true, onClick: pick }),
          modeButton(),
          button({ label: 'Settings', icon: 'settings', iconOnly: true, onClick: () => go('settings') }),
        ],
      }),
      el('div', { class: 'menu' }, picker, startButton)),
    destroy: () => document.removeEventListener('keydown', onKey),
  };
}
