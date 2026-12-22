// Lob Squad rules: aim stays secret until everyone throws, hits score by snowball and distance, the bouncer skips once,
// ice takes only the dotted line (a frozen player still throws), nobody is ever out, and bots play every room size.
import assert from 'node:assert';
import * as G from '../js/games/lob.js';
import { W, THROWS, KINDS, farBonus, fortR, hill, ground, handAt, preview, fly } from '../js/games/lob-sim.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));

// Hills: the same everywhere, forts in order with room between them, and level ground under each.
for (let n = 3; n <= 12; n++) for (let q = 0; q < 12; q++) {
  const H = hill(q, n), R = fortR(n); assert.equal(H.x.length, n);
  H.x.forEach((x, i) => { assert.ok(x > R && x < W - R, 'on the hill'); if (i) assert.ok(x - H.x[i - 1] > R * 2, `${n} forts don't overlap`); assert.ok(Math.abs(ground(H, x - R * 0.8) - ground(H, x + R * 0.8)) < 1.5, 'level under the fort'); });
  assert.ok(Math.max(...H.h) < 38 && Math.min(...H.h) > 1, 'the hill stays in the picture');
}

// Whole bot games at every room size, short and long.
let hits = 0, throws = 0, self = 0;
for (let g = 0; g < 30; g++) {
  const n = G.meta.min + (g % (G.meta.max - G.meta.min + 1)), ps = P(n), s = G.setup(ps, Math.random, null, { short: g % 3 === 0 }); let t = Date.now(), k = 0, wind = null;
  while (s.phase !== 'over' && k++ < 100) {
    assert.notEqual(s.phase, 'intro');   // the shell's Ready screen has that name: phones would show Start again
    if (s.phase === 'aim') {
      assert.ok(Math.abs(s.wind) <= 5 && s.wind && (wind === null || Math.abs(s.wind - wind) >= 2), 'never calm, and a big change every throw'); wind = s.wind;
      assert.equal(new Set(Object.values(s.at)).size, n, 'a fort each');
      for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); assert.ok(a, 'a bot always throws, frozen or not'); G.act(s, p.pid, a, t); assert.ok(s.lock[p.pid], 'and it counts'); }
      assert.ok(s.deadline <= t + G.TIMES.allIn, 'everyone locked in: off they go');
    }
    if (s.phase === 'go') { assert.equal(s.go.shots.length, n); assert.ok(s.deadline - t < 11000, 'a turn stays short'); }
    if (s.phase === 'result') for (const r of s.res) { throws++; hits += r.hits.length > 0; self += r.own; assert.ok(!r.hits.includes(r.pid), 'no points for yourself'); }
    ps.forEach(p => JSON.stringify(G.phoneView(s, p.pid))); JSON.stringify(G.tvView(s)); assert.equal(typeof G.narration(s), 'string'); G.cue(s); assert.ok(G.headline(G.tvView(s)) || s.phase === 'over'); G.moments(G.tvView(s));
    t = Math.max(t + 1, s.deadline); G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.ok(Object.values(s.scores).every(x => Number.isFinite(x) && x >= 0)); G.endAwards(s); assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
assert.ok(hits / throws > 0.35 && hits / throws < 0.95, `bots hit a fair share (${(hits / throws).toFixed(2)})`); assert.ok(self / throws < 0.1);

