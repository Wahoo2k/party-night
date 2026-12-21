// Tucked Away: hiding, tinting, hunting, scoring (finders by speed, hiders by misses), the reveal order,
// what a phone is told, and whole bot games at every player count.
import assert from 'node:assert';
import * as G from '../js/games/hide.js';
import { SCENES, W, H, tintAt, GW, GH } from '../js/games/hide-scenes.js';
import { KIND_IDS, critterSvg, shade } from '../js/games/hide-art.js';

// The pictures and their colours.
assert.ok(SCENES.length >= 4, 'at least four pictures (one a round)');
for (const sc of SCENES) { assert.equal(atob(sc.grid).length, GW * GH * 3, sc.id + ' grid size'); assert.ok(sc.name && /^[a-z]+$/.test(sc.id)); }
assert.equal(new Set(SCENES.map(s => s.id)).size, SCENES.length);
for (const [x, y] of [[0, 0], [W, H], [W / 2, H / 2], [-50, 9999]]) { const t = tintAt(SCENES[0].id, x, y); assert.equal(t.length, 2); for (const c of t) assert.match(c, /^#[0-9a-f]{6}$/); }
assert.equal(KIND_IDS.length, 12);
for (const k of KIND_IDS) { assert.ok(critterSvg(k).includes('<svg')); assert.ok(!/NaN|undefined/.test(critterSvg(k, '#336699', '#ddeeff')), k); }
assert.equal(shade('#808080', -1), '#000000'); assert.equal(shade('#808080', 1), '#ffffff');

const mk = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
// A small room hides two each; a bigger one hides one each. Everyone gets a different critter.
assert.equal(G.setup(mk(2)).each, 2); assert.equal(G.setup(mk(4)).each, 2); assert.equal(G.setup(mk(5)).each, 1);
{ const s = G.setup(mk(12)); assert.equal(new Set(Object.values(s.kind)).size, 12); assert.equal(s.rounds, Math.min(3, SCENES.length)); assert.equal(new Set(s.scenes).size, s.rounds); }
assert.equal(G.setup(mk(5), Math.random, null, { short: true }).rounds, 2);
// The pictures of the last game come last.
{ const a = G.setup(mk(5)), b = G.setup(mk(5), Math.random, a); if (SCENES.length >= a.rounds * 2) assert.ok(!b.scenes.some(id => a.scenes.includes(id))); }

// One round by hand, five players.
const ps = mk(5), s = G.setup(ps); let t = 1e6;
s.deadline = t + G.TIMES.hide;
assert.equal(s.phase, 'hide');
G.act(s, 'p0', { type: 'lock' }, t); assert.ok(!s.locked.p0, 'no lock before a spot is picked');
G.act(s, 'p0', { type: 'spot', i: 0, x: -999, y: 99999 }, t); assert.deepEqual(s.spots.p0[0], { x: Math.round(G.SIZE * 0.6), y: Math.round(H - G.SIZE * 0.6) }, 'kept inside the picture');
G.act(s, 'p0', { type: 'spot', i: 3, x: 5, y: 5 }, t); assert.equal(s.spots.p0.length, 1);
G.act(s, 'p0', { type: 'spot', i: 0, x: 'abc', y: 5 }, t); assert.equal(s.spots.p0[0].x, Math.round(G.SIZE * 0.6));
const at = [[200, 200], [800, 450], [1400, 700], [820, 460]];   // p3 lands almost on p1
ps.slice(0, 4).forEach((p, i) => { G.act(s, p.pid, { type: 'spot', i: 0, x: at[i][0], y: at[i][1] }, t); G.act(s, p.pid, { type: 'lock' }, t); });
assert.equal(s.phase, 'hide'); assert.equal(G.phoneView(s, 'p0').locked, true); assert.deepEqual(G.phoneHelp(G.phoneView(s, 'p0')), { wait: true }); assert.deepEqual(G.phoneHelp(G.phoneView(s, 'p4')), {});
G.act(s, 'p0', { type: 'spot', i: 0, x: 900, y: 900 }, t); assert.equal(s.spots.p0[0].x, 200, 'locked means locked');
t += G.TIMES.hide + 10; G.tick(s, t);   // p4 never hid: dropped in at random
assert.equal(s.phase, 'search'); assert.equal(s.crit.length, 5);
const mine = pid => s.crit.find(c => c.pid === pid);
assert.ok(mine('p4').auto); assert.ok(!mine('p0').auto);
assert.deepEqual([mine('p0').x, mine('p0').y], [200, 200]);
for (const a of s.crit) for (const b of s.crit) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= G.SIZE * 0.9, 'no two critters on top of each other');
for (const c of s.crit) { assert.match(c.c1, /^#[0-9a-f]{6}$/); assert.match(c.c2, /^#[0-9a-f]{6}$/); }
// A phone sees every critter but its own as a target, with no owner until found.
{ const v = G.phoneView(s, 'p0'); assert.equal(v.crit.length, 4); assert.equal(v.own.length, 1); assert.ok(!JSON.stringify(v.crit).includes('pid')); assert.deepEqual(v.found, {}); assert.equal(v.done, false); }
// The TV never says who owns what during the hunt.
{ const v = G.tvView(s, t); assert.ok(!JSON.stringify(v.crit).includes('"pid"') && !JSON.stringify(v.crit).includes('P1')); assert.deepEqual(v.counts.map(c => c.of), [4, 4, 4, 4, 4]); }
// Views don't change with time alone (but for the TV's clock).
assert.equal(JSON.stringify(G.phoneView(s, 'p0')), JSON.stringify(G.phoneView(s, 'p0')));
// Tapping: your own does nothing; a miss locks you out for a moment; a hit is yours alone.
const c1 = mine('p1');
G.act(s, 'p1', { type: 'tap', x: c1.x, y: c1.y, z: 1 }, t); assert.deepEqual(s.found.p1, {}); assert.equal(s.missN.p1, 1, 'your own critter is a miss on the host (the phone says so before sending)');
t += 100; G.act(s, 'p1', { type: 'tap', x: mine('p0').x, y: mine('p0').y, z: 1 }, t); assert.deepEqual(s.found.p1, {}, 'locked out just after a miss');
t += G.MISS_MS; G.act(s, 'p1', { type: 'tap', x: mine('p0').x + 10, y: mine('p0').y - 10, z: 1 }, t); assert.ok(s.found.p1[mine('p0').k] > 0.9);
assert.deepEqual(G.phoneView(s, 'p1').found, { [mine('p0').k]: 'P0' }); assert.deepEqual(G.phoneView(s, 'p2').found, {});
G.act(s, 'p2', { type: 'tap', x: mine('p0').x + 50, y: mine('p0').y, z: 1 }, t); assert.deepEqual(s.found.p2, {}, '50 away is a miss when zoomed in');
t += G.MISS_MS; G.act(s, 'p2', { type: 'tap', x: mine('p0').x + 50, y: mine('p0').y, z: 0.4 }, t); assert.ok(s.found.p2[mine('p0').k] !== undefined, 'a zoomed-out tap reaches further');
assert.deepEqual(G.cueEvent(s).sound, 'ding');
// Half the clock gone: p3 finds p0 too, for fewer points.
t = s.searchAt + G.TIMES.search / 2; G.act(s, 'p3', { type: 'tap', x: mine('p0').x, y: mine('p0').y, z: 1 }, t);
t = s.deadline + 10; G.tick(s, t);
assert.equal(s.phase, 'reveal'); assert.equal(s.settled, false);
const R = s.result, step0 = R.steps[0], stepOf = pid => R.steps.find(x => x.k === mine(pid).k);
assert.equal(step0.k, mine('p0').k, 'most found comes first'); assert.equal(step0.finders.length, 3);
assert.deepEqual(step0.finders.map(f => f.pid).slice(-1), ['p3'], 'slowest finder last');
assert.equal(step0.finders.find(f => f.pid === 'p3').pts, G.PTS.find + G.PTS.fast / 2);
assert.ok(step0.finders[0].pts > 190);
assert.equal(step0.hidePts, G.PTS.fool / 4, 'one of four missed it');
assert.equal(stepOf('p1').hidePts, G.PTS.fool + G.PTS.vanish, 'nobody found it');
assert.equal(stepOf('p4').hidePts, 0, 'a critter nobody hid scores nothing for its owner');
assert.equal(s.scores.p0, G.PTS.fool / 4); assert.equal(s.scores.p3, 150 + G.PTS.fool + G.PTS.vanish);
assert.equal(R.fooled.p1, 4); assert.equal(R.fooled.p4, 0);
// The TV holds the old scores until the last critter has been shown.
{ const v = G.tvView(s, t); assert.ok(v.scores.every(x => x.score === 0)); assert.equal(v.steps.length, 5); assert.equal(v.steps[0].owner, 'P0'); assert.equal(G.phoneView(s, 'p0').settled, false); assert.equal(G.phoneView(s, 'p0').gain, undefined); }
t = s.settleAt + 10; G.tick(s, t); assert.equal(s.settled, true); assert.equal(s.phase, 'reveal');
{ const v = G.tvView(s, t); assert.equal(v.scores[0].name, 'P1'); assert.deepEqual(v.best.names.sort(), ['P1', 'P2', 'P3']); assert.equal(v.eyes.n, 1); const p = G.phoneView(s, 'p0'); assert.equal(p.gain, G.PTS.fool / 4); assert.equal(p.n, 0); assert.equal(p.total, 4); assert.equal(p.fooled, 1); }
t = s.deadline + 10; G.tick(s, t); assert.equal(s.phase, s.rounds > 1 ? 'hide' : 'over'); if (s.rounds > 1) { assert.equal(s.r, 1); assert.deepEqual(s.crit, []); assert.notEqual(s.scenes[1], s.scenes[0]); }
// Next skips the reveal's steps, then moves on.
{ const g = G.setup(mk(5)); G.hostAct(g, 'next', 10); assert.equal(g.phase, 'search'); G.hostAct(g, 'next', 20); assert.equal(g.phase, 'reveal'); assert.equal(g.settled, false); G.hostAct(g, 'next', 30); assert.equal(g.settled, true); G.hostAct(g, 'next', 40); assert.equal(g.phase, g.rounds > 1 ? 'hide' : 'over'); }
// Everyone finding everything ends the hunt early.
{ const g = G.setup(mk(3)); G.hostAct(g, 'next', 10); let tt = 20; for (const p of g.players) for (const c of g.crit) if (c.pid !== p.pid) G.act(g, p.pid, { type: 'tap', x: c.x, y: c.y, z: 1 }, tt); assert.equal(g.phase, 'reveal'); assert.equal(g.crit.length, 6); assert.ok(g.result.steps.every(x => x.finders.length === 2 && x.hidePts === 0)); }
// Someone who is not in the game, and junk.
{ const g = G.setup(mk(3)); G.act(g, 'zz', { type: 'lock' }); G.act(g, 'p0', null); G.act(g, 'p0', { type: 'tap' }); assert.equal(G.phoneView(g, 'zz').phase, 'spectate'); assert.equal(g.phase, 'hide'); }

// Whole games with bots at every player count; every view and line can be made at every step.
let fails = 0;
for (let g = 0; g < 110; g++) {
  const n = 2 + (g % 11), pl = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(pl, Math.random, null, { short: g % 3 === 0, long: g % 3 === 1 }); let tt = Date.now(), guard = 0; const seen = new Set();
  while (st.phase !== 'over' && guard++ < 4000) {
    for (const p of pl) { const v = G.phoneView(st, p.pid); JSON.stringify(v); G.phoneHelp(v); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    JSON.stringify(G.tvView(st, tt)); assert.equal(typeof G.narration(st), 'string'); G.cue(st); G.cueEvent(st); seen.add(st.phase);
    tt += 1000; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
  assert.ok(['hide', 'search', 'reveal'].every(p => seen.has(p)));
  assert.ok(Object.values(st.scores).every(x => Number.isFinite(x) && x >= 0));
  assert.ok(G.cue(st).title === 'Game Over');
}
assert.equal(fails, 0, 'bot games finish');
console.log('hide ok');
