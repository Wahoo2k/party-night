import * as G from '../js/games/crowd.js';
import { QUESTIONS } from '../js/games/crowd-bank.js';
import assert from 'node:assert';
for (const q of QUESTIONS) {
  const sum = q.a.reduce((a, x) => a + x[1], 0); assert.ok(sum >= 90 && sum <= 105, q.q + ' ' + sum);
  q.a.forEach((a, i) => { assert.equal(G.match(a[0], q.a), i, `${q.q}: ${a[0]}`); a.slice(2).forEach(alt => assert.equal(G.match(alt, q.a), i, `${q.q}: alt ${alt} -> ${G.match(alt, q.a)}`)); });
  for (let i = 1; i < q.a.length; i++) assert.ok(q.a[i][1] <= q.a[i - 1][1], 'ranked ' + q.q);
}
const beach = QUESTIONS[0].a;
assert.equal(G.match('a beach towel', beach), 0); assert.equal(G.match('sun screen', beach), 1); assert.equal(G.match('towl', beach), 0); assert.equal(G.match('car', beach), -1);
let fails = 0, prev = null, wins = [0, 0, 0];
const shuffleIn = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
for (let g = 0; g < 2000; g++) {
  const n = 2 + (g % 12);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, prev);
  let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    shuffleIn(players).forEach((p, k) => { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t + k); });
    t += 2000; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; console.log('stuck', s.phase); }
  wins[s.teamScore[0] > s.teamScore[1] ? 0 : s.teamScore[1] > s.teamScore[0] ? 1 : 2]++;
  prev = s;
}
const s = G.setup([{ pid: 'tom', name: 'Tom' }, { pid: 'bot-1', name: 'B' }]);
assert.equal(G.phoneView(s, 'tom')._a, undefined);
assert.ok(!JSON.stringify(G.tvView(s).board).includes('Towel') || s.qs[0] !== 0);
// The opener: everyone answers; each team's best answer goes up; the better one takes the board.
{
  const pl = ['a', 'b', 'c', 'd'].map(pid => ({ pid, name: pid }));
  const o = G.setup(pl, () => 0.5); o.qs[0] = 0; o.teamOf = { a: 0, b: 0, c: 1, d: 1 };
  assert.equal(o.phase, 'open');
  G.act(o, 'a', { type: 'answer', text: 'chair' }, 1); G.act(o, 'c', { type: 'answer', text: 'sunscreen' }, 2);
  G.act(o, 'b', { type: 'answer', text: 'llama' }, 3); assert.equal(o.phase, 'open');
  G.act(o, 'd', { type: 'answer', text: 'umbrella' }, 4);
  assert.equal(o.phase, 'play'); assert.equal(o.control, 1); assert.deepEqual(o.revealed.sort(), [1, 4]);
  assert.deepEqual(o.foundBy, { 1: 1, 4: 0 });
  // Two misses and team 0 scrambles: several answers each, every find theirs.
  const g1 = G.phoneView(o, 'c').canAnswer ? 'c' : 'd';
  G.act(o, g1, { type: 'answer', text: 'pickles' }, 5);
  const g2 = ['c', 'd'].find(p => G.phoneView(o, p).canAnswer);
  G.act(o, g2, { type: 'answer', text: 'socks' }, 6);
  // the last miss is shown first (Tom, 9 Dec); nobody can guess while it is
  assert.equal(o.phase, 'play'); assert.ok(o.toScramble && !G.phoneView(o, g1).canAnswer && !G.phoneView(o, g2).canAnswer); G.tick(o, o.deadline);
  assert.equal(o.phase, 'scramble'); assert.ok(G.phoneView(o, 'a').canAnswer); assert.ok(!G.phoneView(o, 'c').canAnswer);
  G.act(o, 'a', { type: 'answer', text: 'towel' }, 7); G.act(o, 'a', { type: 'answer', text: 'cooler' }, 8); G.act(o, 'b', { type: 'answer', text: 'nope' }, 9);
  assert.equal(o.phase, 'scramble');
  G.tick(o, o.deadline + 1);
  assert.equal(o.phase, 'roundEnd');
  const A = QUESTIONS[0].a; assert.deepEqual(o.got, [A[0][1] + A[3][1] + A[4][1], A[1][1]]); assert.equal(o.roundWinner, 0);
  assert.deepEqual(o.teamScore, o.got);
  // Same answer on both teams: the first to type it gets it.
  const q = G.setup(pl, () => 0.5); q.qs[0] = 0; q.teamOf = { a: 0, b: 0, c: 1, d: 1 };
  G.act(q, 'c', { type: 'answer', text: 'towel' }, 1); G.act(q, 'a', { type: 'answer', text: 'towel' }, 2);
  G.act(q, 'b', { type: 'answer', text: '' }, 3); G.tick(q, q.deadline + 1);
  assert.equal(q.control, 1); assert.deepEqual(q.revealed, [0]);
  // Nobody matched twice: no points.
  const z = G.setup(pl, () => 0.5); G.tick(z, z.deadline + 1); assert.equal(z.phase, 'open'); assert.equal(z.openTry, 1);
  G.tick(z, z.deadline + 1); assert.equal(z.phase, 'roundEnd'); assert.equal(z.roundWinner, null);
}
assert.ok(wins[0] > 500 && wins[1] > 500, 'teams win about equally ' + wins);
// 8 Dec: the opener's second try is a new step for the TV (its line and sound play again), and a round's result line
// waits for its beat.
{
  const z = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], Math.random);
  const r0 = z.round; G.act(z, 'a', { type: 'answer', text: 'zzzqx' }, 1); G.act(z, 'b', { type: 'answer', text: 'qqqzx' }, 2);
  assert.equal(z.phase, 'open'); assert.equal(z.round, r0 + 1, 'the retry is a new step');
  G.tick(z, z.deadline + 1); assert.equal(z.phase, 'roundEnd'); assert.ok(G.cue(z).sayAt > 0, 'the result line waits for its beat');
}
console.log('fails', fails, 'sun/moon/tie', wins);

