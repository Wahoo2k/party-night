import * as G from '../js/games/ducks.js';
import assert from 'node:assert';
// probabilities sum to 1
assert.ok(Math.abs(Object.values(G.POSES).reduce((a, p) => a + p.p, 0) - 1) < 1e-9);
// three goats, a table of our own (C011): 3 / 6 / 12 / 25, two alike +10, three alike (a Herd) +30
assert.deepEqual(G.score('left', 'left', 'left'), { name: 'Nap time', pts: G.NAP });
assert.ok(G.score('left', 'right', 'horn').bust, 'two face to face butt heads, whatever the third does');
assert.ok(!G.score('left', 'left', 'horn').bust);
assert.equal(G.score('left', 'nose', 'left').pts, 12);
assert.equal(G.score('back', 'back', 'left').pts, 3 + 3 + 10);
assert.equal(G.score('nose', 'nose', 'stand').pts, 12 + 12 + 6 + 10);
assert.equal(G.score('back', 'stand', 'horn').pts, 34);
assert.ok(G.score('stand', 'stand', 'stand').herd); assert.equal(G.score('stand', 'stand', 'stand').pts, 18 + 30);
assert.equal(G.score('horn', 'horn', 'horn').pts, 105);
assert.equal(G.TARGET, 120);
// distribution
const n = 200000, c = { bust: 0, pile: 0 }; let sum = 0;
for (let i = 0; i < n; i++) { const r = G.toss(); if (r.bust) c.bust++; if (r.pile) c.pile++; sum += r.pts; }
assert.ok(c.bust / n > 0.17 && c.bust / n < 0.25, 'about one toss in five butts heads');
console.log('bust', (c.bust / n * 100).toFixed(1) + '%', 'pile', (c.pile / n * 100).toFixed(2) + '%', 'avg pts', (sum / n).toFixed(2));
{ const c = { bust: 0 }; let sum = 0; for (let i = 0; i < n; i++) { const r = G.toss(Math.random, 2); assert.equal(r.c, undefined); if (r.bust) c.bust++; sum += r.pts; }   // two goats (24 Dec)
  assert.ok(c.bust / n > 0.07 && c.bust / n < 0.105, 'two butt heads about one toss in eleven'); assert.ok(sum / n > 8.5 && sum / n < 10.5); }
{ const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }]), p = s.order[0], r = () => 0.6; G.act(s, p, { type: 'toss', n: 2 }, 0, r); assert.ok(s.tosses[0].c, 'the first toss is always three'); assert.equal(G.phoneView(s, p, 1).pick2, false);
  assert.equal(G.phoneView(s, p, 9000).pick2, true); G.act(s, p, { type: 'toss', n: 2 }, 9000, r); assert.equal(s.tosses[1].c, undefined);
  const g = G.setup([...'abc'].map(x => ({ pid: x, name: x }))), pens = g.tg.pens; for (const x of 'abc') G.act(g, x, { type: 'toss', n: 2 }, 0, r); assert.ok(pens.a.last.c); G.tick(g, g.deadline); for (const x of 'abc') G.act(g, x, { type: 'toss', n: x === 'a' ? 2 : 3 }, 1e4, r); assert.equal(pens.a.last.c, undefined); assert.ok(pens.b.last.c); assert.ok(JSON.stringify(G.tvView(g, 1e4))); }
let fails = 0, turns = 0, prev = null;
for (let g = 0; g < 2000; g++) {
  const np = 2 + (g % 9);
  const players = Array.from({ length: np }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(players, Math.random, prev);
  let t = 0, guard = 0;
  while (s.phase !== 'over' && guard++ < 20000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid, t)); if (a) G.act(s, p.pid, a, t); }
    t += 800; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; console.log('stuck', s.phase, s.t); }
  else assert.ok(s.scores[s.winner] >= G.TARGET);
  turns += s.t;
  prev = s;
}
// only current player can act; can't toss while busy
const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], () => 0.5);
const cur = s.order[0], other = s.order[1];
G.act(s, other, { type: 'toss' }, 0); assert.equal(s.tosses.length, 0);
G.act(s, cur, { type: 'toss' }, 0); G.act(s, cur, { type: 'toss' }, 100); assert.equal(s.tosses.length, 1);
console.log('games ok, fails', fails, 'avg turns/game', (turns / 2000).toFixed(1));

