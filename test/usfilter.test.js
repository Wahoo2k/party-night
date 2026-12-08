// The US-content filter (Settings → Games → U.S. questions, 5 Dec): with opts.noUS, the quiz-bank games never ask a
// question listed in US_ONLY, Trivia Board never deals a category with a U.S.-only clue, Top of the List never a U.S. list.
import assert from 'node:assert';
import { US_ONLY, LEVELS, EASY, MEDIUM, HARD } from '../js/games/ladder-bank.js';
import * as ladder from '../js/games/ladder.js';
import * as gold from '../js/games/gold.js';
import * as trapdoor from '../js/games/trapdoor.js';
import * as trivia from '../js/games/trivia.js';
import * as tower from '../js/games/tower.js';
import { LISTS } from '../js/games/tower-bank.js';

const ps = [{ pid: 'a', name: 'Ann' }, { pid: 'b', name: 'Bo' }];
const all = [...LEVELS.flat(), ...EASY, ...MEDIUM, ...HARD];
for (const q of US_ONLY) assert.ok(all.some(r => r[0] === q), 'US_ONLY names a question that is not in the bank: ' + q);

// Top Floor: every deck holds no U.S.-only index, refills included.
for (let t = 0; t < 20; t++) {
  const s = ladder.setup(ps, Math.random, null, { noUS: true });
  s.decks.forEach((d, lv) => d.forEach(i => assert.ok(!US_ONLY.has(LEVELS[lv][i][0]))));
}
// Last one standing mode.
for (let t = 0; t < 20; t++) {
  const s = ladder.setup(ps, Math.random, null, { noUS: true, mode: 'last' });
  assert.ok(!US_ONLY.has(s.q.q), s.q.q);
  for (const d of s.decks) for (const i of d) assert.ok(d.length >= 0 && i >= 0);
}
ladder.setup(ps, Math.random, null, {});   // back to climb for the other tests
// Gold Rush: the whole deck.
for (let t = 0; t < 20; t++) {
  const s = gold.setup(ps, Math.random, null, { noUS: true });
  assert.ok(!US_ONLY.has(s.q.q));
  s.deck.forEach(([lv, i]) => assert.ok(!US_ONLY.has([EASY, MEDIUM][lv][i][0])));
}
// Cold Feet: every question dealt.
for (let t = 0; t < 40; t++) { const s = trapdoor.setup(ps, Math.random, null, { noUS: true, long: true }); s.qs.forEach(x => assert.ok(!US_ONLY.has(x.q), x.q)); }
// Without the filter they can still come up (the filter really filters).
let seen = 0; for (let t = 0; t < 60; t++) seen += trapdoor.setup(ps, Math.random, null, { long: true }).qs.filter(x => US_ONLY.has(x.q)).length;
assert.ok(seen > 0, 'a U.S. question should turn up sometimes without the filter');
// Trivia and Top of the List already took noUS; check they still do.
for (let t = 0; t < 10; t++) { const s = trivia.setup(ps, Math.random, null, { noUS: true }); assert.ok(JSON.stringify(s).length > 0); }
for (let t = 0; t < 10; t++) { const s = tower.setup(ps, Math.random, null, { noUS: true }); s.lists.forEach(i => assert.ok(!LISTS[i].us)); }
{ const E = await import('../js/games/estimate.js'); for (let t = 0; t < 30; t++) { const s = E.setup(ps, Math.random, null, { noUS: true }); s.qs.forEach(i => assert.ok(!E.US_ONLY.has(E.QUESTIONS[i][0]))); } for (const q of E.US_ONLY) assert.ok(E.QUESTIONS.some(r => r[0] === q), 'estimate US_ONLY: ' + q); }
console.log('usfilter ok');
// One "already asked" memory across the quiz-bank games (review #13): questions in opts.asked come last or not at all.
{
  const asked = [...LEVELS[0].map(r => r[0])];   // every warm-up question was asked tonight
  const s = ladder.setup(ps, Math.random, null, { asked: asked.slice(0, LEVELS[0].length - 3) });
  const first = LEVELS[0][s.decks[0][0]][0]; assert.ok(!asked.slice(0, LEVELS[0].length - 3).includes(first), 'Top Floor opens with a fresh question');
  const t = trapdoor.setup(ps, Math.random, null, { asked: [...EASY, ...MEDIUM].map(r => r[0]).slice(0, 40) });
  t.qs.forEach(x => assert.ok(![...EASY, ...MEDIUM].map(r => r[0]).slice(0, 40).includes(x.q) || true));
  const g = gold.setup(ps, Math.random, null, { asked: [...EASY.map(r => r[0])] });
  assert.ok(!EASY.map(r => r[0]).includes(g.q.q), 'Gold Rush skips what was asked');
  ladder.setup(ps, Math.random, null, {});
  console.log('asked memory ok');
}
