// The highlight reel (js/reel.js): whole bot games of the games that have one, at small and full rooms. The reel is never
// longer than 15 seconds, names only people who played, and shows what really happened.
import assert from 'node:assert';
import { buildReel, REEL_MAX } from '../js/reel.js';
import { FACTS } from '../js/games/bluff-facts.js';
let clock = 1.75e12; const real = Date.now; Date.now = () => clock;
function play(G, n, opts = {}) {
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, opts);
  for (let g = 0; s.phase !== 'over' && g < 9000; g++) { for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid, clock), Math.random); if (a && Math.random() < 0.4) G.act(s, p.pid, a, clock, Math.random); } clock += 900; G.tick(s, clock, Math.random); }
  assert.equal(s.phase, 'over'); return s;
}
const fits = (s, what) => { const r = buildReel(s); assert.ok(r, what + ' has a reel'); assert.ok(r.ms <= REEL_MAX, `${what}: ${r.ms} ms`); assert.ok(r.beats.every(([t]) => t < r.ms), what + ' sounds end in time'); assert.ok(!/undefined|NaN|Someone/.test(r.html), what); return r; };
const K = await import('../js/games/knockout.js'), B = await import('../js/games/bluff.js'), P = await import('../js/games/pindrop.js');
for (const mode of ['solo', 'partners']) for (let n = 3; n <= 12; n++) {
  const s = play(K, n, { mode }), m = K.reel(s); fits(m, `knockout ${n}`); assert.equal(buildReel(m).html.split('<section').length - 1, 2, 'the falls and the duel both fit');
  const out = s.reel.flatMap(x => x.out); assert.equal(out.length, n - 1); assert.equal(new Set(out).size, n - 1); assert.equal(s.reel.at(-1).champ, s.alive[0]);
}
for (let n = 3; n <= 12; n++) {
  const s = play(B, n, { short: n % 2 }), picks = B.reelPicks(s), lies = s.reel.flatMap(x => x.lies);
  assert.equal(new Set(s.reel.map(x => x.fi)).size, s.facts.length, 'every fact once');
  if (lies.length) { assert.equal(picks.at(-1).fooled.length, Math.max(...lies.map(l => l.fooled.length)), 'the best lie is last'); fits(B.reel(s), `bluff ${n}`); }
  for (const l of lies) assert.ok(!l.fooled.some(p => l.authors.includes(p)), 'nobody is fooled by their own lie');
  for (const m of picks) if (m.kind === 'truth') assert.ok(FACTS[m.fi] && !s.reel.find(x => x.fi === m.fi).found);
}
for (const n of [2, 3, 6, 12, 20]) for (const where of ['world', 'usa', 'europe']) {
  const s = play(P, n, { where }), picks = P.reelPicks(s), all = s.reel.flatMap(x => x.pins.map(p => p.d));
  assert.deepEqual(s.reel.at(-1).after, s.scores, 'ends on the final scores');
  for (const m of picks) { if (m.kind === 'near') assert.equal(m.d, Math.min(...all)); if (m.kind === 'far') assert.equal(m.d, Math.max(...all)); if (m.kind === 'climb') assert.ok(m.low - m.end >= 2 && m.end === m.ranks.at(-1)); }
  const r = P.reel(s); if (r.length) fits(r, `pindrop ${n} ${where}`);
}
// the climb: last after two places, first at the end
{ const s = P.setup([0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }))); s.reel = [[9, 8, 7, 1], [9, 8, 7, 1], [9, 8, 7, 5], [9, 8, 7, 20]].map(a => ({ p: 0, pins: [], after: Object.fromEntries(a.map((v, i) => ['p' + i, v])) }));
  const c = P.reelPicks(s); assert.equal(c.length, 1); assert.deepEqual([c[0].pid, c[0].low, c[0].end], ['p3', 4, 1]); }
// a game saved before the reel existed, or where nothing happened, has none; too much drops the earliest
assert.equal(buildReel([]), null); for (const G of [K, B, P]) { const s = G.setup([0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i }))); assert.equal(buildReel(G.reel(s)), null); }
assert.ok(buildReel([{ kind: 'a', ms: 9000, html: 'first' }, { kind: 'b', ms: 9000, html: 'best' }]).html.includes('best'));
Date.now = real; console.log('ok reel');
