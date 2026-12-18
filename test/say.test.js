// Shared game moments (js/games/say.js): dealt without repeats, only wordings with a recording, the same answer for
// the same event however often it is asked.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LINES, deal, line, nth, toName, resetLines } from '../js/games/say.js';
import { rec, clipId, sentences } from '../js/recorded.js';
import { quip, QUIPS } from '../js/quips.js';

// Every shared line is one sentence, with no product name, and no pool holds the same line twice.
for (const [m, pool] of Object.entries(LINES)) {
  assert.ok(pool.length >= 6, `${m} has at least six wordings`);
  assert.equal(new Set(pool).size, pool.length, `${m} has no line twice`);
  for (const t of pool) { assert.equal(sentences(t, []).length, 1, `"${t}" is one sentence`); assert.ok(!/couch commotion/i.test(t)); }
}
// A pool is dealt whole before anything comes back, and a new deck does not open with the line that closed the last.
resetLines();
for (const m of Object.keys(LINES)) {
  const n = LINES[m].length, a = Array.from({ length: n }, () => line(m));
  assert.equal(new Set(a).size, n, `${m}: a full deck has no repeat`);
  let prev = a[n - 1];
  for (let i = 0; i < 4 * n; i++) { const t = line(m); assert.notEqual(t, prev, `${m}: never the same line twice running`); prev = t; }
}
// With the manifest loaded only recorded wordings are dealt; with none recorded the pool is used as it is.
const have = rec.have, loaded = rec.loaded;
rec.have = new Set([clipId('host', 'Go!'), clipId('host', 'Off you go!')]); rec.loaded = true; resetLines();
for (let i = 0; i < 20; i++) assert.ok(['Go!', 'Off you go!'].includes(line('go')));
assert.ok(['Go!', 'Off you go!'].includes(nth(LINES.go, 7)));
assert.equal(deal('x', ['Nothing here is recorded.']), 'Nothing here is recorded.');
// The banter picker follows the same rule, in the right voice.
rec.have = new Set(sentences(QUIPS.kids.start[0], []).map(s => clipId('host', s)));
for (let i = 0; i < 10; i++) assert.equal(quip('start', { kids: true }), QUIPS.kids.start[0]);
rec.have = have; rec.loaded = loaded; resetLines();
// The same event gives the same line; the next event a different one.
assert.equal(nth(LINES.right, 3), nth(LINES.right, 3)); assert.notEqual(nth(LINES.right, 3), nth(LINES.right, 4));
assert.equal(toName('Ana', 'Your turn.'), 'Ana, your turn.'); assert.deepEqual(sentences('Ana, your turn.', ['Ana']), ['Your turn.']);
// The real manifest: every moment has at least three wordings that can be heard today.
const man = new Set(JSON.parse(fs.readFileSync(new URL('../audio/manifest.json', import.meta.url))).have);
for (const [m, pool] of Object.entries(LINES)) assert.ok(pool.filter(t => man.has(clipId('host', t))).length >= 3, `${m} has three recorded wordings`);
// Rules in full on the first round only (Estimate & Bet's long betting line was said seven times a game).
{ const estimate = await import('../js/games/estimate.js'); const ps = ['a', 'b', 'c'].map(x => ({ pid: x, name: x.toUpperCase() })), s = estimate.setup(ps, Math.random, null, {});
  s.phase = 'bet'; s.q = 0; assert.ok(estimate.narration(s).startsWith('Now bet on the guess'));
  s.q = 1; assert.ok(LINES.bet.includes(estimate.narration(s))); }
console.log('say: ok');
