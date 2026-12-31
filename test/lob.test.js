// Lob Squad rules: two even teams, blocks go where they can stand, what nothing holds up falls, people drop but nobody is
// ever out, both sides get the same blocks and throws, the TV's own forts end up like the game's, and bots play every size.
import assert from 'node:assert';
import * as G from '../js/games/lob.js';
import { W, KINDS, PTS, SLIDE, chestAt, giantHand, rng, plan, build, has, slots, add, remove, pickSlot, crew, hit, handOf, preview, volley, copy, enc, dec, worldX } from '../js/games/lob-sim.js';
Math.random = rng(30);   // the same games every run: the averages below would now and then miss by chance
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), side = (s, t) => s.players.filter(p => s.teamOf[p.pid] === t);
const allHeld = f => { const g = copy(f); return hit(g, 'ice', -50, 99).gone.length === 0; };

// Forts: a room each, on the field, clear of the other one, standing by themselves, the same after a trip to a phone.
for (let n = 1; n <= 6; n++) for (const t of [0, 1]) {
  const p = plan(n), f = build(n, t); assert.equal(p.rooms.length, n); assert.ok(p.x0 >= 2 && p.x0 + (p.w + 2) * p.u < 45, `${n} rooms keep to their own side`);
  crew(f, Array.from({ length: n }, (_, i) => 'x' + i)); assert.equal(new Set(f.crew.map(m => m.t + '.' + m.r)).size, n); assert.equal(enc(dec(enc(f))), enc(f));
  let k = 0; while (k < p.per * n) { const q = pickSlot(f, Math.random); assert.ok(q, 'room for every block'); assert.ok(add(f, ...q)); k++; const before = f.cells.size; hit(f, 'ice', -50, 99); assert.equal(f.cells.size, before, 'a block goes only where it stands'); }
  assert.ok(!add(f, 2, 1), 'never inside a room'); assert.ok(!add(f, 30, 0)); assert.ok(f.crew.every(m => worldX(f, m.c) > 0 && worldX(f, m.c) < W));
}
// Knock out the bottom and the top comes down, with the people in it.
{ const f = build(2, 0); crew(f, ['a', 'b']); const up = f.crew.find(m => m.r === 4), n0 = f.cells.size, r = hit(f, 'splat', 5, 0.8); assert.ok(r.gone.some(q => !q.b && q.r > 3), 'blocks far above fall too'); assert.equal(n0 - f.cells.size, r.gone.length);
  for (const c of [1, 0.2]) for (const y of [0.5, 3.2]) hit(f, 'splat', c, y); hit(f, 'splat', 3, 3); assert.equal(up.r, 0, 'the floor went, so they are on the snow'); assert.equal(f.crew.length, 2, 'and still in it'); assert.ok(Math.abs(f.crew[0].c - f.crew[1].c) > 1, 'side by side, not on top of each other'); }
{ const f = build(1, 0); add(f, 5, 0); add(f, 5, 1); assert.ok(!remove(f, 4, 0), 'only added blocks come back out'); assert.ok(remove(f, 5, 1)); assert.ok(has(f, 5, 0)); }
// Ice stands up to a Big Splat, and not to an Ice Ball.
{ const mk = () => { const f = build(1, 0); for (let r = 0; r < 4; r++) { add(f, 5, r); } return f; }, n = k => hit(mk(), k, 5.9, 1.2).gone.filter(q => q.b && q.t === 'i').length; assert.ok(n('ice') > n('splat')); }

// The dotted line is the real throw, and stops half way. The same throws do the same damage.
{ const F = [build(2, 0), build(2, 1)]; crew(F[0], ['a']); crew(F[1], ['b']); const m = { pid: 'a', side: 0, k: 'ice', dx: 0.5, dy: 0.6, at: 0 }, q = volley(F.map(copy), [m]), d = preview(handOf(F[0], 'a'), 0.5, 0.6), pts = q.shots[0].pts;
  assert.ok(d.every(([x, y]) => { for (let i = 0; i < pts.length; i += 2) if (Math.hypot(pts[i] / 10 - x, pts[i + 1] / 10 - y) < 1.4) return true; return false; }), 'the line is where it goes'); assert.ok(d.at(-1)[0] < q.bangs[0].x * 0.8, 'and never shows the landing');
  assert.deepEqual(volley(F.map(copy), [m]), q); assert.equal(volley(F.map(copy), [{ ...m, dx: 0.02, dy: 0.9 }]).bangs.reduce((n, b) => n + b.n, 0), 0, 'your own fort is safe from you');
  let two = 0; for (let p = 0.3; p < 1; p += 0.02) two = Math.max(two, volley(F.map(copy), [{ ...m, k: 'bounce', dx: Math.cos(0.7) * p, dy: Math.sin(0.7) * p }]).bangs.length); assert.equal(two, 2, 'the Bouncer lands twice'); }

