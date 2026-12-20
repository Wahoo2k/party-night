// Gum Shy with three phones: Ana blows a few puffs and stops, Raj blows until his bubble pops, Mia blows a little.
// Checks the fast lane (counts reach the TV without a full update, and quickly), the pop, and the round's points.
import { open } from './_open.mjs';
import { listened } from './_setup.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('gum');
await until(() => state(s => s.phase === 'blow'), 40000);
for (const p of Object.values(phones)) await listened(p);
const live = () => tv.evaluate(() => { const s = window.__st?.(); return s && s.n ? Object.fromEntries(s.players.map(p => [p.name, s.n[p.pid]])) : {}; });
const lim = await state((s, by) => by(s.lim));
// Tap lag: from Ana's tap on the phone to the count on the TV.
const t0 = Date.now(); await phones.Ana.click('[data-blow]');
const seen = await until(async () => (await live()).Ana >= 1, 5000); const lag = Date.now() - t0;
for (let i = 0; i < 4; i++) await phones.Ana.click('[data-blow]');
for (let i = 0; i < 2; i++) await phones.Mia.click('[data-blow]');
for (let i = 0; i < lim.Raj + 2 && await phones.Raj.$('[data-blow]'); i++) await phones.Raj.click('[data-blow]').catch(() => {});
await until(() => state(s => Object.keys(s.popped).length === 1), 5000);
if (out) { await tv.waitForTimeout(300); await tv.screenshot({ path: out + '-blow.png' }); await phones.Ana.screenshot({ path: out + '-phone.png' }); await phones.Raj.screenshot({ path: out + '-phone-pop.png' }); }
const canvas = await tv.evaluate(() => !!document.querySelector('.gmfloor canvas'));
await until(() => state(s => s.phase === 'result'), 15000); await tv.waitForTimeout(800);
if (out) { await tv.screenshot({ path: out + '-result.png' }); await phones.Ana.screenshot({ path: out + '-phone-result.png' }); }
const got = await state((s, by) => by(s.got));
const ok = seen && lag < 1500 && canvas && got.Ana === 5 * 10 + 100 && got.Raj === 0 && got.Mia === 20 && !errs.length;
console.log(ok ? 'ok gum-e2e' : 'FAIL', JSON.stringify({ lag, got, lim, canvas, errs }));
await b.close(); process.exit(ok ? 0 : 1);
