// Stunt Show rules: props go only where there is room, the dotted line is the real flight and never shows its end, the same act
// always flies the same way, every landing and wreck pays what it says, and bots play a whole show at every size.
import assert from 'node:assert';
import * as G from '../js/games/stunt.js';
import { W, H, FLOOR, ACTS, PROPS, KINDS, PTS, LIVES, sizeOf, wide, cannon, targetX, free, place, setOut, fly, preview, worth, bestShot, rng } from '../js/games/stunt-sim.js';
Math.random = rng(31);   // the same shows every run
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), shot = (pid, slot, n, a, p) => ({ pid, slot, dx: Math.cos(a) * p * cannon(slot, n).dir, dy: Math.sin(a) * p });

// Cannons: apart from each other, all on the stage, half on each side.
for (let n = 3; n <= 12; n++) { const c = Array.from({ length: n }, (_, i) => cannon(i, n)); assert.equal(new Set(c.map(q => q.x + ',' + q.y)).size, n); assert.ok(Math.abs(c.filter(q => q.dir > 0).length * 2 - n) < 2); assert.ok(c.every(q => q.y > FLOOR && q.y < H - 8)); }
// Props: never on the cushion, never on each other, and always near where they were asked for when that is free.
for (const act of Object.keys(ACTS)) for (const n of [3, 6, 12]) {
  const k = sizeOf(n), l = []; for (let i = 0; i < 24; i++) { const kind = KINDS[i % KINDS.length], x = Math.random() * W, y = Math.random() * H, at = place(kind, k, x, y, l, act); if (!at) continue; assert.ok(free(kind, k, ...at, l, act)); l.push({ k: kind, x: at[0], y: at[1] }); }
  assert.ok(l.length > 9, `${act}: room for a big cast's props (${l.length})`);
  for (const p of l) { const q = PROPS[p.k], T = ACTS[act]; assert.ok(Math.abs(p.x - T.x) > wide(act, n) - 0.1 + q.hw * k || p.y - q.hh * k >= T.y || p.y + q.hh * k <= T.y - 3, 'off the cushion'); assert.ok(p.x - q.hw * k >= 16 && p.x + q.hw * k <= W - 16 && p.y - q.hh * k >= FLOOR - 0.1); }
  assert.deepEqual(setOut(l, [], k, act), l, 'what already fits stays put');
}
// The dotted line is the real flight, cut short.
for (const act of Object.keys(ACTS)) for (let q = 0; q < 20; q++) {
  const props = setOut([{ k: KINDS[q % 7], x: 30, y: 30, by: 'z' }], [], 1, act), s = shot('a', q % 4, 4, 0.2 + Math.random(), 0.5 + Math.random() / 2), o = { act, k: 1, n: 4, props }, g = fly({ ...o, shots: [s] }), d = preview({ ...o, shot: s }), pts = g.paths[0], first = g.ev.find(e => e.k === 'land' || e.k === 'floor');
  assert.ok(d.every(([x, y]) => { for (let i = 0; i < pts.length; i += 2) if (pts[i] === Math.round(x * 10) && pts[i + 1] === Math.round(y * 10)) return true; return false; }), 'the line is where you go');
  if (first && first.t > 0.7) { const i = pts.findIndex((v, j) => !(j % 2) && v / 10 === d.at(-1)[0] && pts[j + 1] / 10 === d.at(-1)[1]) / 2; assert.ok(i / 30 <= first.t * 0.56, 'and never shows the landing'); }
}
// Every prop does its thing to somebody who flies into it, and breaks on the second touch.
for (const kind of KINDS) {
  let n = 0; for (let a = 0.1; a < 1.3; a += 0.05) for (let p = 0.5; p <= 1; p += 0.1) { const o = { act: 'open', k: 1, n: 4, props: [{ k: kind, x: 30, y: kind === 'tramp' || kind === 'fan' ? 8 : 26, by: 'z' }], shots: [shot('a', 0, 4, a, p)] }, g = fly(o), e = g.ev.find(q => q.k === kind); assert.ok(g.ms <= 10000); assert.deepEqual(fly(o), g, 'the same every time'); if (!e) continue; n++; assert.equal(g.left[0], LIVES - g.ev.filter(q => q.k === kind).length); if (kind === 'hoop') assert.ok(g.end[0].hoops === 1 && !g.end[0].by, 'fire pays and is nobody\'s fault'); else if (!g.end[0].ring) assert.equal(g.end[0].by, 'z', 'whoever put it there did it'); else assert.equal(g.end[0].by, ''); }
  assert.ok(n > 3, `${kind} can be hit (${n})`);
}
{ const own = { act: 'open', k: 1, n: 4, props: [{ k: 'drum', x: 30, y: 26, by: 'a' }] }; for (let a = 0.1; a < 1.3; a += 0.05) assert.equal(fly({ ...own, shots: [shot('a', 0, 4, a, 0.8)] }).end[0].by, '', 'nobody wrecks themselves'); }
{ const w = { act: 'open', k: 1, n: 4, props: [] }; let hit = 0; for (let a = 0.2; a < 1.2; a += 0.1) { const g = fly({ ...w, shots: [shot('a', 0, 4, a, 0.8), shot('b', 1, 4, a, 0.8)] }); assert.ok(Math.abs(g.end[0].x + g.end[1].x - W) < 0.2, 'left and right are the same'); if (g.ev.some(e => e.k === 'bonk') && !g.end[0].ring) { hit++; assert.equal(g.end[0].by, 'b'); assert.equal(g.end[1].by, 'a'); } } assert.ok(hit, 'people knock each other off course'); }