// Chests: one a room, opened by a snowball or by the floor going. The crown pays once, and then the others go.
{ const f = build(2, 0); crew(f, ['a', 'b']); assert.deepEqual(f.box, [0, 1]); assert.deepEqual(dec(enc(f)).box, [0, 1]); const g = copy(f); assert.deepEqual(hit(g, 'splat', chestAt(f, 1).c, chestAt(f, 1).r * 0.8 + 0.5).open.includes(1), true); assert.ok(!g.box.includes(1)); assert.deepEqual(f.box, [0, 1], 'a copy is a copy'); assert.deepEqual(hit(copy(f), 'ice', -50, 99).open, []); }
// Avalanche: teammates on the same spot; not one player's two, not the other team's.
{ const F = () => { const l = [build(4, 0), build(4, 1)]; crew(l[0], ['a', 'b']); crew(l[1], ['c', 'd']); return l; }, m = (pid, dx, dy, at = 0) => ({ pid, side: 0, k: 'splat', dx, dy, at }); let made = 0, slid = 0, plain = 0; const n = g => g.bangs.reduce((q, b) => q + b.n, 0);
  for (let p = 0.6; p < 1; p += 0.02) { const A = m('a', p * 0.8, p * 0.6), one = volley(F(), [A]).bangs[0]; if (!one?.n) continue; let B = null, low = 9;   // b aims for where a's came down
    for (let a = 0.2; a < 1.2; a += 0.02) for (let q = 0.5; q < 1; q += 0.02) { const z = volley(F(), [m('b', Math.cos(a) * q, Math.sin(a) * q)]).bangs[0], d = z?.side ? Math.hypot(z.x - one.x, z.y - one.y) : 9; if (d < low) { low = d; B = m('b', Math.cos(a) * q, Math.sin(a) * q); } }
    const pal = volley(F(), [A, B]), b = pal.bangs.find(z => z.pal !== undefined); assert.ok(volley(F(), [A, { ...A, at: 0.3 }]).bangs.every(z => z.pal === undefined), 'not by yourself'); if (low < 1 && b) { made++; assert.notEqual(b.i, b.pal); slid += n(pal); plain += n(volley(F(), [A])); } }
  assert.ok(made > 5 && slid > plain * 1.4, `an avalanche takes a lot more than one throw (${slid} blocks against ${plain}, ${made} times)`); assert.ok(SLIDE.r > 1.7); }
