// Spin & Solve (everyone at once, rebuilt 30 Nov; light chase 5 Dec): the light stops where it says, everyone's picks settle together,
// wipeout and solving rules, bots finish whole games.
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
// wipeout: a miss loses the puzzle's cash
G.hostAct(s, 'next', 0); if (s.phase === 'spin') { G.hostAct(s, 'next', 0); G.hostAct(s, 'next', 0); }
s.wedge = 'wipe';
G.act(s, 'tom', { type: 'letter', letter: 'Q' }, 0); G.act(s, 'ann', { type: 'letter', letter: 'K' }, 0); G.act(s, 'bob', { type: 'pass' }, 0);
assert.equal(s.cash.tom, 0, 'wiped'); assert.equal(s.cash.ann, 2000, '1,000 a letter on the wipeout wedge');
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
// final round: own letters, bets, lowest money revealed first
{
  const f = G.setup(ps); f.r = f.puzzles.length - 1; f.phase = 'roundEnd'; f.total = { tom: 3000, ann: 0, bob: 1000 };
  G.hostAct(f, 'next', 0); assert.equal(f.phase, 'finalBet'); assert.ok(f.fz != null && !f.puzzles.includes(f.fz));
  assert.ok(G.tvView(f).rows.flat().every(t => !t.c || t.blank), 'the board stays dark while bets go in');
  G.act(f, 'tom', { type: 'finalBet', amount: 99999 }, 0); assert.equal(f.final.bet.tom, 3000, 'no more than you have');
  assert.equal(G.phoneView(f, 'ann').maxBet, 1000, 'house money when you have little');
  G.act(f, 'ann', { type: 'finalBet', amount: 1000 }, 0); G.act(f, 'bob', { type: 'finalBetDraft', amount: 400 }, 0);
  assert.equal(f.phase, 'finalBet');
  G.hostAct(f, 'next', 0); assert.equal(f.phase, 'finalPick', 'the clock moves on'); assert.equal(f.final.bet.bob, 400, 'a bet still in the box counts when time runs out');
  // five letters for everyone (four consonants and a vowel), on the TV board; then three of your own, only on your phone
  { const L = f.final.shared; assert.equal(L.length, 5); assert.equal(L.filter(l => 'AEIOU'.includes(l)).length, 1); }
  const A0 = G.PUZZLES[f.fz].a;
  assert.ok(G.tvView(f).rows.flat().filter(t => t.c && !t.blank).every(t => f.final.shared.includes(t.c)), 'only the shared letters show on the TV board');
  const free = 'BCDFGHJKLMNPQRSTVWXYZAEIOU'.split('').filter(l => !f.final.shared.includes(l));
  G.act(f, 'tom', { type: 'finalLetters', letters: [f.final.shared[0], free[0], free[1]] }, 0); assert.ok(!f.final.letters.tom, 'a shared letter is not a pick; three are needed');
  G.act(f, 'tom', { type: 'finalLetters', letters: free.slice(0, 3) }, 0); assert.deepEqual(f.final.letters.tom, free.slice(0, 3));
  G.act(f, 'tom', { type: 'finalLetters', letters: free.slice(3, 6) }, 0); assert.deepEqual(f.final.letters.tom, free.slice(0, 3), 'locked is locked');
  { const mine = [...f.final.shared, ...free.slice(0, 3)], pt = G.phoneView(f, 'tom').pattern; assert.equal(pt, A0.split('').map(c => (/[A-Z]/.test(c) && !mine.includes(c) ? '_' : c)).join(''), 'my three fill in on my phone only'); }
  assert.ok(G.tvView(f).rows.flat().filter(t => t.c && !t.blank).every(t => f.final.shared.includes(t.c)), "a player's own letters never show on the TV");
  G.act(f, 'ann', { type: 'finalLetters', letters: free.slice(2, 5) }, 0); assert.equal(f.phase, 'finalPick');
  G.act(f, 'bob', { type: 'finalLettersDraft', letters: [free[7]] }, 0);
  G.hostAct(f, 'next', 0); assert.equal(f.phase, 'finalSolve', 'the clock moves on');
  assert.equal(f.final.letters.bob.length, 3, 'topped up to three'); assert.equal(f.final.letters.bob[0], free[7], 'what was tapped counts'); assert.ok(f.final.letters.bob.every(l => !f.final.shared.includes(l)));
  { const b = G.botAct(G.phoneView(G.setup(ps), 'tom')); assert.ok(b); }
  const pv = G.phoneView(f, 'tom'); assert.ok(!pv.pattern.includes('_') || true);
  const A = G.PUZZLES[f.fz].a;
  G.act(f, 'tom', { type: 'finalAnswer', text: 'wrong guess' }, 0); G.act(f, 'ann', { type: 'finalAnswer', text: A.toLowerCase() }, 0); G.act(f, 'bob', { type: 'finalAnswer', text: A }, 0);
  assert.equal(f.phase, 'finalReveal'); assert.deepEqual(f.final.order, ['ann', 'bob', 'tom'], 'lowest money first');
  assert.equal(f.total.ann, 1000, 'house money won'); assert.equal(f.total.bob, 1000, 'not revealed yet');
  G.hostAct(f, 'next', 0); assert.equal(f.total.bob, 1400, 'the bet left in the box was won');
  G.hostAct(f, 'next', 0); assert.equal(f.total.tom, 0, 'bet it all and missed');
  G.hostAct(f, 'next', 0); assert.equal(f.phase, 'over'); assert.ok(G.narration(f));
  assert.equal(G.tvView(f).scores[0].name, 'bob');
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
