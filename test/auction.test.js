// Going Once rules: live bidding where the last raise standing takes the lot, head-to-head matchups, the brief decides the stars, junk and a missing must-have cost
// stars, nothing secret reaches a screen before the inspection, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/auction.js';
import { THEMES } from '../js/games/auction-bank.js';
for (const T of THEMES) { assert.equal(T.wants.length, 5); assert.ok(T.core.length >= 4 && T.lots.length >= 12, T.id); const names = [...T.core, ...T.lots].map(l => l[0]); assert.equal(new Set(names).size, names.length, T.id);
  [...T.core, ...T.lots].forEach(l => assert.ok(l[3] >= 1 && l[3] <= 3 && l[2].every(t => t >= 0 && t < 5), l[0])); T.combos.forEach(c => assert.ok(names.includes(c[0]) && names.includes(c[1]), c[2])); }
for (let g = 0; g < 150; g++) { const ps = Array.from({ length: 3 + (g % 6) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), n = 0;
  assert.ok(s.lots.filter(l => l.core).length >= 2 && !s.lots[0].core);
  while (s.phase !== 'over' && n++ < 6000) { const tv = JSON.stringify(G.tvView(s, t)); if (s.phase === 'bid' || s.phase === 'sold' || s.phase === 'brief') assert.ok(!/"flaw"|"q":/.test(tv));
    if (s.phase === 'bid' && s.high) assert.ok(s.high.amount <= s.cash[s.high.pid]);
    for (const p of ps) { assert.ok(s.cash[p.pid] >= 0); const a = G.botAct(G.phoneView(s, p.pid), Math.random); if (a) G.act(s, p.pid, a, t); } t += 900; G.tick(s, t); }
  assert.equal(s.phase, 'over'); assert.equal(Object.values(s.items).flat().length + 0 <= s.lots.length, true); }
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), s = G.setup(ps), t = Date.now();
G.hostAct(s, 'next', t); assert.equal(s.phase, 'bid');
G.act(s, 'a', { type: 'bid', amount: 5000 }, t); assert.ok(!s.high);                         // more than you have
G.act(s, 'a', { type: 'bid', amount: 50 }, t); assert.deepEqual(s.high, { pid: 'a', amount: 50 });
G.act(s, 'a', { type: 'bid', amount: 100 }, t); assert.equal(s.high.amount, 50);             // no raising against yourself
G.act(s, 'b', { type: 'bid', amount: 50 }, t); assert.equal(s.high.pid, 'a');                // must beat the bid on the table
G.act(s, 'b', { type: 'bid', amount: 60 }, t + 1000); assert.equal(s.high.pid, 'b'); assert.equal(s.deadline, t + 1000 + G.TIMES.going);   // a raise restarts the count
G.tick(s, t + 1000 + G.TIMES.going * 0.4); assert.equal(s.call, 1); G.tick(s, t + 1000 + G.TIMES.going * 0.7); assert.equal(s.call, 2);
G.act(s, 'c', { type: 'out' }, t); G.act(s, 'd', { type: 'out' }, t); assert.equal(s.phase, 'bid'); G.act(s, 'a', { type: 'out' }, t);   // everyone else is out: sold at once
{ const w = G.setup(ps); G.hostAct(w, 'next', t); for (let i = 1; i <= G.WAR; i++) G.act(w, i % 2 ? 'a' : 'b', { type: 'bid', amount: i * 10 }, t);
  assert.equal(w.deadline, t + G.TIMES.war); G.tick(w, t + G.TIMES.war * 0.7); assert.equal(w.call, 2); G.tick(w, t + G.TIMES.war); assert.equal(w.phase, 'sold'); }   // a bidding war: a shorter count
assert.equal(s.phase, 'sold'); assert.equal(s.sold.to, 'b'); assert.equal(s.cash.b, 940); assert.equal(s.items.b.length, 1);
assert.ok(G.inspect(s, 'a').stars === G.NO_CORE);                                             // bought nothing: no must-have
// head to head: each build is in two matchups, the pair cannot vote, the votes pick the winner
while (s.phase !== 'duel') G.hostAct(s, 'next', t);
assert.equal(s.duels.length, 4); ps.forEach(p => assert.equal(s.duels.filter(d => d.includes(p.pid)).length, 2));
{ const [x, y] = s.duels[0], free = ps.map(p => p.pid).filter(p => p !== x && p !== y);
  G.act(s, x, { type: 'vote', for: x }, t); assert.ok(!s.votes[x]);
  free.forEach(p => G.act(s, p, { type: 'vote', for: y }, t)); assert.equal(s.phase, 'duelEnd'); assert.equal(s.duelVotes[y], 2); assert.equal(s.duelRes.tb, G.inspect(s, y).stars + 2 * G.VOTE_STARS); assert.equal(s.duelRes.win, s.duelRes.ta === s.duelRes.tb ? y : s.duelRes.ta > s.duelRes.tb ? x : y); }
// 8 Dec (C158): at 7-8 players, 12 lots and each build meets once; with 7 the build left over meets one again, and
// only it scores from that matchup
for (const n of [7, 8]) { const qs = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), s3 = G.setup(qs); assert.equal(s3.lots.length, 12);
  let t3 = Date.now(); while (s3.phase !== 'duel') G.hostAct(s3, 'next', t3);
  assert.equal(s3.duels.length, Math.ceil(n / 2)); qs.forEach(p => assert.ok(s3.duels.filter(d => d.includes(p.pid)).length >= 1));
  if (n === 7) { const last = s3.duels.length - 1, [left, again] = s3.duels[last]; assert.equal(s3.only[last], left);
    const before = s3.duelVotes[again]; s3.d = last; qs.filter(p => !s3.duels[last].includes(p.pid)).forEach(p => G.act(s3, p.pid, { type: 'vote', for: again }, t3));
    assert.equal(s3.duelVotes[again], before, 'the rematch does not count for the build met again'); assert.equal(s3.duelWins[again], 0); } }
console.log('ok auction');
