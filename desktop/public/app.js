import { load, state } from './state.js';
import { menu } from './screens/menu.js';
import { settings } from './screens/settings.js';
import { typing } from './screens/typing.js';
import { results } from './screens/results.js';

const SCREENS = { menu, settings, typing, results };
let current = null;

// A screen is a function returning { node, mounted?, destroy? }.
export function go(name, params = {}) {
  current?.destroy?.();
  document.querySelector('dialog')?.close();
  current = SCREENS[name](params);
  document.body.replaceChildren(current.node);
  current.mounted?.();
}

const systemDark = matchMedia('(prefers-color-scheme: dark)');
export const isDark = () => (state.settings.mode ? state.settings.mode === 'dark' : systemDark.matches);
export const applyMode = () => { document.documentElement.dataset.mode = isDark() ? 'dark' : 'light'; };

await load();
applyMode();
systemDark.addEventListener('change', applyMode);
go('menu');
