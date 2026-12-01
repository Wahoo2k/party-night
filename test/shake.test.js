// Shake It rules: movement totals are capped, standings for each event, early flicks are out, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/shake.js';
let fails = 0;
for (let g = 0; g < 200; g++) {
  const nP = 2 + (g % 9), players = Array.from({ length: nP }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 4000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    if (s.phase === 'ready' && s.events[s.i] === 'draw') assert.equal(G.tvView(s, t).left, undefined, 'the TV never shows when GO is coming');
    t += 450; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; continue; }
  assert.ok(Object.values(s.scores).every(x => x >= 0));
}
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() })); const s = G.setup(ps, Math.random, null, { events: ['shake', 'still', 'draw', 'shake'] }); let t = Date.now();
ps.forEach(p => G.act(s, p.pid, { type: 'ready' }, t)); assert.equal(s.phase, 'ready'); assert.equal(s.events[0], 'shake');
G.act(s, 'a', { type: 'tap', e: 50 }, t); assert.equal(s.amt.a, undefined, 'nothing counts before GO');
G.hostAct(s, 'next', t); assert.equal(s.phase, 'go');
// a shakes hard, b gently, c claims a silly number that is capped, then goes quiet
for (let k = 1; k <= 10; k++) { G.act(s, 'a', { type: 'tap', e: 12 }, t + k * 400); G.act(s, 'b', { type: 'tap', e: 3 }, t + k * 400); }
G.act(s, 'c', { type: 'tap', e: 99999 }, t + 400); assert.ok(s.amt.c <= 45 * 0.4 + 0.001);
t += 4100; G.hostAct(s, 'next', t); assert.equal(s.phase, 'result');
assert.deepEqual(s.result.rows.map(r => r.pid), ['a', 'b', 'c']); assert.deepEqual(s.result.rows.map(r => r.pts), [300, 200, 100]);
assert.equal(G.tvView(s, t).scores[0].score, 0); assert.equal(G.phoneView(s, 'a').pts, undefined);
G.tick(s, t + 3000); assert.equal(G.tvView(s, t + 3000).scores[0].score, 300); assert.equal(G.phoneView(s, 'a').rank, 0);
// Statue: least movement wins; a phone with no readings does not place
G.hostAct(s, 'next', t); assert.equal(s.events[s.i], 'still'); G.hostAct(s, 'next', t);
for (let k = 1; k <= 12; k++) { G.act(s, 'a', { type: 'tap', e: 0.5 }, t + k * 400); G.act(s, 'b', { type: 'tap', e: 0.1 }, t + k * 400); }
t += 5000; G.hostAct(s, 'next', t); assert.deepEqual(s.result.rows.map(r => [r.pid, r.pts]), [['b', 300], ['a', 200], ['c', 0]]);
// Quick Draw: a flick before GO is out; the first after GO wins
G.hostAct(s, 'next', t); assert.equal(s.events[s.i], 'draw');
G.act(s, 'c', { type: 'tap', early: 1 }, t); G.hostAct(s, 'next', t); assert.equal(s.phase, 'go');
G.act(s, 'c', { type: 'tap' }, t + 100); G.act(s, 'b', { type: 'tap' }, t + 300); G.act(s, 'b', { type: 'tap' }, t + 350); assert.equal(s.phase, 'go'); G.act(s, 'a', { type: 'tap' }, t + 500);
assert.equal(s.phase, 'result'); assert.deepEqual(s.result.rows.map(r => [r.pid, r.pts]), [['b', 300], ['a', 200], ['c', 0]]); assert.equal(s.result.rows[2].early, true);
// ties share a place
const s3 = G.setup(ps, Math.random, null, { events: ['shake', 'draw'] }); G.hostAct(s3, 'next', t); G.hostAct(s3, 'next', t);
['a', 'b'].forEach(p => G.act(s3, p, { type: 'tap', e: 5 }, t + 400)); G.hostAct(s3, 'next', t + 500); assert.deepEqual(s3.result.rows.map(r => r.pts), [300, 300, 0]);
// Waiter: still holding beats dropped; the later drop beats the earlier
{ const w = G.setup(ps, Math.random, null, { events: ['waiter'] }); let t = 1e6; G.hostAct(w, 'next', t); G.hostAct(w, 'next', t); assert.equal(w.phase, 'go');
  for (let k = 1; k <= 6; k++) ['a', 'b', 'c'].forEach(p => G.act(w, p, { type: 'tap', e: p === 'a' ? 0.4 : 0.1 }, t + k * 400));
  G.act(w, 'b', { type: 'tap', drop: 1 }, t + 3000); G.act(w, 'c', { type: 'tap', drop: 1 }, t + 6000);
  G.hostAct(w, 'next', t + 7000); assert.deepEqual(w.result.rows.map(r => r.pid), ['a', 'c', 'b']); }
