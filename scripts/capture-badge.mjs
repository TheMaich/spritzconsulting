// The desktop hero badge (assets/js/lanyard.js) shows pictures of the HTML hero card. Run this after any change to
// the card's text or style, with the site served locally: node scripts/capture-badge.mjs http://localhost:8777
// It writes assets/img/lanyard/card-en-{dark,light}.webp and cards.json. Then bump ASSETS_V in lanyard.js and
// the two lanyard.js?v= in index.html.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://localhost:8777';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = new URL('../assets/img/lanyard/', import.meta.url);
const PORT = 9471;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'badge-'))}`, '--no-first-run', 'about:blank']);
try {
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    await wait(300);
    try { page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page'); } catch {}
  }
  if (!page) throw new Error('Chrome did not start');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => { ws.onopen = r; });
  let id = 0; const pending = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (pending[d.id]) { pending[d.id](d); delete pending[d.id]; } };
  const send = (method, params = {}) => new Promise((res, rej) => {
    pending[++id] = (d) => (d.error ? rej(new Error(`${method}: ${d.error.message}`)) : res(d.result));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'page error');
    return r.result.value;
  };

  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1400, deviceScaleFactor: 2, mobile: false });
  await send('Emulation.setScrollbarsHidden', { hidden: true });   // a scrollbar would shift the card between measuring and capture
  await send('Page.navigate', { url: `${BASE}/?fit=off&badge=off` });
  await wait(4000);
  await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });

  const CSS = `*,*::before,*::after{ animation:none !important; transition:none !important; }
    html,body{ background:transparent !important; }
    body *{ visibility:hidden !important; }
    .hero-card.is-active, .hero-card.is-active *{ visibility:visible !important; }
    .hero-card.is-active{ transform:none !important; opacity:1 !important; box-shadow:none !important; }
    .speech-bubble{ opacity:1 !important; transform:none !important; }`;
  let card;
  for (const theme of ['dark', 'light']) {
    card = await run(`(async () => {
      document.documentElement.dataset.theme = '${theme}';
      if (!document.getElementById('cap')) { const s = document.createElement('style'); s.id = 'cap'; s.textContent = ${JSON.stringify(CSS)}; document.head.append(s); }
      await document.fonts.ready; scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 600));
      const c = document.querySelector('.hero-card.is-active'), b = c.getBoundingClientRect(), n = (v) => +v.toFixed(5);
      const links = [...c.querySelectorAll('a')].flatMap((a, i) => [...a.getClientRects()].map((r) => ({
        i, href: a.getAttribute('href'), x: n((r.x - b.x) / b.width), y: n((r.y - b.y) / b.height), w: n(r.width / b.width), h: n(r.height / b.height) })));
      return { x: b.x, y: b.y + scrollY, w: +b.width.toFixed(3), h: +b.height.toFixed(3), links };
    })()`);
    const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 92, clip: { x: card.x, y: card.y, width: card.w, height: card.h, scale: 1 } });
    writeFileSync(new URL(`card-en-${theme}.webp`, OUT), Buffer.from(shot.data, 'base64'));
  }
  writeFileSync(new URL('cards.json', OUT), JSON.stringify({ en: { w: card.w, h: card.h, links: card.links } }, null, 1) + '\n');
  console.log(`Badge captured: ${card.w} x ${card.h}, ${card.links.length} link boxes`);
} finally { chrome.kill(); }
process.exit();
