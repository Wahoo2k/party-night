// Lob Squad with three real phones. Building: Ana places blocks by tapping, takes one back and puts it up again, Raj lets the phone do it,
// Mia never bothers. First throw: Ana aims an ice ball and locks it, Raj locks one and changes it, Mia aims but never presses Throw, so that
// phone sends it when the time is nearly up. Turn two: the same aim is loaded, and untouched it still flies.
// Checks aim stays off the TV and the other phones, everybody's throws count, and the TV plays them to a result.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('lob');
await until(() => state(s => s.phase === 'build'), 40000);
for (const p of Object.values(phones)) await listened(p);
const blk = () => state((s, by) => by(s.blk)), start = await blk(), sq = async (p, name, i) => { const pv = await tv.evaluate(async n => { const g = await import('/js/games/lob.js'), s = window.__st(); return g.phoneView(s, s.players.find(q => q.name === n).pid); }, name), [x, y] = await p.evaluate(async ([v, i]) => { const L = await import('/js/games/lob-sim.js'), f = L.dec(v.f), q = i < 0 ? v.mine.at(-1) : L.slots(f)[i], b = document.querySelector('canvas.lqphcanvas').getBoundingClientRect(), P = L.plan(f.n), rows = Math.max(...P.towers.map(t => t.h)) + 3, cu = Math.min((b.width - 16) / (P.w + 2.6), (b.height - 26) / (rows * L.CH)), x0 = (b.width - (P.w + 2) * cu) / 2, c = (q[0] + 0.5) * cu + x0; return [b.left + (f.side ? b.width - c : c), b.bottom - 18 - (q[1] + 0.5) * L.CH * cu]; }, [pv, i]); await p.mouse.click(x, y); await p.waitForTimeout(250); };
await sq(phones.Ana, 'Ana', 0); const one = await blk(); await sq(phones.Ana, 'Ana', -1); const none = await blk(); await sq(phones.Ana, 'Ana', 1); if (out) { await phones.Ana.screenshot({ path: out + '-build.png' }); await tv.screenshot({ path: out + '-tv-build.png' }); }
const chest = await (async () => { const n = await state((s, by) => by(s.teamOf)), t = n.Ana, to = await state(s => s.crown) .then(c => 1 - c[t]); await tv.evaluate(() => 0); const pt = await phones.Ana.evaluate(async ([f0, i]) => { const L = await import('/js/games/lob-sim.js'), f = L.dec(f0), b = document.querySelector('canvas.lqphcanvas').getBoundingClientRect(), P = L.plan(f.n), rows = Math.max(...P.towers.map(t => t.h)) + 3, cu = Math.min((b.width - 16) / (P.w + 2.6), (b.height - 26) / (rows * L.CH)), x0 = (b.width - (P.w + 2) * cu) / 2, q = L.chestAt(f, i), c = q.c * cu + x0; return [b.left + (f.side ? b.width - c : c), b.bottom - 18 - (q.r * L.CH + 0.5) * cu]; }, [(await state(s => s.f))[t], to]); await phones.Ana.mouse.click(...pt); await tv.waitForTimeout(300); return (await state(s => s.crown))[t] === to; })();   // a tap on the other chest moves the crown
await phones.Raj.click('[data-lq=fill]'); await tv.waitForTimeout(300); const full = await blk(), built = one.Ana === start.Ana - 1 && none.Ana === start.Ana && full.Ana === start.Ana - 1 && full.Raj === 0 && full.Mia === start.Mia;
await until(() => state(s => s.phase === 'aim'), 40000);
for (const p of Object.values(phones)) await listened(p);
const drag = async (p, dx, dy) => { await p.waitForSelector('canvas.lqphcanvas'); const r = await (await p.$('canvas.lqphcanvas')).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height * 0.7; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(200); };
const side = await state((s, by) => by(Object.fromEntries(Object.entries(s.teamOf).map(([k, t]) => [k, t ? -1 : 1]))));
await drag(phones.Mia, 70 * side.Mia, -70); if (out) await phones.Mia.screenshot({ path: out + '-aim.png' });
await phones.Ana.click('[data-lqk=ice]'); await drag(phones.Ana, 80 * side.Ana, -60); await phones.Ana.click('[data-lq=lock]');
{ const r = await (await phones.Raj.$('canvas.lqphcanvas')).boundingBox(); await phones.Raj.mouse.click(r.x + r.width / 2, r.y + r.height * 0.3); await phones.Raj.waitForTimeout(200); }   // a tap aims too
 await phones.Raj.click('[data-lq=lock]'); await phones.Raj.click('[data-lq=undo]'); await phones.Raj.click('[data-lqk=bounce]'); await phones.Raj.click('[data-lq=lock]'); await tv.waitForTimeout(500);
