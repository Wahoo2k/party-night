// Medal Rush rules: the TV scores each event from the phone's summary (not a number the phone claims), ties share a
// medal, gold/silver/bronze points with a double last event, reports only count for the event being played, plain
// progress takes the fast lane and a finished attempt does not, and the event pieces agree with each other.
import assert from 'node:assert';
import * as G from '../js/games/medals.js';
import { scoreOf2, botNext2, makeSim2, divePts, curlPts, EVENTS2 } from '../js/games/medals-more.js';
import { EVENTS, scoreOf, showScore, place, botNext, ring, makeSim, lastAt, FLY, HURDLES as HURDLES_T } from '../js/games/medals-events.js';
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
// Eleven events; a game picks five different ones (three when short), and avoids last game's where it can.
assert.equal(G.EVENTS.length, 11);
{ const a = G.setup(P(3)); assert.equal(new Set(a.plan).size, 5); const b = G.setup(P(3), Math.random, a); assert.ok(b.plan.every(e => !a.plan.includes(e)), 'next game: new events first'); assert.equal(G.setup(P(3), Math.random, null, { short: true }).plan.length, 3); }
// The new events: bots score, traces replay, scores read.
for (const ev of EVENTS2) { let d; for (let i = 0; i < 26; i++) d = botNext2(ev, d); assert.ok(scoreOf2(ev, d) >= 0, ev); assert.ok(G.showScore(ev, scoreOf2(ev, d)).length > 0); JSON.stringify(d).length < 4000 || assert.fail(ev + ' trace too big'); }
assert.equal(scoreOf2('kick', { g: 'gsgwgg' }), 3, 'five kicks at most');
assert.equal(scoreOf2('javelin', { b: 61.25 }), 613);
assert.ok(divePts(180) === 10 && divePts(540) === 13 && divePts(90) < 0.1 + 0 + 0 + 0 || divePts(90) < 0.5, 'head-first is best, flips earn more');
assert.equal(curlPts(0, 1), 10); assert.equal(curlPts(0.5, 1), 0);
assert.ok(scoreOf2('ski', { f: 20000 }) > scoreOf2('ski', { f: 23000 }) && scoreOf2('ski', { f: 50000 }) > scoreOf2('ski', { y: 300 }), 'any finish beats any distance');
assert.equal(G.showScore('ski', scoreOf2('ski', { f: 21500 })), '21.50 s'); assert.equal(G.showScore('lift', scoreOf2('lift', { in: 123 })), '12.3 s');
// Phone sims: a straight firm kick, a wild one; a tuck-free dive is a flop; a run of the lift sim stays sane.
{ const kick = (dx, dy) => { const S = makeSim2('kick', 5); S.el = 1; S.onDown(0.5, 0.9); S.onUp(0.5 + dx, 0.9 - dy); S.el = 1.51; S.step(0.016); return S.d.g; };
  assert.equal(kick(0.6, 0.4), 'w', 'wide'); assert.equal(kick(0, 0.9), 'w', 'over the bar'); assert.ok(['g', 's'].includes(kick(0.15, 0.45)));
  const D = makeSim2('dive', 1); for (let e = 0; e < 2.8; e += 0.05) { D.el = e; D.step(0.05); } assert.ok(D.d.dv.length === 1 && D.d.dv[0][2] < 3, 'no tuck: belly flop');
  const L = makeSim2('lift', 3); for (let e = 0; e < 21; e += 0.05) { L.el = e; L.fx = 0.5 - L.D / 1.6; L.step(0.05); } assert.ok(L.d.in > 150 && !L.d.dr, 'perfect thumb holds it');
  const C = makeSim2('curl', 2); C.el = 0.75; C.t0 = 0; C.press('slide'); for (let e = 0.75; e < 8; e += 0.05) { C.el = e; C.step(0.05); } assert.ok(C.d.cs.length === 1);
  const J = makeSim2('javelin', 2); for (let e = 0; e < 4; e += 0.05) { J.el = e; if (Math.abs((e % 0.5)) < 0.03) J.press('run'); J.step(0.05); } J.press('throw'); for (let e = 4; e < 4.8; e += 0.05) { J.el = e; J.step(0.05); } J.release('throw'); for (let e = 4.8; e < 6.5; e += 0.05) { J.el = e; J.step(0.05); } assert.ok(J.d.jv.length === 1, 'one throw landed'); }
