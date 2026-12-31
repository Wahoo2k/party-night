// Flashlight Tag with four real phones, first turn: one sneaks, aims and locks; one locks and changes it; one taps but never
// locks; one never touches the phone. Checks picks stay off the TV, everyone ends up where they chose with their light the
// way they pointed it, and the TV plays it through to points and the next turn.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('flashlight', ['Ana', 'Raj', 'Mia', 'Leo']);
await until(() => state(s => s.phase === 'pick'), 40000);
for (const p of Object.values(phones)) await listened(p);
const at = await state((s, by) => by(s.at)), dir = await state((s, by) => by(s.dir));
// Where a square is on a phone's pad (the same camera as the game's spot(); the pad slides sideways after a tap).
const px = async (p, [gx, gy]) => { const r = await p.locator('.ftphcanvas').boundingBox(), [x0, y0, w, h] = await p.$eval('.ftphcanvas', c => c._box); return [r.x + x0 + ((gx + 1.5) / 34) * w, r.y + y0 + h * (1 - (0.35 + (19.5 - gy) * Math.sin((62 * Math.PI) / 180)) / (34 * 990 / 1600))]; };
const tap = async (n, sq) => { const [x, y] = await px(phones[n], sq); await phones[n].mouse.click(x, y); await phones[n].waitForTimeout(600); };
const spot = (n, k) => tv.evaluate(async ([at, k, busy]) => { const m = await import('/js/games/flashlight-map.js'), l = [...m.reachable(0, at, m.reachFor(4, false)).values()].filter(q => q.d >= 3 && !busy.some(b => Math.hypot(b[0] - q.x, b[1] - q.y) < 2)); return [l[k % l.length].x, l[k % l.length].y]; }, [at[n], k, Object.values(at)]);
const ana = await spot('Ana', 9), raj = await spot('Raj', 14), mia = await spot('Mia', 20), shut = await phones.Ana.$eval('[data-ft=lock]', e => e.disabled);
await tap('Ana', ana); await tap('Ana', [ana[0] > 15 ? ana[0] - 6 : ana[0] + 6, ana[1]]); if (out) await phones.Ana.screenshot({ path: out + '-ana-aim.png' }); await phones.Ana.click('[data-ft=lock]');
await tap('Raj', raj); await phones.Raj.click('[data-ft=lock]'); await phones.Raj.click('[data-ft=undo]'); await phones.Raj.waitForSelector('[data-ft=lock]'); await phones.Raj.click('[data-fts=go]'); await tap('Raj', at.Raj); await phones.Raj.click('[data-ft=lock]');
await tap('Mia', mia); await tv.waitForTimeout(400);
const secret = await tv.evaluate(async () => { const g = await import('/js/games/flashlight.js'), s = window.__st(), id = n => s.players.find(p => p.name === n).pid; return !/"to"/.test(JSON.stringify([g.tvView(s), g.phoneView(s, id('Leo')), g.phoneView(s, id('Mia'))])); }), locked = await state((s, by) => by(s.lock));
if (out) { await tv.screenshot({ path: out + '-tv-pick.png' }); await phones.Ana.screenshot({ path: out + '-ana.png' }); await phones.Leo.screenshot({ path: out + '-leo.png' }); }
await until(() => state(s => s.phase === 'go'), 60000); const go = await state((s, by) => ({ at: by(s.go.at), a: by(s.go.a) })); await tv.waitForTimeout(1500); if (out) await tv.screenshot({ path: out + '-dark.png' }); await tv.waitForTimeout(1900); if (out) await tv.screenshot({ path: out + '-go.png' });
const canvas = await tv.evaluate(() => !!document.querySelector('canvas.ftcanvas')?.isConnected);
await until(() => state(s => s.phase === 'result'), 15000); await tv.waitForTimeout(1500); if (out) { await tv.screenshot({ path: out + '-result.png' }); await phones.Ana.screenshot({ path: out + '-ana-result.png' }); }
const next = !!(await until(() => state(s => s.phase === 'pick' && s.turn === 1), 12000));
const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= 1.5, east = ana[0] <= 15;   // two people after one square: the second stands beside it
const ok = shut && secret && locked.Ana && locked.Raj && !locked.Mia && !locked.Leo && near(go.at.Ana, ana) && near(go.at.Raj, at.Raj) && near(go.at.Mia, mia) && near(go.at.Leo, at.Leo) && Math.abs(Math.cos(go.a.Ana) - (east ? 1 : -1)) < 0.05 && go.a.Leo === dir.Leo && canvas && next && !errs.length;
console.log(ok ? 'ok flashlight-e2e' : 'FAIL', JSON.stringify({ shut, secret, locked, at, ana, raj, mia, go, next, errs })); await b.close(); process.exit(ok ? 0 : 1);
