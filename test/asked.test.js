// One "already asked" memory for the games that share questions (25 Dec). Trivia Board's newer categories reuse questions
// from the shared quiz bank and from Closest Wins, so a family that played Trivia Board and then Nugget Hunt, Haunted Quiz
// or Closest Wins could meet the same question twice in a night. The TV remembers every question any of the four asks
// (js/tv.js noteAsked, which reads each game's askedNow) and hands the list back as opts.asked; each game puts those last.
import assert from 'node:assert/strict';
import { askedLast } from '../js/games/cards.js';
import * as trivia from '../js/games/trivia.js';
import * as estimate from '../js/games/estimate.js';
import * as gold from '../js/games/gold.js';
import * as haunted from '../js/games/haunted.js';
import { CATEGORIES, FINALS } from '../js/games/trivia-bank.js';
import { QUESTIONS as EST } from '../js/games/estimate.js';
import { LEVELS, EASY, MEDIUM } from '../js/games/ladder-bank.js';

const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
const six = P(6);

// 1. askedLast: an entry whose text was asked goes last, and an entry may carry a whole list of texts (a trivia category).
assert.deepEqual(askedLast([1, 2, 3], i => 'q' + i, ['q2']), [1, 3, 2]);
assert.deepEqual(askedLast([1, 2, 3], i => 'q' + i, []), [1, 2, 3]);
assert.deepEqual(askedLast([1, 2, 3], i => 'q' + i, null), [1, 2, 3]);
assert.deepEqual(askedLast([1, 2, 3], i => ['a' + i, 'b' + i], ['b1']), [2, 3, 1]);

// 2. The four games overlap for real, so the memory has something to do.
const norm = t => String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const trivQ = new Set([...CATEGORIES.flatMap(c => c.clues.map(x => x.q)), ...FINALS.map(f => f.q)].map(norm));
const ladderQ = LEVELS.flat().map(r => r[0]);
assert.ok(ladderQ.filter(q => trivQ.has(norm(q))).length > 50, 'the shared quiz bank and Trivia Board share questions');
assert.ok(EST.filter(q => trivQ.has(norm(q[0]))).length > 20, 'Closest Wins and Trivia Board share questions');

// 3. Each game says what it is asking right now.
{
  const s = trivia.setup(six, Math.random, null, {});
  assert.equal(trivia.askedNow(s), null, 'nothing is asked while a card is being picked');
  trivia.act(s, s.picker, { type: 'pick', c: 0, r: 0 }, Date.now());
  const q = trivia.askedNow(s);
  assert.equal(q, CATEGORIES[s.cats[0]].clues[0].q);
  // The Last Card is asked too.
  s.cur = null; s.phase = 'finalAnswer';
  assert.equal(trivia.askedNow(s), FINALS[s.finalIdx].q);
}
{
  const s = estimate.setup(six, Math.random, null, {});
  assert.equal(estimate.askedNow(s), EST[s.qs[0]][0]);
}
{
  const s = gold.setup(six, Math.random, null, {});
  assert.equal(gold.askedNow(s), s.q.q);
  assert.ok(gold.askedNow({}) === null);
}
{
  const s = haunted.setup(six, Math.random, null, {});
  assert.ok(typeof haunted.askedNow(s) === 'string' && haunted.askedNow(s).length > 5);
  assert.ok(haunted.askedNow({}) === null);
}

// 4. A question asked a moment ago is not asked again by the next game.
// Closest Wins: it is not among the questions dealt.
{
  const askedIdx = [...Array(12).keys()];
  const asked = askedIdx.map(i => EST[i][0]);
  for (let g = 0; g < 40; g++) {
    const s = estimate.setup(six, Math.random, null, { asked });
    assert.ok(!s.qs.some(i => asked.includes(EST[i][0])), 'Closest Wins dealt a question another game just asked');
  }
}
// Trivia Board: no category it deals holds one of them, while enough fresh categories are left.
{
  for (let g = 0; g < 40; g++) {
    const level = ['standard', 'easy', 'hard', 'mixed'][g % 4];
    const first = trivia.setup(six, Math.random, null, { level });
    const asked = first.cats.flatMap(c => CATEGORIES[c].clues.map(x => x.q));
    const s = trivia.setup(six, Math.random, null, { level, asked });
    assert.ok(!s.cats.some(c => CATEGORIES[c].clues.some(x => asked.includes(x.q))), `${level}: a category's question was just asked`);
    assert.ok(!asked.includes(FINALS[s.finalIdx].q), `${level}: the Last Card was just asked`);
  }
}
// Nugget Hunt and Haunted Quiz: unchanged, and still put asked questions last.
{
  const bank = ([lv, i]) => [EASY, MEDIUM][lv][i][0];
  const s0 = gold.setup(six, Math.random, null, {});
  const asked = s0.deck.slice(0, 10).map(bank);
  const s = gold.setup(six, Math.random, null, { asked });
  assert.ok(!s.deck.slice(0, s.max).some(d => asked.includes(bank(d))), 'Nugget Hunt dealt a question another game just asked');
}
{
  const s0 = haunted.setup(six, Math.random, null, {});
  const asked = [haunted.askedNow(s0)];
  let hit = 0;
  for (let g = 0; g < 20; g++) { const s = haunted.setup(six, Math.random, null, { asked }); if (haunted.askedNow(s) === asked[0]) hit++; }
  assert.equal(hit, 0, 'Haunted Quiz asked a question another game just asked');
}
console.log('asked ok');
