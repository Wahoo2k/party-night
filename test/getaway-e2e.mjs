// Slow Getaway with four real phones, first turn: one plays a card, one plays and changes it, one plays the same card
// as the first, and one never touches the phone. Checks cards stay secret until the reveal, the right cards count, only
// one of the matching pair gets through, and the TV plays it out to the next turn.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('getaway', ['Ana', 'Raj', 'Mia', 'Leo']);
await until(() => state(s => s.phase === 'pick'), 40000);
for (const p of Object.values(phones)) await listened(p);
const tap = async (n, c) => { await phones[n].click(`.gwcard[data-card="${c}"]`); await phones[n].waitForTimeout(200); }, says = n => phones[n].evaluate(() => document.querySelector('.panel, #app, body').innerText);
const before = await says('Leo'); await tap('Ana', 5); await tap('Raj', 2); await tap('Raj', 3); await tap('Mia', 5); await tv.waitForTimeout(400);
const told = /not played yet/i.test(before) && /not played yet/i.test(await says('Leo')) && /you played 3/i.test(await says('Raj')) && /you played 5/i.test(await says('Ana'));
const secret = await tv.evaluate(async () => { const g = await import('/js/games/getaway.js'), s = window.__st(), id = n => s.players.find(p => p.name === n).pid, a = JSON.stringify([g.tvView(s), g.phoneView(s, id('Leo'))]); s.play[id('Ana')] = 6; const same = a === JSON.stringify([g.tvView(s), g.phoneView(s, id('Leo'))]); s.play[id('Ana')] = 5; return same; });
if (out) { await tv.screenshot({ path: out + '-tv-pick.png' }); await phones.Ana.screenshot({ path: out + '-ana.png' }); await phones.Leo.screenshot({ path: out + '-leo.png' }); }
await tv.evaluate(() => { window.__st().deadline = Date.now() + 1500; });   // Leo runs out of time
await until(() => state(s => s.phase === 'go'), 15000); const plays = await state((s, by) => by(s.go.plays)); await tv.waitForTimeout(2300); if (out) await tv.screenshot({ path: out + '-go.png' });
const leo = await says('Leo'), canvas = await tv.evaluate(() => !!document.querySelector('.gwpanel canvas')?.isConnected);
const next = !!(await until(() => state(s => s.phase === 'pick' && s.turn === 2), 40000)); await tv.waitForTimeout(500);
const pos = await state((s, by) => by(s.pos)), hand = await phones.Raj.$$eval('.gwcard[data-card]:not([disabled])', l => l.map(e => +e.dataset.card));
const one = [pos.Ana, pos.Mia].filter(q => q === 0).length === 1, ok = told && secret && plays.Ana === 5 && plays.Raj === 3 && plays.Mia === 5 && plays.Leo === 1 && /time ran out/i.test(leo) && canvas && next && one && hand.length === 5 && !hand.includes(3) && !errs.length;
console.log(ok ? 'ok getaway-e2e' : 'FAIL', JSON.stringify({ told, secret, plays, leo: leo.slice(0, 160), canvas, next, pos, hand, errs })); await b.close(); process.exit(ok ? 0 : 1);
