import * as G from '../js/games/charades.js';
import assert from 'node:assert';
assert.equal(new Set(G.CARDS.map(c => c[1])).size, G.CARDS.length);
let fails = 0;
for (let g = 0; g < 800; g++) {
  const n = 3 + (g % 18);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (const p of players) if (Math.random() < 0.95) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 3000; G.tick(s, t);
  }
  if (s.phase !== 'over') fails++;
  assert.equal(s.turns, n <= G.SMALL ? n * 2 : Math.min(12, n >= G.PAIRS_AT ? Math.floor(n / 2) : n));
  assert.deepEqual(s.groups.flat().sort(), players.map(p => p.pid).sort());   // everyone in exactly one group
}
const ps = [0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps); G.hostAct(s, 'next');
const actor = ps.find(p => G.phoneView(s, p.pid).isActor).pid;
for (const p of ps) assert.equal(G.phoneView(s, p.pid).card !== undefined, p.pid === actor);
const other = ps.find(p => p.pid !== actor).pid;
G.act(s, actor, { type: 'got', card: s.card, by: actor }); assert.equal(s.scores[actor], 0);   // can't credit yourself
const c = s.card; G.act(s, actor, { type: 'got', card: c, by: other }); G.act(s, actor, { type: 'got', card: c, by: other });
assert.equal(s.scores[other], 1); assert.equal(s.scores[actor], 1);
// Pairs at 13+ (C113): both partners see the card, either can tap, all three score; a partner can't be credited.
{
  const ps = Array.from({ length: 13 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(ps); G.hostAct(s, 'next');
  const g = s.groups[0]; assert.ok(g.length === 2);
  assert.ok(s.groups.at(-1).length === 3);
  assert.ok(G.phoneView(s, g[1]).card);
  G.act(s, g[1], { type: 'got', card: s.card, by: g[0] }); assert.equal(s.scores[g[0]], 0);
  const o = ps.find(p => !g.includes(p.pid)).pid;
  G.act(s, g[1], { type: 'got', card: s.card, by: o });
  assert.deepEqual([s.scores[g[0]], s.scores[g[1]], s.scores[o]], [1, 1, 1]);
}
console.log('fails', fails);
process.exit(fails ? 1 : 0);

// 24 Dec (Tom): with 3 or 4 players everyone acts twice; Short stays at once each. An empty chair never eats somebody else's second turn.
for (const n of [3, 4, 5]) { const q = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })); assert.equal(G.setup(q).turns, n <= G.SMALL ? n * 2 : n); assert.equal(G.setup(q, Math.random, null, { short: true }).turns, n); }
{ const q = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), s = G.setup(q), gone = s.groups[1][0], did = {}; let k = 0;
  while (s.phase !== 'over' && k++ < 60) { const who = G.turnOf(s)[0]; if (who === gone) { G.skipTurn(s); continue; } if (s.phase === 'ready') did[who] = (did[who] || 0) + 1; G.hostAct(s, 'next'); }
  assert.equal(s.phase, 'over'); for (const p of q) assert.equal(did[p.pid] || 0, p.pid === gone ? 0 : 2, p.pid); }
