// Bump Off with three real phones, first turn: Ana drags an arrow and locks it, Raj braces, Mia drags but never locks.
// Checks the moves stay off the TV and the other phones, all of them count, and the TV plays the crash to a result.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('bumpoff');
await until(() => state(s => s.phase === 'aim'), 40000);
for (const p of Object.values(phones)) await listened(p);
const drag = async (p, dx, dy) => { await p.waitForSelector('canvas.bophcanvas'); const r = await (await p.$('canvas.bophcanvas')).boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(200); };
await drag(phones.Mia, 40, 30);
if (out) await phones.Mia.screenshot({ path: out + '-aim.png' });
await drag(phones.Ana, 90, -40); await phones.Ana.click('[data-bo=lock]');
await phones.Raj.click('[data-bo=brace]'); await tv.waitForTimeout(500);
const view = await tv.evaluate(async () => { const g = await import('/js/games/bumpoff.js'), s = window.__st(); return JSON.stringify([g.tvView(s), g.phoneView(s, s.players.find(p => p.name === 'Mia').pid)]); });
const secret = !/"mv"/.test(view), locked = await state((s, by) => by(s.lock));
if (out) { await tv.screenshot({ path: out + '-tv-aim.png' }); await phones.Ana.screenshot({ path: out + '-locked.png' }); }
await until(() => state(s => s.phase === 'go'), 35000); const mv = await state((s, by) => by(s.go.mv)), falls = await state(s => s.go.falls.length);
await tv.waitForTimeout(3300); if (out) await tv.screenshot({ path: out + '-go.png' });
const canvas = await tv.evaluate(() => !!document.querySelector('canvas.bocanvas')?.isConnected);
await until(() => state(s => s.phase === 'result'), 15000); await tv.waitForTimeout(900); if (out) await tv.screenshot({ path: out + '-result.png' });
const res = await state((s, by) => by(Object.fromEntries(s.res.map(r => [r.pid, r.got])))), next = !!(await until(() => state(s => s.phase === 'aim' && (s.turn === 1 || s.rd === 1)), 18000));
const ok = secret && locked.Ana && locked.Raj && !locked.Mia && Array.isArray(mv.Ana) && mv.Raj === 'brace' && Array.isArray(mv.Mia) && canvas && next && !errs.length;
console.log(ok ? 'ok bumpoff-e2e' : 'FAIL', JSON.stringify({ secret, locked, mv, falls, res, next, errs }));
await b.close(); process.exit(ok ? 0 : 1);
