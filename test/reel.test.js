// The highlight reel (js/reel.js): whole bot games of the games that have one, at small and full rooms. The reel is never
// longer than 15 seconds, names only people who played, and shows what really happened.
import assert from 'node:assert';
import { buildReel, REEL_MAX } from '../js/reel.js';
import { FACTS } from '../js/games/bluff-facts.js';
let clock = 1.75e12; const real = Date.now; Date.now = () => clock;
function play(G, n, opts = {}) {
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, opts);
  for (let g = 0; s.phase !== 'over' && g < 9000; g++) { for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid, clock), Math.random); if (a && Math.random() < 0.4) G.act(s, p.pid, a, clock, Math.random); } clock += 900; G.tick(s, clock, Math.random); if (s.phase === 'result' && !s.deadline) G.hostAct(s, 'next', clock, Math.random); }
  assert.equal(s.phase, 'over'); return s;
}
const fits = (s, what) => { const r = buildReel(s); assert.ok(r, what + ' has a reel'); assert.ok(r.ms <= REEL_MAX, `${what}: ${r.ms} ms`); assert.ok(r.beats.every(([t]) => t < r.ms), what + ' sounds end in time'); assert.ok(!/undefined|NaN|>Someone<|(by|to) Someone|"Someone"/.test(r.html), what); return r; };
const NEW = [], K = await import('../js/games/knockout.js'), B = await import('../js/games/bluff.js'), P = await import('../js/games/pindrop.js');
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
// 23 Dec: the games whose best moments are the players' own words. A reel only shows what happened: votes, wrong guesses, believed lies.
const F = await import('../js/games/funny.js'), W = await import('../js/games/whosaid.js'), R = await import('../js/games/fib.js'), S = await import('../js/games/sketch.js');
for (const n of [3, 5, 8, 12]) {
  { const s = play(F, n), k = F.reelPicks(s), share = x => x.got.length / x.of; assert.ok(k.length, 'funny has jokes'); assert.ok(k.every((x, i) => !i || share(x) >= share(k[i - 1])), 'best last'); assert.ok(k.every(x => !x.got.some(p => x.by.includes(p))), 'no votes for yourself'); fits(F.reel(s), `funny ${n}`); }
  { const s = play(W, n), m = W.reel(s); assert.equal(s.history.length, s.items.length); for (const k of W.reelPicks(s)) if (k.kind === 'said') assert.equal(k.pid, k.it.pid, 'answer and writer match'); if (m.length) fits(m, `whosaid ${n}`); }
  { const s = play(R, n), k = R.reelPicks(s), m = R.reel(s); assert.equal(s.reel.length, s.max); if (k.length) assert.equal(k.at(-1).wrong.length >= 2, true); for (const x of k) if (x.kind === 'solo') assert.equal(x.right.length, 1); if (m.length) fits(m, `fib ${n}`); }
  for (const mode of ['normal', 'memory']) { const s = play(S, n, { mode, short: n === 5 }), k = S.reelPicks(s), m = S.reel(s); assert.ok(k.every(x => x.a.text !== x.z.text && x.pics.length)); if (m.length) fits(m, `sketch ${n} ${mode}`); }
}
// 23 Dec, the second batch.
const E = await import('../js/games/estimate.js'), A = await import('../js/games/alibi.js'), D = await import('../js/games/describe.js'), Z = await import('../js/games/groan.js');
for (const n of [3, 5, 8, 10]) {
  { const s = play(E, n), k = E.reelPicks(s); assert.equal(s.reel.length, s.qs.length); for (const x of k) { assert.ok(x.by.length && x.by.every(p => x.r.list.find(y => y.pid === p).guess === x.guess)); if (x.kind === 'lone') { assert.equal(x.bets.length, 1); assert.ok(x.r.wins.includes(String(x.guess))); } } if (k.length) fits(E.reel(s), `estimate ${n}`); }
  { const s = play(A, n), k = A.reelPicks(s); for (const x of k) { assert.ok(x.for > x.of / 2, 'more than half agreed'); assert.ok(!x.by.includes(x.accused) && !x.by.includes(x.artist)); } if (k.length) fits(A.reel(s), `alibi ${n}`); }
  { const s = play(D, n), k = D.reelPicks(s); assert.ok(k.every(x => x.by !== x.describer && x.copy?.length && x.votes <= x.of)); if (k.length) fits(D.reel(s), `describe ${n}`); }
  if (n > 3) { const s = play(Z, n), k = Z.reelPicks(s); for (const x of k) assert.ok(x.kind === 'bite' ? x.got.length > 1 && !x.got.includes(x.by) : x.by.length <= 2 && x.by.length + x.got.length === n); if (k.length) fits(Z.reel(s), `groan ${n}`); }
}
// the third batch
for (const [id, ns] of [['debate', [3, 6, 10]], ['story', [3, 6, 10]], ['faker', [4, 6, 10]], ['split', [4, 6, 10]], ['quick', [3, 6, 10]], ['imposter', [4, 6, 10]], ['shade', [3, 6, 10]], ['auction', [3, 6, 10]], ['clock', [3, 6, 10]], ['thinice', [3, 6, 10]], ['cookiejar', [4, 6, 10]], ['dares', [3, 6, 10]], ['bracket', [3, 6, 10]], ['letters', [3, 6, 10]], ['sound', [3, 6, 10]], ['straight', [3, 6, 10]], ['gold', [3, 6, 10]], ['lineup', [3, 6, 10]], ['deepcut', [3, 6, 10]], ['fairpoint', [3, 6, 10]], ['trivia', [3, 6, 10]], ['rebus', [3, 6, 10]], ['potato', [3, 6, 10]], ['spin', [3, 6, 10]], ['bumpoff', [3, 6, 8]], ['lob', [3, 6, 8]], ['bowl', [4, 6, 10]], ['charades', [3, 6, 10]], ['bridge', [3, 6, 8]], ['werewolf', [5, 7, 10]], ['crowd', [4, 6, 10]], ['grid', [3, 6, 10]], ['medals', [3, 6, 8]], ['getaway', [3, 6, 8]], ['hide', [3, 6, 10]], ['haunted', [3, 6, 10]], ['tower', [3, 6, 10]], ['hunt', [3, 6, 10]], ['ducks', [3, 6, 8]], ['copycat', [3, 6, 10]], ['rps', [3, 6, 10]], ['freeze', [3, 6, 10]], ['meld', [3, 6, 10]], ['bluffcards', [3, 5, 8]], ['agents', [4, 6, 10]], ['memory', [3, 6, 8]], ['wordhunt', [4, 6, 10]], ['crew', [3, 6, 10]]]) {
  const M = await import(`../js/games/${id}.js`); let some = 0; NEW.push(M); if (id === 'grid') await M.ready();   // Tile Trail's word list
  for (const n of ns) for (let k = 0; k < 3; k++) { const s = play(M, n), pk = M.reelPicks(s); some += pk.length; for (const x of pk) { const crowd = x.got || x.yes || x.off || x.foul || x.by, me = typeof x.who === 'string' ? x.who : x.odd || x.by; if (Array.isArray(crowd) && id !== 'split' && id !== 'quick') assert.ok(!crowd.includes(me), `${id}: nobody backs themselves`); assert.ok(!x.wrong || !x.wrong.includes(me)); } if (pk.length) fits(M.reel(s), `${id} ${n}`); }
  assert.ok(some, id + ' had something to show');
}
// a game saved before the reel existed, or where nothing happened, has none; too much drops the earliest
assert.equal(buildReel([]), null); for (const G of [K, B, P, F, W, R, S, E, A, D, Z, ...NEW]) { const s = G.setup([0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i }))); assert.equal(buildReel(G.reel(s)), null); }
assert.ok(buildReel([{ kind: 'a', ms: 9000, html: 'first' }, { kind: 'b', ms: 9000, html: 'best' }]).html.includes('best'));
Date.now = real; console.log('ok reel');
