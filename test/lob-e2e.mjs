// Lob Squad with three real phones: one battle, two against one. Setting up: Ana places a block by tapping, takes it back, swaps two
// weapons, and lets the phone finish; Raj only says ready; Mia never bothers. First throw: Ana picks a weapon, aims and locks it, Raj locks
// one and changes it, Mia aims but never presses Throw, so that phone sends it when the time is nearly up. Turn two: the same aim is
// loaded, untouched it still flies, and the weapon just fired is reloading. Last throw of the game: a giant snowball each.
// Checks aim stays off the TV and the other phones, everybody's throws count, and the TV plays them to a result.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('lob');
await until(() => state(s => s.phase === 'build'), 40000);
for (const p of Object.values(phones)) await listened(p);
const blk = () => state((s, by) => by(s.blk)), view = name => tv.evaluate(async n => { const g = await import('/js/games/lob.js'), s = window.__st(); return g.phoneView(s, s.players.find(q => q.name === n).pid); }, name), start = await blk();
// A tap on the setting-up pad at block (c, r) of this player's own fort.
const tapAt = async (p, name, c, r) => { const v = await view(name), [x, y] = await p.evaluate(async ([v, c, r]) => { const L = await import('/js/games/lob-sim.js'), f = L.dec(v.f), b = document.querySelector('canvas.lqphcanvas').getBoundingClientRect(), cu = Math.min((b.width - 16) / (L.P.w + 2.6), (b.height - 20) / ((L.P.h + 4) * L.CH)), x0 = (b.width - (L.P.w + 2) * cu) / 2, q = (c + 0.5) * cu + x0; return [b.left + (f.side ? b.width - q : q), b.bottom - 14 - (r + 0.5) * L.CH * cu]; }, [v, c, r]); await p.mouse.click(x, y); await p.waitForTimeout(250); };
const Ana = phones.Ana; await tapAt(Ana, 'Ana', 9, 0); const one = await blk(); await tapAt(Ana, 'Ana', 9, 0); const none = await blk(); await tapAt(Ana, 'Ana', 10, 0); if (out) { await Ana.screenshot({ path: out + '-build.png' }); await tv.screenshot({ path: out + '-tv-build.png' }); }
const was0 = (await view('Ana')).arms; await tapAt(Ana, 'Ana', 2, 1); if (out) await Ana.screenshot({ path: out + '-swap.png' }); await tapAt(Ana, 'Ana', 6, 5); await tv.waitForTimeout(200); const now0 = (await view('Ana')).arms, swapped = now0[0] === was0[3] && now0[3] === was0[0];
await Ana.click('[data-lq=done]'); await phones.Raj.click('[data-lq=done]'); await tv.waitForTimeout(300); const full = await blk(), built = one.Ana === start.Ana - 1 && none.Ana === start.Ana && full.Ana === 0 && full.Raj === 0 && full.Mia === start.Mia;
await until(() => state(s => s.phase === 'aim'), 50000); for (const p of Object.values(phones)) await listened(p);
const drag = async (p, dx, dy) => { await p.waitForSelector('canvas.lqphcanvas'); const r = await (await p.$('canvas.lqphcanvas')).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height * 0.7; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(200); };
const side = {}; for (const n of ['Ana', 'Raj', 'Mia']) side[n] = (await view(n)).side ? -1 : 1;
await drag(phones.Mia, 70 * side.Mia, -70); if (out) await phones.Mia.screenshot({ path: out + '-aim.png' });
const pick = async (p, i) => { await p.click(`[data-lqk="${i}"]`); await p.waitForTimeout(100); };
await pick(Ana, 2); await drag(Ana, 80 * side.Ana, -50); await Ana.click('[data-lq=lock]');
{ const r = await (await phones.Raj.$('canvas.lqphcanvas')).boundingBox(); await phones.Raj.mouse.click(r.x + r.width / 2, r.y + r.height * 0.3); await phones.Raj.waitForTimeout(200); }   // a tap aims too
await phones.Raj.click('[data-lq=lock]'); await phones.Raj.click('[data-lq=undo]'); await pick(phones.Raj, 1); await phones.Raj.click('[data-lq=lock]'); await tv.waitForTimeout(500);
const secret = !/"mv"/.test(JSON.stringify([await view('Mia'), await tv.evaluate(async () => { const g = await import('/js/games/lob.js'); return g.tvView(window.__st()); })])), locked = await state((s, by) => by(s.lock));
if (out) { await tv.screenshot({ path: out + '-tv-aim.png' }); await Ana.screenshot({ path: out + '-locked.png' }); }
await until(() => state(s => s.phase === 'go'), 40000); const mv = await state((s, by) => by(Object.fromEntries(Object.entries(s.mv).map(([p, m]) => [p, m.from])))), thrown = await state(s => s.bt[0].go.shots.filter(q => !q.kid).length);
await tv.waitForTimeout(3100); if (out) await tv.screenshot({ path: out + '-go.png' });
const canvas = await tv.evaluate(() => !!document.querySelector('canvas.lqcanvas')?.isConnected);
await until(() => state(s => s.phase === 'result'), 15000); await tv.waitForTimeout(900); if (out) { await tv.screenshot({ path: out + '-result.png' }); await Ana.screenshot({ path: out + '-ana-result.png' }); }
const res = await state((s, by) => by(Object.fromEntries(s.res.map(r => [r.pid, r.got])))), next = !!(await until(() => state(s => s.phase === 'aim' && s.turn === 1), 12000));
const aims = p => p.evaluate(() => document.querySelector('.lqstat')?.textContent), fresh = await until(async () => (await aims(phones.Mia)) === 'Not thrown yet', 5000), was = await state((s, by) => by(s.mv)), reload = (await view('Ana')).has[2] !== 'ok' || was.Ana.from === 2;   // a fort that went down comes back with everything loaded
if (out) await Ana.screenshot({ path: out + '-turn2.png' });
await until(() => state(s => s.phase === 'go'), 30000); const now = await state((s, by) => by(s.mv)), kept = JSON.stringify(was) === JSON.stringify(now);
// Straight to the last throw: a giant snowball each.
await until(() => state(s => s.phase === 'result'), 20000); await tv.evaluate(() => { const s = window.__st(); s.rd = s.rounds - 1; s.turn = 2; s.deadline = Date.now() + 200; });
await until(() => state(s => s.phase === 'aim' && s.turn === 3), 10000); for (const p of Object.values(phones)) await listened(p); for (const [n, p] of Object.entries(phones)) { await drag(p, 85 * side[n], -45); if (n !== 'Mia') await p.click('[data-lq=lock]'); } await tv.waitForTimeout(300); if (out) { await tv.screenshot({ path: out + '-tv-giant.png' }); await phones.Mia.screenshot({ path: out + '-giant.png' }); }
await until(() => state(s => s.phase === 'go'), 30000); const giant = await state((s, by) => s.bt[0].go.shots.length === 4 && s.bt[0].go.shots.every(q => q.k === 'giant') && Object.values(by(s.own)).filter(Boolean).length === 3);
await until(() => state(s => s.phase === 'result'), 20000); await tv.waitForTimeout(1800); if (out) { await tv.screenshot({ path: out + '-tv-won.png' }); await Ana.screenshot({ path: out + '-won.png' }); } const over = !!(await until(() => state(s => s.phase === 'over'), 15000)); if (out) { await tv.waitForTimeout(6000); await Ana.screenshot({ path: out + '-over.png' }); }
const ok = swapped && giant && built && fresh && thrown === 4 && kept && reload && secret && locked.Ana && locked.Raj && !locked.Mia && mv.Ana === 2 && mv.Raj === 1 && mv.Mia === 4 && canvas && next && over && !errs.length;
console.log(ok ? 'ok lob-e2e' : 'FAIL', JSON.stringify({ built, swapped, giant, thrown, secret, fresh, kept, reload, locked, mv, res, next, over, errs }));
await b.close(); process.exit(ok ? 0 : 1);
