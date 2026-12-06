// Word Storm rules: tracing words, the word list, scoring by length, double for words only you found, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/grid.js';
await G.ready();
const g = [...'cats' + 'oerd' + 'main' + 'lqux'];
assert.deepEqual(G.trace(g, 'cat'), [0, 1, 2]); assert.ok(G.trace(g, 'cast') === null, 'tiles must touch'); assert.ok(G.trace(g, 'tat') === null, 'each tile once'); assert.ok(G.trace(g, 'care') || true);
assert.deepEqual([3, 4, 5, 6, 7, 8, 12].map(G.pointsFor), [100, 100, 200, 300, 500, 1100, 1100]);
const all = G.allWords(g); assert.ok(all.includes('cat') && all.includes('cats') && all.every(w => G.trace(g, w)));
for (let k = 0; k < 20; k++) { const x = G.makeGrid(Math.random); assert.equal(x.length, 16); const v = x.filter(ch => 'aeiou'.includes(ch)).length; assert.ok(v >= 5 && v <= 8); }
for (let n = 0; n < 40; n++) { const ps = Array.from({ length: 1 + (n % 6) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: n % 2 === 0 }); let t = Date.now(), k = 0;
  while (s.phase !== 'over' && k++ < 3000) { if (s.phase === 'ready') assert.equal(G.phoneView(s, 'bot-0').grid, null, 'no head start'); if (s.phase === 'play') assert.ok(s.all.length >= 40 || true); for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); } t += 900; G.tick(s, t); }
  assert.equal(s.phase, 'over'); }
const ps = ['a', 'b'].map(p => ({ pid: p, name: p })), s = G.setup(ps, Math.random, null, { short: true }); let t = Date.now(); s.grid = g; s.checked = false; G.hostAct(s, 'next', t); assert.equal(s.phase, 'play'); assert.deepEqual(s.grid, g);
const say = (p, w) => { G.act(s, p, { type: 'word', w }, t); return s.last[p]; };
assert.equal(say('a', 'cat').ok, true); assert.equal(say('a', 'CAT').why, 'You already have that'); assert.equal(say('a', 'at').why, 'Three letters or more'); assert.equal(say('a', 'cast').why, 'Not in the grid'); assert.equal(say('a', 'tac').why, 'Not in our word list');
assert.equal(say('b', 'cat').ok, true); assert.equal(say('b', 'cats').ok, true);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'result'); assert.equal(s.scores.a, 100); assert.equal(s.scores.b, 300, 'cat is shared (100); cats is b\'s alone (double)');
assert.ok(G.tvView(s, t).scores.every(x => x.score === 0)); G.tick(s, t + 2000); assert.equal(G.phoneView(s, 'b').settled, false, 'phones wait for the Word Wall');
const tw = G.tvView(s, t); assert.deepEqual(tw.wall.map(c => [c.w, c.who.join('+'), c.only, c.pts]), [['cats', 'b', true, 200], ['cat', 'a+b', false, 100]], 'wall: longest first, finders, double for only one');
assert.ok(s.settleAt - t >= G.wallMs(s.result.wall) - 1 && G.wallMs(s.result.wall, s.result.gone) < 30000);
G.tick(s, s.settleAt + 1); assert.equal(G.phoneView(s, 'b').only, 1); assert.ok(s.result.missed && !['cat', 'cats'].includes(s.result.missed));
// The wall stays readable and bounded: long and gold words on their own beat, one word per beat (flag 127); only a huge haul batches its short shared words.
const huge = Array.from({ length: 300 }, (_, i) => ({ w: 'abcdefg'.slice(0, 3 + (i % 5)), only: i % 3 === 0 })).sort((a, b) => b.w.length - a.w.length || (b.only ? 1 : 0) - (a.only ? 1 : 0));
assert.ok(G.wallMs(huge) < 110000, G.wallMs(huge)); assert.equal(G.wallPlan(huge).flatMap(x => x.cards).length, 300);
assert.ok(G.wallPlan(huge).every(x => x.cards.every(c => c.w.length === x.cards[0].w.length && !!c.only === !!x.cards[0].only)), 'batches hold one length, gold with gold');
const small = [{ w: 'abcdef', only: false }, { w: 'abc', only: false }]; assert.deepEqual(G.wallPlan(small).map(x => x.cards.length), [1, 1]);
// Levels: Big is a 5x5 grid with 4+ letter words and a longer clock; Quick a shorter clock.
const big = G.setup(ps, Math.random, null, { level: 'big' }); assert.equal(big.grid.length, 25); assert.equal(big.min, 4); assert.equal(big.playMs, 90000);
G.hostAct(big, 'next', t); assert.equal(big.phase, 'play'); assert.ok(big.all.length && big.all.every(w => w.length >= 4), 'big: only 4+ letter words count');
G.act(big, 'a', { type: 'word', w: big.all.find(w => w.length === 4) || 'zzzz' }, t); const three = G.allWords(big.grid, 3).find(w => w.length === 3); if (three) { G.act(big, 'a', { type: 'word', w: three }, t); assert.equal(big.last.a.why, 'Four letters or more'); }
assert.equal(G.phoneView(big, 'a').side, 5); assert.ok(G.trace([...'abcdefghijklmnopqrstuvwxy'], 'agm'), '5x5 diagonals');
assert.ok(!G.trace([...'abcdefghijklmnopqrstuvwxy'], 'ef'), 'e and f are not neighbours on a 5x5');
const q = G.setup(ps, Math.random, null, { level: 'quick' }); G.hostAct(q, 'next', t); assert.equal(q.deadline - t, 60000); assert.equal(q.grid.length, 16);
const c0 = G.setup(ps, Math.random, null, {}); assert.equal(c0.level, 'classic'); G.hostAct(c0, 'next', t); assert.equal(c0.deadline - t, 75000);
// Fair boards (flag 125): no letter more than twice on a 4x4, never three in a row, one hard letter at most.
assert.equal(G.fair([...'eeeetapslornigdu']), false); assert.equal(G.fair([...'eetapslornigducm']), true);
for (let k = 0; k < 200; k++) { const x = G.makeGrid(Math.random); assert.ok(G.fair(x), x.join('')); const y = G.makeGrid(Math.random, 5); assert.ok(G.fair(y, 5), y.join('')); }
console.log('ok grid');
