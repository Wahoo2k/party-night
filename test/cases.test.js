import * as G from '../js/games/cases.js';
import assert from 'node:assert';
let fails = 0, prev = null, deals = 0, held = 0, total = 0, n0 = 0, offers = 0, games = 0;
for (let g = 0; g < 3000; g++) {
  const n = 2 + (g % 11);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, prev);
  assert.equal(new Set(s.cases).size, s.cases.length); assert.ok(s.cases.length >= n + 10); assert.ok(s.cases.includes(100000));
  assert.equal(s.plan.reduce((a, b) => a + b, 0), s.cases.length - n);
  let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 30000; G.tick(s, t);
  }
  if (s.phase !== 'over') { if (!fails) console.log('stuck', s.phase); fails++; continue; }
  for (const p of players) assert.ok(s.opened.includes(s.own[p.pid]), 'every held case is open at the end');
  for (const p of players) { const d = s.deals[p.pid]; if (d !== undefined) { deals++; assert.equal(s.scores[p.pid], d); } else { held++; assert.equal(s.scores[p.pid], s.cases[s.own[p.pid]]); } total += s.scores[p.pid]; n0++; }
  assert.equal(new Set(Object.values(s.own)).size, n, 'no two players hold the same case');
  offers += s.offers.length; games++;
  prev = s;
}
// offers rise as the game goes on (same values)
assert.ok(G.offerFor(G.VALUES, 0) < G.offerFor(G.VALUES, 3));
// by hand: three players
const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }, { pid: 'c', name: 'C' }]);
let t = Date.now();
G.act(s, 'a', { type: 'own', i: 3 }, t); G.act(s, 'b', { type: 'own', i: 3 }, t); assert.equal(s.own.b, undefined, 'a taken case cannot be picked');
G.act(s, 'a', { type: 'own', i: 4 }, t); assert.equal(s.own.a, 3, 'a pick is final');
G.act(s, 'b', { type: 'own', i: 5 }, t); G.act(s, 'c', { type: 'own', i: 6 }, t); assert.equal(s.phase, 'open');
const op = s.order[0], other = s.order[1];
G.act(s, other, { type: 'open', i: 0 }, t); assert.equal(s.opened.length, 0, 'only the opener opens');
G.act(s, op, { type: 'open', i: 3 }, t); assert.equal(s.opened.length, 0, 'nobody opens a held case');
G.act(s, op, { type: 'open', i: 0 }, t); assert.equal(s.opened.length, 1); assert.equal(s.phase, 'reveal');
t += 5000; G.tick(s, t); assert.equal(s.phase, 'open'); assert.equal(s.order[s.turn % 3], other, 'the pick passes on');
while (s.phase !== 'offer') { t += 30000; G.tick(s, t); }
assert.equal(s.opened.length, 3);
// offers are secret until everyone has chosen
G.act(s, 'a', { type: 'deal' }, t); assert.equal(s.phase, 'offer'); assert.equal(s.deals.a, undefined);
assert.equal(G.tvView(s, t).people.find(p => p.name === 'A').deal, null);
G.act(s, 'a', { type: 'nodeal' }, t); assert.equal(s.choice.a, 'deal', 'a choice is final');
G.act(s, 'b', { type: 'nodeal' }, t); G.act(s, 'c', { type: 'nodeal' }, t);
assert.equal(s.phase, 'dealt'); assert.equal(s.deals.a, s.offer); assert.deepEqual(s.took, ['a']); assert.equal(s.scores.a, s.offer);
// a player who sold gets no more offers but still opens cases
t += 30000; G.tick(s, t); assert.equal(s.phase, 'open');
while (s.phase !== 'offer') { t += 30000; G.tick(s, t); }
const before = s.deals.a; G.act(s, 'a', { type: 'deal' }, t); assert.equal(s.choice.a, undefined); assert.equal(s.deals.a, before);
t += 30000; G.tick(s, t); assert.equal(s.phase, 'dealt', 'no answer by the bell is no deal'); assert.equal(s.took.length, 0);
while (s.phase !== 'over') { t += 30000; G.tick(s, t); }
assert.equal(s.scores.b, s.cases[5]); assert.equal(s.scores.c, s.cases[6]); assert.equal(s.fin[0], 'a', 'sellers are opened first');
console.log('fails', fails, 'sold/held', deals, held, 'avg score', Math.round(total / n0), 'offers per game', (offers / games).toFixed(1));
process.exit(fails ? 1 : 0);
