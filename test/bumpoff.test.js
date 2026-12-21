// Bump Off rules: moves stay secret until everyone goes, knock-ins score (through a chain of shoves too), a brace bounces
// people off and can't be used twice running, the donut has a hole, nobody is ever out, and bots play every room size.
import assert from 'node:assert';
import * as G from '../js/games/bumpoff.js';
import { crash, settle, freeSpot, floatSize, reach, SHRINK, HOLE } from '../js/games/bumpoff-sim.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
const apart = (at, msg, min = 1.9) => { const q = Object.values(at); q.forEach((a, i) => q.slice(i + 1).forEach(b => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > min, msg))); };

// Whole bot games at every room size, short and long.
for (let g = 0; g < 40; g++) {
  const n = G.meta.min + (g % (G.meta.max - G.meta.min + 1)), ps = P(n), s = G.setup(ps, Math.random, null, { short: g % 3 === 0 }); let t = Date.now(), k = 0, falls = 0;
  assert.equal(s.rounds, g % 3 === 0 ? 2 : n <= 4 ? 4 : 3);
  while (s.phase !== 'over' && k++ < 200) {
    assert.notEqual(s.phase, 'intro');   // the shell's Ready screen has that name: phones would show Start again every round
    if (s.phase === 'aim') {
      const v = G.tvView(s); const up = Object.fromEntries(Object.entries(s.pos).filter(([q]) => !s.out[q])); assert.equal(Object.keys(s.pos).length, n); assert.ok(Object.keys(up).length >= 2, 'two or more still standing'); if (!s.turn) assert.equal(Object.keys(up).length, n, 'everybody is back on each new float'); apart(up, `${n} players overlap on turn ${s.turn}`, 1.5); apart(Object.fromEntries(Object.entries(s.pos).filter(([q]) => s.out[q])), 'swimmers overlap', 1.3);
      Object.values(up).forEach(([x, y]) => { const r = Math.hypot(x, y); assert.ok(r < v.R && r >= v.hole, 'standing on the float'); });
      for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); assert.ok(a, 'a bot always moves'); G.act(s, p.pid, a, t); assert.ok(s.lock[p.pid], 'and its move counts'); }
      assert.ok(s.deadline <= t + G.TIMES.allIn, 'everyone locked in: off they go');
    }
    if (s.phase === 'go') { falls += s.go.falls.length; assert.ok(s.go.ms <= 5000 && s.deadline - t < 11000, 'a turn stays short'); }
    if (s.phase === 'result' && s.win) assert.ok(s.win.length && s.win.every(q => s.res.find(r => r.pid === q).got >= G.LAST), 'a float always has a winner');
    ps.forEach(p => JSON.stringify(G.phoneView(s, p.pid))); JSON.stringify(G.tvView(s)); assert.equal(typeof G.narration(s), 'string'); G.cue(s); assert.ok(G.headline(G.tvView(s)) || s.phase === 'over'); G.moments(G.tvView(s));
    t = Math.max(t + 1, s.deadline); G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.ok(falls > 0, 'somebody goes in'); assert.ok(Object.values(s.scores).every(x => Number.isFinite(x) && x >= 0)); G.endAwards(s); G.tvView(s);
  assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}

