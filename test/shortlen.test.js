// Game length Short really shortens the long games (Tom, 6 Dec, after the play-through found it did nothing in 22 games).
import assert from 'node:assert';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
const G = async id => import(`../js/games/${id}.js`);
const S = { short: true }, F = {};
{ const g = await G('hearts'); assert.equal(g.setup(P(4), Math.random, null, S).maxHands, 2); assert.equal(g.setup(P(4), Math.random, null, F).maxHands, g.MAX_HANDS); }
{ const g = await G('spin'); assert.equal(g.setup(P(4), Math.random, null, S).puzzles.length, 2); assert.equal(g.setup(P(4), Math.random, null, F).puzzles.length, 3); }
{ const g = await G('trivia'); assert.equal(g.tvView(g.setup(P(4), Math.random, null, S)).cats.length, 3); assert.equal(g.tvView(g.setup(P(4), Math.random, null, F)).cats.length, 4); }
{ const g = await G('estimate'); assert.equal(g.setup(P(4), Math.random, null, S).qs.length, 5); assert.equal(g.setup(P(4), Math.random, null, F).qs.length, g.PER_GAME); }
{ const g = await G('blackjack'); assert.equal(g.tvView(g.setup(P(3), Math.random, null, S)).hands, 4); assert.equal(g.tvView(g.setup(P(3), Math.random, null, F)).hands, g.HANDS); }
{ const g = await G('haunted'); assert.equal(g.setup(P(3), Math.random, null, S).qs.length, 5); }
{ const g = await G('quick'); assert.equal(g.setup(P(4), Math.random, null, S).rounds.length, 6); assert.equal(g.setup(P(4), Math.random, null, F).rounds.length, 9); }
{ const g = await G('bingo'); const s = g.setup(P(3), Math.random, null, { ...S, mode: 'numbers' }); assert.equal(g.tvView(s).rounds, 2); assert.equal(g.tvView(g.setup(P(3), Math.random, null, { mode: 'numbers' })).rounds, 3);
  s.round = 2; assert.ok(g.callGap(s) < g.SPEEDS.normal && g.callGap(s) >= 2500); }
{ const g = await G('rps'); assert.equal(g.setup(P(4), Math.random, null, F).max, 5); assert.equal(g.setup(P(4), Math.random, null, { long: true }).max, 8); }
{ const g = await G('clock'); assert.equal(g.setup(P(4), Math.random, null, F).rounds.length, 4); assert.equal(g.setup(P(4), Math.random, null, { long: true }).rounds.length, 6); }
{ const g = await G('bowl'); assert.equal(g.MAX_NAMES, 30); }
{ const g = await G('tower'); for (let i = 0; i < 200; i++) { const s = g.setup(P(2), Math.random, null, F); assert.equal(s.lists.length, 5); } }
console.log('short lengths ok');
