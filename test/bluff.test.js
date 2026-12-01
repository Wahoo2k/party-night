import * as G from '../js/games/bluff.js';
import { FACTS } from '../js/games/bluff-facts.js';
import { isRude } from '../js/names.js';
import assert from 'node:assert';
for (const f of FACTS) { assert.equal((f.q.match(/____/g) || []).length, 1, f.q); assert.ok(f.decoys.length >= 3, f.q); for (const d of f.decoys) assert.ok(G.cleanLie(d, f).ok, 'decoy rejected: ' + d + ' / ' + f.q); assert.ok(!G.cleanLie(f.a, f).ok, 'truth accepted ' + f.a); assert.ok(!isRude(f.a), 'rude answer ' + f.a); }
let fails = 0, prev = null;
for (let g = 0; g < 1500; g++) {
  const n = 3 + (g % 8);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(players, Math.random, prev);
  let t = 0, guard = 0;
  while (s.phase !== 'over' && guard++ < 400) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    if (s.phase === 'pick') for (const p of players) { const v = G.phoneView(s, p.pid); assert.ok(v.options.length >= 2); assert.ok(v.options.every(o => !s.options.find(x => x.id === o.id).authors.includes(p.pid))); }
    t += 4000; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; console.log('stuck', s.phase); }
  const total = Object.values(s.scores).reduce((a, b) => a + b, 0);
  assert.ok(total >= 0);
  prev = s;
}
// truth check variants
const f = FACTS.find(x => x.a === 'cubes');
assert.ok(!G.cleanLie('Cube', f).ok); assert.ok(!G.cleanLie('squares', f).ok); assert.ok(G.cleanLie('triangles', f).ok);
const s = G.setup([0,1,2].map(i => ({ pid: 'p'+i, name: 'P'+i })));
assert.ok(!JSON.stringify(G.tvView(s)).includes('"answer"'));
assert.ok(!JSON.stringify(G.phoneView(s, 'p0')).includes(FACTS[s.facts[0]].a) || FACTS[s.facts[0]].q.includes(FACTS[s.facts[0]].a));
console.log('facts', FACTS.length, 'fails', fails, 'sample scores', prev.scores);
// Final Tale (30 Nov): 6 facts, the last is triple and you pick two; hearts pay the best lie.
{
  const G = await import('../js/games/bluff.js');
  const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
  const s = G.setup(ps, Math.random, null, {}); assert.equal(s.facts.length, 6);
  assert.equal(G.setup(ps, Math.random, null, { short: true }).facts.length, 4);
  s.n = 5; G.hostAct(s, 'next', 0);   // write → pick (no lies: house lies only)
  s.phase = 'write'; s.lies = { a: 'zebra stripes', b: 'moon dust', c: 'old socks' }; G.hostAct(s, 'next', 0);
  assert.equal(s.phase, 'pick');
  const T = s.options.find(o => o.truth).id, liesNotMine = pid => s.options.filter(o => !o.truth && !o.authors.includes(pid));
  G.act(s, 'a', { type: 'pick', id: T }, 0); assert.equal(s.phase, 'pick', 'one pick is not enough in the final');
  G.act(s, 'a', { type: 'pick', id: liesNotMine('a')[0].id }, 0);
  G.act(s, 'b', { type: 'pick', id: liesNotMine('b')[0].id }, 0); G.act(s, 'b', { type: 'pick', id: liesNotMine('b')[1].id }, 0);
  G.act(s, 'c', { type: 'pick', id: T }, 0); G.act(s, 'c', { type: 'pick', id: liesNotMine('c')[0].id }, 0);
  assert.equal(s.phase, 'reveal');
  assert.equal(s.gained.a >= 3000, true, 'the truth pays triple');
  const before = s.scores.b, bLie = s.options.find(o => o.authors.includes('b')).id;
  G.act(s, 'a', { type: 'like', id: bLie }, 0); G.act(s, 'c', { type: 'like', id: bLie }, 0);
  G.act(s, 'b', { type: 'like', id: bLie }, 0); assert.equal(s.likes.b, undefined, 'no heart for your own lie');
  s.phase = 'scores'; G.hostAct(s, 'next', 0);
  assert.equal(s.phase, 'over'); assert.equal(s.scores.b - before, 2 * 100 * 3, 'two hearts, triple');
}
console.log('ok final tale');
process.exit(fails ? 1 : 0);
