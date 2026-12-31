// Stunt Show with three real phones. Act one: Ana picks her second prop, drags it, aims and is ready; Raj does the same, then changes his
// aim; Mia drags an aim but never presses Ready, so that phone's aim is what counts when the time is up.
// Checks nothing of it shows on the TV or the other phones, everybody is fired as aimed, and the TV plays it to a result and on to act two.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('stunt'), { Ana, Raj, Mia } = phones;
await until(() => state(s => s.phase === 'aim'), 40000); for (const p of Object.values(phones)) await listened(p);
const sides = await tv.evaluate(async () => { const L = await import('/js/games/stunt-sim.js'), h = JSON.parse(localStorage.getItem('pg-host')); return Object.fromEntries(h.players.map(p => [p.name, L.cannon(h.state.slot[p.pid], 3).dir])); });
const drag = async (p, dx, dy) => { await p.waitForSelector('canvas.ssphcanvas'); const r = await (await p.$('canvas.ssphcanvas')).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height * 0.6; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(250); };
const mvs = () => tv.evaluate(() => { const s = window.__st(); return Object.fromEntries(s.players.map(p => [p.name, { ...s.mv[p.pid] }])); }), before = await mvs();
await Ana.click('.sscard:nth-child(2)'); await drag(Ana, 40, -30); const put = await mvs(), hand = await state((s, by) => by(s.hand)), placed = put.Ana.k === hand.Ana[1] && (put.Ana.x !== before.Ana.x || put.Ana.y !== before.Ana.y);
if (out) await Ana.screenshot({ path: out + '-prop.png' });
await Ana.click('[data-ss=next]'); await drag(Ana, 80 * sides.Ana, -90); if (out) await Ana.screenshot({ path: out + '-aim.png' }); await Ana.click('[data-ss=lock]');
await Raj.click('[data-ss=next]'); await drag(Raj, 60 * sides.Raj, -60); await Raj.click('[data-ss=lock]'); await Raj.waitForSelector('[data-ss=undo]'); const first = (await mvs()).Raj; await Raj.click('[data-ss=undo]'); await Raj.waitForSelector('[data-ss=lock]');
{ const r = await (await Raj.$('canvas.ssphcanvas')).boundingBox(); await Raj.mouse.click(r.x + r.width / 2, r.y + r.height * 0.25); await Raj.waitForTimeout(250); }   // a tap aims too
await Raj.click('[data-ss=lock]'); await tv.waitForTimeout(300); const second = (await mvs()).Raj, changed = first.dx !== second.dx || first.dy !== second.dy;
await Mia.click('[data-ss=next]'); await drag(Mia, 75 * sides.Mia, -85); const aimed = await mvs(), locked = await state((s, by) => by(s.lock));
const seen = await tv.evaluate(async () => { const g = await import('/js/games/stunt.js'), s = window.__st(); return JSON.stringify([g.tvView(s), g.phoneView(s, s.players.find(p => p.name === 'Mia').pid)]); }), secret = !/"mv"/.test(seen) && !seen.includes(`"x":${aimed.Ana.x},"y":${aimed.Ana.y}`);
await until(() => state(s => s.phase === 'go'), 60000); const after = await mvs(), kept = ['Ana', 'Raj', 'Mia'].every(n => JSON.stringify(after[n]) === JSON.stringify(aimed[n])), fired = await state(s => s.go.shots.length);
await tv.waitForTimeout(4600); if (out) await tv.screenshot({ path: out + '-go.png' }); const canvas = await tv.evaluate(() => !!document.querySelector('canvas.sscanvas')?.isConnected);
await until(() => state(s => s.phase === 'result'), 20000); await tv.waitForTimeout(1500); if (out) { await tv.screenshot({ path: out + '-result.png' }); await Ana.screenshot({ path: out + '-ana-result.png' }); }
const res = await state((s, by) => by(Object.fromEntries(s.res.map(r => [r.pid, [r.ring, r.by ? 'wrecked' : '', r.got]])))), slot = await state((s, by) => by(s.slot)), card = !!(await until(() => Ana.evaluate(() => !!document.querySelector('.paycard,[class*=pay]')), 5000));
await until(() => state(s => s.phase === 'aim' && s.rd === 1), 20000); const slot2 = await state((s, by) => by(s.slot)), moved = Object.keys(slot).every(n => slot[n] !== slot2[n]), fresh = !!(await until(() => Mia.evaluate(() => document.querySelector('.ssstat')?.textContent.startsWith('1.')), 15000));
const ok = placed && changed && locked.Ana && locked.Raj && !locked.Mia && secret && kept && fired === 3 && canvas && card && moved && fresh && !errs.length;
console.log(ok ? 'ok stunt-e2e' : 'FAIL', JSON.stringify({ placed, changed, locked, secret, kept, fired, canvas, card, moved, fresh, res, errs }));
await b.close(); process.exit(ok ? 0 : 1);
