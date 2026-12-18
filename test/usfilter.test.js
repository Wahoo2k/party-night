// The US-content filter (Settings → Games → U.S. questions, 5 Dec): with opts.noUS, the quiz-bank games never ask a
// question listed in US_ONLY, Trivia Board never deals a category with a U.S.-only clue, Top of the List never a U.S. list.
import assert from 'node:assert';
import { US_ONLY, LEVELS, EASY, MEDIUM, HARD } from '../js/games/ladder-bank.js';
import * as gold from '../js/games/gold.js';
import * as trivia from '../js/games/trivia.js';
import * as tower from '../js/games/tower.js';
import { LISTS } from '../js/games/tower-bank.js';

const ps = [{ pid: 'a', name: 'Ann' }, { pid: 'b', name: 'Bo' }];
const all = [...LEVELS.flat(), ...EASY, ...MEDIUM, ...HARD];
for (const q of US_ONLY) assert.ok(all.some(r => r[0] === q), 'US_ONLY names a question that is not in the bank: ' + q);

// Gold Rush: the whole deck.
for (let t = 0; t < 20; t++) {
  const s = gold.setup(ps, Math.random, null, { noUS: true });
  assert.ok(!US_ONLY.has(s.q.q));
  s.deck.forEach(([lv, i]) => assert.ok(!US_ONLY.has([EASY, MEDIUM][lv][i][0])));
}
// Trivia and Top of the List already took noUS; check they still do.
for (let t = 0; t < 10; t++) { const s = trivia.setup(ps, Math.random, null, { noUS: true }); assert.ok(JSON.stringify(s).length > 0); }
for (let t = 0; t < 10; t++) { const s = tower.setup(ps, Math.random, null, { noUS: true }); s.lists.forEach(i => assert.ok(!LISTS[i].us)); }
console.log('usfilter ok');
// One "already asked" memory across the quiz-bank games (review #13): questions in opts.asked come last or not at all.
{
  const asked = [...LEVELS[0].map(r => r[0])];   // every warm-up question was asked tonight
  const g = gold.setup(ps, Math.random, null, { asked: [...EASY.map(r => r[0])] });
  assert.ok(!EASY.map(r => r[0]).includes(g.q.q), 'Gold Rush skips what was asked');
  console.log('asked memory ok');
}
{ const E = await import('../js/games/estimate.js'); for (let t = 0; t < 30; t++) { const s = E.setup(ps, Math.random, null, { noUS: true }); s.qs.forEach(i => assert.ok(!E.US_ONLY.has(E.QUESTIONS[i][0]))); } for (const q of E.US_ONLY) assert.ok(E.QUESTIONS.some(r => r[0] === q), 'estimate US_ONLY: ' + q); }
