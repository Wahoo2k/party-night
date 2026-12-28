// What people really type is judged fairly (24 Dec): everyday wordings, small slips and last names count; a different
// real answer never passes as a slip.
import assert from 'node:assert';
import * as C from '../js/games/crowd.js';
import { QUESTIONS } from '../js/games/crowd-bank.js';
import * as T from '../js/games/trivia.js';
import { solves } from '../js/games/spin.js';
import { nameMatch } from '../js/games/bowl.js';
import { PUZZLES, judge } from '../js/games/rebus.js';

// Crowd Pleaser: the longest fitting answer wins, small words don't matter.
const ice = [['Chocolate', 40], ['Vanilla', 30], ['Mint chip', 10, 'mint chocolate chip']];
assert.equal(C.match('mint chocolate chip', ice), 2);
assert.equal(C.match('it is chocolate', ice), 0);

// Crowd Pleaser: an answer already up is another try, not a miss.
{
  const s = C.setup([0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i })), Math.random), now = Date.now();
  Object.assign(s, { phase: 'play', control: 0, revealed: [0], strikes: 0, guessLog: [], silent: {}, bets: {} });
  const q = s.sweep ? QUESTIONS[s.sweepQ] : QUESTIONS[s.qs[s.r]] || C.question?.(s);
  const v = () => s.players.map(p => C.phoneView(s, p.pid)).find(x => x.canAnswer), me = s.players.find(p => C.phoneView(s, p.pid).canAnswer).pid;
  C.act(s, me, { type: 'answer', text: q.a[0][0] }, now);
  assert.equal(s.strikes, 0); assert.equal(s.phase, 'play');
  assert.ok(C.phoneView(s, me).canAnswer, 'the same player tries again'); assert.ok(v().dupe);
  C.act(s, me, { type: 'answer', text: 'zzzzqq' }, now);
  assert.equal(s.strikes, 1); assert.ok(!s.dupe);
}

// Trivia Board: kind words are optional, a neighbour is not a typo.
assert.ok(T.isRight('the nile river', ['Nile'])); assert.ok(T.isRight('australa', ['Australia']));
assert.ok(!T.isRight('Austria', ['Australia'])); assert.ok(!T.isRight('North Dakota', ['South Dakota'])); assert.ok(!T.isRight('Manet', ['Monet']));
assert.ok(T.isRight('1440', ['1,440'])); assert.ok(T.isRight('1,440', ['1440'])); assert.ok(!T.isRight('1,240', ['1,440']));   // a comma in a number is not a slip

// Flicker Phrase: one slip in a long phrase, never a different letter.
assert.ok(solves('once upon a tme', 'ONCE UPON A TIME')); assert.ok(!solves('once upon a dime', 'ONCE UPON A TIME'));

// Name Jar: a last name is enough for a silent guess.
assert.ok(nameMatch('einstein', 'Albert Einstein')); assert.ok(!nameMatch('newton', 'Albert Einstein'));

// Brain Teasers: every answer counts as itself, no answer passes for another, a near miss is "close".
for (const p of PUZZLES) assert.equal(judge(p, p.a), 'right', p.a);
const long = PUZZLES.find(p => /^[A-Za-z ]{9,}$/.test(p.a)); assert.equal(judge(long, long.a.slice(0, 4) + long.a.slice(5)), 'right');
assert.equal(judge(long, 'zebra crossing qq'), 'no');
console.log('typed ok');