// One hand-built event: two tie for gold, the next is bronze.
const ps = ['a', 'b', 'c', 'd', 'e'].map(p => ({ pid: p, name: p })), s = G.setup(ps, Math.random, null, { events: ['hoops', 'darts', 'jump', 'stack', 'hurdles'] }); let t = 1e6;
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
// Hurdles turbo (Tom, 21 Dec) is earned (22 Dec): take-offs in the green zone are PERFECT and fill the bar; early
// take-offs clear but cost speed; holding TURBO spends what was earned and the bar runs out.
{ const race = (turbo, at) => { const S = makeSim('hurdles', 1); if (turbo) S.press('turbo'); let low = 1, top = 0; for (let e = 0; e < 25 && !S.d.f; e += 0.02) { S.el = e; if (HURDLES_T.some(hx => S.x > hx - at - 0.2 && S.x < hx - at + 0.2) && e - S.air > 0.55) S.press('jump'); S.step(0.02); top = Math.max(top, S.bar); if (top > 0) low = Math.min(low, S.bar); } return [S.d.f, S.d.hit.length, low, S.d.pf.length, top]; };
  assert.equal(makeSim('hurdles', 1).bar, 0, 'turbo starts empty');
  const [early, h0, , pf0] = race(false, 3.0), [slow, h1, , pf1, top1] = race(false, 1.2), [fast, h2, low, pf2] = race(true, 1.2);
  assert.ok(!h0 && !h1 && !h2, `all clear ${h0} ${h1} ${h2}`);
  assert.ok(pf0 === 0 && pf1 === HURDLES_T.length && top1 > 0.9, `perfect take-offs fill turbo ${pf0} ${pf1} ${top1}`);
  assert.ok(slow < early - 300, `early take-offs cost time ${early} ${slow}`);
  assert.ok(fast < slow - 600 && low < 0.05, `turbo is faster ${slow} ${fast} ${low}`); }
console.log('ok hurdles turbo');
// Long jump run-up in rhythm (22 Dec): taps on the beat beat mashing and off-beat taps.
{ const run = how => { const S = makeSim('jump', 1); let k = 0; for (let e = 0; e < 4; e += 0.01) { S.el = e; const f = S.ph % 1; if (how === 'beat' ? f > 0.97 || f < 0.02 : how === 'mash' ? ++k % 10 === 0 : ++k % 33 === 0) { if (e - S.tap > 0.2 || how !== 'beat') S.press('run'); } S.step(0.01); } return S.v; };
  const beat = run('beat'), mash = run('mash'), off = run('off');
  assert.ok(beat > 8 && beat > mash + 3 && beat > off + 3, `rhythm wins ${beat} ${mash} ${off}`); }
console.log('ok long jump rhythm');
// Slalom gold line (22 Dec): through the middle of every gate is faster than through the edge.
{ const { makeSim2, gates, GOLD } = await import('../js/games/medals-more.js');
  const ride = off => { const S = makeSim2('ski', 3), G = gates(3); for (let e = 0; e < 40 && !S.d.f; e += 0.02) { S.el = e; const g = G[S.gi] || [0, 0]; S.tx = g[1] + off; S.step(0.02); } return [S.d.f, S.d.bz.length, S.d.mg]; };
  const [mid, bz, mg] = ride(0), [edge, bz2, mg2] = ride(0.12);
  assert.ok(bz > 3 && bz2 === 0 && !mg2 && mid < edge - 500, `gold line boosts ${mid} ${bz} ${mg} ${edge} ${bz2} ${mg2}`); }
console.log('ok slalom gold');
// Curling on the TV (22 Dec): stones knock each other; points come from where they end up, the same on every run.
{ const { curlRun } = await import('../js/games/medals-more.js');
  const ps = [{ pid: 'a' }, { pid: 'b' }], d = { a: { cs: [[0, 9, 0, 1]] }, b: { cs: [[0, 9, 0, 1]] } };
  const r1 = curlRun(ps, d), r2 = curlRun(ps, d);
  assert.deepEqual(r1.tot, r2.tot, 'same run every time');
  assert.ok(r1.throws.length === 2 && r1.throws[1].hits.length > 0, 'the second stone hits the first');
  assert.ok(r1.tot.a + r1.tot.b < 20, 'both cannot sit on the button ' + JSON.stringify(r1.tot)); }
