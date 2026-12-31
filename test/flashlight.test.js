// Flashlight Tag rules: every floor can be walked, furniture stops light and mirrors bounce it, picks stay secret until the
// lights come on, nobody is ever out, points add up by hand, and bots finish every room size.
import assert from 'node:assert';
import * as G from '../js/games/flashlight.js';
import { FLOORS, W, H, PTS, reachFor, reachable, free, fan, sees, startAt, spread, lights, walk } from '../js/games/flashlight-map.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), t = 1e6;

// The floors: one connected house each, room for twelve to start, and nobody starts next to the ruby.
FLOORS.forEach((f, fl) => {
  let open = 0; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) open += free(fl, x, y) ? 1 : 0;
  assert.ok(free(fl, ...f.gem)); assert.equal(reachable(fl, f.gem, 99).size, open, `${f.id}: no walled-off corner`);
  for (let n = 3; n <= 12; n++) { const at = startAt(fl, P(n).map(p => p.pid)), l = Object.values(at); assert.equal(new Set(l.map(String)).size, n); for (const p of l) { assert.ok(free(fl, ...p)); assert.ok(reachable(fl, p, 3).size > 5); } }
});
// Light by hand: a mirror sends it on, and nothing is seen through a wall. Whatever is lit has a clear line or a mirror.
{ let straight = 0, mirror = 0, dark = 0; FLOORS.forEach((f, fl) => { const at = startAt(fl, ['a'], () => 0.5).a; for (let a = 0; a < 6.28; a += 0.2) { const F = fan(fl, at, a, spread(6)); for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (free(fl, x, y)) { const m = sees(F, [x, y]); if (m === 1) straight++; else if (m === 2) mirror++; else dark++; if (m === 1) assert.ok(Math.hypot(x - at[0], y - at[1]) < 13.5, 'light only carries so far'); } } }); assert.ok(straight > 500 && dark > straight, 'some squares lit, most not'); console.log('lit', straight, mirror, dark); }

// Whole bot games at every room size.
const sum = {};
for (let g = 0; g < 40; g++) {
  const n = 3 + (g % 10), ps = P(n), s = G.setup(ps, Math.random, null, { short: g >= 30 }); let now = Date.now(), k = 0; const S = sum[n] ||= { turns: 0, hits: 0, none: 0 }; let q = s;
  while (q.phase !== 'over' && k++ < 200) {
    assert.notEqual(q.phase, 'intro'); q = JSON.parse(JSON.stringify(q));   // the host saves it
    if (q.phase === 'pick') { for (const p of ps) { const a = G.botAct(G.phoneView(q, p.pid)); assert.ok(a); G.act(q, p.pid, a, now); assert.ok(q.lock[p.pid], 'a bot only picks squares it can reach'); } assert.ok(q.deadline <= now + G.TIMES.allIn); }
    if (q.phase === 'go') { S.turns++; S.hits += q.go.hits.length; S.none += !q.go.hits.length; assert.ok(q.deadline - now < 12000, 'a turn stays short'); let was = 0; for (const h of q.go.hits) { assert.ok(h.t >= was && h.t < q.go.ms); assert.ok(!h.by.includes(h.pid) && h.by.length); was = h.t; } assert.equal(new Set(Object.values(q.go.at).map(String)).size, n, 'one person to a square'); }
    ps.forEach(p => JSON.stringify(G.phoneView(q, p.pid))); const v = G.tvView(q); JSON.stringify(v); assert.equal(typeof G.narration(q), 'string'); G.cue(q); if (q.phase !== 'over') assert.ok(G.headline(v)); G.moments(v);
    now = Math.max(now + 1, q.deadline); G.tick(q, now);
  }
  assert.equal(q.phase, 'over'); assert.ok(Object.values(q.scores).every(x => Number.isFinite(x) && x >= 0)); G.endAwards(q); assert.equal(G.phoneView(q, 'nobody').phase, 'spectate');
}
for (const [n, S] of Object.entries(sum)) assert.ok(S.none / S.turns < 0.25, `${n}: turns where nobody is caught are rare`);

