// Lob Squad rules: everyone has a rival, blocks go where they can stand, what nothing holds up falls, both sides have the same
// weapons, blocks and throws, the one in a two-on-one comes out even, nobody is ever out, the TV's own forts end up like the
// game's, and bots play every size of room.
import assert from 'node:assert';
import * as G from '../js/games/lob.js';
import { W, KINDS, WEAPONS, BOARDS, PTS, ROOF, P as PLAN, rng, build, has, slots, add, remove, pickSlot, go, hit, handAt, armAt, ruined, preview, volley, copy, enc, dec, worldX } from '../js/games/lob-sim.js';
Math.random = rng(30);   // the same games every run: the averages below would now and then miss by chance
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), B = k => ({ ...BOARDS[k] });
const allHeld = f => hit(copy(f), 'ice', -50, 99).gone.length === 0;

// Forts: on their own side, standing by themselves, the same after a trip to a phone.
for (const t of [0, 1]) {
  assert.ok(PLAN.x0 >= 2 && PLAN.x0 + (PLAN.w + 2) * PLAN.u < 46); const f = build(t); go(f, 'x', ROOF); assert.equal(enc(dec(enc(f))), enc(f)); assert.deepEqual(f.box, [0, 1, 2, 3]);
  for (let k = 0; k < G.EXTRA * 2; k++) { const q = pickSlot(f, Math.random); assert.ok(q && add(f, ...q), 'room for every block'); assert.ok(allHeld(f), 'a block goes only where it stands'); }
  assert.ok(!add(f, 2, 1), 'never inside a room'); assert.ok(!add(f, 30, 0)); assert.ok(f.crew.every(m => worldX(f, m.c) > 0 && worldX(f, m.c) < W));
}
// Knock out the bottom and the top comes down, with the people and the weapons in it.
{ const f = build(0); go(f, 'a', 3); const n0 = f.cells.size, r = hit(f, 'splat', 8.5, 0.8); assert.ok(r.gone.some(q => !q.b && q.r > 3), 'blocks far above fall too'); assert.equal(n0 - f.cells.size, r.gone.length);
  for (const c of [8, 4.5]) for (const y of [0.5, 3.2]) hit(f, 'splat', c, y); assert.equal(f.crew[0].r, 0, 'the floor went, so they are on the snow'); assert.ok(!f.box.includes(3), 'and the weapon up there is buried'); }
{ const f = build(0), a = armAt(1), r = hit(f, 'ice', a.c, a.r * 0.8 + 0.6); assert.ok(r.open.includes(1)); assert.ok(!f.box.includes(1)); f.box = []; assert.ok(ruined(f), 'no weapon left: it goes down'); assert.ok(!ruined(build(1))); }
{ const f = build(0); add(f, PLAN.w, 0); add(f, PLAN.w, 1); assert.ok(remove(f, PLAN.w, 1)); assert.ok(!remove(f, 0, 0), 'only added blocks come back out'); }

// The dotted line is the real throw for every weapon on every battlefield, and never shows the landing. Same throws, same damage.
for (const k in BOARDS) for (const w in WEAPONS) {
  const F = [build(0), build(1)], m = { pid: 'a', side: 0, k: w, from: ROOF, dx: 0.5, dy: k === 'moon' ? 0.3 : 0.35, at: 0 }, q = volley(F.map(copy), [m], B(k)), pts = q.shots[0].pts, d = preview(handAt(F[0], ROOF), m.dx, m.dy, w, B(k));
  assert.ok(d.slice(0, 11).every(([x, y]) => { for (let i = 0; i < pts.length; i += 2) if (Math.hypot(pts[i] / 10 - x, pts[i + 1] / 10 - y) < 1.6) return true; return w === 'pop'; }), `${w} on ${k}: the line is where it goes`);
  assert.deepEqual(volley(F.map(copy), [m], B(k)), q); assert.ok(q.ms < 9000); assert.equal(volley(F.map(copy), [{ ...m, dx: 0.02, dy: 0.5 }], B(k)).bangs.filter(b => b.side === 0).length, 0, 'your own fort is safe from you');
}
// What makes each one different: the Bouncer lands twice, the Triple is three, the Popper bursts, rings triple or grow.
{ const V = (k, more = {}, ring) => volley([build(0), build(1)], [{ pid: 'a', side: 0, k, from: ROOF, dx: 0.62, dy: 0.45, at: 0, ...more }], { ...B('day'), ring }); assert.equal(V('triple').shots.length, 3); assert.equal(V('pop').shots.length, 5); assert.ok(V('bounce').bangs.length === 2);
  const q = V('splat').shots[0].pts, i = 20, ring = { x: q[i] / 10, y: q[i + 1] / 10, r: 5 }; assert.equal(V('splat', {}, { ...ring, kind: 'x3' }).shots.length, 3); const big = V('splat', {}, { ...ring, kind: 'big' }); assert.ok(big.shots[0].s > 1.4 && big.rings.length === 1);
  assert.ok(volley([build(0), build(1)], [{ pid: 'a', side: 0, k: 'splat', from: ROOF, dx: 0.4, dy: 0.9, at: 0 }], B('cave')).bangs[0].up, 'the cave has a roof'); }