console.log('ok curling knocks');
// Broadcast replays (21 Dec): the winner's crossing in slow motion, then the card, then the rest; the state plans the time.
{ const { finish, warp, length, SLOW, WIN, CARD } = await import('../js/games/medals-cam.js');
  const z = finish('hurdles', [{ pid: 'a' }, { pid: 'b' }], { a: { f: 12000 }, b: { f: 12500 } }, { a: scoreOf('hurdles', { f: 12000 }), b: scoreOf('hurdles', { f: 12500 }) });
  assert.ok(z.who === 'a' && z.fx === 12 && z.by === 'by 0.50 s', JSON.stringify(z));
  const rp = { k: 1, ...z }, ms = length(rp, 14);
  assert.ok(Math.abs(ms - (11.2 + 1.3 / SLOW + CARD + 1.5 - CARD * SLOW) * 1000) < 2, 'length ' + ms);
  assert.equal(warp(rp, 5).mode, 'run'); assert.equal(warp(rp, 12).mode, 'slow'); assert.equal(warp(rp, 11.2 + 1.3 / SLOW + 1).mode, 'card');
  assert.ok(Math.abs(warp(rp, ms / 1000).tt - 14) < 0.01, 'ends at the end');
  const sk = finish('ski', [{ pid: 'a' }, { pid: 'b' }], { a: { f: 23000, mg: 1 }, b: { f: 24000 } }, { a: scoreOf2('ski', { f: 23000 }), b: scoreOf2('ski', { f: 24000 }) });
  assert.ok(sk.fx === 20 && sk.by === 'by 1.00 s', 'ski crossing leaves out the missed-flag seconds ' + JSON.stringify(sk));
  assert.equal(finish('hurdles', [{ pid: 'a' }], { a: { x: 50 } }, { a: 500 }), null, 'nobody finished: no slow motion'); }
console.log('ok broadcast replays');
// The live 3D shoot-out (23 Dec): the clock shows every kick, the frame-rate rule steps down and then gives up, and the
// ball and keeper agree with the result.
{ const { govern, clock3, fresh, SIZES } = await import('../js/games/medals-3d-rules.js'), { ballAt } = await import('../js/games/medals-3d.js'), { CARD } = await import('../js/games/medals-cam.js');
  let g = fresh(false); assert.equal(SIZES[g.i], 1280); g = govern(g, 60); assert.equal(g.i, 0); g = govern(g, 40); g = govern(g, 40); assert.equal(SIZES[g.i], 640);
  g = govern(g, 20); assert.equal(g.stop, false); assert.equal(govern(g, 50).bad, 0); assert.equal(govern(g, 20).stop, true); assert.equal(SIZES[fresh(true).i], 960);
  // 6 kicks, the winner's goal is kick 3: slow motion, card, then kicks 4 to 6 in full.
  const rp = { k: 1, fx: 2 * 0.8 + 0.5, pre: 0.5, post: 0.3, sl: 0.3, who: 'a' }, end = 4.8, seen = new Set(), late = []; let prev = -1, last = null;
  for (let r = 0; r < 14; r += 0.02) { const W = clock3(rp, r, end); assert.ok(W.tt >= prev - 1e-3, 'the clock never runs back'); prev = W.tt; seen.add(Math.floor(W.tt / 0.8)); if (W.mode === 'card') assert.equal(Math.floor(W.tt / 0.8), 2); if (W.mode === 'run' && W.tt > 2.5) late.push(W.tt); last = W; }
  assert.deepEqual([...seen], [0, 1, 2, 3, 4, 5]); assert.ok(late[0] < 2.45 + 0.1); assert.equal(last.mode, 'end');
  const [x, y, z] = ballAt('g', 0.7, 0.6, 0.5); assert.ok(Math.abs(x) < 3.66 && Math.abs(y) < 0.01 && z < 2.44); assert.ok(ballAt('g', 0.7, 0.6, 0.79)[1] < 2, 'held by the net'); assert.ok(ballAt('s', 0.5, 0.4, 0.7)[1] < -0.5, 'a save comes back out'); assert.ok(ballAt('w', 0.2, 1.2, 0.5)[2] > 2.44, 'over the bar'); assert.ok(CARD > 0);
}
