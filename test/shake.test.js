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
// Long Drive: the longest straight drive wins; a crooked swing lands in the rough at 60%; everyone swung ends it
{ const w = G.setup(ps, Math.random, null, { events: ['drive'] }); let t = 5e6; G.hostAct(w, 'next', t); G.hostAct(w, 'next', t);
  G.act(w, 'a', { type: 'tap', pow: 0.9, aim: 0.8 }, t + 100); G.act(w, 'b', { type: 'tap', pow: 0.7, aim: 0 }, t + 100); G.act(w, 'b', { type: 'tap', pow: 1, aim: 0 }, t + 150);
  assert.equal(w.shot.b.yd, G.driveYards(0.7, 0), 'one swing each'); assert.equal(w.shot.a.rough, true); assert.ok(w.shot.a.yd < w.shot.b.yd);
  G.act(w, 'c', { type: 'tap', pow: 0.2, aim: 0.1 }, t + 200); assert.equal(w.phase, 'result'); assert.deepEqual(w.result.rows.map(r => r.pid), ['b', 'a', 'c']); }
// Steady Pour: closest to the line wins, a spill is last, and a glass cannot fill faster than POUR_MAX
{ const w = G.setup(ps, () => 0.5, null, { events: ['pour'] }); let t = 6e6; G.hostAct(w, 'next', t); G.hostAct(w, 'next', t); const L = w.pourTarget;
  G.act(w, 'c', { type: 'tap', lvl: 0.9 }, t + 200); assert.ok(w.lvl.c <= 0.2 * G.POUR_MAX + 0.05 + 1e-9, 'capped by time');
  G.act(w, 'a', { type: 'tap', lvl: L - 0.1 }, t + 5000); G.act(w, 'b', { type: 'tap', lvl: L + 0.02 }, t + 5000); G.act(w, 'c', { type: 'tap', lvl: 1.1 }, t + 5000);
  G.act(w, 'b', { type: 'tap', lvl: 0.1 }, t + 5100); assert.equal(w.lvl.b, L + 0.02, 'a glass never empties');
  G.hostAct(w, 'next', t + 12000); assert.deepEqual(w.result.rows.map(r => r.pid), ['b', 'a', 'c']); assert.equal(w.result.rows[2].spill, true); }
// Poker Face: least movement wins; the questions move on with the clock
{ const w = G.setup(ps, Math.random, null, { events: ['poker'] }); let t = 7e6; G.hostAct(w, 'next', t); G.hostAct(w, 'next', t); assert.equal(w.qs.length, 3); assert.equal(w.qi, 0);
  for (let k = 1; k <= 30; k++) { G.act(w, 'a', { type: 'tap', e: 0.2 }, t + k * 400); G.act(w, 'b', { type: 'tap', e: 1 }, t + k * 400); }
  G.tick(w, t + 5200); assert.equal(w.qi, 1); assert.equal(G.cueEvent(w).say, w.qs[1]);
  G.hostAct(w, 'next', t + 12000); assert.deepEqual(w.result.rows.map(r => [r.pid, r.pts]), [['a', 300], ['b', 200], ['c', 0]]); }
