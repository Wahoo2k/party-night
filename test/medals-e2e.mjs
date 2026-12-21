// Medal Rush with three phones, first event (Free Throws): Ana swipes straight up at the hoop, Raj swipes far off to
// the side (no basket either way), Mia doesn't shoot. Checks the phone runs the event, the TV hears it fast, and the medals.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('medals');
await tv.evaluate(() => { const s = window.__st(); if (s.phase === 'intro') s.plan[0] = 'hoops'; });   // events are picked at random; this test shoots baskets
await until(() => state(s => s.phase === 'play'), 40000);
for (const p of Object.values(phones)) await listened(p);
const swipe = async (p, dx) => { const c = await p.$('canvas.mdphcanvas'), r = await c.boundingBox(); const x0 = r.x + r.width / 2, y0 = r.y + r.height * 0.9; await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x0 + dx * r.width, y0 - r.height * 0.42, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(1000); };
const live = () => tv.evaluate(() => { const s = window.__st?.(); return s && s.d ? Object.fromEntries(s.players.map(p => [p.name, (s.d[p.pid]?.h || '')])) : {}; });
const t0 = Date.now(); await swipe(phones.Ana, 0); const seen = await until(async () => ((await live()).Ana || '').length >= 1, 5000); const lag = Date.now() - t0 - 600;   // the ball is in the air 0.6 s
await swipe(phones.Ana, 0); await swipe(phones.Raj, 0.6); await swipe(phones.Raj, -0.6);
if (out) { await tv.screenshot({ path: out + '-play.png' }); await phones.Ana.screenshot({ path: out + '-phone.png' }); }
const shots = await live();
await until(() => state(s => s.phase === 'replay'), 30000); await tv.waitForTimeout(2600);
if (out) await tv.screenshot({ path: out + '-replay.png' });
const replayed = await tv.evaluate(() => !!document.querySelector('canvas.mdcanvas')?.isConnected);
await until(() => state(s => s.phase === 'result'), 30000); await tv.waitForTimeout(2500);
if (out) { await tv.screenshot({ path: out + '-result.png' }); await phones.Ana.screenshot({ path: out + '-phone-result.png' }); }
const res = await state((s, by) => by(Object.fromEntries(s.res.map(x => [x.pid, x.medal]))));
const canvas = await tv.evaluate(() => !!document.querySelector('.mdpanel')); 
const ok = seen && lag < 1500 && shots.Ana === 'oo' && shots.Raj.length === 2 && !shots.Raj.includes('o') && replayed && res.Ana === 1 && res.Raj === 0 && res.Mia === 0 && canvas && !errs.length;
console.log(ok ? 'ok medals-e2e' : 'FAIL', JSON.stringify({ lag, shots, res, errs }));
await b.close(); process.exit(ok ? 0 : 1);
