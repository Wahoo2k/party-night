// The Cookie Jar with three phones: promises show on the TV, takes stay secret until the count, the scores wait for
// the count to finish, a kept promise swipes a cookie from a broken one, and a greedy room smashes the next jar.
import { open } from './_open.mjs';
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('cookiejar');
await until(() => phones.Ana.$('[data-p="2"]'), 60000);
await phones.Ana.click('[data-p="2"]'); await phones.Raj.click('[data-p="3"]'); await tv.waitForTimeout(700);
const said = await tv.$$eval('.cjsay', e => e.map(x => x.textContent.trim()).join('|'));
if (out) { await tv.screenshot({ path: out + '-talk.png' }); await phones.Ana.screenshot({ path: out + '-phone-talk.png' }); }
await tv.click('[data-host=next]'); await until(() => state(s => s.phase === 'pick'));
await until(() => phones.Mia.$('[data-t="1"]'));
for (const [n, k] of [['Ana', 4], ['Raj', 3], ['Mia', 1]]) { await phones[n].click(`[data-t="${k}"]`); if (n === 'Ana' && out) await phones.Ana.screenshot({ path: out + '-phone-pick.png' }); if (n === 'Mia') { const hidden = await tv.$$eval('.cjtook', e => e.every(x => !x.textContent.trim())); if (!hidden) errs.push('takes showed early'); } await phones[n].click('#cjgo'); }
await until(() => state(s => s.phase === 'count')); await tv.waitForTimeout(300);
const early = await tv.evaluate(() => [...document.querySelectorAll('.score b,.srow b')].map(e => e.textContent.replace(/\D/g, '')).join(','));
await until(() => state(s => s.phase === 'result')); await tv.waitForTimeout(3500);
if (out) { await tv.screenshot({ path: out + '-result.png' }); await phones.Ana.screenshot({ path: out + '-phone-result.png' }); }
const r1 = await state((s, by) => ({ scores: by(s.scores), smashed: s.result.smashed, broke: by(s.broke), carry: s.carry }));
const anaPhone = await phones.Ana.textContent('#app, body');
// Payback: Ana said 2 and took 4, Raj kept his word, so Raj swipes a cookie from Ana. Mia made no promise: no swipe.
await tv.click('[data-host=next]'); await until(() => state(s => s.phase === 'payback'));
await until(() => phones.Raj.$('[data-sw="0"]')); const miaCan = await phones.Mia.$('[data-sw]');
if (out) { await tv.waitForTimeout(600); await tv.screenshot({ path: out + '-payback.png' }); for (const n of ['Ana', 'Raj', 'Mia']) await phones[n].screenshot({ path: `${out}-phone-payback-${n}.png` }); }
await phones.Raj.click('[data-sw="0"]'); await until(() => state(s => s.phase === 'payback' && s.stage === 'show')); await tv.waitForTimeout(1500);
if (out) { await tv.screenshot({ path: out + '-paid.png' }); await phones.Ana.screenshot({ path: out + '-phone-paid-Ana.png' }); await phones.Raj.screenshot({ path: out + '-phone-paid-Raj.png' }); }
const pb = await state((s, by) => by(s.scores));
// Jar 2: everyone takes ten.
await tv.click('[data-host=next]'); await until(() => state(s => s.n === 2 && s.phase === 'talk')); await tv.click('[data-host=next]');
await until(() => phones.Mia.$('[data-t="10"]'));
for (const n of ['Ana', 'Raj', 'Mia']) { await phones[n].click('[data-t="10"]'); await phones[n].click('#cjgo'); }
await until(() => state(s => s.phase === 'count' && s.stage === 'smash')); await tv.waitForTimeout(1200);
if (out) await tv.screenshot({ path: out + '-smash.png' });
await until(() => state(s => s.phase === 'result'));
const r2 = await state((s, by) => ({ scores: by(s.scores), smashed: s.result.smashed }));
const ok = said.includes('says 2') && said.includes('says 3') && early === '0,0,0' && !r1.smashed && r1.scores.Ana === 400 && r1.scores.Raj === 300 && r1.scores.Mia === 100 && r1.broke.Ana === 1 && !r1.broke.Raj
  && /\+400/.test(anaPhone) && !miaCan && pb.Ana === 300 && pb.Raj === 400 && pb.Mia === 100 && r2.smashed && r2.scores.Ana === 300 && !errs.length;
console.log(ok ? 'ok cookiejar-e2e' : 'FAIL', JSON.stringify({ said, early, r1, pb, r2, errs }));
await b.close(); process.exit(ok ? 0 : 1);