// Twists: double or nothing, and "one more!"
{
  const players = ['a', 'b', 'c'].map(pid => ({ pid, name: pid.toUpperCase() }));
  const s = G.setup(players, () => 0, null, { together: false }); const cur = () => s.order[s.t % s.order.length];
  // a dare: only someone else, only with points on the table, only once; the thrower cannot bank until they toss
  s.turnPts = 20; const thrower = cur(), other = s.order.find(p => p !== thrower);
  G.act(s, thrower, { type: 'dare' }, 1000); assert.equal(s.forced, null, 'the thrower cannot dare themselves');
  G.act(s, other, { type: 'dare' }, 1000); assert.equal(s.forced, other); assert.equal(s.dares[other], 0);
  G.act(s, thrower, { type: 'bank' }, 1100); assert.equal(s.scores[thrower], 0, 'no banking while dared');
  assert.equal(G.phoneView(s, thrower, 1100).forced, true); assert.equal(G.phoneView(s, other, 1100).canDare, false);
  G.act(s, thrower, { type: 'toss' }, 1200, () => 0.9); assert.equal(s.forced, null, 'the toss clears the dare');
  // double or nothing: banking doubles
  const d = G.setup(players, () => 0, null, { together: false }); d.twist = 'double'; d.turnPts = 12; const t2 = d.order[0];
  G.act(d, t2, { type: 'bank' }, 1000); assert.equal(d.scores[t2], 24); assert.equal(d.banked, 24);
  // ...and butting heads costs ten from the bank (left + right sides)
  const e = G.setup(players, () => 0, null, { together: false }); e.twist = 'double'; const t3 = e.order[0]; e.scores[t3] = 30; e.turnPts = 8;
  let k = 0; G.act(e, t3, { type: 'toss' }, 1000, () => [0.5, 0.1, 0.4][k++] ?? 0.5);
  if (e.last.bust) assert.equal(e.scores[t3], 20, 'a bust on a double turn costs 10');
  // nobody gets a twist on their first turn
  const f = G.setup(players, () => 0, null, { together: false }); assert.equal(f.twist, null);
  // everyone at once (3+ players): waves of tosses, secret toss-or-bank, round ends when all are banked or out
{
  const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })); const s = G.setup(ps); let t = Date.now();
  assert.equal(s.mode, 'together'); assert.equal(G.setup(ps.slice(0, 2)).mode, undefined); assert.equal(G.setup(ps.slice(0, 3)).mode, 'together');
  const seq = vals => { let i = 0; return () => vals[i++ % vals.length]; };
  // wave 1: nobody can bank; a 'bank' is ignored
  G.act(s, 'a', { type: 'bank' }, t); assert.ok(!s.tg.pens.a.choice);
  // rnd: 0.5 (no pile), then poses: 0.5 -> back three times => a Herd of hooves up, 9 + 30 = 39 points for everyone
  for (const p of ps) G.act(s, p.pid, { type: 'toss' }, t, seq([0.5, 0.5, 0.5, 0.5]));
  assert.equal(s.tg.step, 'land'); for (const p of ps) assert.equal(s.tg.pens[p.pid].pts, 39);
  assert.equal(G.tvView(s, t).pens.length, 4); assert.equal(G.cueEvent(s).say, 'Herd: hooves up!');   // together mode names only the best roll, no points (Tom, 9 Dec)
  t += G.TG.anim + G.TG.show + 10; G.tick(s, t); assert.equal(s.tg.step, 'wave'); assert.equal(s.tg.wave, 2);
  // a and b bank, c tosses and butts heads (0.1 left, 0.3 right), d walks away and is banked for
  G.act(s, 'a', { type: 'bank' }, t); G.act(s, 'b', { type: 'bank' }, t); assert.equal(s.scores.a, 0, 'hidden until everyone has chosen');
  G.act(s, 'c', { type: 'toss' }, t); t += G.TG.choose + 10; G.tick(s, t, seq([0.5, 0.1, 0.3, 0.5]));
  assert.equal(s.scores.a, 39); assert.equal(s.scores.b, 39); assert.equal(s.scores.d, 39);
  // "One more!" (C075): after the goats land, c (out) sends a back in; a's bank is undone and a tosses with the next wave
  assert.deepEqual(G.phoneView(s, 'c', t).tg.dareAt, [], 'not while the goats are in the air');
  t += G.TG.anim + 10; assert.deepEqual(G.phoneView(s, 'c', t).tg.dareAt.map(x => x.pid).sort(), ['a', 'b', 'd']);
  G.act(s, 'c', { type: 'dare', target: 'c' }, t); assert.equal(s.dares.c, 1, 'not yourself');
  G.act(s, 'c', { type: 'dare', target: 'a' }, t); assert.equal(s.dares.c, 0); assert.equal(s.scores.a, 0); assert.equal(s.tg.pens.a.state, 'in'); assert.equal(s.tg.pens.a.choice, 'toss');
  assert.ok(G.cueEvent(s).shot.text.includes('toss again'));
  G.act(s, 'b', { type: 'dare', target: 'a' }, t); assert.equal(s.dares.b, 1, 'only once per banker');
  G.act(s, 'a', { type: 'bank' }, t); assert.equal(s.tg.pens.a.choice, 'toss', 'a dared player cannot bank before tossing');
  assert.ok(['bust', 'in', 'pile'].includes(s.tg.pens.c.state));
  let n = 0; while (s.tg.round === 1 && n++ < 50) { for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid, t)); if (a) G.act(s, p.pid, a, t); } t += 1500; G.tick(s, t); }
  assert.equal(s.tg.round, 2); for (const p of ps) assert.equal(s.tg.pens[p.pid].state, 'in');
  // the game ends at the end of a round, highest score wins, a tie plays on
  s.scores = { a: 120, b: 120, c: 10, d: 0 }; s.tg.step = 'roundEnd'; s.deadline = t; G.tick(s, t); assert.equal(s.phase, 'turn', 'tie plays on');
  s.scores.a = 130; s.tg.step = 'roundEnd'; s.deadline = t; G.tick(s, t); assert.equal(s.phase, 'over'); assert.equal(s.winner, 'a');
}
// Somebody who walked away sits out until they toss again, and the game still ends when nobody at all is playing (23 Dec).
{
  let t = Date.now(); const s = G.setup([...'abcd'].map(p => ({ pid: p, name: p })), () => 0.5), next = () => { t = Math.max(s.deadline, t + 1); G.tick(s, t); };
  const round = who => { const r = s.tg.round; let k = 0; while (s.tg.round === r && s.phase === 'turn' && k++ < 60) { if (s.tg.step === 'wave') who.forEach(p => G.act(s, p, { type: s.tg.wave === 1 ? 'toss' : 'bank' }, t)); next(); } };
  round(['a', 'b', 'c']); assert.equal(s.idle.d, true); assert.equal(s.idle.a, false);
  const before = s.scores.d; round(['a', 'b', 'c']); if (s.phase === 'turn') assert.equal(s.scores.d, before);
  if (s.phase === 'turn') { G.act(s, 'd', { type: 'toss' }, t); assert.equal(s.tg.pens.d.choice, 'toss'); round(['a', 'b', 'c', 'd']); assert.equal(s.idle.d, false); }
  let k = 0; while (s.phase === 'turn' && k++ < 5000) next(); assert.equal(s.phase, 'over', 'ends with nobody there');
}
console.log('twists ok', { bust: !!e.last.bust });
}
process.exit(fails ? 1 : 0);

// 24 Dec: once somebody has banked past the target, everyone still in needs one more than they have.
{
  const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p })), s = G.setup(ps); const t = Date.now();
  s.scores = { a: 130, b: 90, c: 20 }; s.tg.round = 5; s.tg.wave = 2; s.tg.step = 'wave'; s.tg.pens.a.state = 'banked'; s.tg.pens.b.pts = 40; s.tg.pens.c.pts = 30;
  assert.equal(G.phoneView(s, 'b', t).target, 131); assert.deepEqual(G.tvView(s, t).beat, { names: ['a'], score: 130 }); assert.equal(G.tvView(s, t).pens.find(p => p.name === 'b').canWin, false);
  s.tg.pens.b.pts = 41; assert.equal(G.tvView(s, t).pens.find(p => p.name === 'b').canWin, true);
  s.scores.a = 100; assert.equal(G.phoneView(s, 'b', t).target, G.TARGET); assert.equal(G.tvView(s, t).beat, null);
  console.log('ok the score to beat');
}