// Who meets whom: somebody new each time where that can be done, and with an odd number one battle is two against one, never the same one.
for (let n = 2; n <= 12; n++) for (let g = 0; g < 12; g++) {
  const s = G.setup(P(n), Math.random), met = new Set(), alone = []; let again = 0;
  while (s.phase !== 'over') { if (s.phase === 'site') { const all = s.bt.flatMap(b => b.on.flat()); assert.equal(new Set(all).size, n, 'everybody has a battle'); assert.equal(all.length, n); assert.equal(s.bt.filter(b => b.on[0].length > 1).length, n % 2); assert.ok(s.bt.every(b => b.on[1].length === 1));
      for (const b of s.bt) { if (b.on[0].length > 1) alone.push(b.on[1][0]); for (const p of b.on[0]) { const k = [p, b.on[1][0]].sort().join(); if (met.has(k) && s.rd < s.rounds - 1) again++; met.add(k); } } }
    s.players.forEach((p, i) => { s.scores[p.pid] += (i * 37) % 11; }); G.hostAct(s, 'next', 1e6); }
  if (n > 3) assert.equal(again, 0, `${n}: no rival twice before the last battle`); assert.equal(new Set(alone).size, alone.length, `${n}: a different one alone each time`);
}
// The last battle goes by points.
{ const s = G.setup(P(6), Math.random); while (s.rd < 2) G.hostAct(s, 'next', 1e6); const z = G.setup(P(6), Math.random); z.rd = 1; z.turn = 3; z.phase = 'result'; z.players.forEach((p, i) => { z.scores[p.pid] = i * 100; }); G.hostAct(z, 'next', 1e6); assert.deepEqual(z.bt.map(b => b.on.flat().sort().join()), ['bot-4,bot-5', 'bot-2,bot-3', 'bot-0,bot-1']); }

