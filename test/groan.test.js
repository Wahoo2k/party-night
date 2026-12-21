// Groan Town rules: the town always hangs together, moves stay secret until everyone goes, sharing a place or meeting on
// a street is a bite, a bitten player hunts from the next hour, nobody is ever out, and bots finish every room size.
import assert from 'node:assert';
import * as G from '../js/games/groan.js';
import { PLACES, STREETS, HOURS, PTS, zombiesFor, openFor, links, steps, boardUp, startAt, resolve, share, along, think } from '../js/games/groan-town.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), all = PLACES.map((_, i) => i);

// The town: every street goes both ways, small towns stay in one piece with two ways out of everywhere, and change each night.
for (const k of [6, 7, 10]) { let last = [], same = 0; for (let i = 0; i < 40; i++) {
  const shut = boardUp(k, Math.random, last), N = links(shut), up = all.filter(q => N[q].length); assert.equal(up.length, k);
  assert.ok(up.every(q => N[q].length >= 3 && steps(N, up[0])[q] < 90), 'no dead ends'); if (k < 10 && String(shut) === String(last)) same++; last = shut;
} assert.ok(same < 6, 'a different part of town most nights'); }
for (const [a, b] of STREETS) { const d = (p, i) => Math.hypot(p[0] - PLACES[i].x, p[1] - PLACES[i].y); assert.ok(d(along(a, b, 0), a) < 0.01 && d(along(a, b, 1), b) < 0.01 && d(along(b, a, 1), a) < 0.01); const m = along(a, b, 0.5), n = along(b, a, 0.5); assert.ok(Math.hypot(m[0] - n[0], m[1] - n[1]) < 0.01, 'two people on a street meet in the middle'); }
for (let n = 4; n <= 12; n++) for (let i = 0; i < 20; i++) { const ids = P(n).map(p => p.pid), z = ids.slice(0, zombiesFor(n)), shut = boardUp(openFor(n)), at = startAt(ids, z, shut), N = links(shut); assert.equal(Object.keys(at).length, n); for (const p of ids) { assert.ok(N[at[p]].length); if (!z.includes(p)) assert.ok(z.every(q => at[q] !== at[p]), 'nobody starts next to a bite'); } }

// Bites by hand. 0-1-2 along the top, 3 below 0.
const go = (l, sup) => resolve(l.map(([pid, z, at, to]) => ({ pid, z: !!z, at, to })), sup);
assert.deepEqual(go([['z', 1, 0, 1], ['a', 0, 1, 1]]).bites, [{ pid: 'a', by: ['z'], place: 1 }], 'found at home');
assert.deepEqual(go([['z', 1, 0, 1], ['a', 0, 2, 1]]).bites.length, 1, 'both went to the same place');
assert.deepEqual(go([['z', 1, 0, 1], ['a', 0, 1, 0]]).bites, [{ pid: 'a', by: ['z'], place: 0, street: [1, 0] }], 'met on the street');
assert.equal(go([['z', 1, 0, 1], ['a', 0, 1, 2]]).bites.length, 0, 'got away'); assert.equal(go([['z', 1, 0, 0], ['a', 0, 1, 2], ['b', 0, 3, 2]]).bites.length, 0, 'people can share a place');
assert.deepEqual(go([['z', 1, 0, 1], ['y', 1, 2, 1], ['a', 0, 1, 1]]).bites[0].by, ['z', 'y']); assert.equal(share(1), 100); assert.equal(share(2), 50); assert.equal(share(3), 35);
assert.deepEqual(go([['z', 1, 0, 1], ['a', 0, 2, 1], ['b', 0, 3, 7]], [1, 7]).got, { b: 7 }, 'bitten people get no supplies');

// Whole bot games at every room size.
const sum = {};
for (let g = 0; g < 270; g++) {
  const n = 4 + (g % 9), ps = P(n), s = G.setup(ps, Math.random, null, { short: g % 27 === 0 }); let t = Date.now(), k = 0; const S = sum[n] ||= { nights: 0, none: 0, quick: 0, hours: 0 }; let start = 0;
  while (s.phase !== 'over' && k++ < 200) {
    assert.notEqual(s.phase, 'intro'); assert.equal(s.players.length, Object.keys(s.at).length);
    if (s.phase === 'site') { start = n - zombiesFor(n); assert.equal(Object.keys(s.z).length, zombiesFor(n)); }
    if (s.phase === 'pick') {
      assert.ok(s.supplies.every(i => !Object.values(s.at).includes(i) && !s.shut.includes(i)), 'supplies are never where somebody already is');
      for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); assert.ok(a, 'everybody picks every hour, bitten or not'); G.act(s, p.pid, a, t); assert.ok(s.lock[p.pid]); } assert.ok(s.deadline <= t + G.TIMES.allIn);
    }
    if (s.phase === 'go') { assert.ok(s.deadline - t < 9500, 'an hour stays short'); let was = 0; for (const b of s.go.bites) { assert.ok(b.t >= was && b.t < s.go.ms); was = b.t; } }
    if (s.phase === 'dawn') { S.nights++; S.hours += s.hour + 1; S.none += s.end.sun && s.end.who.length === start; S.quick += s.hour < 2; assert.ok(s.end.who.length, 'somebody always gets the bonus'); }
    ps.forEach(p => JSON.stringify(G.phoneView(s, p.pid))); const v = G.tvView(s); JSON.stringify(v); assert.equal(typeof G.narration(s), 'string'); G.cue(s); if (s.phase !== 'over') assert.ok(G.headline(v)); G.moments(v);
    t = Math.max(t + 1, s.deadline); G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.ok(Object.values(s.scores).every(x => Number.isFinite(x) && x >= 0)); G.endAwards(s); assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
  if (n >= 6 || s.rounds === 3) assert.ok(Object.values(s.been).every(q => q <= Math.ceil((s.rounds * zombiesFor(n)) / n)), 'turns as the first zombie are shared out');
}
for (const [n, S] of Object.entries(sum)) { assert.ok(S.none / S.nights < 0.35, `${n}: the zombie catches somebody`); assert.ok(S.quick / S.nights < 0.12, `${n}: nights don't end at once`); assert.ok(S.hours / S.nights > 4, `${n}: nights last`); }