// Secrets and locking.
{
  const s = G.setup(P(4)); G.hostAct(s, 'next', t); const [a, b] = ['bot-0', 'bot-1'], D = [...reachable(0, s.at[a], reachFor(4, false)).values()], to = [D.at(-1).x, D.at(-1).y];
  const views = () => JSON.stringify([G.tvView(s), ...s.players.map(p => G.phoneView(s, p.pid))]), say = views();
  assert.equal(G.liveAct(s, a, { type: 'move', n: 0, to, a: 1 }), true); assert.equal(views(), say, 'a pick that is not locked in shows nowhere'); assert.equal(G.liveAct(s, a, { type: 'move', n: 0, to, a: 1, lock: 1 }), false);
  G.act(s, a, { type: 'move', n: 0, to, a: 1, lock: 1 }, t); assert.deepEqual(G.phoneView(s, a).to, to); for (const v of [G.tvView(s), G.phoneView(s, b)]) assert.ok(!JSON.stringify(v).includes('"to"'), 'nobody else sees where you are going');
  G.act(s, a, { type: 'move', n: 0, to: s.at[a], a: 2, lock: 1 }, t); assert.deepEqual(s.mv[a].to, to, 'locked is locked'); G.act(s, a, { type: 'undo', n: 0 }, t); assert.ok(!s.lock[a]);
  for (const bad of [[99, 1], [-1, 0], ['x', 1], [null, null], [1.5, 2], s.at[b].map((q, i) => (i ? q : q + 25))]) G.act(s, b, { type: 'move', n: 0, to: bad, a: 0, lock: 1 }, t); G.act(s, b, { type: 'move', n: 0, to: s.at[b], a: 'x', lock: 1 }, t); G.act(s, b, { type: 'move', n: 3, to: s.at[b], a: 0, lock: 1 }, t); G.act(s, b, { type: 'move', n: 0, to: 7, a: 0, lock: 1 }, t); assert.ok(!s.mv[b] && !s.lock[b], 'only squares in reach, and only this turn');
}
// One turn by hand, in open floor: a lights up b, who has the ruby; c and d look away.
{
  const s = G.setup(P(4)), ids = s.players.map(p => p.pid); G.hostAct(s, 'next', t); let row; for (let y = 1; y < H - 1 && !row; y++) for (let x = 0; x < W - 5; x++) if ([0, 1, 2, 3, 4].every(i => free(0, x + i, y))) { row = [x, y]; break; } assert.ok(row);
  const far = [...reachable(0, row, 99).values()].filter(q => Math.hypot(q.x - row[0], q.y - row[1]) > 16).map(q => [q.x, q.y]); s.at = { [ids[0]]: row, [ids[1]]: [row[0] + 4, row[1]], [ids[2]]: far[0], [ids[3]]: far.at(-1) }; s.gem = { by: ids[1] };
  s.dir = { [ids[0]]: 0, [ids[1]]: 0, [ids[2]]: 0, [ids[3]]: 0 }; const seen = lights(0, ids.map(p => ({ pid: p, at: s.at[p], to: s.at[p], a: 0 })), s.gem, spread(4)).catches;
  G.hostAct(s, 'next', t); assert.deepEqual(s.go.got, [ids[1], ids[0]], 'the ruby goes to whoever caught them'); assert.ok(s.go.ms >= s.go.hits.at(-1).t); G.hostAct(s, 'next', t);
  const caught = new Set(seen.map(c => c.pid)), pts = p => seen.filter(c => c.by === p).reduce((q, c) => q + (c.m === 2 ? PTS.trick : PTS.catch), 0) + (caught.has(p) ? 0 : PTS.hid) + (p === ids[0] ? PTS.ruby : 0); for (const p of ids) assert.equal(s.scores[p], pts(p), p);
  assert.ok(s.scores[ids[0]] >= 250); assert.equal(G.phoneView(s, ids[0]).stole, 'B1'); assert.equal(G.phoneView(s, ids[1]).lost, 'B0'); assert.equal(s.still[ids[1]], 1, 'no pick is staying put');
  G.hostAct(s, 'next', t); assert.ok(G.phoneView(s, ids[0]).ruby); const me = ids[0], far2 = reachable(0, s.at[me], reachFor(4, false)), near = reachable(0, s.at[me], reachFor(4, true)); const out = [...far2.values()].find(q => !near.has(q.x + ',' + q.y)); if (out) { G.act(s, me, { type: 'move', n: 1, to: [out.x, out.y], a: 0, lock: 1 }, t); assert.ok(!s.lock[me], 'the ruby is heavy'); }
}
// Somebody joining at any point gets a square, and the game still finishes.
for (let stop = 0; stop < 40; stop += 3) { const q = G.setup(P(5)); for (let i = 0; i < stop; i++) G.hostAct(q, 'next', t); G.addPlayer(q, { pid: 'z', name: 'Z' }); assert.ok(free(Math.min(q.rd, 2), ...q.at.z)); JSON.stringify([G.tvView(q), G.phoneView(q, 'z')]); for (let i = 0; i < 99 && q.phase !== 'over'; i++) G.hostAct(q, 'next', t); assert.equal(q.phase, 'over'); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion|Flashlight Tag/.test(l), l);
console.log('ok flashlight', Object.entries(sum).map(([n, S]) => `${n}: ${(S.hits / S.turns).toFixed(1)}`).join(' '));