// Simon Says: right pose on a Simon call scores by order; a trap costs; a stale call index is ignored
{ const w = G.setup(ps, () => 0.9, null, { events: ['simon'] }); let t = 2e6; G.hostAct(w, 'next', t); G.hostAct(w, 'next', t);
  const c0 = w.calls[0]; assert.equal(c0.simon, true);
  G.act(w, 'b', { type: 'pose', ci: 0, p: c0.pose }, t + 500); G.act(w, 'a', { type: 'pose', ci: 0, p: c0.pose }, t + 700); G.act(w, 'a', { type: 'pose', ci: 0, p: c0.pose }, t + 800);
  assert.equal(w.amt.b, 5); assert.equal(w.amt.a, 4);
  w.calls[1] = { pose: 'down', simon: false }; G.tick(w, t + 3300); assert.equal(w.ci, 1);
  G.act(w, 'b', { type: 'pose', ci: 1, p: 'down' }, t + 3400); assert.equal(w.amt.b, 2); G.act(w, 'c', { type: 'pose', ci: 0, p: c0.pose }, t + 3500); assert.equal(w.amt.c, undefined); }
// Exactly: closest count wins
{ const w = G.setup(ps, Math.random, null, { events: ['exact'] }); let t = 3e6; G.hostAct(w, 'next', t); G.hostAct(w, 'next', t); const T = w.target;
  G.act(w, 'a', { type: 'tap', n: T + 3 }, t + 100); G.act(w, 'b', { type: 'tap', n: T }, t + 100); G.act(w, 'c', { type: 'tap', n: T - 1 }, t + 100);
  G.hostAct(w, 'next', t + 9000); assert.deepEqual(w.result.rows.map(r => r.pid), ['b', 'c', 'a']); }
// Tilt Maze: first out wins, then the furthest along; everyone out ends it
{ const w = G.setup(ps, Math.random, null, { events: ['maze'] }); let t = 4e6; G.hostAct(w, 'next', t); G.hostAct(w, 'next', t);
  G.act(w, 'c', { type: 'tap', prog: 0.4 }, t + 100); G.act(w, 'a', { type: 'tap', prog: 1, fin: 1 }, t + 9000); G.act(w, 'b', { type: 'tap', prog: 0.7 }, t + 9100);
  G.hostAct(w, 'next', t + 35000); assert.deepEqual(w.result.rows.map(r => r.pid), ['a', 'b', 'c']);
  for (let k = 0; k < 8; k++) { assert.ok(G.mazeWalls(k).length >= 6); assert.deepEqual(G.mazeWalls(k), G.mazeWalls(k)); } }
assert.equal(G.poseOf(0, 0), 'up'); assert.equal(G.poseOf(178, 3), 'down'); assert.equal(G.poseOf(90, 0), 'upright'); assert.equal(G.poseOf(5, -70), 'left'); assert.equal(G.poseOf(5, 70), 'right');
console.log('fails', fails);
if (fails) process.exit(1);
