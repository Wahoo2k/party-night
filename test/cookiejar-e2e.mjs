// The Cookie Jar with three phones: only the phone at the jar shows what is left, Ana sneaks two, everyone says what they
// found, the TV shows where the numbers stop adding up, and the two who vote for Ana each take two cookies from her.
import { open } from './_open.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('cookiejar');
const all = ['Ana', 'Raj', 'Mia'];
const shot = async (name, who) => { if (out) await (who ? phones[who] : tv).screenshot({ path: `${out}-${name}.png` }); };
await until(() => state(s => s.phase === 'pass'), 60000);
let peeks = 0, shotTurn = false;
for (let i = 0; i < 3; i++) {
  const who = await state((s, by) => by(Object.fromEntries(s.players.map(p => [p.pid, p.pid === s.order[s.turn]])))), at = Object.keys(who).find(k => who[k]);
  await until(() => phones[at].$('[data-t]'), 60000);
  for (const n of all) if (/Only you can see this/.test(await phones[n].textContent('body'))) peeks++;
  if (/missing/.test(await tv.textContent('.panel.cj'))) errs.push('the TV gave the theft away');
  if (!shotTurn && i === 1) { shotTurn = true; await tv.waitForTimeout(1500); await phones[at].locator('[data-t]').first().waitFor({ state: 'visible', timeout: 30000 }); await shot('pass'); await shot('phone-turn', at); await shot('phone-wait', all.find(n => n !== at)); }
  const want = at === 'Ana' ? 5 : 3, has = await phones[at].$(`[data-t="${want}"]`); await phones[at].locator(has ? `[data-t="${want}"]` : '[data-t]').first().click();
  await until(async () => (await state(s => (s.phase === 'pass' ? s.turn : 99))) > i);
}
await until(() => state(s => s.phase === 'claim')); await tv.waitForTimeout(900); await shot('claim');
const first = await state(s => s.players.find(p => p.pid === s.order[0]).name), say = all.filter(n => n !== first);
await shot('phone-claim', say[0]);
for (const n of say) { await until(() => phones[n].$('[data-c]'), 15000); const truth = await phones[n].$$eval('[data-c]', e => e.find(x => x.textContent.includes('truth')).dataset.c); await phones[n].click(`[data-c="${truth}"]`); }
await until(() => state(s => s.phase === 'vote')); await until(() => phones.Raj.$('[data-sw]')); await tv.waitForTimeout(900); await shot('vote'); await shot('phone-vote', 'Raj');
const gaps = await tv.$$eval('.cjgap', e => e.map(x => x.textContent).join()), line = await tv.textContent('.cjbreak'), hidden = await tv.$$eval('.cjtook', e => e.every(x => !x.textContent.trim()));
const tiles = await tv.$$eval('.cjp>b', e => e.map(x => x.textContent.trim()).join(',')), order = await state(s => s.order.map(pid => s.players.find(p => p.pid === pid).name).join(','));
if (tiles !== order) errs.push(`tiles not in jar order: ${tiles} vs ${order}`);
const pick = async (n, name) => { const i = await phones[n].$$eval('[data-sw]', (e, nm) => e.find(x => x.textContent.startsWith(nm)).dataset.sw, name); await phones[n].click(`[data-sw="${i}"]`); };
await pick('Raj', 'Mia'); await phones.Raj.waitForTimeout(700); await pick('Raj', 'Ana'); await tv.waitForTimeout(700); await shot('vote-live');
const live = await tv.$$eval('.cjtook.acc', e => e.map(x => x.textContent.trim()).join('|')); if (live !== '1 accusing') errs.push('live accusations: ' + live);
await pick('Mia', 'Ana'); await pick('Ana', 'Raj');
await until(() => state(s => s.phase === 'count')); await tv.waitForTimeout(1200); await shot('named');
const early = await tv.evaluate(() => [...document.querySelectorAll('.score b,.srow b')].map(e => e.textContent.replace(/\D/g, '')).join(','));
await until(() => state(s => s.phase === 'count' && s.stage === 'verdict')); await tv.waitForTimeout(2500); await shot('verdict');
await until(() => state(s => s.phase === 'result')); await tv.waitForTimeout(3500); await shot('result'); await shot('phone-result-Ana', 'Ana'); await shot('phone-result-Raj', 'Raj');
const r = await state((s, by) => ({ scores: by(s.scores), takes: by(s.takes), thief: by({ [s.thief]: 1 }), guilty: s.result.guilty }));
const ok = peeks === 3 && gaps === '−2' && /says/.test(line) && hidden && early === '0,0,0' && r.thief.Ana && r.guilty && r.takes.Ana === 5
  && r.scores.Ana === 100 && r.scores.Raj === 500 && r.scores.Mia === 500 && !errs.length;
console.log(ok ? 'ok cookiejar-e2e' : 'FAIL', JSON.stringify({ peeks, gaps, line, hidden, early, r, errs }));
await b.close(); process.exit(ok ? 0 : 1);