// The crash: a straight charge pushes the other one in and gets the credit; the same moves always give the same crash.
const one = (l, o = {}) => crash(l, { R: 4.4, ...o });
{ const m = [{ pid: 'a', x: 0, y: 0, dx: 5, dy: 0 }, { pid: 'b', x: 2.5, y: 0, dx: 0, dy: 0 }], c = one(m); assert.deepEqual(c.falls.map(f => [f.pid, f.by]), [['b', 'a']]); assert.deepEqual(one(m), c); }
{ const c = one([{ pid: 'a', x: 0, y: 0, dx: 3, dy: 0 }]); assert.equal(c.falls.length, 0); assert.ok(Math.abs(c.end.a[0] - 3) < 0.1, 'with nobody in the way you stop where the phone showed'); }
{ const c = one([{ pid: 'a', x: 0, y: 0, dx: 5.4, dy: 0 }]); assert.deepEqual([c.falls[0].pid, c.falls[0].by], ['a', null], 'running off the edge is your own doing'); }
{ const c = one([{ pid: 'a', x: -2.2, y: 0, dx: 5.5, dy: 0 }, { pid: 'b', x: 0, y: 0, dx: 0, dy: 0 }, { pid: 'c', x: 2.2, y: 0, dx: 0, dy: 0 }]); assert.deepEqual(c.falls.map(f => [f.pid, f.by]), [['c', 'a']], 'the credit goes to whoever started the shove'); }
{ const c = one([{ pid: 'a', x: -2, y: 0, dx: 5.5, dy: 0 }, { pid: 'w', x: 2, y: 0, brace: true }]); assert.ok(!c.falls.some(f => f.pid === 'w'), 'a brace holds'); assert.ok(c.end.a[0] < 0, 'and the charger bounces off'); }
{ const c = one([{ pid: 'a', x: -4, y: 0, dx: 5, dy: 0 }, { pid: 'w', x: -1.2, y: 0, brace: true }]); assert.deepEqual(c.falls.map(f => [f.pid, f.by]), [['a', 'w']], 'bouncing off into the pool counts for the wall'); }
{ const c = one([{ pid: 'a', x: 3, y: 0, dx: -3, dy: 0 }], { hole: 1.3 }); assert.equal(c.falls[0].hole, true, 'the donut has a hole'); }
for (let n = 3; n <= 12; n++) { const R = floatSize(n) * SHRINK[3], at = {}; for (let i = 0; i < n; i++) at['p' + i] = freeSpot(at, R, R * HOLE); apart(settle(at, R, R * HOLE), `${n} fit on the smallest donut`, 1.5); }

