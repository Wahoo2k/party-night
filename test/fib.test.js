// Real or Rubbish rules: streaks multiply, a miss resets, nothing leaks early, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/fib.js';
import { STATEMENTS } from '../js/games/fib-bank.js';
assert.ok(STATEMENTS.length >= 90); assert.equal(new Set(STATEMENTS.map(x => x[0])).size, STATEMENTS.length);
STATEMENTS.forEach(x => { assert.equal(typeof x[1], 'boolean'); assert.ok(x[0].length <= 110 && x[2].length > 4, x[0]); });
const t = STATEMENTS.filter(x => x[1]).length; assert.ok(Math.abs(t - (STATEMENTS.length - t)) <= 6, 'about as many facts as fibs');
assert.deepEqual([0, 1, 2, 3, 7].map(G.multOf), [1, 1, 2, 3, 3]);
for (let g = 0; g < 200; g++) {
  const ps = Array.from({ length: 1 + (g % 8) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let now = Date.now(), n = 0;
  while (s.phase !== 'over' && n++ < 2000) { if (s.phase === 'ask') assert.ok(!/"truth"|"note"|"hint"/.test(JSON.stringify(G.tvView(s, now)))); for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, now); } now += 800; G.tick(s, now); }
  assert.equal(s.phase, 'over'); assert.equal(s.n, s.max);
}
const ps = ['a', 'b'].map(p => ({ pid: p, name: p })), s = G.setup(ps, Math.random, null, { twists: false }); let now = Date.now();
const truth = () => STATEMENTS[s.q][1];
assert.equal(G.phoneView(s, 'a').hint, undefined);
// a is right three times running: 100, 200, 300. b is right, wrong, right: 100, 0, 100.
[[true, true], [true, false], [true, true]].forEach(([ra, rb], k) => {
  const late = s.deadline - 1;   // answered at the buzzer: no speed bonus
  G.act(s, 'a', { type: 'pick', v: ra ? truth() : !truth() }, late); G.act(s, 'a', { type: 'pick', v: !truth() }, late); G.act(s, 'b', { type: 'pick', v: rb ? truth() : !truth() }, late);
  assert.equal(s.phase, 'reveal');
  if (k === 0) { assert.equal(G.tvView(s, now).scores.find(x => x.pid === 'a').score, 0); assert.equal(G.phoneView(s, 'a').got, undefined); G.tick(s, late + 4000); assert.equal(G.phoneView(s, 'a').got, 100); }
  G.hostAct(s, 'next', now);
});
assert.equal(s.scores.a, 600); assert.equal(s.scores.b, 200); assert.equal(s.streak.a, 3); assert.equal(s.streak.b, 1);
// no answer in time breaks the streak
G.act(s, 'b', { type: 'pick', v: truth() }, now); G.hostAct(s, 'next', now); assert.equal(s.streak.a, 0); assert.equal(s.streak.b, 2);
// twists come from the shared kit (test/twists.test.js); here: a double round doubles, a failed double down costs 100
{
  const s2 = G.setup(ps); s2.tw.doubles = [2]; let t2 = Date.now(); const tr = () => STATEMENTS[s2.q][1];
  G.act(s2, 'a', { type: 'twist', kind: 'down' }, t2); t2 = s2.deadline - 1; G.act(s2, 'a', { type: 'pick', v: tr() }, t2); G.act(s2, 'b', { type: 'pick', v: !tr() }, t2);
  assert.equal(s2.phase, 'reveal'); assert.equal(s2.scores.a, 200); assert.equal(s2.scores.b, 0); assert.equal(s2.tw.down.a, 1);
  G.hostAct(s2, 'next', t2); assert.ok(s2.tw.double); assert.ok(G.tvView(s2, t2).tw.double);
  G.act(s2, 'a', { type: 'twist', kind: 'down' }, t2); t2 = s2.deadline - 1; G.act(s2, 'a', { type: 'pick', v: !tr() }, t2); G.act(s2, 'b', { type: 'pick', v: tr() }, t2);
  assert.equal(s2.scores.a, 100); assert.equal(s2.scores.b, 200); assert.equal(s2.tw.down.a, 0);
  const off = G.setup(ps, Math.random, null, { twists: false }); assert.equal(off.tw, undefined); assert.equal(G.phoneView(off, 'a').tw, null);
}
// no answer cards (Tom's flag 187, 17 Dec): the reveal is the tiles; each side lists who picked it
{ const F = await import('../js/games/fib.js'), ps = ['a', 'b', 'c', 'd', 'e'].map(pid => ({ pid, name: pid.toUpperCase() }));
  const s = F.setup(ps, Math.random, null, { twists: false }), t = Date.now(), truth = s.deck && (await import('../js/games/fib-bank.js')).STATEMENTS[s.q][1];
  F.act(s, 'a', { type: 'pick', v: truth }, t); F.act(s, 'b', { type: 'pick', v: truth }, t); F.act(s, 'c', { type: 'pick', v: !truth }, t); F.act(s, 'd', { type: 'pick', v: !truth }, t); F.hostAct(s, 'next', t);
  assert.equal(F.callouts, undefined); const v = F.tvView(s, t);
  assert.deepEqual(v.none, ['E']); assert.deepEqual((truth ? v.no : v.yes).map(p => p.name), ['C', 'D']); assert.deepEqual((truth ? v.yes : v.no).map(p => p.name), ['A', 'B']); assert.ok((truth ? v.yes : v.no)[0].got > 0); }
console.log('ok fib');
