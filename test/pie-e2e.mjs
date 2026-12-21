// Pie Panic with three phones: Ana drags her thumb on her pad and her character moves on the TV; the phones' delay
// pings come back and reach the TV; a pie bursts and pays everyone but its holder. Checks the lanes (each phone's own
// channel to the TV) and that the pad stays put when the pie changes hands.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('pie');
await until(() => state(s => s.phase === 'ready'), 40000);
for (const p of Object.values(phones)) await listened(p);
const live = () => tv.evaluate(() => { const s = window.__st?.(); return s && s.pos ? { phase: s.phase, stick: Object.fromEntries(s.players.map(p => [p.name, s.in[p.pid] || [0, 0]])), holder: s.players.find(p => p.pid === s.holder)?.name || null, pos: Object.fromEntries(s.players.map(p => [p.name, s.pos[p.pid].map(Math.round)])), lag: Object.fromEntries(s.players.map(p => [p.name, s.lag[p.pid] || null])) } : null; });
const pad = await phones.Ana.$('#pppad'), box = await pad.boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
// Thumb down, drag right: from the drag to Ana's stick reaching the TV, then Ana moving there. The TV page goes in
// front: a page behind another has its frame loop stopped and its timers slowed to once a second.
await tv.bringToFront();
const x0 = (await live()).pos.Ana[0];
await phones.Ana.mouse.move(cx, cy); await phones.Ana.mouse.down();
const t0 = Date.now(); await phones.Ana.mouse.move(cx + 90, cy, { steps: 3 });
const heard = await until(async () => (await live()).stick.Ana[0] > 0.5, 5000); const lag = Date.now() - t0;
const moved = await until(async () => (await live()).pos.Ana[0] > x0 + 5, 5000); const lagMove = Date.now() - t0;
await tv.waitForTimeout(700);
const x1 = (await live()).pos.Ana[0];
await phones.Ana.mouse.up(); await tv.waitForTimeout(400);
const x2 = (await live()).pos.Ana[0]; await tv.waitForTimeout(500); const x3 = (await live()).pos.Ana[0];
const stops = Math.abs(x3 - x2) < 3;
// Into play; the pad must survive the pie changing hands (same element, never rebuilt).
await until(() => state(s => s.phase === 'play'), 20000);
await phones.Ana.evaluate(() => { window.__pad = document.querySelector('#pppad'); });
await tv.waitForTimeout(1500);
if (out) { await tv.screenshot({ path: out + '-play.png' }); for (const [n, p] of Object.entries(phones)) await p.screenshot({ path: `${out}-phone-${n}.png` }); }
// Hand the pie to Raj by hand (as if bumped), then burst it in Raj's hands.
await tv.evaluate(() => { const s = window.__st(); const raj = s.players.find(p => p.name === 'Raj').pid; s.holder = raj; s.from = null; s.eventId++; s.ev = 'pass'; document.dispatchEvent(new CustomEvent('cc-changed')); });
await until(async () => (await phones.Raj.textContent('#ppstat')).includes('YOU HAVE THE PIE'), 5000);
const kept = await phones.Ana.evaluate(() => window.__pad === document.querySelector('#pppad'));
await tv.evaluate(() => { const s = window.__st(); s.fuseAt = Date.now() + 300; });
await until(() => state(s => s.phase === 'burst'), 5000); await tv.waitForTimeout(900);
if (out) { await tv.screenshot({ path: out + '-burst.png' }); await phones.Raj.screenshot({ path: out + '-phone-burst.png' }); await phones.Ana.screenshot({ path: out + '-phone-safe.png' }); }
const got = await state((s, by) => by(s.got));
const lagNow = await until(async () => { const l = (await live()).lag; return l.Ana && l.Raj ? l : null; }, 5000);
const ok = heard && moved && lag < 1500 && lagMove < 1500 && x1 > x0 + 60 && stops && kept && got.Raj === 0 && got.Ana === 100 && got.Mia === 100 && lagNow?.Ana?.n >= 3 && !errs.length;
console.log(ok ? 'ok pie-e2e' : 'FAIL', JSON.stringify({ lag, lagMove, x0, x1, x2, x3, kept, got, lagNow, errs }));
await b.close(); process.exit(ok ? 0 : 1);
