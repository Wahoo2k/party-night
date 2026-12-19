// The Cookie Jar with three phones: promises show on the TV, the jar goes round and only the phone at the jar shows
// what is left, the room votes Ana the Cookie Thief, and her cookies go to the two who caught her.
import { open } from './_open.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('cookiejar');
const shot = async (name, who) => { if (out) await (who ? phones[who] : tv).screenshot({ path: `${out}-${name}.png` }); };
await until(() => phones.Ana.$('[data-p="2"]'), 60000);
await phones.Ana.click('[data-p="2"]'); await phones.Raj.click('[data-p="3"]'); await tv.waitForTimeout(700);
const said = await tv.$$eval('.cjsay', e => e.map(x => x.textContent.trim()).join('|'));
await shot('talk'); await shot('phone-talk', 'Ana');
await tv.click('[data-host=next]'); await until(() => state(s => s.phase === 'pass'));
let peeks = 0, shotTurn = false;
for (let i = 0; i < 3; i++) {
  const who = await state((s, by) => by(Object.fromEntries(s.players.map(p => [p.pid, p.pid === s.order[s.turn]])))); const at = Object.keys(who).find(k => who[k]);
  await until(() => phones[at].$('[data-t="0"]'));
  for (const n of ['Ana', 'Raj', 'Mia']) if (/left in the jar/.test(await phones[n].textContent('body'))) peeks++;
  if (/left in the jar|\d+ left/.test(await tv.textContent('.panel.cj'))) errs.push('the TV showed what is left');
  if (!shotTurn) { shotTurn = true; await tv.waitForTimeout(500); await shot('pass'); await shot('phone-turn', at); await shot('phone-wait', ['Ana', 'Raj', 'Mia'].find(n => n !== at)); }
  const want = at === 'Ana' ? 4 : at === 'Raj' ? 2 : 0, have = await phones[at].$$eval('[data-t]', e => e.length - 1);
  await phones[at].click(`[data-t="${Math.min(want, have)}"]`); await phones[at].click('#cjgo');
  await until(async () => (await state(s => (s.phase === 'pass' ? s.turn : 99))) > i);
}
await until(() => state(s => s.phase === 'vote')); await until(() => phones.Raj.$('[data-sw]')); await tv.waitForTimeout(600);
await shot('vote'); await shot('phone-vote', 'Raj');
const hidden = await tv.$$eval('.cjtook', e => e.every(x => !x.textContent.trim()));
const lined = await tv.$$eval('.cjp b', e => e.map(x => x.textContent.trim()).join(',')), order = await state((s, by) => s.order.map(pid => s.players.find(p => p.pid === pid).name).join(','));
if (lined !== order) errs.push(`tiles not in jar order: ${lined} vs ${order}`);
const pick = async (n, name) => { const i = await phones[n].$$eval('[data-sw]', (e, nm) => e.find(x => (nm ? x.textContent.startsWith(nm) : x.dataset.sw === '-1')).dataset.sw, name); await phones[n].click(`[data-sw="${i}"]`); };
await pick('Raj', 'Ana'); await tv.waitForTimeout(700); await shot('vote-live');
// Tom's flag 19 Dec: the TV shows how many are accusing each player while the vote is open.
const live = await tv.$$eval('.cjtook.acc', e => e.map(x => x.textContent.trim()).join('|'));
if (live !== '1 accusing') errs.push('live accusations: ' + live);
await pick('Mia', 'Ana'); await pick('Ana', '');
await until(() => state(s => s.phase === 'count')); await tv.waitForTimeout(1200); await shot('named');
const early = await tv.evaluate(() => [...document.querySelectorAll('.score b,.srow b')].map(e => e.textContent.replace(/\D/g, '')).join(','));
await until(() => state(s => s.phase === 'count' && s.stage === 'verdict')); await tv.waitForTimeout(2500); await shot('verdict');
await until(() => state(s => s.phase === 'result')); await tv.waitForTimeout(3500); await shot('result'); await shot('phone-result-Ana', 'Ana'); await shot('phone-result-Raj', 'Raj');
const r = await state((s, by) => ({ scores: by(s.scores), takes: by(s.takes), thief: by({ [s.thief]: 1 }), guilty: s.result.guilty }));
const ok = said.includes('says 2') && said.includes('says 3') && peeks === 3 && hidden && early === '0,0,0' && r.thief.Ana && r.guilty && r.takes.Ana > 2 && r.scores.Ana === 0
  && r.scores.Raj + r.scores.Mia === (r.takes.Ana + r.takes.Raj + r.takes.Mia) * 100 && !errs.length;
console.log(ok ? 'ok cookiejar-e2e' : 'FAIL', JSON.stringify({ said, peeks, hidden, early, r, errs }));
await b.close(); process.exit(ok ? 0 : 1);