// Whole bot games at every room size, short and long.
const byKind = {}, sum = {}, end = [], found = [], giants = [], slides = [0, 0];
for (let g = 0; g < 40; g++) {
  const n = 3 + (g % 10), ps = P(n), s = G.setup(ps, Math.random, null, { short: g % 3 === 0 }); let t = Date.now(), k = 0;
  assert.ok(Math.abs(side(s, 0).length - side(s, 1).length) < 2, 'even teams');
  while (s.phase !== 'over' && k++ < 100) {
    assert.notEqual(s.phase, 'intro');   // the shell's Ready screen has that name: phones would show Start again
    if (s.phase === 'build') { const a = [0, 1].map(q => side(s, q).reduce((m, p) => m + s.blk[p.pid], 0)); assert.equal(a[0], a[1], 'as many blocks each side'); for (let i = 0; i < 12; i++) for (const p of ps) { const m = G.botAct(G.phoneView(s, p.pid)); if (m) G.act(s, p.pid, m, t); } assert.ok(Object.values(s.blk).every(q => !q), 'all of them up'); assert.ok(s.deadline <= t + G.TIMES.built); }
    if (s.phase === 'aim') { for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); assert.ok(a, 'a bot always throws, frozen or not'); G.act(s, p.pid, a, t); assert.ok(s.lock[p.pid], 'and it counts'); } assert.ok(s.deadline <= t + G.TIMES.allIn, 'everyone locked in: off they go'); }
    if (s.phase === 'go') {
      const c = [0, 1].map(q => s.go.shots.filter(z => z.side === q).length); assert.equal(c[0], c[1], 'as many throws each side'); assert.ok(s.deadline - t < 13000, 'a turn stays short');
      const F = G.tvView(s).f.map(dec); for (const b of JSON.parse(JSON.stringify(s.go.bangs))) if (b.side !== undefined) { const r = hit(F[b.side], b.k, b.c, b.h, b.pal !== undefined ? 1 : 0); assert.deepEqual(r.open, b.open || []); assert.equal(r.gone.length, b.n); assert.deepEqual(r.fell, b.fell); if (b.crown !== undefined) F[b.side].box = []; }
      F.forEach((f, q) => assert.deepEqual([...f.cells.keys()].sort(), [...dec(s.f[q]).cells.keys()].sort(), 'what the TV plays is what happened')); assert.ok(F.every(allHeld), 'nothing left hanging in the air');
    }
    if (s.phase === 'go') { assert.ok(!s.go.bangs.some(b => b.crown !== undefined && s.gone[b.side]), 'a crown is found once'); const view = JSON.stringify(ps.map(p => G.phoneView(s, p.pid))); assert.ok(!/"crown"/.test(view)); if (!G.tvView(s).final) { slides[0] += s.go.bangs.filter(b => b.pal !== undefined).length; slides[1]++; } }
    if (s.phase === 'result') { const last = G.tvView(s).final; for (const r of s.res) if (last) giants.push(r.got); else { byKind[r.k] = (byKind[r.k] || 0) + r.got; sum[r.k] = (sum[r.k] || 0) + 1; } if (s.turn === (s.rd === s.rounds - 1 ? 2 : 3)) { found.push(...s.gone); end.push(...G.tvView(s).left); assert.equal(G.tvView(s).safe.length, 2); } assert.equal([0, 1].reduce((m, q) => m + dec(s.f[q]).crew.length, 0), n, 'nobody is ever out'); }
    ps.forEach(p => { const v = G.phoneView(s, p.pid); assert.ok(JSON.stringify(v).length < 1800, 'small enough to send'); G.phoneHelp(v); }); const v = JSON.parse(JSON.stringify(G.tvView(s))); assert.equal(typeof G.narration(s), 'string'); G.cue(s); if (s.phase !== 'over') assert.ok(G.headline(v)); G.moments(v);
    assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'the game can be saved'); t = Math.max(t + 1, s.deadline); G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); const v = G.tvView(s); v.teams.forEach((q, i) => assert.equal(q.score, side(s, i).reduce((m, p) => m + s.scores[p.pid], 0))); G.endAwards(s); assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
const pay = KINDS.map(k => Math.round(byKind[k] / sum[k])), av = end.reduce((a, b) => a + b, 0) / end.length;
assert.ok(Math.max(...pay) < Math.min(...pay) * 1.9, `no snowball is the only sensible one (${pay})`); assert.ok(av > 6 && av < 40, `forts end up mostly down, seldom gone (${av.toFixed(0)}%)`);

// The sides people picked stand, unless they are lopsided; then somebody crosses over, a bot first.
{ const ps = [...'abcdef'].map(p => ({ pid: p, name: p })), pick = m => ({ teams: Object.fromEntries(ps.map((p, i) => [p.pid, +m[i]])), teamNames: ['Couch Potatoes', null] });
  const s = G.setup(ps, Math.random, null, pick('001011')); assert.equal(ps.map(p => s.teamOf[p.pid]).join(''), '001011'); assert.deepEqual(G.tvView(s).teams.map(t => t.name), ['Couch Potatoes', 'Team Moon']);
  assert.equal(side(G.setup(ps, Math.random, null, pick('000001')), 0).length, 3); const b = G.setup([{ pid: 'bot-1', name: 'x' }, { pid: 'a', name: 'a' }, { pid: 'b', name: 'b' }, { pid: 'c', name: 'c' }], Math.random, null, { teams: { 'bot-1': 0, a: 0, b: 0, c: 1 } }); assert.equal(b.teamOf['bot-1'], 1); }

