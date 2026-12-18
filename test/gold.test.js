// Gold Rush rules: a pan only for right answers, finds of our own (8 Dec, C054: a claim jump takes a fixed 150), the
// side bet for the rest (C157), nothing leaks, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/gold.js';
const seq = (...xs) => { let i = 0; return () => xs[Math.min(i++, xs.length - 1)]; };
assert.equal(G.roll(() => 0), 'nugget'); assert.equal(G.roll(() => 0.5), 'lode'); assert.equal(G.roll(() => 0.6), 'fools'); assert.equal(G.roll(() => 0.7), 'jump'); assert.equal(G.roll(() => 0.95), 'share');
let bets = 0;
for (let g = 0; g < 300; g++) {
  const ps = Array.from({ length: 2 + (g % 9) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), n = 0;
  while (s.phase !== 'over' && n++ < 4000) {
    if (s.phase === 'ask') assert.ok(!/"answer"|"hint"/.test(JSON.stringify(G.tvView(s, t))));
    for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); } t += 800; G.tick(s, t);
    if (s.phase === 'reveal' && s.events.some(e => e.kind === 'bet')) bets++;
    assert.ok(Object.values(s.scores).every(x => x >= 0), 'nobody goes below zero');
  }
  assert.equal(s.phase, 'over');
}
assert.ok(bets > 0, 'side bets happen');
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p })); let t = Date.now();
const start = gold => { const s = G.setup(ps); Object.assign(s.scores, gold); return s; };
const answer = (s, right) => ps.forEach(p => G.act(s, p.pid, { type: 'pick', i: right.includes(p.pid) ? s.q.answer : (s.q.answer + 1) % 4 }, t));
// a wrong answer gets no pan; a nugget pays; one panner: no side bet
let s = start({ a: 0, b: 400, c: 0 }); answer(s, ['a']); assert.equal(s.phase, 'pan'); assert.equal(G.phoneView(s, 'b').canPan, undefined); assert.equal(G.phoneView(s, 'b').bet, undefined);
G.act(s, 'b', { type: 'pan' }, t); assert.equal(s.pans.b, undefined);
G.act(s, 'a', { type: 'pan' }, t, seq(0, 0.5)); assert.equal(s.phase, 'reveal'); assert.equal(s.scores.a, G.NUGGETS[2]);
assert.equal(G.tvView(s, t).scores.find(x => x.pid === 'a').score, 0); assert.equal(G.phoneView(s, 'a').delta, undefined);
G.tick(s, t + 9000); assert.equal(G.phoneView(s, 'a').delta, G.NUGGETS[2]);
// claim jump: choose whose; takes a fixed 150
s = start({ a: 0, b: 1000, c: 200 }); answer(s, ['a']); G.act(s, 'a', { type: 'pan' }, t, seq(0.7)); assert.equal(s.phase, 'pan');
assert.deepEqual(G.phoneView(s, 'a').targets.map(x => x.pid), ['b', 'c']); G.act(s, 'a', { type: 'target', pid: 'a' }, t); assert.equal(s.phase, 'pan');
G.act(s, 'a', { type: 'target', pid: 'b' }, t); assert.equal(s.phase, 'reveal'); assert.deepEqual([s.scores.a, s.scores.b], [150, 850]);
G.tick(s, t + 9000); assert.equal(G.phoneView(s, 'b').robbed[0].by, 'a');
// a claim with nothing in it: a few flakes instead; no choice in time jumps the richest; less than 150 takes what is there
s = start({ a: 0, b: 0, c: 0 }); answer(s, ['a']); G.act(s, 'a', { type: 'pan' }, t, seq(0.7)); G.hostAct(s, 'next', t); assert.equal(s.scores.a, G.FLAKES);
s = start({ a: 0, b: 300, c: 900 }); answer(s, ['a']); G.act(s, 'a', { type: 'pan' }, t, seq(0.7)); G.hostAct(s, 'next', t); assert.deepEqual([s.scores.a, s.scores.c], [150, 750]);
s = start({ a: 0, b: 90, c: 0 }); answer(s, ['a']); G.act(s, 'a', { type: 'pan' }, t, seq(0.7)); G.act(s, 'a', { type: 'target', pid: 'b' }, t); assert.deepEqual([s.scores.a, s.scores.b], [90, 0]);
// a shared seam pays both; fool's gold costs 15%
s = start({ a: 100, b: 900, c: 0 }); answer(s, ['a', 'b']); G.act(s, 'a', { type: 'pan' }, t, seq(0.95)); G.act(s, 'b', { type: 'pan' }, t + 5, seq(0.6)); G.act(s, 'a', { type: 'target', pid: 'c' }, t + 9);
assert.equal(s.phase, 'pan', 'c still has a side bet to make');
assert.deepEqual(G.phoneView(s, 'c').bet.options.map(o => o.pid), ['b', 'a']);
G.act(s, 'c', { type: 'bet', pid: 'c' }, t); assert.equal(s.bets.c, undefined, 'bet only on a panner');
G.act(s, 'c', { type: 'bet', pid: 'b' }, t); assert.equal(s.phase, 'reveal');
assert.deepEqual([s.scores.a, s.scores.b, s.scores.c], [250, 760, 150 + G.BET]);   // b is richest after the pan: c's bet pays
assert.deepEqual(s.events.find(e => e.kind === 'bet').right, ['c']);
G.tick(s, t + 99999); assert.equal(G.phoneView(s, 'c').betWon, true);
// a wrong bet pays nothing; no bet at all is fine when the bell goes
s = start({ a: 0, b: 0, c: 0 }); answer(s, ['a', 'b']); G.act(s, 'a', { type: 'pan' }, t, seq(0, 0.99)); G.act(s, 'b', { type: 'pan' }, t, seq(0, 0)); G.act(s, 'c', { type: 'bet', pid: 'b' }, t);
assert.equal(s.phase, 'reveal'); assert.equal(s.scores.c, 0);
s = start({}); answer(s, ['a', 'b']); G.act(s, 'a', { type: 'pan' }, t, seq(0, 0)); G.act(s, 'b', { type: 'pan' }, t, seq(0, 0)); assert.equal(s.phase, 'pan'); G.hostAct(s, 'next', t); assert.equal(s.phase, 'reveal'); assert.ok(!s.events.some(e => e.kind === 'bet'));
// nobody right: straight to the reveal with no pans
s = start({}); answer(s, []); assert.equal(s.phase, 'reveal'); assert.equal(s.events.length, 0);
// The Last Claim (18 Dec): after the last pan, ten coins over four answers; all on one pays triple, two answers double
assert.equal(G.claimPay([10, 0, 0, 0], 0), 10 * G.COIN * 3); assert.equal(G.claimPay([5, 5, 0, 0], 1), 5 * G.COIN * 2);
assert.equal(G.claimPay([4, 3, 2, 1], 2), 2 * G.COIN); assert.equal(G.claimPay([10, 0, 0, 0], 1), 0); assert.equal(G.claimPay(null, 0), 0);
s = start({ a: 100, b: 0, c: 0 }); s.n = s.max; answer(s, []); assert.equal(s.phase, 'reveal'); G.hostAct(s, 'next', t); assert.equal(s.phase, 'stake');
assert.equal(G.phoneView(s, 'a').canStake, true); assert.ok(!/"answer"|"hint"/.test(JSON.stringify(G.tvView(s, t))));
const R = s.q.answer, W = (R + 1) % 4, all = [0, 0, 0, 0], two = [0, 0, 0, 0]; all[R] = 10; two[R] = 6; two[W] = 4;
G.act(s, 'a', { type: 'stake', coins: [5, 5, 5, 5] }, t); assert.equal(s.stakes.a, undefined, 'no more than ten coins');
G.act(s, 'a', { type: 'stake', coins: all }, t); G.act(s, 'b', { type: 'stake', coins: two }, t); assert.equal(s.phase, 'stake');
G.act(s, 'a', { type: 'stake', coins: two }, t); assert.deepEqual(s.stakes.a, all, 'locked in');
G.hostAct(s, 'next', t); assert.equal(s.phase, 'drop');
assert.deepEqual([s.scores.a, s.scores.b, s.scores.c], [100 + 10 * G.COIN * 3, 6 * G.COIN * 2, 0]);
assert.equal(G.tvView(s, t).scores.find(x => x.pid === 'a').score, 100, 'held until the drop has played');
G.tick(s, t + 99999); assert.equal(G.phoneView(s, 'b').delta, 6 * G.COIN * 2); G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
console.log('ok gold');
