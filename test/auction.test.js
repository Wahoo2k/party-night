// Going Once rules: highest sealed bid takes the lot, the brief decides the stars, junk and a missing must-have cost
// stars, nothing secret reaches a screen before the inspection, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/auction.js';
import { THEMES } from '../js/games/auction-bank.js';
for (const T of THEMES) { assert.equal(T.wants.length, 5); assert.ok(T.core.length >= 4 && T.lots.length >= 12, T.id); const names = [...T.core, ...T.lots].map(l => l[0]); assert.equal(new Set(names).size, names.length, T.id);
  [...T.core, ...T.lots].forEach(l => assert.ok(l[3] >= 1 && l[3] <= 3 && l[2].every(t => t >= 0 && t < 5), l[0])); T.combos.forEach(c => assert.ok(names.includes(c[0]) && names.includes(c[1]), c[2])); }
for (let g = 0; g < 150; g++) { const ps = Array.from({ length: 3 + (g % 6) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), n = 0;
  assert.ok(s.lots.filter(l => l.core).length >= 2 && !s.lots[0].core);
  while (s.phase !== 'over' && n++ < 6000) { const tv = JSON.stringify(G.tvView(s, t)); if (s.phase === 'bid' || s.phase === 'sold' || s.phase === 'brief') assert.ok(!/"flaw"|"q":/.test(tv));
    for (const p of ps) { assert.ok(s.cash[p.pid] >= 0); const a = G.botAct(G.phoneView(s, p.pid), Math.random); if (a) G.act(s, p.pid, a, t); } t += 900; G.tick(s, t); }
  assert.equal(s.phase, 'over'); assert.equal(Object.values(s.items).flat().length + 0 <= s.lots.length, true); }
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p })), s = G.setup(ps), t = Date.now();
G.hostAct(s, 'next', t); assert.equal(s.phase, 'bid');
G.act(s, 'a', { type: 'bid', amount: 5000 }, t); assert.ok(!s.bids.a);                       // more than you have
G.act(s, 'a', { type: 'bid', amount: 200 }, t); G.act(s, 'b', { type: 'bid', amount: 200 }, t + 5); G.act(s, 'c', { type: 'bid', amount: 0 }, t + 9);
assert.equal(s.phase, 'sold'); assert.equal(s.sold.to, 'a'); assert.equal(s.cash.a, 800); assert.equal(s.items.a.length, 1);   // a tie goes to the first bid
assert.ok(G.inspect(s, 'b').stars === G.NO_CORE);                                             // bought nothing: no must-have
console.log('ok auction');
