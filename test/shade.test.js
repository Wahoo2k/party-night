// Hue Knew?: mix the color of a named part of a drawing; closest scores most.
import * as G from '../js/games/shade.js';
import { ART, KNOWN, drawing, knownDrawing } from '../js/games/shade-art.js';
import assert from 'node:assert';
// color math
assert.deepEqual(G.rgb({ h: 0, s: 100, l: 50 }), [255, 0, 0]); assert.deepEqual(G.rgb({ h: 120, s: 100, l: 50 }), [0, 255, 0]); assert.deepEqual(G.rgb({ h: 0, s: 0, l: 100 }), [255, 255, 255]);
assert.equal(G.matchOf({ h: 200, s: 70, l: 50 }, { h: 200, s: 70, l: 50 }), 100);
assert.ok(G.matchOf({ h: 200, s: 70, l: 50 }, { h: 206, s: 72, l: 52 }) >= G.CLOSE, 'a near miss is a close match');
assert.equal(G.matchOf({ h: 0, s: 100, l: 50 }, { h: 180, s: 100, l: 50 }), 0);
assert.ok(G.matchOf({ h: 359, s: 80, l: 50 }, { h: 1, s: 80, l: 50 }) > 95, 'hue wraps');
// every drawing has three named parts, draws, and can hide each part
for (let i = 0; i < ART.length; i++) { assert.equal(ART[i].parts.length, 3); const svg = drawing(i, ['#f00', '#0f0', '#00f'], 1); assert.ok(svg.includes('url(#shq)') && svg.includes('#f00') && svg.includes('#00f') && !svg.includes('undefined'), ART[i].id); }
assert.ok(ART.length >= 16);
for (let i = 0; i < KNOWN.length; i++) { const k = KNOWN[i]; assert.ok(k.q && k.color && !knownDrawing(i, '#123456').includes('undefined') && knownDrawing(i, '#123456').includes('#123456'), k.id); }
assert.ok(KNOWN.length >= 14);
// a round: by eye first, memory second; scores are the match, the best gets a bonus
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p })); const s = G.setup(ps, Math.random, null, { twists: false }); let t = Date.now() + 5000;
assert.equal(s.phase, 'match'); assert.ok(!s.memory); assert.equal(G.tvView(s, t).hide, -1);
const tgt = () => s.colors[s.target];
G.act(s, 'a', { type: 'pick', ...tgt() }, s.deadline - 1); G.act(s, 'a', { type: 'pick', h: 0, s: 0, l: 0 }, t);   // at the buzzer: no speed bonus
G.act(s, 'b', { type: 'pick', h: (tgt().h + 180) % 360, s: 100, l: tgt().l > 50 ? 10 : 90 }, t); G.act(s, 'c', { type: 'pick', h: 'x' }, t);
assert.equal(s.phase, 'match'); G.hostAct(s, 'next', t);
assert.equal(s.phase, 'reveal'); assert.equal(s.scores.a, 100 + G.BEST_BONUS); assert.ok(s.scores.b < 40); assert.equal(s.scores.c, 0);
const rv = G.tvView(s, t); assert.equal(rv.picks[0].name, 'a'); assert.ok(rv.picks[0].best); assert.equal(rv.picks[2].color, null);
G.hostAct(s, 'next', t); assert.equal(s.kind, 'known'); assert.equal(s.phase, 'match');   // round 2: a thing everybody knows, shown blank
{ const kv = G.tvView(s, t); assert.equal(kv.colors[0], null, 'the known color is not sent before the reveal'); assert.ok(knownDrawing(kv.known, null).includes('url(#shq)'));
  G.act(s, 'a', { type: 'pick', ...KNOWN[s.known].color }, t); G.hostAct(s, 'next', t); assert.equal(s.result.match.a, 100); assert.ok(G.tvView(s, t).colors[0]); }
G.hostAct(s, 'next', t); assert.equal(s.phase, 'look'); assert.ok(s.memory); assert.equal(G.tvView(s, t).hide, -1, 'everything visible while looking');
G.tick(s, t + G.TIMES.look + 1); assert.equal(s.phase, 'match'); const mv = G.tvView(s, t); assert.equal(mv.hide, s.target); assert.equal(mv.colors[s.target], null, 'the hidden color is not sent');
assert.equal(G.phoneView(s, 'a', t).hint, undefined, 'only bots are told');
// bots play whole games at every size, with twists on
let fails = 0;
for (let g = 0; g < 300; g++) {
  const n = 2 + (g % 9), players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), st = G.setup(players); let now = Date.now(), k = 0;
  while (st.phase !== 'over' && k++ < 2000) { for (const p of players) { const a = G.botAct(G.phoneView(st, p.pid, now)); if (a) G.act(st, p.pid, a, now); } now += 1500; G.tick(st, now); G.tvView(st, now); G.narration(st); G.cue(st); }
  if (st.phase !== 'over' || Object.values(st.scores).some(x => x < 0 || !Number.isFinite(x))) fails++;
}
assert.equal(fails, 0);
console.log('ok shade');
