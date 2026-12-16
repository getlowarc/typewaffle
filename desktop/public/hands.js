// Keyboard and hands seen from above. The finger for the next key travels there
// and keeps demonstrating the press; real presses land on top of that.
//
// Technique: fingers rest on ASDF / JKL;, each owns its columns and returns home,
// and Shift is held by the little finger of the other hand. Hands sit angled in
// from the elbows. A reach is shared between the finger, a turn of the wrist and
// a slide of the forearm, and the other fingers are carried along a little.
import { svg } from './ui.js';

const U = 60; // one key width

// Finger names: hand + 4 little, 3 ring, 2 middle, 1 index, 0 thumb.
const ROWS = [
  [['Backquote', '`~', 1, 'L4'], ['Digit1', '1!', 1, 'L4'], ['Digit2', '2@', 1, 'L3'], ['Digit3', '3#', 1, 'L2'], ['Digit4', '4$', 1, 'L1'], ['Digit5', '5%', 1, 'L1'], ['Digit6', '6^', 1, 'R1'], ['Digit7', '7&', 1, 'R1'], ['Digit8', '8*', 1, 'R2'], ['Digit9', '9(', 1, 'R3'], ['Digit0', '0)', 1, 'R4'], ['Minus', '-_', 1, 'R4'], ['Equal', '=+', 1, 'R4'], ['Backspace', 'Back', 2, 'R4']],
  [['Tab', 'Tab', 1.5, 'L4'], ['KeyQ', 'q', 1, 'L4'], ['KeyW', 'w', 1, 'L3'], ['KeyE', 'e', 1, 'L2'], ['KeyR', 'r', 1, 'L1'], ['KeyT', 't', 1, 'L1'], ['KeyY', 'y', 1, 'R1'], ['KeyU', 'u', 1, 'R1'], ['KeyI', 'i', 1, 'R2'], ['KeyO', 'o', 1, 'R3'], ['KeyP', 'p', 1, 'R4'], ['BracketLeft', '[{', 1, 'R4'], ['BracketRight', ']}', 1, 'R4'], ['Backslash', '\\|', 1.5, 'R4']],
  [['CapsLock', 'Caps', 1.75, 'L4'], ['KeyA', 'a', 1, 'L4'], ['KeyS', 's', 1, 'L3'], ['KeyD', 'd', 1, 'L2'], ['KeyF', 'f', 1, 'L1'], ['KeyG', 'g', 1, 'L1'], ['KeyH', 'h', 1, 'R1'], ['KeyJ', 'j', 1, 'R1'], ['KeyK', 'k', 1, 'R2'], ['KeyL', 'l', 1, 'R3'], ['Semicolon', ';:', 1, 'R4'], ['Quote', '\'"', 1, 'R4'], ['Enter', 'Enter', 2.25, 'R4']],
  [['ShiftLeft', 'Shift', 2.25, 'L4'], ['KeyZ', 'z', 1, 'L4'], ['KeyX', 'x', 1, 'L3'], ['KeyC', 'c', 1, 'L2'], ['KeyV', 'v', 1, 'L1'], ['KeyB', 'b', 1, 'L1'], ['KeyN', 'n', 1, 'R1'], ['KeyM', 'm', 1, 'R1'], ['Comma', ',<', 1, 'R2'], ['Period', '.>', 1, 'R3'], ['Slash', '/?', 1, 'R4'], ['ShiftRight', 'Shift', 2.75, 'R4']],
  [['ControlLeft', '', 1.25], ['MetaLeft', '', 1.25], ['AltLeft', '', 1.25], ['Space', ' ', 6.25, 'R0'], ['AltRight', '', 1.25], ['Fn', '', 1.25], ['ContextMenu', '', 1.25], ['ControlRight', '', 1.25]],
];

