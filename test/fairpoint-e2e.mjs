// Fair Point with four phones: each writes a case, then a comeback once the case they answer is in; on the first
// opinion the other two vote and the two writers call it; the TV's names and points wait for the result, and the
// right writer is paid for each vote (and each writer who called the room right gets 50).
import { open } from './_open.mjs';
const names = ['Ana', 'Raj', 'Mia', 'Leo'];
const out = process.argv[2], { b, tv, phones, errs, state, until } = await open('fairpoint', names);
const shot = async (name, who) => { if (out) await (who ? phones[who] : tv).screenshot({ path: `${out}-${name}.png` }); };
const type = async (n, text) => { const p = phones[n]; await until(() => p.$('#fpt'), 40000); await p.fill('#fpt', text); await p.click('#fpf button[type=submit]'); await p.waitForTimeout(250); const keep = await p.$('.sug [data-keep]'); if (keep) await keep.click(); };
for (const n of names) await type(n, `${n} says it just makes sense.`);
await shot('phone-back', 'Ana');
for (const n of names) await type(n, `Bold words, from ${n}.`);
await until(() => state(s => s.phase === 'hear'), 20000); await tv.waitForTimeout(2800); await shot('hear');
const roles = await state((s, by) => { const c = s.cards[0]; return by(Object.fromEntries(s.players.map(p => [p.pid, p.pid === c.def ? 'def' : p.pid === c.atk ? 'atk' : 'voter']))); });
const voters = names.filter(n => roles[n] === 'voter'), def = names.find(n => roles[n] === 'def'), atk = names.find(n => roles[n] === 'atk');
await until(() => phones[voters[0]].$('[data-vote=y]'));
await phones[voters[0]].click('[data-vote=y]'); await phones[voters[1]].click('[data-vote=y]');
await phones[def].click('[data-guess=y]'); await phones[atk].click('[data-guess=y]');
await shot('phone-hear', voters[0]);
await until(() => state(s => s.phase === 'result'), 20000); await tv.waitForTimeout(400);
const early = await tv.evaluate(() => [...document.querySelectorAll('.score b,.srow b')].map(e => e.textContent.replace(/\D/g, '')).join(','));
await tv.waitForTimeout(5000); await shot('result'); await shot('phone-result', def);
const r = await state((s, by) => ({ scores: by(s.scores), verdict: s.cards[0].verdict }));
const ok = r.verdict === 'fair' && r.scores[def] === 2 * 100 + 50 && r.scores[atk] === 50 && voters.every(n => r.scores[n] === 0) && early === '0,0,0,0' && !errs.length;
console.log(ok ? 'ok fairpoint-e2e' : 'FAIL', JSON.stringify({ roles, r, early, errs }));
await b.close(); process.exit(ok ? 0 : 1);
