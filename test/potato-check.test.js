// A to Boom, "Does it fit?" (6 Dec): a word on the category's list goes straight through; any other word is put to
// the room. More "doesn't fit" than "fits" strikes it (a fine, the same player keeps the bomb on the same letter);
// a tie or silence lets it stand.
import assert from 'node:assert/strict';
import * as G from '../js/games/potato.js';
await G.loadWords();
const { LISTS } = await import('../js/games/potato-words.js');

// every category but the open ones has a list, and every list covers a fair spread of letters
const open = ['Names for a pet', 'Names for a boat', 'Made-up superhero names', 'Action words', 'Words with double letters', 'Movies & TV shows', 'Famous people', 'Brands', 'Songs & bands'];
for (const c of G.CATEGORIES) if (!open.includes(c)) assert.ok(LISTS[c] && LISTS[c].split(',').length >= 8, 'no list for ' + c);
for (const c of Object.keys(LISTS)) assert.ok(G.CATEGORIES.includes(c), 'a list for a category that does not exist: ' + c);

// knowing a word
assert.equal(G.knows('Animals', 'zebra'), true);
assert.equal(G.knows('Animals', 'Zebras'), true, 'plural');
assert.equal(G.knows('Animals', 'a giraffe'), true, 'article');
assert.equal(G.knows('Animals', 'girafe'), true, 'one slip');
assert.equal(G.knows('Food & drink', 'icecream'), true, 'spacing');
assert.equal(G.knows('Animals', 'banana'), false);
assert.equal(G.knows('Animals', 'asdfgh'), false);
assert.equal(G.knows('Animals', 'cab'), false, 'short words must match exactly (cat)');
assert.equal(G.knows('Names for a pet', 'Zzzz'), null, 'anything goes');
assert.equal(G.knows('Words with double letters', 'balloon'), true);
assert.equal(G.knows('Words with double letters', 'bird'), false);

const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() }));
const start = () => { const s = G.setup(ps, Math.random); s.cats[0] = G.CATEGORIES.indexOf('Animals'); G.hostAct(s, 'next', 1000); return s; };
const hold = s => s.alive[s.turn % s.alive.length];

{ // a known word passes at once
  const s = start(), h = hold(s);
  G.act(s, h, { type: 'answer', text: 'Ant' }, 2000);
  assert.equal(s.phase, 'live'); assert.equal(s.li, 1); assert.ok(s.scores[h] > 0);
}
{ // an unknown word: the room strikes it
  const s = start(), h = hold(s), others = ps.map(p => p.pid).filter(p => p !== h), left = s.deadline - 3000;
  G.act(s, h, { type: 'answer', text: 'Apple' }, 3000);
  assert.equal(s.phase, 'check'); assert.equal(s.li, 0); assert.equal(s.scores[h], 0);
  assert.equal(G.tvView(s, 3000).check.text, 'Apple'); assert.equal(G.phoneView(s, h, 3000).check.mine, true);
  G.act(s, h, { type: 'fit', ok: true }, 3100); assert.equal(s.check.yes.length, 0, 'no voting for your own word');
  G.act(s, others[0], { type: 'fit', ok: false }, 3200); G.act(s, others[0], { type: 'fit', ok: true }, 3300);
  assert.equal(s.check.no.length, 1); assert.equal(s.check.yes.length, 0, 'one vote each');
  G.act(s, others[1], { type: 'fit', ok: false }, 3400); G.act(s, others[2], { type: 'fit', ok: true }, 3500);
  assert.equal(s.phase, 'live', 'everyone voted: settled at once'); assert.equal(s.li, 0, 'same letter'); assert.equal(hold(s), h, 'same player');
  assert.equal(s.scores[h], -G.fine(0)); assert.equal(s.words[0].struck, true);
  assert.ok(s.deadline - 3500 >= 5000 && s.deadline - 3500 <= Math.max(5000, left), 'the fuse carries on from where it stopped');
  G.act(s, h, { type: 'answer', text: 'Apple' }, 3600); assert.equal(s.phase, 'live'); assert.ok(s.reject[h], 'the struck word cannot be tried again');
}
{ // a tie stands; silence stands
  const s = start(), h = hold(s), others = ps.map(p => p.pid).filter(p => p !== h);
  G.act(s, h, { type: 'answer', text: 'Axolotlish' }, 2000); assert.equal(s.phase, 'check');
  G.act(s, others[0], { type: 'fit', ok: false }, 2100); G.act(s, others[1], { type: 'fit', ok: true }, 2200);
  G.tick(s, s.deadline + 1);
  assert.equal(s.phase, 'live'); assert.equal(s.li, 1); assert.ok(s.scores[h] > 0); assert.equal(s.words[0].voted, true);
  const h2 = hold(s);
  G.act(s, h2, { type: 'answer', text: 'Blorp' }, s.since + 500); assert.equal(s.phase, 'check');
  G.tick(s, s.deadline + 1); assert.equal(s.li, 2, 'nobody voted: it stands');
}
{ // anything-goes categories never ask, and keep the call-out button
  const s = start(); s.cats[0] = G.CATEGORIES.indexOf('Names for a pet'); const h = hold(s);
  G.act(s, h, { type: 'answer', text: 'Admiral Fluff' }, 2000);
  assert.equal(s.phase, 'live'); assert.equal(s.words[0].free, true);
}
// whole games with bots still finish, checks and all
for (let g = 0; g < 30; g++) {
  const bots = ['bot-1', 'bot-2', 'bot-3'].map(p => ({ pid: p, name: p })), s = G.setup(bots, Math.random); let t = Date.now(), n = 0;
  while (s.phase !== 'over' && n++ < 20000) { t += 400; for (const p of bots) { const a = G.botAct(G.phoneView(s, p.pid, t), Math.random); if (a) G.act(s, p.pid, a, t); } G.tick(s, t); }
  assert.equal(s.phase, 'over');
}
console.log('ok potato-check');