// Everything about a hand is worked out as a left hand, in keyboard coordinates.
// The right hand is the same thing drawn mirrored about MIRROR.
const MIRROR = 405;
const PALM = 'M 163 436 C 160 400, 128 374, 133 324 C 136 291, 164 280, 190 273 C 214 264, 264 261, 290 270 C 314 281, 323 312, 318 345 C 311 382, 274 400, 269 436 Z';
const KNUCKLES = 'M 151 317 q 9 -7 18 -1 M 190 298 q 10 -7 20 0 M 234 291 q 10 -7 20 0 M 278 297 q 10 -6 19 1';
// follow: how much of a reach the hand makes on the finger's behalf.
const FINGERS = {
  4: { base: [160, 320], home: [135, 170], wide: 18.5, tip: 14.5, bow: -7, follow: 0.66 },
  3: { base: [200, 300], home: [195, 167], wide: 20.5, tip: 16.5, bow: -5, follow: 0.5 },
  2: { base: [244, 292], home: [255, 165], wide: 21, tip: 17, bow: -2, follow: 0.42 },
  1: { base: [287, 297], home: [315, 168], wide: 20.5, tip: 16.5, bow: 5, follow: 0.44 },
  0: { base: [284, 368], home: [352, 286], wide: 25, tip: 18.5, bow: 15, follow: 0.15 },
};

const RAD = Math.PI / 180;
const TILT = 10 * RAD; // resting angle of the hand, fingers pointing inward
const WRIST_LOCAL = [216, 426];
const turn = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const WRIST = (() => {
  const pivot = [228, 166]; // the middle of the resting fingertips stays put
  const [x, y] = turn([WRIST_LOCAL[0] - pivot[0], WRIST_LOCAL[1] - pivot[1]], TILT);
  return [x + pivot[0], y + pivot[1]];
})();
const ELBOW = [WRIST[0] - 640 * Math.sin(TILT + 4 * RAD), WRIST[1] + 640 * Math.cos(TILT + 4 * RAD)];

// Hand drawing space -> keyboard space for a wrist offset (x, y) and turn a.
function place([px, py], { x, y, a }) {
  const [rx, ry] = turn([px - WRIST_LOCAL[0], py - WRIST_LOCAL[1]], TILT + a);
  return [WRIST[0] + x + rx, WRIST[1] + y + ry];
}

// Where the hand goes so that a finger can reach a key comfortably.
function reachPose(home, target, follow) {
  const from = [home[0] - WRIST[0], home[1] - WRIST[1]];
  const to = [target[0] - WRIST[0], target[1] - WRIST[1]];
  const [near, far] = [Math.hypot(...from), Math.hypot(...to)];
  // One row away is mostly finger; the hand joins in as the reach grows.
  const reach = Math.hypot(target[0] - home[0], target[1] - home[1]);
  follow *= mix(0.55, 1, ease(Math.min(1, Math.max(0, (reach - 60) / 110))));
  const swing = (Math.atan2(to[1], to[0]) - Math.atan2(from[1], from[0])) * follow;
  const [ux, uy] = [to[0] / far, to[1] / far];
  const slide = (far - near) * follow;
  const across = near * swing * 0.45;
  return { x: ux * slide - uy * across, y: uy * slide + ux * across, a: swing * 0.75 };
}

const REST = 0.35; // height of a finger resting on its key
const HIT_MS = 120;
const MISS_MS = 260;
const CYCLE_MS = 1050;

const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

// Critically damped spring: quick to start, no overshoot, safe at any frame time.
function spring(body, key, target, rate, dt) {
  const speed = `v${key}`;
  const decay = Math.exp(-rate * dt);
  const gap = body[key] - target;
  const push = ((body[speed] ?? 0) + rate * gap) * dt;
  body[speed] = ((body[speed] ?? 0) - rate * push) * decay;
  body[key] = target + (gap + push) * decay;
}

