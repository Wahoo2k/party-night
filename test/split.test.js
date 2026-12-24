import * as G from '../js/games/split.js';
import assert from 'node:assert';
assert.equal(G.hitScore(2, 2, 50), 1000); assert.equal(G.hitScore(4, 0, 50), 0); assert.equal(G.hitScore(3, 1, 75), 1000); assert.equal(G.hitScore(1, 3, 75), 0); assert.equal(G.hitScore(2, 2, 75), 500);
// The writer's call (C132): exactly right is +200 on top of the target points.
{ const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })); const s = G.setup(ps); s.target = 75; const t = Date.now();
  ps.forEach(p => G.act(s, p.pid, { type: 'fill', text: 'you sneeze glitter' }, t));
  const w = s.items[s.k].pid, others = ps.filter(p => p.pid !== w);
  others.forEach((p, i) => { G.act(s, p.pid, { type: 'vote', yes: i < 2 }, t); const v = G.phoneView(s, p.pid); if (v.friend) G.act(s, p.pid, { type: 'read', yes: true }, t); });
  assert.equal(s.phase, 'vote', 'waits for the writer');
  G.act(s, w, { type: 'pred', n: 2 }, t);
  assert.equal(s.phase, 'result'); assert.ok(s.result.called); assert.equal(s.result.pts, 1000); }
assert.ok(G.PROMPTS.every(p => p.split('____').length === 2));
let fails = 0;
for (let g = 0; g < 600; g++) {
  const n = 3 + (g % 14);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 2000) {
    for (const p of players) if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 3000; G.tick(s, t);
  }
  if (s.phase !== 'over') fails++;
}
// The target the room is told is one its size can reach: "about a quarter" of two voters was one of two (23 Dec).
for (let n = 2; n <= 15; n++) { const f = G.targetsFor(n); if (!f.length || f.some(t => Math.abs(G.targetCount(t, n) / n - t / 100) >= 0.075)) { fails++; console.log('target does not fit', n, f); } }
{ const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p })); for (let i = 0; i < 50; i++) if (G.setup(ps).target !== 50) { fails++; break; } }
// Ready-made catches: no two players hold the same one, and nobody who ran out of time gets a copy of someone else's (24 Dec).
for (const n of [3, 8, 12, 16]) { const st = G.setup(Array.from({ length: n }, (_, i) => ({ pid: 'x' + i, name: 'X' + i }))), all = Object.values(st.ideas).flat(); if (new Set(all).size !== all.length || all.length < n * 2) { fails++; console.log('ideas repeat', n, all.length); }
  G.tick(st, st.deadline + 1); if (new Set(st.items.map(i => i.fill)).size !== n) { fails++; console.log('same catch twice', n); } }
console.log('fails', fails);
process.exit(fails ? 1 : 0);