// One turn by hand: two against one.
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps, () => 0.5, null, { teams: { a: 0, b: 1, c: 1 } }); let t = 1e6;
G.hostAct(s, 'next', t); assert.equal(s.phase, 'build'); assert.equal(s.blk.a, 8, 'one against two gets both shares'); assert.equal(s.blk.b, 4);
const at = (pid, a) => G.act(s, pid, { n: 0, ...a }, t), q0 = slots(dec(s.f[0]))[0];
at('a', { type: 'block', c: q0[0], r: q0[1] }); assert.equal(s.blk.a, 7); assert.ok(has(dec(s.f[0]), ...q0)); at('a', { type: 'block', c: q0[0], r: q0[1] }); assert.equal(s.blk.a, 8, 'tap your own block to take it back');
at('a', { type: 'block', c: 2, r: 0 }); at('a', { type: 'block', c: 'x', r: 0 }); at('zz', { type: 'block', c: q0[0], r: q0[1] }); G.act(s, 'a', { type: 'block', n: 3, c: q0[0], r: q0[1] }, t); assert.equal(s.blk.a, 8, 'nonsense changes nothing');
at('b', { type: 'fill' }); assert.equal(s.blk.b, 0); at('b', { type: 'back' }); assert.equal(s.blk.b, 1); G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim'); assert.ok(dec(s.f[0]).full === dec(s.f[1]).full, 'blocks nobody placed go up by themselves'); assert.deepEqual(G.tvView(s).left, [100, 100]);
const move = (pid, m) => G.act(s, pid, { type: 'move', n: 0, k: 'ice', ...m }, t), views = () => JSON.stringify([G.tvView(s), G.phoneView(s, 'a'), G.phoneView(s, 'b')]), say = views();
assert.equal(G.liveAct(s, 'a', { type: 'move', n: 0, k: 'splat', x: 0.7, y: 0.4 }), true, 'aiming takes the fast lane'); assert.equal(views(), say, 'aim that is not locked in shows nowhere');
move('a', { x: 0.5, y: 0.5, lock: 1 }); assert.ok(G.phoneView(s, 'a').lock && G.phoneView(s, 'a').mv); assert.ok(!/"mv"/.test(JSON.stringify([G.tvView(s), G.phoneView(s, 'b')])), 'nobody else sees a locked throw');
move('a', { x: -0.5, y: 0.5 }); assert.equal(s.mv.a.dx, 0.5, 'locked is locked'); G.act(s, 'a', { type: 'undo', n: 0 }, t); assert.ok(!s.lock.a && s.mv.a);
move('b', { x: 9, y: 0 }); assert.equal(s.mv.b.dx, 1, 'full power at most'); s.mv.b = s.start.b; move('b', { x: 'x', y: 0 }); move('b', { x: 0.01, y: 0 }); move('b', { k: 'rock', x: 0.5, y: 0.5 }); G.act(s, 'b', { type: 'move', n: 3, k: 'ice', x: 0.5, y: 0.5 }, t); assert.equal(s.mv.b, s.start.b, 'nonsense, a dropped thumb and another turn are ignored');
// Make a's ice ball hit somebody for sure, then score it by hand.
let sure = null; for (let p = 0.3; p <= 1 && !sure; p += 0.004) for (let a = 0.1; a < 1.4 && !sure; a += 0.03) { const m = { k: 'ice', dx: Math.cos(a) * p, dy: Math.sin(a) * p }, F = s.f.map(dec); if (volley(F, [0, 1].map(i => ({ pid: 'a', side: 0, k: 'ice', dx: m.dx * (1 - i * 0.06), dy: m.dy * (1 - i * 0.06), at: i * 0.4 }))).bangs.some(b => b.bonk.length)) sure = m; }
s.mv.a = sure; G.tick(s, s.deadline); assert.equal(s.phase, 'go'); assert.equal(s.go.shots.length, 4, 'nobody pressed Throw and everybody still throws, the one alone twice'); assert.ok(G.phoneView(s, 'b').did && G.phoneView(s, 'b').auto); assert.equal(G.tvView(s).left[1], 100, 'the TV starts from the fort as it was');
const mine = s.go.bangs.filter(b => s.go.shots[b.i].pid === 'a'), due = mine.reduce((n, b) => n + b.n * PTS.block + b.bonk.length * PTS.ice + b.fell.filter(p => !b.bonk.includes(p)).length * PTS.person, 0);
G.hostAct(s, 'next', t); assert.equal(s.scores.a, due); const cold = Object.keys(s.cold)[0]; assert.ok(cold && G.phoneView(s, cold).ice.includes('A')); assert.equal(s.scores.b, 0, 'the aim nobody touched lands between the forts');
G.hostAct(s, 'next', t); assert.equal(s.phase, 'aim'); const v = G.phoneView(s, cold); assert.ok(v.cold && !v.last, 'frozen: no line to go by'); assert.equal(G.phoneView(s, 'a').last.length, 2, 'the others see where their last one came down'); assert.deepEqual([s.mv.a, G.phoneView(s, 'a').start[0]], [sure, 'ice'], 'the last aim is loaded again, for real');
G.act(s, cold, { type: 'move', n: 1, k: 'splat', x: 0.5, y: 0.5, lock: 1 }, t); assert.ok(s.lock[cold], 'but a frozen player throws like anyone');
// Avalanche and crown points: both halves of an avalanche score all of it, the crown pays whoever opened its chest, once.
{ const z = G.setup(ps, () => 0.5, null, { teams: { a: 0, b: 1, c: 1 } }); G.hostAct(z, 'next', t); G.hostAct(z, 'next', t); z.phase = 'go'; z.crown = [1, 0]; const sh = (pid, sd) => ({ pid, side: sd, k: 'splat', pts: [0, 0] });
  z.go = { ms: 1000, shots: [sh('a', 0), sh('b', 1), sh('c', 1)], bangs: [{ t: 1, i: 1, side: 0, c: 5, h: 1, n: 3, bonk: [], fell: [] }, { t: 1.2, i: 2, side: 0, c: 5, h: 1, n: 10, bonk: ['a'], fell: [], open: [0, 1], crown: 1, pal: 1 }] };
  assert.equal(z.gone[0], 0); G.hostAct(z, 'next', t); assert.equal(z.scores.c, 100 + PTS.person + PTS.crown); assert.equal(z.scores.b, 30 + 100 + PTS.person); assert.deepEqual(z.gone, [1, 0]); const v = G.tvView(z), pv = p => G.phoneView(z, p); assert.deepEqual(v.crowns, [0, 1]); assert.match(G.headline(v), /C found the crown/); assert.ok(pv('c').crown && pv('c').pal === 'B' && pv('b').pal === 'C' && pv('a').lost); }