// Whole shows with bots at every size, short and long.
let on = 0, all = 0, wrecked = 0; const long = [];
for (let g = 0; g < 20; g++) {
  const n = 3 + (g % 10), ps = P(n), s = G.setup(ps, Math.random, null, { short: g % 3 === 2 }), slots = {}; let t = Date.now(), k = 0;
  while (s.phase !== 'over' && k++ < 40) {
    assert.notEqual(s.phase, 'intro');   // the shell's Ready screen has that name
    if (s.phase === 'site') { assert.equal(new Set(Object.values(s.slot)).size, n, 'a cannon each'); for (const p of ps) { assert.notEqual(slots[p.pid], s.slot[p.pid], 'another cannon every act'); slots[p.pid] = s.slot[p.pid]; assert.equal(new Set(s.hand[p.pid]).size, 3); } }
    if (s.phase === 'aim') { for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); assert.ok(a); G.act(s, p.pid, a, t); assert.ok(s.lock[p.pid], 'a bot\'s move counts'); } assert.ok(s.deadline <= t + G.TIMES.allIn, 'everyone ready: off they go'); }
    if (s.phase === 'go') { assert.equal(s.go.shots.length, n); assert.ok(s.go.props.length <= s.go.old + n); assert.ok(s.props.every(p => p.left > 0 && p.left <= LIVES)); assert.ok(s.go.paths.flat().every(Number.isFinite)); long.push(s.go.ms); assert.ok(!/"(ring|by|end)"/.test(JSON.stringify(ps.map(p => G.phoneView(s, p.pid)))), 'phones don\'t give it away'); }
    if (s.phase === 'result') for (const r of s.res) { all++; if (r.ring) on++; if (r.by) wrecked++; assert.ok(!(r.ring && r.by)); }
    for (const p of ps) { const v = G.phoneView(s, p.pid); assert.ok(JSON.stringify(v).length < 2600, 'small enough to send'); G.phoneHelp(v); }
    const v = JSON.parse(JSON.stringify(G.tvView(s))); assert.equal(typeof G.narration(s), 'string'); G.cue(s); if (s.phase !== 'over') assert.ok(G.headline(v)); G.moments(v);
    assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'the show can be saved'); t = Math.max(t + 1, s.deadline); G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); G.endAwards(s); assert.equal(G.phoneView(s, 'nobody').phase, 'spectate'); assert.ok(ps.some(p => G.phoneView(s, p.pid).won)); assert.ok(G.reel(s).every(q => q.html && q.ms));
}
assert.ok(on / all > 0.2 && on / all < 0.65, `a landing is neither a gift nor a miracle (${on} of ${all})`); assert.ok(wrecked / (all - on) > 0.35, `most misses are somebody's doing (${wrecked} of ${all - on})`); assert.ok(long.reduce((a, b) => a + b, 0) / long.length < 9500, 'flights stay short');

