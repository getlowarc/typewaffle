// A drum of options you drag, scroll, click or arrow through. Wraps around.
import { el } from './ui.js';

const STEP = 19; // degrees between neighbours
const RADIUS = 205;
const REACH = 4; // neighbours visible either side
const PIXELS = 62; // drag distance for one option

export function wheel({ items, value, onChange }) {
  const count = items.length;
  let position = Math.max(0, items.indexOf(value));
  let target = position;
  let drag = null;
  let frame = 0;
  let chosen = position;

  const wrap = (n) => ((n % count) + count) % count;
  const shortest = (n) => (wrap(n) > count / 2 ? wrap(n) - count : wrap(n));
  const slots = items.map((item) => el('div', { class: 'wheel-item' }, item));
  const node = el('div', {
    class: 'wheel', tabindex: '0', role: 'spinbutton', 'aria-label': 'Theme', 'aria-valuetext': items[position],
  }, slots);

  function draw() {
    slots.forEach((slot, i) => {
      const offset = shortest(i - position);
      const distance = Math.abs(offset);
      slot.style.visibility = distance > REACH ? 'hidden' : 'visible';
      slot.style.transform = `translateY(-50%) rotateX(${-offset * STEP}deg) translateZ(${RADIUS}px)`;
      slot.style.opacity = Math.max(0, 1 - distance * 0.27);
      slot.classList.toggle('chosen', distance < 0.5);
    });
  }

  function animate() {
    cancelAnimationFrame(frame);
    const step = () => {
      position += (target - position) * 0.2;
      if (Math.abs(target - position) < 0.002) position = target;
      draw();
      if (position !== target) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function settle(next) {
    target = Math.round(next);
    const index = wrap(target);
    if (index !== chosen) {
      chosen = index;
      node.setAttribute('aria-valuetext', items[index]);
      onChange(items[index]);
    }
    animate();
  }

  node.addEventListener('pointerdown', (e) => {
    cancelAnimationFrame(frame);
    node.setPointerCapture(e.pointerId);
    drag = { y: e.clientY, from: position, moved: false, lastY: e.clientY, lastT: e.timeStamp, speed: 0 };
  });
  node.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dt = Math.max(1, e.timeStamp - drag.lastT);
    drag.speed = drag.speed * 0.6 + ((drag.lastY - e.clientY) / dt) * 0.4;
    drag.lastY = e.clientY;
    drag.lastT = e.timeStamp;
    if (Math.abs(e.clientY - drag.y) > 4) drag.moved = true;
    position = drag.from + (drag.y - e.clientY) / PIXELS;
    draw();
  });
  const release = (e) => {
    if (!drag) return;
    const { moved, speed, lastT } = drag;
    drag = null;
    if (moved) {
      const flick = e.timeStamp - lastT < 60 ? speed * 3.2 : 0;
      settle(position + flick);
    } else {
      const box = node.getBoundingClientRect();
      settle(position + Math.max(-REACH, Math.min(REACH, (e.clientY - box.top - box.height / 2) / PIXELS)));
    }
  };
  node.addEventListener('pointerup', release);
  node.addEventListener('pointercancel', release);

  let scrolled = 0;
  node.addEventListener('wheel', (e) => {
    e.preventDefault();
    scrolled += e.deltaMode ? e.deltaY * 40 : e.deltaY;
    if (Math.abs(scrolled) >= 50) {
      settle(target + Math.sign(scrolled));
      scrolled = 0;
    }
  }, { passive: false });

  node.move = (by) => settle(target + by);
  node.spinTo = (item) => node.move(shortest(items.indexOf(item) - target));
  draw();
  return node;
}
