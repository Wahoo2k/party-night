// Gold Rush with three phones: two right answers swirl the pan, the wrong one makes the side bet, and gold waits for the reveal.
import { open } from './_open.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('gold');
await tv.waitForTimeout(4000); const a = (await state(s => ({ a: s.q.answer }))).a;
await phones.Ana.click(`.opt[data-i="${a}"]`); await phones.Raj.click(`.opt[data-i="${(a + 1) % 4}"]`); await phones.Mia.click(`.opt[data-i="${a}"]`);
await until(() => state(s => s.phase === 'pan')); await tv.waitForTimeout(600);
if (out) { await tv.screenshot({ path: out + '-pan.png' }); await phones.Ana.screenshot({ path: out + '-phone.png' }); }
const rajNoChest = !(await phones.Raj.$('[data-pan]')) && !!(await phones.Raj.$('[data-b]'));
if (out) await phones.Raj.screenshot({ path: out + '-bet.png' });
await phones.Ana.click('[data-pan]'); await phones.Mia.click('[data-pan]'); await phones.Raj.click('[data-b]'); await tv.waitForTimeout(500);
for (const n of ['Ana', 'Mia']) { const t = await phones[n].$('[data-t]'); if (t) { if (out) await phones[n].screenshot({ path: out + '-phone2.png' }); await t.click(); await tv.waitForTimeout(300); } }
await until(() => state(s => s.phase === 'reveal')); await tv.waitForTimeout(500);
const early = await tv.evaluate(() => [...document.querySelectorAll('.score b,.srow b')].map(e => e.textContent).join(','));
await until(() => state(s => s.settled)); await tv.waitForTimeout(1500); if (out) await tv.screenshot({ path: out + '-rev.png' });
const end = await state((s, by) => ({ scores: by(s.scores), ev: s.events.map(e => e.kind) })), shown = await tv.$$eval('.grev', e => e.length);
const ok = rajNoChest && early === '0,0,0' && end.ev.length === 3 && end.ev[2] === 'bet' && shown === 3 && Object.values(end.scores).every(x => x >= 0) && Object.values(end.scores).some(x => x > 0) && !errs.length;
console.log(ok ? 'ok gold-e2e' : 'FAIL', JSON.stringify({ rajNoChest, early, end, shown, errs }));
await b.close(); process.exit(ok ? 0 : 1);
