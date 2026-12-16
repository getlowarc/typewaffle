// One chart for both graphs: columns or a line over a dashed goal, with tooltips.
import { el, svg } from './ui.js';

function ticks(max) {
  const rough = max / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough);
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => Number((i * step).toFixed(4)));
}

// points: [{ value, tone, label, tip: [strong, ...lines] }]
export function chart({ kind, points, goal, goalLabel, format, unit = '', name }) {
  const tip = el('div', { class: 'tip', hidden: true });
  const node = el('div', { class: 'chart' });

  function draw() {
    const { width, height } = node.getBoundingClientRect();
    if (width < 50 || height < 50) return;
    const pad = { top: 24, right: 92, bottom: 28, left: 44 };
    const scale = ticks(Math.max(goal, ...points.map((p) => p.value)) * 1.08);
    const inner = { w: width - pad.left - pad.right, h: height - pad.top - pad.bottom };
    const band = inner.w / points.length;
    const x = (i) => pad.left + band * (i + 0.5);
    const y = (v) => pad.top + inner.h * (1 - v / scale.at(-1));

    const root = svg('svg', { width, height, role: 'img', 'aria-label': name });
    for (const t of scale) {
      root.append(svg('line', { class: 'grid', x1: pad.left, x2: width - pad.right, y1: y(t), y2: y(t) }),
        svg('text', { class: 'tick', x: pad.left - 10, y: y(t) + 4, 'text-anchor': 'end' }, t + unit));
    }

    const goalLine = [
      svg('line', { class: 'goal', x1: pad.left, x2: width - pad.right, y1: y(goal), y2: y(goal) }),
      svg('text', { class: 'goal-label', x: width - pad.right + 8, y: y(goal) + 4 }, goalLabel),
    ];
    const marks = points.map((p, i) => {
      if (kind === 'line') return svg('circle', { class: `dot ${p.tone}`, cx: x(i), cy: y(p.value), r: 4.5 });
      const w = Math.min(24, band * 0.6);
      const [top, base] = [Math.min(y(p.value), y(0) - 1), y(0)];
      const r = Math.min(4, base - top);
      return svg('path', { class: `bar ${p.tone}`, d: `M ${x(i) - w / 2} ${base} V ${top + r} q 0 ${-r} ${r} ${-r} h ${w - 2 * r} q ${r} 0 ${r} ${r} V ${base} Z` });
    });
    if (kind === 'line') {
      root.append(...goalLine, svg('path', { class: 'series', d: points.map((p, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(p.value)}`).join(' ') }), ...marks);
    } else {
      root.append(...marks, ...goalLine);
      points.forEach((p, i) => root.append(svg('text', { class: 'value', x: x(i), y: y(p.value) - 7, 'text-anchor': 'middle' }, format(p.value))));
    }

    const every = Math.ceil(44 / band);
    points.forEach((p, i) => {
      if (i % every === 0) root.append(svg('text', { class: 'tick', x: x(i), y: height - 6, 'text-anchor': 'middle' }, p.label));
      const target = svg('rect', {
        class: 'target', x: pad.left + band * i, y: pad.top, width: band, height: inner.h, tabindex: 0, 'aria-label': p.tip.join(', '),
      });
      const show = () => {
        tip.replaceChildren(el('strong', {}, p.tip[0]), ...p.tip.slice(1).map((t) => el('span', {}, t)));
        tip.hidden = false;
        tip.style.left = `${Math.min(Math.max(x(i), tip.offsetWidth / 2), width - tip.offsetWidth / 2)}px`;
        tip.style.top = `${Math.max(0, y(p.value) - tip.offsetHeight - 26)}px`;
        marks[i].classList.add('lift');
      };
      const hide = () => { tip.hidden = true; marks[i].classList.remove('lift'); };
      for (const on of ['pointerenter', 'focus']) target.addEventListener(on, show);
      for (const off of ['pointerleave', 'blur']) target.addEventListener(off, hide);
      root.append(target);
    });
    tip.hidden = true;
    node.replaceChildren(root, tip);
  }

  new ResizeObserver(draw).observe(node);
  return node;
}
