// Hue Knew?: out of time in the middle of mixing scores the color on the sliders (Tom's flag, 6 Dec), with no speed
// bonus; a draft never counts as locked in, and a player who never touched the sliders still scores nothing.
import assert from 'node:assert/strict';
import * as G from '../js/games/shade.js';
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
const s = G.setup(ps, Math.random); let t = 1e6, guard = 0;
while (s.phase !== 'match' && guard++ < 10) G.hostAct(s, 'next', t);
assert.equal(s.phase, 'match');
const tgt = s.colors[s.target];
G.act(s, 'a', { type: 'draft', h: tgt.h, s: tgt.s, l: tgt.l }, t + 1000);
assert.equal(s.phase, 'match'); assert.ok(!s.picks.a, 'a draft is not a lock-in');
assert.equal(G.tvView(s, t + 1000).players.find(p => p.name === 'A').done, false);
G.act(s, 'b', { type: 'pick', h: 0, s: 0, l: 50 }, t + 2000);
G.tick(s, s.deadline + 1);
assert.equal(s.phase, 'reveal');
assert.ok(s.result.match.a >= 95, 'the drafted color was scored: ' + s.result.match.a);
assert.equal(s.result.match.c, 0, 'never touched: nothing');
console.log('ok shade-draft');
