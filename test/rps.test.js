// Rock Paper Showdown rules: score per player beaten, nothing for a missing throw, double on the last, scores held for the reveal.
import assert from 'node:assert';
import * as G from '../js/games/rps.js';
for (let g = 0; g < 200; g++) { const ps = Array.from({ length: 2 + (g % 12) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), n = 0;
  while (s.phase !== 'over' && n++ < 3000) { if (s.phase === 'throw') assert.ok(!/rock|paper|scissors/.test(JSON.stringify({ ...G.tvView(s, t), lastCount: 0, hot: 0 })), 'throws stay secret'); for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); } t += 700; G.tick(s, t); }
  assert.equal(s.phase, 'over'); assert.equal(s.n, s.max); }
const ps = ['a', 'b', 'c', 'd', 'e'].map(p => ({ pid: p, name: p })), s = G.setup(ps); let t = Date.now(); s.hot = null;
[['a', 'rock'], ['b', 'scissors'], ['c', 'scissors'], ['d', 'paper']].forEach(([p, x]) => G.act(s, p, { type: 'throw', t: x }, t)); G.act(s, 'a', { type: 'throw', t: 'paper' }, t); assert.equal(s.picks.a, 'rock');
G.act(s, 'e', { type: 'throw', t: 'lizard' }, t); assert.equal(s.phase, 'throw'); G.hostAct(s, 'next', t);
assert.deepEqual(ps.map(p => s.scores[p.pid]), [200, 100, 100, 100, 0]);   // rock beats two scissors; each scissors beats the paper; paper beats the rock; no throw scores nothing
assert.ok(G.tvView(s, t).scores.every(x => x.score === 0)); assert.equal(G.phoneView(s, 'a').got, undefined);
G.tick(s, t + 4000); assert.equal(G.phoneView(s, 'a').got, 200); assert.equal(G.phoneView(s, 'a').lostTo, 1); assert.equal(G.tvView(s, t).cols[0].each, 200);
assert.ok(G.THROWS[(G.hostAct(s, 'next', t), s.hot)], 'a hot throw every round'); s.hot = null;
while (s.n < s.max) { G.hostAct(s, 'next', t); if (s.phase === 'result') G.hostAct(s, 'next', t); }
const before = { ...s.scores }; s.hot = null; G.act(s, 'a', { type: 'throw', t: 'paper' }, t); G.act(s, 'b', { type: 'throw', t: 'rock' }, t); G.hostAct(s, 'next', t); assert.equal(s.scores.a - before.a, 200, 'the last throw pays double');
// The fight acts out the throw that paid the most each (review 7 Dec: it always showed the first column that scored).
assert.equal(G.topCol([{ t: 'rock', each: 100, names: ['a', 'b'] }, { t: 'paper', each: 1400, names: ['c'] }, { t: 'scissors', each: 300, names: ['d'] }]).t, 'paper');
assert.equal(G.topCol([{ t: 'rock', each: 0, names: ['a'] }, { t: 'paper', each: 0, names: [] }, { t: 'scissors', each: 0, names: [] }]), null);
assert.equal(G.setup(ps, Math.random, null, { len: 'seven' }).max, 7, 'best of 7'); assert.equal(G.setup(ps, Math.random, null, { len: 'seven', long: true }).max, 7); assert.equal(G.setup(ps).max, 5);
// The hot throw pays double for everyone it beats, the others the usual, and every phone can see which one it is (24 Dec).
{ const s = G.setup(ps, () => 0.4); assert.equal(s.hot, 'paper'); assert.equal(G.phoneView(s, 'a').hot, 'paper'); assert.equal(G.tvView(s).hot, 'paper');
  [['a', 'paper'], ['b', 'rock'], ['c', 'rock'], ['d', 'scissors'], ['e', 'scissors']].forEach(([p, x]) => G.act(s, p, { type: 'throw', t: x }));
  assert.deepEqual(ps.map(p => s.scores[p.pid]), [400, 200, 200, 100, 100]); assert.equal(G.tvView(s).cols.find(c => c.hot).each, 400); }
console.log('ok rps');