// Throws on flat snow with no wind, by hand.
const flat = { x: [10, 40, 48, 90], h: Array(W * 2 + 1).fill(10) }, F = ['a', 'b', 'c', 'd'].map((pid, i) => ({ pid, x: flat.x[i] })), R = 3;
const toss = (k, dx, dy, wind = 0) => fly(flat, F, R, { from: 'a', k, dx, dy }, wind), hit = q => [...new Set(q.bangs.flatMap(b => b.hit))];
const find = (k, want) => { for (let p = 0.2; p <= 1; p += 0.004) for (const a of [0.6, 0.785, 1]) { const q = toss(k, Math.cos(a) * p, Math.sin(a) * p); if (want(q)) return q; } return null; };
assert.deepEqual(toss('ice', 0.5, 0.5), toss('ice', 0.5, 0.5), 'the same throw always lands the same way');
assert.ok(find('ice', q => hit(q).join() === 'd'), 'full power reaches right across the hill');
assert.ok(find('splat', q => hit(q).join() === 'b,c'), 'a big splat between two gets both'); assert.ok(!find('ice', q => hit(q).length > 1), 'an ice ball only ever gets one here');
{ const q = find('bounce', z => z.bangs.length === 2 && z.bangs[0].hit.length === 0 && hit(z).length === 1); assert.ok(q && q.bangs[1].x > q.bangs[0].x + 2, 'the bouncer skips on and hits after the bounce'); }
assert.ok(find('bounce', z => hit(z).join() === 'b,c'), 'and can hit two in a row');
for (const k of KINDS) assert.ok(toss(k, 0.4, 0.6).bangs.length <= (k === 'bounce' ? 2 : 1));
assert.deepEqual(hit(toss('ice', 0, 0.8)), ['a'], 'straight up comes straight down');
assert.ok(toss('ice', 0.4, 0.5, 2).bangs[0].x > toss('ice', 0.4, 0.5, 0).bangs[0].x + 3, 'wind carries it');
assert.deepEqual([10, 28, 54, 55, 90].map(farBonus), [0, 50, 50, 100, 100]);
// The dotted line is the real throw, and stops half way.
{ const q = toss('ice', 0.5, 0.6, 2), d = preview(flat, 10, R, 0.5, 0.6, 2), e = d[d.length - 1]; assert.ok(d.every(([x, y]) => { for (let i = 0; i < q.pts.length; i += 2) if (Math.hypot(q.pts[i] / 10 - x, q.pts[i + 1] / 10 - y) < 1.2) return true; return false; }), 'the line is where it goes'); assert.ok(e[0] < q.bangs[0].x * 0.72, 'and never shows the landing'); }
assert.equal(handAt(flat, 10, R)[0], 10);

