// Line Up rules: right-spot scoring, the phone never learns the order, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/lineup.js';
let fails = 0;
assert.equal(G.pairsRight([0, 1, 2, 3, 4]), 10); assert.equal(G.pairsRight([4, 3, 2, 1, 0]), 0); assert.equal(G.pairsRight([1, 0, 2, 3, 4]), 9);
assert.equal(G.pointsFor([0, 1, 2, 3, 4]), 1500); assert.equal(G.pointsFor([0, 1, 2, 3, 4], 2), 1700); assert.equal(G.pointsFor([1, 0, 2, 3, 4], 0), 700); assert.equal(G.pointsFor([1, 0, 2, 3, 4], 2), 900);   // a star doubles one right spot
assert.equal(G.pointsFor([1, 0, 2, 3, 4]), 700);   // 19 Dec: +50 for each one off assert.equal(G.pointsFor([4, 3, 2, 1, 0]), 200); assert.equal(G.pointsFor([1, 2, 3, 4, 0]), 200);
for (const [rule, items] of G.SETS) { assert.ok(rule.length > 5); assert.equal(items.length, 5, rule); assert.equal(new Set(items.map(x => x[0])).size, 5, rule); }
for (let g = 0; g < 200; g++) {
  const nP = 2 + (g % 8), players = Array.from({ length: nP }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    assert.ok(s.phase !== 'order' || !s.shown.every((x, i) => x === i), 'never dealt already in order');
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    const v = G.tvView(s, t);
    if (s.phase === 'reveal' && !s.settled) for (const x of v.scores) assert.equal(x.score, s.result.before[x.pid]);
    t += 700; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; continue; }
  for (const p of players) assert.ok(s.scores[p.pid] >= 0 && s.scores[p.pid] <= 5000 * s.order.length + 4800);
}
// a human: the phone gets the cards numbered by their seat, and a correct line built from the real answer scores full marks
const ps = [0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i })); const s = G.setup(ps); const t0 = Date.now();
const pv = G.phoneView(s, 'p0'); assert.deepEqual(pv.items.map(x => x.id), [0, 1, 2, 3, 4]); assert.equal(pv._truth, undefined);
const truth = G.SETS[s.order[0]][1].map(x => x[0]);
const right = truth.map(t => pv.items.find(x => x.t === t).id);
G.act(s, 'p0', { type: 'line', line: right }, t0); G.act(s, 'p1', { type: 'line', line: [...right].reverse() }, t0); G.act(s, 'p2', { type: 'line', line: [0, 0, 1, 2, 3] }, t0);
assert.deepEqual(s.lines.p0, [0, 1, 2, 3, 4]); assert.equal(s.lines.p2, undefined);
// p0 stars the one that goes last (by its seat on the phone); p1 never does, and the few seconds for it run out
assert.ok(G.phoneView(s, 'p0').toStar.length === 5 && !G.phoneView(s, 'p2').toStar); G.act(s, 'p2', { type: 'star', k: 0 }, t0); assert.equal(s.stars.p2, undefined);
G.act(s, 'p0', { type: 'star', k: right[4] }, t0); G.act(s, 'p0', { type: 'star', k: right[0] }, t0); assert.equal(s.stars.p0, 4);
G.hostAct(s, 'next', t0); assert.equal(s.phase, 'star'); G.tick(s, s.deadline + 1); assert.equal(s.phase, 'reveal'); assert.equal(s.scores.p0, 1700); assert.equal(s.scores.p1, 200);   // reversed: only the middle one is in place
let t = t0; for (let i = 0; i < 300 && s.phase !== 'over'; i++) { t += 4000; G.tick(s, t); }
assert.equal(s.phase, 'over');
// The Long Line, the final round: lists, the deal, the scoring, nothing given away, a late tap, the settings.
const { LONG } = await import('../js/games/lineup-bank.js');
for (const [rule, items, o] of LONG) { assert.ok(items.length >= 8, rule); assert.equal(new Set(items.map(x => x[0])).size, items.length, rule); assert.ok(items.every(x => x[1]), rule); assert.ok(!o || Object.keys(o).every(k => ['us', 'kid'].includes(k))); }
assert.ok(LONG.filter(x => !x[2]?.us).length >= 10 && LONG.filter(x => x[2]?.kid).length >= 5);
const toFinal = (opts, prev = null) => { const g = G.setup(ps, Math.random, prev, opts); let guard = 0; while (g.phase !== 'finalPlace' && guard++ < 50) G.hostAct(g, 'next', t0); assert.equal(g.phase, 'finalPlace'); return g; };
for (let n = 0; n < 200; n++) {
  const g = toFinal({ short: n % 4 === 0, noUS: n % 2 === 0, kidsOn: n % 3 === 0 }), f = g.fin, adds = n % 4 === 0 ? 4 : 6;
  assert.equal(f.queue.length, adds); assert.equal(f.line.length, 2); assert.equal(new Set([...f.line, ...f.queue]).size, adds + 2);
  assert.ok(![0, adds + 1].includes(f.queue.at(-1)), 'the last one never belongs at an end');
  if (n % 2 === 0) assert.ok(!LONG[f.li][2]?.us); if (n % 3 === 0) assert.ok(LONG[f.li][2]?.kid);
  while (g.phase !== 'over') {
    const k = f.k, gap = G.gapFor(f), b = { ...g.scores }, v = G.phoneView(g, 'p0', t0);
    assert.equal(v._gap, undefined); assert.ok(!JSON.stringify([v, G.tvView(g, t0)]).includes(JSON.stringify(LONG[f.li][1][f.items[f.queue[k]]][1])), 'the value stays hidden');
    G.act(g, 'p0', { type: 'gap', k: k - 1, g: gap }, t0); assert.equal(f.picks.p0, undefined, 'a tap meant for the last one');
    G.act(g, 'p0', { type: 'gap', k, g: 99 }, t0); assert.equal(f.picks.p0, undefined);
    G.act(g, 'p0', { type: 'gap', k, g: gap }, t0); G.act(g, 'p0', { type: 'gap', k, g: 0 }, t0);
    G.act(g, 'p1', { type: 'gap', k, g: gap ? gap - 1 : 1 }, t0); assert.equal(g.phase, 'finalPlace'); G.hostAct(g, 'next', t0);
    assert.equal(g.phase, 'finalReveal'); assert.equal(g.scores.p0 - b.p0, G.worth(k)); assert.equal(g.scores.p1 - b.p1, G.NEAR_GAP); assert.equal(g.scores.p2, b.p2);
    assert.deepEqual(Object.fromEntries(G.tvView(g, t0).scores.map(x => [x.pid, x.score])), b, 'chips wait for the landing'); assert.equal(G.phoneView(g, 'p0', t0).off, undefined);
    G.hostAct(g, 'next', t0); assert.ok(f.line.every((x, i) => !i || f.line[i - 1] < x), 'the line is in order');
  }
  assert.equal(f.line.length, adds + 2);
}
{ let prev = null; const seen = new Set(); for (let n = 0; n < 15; n++) { prev = toFinal({}, prev); assert.ok(!seen.has(prev.fin.li), 'a long list came back'); seen.add(prev.fin.li); } }

console.log('fails', fails);
if (fails) process.exit(1);