// Secrets, locking, and one bite's points by hand.
const s = G.setup(P(4), Math.random), t = 1e6; G.hostAct(s, 'next', t); const z = s.first[0], h = s.players.map(p => p.pid).filter(p => p !== z), N = links(s.shut), n = 0;
const views = () => JSON.stringify([G.tvView(s), ...s.players.map(p => G.phoneView(s, p.pid))]), say = views();
assert.equal(G.liveAct(s, h[0], { type: 'move', n, to: N[s.at[h[0]]][1] }), true); assert.equal(views(), say, 'a pick that is not locked in shows nowhere');
const to = N[s.at[h[0]]][1]; G.act(s, h[0], { type: 'move', n, to, lock: 1 }, t); assert.equal(G.phoneView(s, h[0]).to, to); assert.ok(![G.tvView(s), G.phoneView(s, z), G.phoneView(s, h[1])].some(v => 'to' in v || JSON.stringify(v).includes('"to"')), 'nobody else sees where you are going');
G.act(s, h[0], { type: 'move', n, to: s.at[h[0]], lock: 1 }, t); assert.equal(s.to[h[0]], to, 'locked is locked'); G.act(s, h[0], { type: 'undo', n }, t); assert.ok(!s.lock[h[0]]);
delete s.to[h[1]]; for (const bad of [99, -1, 'x', null, s.shut[0], all.find(i => !N[s.at[h[1]]].includes(i))]) G.act(s, h[1], { type: 'move', n, to: bad, lock: 1 }, t); G.act(s, h[1], { type: 'move', n: 5, to: s.at[h[1]], lock: 1 }, t); assert.ok(!(h[1] in s.to) && !s.lock[h[1]], 'only places next door, and only this hour');
s.at = { [z]: 0, [h[0]]: 1, [h[1]]: 2, [h[2]]: 2 }; s.shut = []; s.supplies = []; s.to = { [z]: 1 }; G.hostAct(s, 'next', t); assert.equal(s.go.bites.length, 1, 'no pick is staying put'); G.hostAct(s, 'next', t);
assert.equal(s.scores[z], 100); assert.equal(s.scores[h[0]], 0); assert.equal(s.scores[h[1]], PTS.hour); assert.ok(s.z[h[0]]); G.hostAct(s, 'next', t); assert.ok(G.phoneView(s, h[0]).z, 'and now they hunt');
s.at = { [z]: 1, [h[0]]: 1, [h[1]]: 2, [h[2]]: 2 }; s.to = { [z]: 2, [h[0]]: 2 }; G.hostAct(s, 'next', t); const b4 = { ...s.scores }; G.hostAct(s, 'next', t); assert.equal(s.scores[z] - b4[z], 100, 'two bites, shared by two'); G.hostAct(s, 'next', t); assert.equal(s.phase, 'dawn'); assert.ok(!s.end.sun); assert.equal(s.scores[h[1]] - b4[h[1]], PTS.dawn, 'the last ones caught get the bonus');
// Somebody joining at any point gets a place, and the game still finishes.
for (let stop = 0; stop < 12; stop++) { const q = G.setup(P(5), Math.random); for (let i = 0; i < stop; i++) G.hostAct(q, 'next', t); G.addPlayer(q, { pid: 'z', name: 'Z' }); assert.ok(links(q.shut)[q.at.z].length); JSON.stringify([G.tvView(q), G.phoneView(q, 'z')]); for (let i = 0; i < 99 && q.phase !== 'over'; i++) G.hostAct(q, 'next', t); assert.equal(q.phase, 'over'); }
for (let q = 1; q <= 12; q++) { const at = Array.from({ length: q }, (_, k) => G.slot(k, q)); for (const [i, a] of at.entries()) for (const b of at.slice(i + 1)) assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 5, 'room for everyone at one place'); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion|Groan Town/.test(l), l);
// a crowd bitten in one place finishes before the next place starts (21 Dec: six in one spot overlapped it)
for (let g = 0; g < 600; g++) {
  const ps = P(12), s = G.setup(ps, Math.random, null, {}); let t = Date.now(), k = 0; while (s.phase !== 'pick' && k++ < 9) { t = s.deadline + 1; G.tick(s, t); }
  const open = [...Array(10).keys()].filter(i => !s.shut.includes(i)), two = [open[g % open.length], open[(g * 3 + 1) % open.length]], zs = Object.keys(s.z);
  ps.forEach(p => { s.at[p.pid] = two[Math.random() < 0.6 ? 0 : 1]; }); zs.forEach((z, i) => { s.at[z] = two[i % 2]; }); s.to = {}; t = s.deadline + 1; G.tick(s, t);
  assert.equal(s.phase, 'go'); let was = 0; for (const b of s.go.bites) { assert.ok(b.t >= was && b.t < s.go.ms, 'bites play in order'); was = b.t; }
}
console.log('ok groan', Object.entries(sum).map(([n, S]) => `${n}: ${(S.hours / S.nights).toFixed(1)}h`).join(' '));