const points = (list) => list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`);

// Forearm and sleeve, hinged at the wrist and running back to a fixed elbow.
function armPaths({ x, y }) {
  const wrist = [WRIST[0] + x, WRIST[1] + y];
  const length = Math.hypot(ELBOW[0] - wrist[0], ELBOW[1] - wrist[1]);
  const along = [(ELBOW[0] - wrist[0]) / length, (ELBOW[1] - wrist[1]) / length];
  const spot = (d, side) => [wrist[0] + along[0] * d - along[1] * side, wrist[1] + along[1] * d + along[0] * side];
  const [a, b, c, d] = points([spot(-8, 52.5), spot(260, 74), spot(260, -74), spot(-8, -52.5)]);
  const [e, f, g, h, i] = points([spot(24, 61), spot(14, 0), spot(24, -61), spot(260, -84), spot(260, 84)]);
  return { arm: `M ${a} L ${b} L ${c} L ${d} Z`, sleeve: `M ${e} Q ${f} ${g} L ${h} L ${i} Z` };
}

// Finger height through one demonstration: hover, strike, hold, lift.
function demoHeight(t) {
  const p = (t % CYCLE_MS) / CYCLE_MS;
  if (p < 0.2) return 1;
  if (p < 0.32) return 1 - ease((p - 0.2) / 0.12);
  if (p < 0.58) return 0;
  if (p < 0.76) return ease((p - 0.58) / 0.18);
  return 1;
}

// A tapering finger from knuckle to tip along a slight curve.
function fingerPath([bx, by], [tx, ty], bow, wide, tip) {
  const length = Math.hypot(tx - bx, ty - by) || 1;
  const cx = (bx + tx) / 2 - ((ty - by) / length) * bow;
  const cy = (by + ty) / 2 + ((tx - bx) / length) * bow;
  const left = [];
  const right = [];
  let angle = 0;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = (1 - t) ** 2 * bx + 2 * t * (1 - t) * cx + t * t * tx;
    const y = (1 - t) ** 2 * by + 2 * t * (1 - t) * cy + t * t * ty;
    const dx = 2 * (1 - t) * (cx - bx) + 2 * t * (tx - cx);
    const dy = 2 * (1 - t) * (cy - by) + 2 * t * (ty - cy);
    angle = Math.atan2(dy, dx);
    // A little fuller at the middle joint, like a real finger.
    const w = mix(wide, tip, t) + Math.sin(t * Math.PI * 2 - 0.6) * 0.9;
    left.push(`${(x + Math.sin(angle) * w).toFixed(1)} ${(y - Math.cos(angle) * w).toFixed(1)}`);
    right.unshift(`${(x - Math.sin(angle) * w).toFixed(1)} ${(y + Math.cos(angle) * w).toFixed(1)}`);
  }
  return {
    d: `M ${left.join(' L ')} A ${tip} ${tip} 0 0 1 ${right.join(' L ')} A ${wide} ${wide} 0 0 1 ${left[0]} Z`,
    angle: (angle * 180) / Math.PI,
    joint: [mix(mix(bx, cx, 0.52), mix(cx, tx, 0.52), 0.52), mix(mix(by, cy, 0.52), mix(cy, ty, 0.52), 0.52)],
  };
}

export function createHands({ sixKey, spaceThumb, keyLabels }) {
  const keys = {};
  const chars = {};
  const keyLayer = svg('g');

  ROWS.forEach((row, r) => {
    let x = 0;
    for (const [code, legend, units, owner] of row) {
      const width = units * U;
      const finger = code === 'Digit6' ? `${sixKey[0]}1` : code === 'Space' ? `${spaceThumb[0]}0` : owner;
      const cx = x + width / 2;
      const cy = r * U + U / 2;
      const single = legend.length <= 2;
      const base = /[a-z]/.test(legend) && single ? legend.toUpperCase() : single ? legend[0] : legend;
      const cap = svg('g', { class: 'cap' },
        svg('rect', { x: x + 4, y: r * U + 3, width: width - 8, height: U - 11, rx: 8 }),
        keyLabels && legend.trim() && svg('text', single ? { x: cx, y: r * U + 21 } : { x: x + 13, y: r * U + 21, class: 'word-key' }, base),
        keyLabels && legend.length === 2 && svg('text', { x: x + width - 14, y: r * U + 20, class: 'shifted' }, legend[1]),
        (code === 'KeyF' || code === 'KeyJ') && svg('path', { class: 'bump', d: `M ${cx - 8} ${cy + 17} h 16` }));
      cap.style.transformOrigin = `${cx}px ${cy}px`;
      const node = svg('g', { class: 'key' },
        svg('rect', { class: 'side', x: x + 3, y: r * U + 4, width: width - 6, height: U - 6, rx: 9 }), cap);
      keyLayer.append(node);

      const key = { code, node, finger, at: [cx, cy + 14], down: false, flash: null };
      if (code === 'ShiftLeft') key.at = [86, cy + 12];
      if (code === 'ShiftRight') key.at = [768, cy + 12];
      if (code === 'Backspace') key.at = [822, cy + 12];
      if (code === 'Space') key.at = [finger === 'L0' ? FINGERS[0].home[0] : 2 * MIRROR - FINGERS[0].home[0], cy + 14];
      keys[code] = key;

      if (code === 'Space' || (single && legend.trim())) {
        chars[legend[0]] = { key, shift: false };
        if (legend.length === 2) chars[legend[1]] = { key, shift: true };
        else if (legend !== ' ') chars[legend.toUpperCase()] = { key, shift: true };
      }
      x += width;
    }
  });

  const hands = ['L', 'R'].map((side) => {
    const flip = ([x, y]) => [side === 'R' ? 2 * MIRROR - x : x, y];
    const layer = { shadow: svg('g', { class: 'shadow' }), line: svg('g', { class: 'outline' }), fill: svg('g', { class: 'skin' }), detail: svg('g') };
    const solid = [layer.shadow, layer.line, layer.fill];
    const arms = solid.map((g) => g.appendChild(svg('path')));
    const palms = solid.map((g) => g.appendChild(svg('path', { d: PALM })));
    const sleeve = svg('path', { class: 'sleeve' });
    const knuckles = svg('path', { class: 'crease', d: KNUCKLES });
    layer.detail.append(knuckles, sleeve);

    const fingers = [4, 3, 2, 1, 0].map((n) => {
      const spec = FINGERS[n];
      const fromWrist = turn([spec.home[0] - WRIST[0], spec.home[1] - WRIST[1]], -TILT);
      const finger = {
        id: side + n, n, spec,
        carried: [fromWrist[0] + WRIST_LOCAL[0], fromWrist[1] + WRIST_LOCAL[1]], // resting tip, fixed to the hand
        x: spec.home[0], y: spec.home[1], z: REST, tint: 0,
        hit: null, // { key, until }
        shadow: svg('path'), line: svg('path'), fill: svg('path'),
        color: svg('path', { fill: `url(#tint-${side}${n})` }),
        fade: svg('linearGradient', { id: `tint-${side}${n}`, gradientUnits: 'userSpaceOnUse', class: 'tint' },
          svg('stop', { offset: 0, 'stop-opacity': 0 }), svg('stop', { offset: 0.45, 'stop-opacity': 1 })),
        nail: svg('ellipse', { class: 'nail' }),
        joint: svg('path', { class: 'crease', d: 'M -2 -8 q 4 8 0 16 M 4 -6 q 3 6 0 12' }),
      };
      layer.shadow.append(finger.shadow);
      layer.line.append(finger.line);
      layer.fill.append(finger.fill);
      layer.detail.append(finger.fade, finger.color, finger.joint, finger.nail);
      return finger;
    });
    const node = svg('g', { class: 'hand', transform: side === 'R' ? `translate(${2 * MIRROR} 0) scale(-1 1)` : null }, ...Object.values(layer));
    return { side, flip, node, fingers, arms, palms, sleeve, knuckles, pose: { x: 0, y: 0, a: 0 } };
  });
  const fingers = Object.fromEntries(hands.flatMap((h) => h.fingers.map((f) => [f.id, { ...h, finger: f }])));

  const rings = svg('g', { class: 'rings' });
  const node = svg('svg', { viewBox: '-12 -8 924 476', preserveAspectRatio: 'xMidYMax meet', role: 'img', 'aria-label': 'Keyboard and hands' },
    svg('rect', { class: 'board', x: -10, y: -7, width: 920, height: 316, rx: 16 }), keyLayer, hands.map((h) => h.node), rings);

  let goal = null; // { what, key, holder, tone, since }
  let last = performance.now();
  let frame;
  let struck = false;

  function ring([x, y], tone) {
    const circle = svg('circle', { class: tone, cx: x, cy: y, r: 20 });
    rings.append(circle);
    circle.animate([{ r: '16px', opacity: 0.95 }, { r: '46px', opacity: 0 }], { duration: 380, easing: 'ease-out' }).onfinish = () => circle.remove();
  }

  function flash(key, tone, ms) {
    key.flash = { tone, until: performance.now() + ms };
  }

  function paintKey(key, now) {
    if (key.flash && now > key.flash.until) key.flash = null;
    let name = 'key';
    const isGoal = goal && (goal.key === key || goal.holder === key);
    if (key.flash) name += ` ${key.flash.tone}`;
    else if (isGoal) name += ` ${goal.tone}`;
    const pressed = key.down || key.flash || (isGoal && (goal.holder === key || struck));
    if (pressed) name += ' down';
    if (key.node.getAttribute('class') !== name) key.node.setAttribute('class', name);
  }

  // What each finger should be doing: where, how high, and in which color.
  function assign(hand, now) {
    let striking = false;
    for (const f of hand.fingers) {
      if (f.hit && now > f.hit.until) f.hit = null;
      f.tone = null;
      if (f.hit) {
        [f.target, f.height, f.tone] = [hand.flip(f.hit.key.at), 0, 'good'];
      } else if (goal?.key.finger === f.id) {
        f.target = hand.flip(goal.key.at);
        if (Math.hypot(f.x - f.target[0], f.y - f.target[1]) > 9) goal.since = now;
        f.height = demoHeight(now - goal.since);
        f.tone = goal.tone;
        striking = f.height < 0.25;
      } else if (goal?.holder?.finger === f.id) {
        [f.target, f.height, f.tone] = [hand.flip(goal.holder.at), 0, goal.tone];
      }
    }
    return striking;
  }

  function movePose(hand, now, dt) {
    const busy = hand.fingers.filter((f) => f.tone);
    const wanted = { x: 0, y: 0, a: 0 };
    for (const f of busy) {
      const pose = reachPose(f.spec.home, f.target, f.spec.follow);
      // The hand drops into a strike and lifts out of it.
      const dip = (1 - Math.min(1, f.z)) * 5;
      pose.y -= dip;
      pose.a += (f.n === 0 ? 0.5 : (f.n - 2.5) * -0.35) * dip * RAD;
      for (const k of ['x', 'y', 'a']) wanted[k] += pose[k] / busy.length;
    }
    // Hands are never perfectly still.
    const phase = hand.side === 'L' ? 0 : 1.7;
    wanted.x += Math.sin(now / 1300 + phase) * 1.1;
    wanted.y += Math.sin(now / 900 + phase) * 1.3;
    wanted.a += Math.sin(now / 1700 + phase) * 0.5 * RAD;
    for (const k of ['x', 'y', 'a']) spring(hand.pose, k, wanted[k], 24, dt);
    return busy;
  }

  // Fingers with nothing to do rest on home, but a big move carries them off it,
  // and each is tugged slightly by a busy neighbour.
  function restTarget(f, hand, busy) {
    const [cx, cy] = place(f.carried, hand.pose);
    const [hx, hy] = f.spec.home;
    const moved = Math.hypot(cx - hx, cy - hy);
    const carry = 0.4 + 0.5 * ease(Math.min(1, moved / 60));
    let [x, y] = [mix(hx, cx, carry), mix(hy, cy, carry)];
    let height = REST + 0.3 * ease(Math.min(1, moved / 60));
    for (const b of busy) {
      if (f.n === 0 || b.n === 0 || Math.abs(b.n - f.n) !== 1) continue;
      x += (b.x - b.spec.home[0]) * 0.07;
      y += (b.y - b.spec.home[1]) * 0.1;
      height += (b.z - REST) * 0.22;
    }
    return [[x, y], height];
  }

  function drawFinger(f, hand) {
    // Nearer the viewer looks bigger; pressed looks smaller with no shadow gap.
    const tip = f.spec.tip * mix(0.84, 1.24, f.z);
    const base = place(f.spec.base, hand.pose);
    // A finger pulled in towards the palm arches more.
    const restLength = Math.hypot(f.spec.base[0] - f.carried[0], f.spec.base[1] - f.carried[1]);
    const arch = Math.min(1.9, Math.max(0.5, restLength / Math.hypot(f.x - base[0], f.y - base[1])));
    const { d, angle, joint } = fingerPath(base, [f.x, f.y], f.spec.bow * arch ** 2, f.spec.wide, tip);
    for (const path of [f.shadow, f.line, f.fill, f.color]) path.setAttribute('d', d);
    const light = hand.side === 'R' ? -1 : 1; // undo the mirror so both shadows fall the same way
    f.shadow.setAttribute('transform', `translate(${(light * (1 + 11 * f.z)).toFixed(1)} ${(2 + 17 * f.z).toFixed(1)})`);
    f.color.style.opacity = f.tint.toFixed(2);
    if (f.tone) f.fade.setAttribute('class', `tint ${f.tone}`);
    for (const [name, value] of [['x1', base[0]], ['y1', base[1]], ['x2', f.x], ['y2', f.y]]) f.fade.setAttribute(name, value.toFixed(1));
    const rad = angle * RAD;
    f.nail.setAttribute('transform', `translate(${(f.x + Math.cos(rad) * tip * 0.22).toFixed(1)} ${(f.y + Math.sin(rad) * tip * 0.22).toFixed(1)}) rotate(${angle.toFixed(1)})`);
    f.nail.setAttribute('rx', (tip * 0.52).toFixed(1));
    f.nail.setAttribute('ry', (tip * 0.56).toFixed(1));
    f.joint.setAttribute('transform', `translate(${joint[0].toFixed(1)} ${joint[1].toFixed(1)}) rotate(${angle.toFixed(1)})`);
  }

  function drawHand(hand) {
    const { x, y, a } = hand.pose;
    const palm = `translate(${(WRIST[0] + x).toFixed(1)} ${(WRIST[1] + y).toFixed(1)}) rotate(${((TILT + a) / RAD).toFixed(2)}) translate(${-WRIST_LOCAL[0]} ${-WRIST_LOCAL[1]})`;
    for (const part of [...hand.palms, hand.knuckles]) part.setAttribute('transform', palm);
    const { arm, sleeve } = armPaths(hand.pose);
    for (const part of hand.arms) part.setAttribute('d', arm);
    hand.sleeve.setAttribute('d', sleeve);
    const drop = `translate(${hand.side === 'R' ? -7 : 7} 11)`;
    hand.palms[0].setAttribute('transform', `${drop} ${palm}`);
    hand.arms[0].setAttribute('transform', drop);
    for (const f of hand.fingers) drawFinger(f, hand);
  }

  function tick(now) {
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    let nowStruck = false;
    for (const hand of hands) {
      if (assign(hand, now)) nowStruck = true;
      const busy = movePose(hand, now, dt);
      for (const f of hand.fingers) {
        if (!f.tone) [f.target, f.height] = restTarget(f, hand, busy);
        spring(f, 'x', f.target[0], f.tone ? 46 : 34, dt);
        spring(f, 'y', f.target[1], f.tone ? 46 : 34, dt);
        spring(f, 'z', f.height, 75, dt);
        const tint = f.tone ? 0.5 + 0.42 * (1 - Math.min(1, f.z / 0.6)) : 0;
        f.tint += (tint - f.tint) * (1 - Math.exp(-dt / 0.016));
      }
      drawHand(hand);
    }

    if (nowStruck && !struck && goal) ring(goal.key.at, goal.tone);
    struck = nowStruck;
    for (const key of Object.values(keys)) paintKey(key, now);
    frame = requestAnimationFrame(tick);
  }
  const stop = () => cancelAnimationFrame(frame);
  const start = () => {
    stop();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  start();

  return {
    node, start, stop,

    // Show how to press this next: a character, 'Backspace', or null for nothing.
    next(what) {
      if (what === goal?.what) return;
      struck = false;
      if (!what) { goal = null; return; }
      const { key, shift } = what === 'Backspace' ? { key: keys.Backspace } : chars[what];
      const holder = shift ? keys[key.finger[0] === 'L' ? 'ShiftRight' : 'ShiftLeft'] : null;
      goal = { what, key, holder, tone: what === 'Backspace' ? 'bad' : 'next', since: performance.now() };
    },

    // The right key was typed: land the finger on it.
    hit(char) {
      const { key } = chars[char];
      const { finger, flip } = fingers[key.finger];
      const [x, y] = flip(key.at);
      finger.hit = { key, until: performance.now() + HIT_MS };
      finger.x = mix(finger.x, x, 0.6);
      finger.y = mix(finger.y, y, 0.6);
      finger.z = Math.min(finger.z, 0.15);
      finger.tint = 0.92; // full color at once; at speed there is no time to fade in
      flash(key, 'good', HIT_MS);
      ring(key.at, 'good');
      if (goal?.what === char) goal = null; // so a double letter shows as two presses
    },

    // Some other key went down.
    press(code, ok) {
      const key = keys[code];
      if (!key) return;
      flash(key, ok ? 'next' : 'bad', ok ? HIT_MS : MISS_MS);
      ring(key.at, ok ? 'next' : 'bad');
    },

    hold(code, down) { if (keys[code]) keys[code].down = down; },
    releaseAll() { for (const key of Object.values(keys)) key.down = false; },
  };
}
