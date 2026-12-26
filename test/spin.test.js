// Spin & Solve (everyone at once, rebuilt 30 Nov; light chase 5 Dec): the light stops where it says, everyone's picks settle together,
// daredevil tile and solving rules, bots finish whole games.
import * as G from '../js/games/spin.js';
import assert from 'node:assert';
for (const p of G.PUZZLES) { assert.ok(/^[A-Z' &]+$/.test(p.a), p.a); assert.ok(p.a.split(' ').every(w => w.length <= 13), p.a); }
// the light chase (5 Dec) stops on the tile it pays, starting from where it stopped before
const s0 = G.setup([{ pid: 'bot-a', name: 'A' }, { pid: 'bot-b', name: 'B' }]);
for (let k = 0; k < 500; k++) {
  s0.phase = 'spin'; const from = s0.stop ?? 0;
  G.hostAct(s0, 'next', 0);
  assert.equal(G.WEDGES[s0.stop], s0.wedge); assert.equal(s0.lightFrom, from);
  const st = G.chaseSteps(s0.lightFrom, s0.stop, s0.laps);
  assert.equal(st.at(-1).i, s0.stop); assert.ok(st.length >= 2 * G.WEDGES.length); assert.ok(st.every((x, j) => !j || x.t >= st[j - 1].t));
}
// everyone's picks land together
const ps = ['tom', 'ann', 'bob'].map(p => ({ pid: p, name: p }));
const s = G.setup(ps); s.puzzles[0] = G.PUZZLES.findIndex(p => p.a === 'PIECE OF CAKE');
assert.equal(s.phase, 'spin'); assert.equal(G.phoneView(s, 'tom')._a, undefined);
const spinnerPid = ps.find(p => G.phoneView(s, p.pid).mySpin).pid;
G.act(s, ps.find(p => p.pid !== spinnerPid).pid, { type: 'spin' }, 0); assert.equal(s.phase, 'spin', 'only the spinner spins');
G.act(s, spinnerPid, { type: 'spin' }, 0); assert.equal(s.phase, 'spinning');
G.hostAct(s, 'next', 0); assert.equal(s.phase, 'call');
s.wedge = 500;
G.act(s, 'tom', { type: 'letter', letter: 'E' }, 0); assert.equal(s.picks.tom, undefined, 'a vowel is not a consonant');
G.act(s, 'tom', { type: 'letter', letter: 'C' }, 0); G.act(s, 'ann', { type: 'letter', letter: 'C' }, 0); G.act(s, 'tom', { type: 'letter', letter: 'P' }, 0);
assert.equal(s.picks.tom.letter, 'C', 'one pick a turn');
G.act(s, 'bob', { type: 'vowel', letter: 'E' }, 0);   // vowels are free and pay half (5 Dec)
assert.equal(s.phase, 'reveal');
assert.deepEqual([s.cash.tom, s.cash.ann, s.cash.bob], [1000, 1000, 750], 'two Cs at 500 each; three Es at half pay');
s.guessed = s.guessed.filter(l => l !== 'E');
assert.ok(s.guessed.includes('C'));
// daredevil tile: a miss loses the puzzle's cash
G.hostAct(s, 'next', 0); if (s.phase === 'spin') { G.hostAct(s, 'next', 0); G.hostAct(s, 'next', 0); }
s.wedge = 'wipe';
G.act(s, 'tom', { type: 'letter', letter: 'Q' }, 0); G.act(s, 'ann', { type: 'letter', letter: 'K' }, 0); G.act(s, 'bob', { type: 'pass' }, 0);
assert.equal(s.cash.tom, 0, 'wiped'); assert.equal(s.cash.ann, 2000, '1,000 a letter on the daredevil tile wedge');
// solving: right gets the bonus, wrong pays; everyone banks at the end of the puzzle
G.hostAct(s, 'next', 0); if (s.phase === 'spin') { G.hostAct(s, 'next', 0); G.hostAct(s, 'next', 0); }
// Solve it: everything stops for the solver, everyone sees the typing, the clock is limited.
G.act(s, 'bob', { type: 'pass' }, 0);
const dl = s.deadline;
G.act(s, 'ann', { type: 'solveStart' }, 1000); assert.equal(s.phase, 'solving'); assert.equal(s.solver, 'ann');
G.act(s, 'tom', { type: 'solveStart' }, 1000); assert.equal(s.solver, 'ann', 'one solver at a time');
G.act(s, 'tom', { type: 'letter', letter: 'K' }, 1000); assert.equal(s.picks.tom, undefined, 'everything else stops');
G.act(s, 'ann', { type: 'solveType', text: 'pie of' }, 1200);
assert.equal(G.phoneView(s, 'tom').text, 'PIE OF', 'others see the typing'); assert.equal(G.phoneView(s, 'ann').text, undefined, "solver's view stays still");
assert.equal(G.tvView(s).solveText, 'PIE OF');
G.act(s, 'ann', { type: 'solveSubmit', text: 'pie of cake' }, 2000);
assert.equal(s.phase, 'call', 'wrong: back to the turn'); assert.equal(s.cash.ann, 1500, 'wrong costs 500'); assert.ok(s.deadline >= 2000 + 7000 || s.deadline >= dl, 'clock picks up');
assert.equal(s.missed.pid, 'ann'); assert.ok(G.narration(s).startsWith('Not quite'));
G.act(s, 'ann', { type: 'solveStart' }, 2100); assert.equal(s.phase, 'call', 'one solve a turn each');
// out of time: whatever was typed is the answer
G.act(s, 'tom', { type: 'solveStart' }, 3000); G.act(s, 'tom', { type: 'solveType', text: 'piece of ca' }, 3500);
G.tick(s, 3000 + G.solveTime(G.PUZZLES[s.puzzles[s.r]].a)); assert.equal(s.phase, 'call'); assert.equal(s.cash.tom, 0, 'never below zero'); assert.ok(s.missed.out); assert.ok(G.narration(s).startsWith("Time's up"));
G.act(s, 'bob', { type: 'solveStart' }, 20000); G.act(s, 'bob', { type: 'solveType', text: 'piece of cake' }, 21000);
G.tick(s, 20000 + G.solveTime(G.PUZZLES[s.puzzles[s.r]].a));
assert.equal(s.phase, 'roundEnd', 'typed right when time ran out still counts'); assert.equal(s.cash.bob, 2750); assert.equal(s.total.ann, 1500, 'everyone banks');
assert.deepEqual(s.solvedBy, ['bob']);
// solve can start during the spin too, and goes back to it
const s2 = G.setup(ps); const sp2 = s2.order[0];
const other = ps.find(p => p.pid !== sp2).pid;
G.act(s2, other, { type: 'solveStart' }, 0); assert.equal(s2.phase, 'solving');
G.act(s2, other, { type: 'solveSubmit', text: 'zzz' }, 100); assert.equal(s2.phase, 'spin');
G.act(s2, sp2, { type: 'solveStart' }, 200); G.hostAct(s2, 'next', 300); assert.equal(s2.phase, 'spin', 'host skip = time up');
assert.equal(G.phoneView(s2, other).noSolve, true);
// Final Glow (6 Dec): bets, then the board lights itself one letter at a time; an early right answer pays more
{
  const f = G.setup(ps); f.r = f.puzzles.length - 1; f.phase = 'roundEnd'; f.total = { tom: 3000, ann: 0, bob: 1000 };
  G.hostAct(f, 'next', 0); assert.equal(f.phase, 'finalBet'); assert.ok(f.fz != null && !f.puzzles.includes(f.fz));
  assert.ok(G.tvView(f).rows.flat().every(t => !/[A-Z]/.test(t.c)), 'the board stays dark while bets go in');   // punctuation in a puzzle always shows
  G.act(f, 'tom', { type: 'finalBet', amount: 99999 }, 0); assert.equal(f.final.bet.tom, 3000, 'no more than you have');
  assert.equal(G.phoneView(f, 'ann').maxBet, 1000, 'house money when you have little');
  G.act(f, 'ann', { type: 'finalBet', amount: 1000 }, 0); G.act(f, 'bob', { type: 'finalBetDraft', amount: 400 }, 0);
  assert.equal(f.phase, 'finalBet');
  G.hostAct(f, 'next', 0); assert.equal(f.phase, 'finalSolve', 'the clock moves on, straight to the lights: nobody picks a letter'); assert.equal(f.final.bet.bob, 400, 'a bet still in the box counts when time runs out');
  const A = G.PUZZLES[f.fz].a, distinct = [...new Set(A.replace(/[^A-Z]/g, ''))], n = f.final.seq.length;
  assert.equal(n, Math.max(1, distinct.length - G.darkLeft(distinct.length)), 'a third of the letters (at least two) stay dark'); assert.ok(f.final.seq.every(l => distinct.includes(l)) && new Set(f.final.seq).size === n);
  assert.deepEqual(f.guessed, f.final.seq.slice(0, 1), 'one letter is lit to start'); assert.equal(G.tvView(f).final.pays, 3, 'the first third pays triple');
  assert.ok(!('shared' in G.phoneView(f, 'tom')) && !('myLetters' in G.phoneView(f, 'tom')), 'no letters are given or picked');
  // a letter lights every TIMES.finalLight; not before
  const round0 = f.round;
  G.tick(f, G.TIMES.finalLight - 1); assert.equal(f.final.lit, 1);
  G.tick(f, G.TIMES.finalLight); assert.equal(f.final.lit, 2); assert.deepEqual(f.guessed, f.final.seq.slice(0, 2)); assert.equal(f.round, round0, 'a light is not a new step: the host does not speak again');
  assert.equal(G.cueEvent(f).sound, 'board-ding'); assert.ok(G.phoneView(f, 'tom').pattern.includes(f.final.seq[1]), 'the lit letter shows on the phone too');
  // tom answers now, wrong; what a bet pays is fixed when the answer is locked
  const early = G.payAt(f.final.lit, n);
  G.act(f, 'tom', { type: 'finalAnswer', text: 'wrong guess' }, G.TIMES.finalLight); assert.equal(f.final.mult.tom, early);
  G.act(f, 'tom', { type: 'finalAnswer', text: A }, G.TIMES.finalLight); assert.equal(f.final.ans.tom, 'WRONG GUESS', 'one try');
  assert.equal(G.phoneView(f, 'tom').myMult, early); assert.equal(G.tvView(f).final.locked.find(p => p.name === 'tom').mult, early, 'the TV shows when someone locked in, not what they typed');
  // ann answers right while it still pays the most; bob waits for the last light
  G.act(f, 'ann', { type: 'finalAnswer', text: A.toLowerCase() }, G.TIMES.finalLight); const annMult = f.final.mult.ann; assert.equal(annMult, early);
  let t = G.TIMES.finalLight; while (f.final.lit < n) { t += G.TIMES.finalLight; G.tick(f, t); }
  assert.equal(G.tvView(f).final.pays, 1, 'the last third pays even money'); assert.equal(f.guessed.length, n); assert.ok(G.tvView(f).rows.flat().some(x => x.hidden), 'the board is never fully lit');
  t += G.TIMES.finalLight; G.tick(f, t); assert.equal(f.final.lit, n, 'no more lights after the last'); assert.equal(f.phase, 'finalSolve');
  G.act(f, 'bob', { type: 'finalAnswer', text: A }, t);
  assert.equal(f.phase, 'finalReveal'); assert.deepEqual(f.final.order, ['ann', 'bob', 'tom'], 'lowest money first');
  assert.equal(f.total.ann, 1000 * annMult, 'house money won, times the early pay'); assert.equal(f.total.bob, 1000, 'not revealed yet');
  G.hostAct(f, 'next', 0); assert.equal(f.total.bob, 1400, 'the bet left in the box was won, at even money');
  G.hostAct(f, 'next', 0); assert.equal(f.total.tom, 0, 'bet it all and missed: an early wrong answer loses the bet once, not three times');
  G.hostAct(f, 'next', 0); assert.equal(f.phase, 'over'); assert.ok(G.narration(f));
  assert.equal(G.tvView(f).scores[0].name, annMult > 1 ? 'ann' : 'bob');
  // pay steps: thirds of the lights
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map(l => G.payAt(l, 9)), [3, 3, 3, 2, 2, 2, 1, 1, 1]); assert.deepEqual([1, 2, 3, 4].map(l => G.payAt(l, 4)), [3, 3, 2, 1]);
  // nobody answers: the clock ends it and every bet is lost
  const g = G.setup(ps); g.r = g.puzzles.length - 1; g.phase = 'roundEnd'; g.total = { tom: 500, ann: 500, bob: 500 };
  G.hostAct(g, 'next', 0); for (const p of ps) G.act(g, p.pid, { type: 'finalBet', amount: 200 }, 0);
  assert.equal(g.phase, 'finalSolve'); G.tick(g, g.deadline); assert.equal(g.phase, 'finalReveal', 'time runs out'); assert.ok(Object.values(g.final.done).every(d => !d.right && d.delta === -200));
}
// The suggested bet (Tom, 26 Dec): right even though a bet pays up to x3. Equal speed, 2nd all in and right: the leader stays ahead.
for (let k = 0; k < 4000; k++) {
  const R = n => Math.floor(Math.random() * n), me = R(9000), top = R(9000), max = Math.max(me, G.HOUSE_MONEY), all = Math.max(top, G.HOUSE_MONEY), t = G.betTip(me, top, max);
  if (!t) continue;
  assert.ok(t.bet >= 0 && t.bet <= max);
  if (t.kind === 'pass') { assert.ok(me < top && me + t.bet * t.pays > top); if (t.pays > 1) assert.ok(me + max * (t.pays - 1) <= top, 'the lowest pay that can do it'); }
  else for (const m of [1, 2, 3]) assert.ok(me + t.bet * m > top + all * m, `${me} v ${top}`);
  if (t.kind === 'safe') assert.ok(t.bet === 0 && me > top + 3 * all);
}
// bots and the clock finish whole games
let fails = 0, prev = null;
for (let g = 0; g < 800; g++) {
  const n = 2 + (g % 7);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const t0 = G.setup(players, Math.random, prev);
  let t = 0, guard = 0;
  while (t0.phase !== 'over' && guard++ < 4000) {
    for (const p of players) { const a = G.botAct(G.phoneView(t0, p.pid, t)); if (a) G.act(t0, p.pid, a, t); }
    t += 1500; G.tick(t0, t);
  }
  if (t0.phase !== 'over') { fails++; console.log('stuck', t0.phase); break; }
  assert.ok(Object.values(t0.total).every(x => x >= 0)); assert.ok(G.narration(t0));
  prev = t0;
}
assert.equal(fails, 0);
console.log('ok spin');
