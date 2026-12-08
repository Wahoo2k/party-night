import * as G from '../js/games/quick.js';
import assert from 'node:assert';
let fails = 0, prev = null;
for (let g = 0; g < 2000; g++) {
  const n = 3 + (g % 18);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, prev);
  assert.deepEqual(s.rounds.map(r => r.kind).slice(0, 3), ['duel', 'hot', 'mlt']);
  let t = 0, guard = 0;
  while (s.phase !== 'over' && guard++ < 500) {
    for (const p of players) for (let k = 0; k < 2; k++) { const v = G.phoneView(s, p.pid); if (s.phase === 'vote' && v.kind === 'mlt' && n > 2) assert.ok(v.self >= 0); const a = G.botAct(v); if (a) G.act(s, p.pid, a, t); }
    t += 3000; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; console.log('stuck', s.phase); }
  prev = s;
}
// can't vote for yourself in Most Likely To
const s = G.setup([0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i })));
while (G.phoneView(s, 'p0').kind !== 'mlt') G.hostAct(s, 'next', 0), G.hostAct(s, 'next', 0);
const self = G.phoneView(s, 'p0').self; G.act(s, 'p0', { type: 'pick', i: self }, 0); assert.equal(s.picks.p0, undefined);
// Read a friend: each player guesses one other player's pick; everyone is read once; the friend changes each round.
{
  const q = await import('../js/games/quick.js');
  const ps = ['a', 'b', 'c', 'd'].map(pid => ({ pid, name: pid.toUpperCase() }));
  const s = q.setup(ps, () => 0.1);
  while (['mlt', 'duel'].includes(s.rounds[s.n].kind)) s.n++;
  const f = ps.map(p => q.friendOf(s, p.pid));
  if (new Set(f).size !== 4 || ps.some((p, i) => f[i] === p.pid)) throw new Error('friends should be a full rotation');
  const f0 = q.friendOf(s, 'a'); s.n++; const f1 = q.friendOf(s, 'a'); s.n--;
  if (f0 === f1) throw new Error('friend should change between rounds');
  const t = Date.now();
  ps.forEach((p, i) => q.act(s, p.pid, { type: 'pick', i: i % 2 }, t));
  ps.forEach(p => { const fr = q.friendOf(s, p.pid); q.act(s, p.pid, { type: 'guess', i: p.pid === 'a' ? ps.findIndex(x => x.pid === fr) % 2 : 1 - ps.findIndex(x => x.pid === fr) % 2 }, t); });
  if (s.phase !== 'reveal') throw new Error('should reveal when all done');
  if (!s.reads.find(r => r.pid === 'a').right || s.reads.filter(r => r.right).length !== 1) throw new Error('only a read their friend');
  console.log('quick read-a-friend ok');
}
// Wider Head to Heads (C078): pairs in a small room, up to four in a big one
{ const q = await import('../js/games/quick.js'), mk = n => q.setup(Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), Math.random);
  assert.ok(mk(5).rounds.filter(r => r.kind === 'duel').every(r => r.pids.length === 2));
  const big = mk(12).rounds.filter(r => r.kind === 'duel'); assert.ok(big.every(r => r.pids.length === 4 && new Set(r.pids).size === 4)); assert.equal(new Set(big.flatMap(r => r.pids)).size, 12, 'everyone at 12');
  const s20 = mk(20); s20.n = s20.rounds.findIndex(r => r.kind === 'duel'); assert.equal(q.tvView(s20).options.length, 4); }
// Double down on your read (C077): only the double down; settles with the reveal, and the TV waits to show it
{ const q = await import('../js/games/quick.js'), ps = ['a', 'b', 'c', 'd'].map(pid => ({ pid, name: pid.toUpperCase() }));
  const s = q.setup(ps, () => 0.1); assert.equal(s.tw.steal.a, 0); assert.equal(s.tw.bet.a, 0); assert.deepEqual(s.tw.doubles, []);
  q.act(s, 'a', { type: 'twist', kind: 'down' }, 0); assert.equal(s.tw.use.a.kind, 'down'); assert.ok(q.phoneView(s, 'a').tw.used);
  q.act(s, 'b', { type: 'twist', kind: 'steal', target: 'a' }, 0); assert.ok(!s.tw.use.b);
  const before = s.scores.a; q.hostAct(s, 'next', 1000);
  assert.equal(s.phase, 'reveal'); assert.equal(s.settled, false); assert.equal(s.tw.events.length, 1);
  assert.equal(s.gained.a, s.scores.a - before, 'the gain includes the double down');
  q.tick(s, 1000 + 2600); assert.equal(s.settled, true); assert.ok(q.phoneView(s, 'a').twMine.length); }
// Hot Take and Would You Rather: who read whom, one card each, after the faces land
{ const q = await import('../js/games/quick.js'), ps = ['a', 'b', 'c', 'd'].map(pid => ({ pid, name: pid.toUpperCase() }));
  const s = q.setup(ps, () => 0.1); s.n = s.rounds.findIndex(r => r.kind === 'hot' || r.kind === 'wyr');
  ps.forEach(p => { q.act(s, p.pid, { type: 'pick', i: 0 }, 0); q.act(s, p.pid, { type: 'guess', i: 0 }, 0); });
  const c = q.callouts(q.tvView(s)); assert.equal(c.length, 4); assert.ok(c[0].after > 0); assert.ok(c.every(x => x.ok)); }
console.log('fails', fails, 'titles sample', JSON.stringify(G.tvView(prev).titles));
process.exit(fails ? 1 : 0);