// One act by hand.
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps, rng(4)); let t = 1e6; G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim');
const mv = (pid, m) => G.act(s, pid, { type: 'move', n: 0, k: s.hand[pid][1], x: 30, y: 40, dx: 0.5 * cannon(s.slot[pid], 3).dir, dy: 0.6, ...m }, t), views = () => JSON.stringify([G.tvView(s), G.phoneView(s, 'b'), G.phoneView(s, 'c')]), was = views();
assert.equal(G.liveAct(s, 'a', { type: 'move', n: 0, k: s.hand.a[1], x: 30, y: 40, dx: 0.5 * cannon(s.slot.a, 3).dir, dy: 0.6 }), true, 'aiming takes the fast lane'); assert.equal(s.mv.a.k, s.hand.a[1]); assert.equal(views(), was, 'nobody sees what you are up to');
mv('a', { lock: 1 }); const seen = JSON.parse(views()); assert.ok(seen[0].cast[0].in && G.phoneView(s, 'a').mv); delete seen[0].cast[0].in; assert.equal(JSON.stringify(seen), was, 'only that you are ready');
mv('a', { dy: 0.1 }); assert.equal(s.mv.a.dy, 0.6, 'ready is ready'); G.act(s, 'a', { type: 'undo', n: 0 }, t); assert.ok(!s.lock.a && s.mv.a.dy === 0.6);
const b0 = s.mv.b; mv('b', { x: 'x' }); mv('b', { dx: 0.01, dy: 0 }); mv('b', { k: KINDS.find(k => !s.hand.b.includes(k)) }); mv('b', { k: 'piano' }); mv('b', { n: 3 }); assert.equal(s.mv.b, b0, 'nonsense, somebody else\'s prop and another act are ignored');
mv('b', { dx: 3 * cannon(s.slot.b, 3).dir, dy: 4 }); assert.ok(Math.abs(Math.hypot(s.mv.b.dx, s.mv.b.dy) - 1) < 1e-9, 'full power at most'); mv('b', { dx: -0.9 * cannon(s.slot.b, 3).dir }); assert.ok(s.mv.b.dx * cannon(s.slot.b, 3).dir > 0, 'never backward');
G.addPlayer(s, { pid: 'd', name: 'D' }); assert.ok(G.phoneView(s, 'd').late && G.botAct(G.phoneView(s, 'd')) === null); mv('b', { lock: 1 });
G.tick(s, s.deadline); assert.equal(s.phase, 'go'); assert.equal(s.go.shots.length, 3, 'nobody has to press Ready, and a latecomer waits'); assert.ok(G.phoneView(s, 'a').auto && !G.phoneView(s, 'b').auto);
// Points by hand: a dead center through fire, one wrecked by a prop, one by a bonk; then the finale at double.
for (const x2 of [1, 2]) {
  const z = G.setup(ps, rng(4)); if (x2 === 2) z.rd = z.rounds - 1; z.phase = 'go'; z.go = { shots: [['a', 0, 0], ['b', 1, 0], ['c', 2, 0]], ms: 5000, ev: [{ t: 1, i: 1, k: 'drum', by: 'a' }, { t: 1, i: 2, k: 'drum', by: 'b' }, { t: 2, i: 2, j: 0, k: 'bonk' }], end: [{ pid: 'a', ring: 'bull', hoops: 1, by: '' }, { pid: 'b', ring: '', hoops: 0, by: 'a' }, { pid: 'c', ring: '', hoops: 2, by: 'a' }] };
  assert.equal(worth(z.go.end[0]), 250); G.hostAct(z, 'next', t); assert.deepEqual([z.scores.a, z.scores.b, z.scores.c], [(PTS.bull + PTS.hoop + PTS.wreck * 2) * x2, 0, PTS.hoop * 2 * x2]); const v = p => G.phoneView(z, p);
  assert.deepEqual([v('b').by, v('b').how, v('c').how, v('a').took], ['A', 'drum', 'bonk', ['B', 'C']]); assert.equal(z.reel.length, 2); assert.equal(targetX(ACTS.open, 3), 50);
}
G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); assert.equal(s.phase, 'site'); assert.notEqual(s.slot.d, undefined, 'and is in the next act');
assert.ok(bestShot({ act: 'open', k: 1, n: 4, slot: 0, props: [] }, rng(1)).top >= 50);
console.log('ok stunt', `${on}/${all} landed, ${wrecked} wrecked`);
