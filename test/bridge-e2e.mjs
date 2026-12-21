// Bridge Out with three phones: Ana drags two struts onto the first gap with her finger, takes one out and puts it back
// with Undo, and taps Done; Raj builds by tapping a bolt and then a dot; Mia builds nothing. Then the bolts, the truck
// and the points. Checks that what a thumb builds is what the TV drives over.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
import { LEVELS } from '../js/games/bridge-kit.js';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('bridge');
await until(() => state(s => s.phase === 'build'), 60000);
for (const p of Object.values(phones)) await listened(p);
const id = await state(s => s.plan[0]), L = LEVELS[id], PAD = 0.62;
const at = async (p, x, y) => { const r = await (await p.$('canvas.brphcanvas')).boundingBox(), U = Math.min(r.width / (L.W + PAD * 2), r.height / (L.hi - L.lo + PAD * 2)); return [r.x + (r.width - L.W * U) / 2 + x * U, r.y + (r.height - (L.hi - L.lo) * U) / 2 + (L.hi - y) * U]; };
const drag = async (p, a, c) => { const [x0, y0] = await at(p, ...a), [x1, y1] = await at(p, ...c); await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 3 }); await p.mouse.move(x1, y1, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(150); };
const tapAt = async (p, a) => { const [x, y] = await at(p, ...a); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(150); };
const half = id === 'creek' ? [[[0, -2], [2, 0]], [[6, -2], [4, 0]]] : [[[4, -2], [2, 0]], [[4, -2], [6, 0]], [[4, -2], [4, 0]]];
for (const [f, t] of half) await drag(phones.Ana, f, t);
await phones.Ana.click('[data-tool=cut]'); { const [f, t] = half[0]; await tapAt(phones.Ana, [(f[0] + t[0]) / 2, (f[1] + t[1]) / 2]); }
const cut = await phones.Ana.textContent('#brmoney'); await phones.Ana.click('#brundo'); const back = await phones.Ana.textContent('#brmoney');
await phones.Raj.click('[data-tool=steel]'); for (const [f, t] of half) { await tapAt(phones.Raj, f); await tapAt(phones.Raj, t); }
if (out) { await phones.Ana.screenshot({ path: out + '-build.png' }); await tv.screenshot({ path: out + '-tv-build.png' }); }
for (const n of ['Ana', 'Raj', 'Mia']) { await phones[n].click('#brdone'); await phones[n].waitForTimeout(150); }
await until(() => state(s => s.phase === 'bolt'), 20000);
const m = await state((s, by) => by(s.b));
await tv.waitForTimeout(1200);
if (out) { await phones.Ana.screenshot({ path: out + '-bolt.png' }); await tv.screenshot({ path: out + '-tv-bolt.png' }); }
for (const p of Object.values(phones)) for (let i = 0; i < 2; i++) if (await p.$('#brgo')) { await tapAt(p, half[0][0]); if (out && !i) await p.screenshot({ path: out + '-bolt2.png' }); await p.click('#brgo', { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(500); }
const bolts = await state(s => [Object.keys(s.loose).length, Object.keys(s.tight).length]);
await until(() => state(s => s.phase === 'drive'), 60000);
const shots = [];
for (let k = 0; k < 3; k++) { await until(() => state(new Function('s', `return s.phase === 'drive' && s.heat === ${k}`)), 40000); for (const [i, ms] of [3000, 3000, 3200].entries()) { await tv.waitForTimeout(ms); if (out) await tv.screenshot({ path: `${out}-drive${k}${i}.png` }); } shots.push(await tv.evaluate(() => !!document.querySelector('canvas.brcanvas')?.isConnected)); }
await until(() => state(s => s.phase === 'result'), 60000); await tv.waitForTimeout(1800);
if (out) { await tv.screenshot({ path: out + '-tv-result.png' }); await phones.Ana.screenshot({ path: out + '-result.png' }); }
const runs = await state((s, by) => by(s.runs)), sc = await state((s, by) => by(s.scores));
const ok = m.Ana?.length === half.length && m.Raj?.length === half.length && m.Raj.every(q => q[4] === 'steel') && m.Ana.every(q => q[4] === 'wood') && !(m.Mia || []).length && cut !== back && bolts[0] === 2 && bolts[1] === 2 && !runs.Mia.ok && shots.every(Boolean) && sc.Ana > 0 && !errs.length;
console.log(ok ? 'ok bridge-e2e' : 'FAIL', JSON.stringify({ id, m, cut, back, bolts, shots, runs, sc, errs }));
await b.close(); process.exit(ok ? 0 : 1);
