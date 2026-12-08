import * as G from '../js/games/haunted.js';
import assert from 'node:assert';
assert.ok(G.QUESTIONS.every(([q, o]) => o.length === 4 && new Set(o).size === 4));
let fails = 0;
for (let g = 0; g < 800; g++) {
  const n = 2 + (g % 9);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 2000) {
    for (const p of players) if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 2000; G.tick(s, t);
    if (s.phase === 'question') players.forEach(p => { if (!p.pid.startsWith('bot')) assert.equal(G.phoneView(s, p.pid)._r, undefined); });
  }
  if (s.phase !== 'over') fails++;
}
// Everyone plays both halves of every round: a right answer lights a lantern, then the whole room searches.
const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }, { pid: 'c', name: 'C' }]);
assert.equal(G.tvView(s).right, undefined); assert.equal(G.phoneView(s, 'a')._r, undefined);
assert.equal(s.rooms.length, s.qs.length); assert.equal(s.rooms[s.rooms.length - 1], G.ROOMS.length - 1);   // the Attic is last
assert.ok(G.ROOMS.every(r => r[1].length === G.SPOTS));
const right = s.order.indexOf(0);
G.act(s, 'a', { type: 'answer', i: right }); G.act(s, 'b', { type: 'answer', i: (right + 1) % 4 }); G.act(s, 'c', { type: 'answer', i: right });
assert.equal(s.phase, 'reveal'); assert.deepEqual([!!s.lantern.a, !!s.lantern.b], [true, false]);
G.hostAct(s, 'next'); assert.equal(s.phase, 'search');
const ghost = s.search.hold.indexOf('ghost'), big = s.search.hold.indexOf('big');
assert.equal(G.phoneView(s, 'a').ghostAt, ghost); assert.equal(G.phoneView(s, 'b').ghostAt, undefined);   // only a lantern shows the ghost
assert.equal(G.tvView(s).hold, undefined);
const before = { ...s.scores };
G.act(s, 'a', { type: 'pick', v: big }); G.act(s, 'c', { type: 'pick', v: big }); G.act(s, 'b', { type: 'pick', v: 9 }); assert.equal(s.phase, 'search');   // a bad pick is ignored
G.act(s, 'b', { type: 'pick', v: ghost }); assert.equal(s.phase, 'searchReveal');
assert.equal(s.scores.a - before.a, G.LOOT.big / 2); assert.equal(s.scores.c - before.c, G.LOOT.big / 2);   // shared treasure
assert.equal(s.scores.b, 0); assert.equal(s.frights.b, 1);   // the ghost can't take what you don't have
assert.equal(G.phoneView(s, 'b').out, undefined); assert.equal(G.phoneView(s, 'b').score, before.b);   // nothing on the phone until the TV has opened every spot
G.tick(s, Date.now() + G.TIMES.settle + 50); assert.equal(s.phase, 'searchReveal');
assert.equal(G.phoneView(s, 'b').out.kind, 'ghost');
// harder as the night goes on, from the shared bank; Settings -> Kids keeps the house's own easy list
const lv = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }]).qs.map(q => q[0]);
assert.deepEqual(lv, G.PLAN[8]); assert.ok(lv.every((x, i) => !i || x >= lv[i - 1]));
assert.ok(G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], Math.random, null, { kidsOn: true }).qs.every(q => q[0] === -1));
assert.equal(G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], Math.random, null, { short: true }).qs.length, 5);
for (const st of [s]) for (const l of [G.narration(st)]) assert.ok(!/\b(A|B|C)\b and/.test(l));
console.log('fails', fails);
process.exit(fails ? 1 : 0);
