// Medal Rush rules: the TV scores each event from the phone's summary (not a number the phone claims), ties share a
// medal, gold/silver/bronze points with a double last event, reports only count for the event being played, plain
// progress takes the fast lane and a finished attempt does not, and the event pieces agree with each other.
import assert from 'node:assert';
import * as G from '../js/games/medals.js';
import { EVENTS, scoreOf, showScore, place, botNext, ring, makeSim, lastAt, FLY } from '../js/games/medals-events.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
// Bots play whole games at every room size.
for (let g = 0; g < 60; g++) {
  const ps = P(G.meta.min + (g % (G.meta.max - G.meta.min + 1))), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), k = 0;
  assert.equal(s.rounds, g % 2 === 0 ? 3 : 5);
  while (s.phase !== 'over' && k++ < 3000) {
    for (const p of ps) { const v = G.phoneView(s, p.pid); JSON.stringify(v); const a = G.botAct(v); if (a) { const { _now, ...act } = a; G.act(s, p.pid, act, t); } }
    JSON.stringify(G.tvView(s)); assert.equal(typeof G.narration(s), 'string'); G.cue(s);
    t += 1000; G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.ok(Object.values(s.scores).every(x => Number.isFinite(x) && x >= 0));
  assert.ok(Object.values(s.scores).some(x => x > 0), 'bots score something');
  assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
// Scoring from summaries.
assert.equal(scoreOf('hoops', { h: 'ooxoxo' }), 4);
assert.equal(scoreOf('darts', { p: [[0, 0], [0.3, 0], [2, 2], [0, 0], [0, 0], [0, 0], [0, 0]] }), 10 + 6 + 0 + 30, 'six darts at most');
assert.equal(scoreOf('jump', { b: 7.31 }), 731); assert.equal(scoreOf('jump', { b: 40 }), 950, 'no 40 m jumps');
assert.equal(scoreOf('stack', { b: [[0, 0.6], [0.01, 0.55], [0, 0.5]] }), 3);
assert.ok(scoreOf('hurdles', { f: 13000 }) > scoreOf('hurdles', { f: 15000 }) && scoreOf('hurdles', { f: 30000 }) > scoreOf('hurdles', { x: 99 }), 'any finish beats any distance');
assert.equal(showScore('hurdles', scoreOf('hurdles', { f: 13250 })), '13.25 s'); assert.equal(showScore('jump', 731), '7.31 m');
assert.equal(ring(0, 0), 10); assert.equal(ring(0.9, 0), 0);
// Tower blocks: overhang cut, near-centre snaps, a miss gives nothing.
assert.deepEqual(place([0, 0.6], 0.02), [0, 0.6, 1]); { const p = place([0, 0.6], 0.2); assert.ok(Math.abs(p[1] - 0.4) < 1e-9 && Math.abs(p[0] - 0.1) < 1e-9); } assert.equal(place([0, 0.6], 0.7), null);
for (const ev of EVENTS) { let d; for (let i = 0; i < 30; i++) d = botNext(ev, d); assert.ok(scoreOf(ev, d) >= 0); }
// One hand-built event: two tie for gold, the next is bronze.
const ps = ['a', 'b', 'c', 'd', 'e'].map(p => ({ pid: p, name: p })), s = G.setup(ps); let t = 1e6;
G.hostAct(s, 'next', t); assert.equal(s.phase, 'play'); assert.equal(s.plan[0], 'hoops');
assert.equal(G.liveAct(s, 'a', { type: 'ev', e: 0, d: { h: 'ooo' } }, t), true, 'progress takes the fast lane');
G.act(s, 'b', { type: 'ev', e: 0, d: { h: 'oxoo' } }, t); G.act(s, 'c', { type: 'ev', e: 0, d: { h: 'oo' } }, t); G.act(s, 'd', { type: 'ev', e: 0, d: { h: 'xxx' } }, t);
G.act(s, 'e', { type: 'ev', e: 3, d: { h: 'oooooo' } }, t); assert.equal(s.sc.e, undefined, 'a report for another event is ignored');
assert.equal(G.liveAct(s, 'c', { type: 'ev', e: 0, d: { h: 'oo' }, fin: 1 }, t), false, 'a finished attempt goes the full way');
assert.ok(G.tvView(s).floor.every(f => f.d === null), 'no attempts (or scores) on the TV while people play');
G.hostAct(s, 'next', t + 1000); assert.equal(s.phase, 'replay'); assert.ok(G.tvView(s).floor.find(f => f.pid === 'a').d, 'the replay gets everyone\'s trace');
assert.ok(s.rp.ms >= 1000 && s.rp.ms <= 16000 && s.deadline > t + 1000, 'replay length'); assert.equal(G.phoneView(s, 'a').show, '3 baskets');
assert.deepEqual(Object.values(s.scores), [0, 0, 0, 0, 0], 'no points until the podium');
G.hostAct(s, 'next', t + 2000); assert.equal(s.phase, 'result');
assert.deepEqual(s.res.map(x => [x.pid, x.medal, x.got]), [['a', 1, 300], ['b', 1, 300], ['c', 3, 100], ['d', 0, 0], ['e', 0, 0]]);
assert.deepEqual(s.med.a, [1, 0, 0]); assert.equal(G.phoneView(s, 'c').medal, 3);
// The last event pays double.
while (!(s.phase === 'play' && s.r === s.rounds - 1)) G.hostAct(s, 'next', t);
assert.equal(s.plan[s.r], 'hurdles'); const before = s.scores.d;
G.act(s, 'd', { type: 'ev', e: s.r, d: { x: 100, f: 12500 } }, t); G.hostAct(s, 'next', t); assert.equal(s.rp.k, 1, 'hurdles replays at real speed'); G.hostAct(s, 'next', t); assert.equal(s.scores.d - before, 600);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
// A person's phone is never sent its own summary back (only bots carry on from it).
{ const z = G.setup([{ pid: 'p1', name: 'x' }, { pid: 'bot-1', name: 'y' }]); G.hostAct(z, 'next', t); G.act(z, 'p1', { type: 'ev', e: 0, d: { h: 'o' } }, t); G.act(z, 'bot-1', { type: 'ev', e: 0, d: { h: 'o' } }, t); assert.equal(G.phoneView(z, 'p1').bd, undefined); assert.ok(G.phoneView(z, 'bot-1').bd); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion/.test(l), l);
// Free throws on the phone: a straight swipe of fair length goes in; a slanted one, a tiny flick or a huge fling don't.
{ const shot = (dx, dy, at = 1) => { const S = makeSim('hoops', 1); S.el = at; S.onDown(0.5, 0.9); S.onUp(0.5 + dx, 0.9 - dy); S.el = at + FLY + 0.01; S.step(0.016); return S.d.h; };
  assert.equal(shot(0, 0.45), 'o'); assert.equal(shot(0.03, 0.45), 'o', 'a little off still goes in'); assert.equal(shot(0.3, 0.45), 'R'); assert.equal(shot(-0.3, 0.45), 'L');
  assert.equal(shot(0, 0.12), 's'); assert.equal(shot(0, 0.85), 'l');
  const S = makeSim('hoops', 1); S.el = 1; S.onDown(0.5, 0.9); S.onUp(0.5, 0.45); S.el = 1.3; S.step(); assert.equal(S.d.h, '', 'not counted while the ball is in the air'); S.el = 1 + FLY; S.step(); assert.deepEqual([S.d.h, S.d.ht], ['o', [10]], 'counted when it lands, with its time'); }
// Bots leave traces the replay can play, and every trace ends inside its event.
for (const ev of EVENTS) { let d; for (let i = 0; i < 25; i++) d = botNext(ev, d); assert.ok(lastAt(ev, d) >= 0); }
{ let d; for (let i = 0; i < 25; i++) d = botNext('hoops', d); assert.equal(d.h.length, d.ht.length); }
{ let d; for (let i = 0; i < 25; i++) d = botNext('jump', d); assert.equal(d.ja.length, d.l.length); }
console.log('ok medals');
