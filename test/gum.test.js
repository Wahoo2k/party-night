// Gum Shy rules: counts only go up and no faster than a thumb, one puff past your own limit pops the bubble and scores
// nothing, the biggest bubble left standing gets the bonus (shared on a tie), the last piece pays double, live counts
// take the fast lane and a pop does not.
import assert from 'node:assert';
import * as G from '../js/games/gum.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
// Bots play whole games at every room size, short and long.
for (let g = 0; g < 200; g++) {
  const ps = P(G.meta.min + (g % (G.meta.max - G.meta.min + 1))), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), k = 0;
  assert.equal(s.rounds, g % 2 === 0 ? 3 : 5);
  while (s.phase !== 'over' && k++ < 3000) {
    for (const p of ps) { const v = G.phoneView(s, p.pid); JSON.stringify(v); const a = G.botAct(v); if (a) { const { _now, ...act } = a; G.act(s, p.pid, act, t); } }
    if (s.phase === 'blow') for (const p of ps) { assert.ok(s.n[p.pid] <= s.lim[p.pid]); assert.ok(s.lim[p.pid] >= G.GUMS[s.plan[s.r]].lo && s.lim[p.pid] <= G.GUMS[s.plan[s.r]].hi); }
    JSON.stringify(G.tvView(s)); assert.equal(typeof G.narration(s), 'string'); G.cue(s); G.cueEvent(s);
    t += 300; G.tick(s, t);
  }
  assert.equal(s.phase, 'over');
  assert.ok(Object.values(s.scores).every(x => Number.isFinite(x) && x >= 0));
  assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
// One hand-built round.
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), s = G.setup(ps); let t = 1e6;
G.hostAct(s, 'next', t); assert.equal(s.phase, 'blow');
Object.assign(s.lim, { a: 30, b: 30, c: 20, d: 30 });
G.act(s, 'a', { type: 'blow', n: 500 }, t + 250); assert.ok(s.n.a <= 10, 'no faster than a thumb: ' + s.n.a);
G.act(s, 'a', { type: 'blow', n: 3 }, t + 300); assert.ok(s.n.a > 3, 'counts never go down');
assert.equal(G.liveAct(s, 'b', { type: 'blow', n: 5 }, t + 2000), true, 'a plain count takes the fast lane');
assert.equal(G.liveAct(s, 'c', { type: 'blow', n: 25 }, t + 4000), false, 'a pop goes the full way');
assert.ok(s.popped.c); assert.equal(s.n.c, 20); assert.ok(G.cueEvent(s).sound === 'pop');
G.act(s, 'a', { type: 'blow', n: 22 }, t + 5000); G.act(s, 'b', { type: 'blow', n: 22 }, t + 5000);
G.act(s, 'c', { type: 'blow', n: 2 }, t + 5000); assert.equal(s.n.c, 20, 'a popped bubble stays popped');
G.hostAct(s, 'next', t + 8000); assert.equal(s.phase, 'result');
// a and b tie for biggest at 22: 220 + 50 each; c popped: 0; d never blew: 0
assert.deepEqual(ps.map(p => s.scores[p.pid]), [270, 270, 0, 0]);
assert.equal(G.phoneView(s, 'a').got, 270); assert.equal(G.phoneView(s, 'c').popped, true);
const tv = G.tvView(s); assert.ok(tv.floor.find(f => f.pid === 'a').big && !tv.floor.find(f => f.pid === 'd').big);
// The last piece pays double.
while (!(s.phase === 'blow' && G.GUMS[s.plan[s.r]].final)) G.hostAct(s, 'next', t);
Object.assign(s.lim, { a: 60, b: 60, c: 60, d: 60 }); const before = s.scores.a;
G.act(s, 'a', { type: 'blow', n: 10 }, t + 3000); G.hostAct(s, 'next', t + 8000);
assert.equal(s.scores.a - before, (10 * G.EACH + G.BIGGEST) * 2);
// The phone is told its own limit, never anyone else's; the TV is told nobody's.
G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
{ const z = G.setup(ps); const v = G.phoneView(z, 'a'); assert.equal(v.lim, z.lim.a); assert.ok(!JSON.stringify(G.tvView(z)).includes('"lim"')); }
// Host lines: whole sentences or one-word calls, no names, no product name.
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion/.test(l), l);
console.log('ok gum');