// Duels: pairs, winners go through with +200, a bye +100, knocked-out phones can't act, the champion gets +500
{ const five = ['a', 'b', 'c', 'd', 'e'].map(p => ({ pid: p, name: p.toUpperCase() }));
  const w = G.setup(five, Math.random, null, { format: 'duel' }); assert.equal(w.duel, true); assert.equal(w.events.length, 3);
  let t = 8e6, guard = 0;
  while (w.phase !== 'over' && guard++ < 3000) {
    for (const p of five) { const a = G.botAct(G.phoneView(w, p.pid)); if (a) G.act(w, p.pid, a, t); }
    if (w.phase === 'ready' && guard < 5) { assert.equal(w.pairs.flat().length, w.alive.length); }
    if (w.phase === 'result' && w.result.duels) { const d = w.result.duels; assert.equal(w.alive.length, d.length); const out = five.find(p => !w.alive.includes(p.pid)); if (out) assert.equal(G.phoneView(w, out.pid).phase, 'result'); }
    t += 450; G.tick(w, t);
  }
  assert.equal(w.phase, 'over'); assert.ok(w.champ); assert.equal(w.alive.length, 1); assert.ok(w.scores[w.champ] >= G.CHAMP + G.DUEL_WIN);
  assert.ok(G.cue(w).title === 'Champion!');
  const g2 = G.setup(ps.slice(0, 2), Math.random, null, { format: 'duel' }); assert.equal(g2.duel, false, 'two players play the normal way'); }
{ const s4 = G.setup(['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), Math.random, null, { format: 'duel', events: ['shake', 'shake'] }); let t = 9e6; G.hostAct(s4, 'next', t); G.hostAct(s4, 'next', t);
  const [x, y] = s4.pairs[0]; G.act(s4, x, { type: 'tap', n: 5 }, t + 1000); G.act(s4, y, { type: 'tap', n: 9 }, t + 1000);
  G.hostAct(s4, 'next', t + 2000); assert.ok(s4.alive.includes(y) && !s4.alive.includes(x)); const before = s4.scores[x];
  G.hostAct(s4, 'next', t + 9000); assert.equal(s4.phase, 'ready'); G.hostAct(s4, 'next', t + 9000); G.act(s4, x, { type: 'tap', n: 30 }, t + 12000); assert.equal(s4.n[x], 30, 'knocked out: plays along (C153)');
  assert.equal(G.phoneView(s4, x).out, true); const o2 = ['a', 'b', 'c', 'd'].find(p => p !== x && !s4.alive.includes(p)); G.act(s4, o2, { type: 'tap', n: 20 }, t + 12000);
  s4.alive.forEach(p => G.act(s4, p, { type: 'tap', n: 10 }, t + 12000)); G.hostAct(s4, 'next', t + 30000); assert.equal(s4.phase, 'result');
  const rx = s4.result.rows.find(r => r.pid === x), ro = s4.result.rows.find(r => r.pid === o2);
  assert.ok(rx.shadow && ro.shadow, 'shadow rows'); assert.equal(rx.pts, G.SHADOW[0]); assert.equal(ro.pts, G.SHADOW[1]); assert.equal(s4.scores[x], before + G.SHADOW[0]);
  assert.ok(!s4.alive.includes(x), 'shadow points never bring a player back'); assert.equal(G.tvView(s4).rows.find(r => r.pts === G.SHADOW[0]).shadow, true); }
assert.equal(G.poseOf(0, 0), 'up'); assert.equal(G.poseOf(178, 3), 'down'); assert.equal(G.poseOf(90, 0), 'upright'); assert.equal(G.poseOf(5, -70), 'left'); assert.equal(G.poseOf(5, 70), 'right');
console.log('fails', fails);
if (fails) process.exit(1);

// Counting shakes (6 Dec): a hard non-stop shake never goes calm, and still counts every swing; "Exactly" still needs a
// calm moment between jolts, so one jolt is one.
{
  const run = (kind, f) => { const M = { armed: true, lastPeak: 0 }; let n = 0; for (let ms = 0; ms < 5000; ms += 16) n += G.shakeStep(M, f(ms), 1000 + ms, kind); return n; };
  const hard = ms => 9 + 21 * Math.abs(Math.sin(Math.PI * 6 * ms / 1000));   // six swings a second, never under 9 m/s²
  assert.ok(run('shake', hard) >= 26 && run('shake', hard) <= 32, 'a hard shake counts its swings: ' + run('shake', hard));
  assert.ok(run('exact', hard) <= 1, 'Exactly waits for a calm moment');
  const jolts = ms => (ms % 1000 < 80 ? 22 : ms % 1000 < 160 ? 16 : 1);     // one clear jolt a second
  assert.equal(run('exact', jolts), 5); assert.equal(run('shake', jolts), 5);
  assert.equal(run('shake', () => 3), 0, 'a phone lying still counts nothing');
}
