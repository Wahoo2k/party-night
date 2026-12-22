// Map Dart in a browser: region option, the phone map with real touches (pinch, drag, hold, double tap, buttons), lock, reveal.
// NOWORKER=1 tests phones that can't draw the map on another thread.
// node test/pindrop-e2e.mjs <dir for pictures> <clicks on the Map option: 0 world, 1 usa, 2 europe> <tag>
import { chromium, CHROME } from '../tools/pw.mjs';
import { listened } from './_setup.mjs';
import fs from 'node:fs';
const out = process.argv[2] || '/tmp/pindrop-e2e', clicks = +process.argv[3] || 0, tag = process.argv[4] || 'world', errs = [];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true }); const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto((process.env.BASE || 'http://localhost:8765/') + 'tv.html?local=1'); await tv.waitForSelector('.code'); const code = (await tv.textContent('.code')).trim();
const pctx = ctx, ph = await pctx.newPage(); await ph.setViewportSize({ width: 390, height: 780 }); if (process.env.NOWORKER) await ph.addInitScript(() => { delete window.OffscreenCanvas; }); ph.on('pageerror', e => errs.push('ph ' + e.message));
await ph.goto((process.env.BASE || 'http://localhost:8765/') + 'play.html?local=1'); await ph.fill('#code', code); await ph.fill('#name', 'Tom'); await ph.click('#join'); await tv.waitForTimeout(500);
await tv.evaluate(() => document.querySelector('.gcard[data-game=pindrop]')?.click()); await tv.waitForTimeout(600);
for (let i = 0; i < clicks; i++) { await tv.click('[data-host="opt:where"]'); await tv.waitForTimeout(200); }
for (let i = 0; i < 3; i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(150); }
for (let i = 0; i < 4; i++) { const s2 = await tv.$('[data-host=start]:not([disabled])'); if (s2) await s2.click().catch(() => {}); await tv.waitForTimeout(900); }
await ph.waitForSelector('#pdpad canvas[data-view]', { timeout: 20000 }); await listened(ph); await tv.waitForTimeout(1500);   // the Lock button is hidden while the host explains
await tv.screenshot({ path: `${out}/pin-${tag}-tv.png` }); await ph.screenshot({ path: `${out}/pin-${tag}-ph1.png` });
await ph.bringToFront();
const bad = [], want = (ok, what) => { if (!ok) bad.push(what); };
const view = () => ph.evaluate(() => document.querySelector('.pdcv').dataset.view.split(' ').map(Number)), rest = async () => { await ph.waitForTimeout(900); return view(); };
const r = await ph.evaluate(() => { const q = document.querySelector('.pdcv').getBoundingClientRect(); return { x: q.x, y: q.y, w: q.width, h: q.height }; });
const at = (v, x, y) => [v[0] + (x - r.x) / r.w * v[2], v[1] + (y - r.y) / r.h * v[3]], near = (a, b, tol) => Math.hypot(a[0] - b[0], a[1] - b[1]) < tol;
const canLockNow = () => ph.evaluate(() => !document.querySelector('#pdlock').disabled), press = q => ph.evaluate(s => document.querySelector(s).click(), q), reset = async () => { await ph.evaluate(() => [...document.querySelectorAll('[data-jump]')].at(-1).click()); return rest(); };
const cdp = await pctx.newCDPSession(ph), touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id], i) => ({ x, y, id: id ?? i })) }), wait = ms => ph.waitForTimeout(ms);
const pinch = async (x, y, d0, d1, hold = 0) => { await touch('touchStart', [x - d0, y]); if (hold) await wait(hold); await touch('touchStart', [x - d0, y], [x + d0, y]); for (let k = 1; k <= 10; k++) { const d = d0 + (d1 - d0) * k / 10; await touch('touchMove', [x - d, y], [x + d, y]); await wait(16); } await wait(120); await touch('touchEnd'); };
const mx = r.x + r.w * 0.5, my = r.y + r.h * 0.5, v0 = await rest();
// a pinch zooms, drops no pin, and the spot between the fingers stays put
{ const x = r.x + r.w * 0.4, y = r.y + r.h * 0.42, was = at(v0, x, y); await pinch(x, y, 25, 100); const v = await rest(); want(Math.abs(v0[2] / v[2] - 4) < 0.4, 'pinch zoom ' + v0[2] / v[2]); want(near(at(v, x, y), was, v[2] * 0.02), 'pinch spot moved'); want(!(await canLockNow()), 'pinch dropped a pin'); await ph.screenshot({ path: `${out}/pin-${tag}-ph2.png` }); }
// lifting one finger: the other goes on dragging, with no jump
{ const v = await view(); await touch('touchStart', [mx - 40, my]); await touch('touchStart', [mx - 40, my], [mx + 40, my]); await wait(60); await touch('touchEnd', [mx + 40, my, 1]); await wait(150); for (let k = 1; k <= 12; k++) { await touch('touchMove', [mx - 40 + k * 5, my]); await wait(16); } await wait(120); await touch('touchEnd'); const w = await rest(), px = (v[0] - w[0]) / w[2] * r.w; want(px > 40 && px < 60, 'drag after pinch ' + px); want(!(await canLockNow()), 'drag dropped a pin'); }
// a flick runs on after the finger lifts
{ await reset(); await press('#zin'); await wait(60); await press('#zin'); const v = await rest(); want(Math.abs(v0[2] / v[2] - 4) < 0.1, 'two quick + presses ' + v0[2] / v[2]); await touch('touchStart', [mx, my]); const sent = []; for (let k = 1; k <= 6; k++) { sent.push(touch('touchMove', [mx - k * 12, my])); await new Promise(f => setTimeout(f, 12)); } sent.push(touch('touchEnd')); await Promise.all(sent); await wait(900); const w = await rest(), px = (w[0] - v[0]) / w[2] * r.w; want(px > 75, 'flick ' + px); want(!(await canLockNow()), 'flick dropped a pin'); }
// zooming out past the whole map springs back
{ await reset(); await pinch(mx, my, 110, 30); const v = await rest(); want(Math.abs(v[2] - v0[2]) < 1 && near(v, v0, 1), 'spring back ' + v); }
// a pinch that starts on the + button zooms and does not press it
{ const q = await (await ph.$('#zin')).boundingBox(), x = q.x + 20, y = q.y + 20; await touch('touchStart', [x, y]); await touch('touchStart', [x, y], [x - 60, y + 60]); for (let k = 1; k <= 8; k++) { await touch('touchMove', [x, y], [x - 60 - k * 5, y + 60 + k * 5]); await wait(16); } await wait(120); await touch('touchEnd'); const v = await rest(), z = v0[2] / v[2]; want(z > 1.4 && z < 1.95, 'pinch from a button ' + z); await reset(); }
// holding opens the close-up; a second finger puts the pin back
{ await touch('touchStart', [mx, my - 20]); await wait(500); await ph.screenshot({ path: `${out}/pin-${tag}-hold.png` }); want(await ph.evaluate(() => !document.querySelector('#pdloupe').hidden), 'no close-up'); await touch('touchStart', [mx, my - 20], [mx + 60, my]); await wait(60); want(await ph.evaluate(() => document.querySelector('#pdloupe').hidden), 'close-up stayed'); await touch('touchEnd'); want(!(await canLockNow()), 'slow pinch left a pin'); await rest(); }
// double tap zooms in
{ await reset(); await touch('touchStart', [mx, my]); await touch('touchEnd'); await wait(80); await touch('touchStart', [mx, my]); await touch('touchEnd'); const v = await rest(); want(Math.abs(v0[2] / v[2] - 2) < 0.1, 'double tap ' + v0[2] / v[2]); }
// one tap drops the pin exactly there, then lock
const vt = await view(), spot = at(vt, r.x + r.w * 0.3, r.y + r.h * 0.6); await touch('touchStart', [r.x + r.w * 0.3, r.y + r.h * 0.6]); await touch('touchEnd'); await wait(300); await ph.screenshot({ path: `${out}/pin-${tag}-pin.png` });
want(await canLockNow(), 'tap did not drop a pin'); await press('#pdlock'); await wait(500);
{ const pin = await tv.evaluate(() => Object.entries(JSON.parse(sessionStorage.getItem('pg-host') || localStorage.getItem('pg-host') || '{}').state?.pins || {}).find(([k]) => !k.startsWith('bot-'))?.[1]); const kx = clicks === 1 ? 0.79 : clicks === 2 ? 0.62 : 1; want(pin && near([(pin[0] + 180) / 360 * 1000 * kx, (90 - pin[1]) / 180 * 500], spot, vt[2] * 0.01), 'pin is off ' + pin + ' / ' + spot); }
await tv.bringToFront();
let t0 = Date.now(); while (Date.now() - t0 < 60000) { const st = await tv.evaluate(() => JSON.parse(sessionStorage.getItem('pg-host') || localStorage.getItem('pg-host') || '{}').state); if (st?.phase === 'reveal' && Date.now() > st.settleAt + 800) break; await tv.waitForTimeout(400); }
await tv.screenshot({ path: `${out}/pin-${tag}-reveal.png` });
const ok = !bad.length && !errs.length; console.log((ok ? 'ok' : 'FAIL') + ' pindrop-e2e ' + JSON.stringify({ tag, bad, errs })); await b.close(); process.exit(ok ? 0 : 1);
