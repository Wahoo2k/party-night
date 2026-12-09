// Cold Feet: penguins on the right floe score times the spread bonus (8 Dec, C029: ×3 one floe, ×2 two, ×1 more), the drop runs one door at a time, and
// bots play many full games without getting stuck.
import assert from 'node:assert';
import * as G from '../js/games/trapdoor.js';
assert.equal(G.cleanBet([10, 0, 0, 0]).join(), '10,0,0,0');
assert.equal(G.cleanBet([3, 3, 3, 1]).join(), '3,3,3,1');   // every floe covered: allowed now (C029)
assert.deepEqual([G.spread([10, 0, 0, 0]), G.spread([5, 5, 0, 0]), G.spread([4, 3, 3, 0]), G.spread([3, 3, 3, 1]), G.spread([0, 0, 0, 0])], [3, 2, 1, 1, 0]);
assert.equal(G.cleanBet([6, 6, 0, 0]), null);          // more than ten
assert.equal(G.cleanBet([2, 2, 0]), null);
const players = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
const s = G.setup(players, Math.random); let t = Date.now();
assert.equal(s.qs.length, 8); assert.equal(new Set(s.qs.map(q => q.q)).size, 8);
const r = s.qs[0].right, w = (r + 1) % 4;
const bet = (pid, c) => G.act(s, pid, { type: 'bet', coins: c, final: true }, t);
const c1 = [0, 0, 0, 0]; c1[r] = 10; bet('a', c1);
const c2 = [0, 0, 0, 0]; c2[r] = 4; c2[w] = 6; bet('b', c2);
const c3 = [0, 0, 0, 0]; c3[w] = 10; bet('c', c3);
assert.equal(s.phase, 'drop');
assert.ok(!JSON.stringify(G.phoneView({ ...s, phase: 'place' }, 'a')).includes('"_r"'), 'real phones never see the answer');
assert.equal(G.tvView(s, t).right, null, 'the right door is not shown before the wrong ones drop');
for (let i = 0; i < 5 && s.phase === 'drop'; i++) { t += 3000; G.tick(s, t); }
assert.equal(s.phase, 'result');
assert.deepEqual([s.scores.a, s.scores.b, s.scores.c], [3000, 800, 0]);   // all on one ×3; two floes ×2
assert.equal(s.result.order.length, 3); assert.ok(!s.result.order.includes(r));
assert.equal(s.result.order[2], w, 'the door with the most coins drops last');
let fails = 0;
for (let g = 0; g < 300; g++) {
  const n = 1 + (g % 12), ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(ps, Math.random, null, { short: g % 3 === 0, long: g % 3 === 1 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 3000) {
    for (const p of ps) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    JSON.stringify(G.tvView(st, tt)); G.narration(st); G.cue(st); G.cueEvent(st); G.audienceView(st, 'x');
    tt += 1000; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
  assert.ok(Object.values(st.scores).every(x => Number.isFinite(x) && x >= 0));
}
console.log('trapdoor fails', fails); process.exit(fails ? 1 : 0);
