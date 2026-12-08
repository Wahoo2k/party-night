// Typed guesses and "Call it" in the clue games (js/games/watch.js).
import assert from 'node:assert';
import { typedMatch, settleCall, callLine } from '../js/games/watch.js';
import * as B from '../js/games/bowl.js';
import * as T from '../js/games/dontsay.js';

assert.ok(typedMatch('santa claus', 'Santa Claus'));
assert.ok(typedMatch('Santa Clause', 'Santa Claus'));
assert.ok(typedMatch('eiffel tower', 'The Eiffel Tower'));
assert.ok(!typedMatch('cat', 'car'));          // short words must be exact
assert.ok(!typedMatch('santa', 'Santa Claus'));
assert.equal(callLine([]), 2.5); assert.equal(callLine([4, 5]), 5.5);
assert.deepEqual(settleCall({ a: true, b: true, c: false }, ['a', 'b', 'c'], 4, 2.5).right, true);
assert.equal(settleCall({ a: true, b: false }, ['a', 'b'], 4, 2.5).call, null);   // a split team makes no call

// Salad Bowl: a teammate's typed guess counts; the other team's call pays a point.
{
  const ps = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
  const s = B.setup(ps, () => 0.2, null, { teams: { p0: 0, p1: 0, p2: 1, p3: 1 } });
  ps.forEach(p => B.act(s, p.pid, { type: 'names', names: ['Santa Claus', 'A Pirate', 'The Moon'] }));
  const play = (s.turn + s.first) % 2, mates = ps.filter(p => s.teamOf[p.pid] === play).map(p => p.pid), others = ps.filter(p => s.teamOf[p.pid] !== play).map(p => p.pid);
  others.forEach(pid => B.act(s, pid, { type: 'call', over: false }));
  const giver = mates.find(pid => B.phoneView(s, pid).isGiver), guesser = mates.find(pid => pid !== giver);
  const t = Date.now(); B.act(s, giver, { type: 'start' }, t);
  const word = s.names[s.card];
  B.act(s, guesser, { type: 'guess', text: word.toLowerCase() }, t);
  assert.equal(s.teamScore[play], 1);
  B.act(s, others[0], { type: 'guess', text: s.names[s.card] }, t);   // the other team can't type for them
  assert.equal(s.teamScore[play], 1);
  B.hostAct(s, 'next', t);   // end the turn: 1 got, they called Under 2½: right
  assert.equal(s.teamScore[1 - play], 1);
}
// Slip of the Tongue: typed guess marks it got.
{
  const ps = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
  const s = T.setup(ps, () => 0.2, null, { teams: { p0: 0, p1: 0, p2: 1, p3: 1 } });
  const play = s.turn % 2, mates = ps.filter(p => s.teamOf[p.pid] === play).map(p => p.pid);
  const giver = mates.find(pid => T.phoneView(s, pid).isGiver), guesser = mates.find(pid => pid !== giver);
  T.act(s, giver, { type: 'start' });
  const before = s.teamScore[play];
  T.act(s, guesser, { type: 'guess', text: T.phoneView(s, giver).card[0] });
  assert.equal(s.teamScore[play], before + 1);
}
console.log('watch ok');
