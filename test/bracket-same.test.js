// Bracket Battle: the same answer from two people is one entry that pays both, and sixteen answers are drawn half at a time (23 Dec).
import assert from 'node:assert';
import * as g from '../js/games/bracket.js';
const people = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'N' + i })), rnd = () => 0.4;
const start = (n, answers) => { const s = g.setup(people(n), rnd); answers.forEach((t, i) => g.act(s, 'p' + i, { type: 'answer', text: t }, 0, rnd)); return s; };
{
  const s = start(6, ['The Moon!', 'Soup', 'moon', 'Taxes', 'Bees', 'Glue']);
  assert.equal(s.phase, 'predict'); assert.equal(s.entrants.filter(e => /moon/i.test(s.answers[e])).length, 1, 'one moon');
  const moon = s.entrants.find(e => /moon/i.test(s.answers[e]));
  for (const p of ['p0', 'p2']) { assert.ok(!g.phoneView(s, p).options.some(o => o.id === moon), 'not offered to its writers'); assert.ok(g.phoneView(s, p).shared); }
  g.hostAct(s, 'next', 0, rnd);
  while (![s.queue[s.m].a, s.queue[s.m].b].includes(moon)) { g.hostAct(s, 'next', 0, rnd); g.hostAct(s, 'next', 0, rnd); }
  for (const p of ['p0', 'p2']) assert.ok(!g.phoneView(s, p).canVote, 'its writers do not vote');
  const before = { ...s.scores }, voter = ['p1', 'p3', 'p4', 'p5'].find(p => g.phoneView(s, p).canVote);
  g.act(s, voter, { type: 'vote', pick: moon }, 0, rnd); g.hostAct(s, 'next', 0, rnd);
  assert.ok(s.scores.p0 - before.p0 >= 100); assert.equal(s.scores.p0 - before.p0, s.scores.p2 - before.p2, 'both are paid the same');
  assert.match(g.tvView(s).match.find(x => /moon/i.test(x.text)).name, /N0 & N2|N2 & N0/);
}
{
  // Everybody wrote one of the two: everybody votes.
  const s = start(5, ['a', 'a', 'a', 'a', 'a']); assert.equal(s.entrants.length, 4); assert.equal(g.phoneView(s, 'p0').options.length, 3);
  const t = g.setup(people(3), rnd); for (const p of ['p0', 'p1', 'p2']) for (const x of ['Red', 'Blue']) g.act(t, p, { type: 'answer', text: x }, 0, rnd);
  g.hostAct(t, 'next', 0, rnd); t.queue[0].a = 'p0'; t.queue[0].b = 'p0#2'; assert.ok(g.phoneView(t, 'p1').canVote);
}
{
  const s = start(16, Array.from({ length: 16 }, (_, i) => 'Answer number ' + 'abcdefghijklmnop'[i])), shown = () => g.tvView(s).tree;
  assert.equal(shown().size, 16, 'the prediction screen shows them all'); g.hostAct(s, 'next', 0, rnd);
  let halves = new Set();
  while (s.phase !== 'champ') {
    const v = g.tvView(s); assert.equal(v.tree.size, 8); halves.add(v.tree.half || 0);
    const names = v.tree.cols.flat().map(o => o.t); v.match.forEach(m => assert.ok(names.includes(m.text), 'the match is in the half on screen'));
    g.hostAct(s, 'next', 0, rnd);
  }
  assert.deepEqual([...halves], [1, 2, 0]); assert.ok(g.tvView(s).tree.cols[3][0].champ);
}
console.log('bracket-same ok');
