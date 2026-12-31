// Party Boat with four real phones. Ana taps a place, locks, changes it and hangs on; Raj taps where the cake cart is and shoves it; Mia
// taps a place but never presses Lock in, so that phone sends it when the time is nearly up; Bo does nothing and stands still.
// Checks picks stay off the TV and the other team, every move counts, the TV plays the turn out, hanging on is off the next turn,
// then goes straight to the last turn and through to the winner.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], names = ['Ana', 'Raj', 'Mia', 'Bo'], { b, tv, phones, errs, state, until } = await open('boat', names);
tv.on('pageerror', e => errs.push(e.stack.split('\n').slice(0, 4).join(' ')));
await until(() => state(s => s.phase === 'aim'), 40000); for (const p of Object.values(phones)) await listened(p);
// Nobody is out of reach of the middle, and the cake cart is by the mast.
await tv.evaluate(() => { const s = window.__st(); s.things[0].x = 0; s.things[1].x = 1; });
const tap = async (p, x) => { const c = await p.waitForSelector('canvas.btphcanvas'), r = await c.boundingBox(); await p.mouse.click(r.x + r.width / 2 + x * (r.width - 14) / 9.3, r.y + r.height / 2); await p.waitForTimeout(200); };
await tv.waitForTimeout(300); await phones.Bo.waitForTimeout(100);
await tap(phones.Ana, 2); if (out) await phones.Ana.screenshot({ path: out + '-ana.png' }); await phones.Ana.click('[data-bt=lock]'); await tv.waitForTimeout(300); const first = await state((s, by) => [by(s.mv).Ana, by(s.lock).Ana]);
await phones.Ana.click('[data-bt=undo]'); await phones.Ana.click('[data-bt=hold]'); await phones.Ana.click('[data-bt=lock]');
const cart = await state(s => s.things[0].x); await tap(phones.Raj, cart); await phones.Raj.click('[data-d="1"]'); if (out) await phones.Raj.screenshot({ path: out + '-raj.png' }); await phones.Raj.click('[data-bt=lock]');
await tap(phones.Mia, -2); await tv.waitForTimeout(300);
const view = await tv.evaluate(async () => { const g = await import('/js/games/boat.js'), s = window.__st(), id = n => s.players.find(p => p.name === n).pid, t = s.teamOf[id('Ana')], foe = s.players.find(p => s.teamOf[p.pid] !== t).pid; return [JSON.stringify(g.tvView(s)), g.phoneView(s, foe).floor.find(f => f.name === 'Ana').mv]; });
const secret = !/"mv"/.test(view[0]) && !view[1], locked = await state((s, by) => by(s.lock)); if (out) await tv.screenshot({ path: out + '-tv-aim.png' });
await until(() => state(s => s.phase === 'go'), 45000); const mv = await state((s, by) => by(s.mv)), stood = await state((s, by) => by(s.go.people).Bo.x === by(s.go.from).Bo);
await tv.waitForTimeout(4600); if (out) await tv.screenshot({ path: out + '-tv-go.png' }); const canvas = await tv.evaluate(() => !!document.querySelector('canvas.btcanvas')?.isConnected);
await until(() => state(s => s.phase === 'result'), 15000); await tv.waitForTimeout(900); if (out) { await tv.screenshot({ path: out + '-tv-result.png' }); await phones.Raj.screenshot({ path: out + '-result.png' }); }
const next = !!(await until(() => state(s => s.phase === 'aim' && s.turn === 1), 12000)), tired = !!(await until(() => phones.Ana.evaluate(() => document.querySelector('[data-bt=hold]')?.disabled), 5000));
// Straight to the last turn, and to the end.
await tv.evaluate(() => { window.__st().deadline = Date.now() + 100; }); await until(() => state(s => s.phase === 'result'), 20000);
await tv.evaluate(() => { const s = window.__st(); s.rd = s.rounds - 1; s.turn = 2; s.deadline = Date.now() + 200; }); await until(() => state(s => s.phase === 'aim' && s.turn === 3), 10000);
const wave = await state(s => Math.abs(s.wave)); for (const p of Object.values(phones)) { await listened(p); await tap(p, 0); await p.click('[data-bt=lock]'); } if (out) await phones.Mia.screenshot({ path: out + '-last.png' });
const quick = !!(await until(() => state(s => s.phase === 'go'), 5000)), over = !!(await until(() => state(s => s.phase === 'over'), 30000)); await tv.waitForTimeout(2500); if (out) { await tv.screenshot({ path: out + '-tv-over.png' }); await phones.Ana.screenshot({ path: out + '-over.png' }); }
const ok = first?.[0]?.x === 2 && first[1] && secret && locked.Ana && locked.Raj && !locked.Mia && mv.Ana?.k === 'hold' && mv.Raj?.k === 'push' && mv.Raj.d === 1 && mv.Mia?.x === -2 && !mv.Bo && stood && canvas && next && tired && wave > 1 && quick && over && !errs.length;
console.log(ok ? 'ok boat-e2e' : 'FAIL', JSON.stringify({ first, secret, locked, mv, stood, canvas, next, tired, wave, quick, over, errs }));
await b.close(); process.exit(ok ? 0 : 1);