// The waiting team's call (C119): only the team not guessing, only hidden answers, the team's most-picked answer,
// right if still hidden at the end (more for a more popular answer, double in the last round).
{
  const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p }));
  const s = G.setup(ps); const t = Date.now();
  const q = QUESTIONS[s.qs[s.r]];
  const sun = ps.filter(p => s.teamOf[p.pid] === 0).map(p => p.pid), moon = ps.filter(p => s.teamOf[p.pid] === 1).map(p => p.pid);
  G.act(s, sun[0], { type: 'answer', text: q.a[0][0] }, t); for (const p of [...sun.slice(1), ...moon]) G.act(s, p, { type: 'answer', text: 'zzzz' }, t);
  assert.equal(s.phase, 'play'); assert.equal(s.control, 0);
  G.act(s, sun[0], { type: 'bet', idx: 3 }, t); assert.equal(s.bets[sun[0]], undefined);      // the guessing team can't call
  G.act(s, moon[0], { type: 'bet', idx: 0 }, t); assert.equal(s.bets[moon[0]], undefined);    // already on the board
  const last = q.a.length - 1;
  G.act(s, moon[0], { type: 'bet', idx: last }, t); G.act(s, moon[1], { type: 'bet', idx: last }, t);
  assert.ok(G.phoneView(s, moon[0]).canBet && !G.phoneView(s, sun[0]).canBet);
  const before = [...s.teamScore];
  G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); assert.equal(s.phase, 'play'); G.hostAct(s, 'next', t); assert.equal(s.phase, 'scramble');
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'roundEnd');
  assert.ok(s.betCall.right); assert.equal(s.teamScore[1] - before[1], G.BET_PTS);
}
// Riskier calls pay more (Tom, 25 Dec), half after the first miss, none once the second has landed, and the calling team's
// own Scramble can't spoil its call.
{
  const start = () => {
    const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), s = G.setup(ps), t = Date.now(), q = QUESTIONS[s.qs[0]];
    const side = k => ps.filter(p => s.teamOf[p.pid] === k).map(p => p.pid), sun = side(0), moon = side(1);
    G.act(s, sun[0], { type: 'answer', text: q.a[0][0] }, t); for (const p of [sun[1], ...moon]) G.act(s, p, { type: 'answer', text: 'zzzz' }, t);
    return { s, t, q, sun, moon, last: q.a.length - 1 };
  };
  let { s, t, q, moon, last } = start();
  let pays = G.phoneView(s, moon[0]).hidden.map(h => h.pts);
  assert.equal(pays[0], G.BET_TOP); assert.equal(pays.at(-1), G.BET_PTS);
  assert.ok(pays.every((p, i) => !i || p < pays[i - 1]), 'each rarer answer pays less ' + pays);
  G.act(s, moon[0], { type: 'bet', idx: 1 }, t);
  assert.equal(G.phoneView(s, moon[0]).myBetPts, G.BET_TOP);
  G.hostAct(s, 'next', t);
  assert.equal(G.phoneView(s, moon[1]).hidden[0].pts, G.BET_TOP / 2);
  G.act(s, moon[1], { type: 'bet', idx: 1 }, t + 5);
  G.hostAct(s, 'next', t); assert.ok(s.toScramble);
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'scramble');
  G.act(s, moon[0], { type: 'answer', text: q.a[1][0] }, t); assert.equal(s.foundBy[1], 1);
  G.hostAct(s, 'next', t);
  assert.ok(s.betCall.right, 'our own scramble find does not spoil the call'); assert.equal(s.betCall.pts, G.BET_TOP, 'pays what the first caller saw');
  ({ s, t, moon, last } = start());
  G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); assert.ok(s.toScramble && !G.phoneView(s, moon[0]).canBet);
  G.act(s, moon[0], { type: 'bet', idx: last }, t); assert.equal(s.bets[moon[0]], undefined, 'no call once it is certain');
  ({ s, t, q, moon, last } = start());
  const turn = i => G.act(s, s.players.find(p => G.phoneView(s, p.pid).canAnswer).pid, { type: 'answer', text: q.a[i][0] }, t);
  G.act(s, moon[0], { type: 'bet', idx: 1 }, t); G.act(s, moon[1], { type: 'bet', idx: 1 }, t);
  for (let i = 1; i < last; i++) turn(i);
  assert.ok(!G.phoneView(s, moon[0]).canBet, 'one answer left: nothing to call');
  G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); G.hostAct(s, 'next', t);
  assert.equal(s.phase, 'roundEnd'); assert.equal(s.betCall.right, false, 'they found it'); assert.equal(s.betCall.pts, 0);
}
// 25 Dec (Tom's flag 232): players pick their sides and team names.
{
  const four = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), s = G.setup(four, Math.random, null, { teams: { a: 1, b: 1, c: 0, d: 1 }, teamNames: ['Owls', null] });
  assert.deepEqual(s.teamOf, { a: 1, b: 1, c: 0, d: 1 }); assert.deepEqual(G.tvView(s).teams.map(t => t.name), ['Owls', 'Team Moon']);
  const r = G.setup(four, Math.random, null, { teams: { a: 1, b: 1, c: 1, d: 1 } }); assert.equal(Object.values(r.teamOf).filter(t => t === 0).length, 2, 'nobody on a side: dealt instead');
}
process.exit(fails ? 1 : 0);