const view = await tv.evaluate(async () => { const g = await import('/js/games/lob.js'), s = window.__st(); return JSON.stringify([g.tvView(s), g.phoneView(s, s.players.find(p => p.name === 'Mia').pid)]); });
const secret = !/"mv"/.test(view), locked = await state((s, by) => by(s.lock));
if (out) { await tv.screenshot({ path: out + '-tv-aim.png' }); await phones.Ana.screenshot({ path: out + '-locked.png' }); }
await until(() => state(s => s.phase === 'go'), 40000); const mv = await state((s, by) => by(Object.fromEntries(s.go.shots.map(q => [q.pid, q.k]))));
await tv.waitForTimeout(3100); if (out) await tv.screenshot({ path: out + '-go.png' });
const canvas = await tv.evaluate(() => !!document.querySelector('canvas.lqcanvas')?.isConnected);
await until(() => state(s => s.phase === 'result'), 15000); await tv.waitForTimeout(900); if (out) { await tv.screenshot({ path: out + '-result.png' }); await phones.Ana.screenshot({ path: out + '-ana-result.png' }); }
const res = await state((s, by) => by(Object.fromEntries(s.res.map(r => [r.pid, r.got])))), next = !!(await until(() => state(s => s.phase === 'aim' && s.turn === 1), 12000));
const aims = p => p.evaluate(() => document.querySelector('.lqstat')?.textContent), fresh = await until(async () => (await aims(phones.Mia)) === 'Not thrown yet', 5000), was = await state((s, by) => by(s.mv));
if (out) await phones.Mia.screenshot({ path: out + '-turn2.png' });
await until(() => state(s => s.phase === 'go'), 30000); const again = await state(s => s.go.shots.length), now = await state((s, by) => by(s.mv)), kept = JSON.stringify(was) === JSON.stringify(now);
// Straight to the last throw: fresh forts and one giant snowball a team, turned by everybody who drags it.
await until(() => state(s => s.phase === 'result'), 20000); await tv.evaluate(() => { const s = window.__st(); s.rd = s.rounds - 1; s.turn = 2; s.deadline = Date.now() + 200; });
await until(() => state(s => s.phase === 'aim' && s.turn === 3), 10000); for (const p of Object.values(phones)) await listened(p); for (const [n, p] of Object.entries(phones)) { await drag(p, 85 * side[n], n === 'Raj' ? -75 : -35); if (n !== 'Mia') await p.click('[data-lq=lock]'); } await tv.waitForTimeout(300); if (out) { await tv.screenshot({ path: out + '-tv-giant.png' }); await phones.Raj.screenshot({ path: out + '-giant.png' }); }
await until(() => state(s => s.phase === 'go'), 30000); const last = await state((s, by) => [s.turn, s.go.shots.map(q => q.k + q.side).join(), Object.keys(by(s.own)).filter(n => by(s.own)[n]).join()]), giant = last?.[1] === 'giant0,giant1' && last[2].split(',').length === 3;
const ok = chest && giant && built && fresh && again === 4 && kept && secret && locked.Ana && locked.Raj && !locked.Mia && mv.Ana === 'ice' && mv.Raj === 'bounce' && mv.Mia === 'splat' && canvas && next && !errs.length;
console.log(ok ? 'ok lob-e2e' : 'FAIL', JSON.stringify({ built, chest, giant, last, secret, fresh, again, kept, locked, mv, res, next, errs }));
await b.close(); process.exit(ok ? 0 : 1);
