import * as G from '../js/games/whosaid.js';
import { isRude } from '../js/names.js';
import assert from 'node:assert';
for (const q of G.QUESTIONS) { assert.ok(q.s.length >= 3); for (const a of q.s) assert.ok(G.cleanAnswer(a).ok, a); }
let fails = 0, prev = null;
for (let g = 0; g < 2000; g++) {
  const n = 3 + (g % 10);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(players, Math.random, g % 3 ? prev : null);
  let t = 0, guard = 0;
  while (s.phase !== 'over' && guard++ < 400) {
    for (const p of players) {
      const v = G.phoneView(s, p.pid);
      if (s.phase === 'guess') assert.ok(!v.options.some(o => o.pid === p.pid));
      const a = G.botAct(v); if (a) G.act(s, p.pid, a, t);
    }
    t += 7000; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; console.log('stuck', s.phase); }
  assert.equal(s.items.length, Math.min(12, n * 2));
  // authors spread: first n items are all different people
  assert.equal(new Set(s.items.slice(0, n).map(i => i.pid)).size, Math.min(n, s.items.length));
  prev = s;
}
assert.equal(G.meta.min, 4);   // three was too thin (Tom, 25 Dec); the loop above still plays three, because somebody can leave a game of four
// TV never shows author during guessing
const s = G.setup([0,1,2].map(i => ({ pid: 'p'+i, name: 'Name'+i })));
['p0','p1','p2'].forEach(p => G.act(s, p, { type: 'answers', list: ['x '+p, 'y '+p] }, 0));
assert.equal(s.phase, 'guess');
assert.ok(!('author' in G.tvView(s)));
assert.ok(!G.cleanAnswer('fuck off').ok);
// Two Truths & a Lie asks its own three new questions (Tom, 14 Dec): nothing from the first round comes back.
while (s.phase !== 'liewrite') G.hostAct(s, 'next', 0);
assert.equal(G.phoneView(s, 'p0').questions.length, 3);
assert.ok(!G.phoneView(s, 'p0').questions.some(q => G.tvView({ ...s, phase: 'answer' }).questions?.includes(q)));
['p0','p1','p2'].forEach(p => G.act(s, p, { type: 'lies', list: ['t1 '+p, 't2 '+p, 'lie '+p] }, 0));
assert.equal(s.phase, 'lie');
const sv = G.tvView(s); assert.ok(sv.stmts.every(st => /^(t1|t2|lie) /.test(st.text)));
G.hostAct(s, 'next', 0); assert.ok(/^lie /.test(G.tvView(s).stmts[G.tvView(s).lieAt].text));
// Double down on a guess (22 Dec): not for the person who wrote the answer, and never twice on one.
{ const d = G.setup(['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() })), Math.random, null, {}), down = p => G.act(d, p, { type: 'twist', kind: 'down' }, 1000);
  d.deadline = 0; ['a', 'b', 'c'].forEach(p => G.act(d, p, { type: 'answers', list: ['x ' + p, 'y ' + p] }, 0)); assert.equal(d.phase, 'guess');
  const w = d.items[0].pid, [r, x] = ['a', 'b', 'c'].filter(p => p !== w); ['a', 'b', 'c'].forEach(p => (d.scores[p] = 300));
  down(w); assert.ok(!d.tw.use[w]); assert.equal(G.phoneView(d, w).tw, undefined); down(r); down(r); down(x); assert.equal(d.tw.down[r], 1);
  G.act(d, r, { type: 'guess', who: w }, 25000); G.act(d, x, { type: 'guess', who: r }, 25000); assert.equal(d.phase, 'reveal');
  assert.deepEqual([d.scores[r], d.scores[x], d.scores[w]], [500, 200, 350]); assert.equal(G.tvView(d).fooled, 50); assert.equal(G.tvView(d).settled, false);
  G.tick(d, 25000 + 3300); assert.equal(G.tvView(d).settled, true); assert.equal(d.phase, 'reveal');
  // Everyone in while the TV is still announcing a Double down: the answer waits for it.
  G.hostAct(d, 'next', 40000); const w2 = d.items[1].pid, [p, q] = ['a', 'b', 'c'].filter(z => z !== w2);
  G.act(d, p, { type: 'twist', kind: 'down' }, 41000); G.act(d, p, { type: 'guess', who: w2 }, 42000); G.act(d, q, { type: 'guess', who: w2 }, 42500);
  assert.equal(d.phase, 'guess'); G.tick(d, 46000); assert.equal(d.phase, 'guess'); G.tick(d, 46400); assert.equal(d.phase, 'reveal'); }
console.log('fails', fails, 'awards', JSON.stringify(G.tvView(prev).awards));
process.exit(fails ? 1 : 0);
