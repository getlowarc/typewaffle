// Turns the golden logo into build/icon.ico, using Edge to draw it.
// Run `node logos/windows-icon.mjs` after waffle-logo.mjs.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const here = import.meta.dirname;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'icons-'));
const edge = spawn(`${process.env['ProgramFiles(x86)']}\\Microsoft\\Edge\\Application\\msedge.exe`,
  ['--headless=new', '--disable-gpu', '--remote-debugging-port=9555', `--user-data-dir=${profile}`, 'about:blank']);

let page;
for (let i = 0; i < 40 && !page; i++) {
  await wait(300);
  page = await fetch('http://127.0.0.1:9555/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null);
}
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => { socket.onopen = r; });
const waiting = {};
let id = 0;
socket.onmessage = ({ data }) => { const m = JSON.parse(data); waiting[m.id]?.(m.result); };
const send = (method, params = {}) => new Promise((r) => { waiting[++id] = r; socket.send(JSON.stringify({ id, method, params })); });

async function png(svg, size) {
  const html = `<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`;
  await send('Runtime.evaluate', { expression: `document.body.innerHTML=${JSON.stringify(html)}` });
  const shot = await send('Page.captureScreenshot', { clip: { x: 0, y: 0, width: size, height: size, scale: 1 } });
  return Buffer.from(shot.data, 'base64');
}

function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(size % 256, at);
    head.writeUInt8(size % 256, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

await send('Emulation.setDeviceMetricsOverride', { width: 300, height: 300, deviceScaleFactor: 1, mobile: false });
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
const images = [];
for (const size of [16, 24, 32, 48, 64, 128, 256]) {
  const svg = fs.readFileSync(path.join(here, size < 48 ? 'logo-small.svg' : 'logo.svg'), 'utf8');
  images.push({ size, data: await png(svg, size) });
}
fs.writeFileSync(path.join(here, '..', 'build', 'icon.ico'), ico(images));
send('Browser.close');
await wait(800);
edge.kill();
try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* Edge may still hold it */ }
process.exit();