// One turn by hand.
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps, () => 0.5); let t = 1e6;
G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim');
const views = () => JSON.stringify([G.tvView(s), G.phoneView(s, 'a'), G.phoneView(s, 'b')]), say = views(), move = (pid, m) => G.act(s, pid, { type: 'move', n: 0, k: 'ice', ...m }, t);
assert.equal(G.liveAct(s, 'a', { type: 'move', n: 0, k: 'splat', x: 0.7, y: 0.4 }), true, 'aiming takes the fast lane'); assert.equal(views(), say, 'aim that is not locked in shows nowhere');
move('a', { x: 0.5, y: 0.5, lock: 1 }); assert.ok(G.phoneView(s, 'a').lock && G.phoneView(s, 'a').mv); assert.ok(!/"mv"/.test(JSON.stringify([G.tvView(s), G.phoneView(s, 'b')])), 'nobody else sees a locked throw');
move('a', { x: -0.5, y: 0.5 }); assert.equal(s.mv.a.dx, 0.5, 'locked is locked'); G.act(s, 'a', { type: 'undo', n: 0 }, t); assert.ok(!s.lock.a && s.mv.a);
move('b', { x: 9, y: 0 }); assert.equal(s.mv.b.dx, 1, 'full power at most'); s.mv.b = s.start.b; move('b', { x: 'x', y: 0 }); move('b', { x: 0.01, y: 0 }); move('b', { k: 'rock', x: 0.5, y: 0.5 }); G.act(s, 'b', { type: 'move', n: 3, k: 'ice', x: 0.5, y: 0.5 }, t); assert.equal(s.mv.b, s.start.b, 'nonsense, a dropped thumb and another turn are ignored');
// Make a's ice ball land on b for sure, then score it.
const H = hill(s.hs, 3), R3 = fortR(3), fs = ps.map(p => ({ pid: p.pid, x: s.at[p.pid] })); let sure = null;
for (let p = 0.2; p <= 1 && !sure; p += 0.004) for (let a = 0.4; a < 2.75 && !sure; a += 0.05) { const m = { k: 'ice', dx: Math.cos(a) * p, dy: Math.sin(a) * p }; if (hit(fly(H, fs, R3, { from: 'a', ...m }, s.wind)).join() === 'b') sure = m; }
s.mv.a = sure; G.tick(s, s.deadline); assert.equal(s.phase, 'go'); assert.equal(s.go.shots.length, 3, 'nobody pressed Throw, and everybody still throws'); assert.ok(G.phoneView(s, 'b').did && G.phoneView(s, 'b').auto);
G.hostAct(s, 'next', t); const pay = THROWS.ice.pts + farBonus(s.at.b - s.at.a); assert.equal(s.scores.a, pay); assert.deepEqual(G.phoneView(s, 'b').ice, ['A']); assert.ok(s.chip.b >= 1);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim'); const v = G.phoneView(s, 'b'); assert.ok(v.cold && !v.last, 'frozen: no line to go by'); assert.equal(G.phoneView(s, 'a').last.length, 2, 'the others see where their last one came down');
assert.deepEqual([s.mv.a, G.phoneView(s, 'a').start[0]], [sure, 'ice'], 'the last aim is loaded again, for real');
G.act(s, 'b', { type: 'move', n: 1, k: 'splat', x: 0.5, y: 0.5, lock: 1 }, t); assert.ok(s.lock.b, 'but a frozen player throws like anyone'); s.mv.a = G.startAim(s, 'a'); G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); assert.ok(!s.cold.b, 'thawed after one turn');
// The last throw of the game is double, and only that one.
while (!(s.phase === 'aim' && s.rd === 1 && s.turn === G.TURNS - 1)) { assert.ok(!G.tvView(s).final); G.hostAct(s, 'next', t); }
assert.ok(G.tvView(s).final); { const f2 = ps.map(p => ({ pid: p.pid, x: s.at[p.pid] })), H2 = hill(s.hs, 3); let m = null; for (let p = 0.2; p <= 1 && !m; p += 0.004) for (let a = 0.4; a < 2.75 && !m; a += 0.05) { const c = { k: 'ice', dx: Math.cos(a) * p, dy: Math.sin(a) * p }; if (hit(fly(H2, f2, R3, { from: 'a', ...c }, s.wind)).join() === 'c') m = c; } const b4 = s.scores.a; s.mv.a = m; G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); assert.equal(s.scores.a - b4, 2 * (THROWS.ice.pts + farBonus(s.at.c - s.at.a))); }
// Never aiming pays next to nothing, and leaving the last aim alone pays clearly less than aiming again: the wind sees to that.
{ let same = 0, fresh = 0, idle = 0, n = 0;
  for (let g = 0; g < 120; g++) { const z = G.setup(P(4 + g % 3), Math.random);
    while (z.phase !== 'over') { if (z.phase === 'aim') z.players.forEach((p, i) => { if (i === 1 || (i === 0 && z.turn)) return; G.act(z, p.pid, G.botAct(G.phoneView(z, p.pid)), t); });
      if (z.phase === 'result' && z.turn) { same += z.res[0].got; idle += z.res[1].got; fresh += z.res[2].got; n++; } G.hostAct(z, 'next', t); } }
  assert.ok(same < fresh * 0.85, `repeating an aim is a poor plan (${same} of ${fresh})`); assert.ok(idle < fresh * 0.3, `and so is never aiming (${idle} of ${fresh})`); }
// Somebody joining at any point gets a fort and the game still finishes.
for (let stop = 0; stop < 6; stop++) { const z = G.setup(P(5), Math.random); for (let i = 0; i < stop; i++) G.hostAct(z, 'next', t); G.addPlayer(z, { pid: 'z', name: 'Z' }); assert.ok(Object.values(z.at).filter(x => Math.abs(x - z.at.z) < 5).length === 1, 'clear of the others'); JSON.stringify([G.tvView(z), G.phoneView(z, 'z')]); for (let i = 0; i < 60 && z.phase !== 'over'; i++) G.hostAct(z, 'next', t); assert.equal(z.phase, 'over'); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion|Lob Squad/.test(l), l);
console.log('ok lob', (hits / throws).toFixed(2));