// Hiding the crown: anybody on the team, only while building, and only their own team is told where.
{ const z = G.setup(ps, () => 0.5, null, { teams: { a: 0, b: 1, c: 1 } }); G.hostAct(z, 'next', t); z.crown = [0, 0]; G.act(z, 'c', { type: 'crown', n: 0, i: 1 }, t); assert.deepEqual(z.crown, [0, 1]); for (const i of [7, -1, 'x', null]) G.act(z, 'c', { type: 'crown', n: 0, i }, t); assert.equal(z.crown[1], 1); assert.equal(G.phoneView(z, 'b').crown, 1); assert.equal(G.phoneView(z, 'a').crown, 0); assert.ok(!/"crown"/.test(JSON.stringify(G.tvView(z))), 'never on the TV');
  G.hostAct(z, 'next', t); G.act(z, 'c', { type: 'crown', n: 0, i: 0 }, t); assert.equal(z.crown[1], 1, 'too late to move it'); assert.equal(G.phoneView(z, 'a').crown, 0); assert.ok(!('safe' in G.tvView(z))); }
// A teammate's locked throw shows to the team only.
{ const z = G.setup(ps, () => 0.5, null, { teams: { a: 0, b: 1, c: 1 } }); G.hostAct(z, 'next', t); G.hostAct(z, 'next', t); G.act(z, 'b', { type: 'move', n: 0, k: 'ice', x: -0.5, y: 0.5, lock: 1 }, t); assert.deepEqual(G.phoneView(z, 'c').mates, [['b', -0.5, 0.5]]); assert.deepEqual(G.phoneView(z, 'a').mates, []); }
// The last throw is one giant snowball each, from fresh forts, aimed by everybody on the team who touches it.
while (!(s.phase === 'aim' && s.rd === 1 && s.turn === G.TURNS - 1)) { assert.ok(!G.tvView(s).final); if (s.phase === 'build') assert.ok(dec(s.f[0]).crew.length === 1 && s.blk.a === 8); G.hostAct(s, 'next', t); } assert.ok(G.tvView(s).giant);
{ const b4 = { ...s.scores }, base = s.base.map(dec), n = G.phoneView(s, 'b').n; s.f.map(dec).forEach((f, q) => { assert.equal(f.cells.size, base[q].cells.size, 'the forts are back up'); assert.equal(f.box.length, 0); }); assert.deepEqual(G.tvView(s).left, [100, 100]); assert.deepEqual(G.tvView(s).crowns, [-1, -1]);
  const pull = (p, x, y, lock) => { const a = { type: 'move', n, k: G.phoneView(s, p).start[0], x, y, ...(lock ? { lock: 1 } : {}) }; assert.equal(G.liveAct(s, p, a), false, 'the team sees it turn'); G.act(s, p, a, t); };
  pull('b', -0.8, 0.2); assert.deepEqual(G.phoneView(s, 'c').tug, [-0.8, 0.2, 1], 'one hand on it: theirs'); pull('c', -0.4, 0.6); assert.deepEqual(G.phoneView(s, 'b').tug, [-0.6, 0.4, 2], 'two: half way between'); assert.ok(!/tug":\[-0.6/.test(JSON.stringify([G.phoneView(s, 'a'), G.tvView(s)])), 'not for the others');
  s.players.push({ pid: 'bot-9', name: 'Z' }); s.teamOf['bot-9'] = 1; s.scores['bot-9'] = 0; s.stat['bot-9'] = { ...s.stat.a }; s.mv['bot-9'] = { k: 'giant', dx: 0.9, dy: 0 }; s.own['bot-9'] = 1; assert.deepEqual(G.phoneView(s, 'b').tug, [-0.6, 0.4, 2], 'a bot leaves it to the people'); s.players.pop();
  G.hostAct(s, 'next', t); assert.deepEqual(s.go.shots.map(q => [q.side, q.k]), [[0, 'giant'], [1, 'giant']]); G.hostAct(s, 'next', t); assert.ok(s.giants[1].got > 0); const got = p => s.scores[p] - b4[p]; assert.equal(got('b'), got('c'), 'a fair share each'); assert.ok(Math.abs(got('b') * 2 - s.giants[1].got) <= 5); assert.ok(G.headline(G.tvView(s))); assert.equal(G.phoneView(s, 'b').k, 'giant'); }
// Never aiming pays next to nothing, and aiming afresh beats leaving the last aim alone.
{ let same = 0, fresh = 0, idle = 0;
  for (let g = 0; g < 60; g++) { const z = G.setup(P(6), Math.random);
    while (z.phase !== 'over') { if (z.phase === 'aim') z.players.forEach((p, i) => { if (i === 1 || (i === 0 && z.turn)) return; G.act(z, p.pid, G.botAct(G.phoneView(z, p.pid)), t); });
      if (z.phase === 'result' && z.turn && !z.giants) { same += z.res[0].got; idle += z.res[1].got; fresh += z.res.slice(2).reduce((n, r) => n + r.got, 0) / 4; } G.hostAct(z, 'next', t); } }
  assert.ok(same < fresh * 0.9, `repeating an aim pays less (${same} of ${fresh})`); assert.ok(idle < fresh * 0.15, `and never aiming pays nothing (${idle} of ${fresh})`); }
// Somebody joining at any point gets a room on the smaller side and the game still finishes.
for (let stop = 0; stop < 7; stop++) { const z = G.setup(P(5), Math.random); for (let i = 0; i < stop; i++) G.hostAct(z, 'next', t); G.addPlayer(z, { pid: 'z', name: 'Z' }); assert.equal(side(z, 0).length, 3); assert.equal(side(z, 1).length, 3); JSON.stringify([G.tvView(z), G.phoneView(z, 'z')]); for (let i = 0; i < 60 && z.phase !== 'over'; i++) G.hostAct(z, 'next', t); assert.equal(z.phase, 'over'); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion|Lob Squad/.test(l), l);
console.log('crowns found', (found.filter(Boolean).length / found.length).toFixed(2), 'avalanches a turn', (slides[0] / slides[1]).toFixed(2), 'giant share', Math.round(giants.reduce((a, b) => a + b, 0) / giants.length)); console.log('ok lob', 'points a throw', KINDS.map((k, i) => k + ' ' + pay[i]).join(', '), '· left standing', av.toFixed(0) + '%');
