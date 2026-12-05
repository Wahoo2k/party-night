// Screenshots of one game, phase by phase: the TV (960×540, the TV app's size) and one real phone that plays along
// with autoplay. For looking at a new or changed game. Usage: node tools/shots.mjs <outdir> <id> [bots=4] [secs=240]
// Needs the local server (python3 -m http.server 8765).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const [out, id, nb = '4', cap = '240'] = process.argv.slice(2), base = 'http://localhost:8765/';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
const errs = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message.slice(0, 200)));
await tv.goto(base + 'tv.html?local=1&plainbots=1'); await tv.waitForSelector('.code');
await tv.evaluate(o => { localStorage.clear(); localStorage.setItem('pg-own', o); localStorage.setItem('pg-intro', '1'); }, JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() }));
await tv.reload(); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const ph = await ctx.newPage(); await ph.setViewportSize({ width: 375, height: 667 }); ph.on('pageerror', e => errs.push('phone ' + e.message.slice(0, 200)));
await ph.goto(`${base}play.html?local=1&autoplay=1&code=${code}`); await ph.fill('#name', 'Tom').catch(() => {}); await ph.click('#join').catch(() => {});
for (let i = 0; i < +nb; i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(120); }
await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`)?.click(), id); await tv.waitForTimeout(400);
await tv.click('[data-host=start]', { timeout: 5000 }).catch(() => {});
const st = () => tv.evaluate(() => { const s = window.__st?.(); return s ? [s.phase, s.round ?? '', s.n ?? '', s.i ?? ''].join('-') : '_none'; });
const seen = {}; let last = '', at = Date.now(), n = 0; const t0 = Date.now();
while (Date.now() - t0 < +cap * 1000) {
  const k = await st();
  if (k !== last) { last = k; at = Date.now(); await ph.click('#hsok', { timeout: 200 }).catch(() => {}); await ph.click('#rdy', { timeout: 200 }).catch(() => {}); }
  if (k === '_none') { const go = await tv.$('[data-host=start]:not([disabled])'); if (go) await go.click().catch(() => {}); }
  const p = k.split('-')[0];
  if (k !== '_none' && !seen[k] && Date.now() - at > 2600) {
    seen[k] = 1; n++;
    const nm = `${String(n).padStart(2, '0')}-${k}`;
    await tv.screenshot({ path: `${out}/${nm}-tv.png` }); await ph.screenshot({ path: `${out}/${nm}-phone.png` });
    if (p === 'over') break;
  }
  if (Date.now() - at > 40000) { await tv.click('[data-host=next]').catch(() => {}); at = Date.now(); }
  await tv.waitForTimeout(300);
}
await tv.waitForTimeout(5000); await tv.screenshot({ path: `${out}/99-end-tv.png` });
console.log(JSON.stringify({ shots: n, errs: [...new Set(errs)] }));
await b.close();
