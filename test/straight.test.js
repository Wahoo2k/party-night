// Stone Face rules: claims, calls, the scoring of caught liars and wrong calls, double final round, bots finish games.
import assert from 'node:assert';
import * as G from '../js/games/straight.js';
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), now = Date.now();
const s = G.setup(ps);
assert.equal(s.phase, 'claim'); assert.ok(Object.values(s.cards).every(c => c >= 1 && c <= 9));
// phones see only their own number
assert.equal(G.phoneView(s, 'a').card, s.cards.a); assert.ok(!JSON.stringify(G.tvView(s, now)).includes('"card"'));
s.cards = { a: 2, b: 5, c: 9, d: 4 }; s.special = null;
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
const t = G.setup(ps); t.cards = { a: 5, b: 5, c: 5, d: 5 }; t.special = null; ps.forEach(p => G.act(t, p.pid, { type: 'claim', n: 5 }, now));
['b', 'c', 'd'].forEach(p => G.act(t, p, { type: 'call', who: 'a' }, now)); G.act(t, 'a', { type: 'call', who: 'b' }, now);
assert.ok(Object.values(t.scores).every(x => x >= 0));
// the last round pays double
const u = G.setup(ps, Math.random, null, { short: true }); u.i = u.rounds - 1; u.cards = { a: 3, b: 3, c: 3, d: 3 }; u.special = null;
ps.forEach(p => G.act(u, p.pid, { type: 'claim', n: 3 }, now)); ps.forEach(p => G.act(u, p.pid, { type: 'call', who: 'none' }, now));
assert.equal(u.result.gain.a, 600); G.hostAct(u, 'next', now); assert.equal(u.phase, 'over');
// bots and the clock finish whole games
for (let k = 0; k < 200; k++) {
  const bots = Array.from({ length: 3 + (k % 8) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), x = G.setup(bots); let tt = Date.now(), n = 0;
  while (x.phase !== 'over' && n++ < 2000) { for (const b of bots) { const a = G.botAct(G.phoneView(x, b.pid)); if (a) G.act(x, b.pid, a, tt); } tt += 3000; G.tick(x, tt); }
  assert.equal(x.phase, 'over'); assert.ok(G.narration(x));
}
// 1 Dec extras: chips scale a call, a wild card can't be caught, double doubles, the poker-face bonus, the showdown.
{
  const w = G.setup(ps); w.i = 1; w.cards = { a: 2, b: 5, c: 5, d: 5 }; w.special = { pid: 'b', kind: 'double' };   // round 2: chips unlock from round 2 (19 Dec)
  G.act(w, 'a', { type: 'claim', n: 9 }, now); G.act(w, 'b', { type: 'claim', n: 5, quick: true }, now); G.act(w, 'c', { type: 'claim', n: 5 }, now); G.act(w, 'd', { type: 'claim', n: 5 }, now);
  G.act(w, 'b', { type: 'call', who: 'a', chips: 3 }, now); G.act(w, 'c', { type: 'call', who: 'd', chips: 2 }, now); G.act(w, 'd', { type: 'call', who: 'none' }, now); G.act(w, 'a', { type: 'call', who: 'none' }, now);
  // b: claim 500 + quick 100 + caught a with 3 chips 900 = 1500, doubled 3000. c: claim 500 - wrong call 2 chips 200 = 300. d: 500 + 2×200 = 900.
  assert.deepEqual([w.result.gain.a, w.result.gain.b, w.result.gain.c, w.result.gain.d], [0, 3000, 300, 900]);
  const x = G.setup(ps); x.cards = { a: 1, b: 5, c: 5, d: 5 }; x.special = { pid: 'a', kind: 'wild' };
  ps.forEach(p => G.act(x, p.pid, { type: 'claim', n: p.pid === 'a' ? 9 : 5 }, now));
  ['b', 'c', 'd'].forEach(p => G.act(x, p, { type: 'call', who: 'a' }, now)); G.act(x, 'a', { type: 'call', who: 'none' }, now);
  assert.equal(x.result.gain.a, 900 + 3 * 200, 'a wild card is never caught'); assert.equal(x.result.gain.b, 500 - 100);
  const y = G.setup(ps); y.i = y.rounds - 1; y.special = null; y.cards = { a: 1, b: 5, c: 5, d: 5 };
  ps.forEach(p => G.act(y, p.pid, { type: 'claim', n: p.pid === 'a' ? 9 : 5 }, now));
  assert.equal(y.showdown, 'a'); assert.equal(y.calls.a, 'none');
  G.act(y, 'b', { type: 'call', who: 'c' }, now); assert.equal(y.calls.b, undefined, 'only the showdown claim can be called');
  ['b', 'c', 'd'].forEach(p => G.act(y, p, { type: 'call', who: 'a' }, now)); assert.equal(y.phase, 'reveal');
}
// Fast flips (C115): tiles nobody called take FAST, called ones STEP; 12 players with nobody called is short.
{
  const rows = Array.from({ length: 12 }, (_, i) => ({ callers: i === 11 ? ['x'] : [] }));
  const st = G.steps(rows);
  assert.equal(st[11].at, 11 * G.FAST); assert.equal(st[11].dur, G.STEP);
  assert.ok(G.revealMs(rows) < 20000, 'a quiet 12-player reveal is under 20 s');
  assert.ok(G.revealMs(rows.map(() => ({ callers: ['x'] }))) > 30000);
}
console.log('ok straight');

// 9 Dec: numbers come off a deck, so no number is dealt more than COPIES times (12 players fit in an 18-card deck).
for (let n = 3; n <= 12; n++) for (let t = 0; t < 200; t++) {
  const hand = G.dealCards(n); assert.equal(hand.length, n);
  const count = {}; hand.forEach(c => { assert.ok(c >= 1 && c <= 9); count[c] = (count[c] || 0) + 1; });
  assert.ok(Object.values(count).every(k => k <= G.COPIES), `no number more than ${G.COPIES} times`);
}
{ const big = G.setup(Array.from({ length: 12 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })));
  const count = {}; Object.values(big.cards).forEach(c => (count[c] = (count[c] || 0) + 1));
  assert.ok(Object.values(count).every(k => k <= G.COPIES)); }
// Tom's flag 166 (14 Dec): a lie nobody calls pays more than the same honest claim, more the bigger the stretch.
{ const s = G.setup(['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }))); s.special = null; s.i = 0; s.quick = {};
  s.cards = { a: 2, b: 9, c: 5 }; s.claims = { a: 9, b: 9, c: 6 }; s.calls = {};
  const g = G.settle(s).gain; assert.equal(g.b, 9 * G.PTS); assert.equal(g.a, 9 * G.PTS + 7 * G.BLUFF); assert.equal(g.c, 6 * G.PTS + G.BLUFF);
  s.calls = { b: 'a' }; assert.equal(G.settle(s).gain.a, 0, 'caught: nothing'); }
console.log('ok bluff bonus');

// 19 Dec review pick: chips unlock from round 2 (a round-one call always counts as one chip).
{ const r1 = G.setup(ps); r1.cards = { a: 2, b: 5, c: 5, d: 5 }; r1.special = null; ['a', 'b', 'c', 'd'].forEach(p => G.act(r1, p, { type: 'claim', n: p === 'a' ? 9 : 5 }, now)); G.act(r1, 'b', { type: 'call', who: 'a', chips: 3 }, now); assert.equal(r1.chips.b, 1); }