// Whole bot games at every room size, short and long.
const byKind = {}, sum = {}, solo = [], pals = []; let ko = 0, battles = 0;
for (let g = 0; g < 33; g++) {
  const n = 2 + (g % 11), ps = P(n), s = G.setup(ps, Math.random, null, { short: g % 3 === 0 }); let t = Date.now(), k = 0;
  while (s.phase !== 'over' && k++ < 200) {
    assert.notEqual(s.phase, 'intro');   // the shell's Ready screen has that name: phones would show Start again
    if (s.phase === 'build') { for (const b of s.bt) assert.equal(...b.on.map(l => l.reduce((m, p) => m + s.blk[p], 0)), 'as many blocks each side'); for (let i = 0; i < 40; i++) for (const p of ps) { const m = G.botAct(G.phoneView(s, p.pid)); if (m) G.act(s, p.pid, m, t); } assert.ok(Object.values(s.blk).every(q => !q), 'all of them up'); assert.ok(s.deadline <= t + G.TIMES.allIn, 'everyone ready: on we go'); for (const b of s.bt) assert.deepEqual([...b.arms[0]].sort(), [...b.arms[1]].sort(), 'the same weapons'); }
    if (s.phase === 'aim') { for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); assert.ok(a, 'a bot always throws, frozen or not'); G.act(s, p.pid, a, t); assert.ok(s.lock[p.pid], 'and it counts'); } assert.ok(s.deadline <= t + G.TIMES.allIn, 'everyone locked in: off they go'); }
    if (s.phase === 'go') { assert.ok(s.deadline - t < 13000, 'a turn stays short'); const v = JSON.parse(JSON.stringify(G.tvView(s)));
      s.bt.forEach((b, i) => { const c = [0, 1].map(q => b.go.shots.filter(z => z.side === q && !z.kid).length); assert.equal(c[0], c[1], 'as many throws each side'); const F = v.bt[i].f.map(dec); for (const z of v.bt[i].go.bangs) if (z.side !== undefined) { const r = hit(F[z.side], z.k, z.c, z.h, z.s); assert.deepEqual(r.open, z.open || []); assert.equal(r.gone.length, z.n); assert.deepEqual(r.fell, z.fell); }
        F.forEach((f, q) => assert.deepEqual([...f.cells.keys()].sort(), [...dec(s.bt[i].f[q]).cells.keys()].sort(), 'what the TV plays is what happened')); assert.ok(F.every(allHeld), 'nothing left hanging in the air'); }); }
    if (s.phase === 'result') { assert.equal(s.res.length, n); for (const r of s.res) { if (r.k !== 'giant') { byKind[r.k] = (byKind[r.k] || 0) + r.got; sum[r.k] = (sum[r.k] || 0) + 1; } const b = s.bt.find(z => z.on.flat().includes(r.pid)); if (b.on[0].length > 1) (b.on[1][0] === r.pid ? solo : pals).push(r.got); } if (s.turn === G.TURNS - 1) for (const b of s.bt) { battles++; ko += b.ko[0] + b.ko[1]; assert.ok([0, 1, 2].includes(b.won)); } }
    ps.forEach(p => { const v = G.phoneView(s, p.pid); assert.ok(JSON.stringify(v).length < 2200, 'small enough to send'); G.phoneHelp(v); }); const v = JSON.parse(JSON.stringify(G.tvView(s))); assert.equal(typeof G.narration(s), 'string'); G.cue(s); if (s.phase !== 'over') assert.ok(G.headline(v)); G.moments(v);
    assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'the game can be saved'); t = Math.max(t + 1, s.deadline); G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); G.endAwards(s); G.reelPicks(s); assert.equal(G.phoneView(s, 'nobody').phase, 'spectate'); assert.ok(G.tvView(s).win);
}
const pay = Object.fromEntries(Object.keys(byKind).map(k => [k, Math.round(byKind[k] / sum[k])])), av = l => l.reduce((a, b) => a + b, 0) / l.length, V = Object.values(pay);
assert.equal(V.length, KINDS.length + 1, 'every weapon gets used'); assert.ok(Math.max(...V) < Math.min(...V) * 2.6, `no weapon is the only sensible one (${JSON.stringify(pay)})`);
assert.ok(av(solo) < av(pals) * 1.35 && av(solo) > av(pals) * 0.7, `alone against two comes out even (${av(solo).toFixed(0)} against ${av(pals).toFixed(0)})`); assert.ok(ko / battles > 1 && ko / battles < 4, 'forts go down, but not every throw');

