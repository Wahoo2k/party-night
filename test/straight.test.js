// Straight Face rules: claims, calls, the scoring of caught liars and wrong calls, double final round, bots finish games.
import assert from 'node:assert';
import * as G from '../js/games/straight.js';
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), now = Date.now();
const s = G.setup(ps);
assert.equal(s.phase, 'claim'); assert.ok(Object.values(s.cards).every(c => c >= 1 && c <= 9));
// phones see only their own number
assert.equal(G.phoneView(s, 'a').card, s.cards.a); assert.ok(!JSON.stringify(G.tvView(s, now)).includes('"card"'));
s.cards = { a: 2, b: 5, c: 9, d: 4 };
G.act(s, 'a', { type: 'claim', n: 9 }, now); G.act(s, 'a', { type: 'claim', n: 1 }, now); assert.equal(s.claims.a, 9, 'one claim each');
G.act(s, 'b', { type: 'claim', n: 0 }, now); assert.equal(s.claims.b, undefined, 'claims are 1 to 9');
G.act(s, 'b', { type: 'claim', n: 5 }, now); G.act(s, 'c', { type: 'claim', n: 9 }, now);
assert.equal(s.phase, 'claim'); G.hostAct(s, 'next', now); assert.equal(s.phase, 'call'); assert.equal(s.claims.d, 4, 'no claim: the truth');
G.act(s, 'a', { type: 'call', who: 'a' }, now); assert.equal(s.calls.a, undefined, 'no calling yourself');
G.act(s, 'b', { type: 'call', who: 'a' }, now); G.act(s, 'c', { type: 'call', who: 'a' }, now); G.act(s, 'd', { type: 'call', who: 'c' }, now);
G.act(s, 'a', { type: 'call', who: 'none' }, now); assert.equal(s.phase, 'reveal');
// a lied (9 on a 2) and was called by b and c: a gets 0, b and c +300 each. c was honest (9) and called by d: c +900 +200, d -100.
const g = s.result.gain; assert.deepEqual([g.a, g.b, g.c, g.d], [0, 300 + 500, 300 + 900 + 200, -100 + 400]);
assert.deepEqual([s.scores.a, s.scores.b, s.scores.c, s.scores.d], [0, 800, 1400, 300]);
// scores never go below zero
const t = G.setup(ps); t.cards = { a: 5, b: 5, c: 5, d: 5 }; ps.forEach(p => G.act(t, p.pid, { type: 'claim', n: 5 }, now));
['b', 'c', 'd'].forEach(p => G.act(t, p, { type: 'call', who: 'a' }, now)); G.act(t, 'a', { type: 'call', who: 'b' }, now);
assert.ok(Object.values(t.scores).every(x => x >= 0));
// the last round pays double
const u = G.setup(ps, Math.random, null, { short: true }); u.i = u.rounds - 1; u.cards = { a: 3, b: 3, c: 3, d: 3 };
ps.forEach(p => G.act(u, p.pid, { type: 'claim', n: 3 }, now)); ps.forEach(p => G.act(u, p.pid, { type: 'call', who: 'none' }, now));
assert.equal(u.result.gain.a, 600); G.hostAct(u, 'next', now); assert.equal(u.phase, 'over');
// bots and the clock finish whole games
for (let k = 0; k < 200; k++) {
  const bots = Array.from({ length: 3 + (k % 8) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), x = G.setup(bots); let tt = Date.now(), n = 0;
  while (x.phase !== 'over' && n++ < 2000) { for (const b of bots) { const a = G.botAct(G.phoneView(x, b.pid)); if (a) G.act(x, b.pid, a, tt); } tt += 3000; G.tick(x, tt); }
  assert.equal(x.phase, 'over'); assert.ok(G.narration(x));
}
console.log('ok straight');
