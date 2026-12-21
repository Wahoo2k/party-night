// Groan Town with four real phones, first hour: one locks a move, one locks and changes it, one taps but never locks and
// one never touches the phone. Checks picks stay off the TV, everyone moves as they chose (or stays put), and the TV
// plays it through to points and the next hour.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('groan', ['Ana', 'Raj', 'Mia', 'Leo']);
await until(() => state(s => s.phase === 'pick'), 40000);
for (const p of Object.values(phones)) await listened(p);
const at = await state((s, by) => by(s.at)), lit = p => p.$$eval('.gtspot.go:not([disabled])', l => l.map(e => +e.dataset.to)), away = async n => (await lit(phones[n])).find(i => i !== at[n]), tap = async (n, i) => { await phones[n].click(`.gtspot[data-to="${i}"]`); await phones[n].waitForTimeout(150); };
const reach = (await Promise.all(Object.values(phones).map(async p => (await lit(p)).length))).every(n => n >= 3), ana = await away('Ana'), raj = await away('Raj'), mia = await away('Mia');
await tap('Ana', ana); await phones.Ana.click('[data-gt=lock]'); await tap('Raj', raj); await phones.Raj.click('[data-gt=lock]'); await phones.Raj.click('[data-gt=undo]'); await phones.Raj.waitForSelector('[data-gt=lock]'); await tap('Raj', at.Raj); await phones.Raj.click('[data-gt=lock]'); await tap('Mia', mia); await tv.waitForTimeout(400);
const secret = await tv.evaluate(async () => { const g = await import('/js/games/groan.js'), s = window.__st(), id = n => s.players.find(p => p.name === n).pid; return !/"to"/.test(JSON.stringify([g.tvView(s), g.phoneView(s, id('Leo')), g.phoneView(s, id('Mia'))])); }), locked = await state((s, by) => by(s.lock));
if (out) { await tv.screenshot({ path: out + '-tv-pick.png' }); await phones.Ana.screenshot({ path: out + '-ana.png' }); await phones.Leo.screenshot({ path: out + '-leo.png' }); }
await until(() => state(s => s.phase === 'go'), 45000); const mv = await state((s, by) => by(s.go.mv)); await tv.waitForTimeout(2000); if (out) await tv.screenshot({ path: out + '-go.png' });
const canvas = await tv.evaluate(() => !!document.querySelector('canvas.gtcanvas')?.isConnected);
await until(() => state(s => s.phase === 'result'), 15000); await tv.waitForTimeout(1500); if (out) { await tv.screenshot({ path: out + '-result.png' }); await phones.Ana.screenshot({ path: out + '-ana-result.png' }); }
const next = !!(await until(() => state(s => (s.phase === 'pick' && s.hour === 1) || s.phase === 'dawn'), 12000));
const ok = reach && secret && locked.Ana && locked.Raj && !locked.Mia && !locked.Leo && mv.Ana[1] === ana && mv.Raj[1] === at.Raj && mv.Mia[1] === mia && mv.Leo[1] === at.Leo && canvas && next && !errs.length;
console.log(ok ? 'ok groan-e2e' : 'FAIL', JSON.stringify({ reach, secret, locked, at, mv, next, errs })); await b.close(); process.exit(ok ? 0 : 1);