// Setting up by hand: tap a square, tap it again, swap two weapons, say you're ready.
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps, () => 0.5); let t = 1e6; G.hostAct(s, 'next', t); assert.equal(s.phase, 'build');
const b = s.bt[0], [[x, y], [z]] = b.on, pv = p => G.phoneView(s, p), at = (p, a) => G.act(s, p, { n: 0, ...a }, t), q0 = slots(dec(b.f[1]))[0]; assert.deepEqual([s.blk[x], s.blk[y], s.blk[z]], [2, 2, 4], 'two who share a fort share the blocks');
at(z, { type: 'block', c: q0[0], r: q0[1] }); assert.equal(s.blk[z], 3); assert.ok(has(dec(b.f[1]), ...q0)); at(z, { type: 'block', c: q0[0], r: q0[1] }); assert.equal(s.blk[z], 4, 'tap your own block to take it back');
at(z, { type: 'block', c: 2, r: 0 }); at(z, { type: 'block', c: 'x', r: 0 }); at('zz', { type: 'block', c: q0[0], r: q0[1] }); G.act(s, z, { type: 'block', n: 3, c: q0[0], r: q0[1] }, t); assert.equal(s.blk[z], 4, 'nonsense changes nothing');
const was = [...b.arms[1]]; at(z, { type: 'swap', i: 0, j: 3 }); assert.deepEqual(b.arms[1], [was[3], was[1], was[2], was[0]]); at(z, { type: 'swap', i: 0, j: 9 }); assert.deepEqual(b.arms[1], [was[3], was[1], was[2], was[0]]); assert.deepEqual(b.arms[0], was, 'only your own');
at(z, { type: 'fill' }); assert.equal(s.blk[z], 0); at(z, { type: 'back' }); assert.equal(s.blk[z], 1); at(z, { type: 'done' }); assert.ok(!s.blk[z] && pv(z).ok && G.phoneHelp(pv(z)).wait); G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim'); assert.equal(dec(b.f[0]).full, dec(b.f[1]).full, 'blocks nobody placed go up by themselves'); assert.deepEqual(G.tvView(s).bt[0].left, [100, 100]);
// Aiming: secret, one lane for live aim, nonsense ignored.
const move = (p, m) => G.act(s, p, { type: 'move', n: 0, from: ROOF, ...m }, t), views = () => JSON.stringify([G.tvView(s), ...[x, y, z].map(pv)]), say = views();
assert.equal(G.liveAct(s, z, { type: 'move', n: 0, from: 2, x: -0.7, y: 0.4 }), true, 'aiming takes the fast lane'); assert.equal(views(), say, 'aim that is not locked in shows nowhere'); assert.equal(s.mv[z].k, b.arms[1][2]);
move(z, { x: -0.5, y: 0.5, from: 1, lock: 1 }); assert.ok(pv(z).lock && pv(z).mv); assert.ok(!/"mv"/.test(JSON.stringify([G.tvView(s), pv(x)])), 'nobody else sees a locked throw'); move(z, { x: 0.5, y: 0.5 }); assert.equal(s.mv[z].dx, -0.5, 'locked is locked'); G.act(s, z, { type: 'undo', n: 0 }, t); assert.ok(!s.lock[z] && s.mv[z]);
move(x, { x: 9, y: 0 }); assert.equal(s.mv[x].dx, 1, 'full power at most'); s.mv[x] = s.start[x]; move(x, { x: 'x', y: 0 }); move(x, { x: 0.01, y: 0 }); move(x, { from: 7, x: 0.5, y: 0.5 }); G.act(s, x, { type: 'move', n: 3, from: ROOF, x: 0.5, y: 0.5 }, t); assert.equal(s.mv[x], s.start[x], 'nonsense, a dropped thumb and another turn are ignored');
// Time runs out: everybody still throws, the one alone twice. The weapon fired rests a turn. Points are shared out in halves.
const rest = s.mv[z].from; G.tick(s, s.deadline); assert.equal(s.phase, 'go'); assert.equal(b.go.shots.filter(q => !q.kid && q.pid === z).length % 2, 0); assert.ok(pv(x).did && pv(x).auto);
const due = [0, 1].map(q => b.go.bangs.reduce((n, k) => n + (b.go.shots[k.i].side !== q ? 0 : k.n * PTS.block + new Set([...k.bonk, ...k.fell]).size * PTS.person + (k.open?.length || 0) * PTS.weapon), 0)); G.hostAct(s, 'next', t); const down = b.down; if (s.phase === 'best') G.hostAct(s, 'next', t); assert.equal(s.phase, 'result', 'one battle needs no replay');
assert.equal(s.scores[x], s.scores[y], 'the two score alike'); assert.ok(Math.abs(s.scores[z] - (due[1] + down[0] * PTS.down) / 2) <= 1); assert.ok(Math.abs(s.scores[x] - (due[0] + down[1] * PTS.down) / 2) <= 1);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim'); if (!down[1]) { assert.notEqual(pv(z).has[rest], 'ok', 'reloading, or buried'); assert.equal(s.mv[z].from, ROOF, 'so the loaded aim is thrown by hand'); G.act(s, z, { type: 'move', n: 1, from: rest, x: -0.3, y: 0.3 }, t); assert.equal(s.mv[z].from, ROOF); }
// A fort that goes down pays 200, and the next throw starts at a new one. Frozen players lose the line, not the throw.
{ const q = G.setup(P(2), Math.random); G.hostAct(q, 'next', t); G.hostAct(q, 'next', t); const b = q.bt[0], [me, foe] = b.on.flat(), f = dec(b.f[1]); f.box = []; G.hostAct(q, 'next', t); b.f[1] = enc(f); b.go = { ms: 500, rings: [], shots: [{ pid: me, side: 0, k: 'ice', at: 0, end: 0.4, s: 1, pts: [0, 0] }], bangs: [{ t: 0.4, i: 0, k: 'ice', side: 1, c: 5, h: 1, s: 1, n: 2, bonk: [foe], fell: [], open: [3] }] };
  G.hostAct(q, 'next', t); assert.equal(q.scores[me], 20 + PTS.person + PTS.weapon + PTS.down); assert.deepEqual(b.ko, [1, 0]); assert.match(G.headline(G.tvView(q)), /fort down/); assert.ok(G.phoneView(q, me).down && G.phoneView(q, foe).mine); G.hostAct(q, 'next', t); const v = G.phoneView(q, foe); assert.equal(dec(b.f[1]).box.length, 4); assert.ok(v.cold && !v.last); G.act(q, foe, { type: 'move', n: 1, from: 0, x: -0.5, y: 0.5, lock: 1 }, t); assert.ok(q.lock[foe]);
  while (!(q.phase === 'result' && q.turn === 3)) { b.ko = [5, 0]; G.hostAct(q, 'next', t); } assert.equal(b.won, 0); assert.equal(q.res.find(r => r.pid === me).win, PTS.win); }