// One turn by hand.
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps, () => 0.5); let t = 1e6;
G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim'); s.pos = { a: [0, 0], b: [2.4, 0], c: [-3, 0] };
const say = JSON.stringify([G.tvView(s), G.phoneView(s, 'b'), G.phoneView(s, 'a')]), move = (pid, m) => G.act(s, pid, { type: 'move', n: 0, ...m }, t);
assert.equal(G.liveAct(s, 'a', { type: 'move', n: 0, k: 'go', x: 0.7, y: 0 }), true, 'aiming takes the fast lane');
assert.equal(JSON.stringify([G.tvView(s), G.phoneView(s, 'b'), G.phoneView(s, 'a')]), say, 'an arrow that is not locked in shows nowhere, not even as a redraw of your own phone');
move('a', { k: 'go', x: 0.9, y: 0, lock: 1 }); assert.ok(G.phoneView(s, 'a').lock);
assert.ok(!/"mv"/.test(JSON.stringify(G.tvView(s))) && G.phoneView(s, 'b').mv === undefined, 'nobody else sees a locked move');
assert.equal(G.tvView(s).floor.find(f => f.pid === 'a').in, 1); const was = s.mv.a.dx; move('a', { k: 'go', x: -1, y: 0 }); assert.equal(s.mv.a.dx, was, 'locked is locked');
G.act(s, 'a', { type: 'undo', n: 0 }, t); assert.ok(!s.lock.a && s.mv.a, 'change it gives the arrow back'); move('a', { k: 'go', x: 9, y: 0, lock: 1 }); assert.ok(Math.abs(s.mv.a.dx - reach(floatSize(3))) < 1e-9, 'a full charge at most');
G.act(s, 'c', { type: 'move', n: 3, k: 'brace', lock: 1 }, t); assert.ok(!s.mv.c, 'a move for another turn is ignored'); move('c', { k: 'go', x: 'x', y: 0 }); assert.ok(!s.mv.c);
move('c', { k: 'brace', lock: 1 }); G.tick(s, s.deadline); assert.equal(s.phase, 'go'); assert.equal(s.go.mv.b, null, 'no move: you stand still');
G.hostAct(s, 'next', t); assert.equal(s.phase, 'result'); const row = p => s.res.find(r => r.pid === p);
assert.deepEqual([row('a').in, row('b').wet, row('b').by], [['b'], true, 'a']);
// b is off, splashes c from the water; c can't brace again; nobody else sees the splash coming.
if (row('a').wet) assert.fail('a should stay on'); assert.equal(s.scores.a, 100); assert.equal(s.win, null); assert.equal(row('c').got, 0, 'nothing for just staying dry');
G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim'); assert.ok(s.out.b && G.phoneView(s, 'b').out && !G.phoneView(s, 'a').floor.some(f => f.pid === 'b')); assert.equal(G.tvView(s).left, 2);
assert.ok(G.phoneView(s, 'c').tired); G.act(s, 'c', { type: 'move', n: 1, k: 'brace', lock: 1 }, t); assert.ok(!s.lock.c, 'no bracing twice running');
s.pos.a = [0, 0]; s.pos.c = [3.6, 0]; const rc = reach(floatSize(3));
G.act(s, 'b', { type: 'move', n: 1, k: 'go', x: 1, y: 0, lock: 1 }, t); assert.ok(!s.mv.b, 'no charging from the water');
G.act(s, 'b', { type: 'move', n: 1, k: 'splash', x: 3 / rc, y: 0, lock: 1 }, t); assert.ok(s.lock.b); assert.ok(!/"mv"|"sp"/.test(JSON.stringify([G.tvView(s), G.phoneView(s, 'a')])));
G.act(s, 'a', { type: 'move', n: 1, k: 'go', x: -0.1, y: 0 }, t); G.hostAct(s, 'next', t); assert.ok(Array.isArray(s.go.mv.a), 'an arrow you never locked still counts'); G.hostAct(s, 'next', t);
assert.deepEqual([row('c').wet, row('c').by, row('c').splashed, row('b').spl, row('b').got], [true, 'b', true, ['c'], 50]); assert.deepEqual([s.win, row('a').got], [['a'], 200], 'last one standing');
G.hostAct(s, 'next', t); assert.equal(s.phase, 'site'); assert.deepEqual(s.out, {}, 'everyone is back for the next float');
// Everybody in at once: the last to go in wins the float. The last float is double.
while (!(s.phase === 'aim' && s.rd === s.rounds - 1 && s.turn === 0)) G.hostAct(s, 'next', t);
const b4 = { ...s.scores }, nn = s.rd * G.MAX_TURNS; s.pos = { a: [0, 3], b: [0, -1], c: [-3, 0] };
G.act(s, 'a', { type: 'move', n: nn, k: 'go', x: 0, y: 1, lock: 1 }, t); G.act(s, 'b', { type: 'move', n: nn, k: 'go', x: 0, y: -1, lock: 1 }, t); G.act(s, 'c', { type: 'move', n: nn, k: 'go', x: -1, y: 0, lock: 1 }, t);
G.hostAct(s, 'next', t); assert.equal(s.go.falls.length, 3); G.hostAct(s, 'next', t); assert.deepEqual(s.win, ['b']); assert.equal(s.scores.b - b4.b, 400); assert.equal(s.scores.a, b4.a);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
// Nobody moves at all: the float still ends, shared by whoever is up.
{ const z = G.setup(P(5)); let k = 0; while (z.phase !== 'over' && k++ < 200) G.hostAct(z, 'next', t); assert.equal(z.phase, 'over'); }
// Somebody joining: on the float before its first charge, in the water after that, and always back for the next one.
for (const when of ['site', 'aim', 'go', 'result']) for (const turn of [0, 1]) { const z = G.setup(P(6)); let k = 0; while (k++ < 60 && !(z.phase === when && (z.turn === turn || when === 'site'))) G.hostAct(z, 'next', t); G.addPlayer(z, { pid: 'z', name: 'Z' }, t); JSON.stringify([G.tvView(z), G.phoneView(z, 'z')]); while (z.phase !== 'over' && k++ < 300) { G.hostAct(z, 'next', t); JSON.stringify([G.tvView(z), G.phoneView(z, 'z')]); if (z.phase === 'site') assert.ok(!z.out.z); } assert.equal(z.phase, 'over'); }
// Freezes on big hits stretch the clock and never run it backwards.
{ const h = G.holdsOf([{ t: 0.3, p: 90 }, { t: 0.35, p: 90 }, { t: 0.8, p: 60 }, { t: 1, p: 10 }]); assert.deepEqual(h, [0.3, 0.8]); let last = -1; for (let r = 0; r < 2; r += 0.01) { const c = G.crashTime(h, r); assert.ok(c >= last - 1e-9); last = c; } assert.ok(Math.abs(G.crashTime(h, 2) - (2 - (2 * G.HITSTOP) / 1000)) < 1e-9); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion|Bump Off/.test(l), l);
console.log('ok bumpoff');
