// Party Boat rules: weight counts for more further out, the same moves give the same tip, both teams weigh and risk the
// same, wheels take people along, nobody is ever out, picks stay secret, and bots finish a fair game at every size.
import assert from 'node:assert';
import * as G from '../js/games/boat.js';
import { RAIL, MAX_TIP, PLACES, THINGS, DUNK, worth, canRun, placeOf, sail, payout, pulls } from '../js/games/boat-sim.js';
const J = x => JSON.parse(JSON.stringify(x));
Math.random = G.rng(12);   // the same games every run: the averages below would now and then miss by chance
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), run = x => ({ k: 'run', x }), man = (pid, at, m, w = 1) => ({ pid, at, w, m });

// Weight times distance. The mirror image tips the mirror way. Nobody can push the deck further than MAX_TIP.
assert.equal(sail([man('a', 1, run(1)), man('b', -1, run(-1))], [], 0, 4).tip, 0);
assert.ok(sail([man('a', 0, run(4)), man('b', 0, run(-1))], [], 0, 4).tip > sail([man('a', 0, run(2)), man('b', 0, run(-1))], [], 0, 4).tip);
for (const x of PLACES) for (const y of PLACES) { const a = sail([man('a', 0, run(x)), man('b', 0, run(y))], [{ id: 'cake', x: 1 }], 2, 4), b = sail([man('a', 0, run(-x)), man('b', 0, run(-y))], [{ id: 'cake', x: -1 }], -2, 4); assert.equal(a.tip, -b.tip || 0); assert.ok(Math.abs(a.tip) <= MAX_TIP); assert.equal(a.people.a.wet, b.people.a.wet); }
{ const r = sail([man('a', 0, run(3)), man('b', 0, run(3)), man('c', -1, run(-3))], [], 0, 4), q = pulls([{ x: 3, w: 1 }, { x: 3, w: 1 }, { x: -3, w: 1 }], [], 0); assert.deepEqual(q, [3, 6]); assert.equal(Math.sign(q[1] - q[0]), Math.sign(r.tip)); assert.ok(r.people.a.wet, 'a crowd at the rail goes in'); assert.ok(!r.people.c.wet, 'and the other side is fine'); }
// Hanging on stops a slide, but not something on wheels rolling into you.
{ const m = [man('a', 3, { k: 'hold' }), man('b', 0, run(4)), man('c', 0, run(3))]; assert.ok(!sail(m, [], 0, 4).people.a.wet); const r = sail(m, [{ id: 'piano', x: 1 }], 0, 4); assert.ok(r.people.a.wet && r.people.a.by === 0, 'the piano takes you'); assert.ok(r.things[0].gone); }
// A shove sends the light one further, two opposite shoves cancel, and you end up where the thing was.
{ const at = (id, ...d) => sail(d.map((q, i) => man('p' + i, 0, { k: 'push', i: 0, d: q })), [{ id, x: 0 }], 0, 12); assert.equal(at('cake', 1).things[0].x, 3); assert.equal(at('piano', -1).things[0].x, -1); assert.equal(at('buffet', 1, -1).things[0].x, 0); assert.equal(at('piano', 1, 1).things[0].x, 2); assert.equal(placeOf(0, { k: 'push', i: 0, d: 1 }, [{ id: 'cake', x: 2 }]).x, 2); }
// Presents: everybody on the spot who stays dry gets all of it; overboard pays the others, and the anchor doubles both.
{ const crew = [{ pid: 'a', t: 0, w: 1 }, { pid: 'b', t: 0, w: 2 }, { pid: 'c', t: 1, w: 1 }], ppl = { a: { x: 4 }, b: { x: 4 }, c: { x: 4 } }; assert.deepEqual(payout({ people: ppl }, crew, [4]).pts, [worth(4) * 3, worth(4)]); assert.deepEqual(payout({ people: { ...ppl, b: { x: 4, wet: true } } }, crew, [4]).pts, [worth(4), worth(4) + DUNK * 2]); }
assert.ok([1, 2, 3].every(x => worth(x + 1) >= worth(x)) && worth(0) === 0 && worth(4) > worth(1) && canRun(0, RAIL) && !canRun(-1, RAIL));

