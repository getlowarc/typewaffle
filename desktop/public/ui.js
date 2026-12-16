// Shared UI components, used by every screen.

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'value') node.value = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return node;
}

export function svg(tag, props = {}, ...children) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined && value !== null) node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((c) => c !== null && c !== undefined));
  return node;
}

const ICONS = {
  back: 'M19 12H5M11 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
  moon: 'M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z',
  settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM8 14.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',
  next: 'M5 5l9 7-9 7zM19 5v14',
  restart: 'M4 12a8 8 0 108-8 8 8 0 00-6 2.7L4 9M4 4v5h5',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  target: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
};

export function icon(name) {
  return svg('svg', { class: 'icon', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: ICONS[name] }));
}

export function button({ label, detail, icon: name, kind = 'plain', iconOnly = false, onClick, disabled }) {
  return el(
    'button',
    { type: 'button', class: `button ${kind}${iconOnly ? ' icon-only' : ''}`, 'aria-label': iconOnly ? label : undefined, onClick, disabled },
    name && icon(name),
    !iconOnly && el('span', {}, label),
    detail && el('small', {}, detail),
  );
}

export const backButton = (onClick) => button({ label: 'Back', icon: 'back', iconOnly: true, onClick });

// Needs a second click before it acts.
export function confirmButton({ label, confirm = 'Confirm', onConfirm }) {
  let armed = false;
  const node = button({
    label,
    onClick: () => {
      if (armed) return onConfirm();
      armed = true;
      set(confirm, true);
    },
  });
  const set = (text, danger) => {
    node.querySelector('span').textContent = text;
    node.classList.toggle('danger', danger);
  };
  node.addEventListener('blur', () => { armed = false; set(label, false); });
  return node;
}

export function toggle({ label, value, onChange }) {
  const node = el('button', {
    type: 'button', class: 'toggle', role: 'switch', 'aria-label': label, 'aria-checked': String(value),
    onClick: () => {
      value = !value;
      node.setAttribute('aria-checked', String(value));
      onChange(value);
    },
  }, el('span', { class: 'knob' }));
  return node;
}

export function segmented({ label, options, value, onChange }) {
  const node = el('div', { class: 'segmented', role: 'radiogroup', 'aria-label': label });
  const draw = () => node.replaceChildren(...options.map((option) => el('button', {
    type: 'button', role: 'radio', 'aria-checked': String(option === value),
    onClick: () => { value = option; draw(); onChange(option); },
  }, option)));
  draw();
  return node;
}

export function numberInput({ label, value, min, max, onChange }) {
  const set = (next) => {
    value = Math.min(max, Math.max(min, Math.round(next) || value));
    input.value = value;
    onChange(value);
  };
  const input = el('input', { class: 'input', inputmode: 'numeric', 'aria-label': label, value, onChange: () => set(Number(input.value)) });
  return el('div', { class: 'number' },
    button({ label: `${label} down`, icon: 'minus', iconOnly: true, onClick: () => set(value - 1) }),
    input,
    button({ label: `${label} up`, icon: 'plus', iconOnly: true, onClick: () => set(value + 1) }));
}

export const textInput = (props) => el('input', { class: 'input', type: 'text', ...props });
export const textArea = (props) => el('textarea', { class: 'input', ...props });

export function select({ options, value, onChange }) {
  const node = el('select', { class: 'input', onChange: () => onChange(node.value) }, options.map((o) => el('option', {}, o)));
  node.value = value;
  return node;
}

export const field = (label, control) => el('label', { class: 'field' }, el('span', {}, label), control);

// Control on the left; title over description on the right.
export const row = ({ control, title, description }) => el('div', { class: 'row' },
  el('div', { class: 'row-control' }, control),
  el('div', {}, el('h2', {}, title), el('p', {}, description)));

export const brand = () => el('div', { class: 'brand' }, el('span', { class: 'logo' }), el('h1', {}, 'Typewaffle'));

export const header = ({ left = [], title, right = [] }) => el('header', { class: 'header' },
  left, title && el('h1', {}, title), el('div', { class: 'header-right' }, right));

// A number with its name. `set(value, tone)`: tone is 'good', 'bad' or nothing.
export function stat(label, value = '-', tone = '', size = '') {
  const number = el('strong');
  const node = el('div', { class: `stat ${size}` }, number, el('span', {}, label));
  node.set = (next, nextTone = '') => {
    if (number.textContent !== next) number.textContent = next;
    if (number.className !== nextTone) number.className = nextTone;
  };
  node.set(value, tone);
  return node;
}

export function list({ items, selected, onPick }) {
  return el('div', { class: 'list' }, items.map((item) => el('button', {
    type: 'button', 'aria-current': item.key === selected ? 'true' : undefined, onClick: () => onPick(item),
  }, el('span', {}, item.label), item.meta && el('small', {}, item.meta))));
}

export function dialog({ title, body, actions = [], wide = false }) {
  const node = el('dialog', { class: wide ? 'wide' : '' },
    header({ title, right: button({ label: 'Close', icon: 'close', iconOnly: true, onClick: () => node.close() }) }),
    el('div', { class: 'dialog-body' }, body),
    actions.length > 0 && el('div', { class: 'toolbar' }, actions));
  node.addEventListener('close', () => node.remove());
  document.body.append(node);
  node.showModal();
  return node;
}

export const toolbar = (...children) => el('div', { class: 'toolbar' }, children);
