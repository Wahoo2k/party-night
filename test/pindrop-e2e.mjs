// Map Dart in a browser: region option, the phone map, a two-finger pinch (zooms, drops no pin), tap, lock, reveal.
// node test/pindrop-e2e.mjs <dir for pictures> <clicks on the Map option: 0 world, 1 usa, 2 europe> <tag>
import { chromium, CHROME } from '../tools/pw.mjs';
import { listened } from './_setup.mjs';
import fs from 'node:fs';
const out = process.argv[2] || '/tmp/pindrop-e2e', clicks = +process.argv[3] || 0, tag = process.argv[4] || 'world', errs = [];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: false }); const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto((process.env.BASE || 'http://localhost:8765/') + 'tv.html?local=1'); await tv.waitForSelector('.code'); const code = (await tv.textContent('.code')).trim();
const ph = await ctx.newPage(); await ph.setViewportSize({ width: 390, height: 780 }); ph.on('pageerror', e => errs.push('ph ' + e.message));
await ph.goto((process.env.BASE || 'http://localhost:8765/') + 'play.html?local=1'); await ph.fill('#code', code); await ph.fill('#name', 'Tom'); await ph.click('#join'); await tv.waitForTimeout(500);
await tv.evaluate(() => document.querySelector('.gcard[data-game=pindrop]')?.click()); await tv.waitForTimeout(600);
for (let i = 0; i < clicks; i++) { await tv.click('[data-host="opt:where"]'); await tv.waitForTimeout(200); }
for (let i = 0; i < 3; i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(150); }
for (let i = 0; i < 4; i++) { const s2 = await tv.$('[data-host=start]:not([disabled])'); if (s2) await s2.click().catch(() => {}); await tv.waitForTimeout(900); }
await ph.waitForSelector('#pdpad svg', { timeout: 20000 }); await listened(ph); await tv.waitForTimeout(1500);   // the Lock button is hidden while the host explains
await tv.screenshot({ path: `${out}/pin-${tag}-tv.png` }); await ph.screenshot({ path: `${out}/pin-${tag}-ph1.png` });
const vb = () => ph.evaluate(() => document.querySelector('#pdpad svg').getAttribute('viewBox'));
const before = await vb();
// a two-finger pinch outwards (zoom in) with real pointer events
await ph.evaluate(() => { const svg = document.querySelector('#pdpad svg'), r = svg.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const ev = (type, id, x, y) => svg.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch' }));
  ev('pointerdown', 11, cx - 20, cy); ev('pointerdown', 12, cx + 20, cy);
  for (let k = 1; k <= 8; k++) { ev('pointermove', 11, cx - 20 - k * 15, cy); ev('pointermove', 12, cx + 20 + k * 15, cy); }
  ev('pointerup', 11, cx - 140, cy); ev('pointerup', 12, cx + 140, cy); });
await ph.waitForTimeout(300); const pinched = await vb(); await ph.screenshot({ path: `${out}/pin-${tag}-ph2.png` });
const pinAfterPinch = await ph.evaluate(() => !document.querySelector('#pdlock').disabled);
// tap to drop a pin, then lock
const box = await (await ph.$('#pdpad svg')).boundingBox(); await ph.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5); await ph.waitForTimeout(300);
const canLock = await ph.evaluate(() => !document.querySelector('#pdlock').disabled); await ph.click('#pdlock');
let t0 = Date.now(); while (Date.now() - t0 < 60000) { const st = await tv.evaluate(() => JSON.parse(sessionStorage.getItem('pg-host') || localStorage.getItem('pg-host') || '{}').state); if (st?.phase === 'reveal' && Date.now() > st.settleAt + 800) break; await tv.waitForTimeout(400); }
await tv.screenshot({ path: `${out}/pin-${tag}-reveal.png` });
const ok = before !== pinched && !pinAfterPinch && canLock && !errs.length; console.log((ok ? 'ok' : 'FAIL') + ' pindrop-e2e ' + JSON.stringify({ tag, before, pinched, pinAfterPinch, canLock, errs })); await b.close(); process.exit(ok ? 0 : 1);