// The TV's slide ends where the sums say, for everybody, whichever way it tips; and nobody jumps on the way.
for (let g = 0; g < 400; g++) {
  const n = 4 + g % 9, ppl = P(n).map(p => { const at = PLACES[Math.floor(Math.random() * 9)], ok = PLACES.filter(x => canRun(at, x)), k = Math.random(); return man(p.pid, at, k < 0.6 ? run(ok[Math.floor(Math.random() * ok.length)]) : k < 0.75 ? { k: 'hold' } : undefined); }), things = [{ id: 'piano', x: 2 }, { id: 'cake', x: -1 }], q = sail(ppl, things, 0, n); q.from = Object.fromEntries(ppl.map(p => [p.pid, p.at]));
  for (const p of ppl) { let was = p.at; for (let t = 0; t < 6; t += 0.02) { const z = G.along(q, p.pid, t); assert.ok(Number.isFinite(z.x) && Math.abs(z.x - was) < 0.9, `${p.pid} jumps from ${was} to ${z.x}`); was = z.x; } const end = G.along(q, p.pid, 6), w = q.people[p.pid]; assert.equal(end.off !== undefined, w.wet, 'in the water, or not'); if (!w.wet) assert.ok(Math.abs(end.x - w.end) < 0.01, 'and in the right place'); else assert.ok(end.off > 0.5, 'long before the results'); }
}

