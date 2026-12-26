// Hue Knew? on the phone while a finger is on the wheel (Tom, 25 Dec: "it said I had a green answer when I put a yellow on
// the color chooser", and "sizes of the boxes resized a bit when I was moving around the wheel"). Another player locking in
// must not take the wheel away from the finger, nothing may change size meanwhile, and the TV scores the last color.
import { chromium, CHROME } from '../tools/pw.mjs';
const base = process.env.BASE || 'http://localhost:8765/', [W, H] = (process.env.PHONE || '390x780').split('x').map(Number);
const b = await chromium.launch({ executablePath: CHROME }), errors = [], ok = (c, m) => { if (!c) errors.push(m); };
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code'); const code = (await tv.textContent('.code')).trim();
const me = await ctx.newPage();
// TOUCH=1: a finger instead of a mouse (the phone tells the two apart).
const cdp = process.env.TOUCH && await ctx.newCDPSession(me), touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
const move = p => cdp ? (move.on ? touch('touchMove', p) : null) : me.mouse.move(...p), down = async p => { if (cdp) { await touch('touchStart', p); move.on = 1; } else { await me.mouse.move(...p); await me.mouse.down(); } }, up = () => cdp ? touch('touchEnd') : me.mouse.up();
 await me.setViewportSize({ width: W, height: H }); me.on('pageerror', e => errors.push('phone ' + e.message));
await me.goto(base + 'play.html?local=1'); await me.fill('#code', code); await me.fill('#name', 'Tom'); await me.click('#join'); await me.waitForSelector("text=You're in");
for (let i = 0; i < 5; i++) await tv.click('[data-host=addbot]');
await tv.evaluate(() => document.querySelector('.gcard[data-game=shade]').click()); await tv.click('[data-host=start]');
await me.waitForSelector('.panel:not(.listening) #shgo:not([disabled])', { timeout: 60000 }); await me.waitForTimeout(700);
await me.evaluate(() => { window.__seen = new Set(); window.__wheels = new Set(); setInterval(() => { const q = s => document.querySelector(s)?.getBoundingClientRect(), r = x => x && [x.top, x.height].map(Math.round).join('+'); const w = document.querySelector('#shw'); if (!w) return; window.__wheels.add(w); window.__seen.add(['#shw', '#shsw', '#shl', '#shgo'].map(s => r(q(s))).join(' ')); }, 16); });
const box = await (await me.$('#shw')).boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2, R = box.width * 0.42;
const at = deg => [cx + R * Math.sin(deg * Math.PI / 180), cy - R * Math.cos(deg * Math.PI / 180)];
const done = () => tv.evaluate(() => Object.keys(window.__st().picks).length);
await down(at(120)); const before = await done();
for (let k = 0; k < 60 && (k < 12 || await done() - before < 2) && await tv.evaluate(() => window.__st().phase === 'match'); k++) { await move(at(120 + 8 * (k % 2))); await me.waitForTimeout(200); }
const locked = await done() - before;
await move(at(90)); await move(at(60)); await me.waitForTimeout(150); const wheels = await me.evaluate(() => window.__wheels.size); await up(); await me.waitForTimeout(400);
const r = await me.evaluate(() => ({ sizes: [...window.__seen], swatch: document.querySelector('#shsw')?.style.background }));
const draft = await tv.evaluate(() => { const s = window.__st(), p = s.players.find(x => x.name === 'Tom').pid; return s.picks[p] || s.drafts[p]; });
ok(locked >= 1, 'no other player locked in during the drag, so nothing was tested');
ok(Math.abs(draft?.h - 60) <= 3, 'finger on yellow (60), the TV has ' + JSON.stringify(draft) + ', the phone shows ' + r.swatch);
ok(r.sizes.length === 1, 'boxes moved or changed size during the drag: ' + r.sizes.join(' | ')); ok(wheels === 1, 'the wheel was replaced under the finger ' + (wheels - 1) + ' times');
await me.click('#shgo'); await me.waitForSelector('text=Locked in');
const pick = await tv.evaluate(() => { const s = window.__st(), p = s.players.find(x => x.name === 'Tom').pid; return s.picks[p]; });
ok(Math.abs(pick?.h - 60) <= 3, 'locked in yellow, the TV has ' + JSON.stringify(pick));
console.log(errors.length ? 'FAIL\n' + errors.join('\n') : `ok shade-drag-e2e (${locked} locked in during the drag)`); await b.close(); process.exit(errors.length ? 1 : 0);