// The very last throw is a giant snowball each.
{ const q = G.setup(P(5), Math.random); while (!(q.phase === 'aim' && q.rd === 2 && q.turn === 3)) { assert.ok(!G.tvView(q).final || q.phase !== 'aim'); G.hostAct(q, 'next', t); } assert.ok(G.phoneView(q, 'bot-1').giant && !G.tvView(q).board.ring); G.act(q, 'bot-1', { type: 'move', n: 11, from: 2, x: 0.5, y: 0.5, lock: 1 }, t); G.hostAct(q, 'next', t); assert.ok(q.bt.every(b => b.go.shots.every(z => z.k === 'giant'))); }
// Never aiming pays nothing to speak of.
{ let idle = 0, rest = 0; for (let g = 0; g < 16; g++) { const z = G.setup(P(4), Math.random); while (z.phase !== 'over') { if (z.phase === 'aim') z.players.forEach((p, i) => i && G.act(z, p.pid, G.botAct(G.phoneView(z, p.pid)), t)); if (z.phase === 'result') for (const r of z.res) if (r.pid === 'bot-0') idle += r.got; else rest += r.got / 3; G.hostAct(z, 'next', t); } } assert.ok(idle < rest * 0.15, `never aiming pays nothing (${idle} of ${rest})`); }
// Somebody joining at any point waits for the next battle, gets a rival there, and the game still finishes.
for (let stop = 0; stop < 9; stop++) { const z = G.setup(P(5), Math.random); for (let i = 0; i < stop; i++) G.hostAct(z, 'next', t); G.addPlayer(z, { pid: 'z', name: 'Z' }); assert.equal(G.phoneView(z, 'z').phase, 'wait'); assert.ok(G.phoneHelp(G.phoneView(z, 'z'))); G.act(z, 'z', { type: 'move', n: 0, from: ROOF, x: 1, y: 0 }, t); JSON.stringify(G.tvView(z)); let met = false; for (let i = 0; i < 90 && z.phase !== 'over'; i++) { met ||= !!G.phoneView(z, 'z').foes; G.hostAct(z, 'next', t); } assert.ok(met); assert.equal(z.phase, 'over'); }
for (const n of [1, 2, 3, 4, 5, 6]) { const l = G.tiles(n); assert.equal(l.length, n); assert.ok(l.every(q => q.x >= -1 && q.x + q.w <= 1501 && q.y >= 60 && q.y + q.h <= 801)); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion|Lob Squad/.test(l), l);
console.log('ok lob', 'points a throw', Object.entries(pay).map(q => q.join(' ')).join(', '), '· forts down a battle', (ko / battles).toFixed(1), '· alone', av(solo).toFixed(0), 'against two', av(pals).toFixed(0));