// Teams: even to within one; the short side always has one anchor, so both sides weigh the same.
for (const n of [4, 5, 7, 9, 12]) for (let k = 0; k < 10; k++) {
  const s = G.setup(P(n), Math.random, null, { teams: Object.fromEntries(P(n).map((p, i) => [p.pid, i ? 0 : 1])) }); const size = t => s.players.filter(p => s.teamOf[p.pid] === t).length; assert.ok(Math.abs(size(0) - size(1)) < 2);
  assert.equal(s.phase, 'site'); G.hostAct(s, 'next', 1); const w = [0, 0]; s.players.forEach(p => { w[s.teamOf[p.pid]] += s.heavy === p.pid ? 2 : 1; }); assert.equal(w[0], w[1]); assert.equal(!!s.heavy, n % 2 === 1); assert.ok(s.gifts.every(x => x && Math.abs(x) <= RAIL) && new Set(s.gifts).size === s.gifts.length);
}
// Moves: only what can be reached, only this turn's, never after locking in, no hanging on twice running; and nothing leaks.
{ const s = G.setup(P(4), G.rng(3)); G.hostAct(s, 'next', 0); s.at['bot-0'] = -4; const mv = (m, x = {}) => { G.act(s, 'bot-0', { type: 'move', n: 0, ...m, ...x }, 1); return s.mv['bot-0']; };
  assert.equal(mv(run(1)), undefined); assert.equal(mv(run(0.5)), undefined); assert.equal(mv(run(9)), undefined); assert.equal(mv({ k: 'push', i: 7, d: 1 }), undefined); assert.equal(mv(run(0), { n: 1 }), undefined); assert.deepEqual(mv(run(0)), run(0));
  assert.deepEqual(mv({ k: 'hold' }, { lock: 1 }), { k: 'hold' }); assert.deepEqual(mv(run(0)), { k: 'hold' }, 'locked in'); G.act(s, 'bot-0', { type: 'undo', n: 0 }); assert.deepEqual(mv(run(-3), { lock: 1 }), run(-3)); assert.deepEqual(mv(run(0)), run(-3)); G.act(s, 'bot-0', { type: 'undo', n: 0 }); mv({ k: 'hold' }, { lock: 1 });
  assert.ok(!/"mv":\{/.test(JSON.stringify(G.tvView(s))), 'the TV never shows a pick'); const foe = s.players.find(p => s.teamOf[p.pid] !== s.teamOf['bot-0']).pid; assert.ok(!G.phoneView(s, foe).floor.find(f => f.pid === 'bot-0').mv, 'nor the other team'); const pal = s.players.find(p => p.pid !== 'bot-0' && s.teamOf[p.pid] === s.teamOf['bot-0']).pid; assert.ok(G.phoneView(s, pal).floor.find(f => f.pid === 'bot-0').mv, 'a teammate sees where you are locked in');
  G.hostAct(s, 'next', 2); G.hostAct(s, 'next', 3); G.hostAct(s, 'next', 4); assert.equal(s.phase, 'aim'); G.act(s, 'bot-0', { type: 'move', n: 1, k: 'hold' }); assert.equal(s.mv['bot-0'], undefined, 'arms are tired'); }

// Whole bot games at every size: everybody plays every turn, somebody swims often but not always, and both sides win.
let turns = 0, wets = 0, seats = 0, dry = 0, won = [0, 0], tie = 0; const tips = {};
for (let n = 4; n <= 12; n++) for (let g = 0; g < 8; g++) {
  let s = G.setup(P(n), Math.random, null, g % 4 ? {} : { short: true }), guard = 0; const rounds = s.rounds;
  while (s.phase !== 'over' && guard++ < 200) {
    if (s.phase === 'aim') { for (const p of s.players) { const a = G.botAct(J(G.phoneView(s, p.pid))); assert.ok(a, 'a bot always has an idea'); G.act(s, p.pid, a, 5); if (!s.lock[p.pid]) G.act(s, p.pid, { ...a, lock: 1 }, 5); assert.ok(s.lock[p.pid], 'and it is a legal one'); } }
    G.hostAct(s, 'next', 5); s = J(s); G.tvView(s); s.players.forEach(p => G.phoneView(s, p.pid)); G.narration(s); G.cue(s); G.moments(G.tvView(s));
    if (s.phase === 'result') { turns++; const w = s.res.filter(r => r.wet).length; wets += w; seats += n; dry += !w; tips[Math.abs(s.go.tip)] = (tips[Math.abs(s.go.tip)] || 0) + 1; assert.ok(s.won.every(x => x >= 0)); }
    if (s.phase === 'aim') assert.ok(s.players.every(p => Number.isInteger(s.at[p.pid]) && Math.abs(s.at[p.pid]) <= RAIL), 'everybody is back on deck'), assert.equal(new Set(s.things.map(q => q.x)).size, s.things.length);
  }
  assert.equal(s.phase, 'over'); assert.equal(s.rd, rounds); assert.ok(G.endAwards(s).length <= 5); if (s.pts[0] === s.pts[1]) tie++; else won[s.pts[0] > s.pts[1] ? 0 : 1]++;
}
const rate = wets / seats; assert.ok(rate > 0.1 && rate < 0.35, `${rate.toFixed(2)} of people overboard a turn`); assert.ok(dry / turns < 0.5, 'most turns somebody swims'); assert.ok(won[0] > 15 && won[1] > 15, `neither side is luckier (${won})`); assert.ok(Object.keys(tips).length === MAX_TIP + 1, 'every kind of tip turns up');
// Somebody who joins late gets a place on the smaller team.
{ const s = G.setup(P(4), G.rng(5)); G.hostAct(s, 'next', 0); G.addPlayer(s, { pid: 'x', name: 'X' }); assert.ok(s.teamOf.x === 0 || s.teamOf.x === 1); assert.ok(Number.isInteger(s.at.x)); G.hostAct(s, 'next', 1); G.hostAct(s, 'next', 2); assert.equal(s.phase, 'result'); }
assert.ok(Object.values(G.SAY).flat().every(t => !/[—]/.test(t)));
console.log(`ok boat (${Math.round(rate * 100)}% overboard, ${won.join('-')}, ${tie} ties)`);
