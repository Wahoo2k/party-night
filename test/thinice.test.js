// Crowded Floe rules: a floe over its limit cracks and pays nothing, a floe that holds pays its points to everyone on it,
// gold doubles for a skater alone, the last jump pays double, picks stay secret, scores are held for the reveal.
import assert from 'node:assert';
import * as G from '../js/games/thinice.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
// Bots play many full games at every room size, short and long.
for (let g = 0; g < 400; g++) {
  const ps = P(G.meta.min + (g % (G.meta.max - G.meta.min + 1))), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), n = 0;
  assert.equal(s.max, g % 2 === 0 ? 6 : 8);
  while (s.phase !== 'over' && n++ < 3000) {
    if (s.phase === 'jump') {
      const live = s.floes.filter(f => !f.gone), room = live.reduce((x, f) => x + f.cap, 0);
      assert.deepEqual(s.floes.map(f => f.pts).sort((a, b) => a - b), G.VALUES, 'every worth is dealt once');
      assert.ok(live.every(f => f.cap >= 1 && f.cap <= G.MAX_CAP), 'limits are 1 to ' + G.MAX_CAP);
      assert.equal(live.length, s.kind.melt ? 4 : 5); assert.equal(s.floes.filter(f => f.gold).length, s.kind.gold ? 1 : 0);
      assert.ok(room >= Math.min(ps.length - 1, live.length) && room <= Math.max(live.length, ps.length + 1) + (s.kind.gold ? 1 : 0), `places ${room} for ${ps.length}`);
      if (s.kind.tight) assert.ok(room < ps.length, 'a tight round is short of room');
      const tv = G.tvView(s, t); assert.ok(!('picks' in tv) && !tv.steps, 'jumps stay secret');
    }
    for (const p of ps) { const v = G.phoneView(s, p.pid); JSON.stringify(v); const a = G.botAct(v); if (a) G.act(s, p.pid, a, t); }
    JSON.stringify(G.tvView(s, t)); assert.equal(typeof G.narration(s), 'string'); G.cue(s);
    t += 700; G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.equal(s.n, s.max);
  assert.ok(Object.values(s.scores).every(x => Number.isFinite(x) && x >= 0));
  assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
// One hand-built round: limits 1, 2, 2, 1, 1 on worths 1, 2, 3, 5, 8.
const ps = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(p => ({ pid: p, name: p })), s = G.setup(ps); let t = Date.now();
s.floes = [{ pts: 1, cap: 1 }, { pts: 2, cap: 2 }, { pts: 3, cap: 2 }, { pts: 5, cap: 1 }, { pts: 8, cap: 1 }].map(f => ({ ...f, gold: f.pts === 5, gone: false })); s.kind = { gold: true };
[['a', 1], ['b', 1], ['c', 2], ['d', 4], ['e', 4], ['f', 3]].forEach(([p, i]) => G.act(s, p, { type: 'jump', i }, t));
G.act(s, 'a', { type: 'jump', i: 4 }, t); assert.equal(s.picks.a, 1, 'a jump is final');
G.act(s, 'g', { type: 'jump', i: 9 }, t); G.act(s, 'g', { type: 'jump', i: '2' }, t); assert.equal(s.phase, 'jump'); G.hostAct(s, 'next', t);
// two on the 200 (holds 2): 200 each; one on the 300; two on the 800 (holds 1): crack; alone on gold 500: 1,000; no jump: 0
assert.deepEqual(ps.map(p => s.scores[p.pid]), [200, 200, 300, 0, 0, 1000, 0]);
assert.ok(G.tvView(s, t).scores.every(x => x.score === 0), 'TV scores wait for the reveal'); assert.equal(G.phoneView(s, 'a').got, undefined); assert.equal(G.phoneView(s, 'a').score, 0);
const tv = G.tvView(s, t); assert.deepEqual(tv.steps.map(x => x.i), [1, 2, 3, 4], 'cheapest floe first, the big one last'); assert.deepEqual(tv.shore, ['g']); assert.ok(tv.steps[3].cracked && !tv.steps[0].cracked);
assert.ok(!G.cue(s).sayAt || G.cue(s).sayAt >= tv.steps[3].at + G.TIMES.verdict, 'the host waits for the last floe');
G.tick(s, t + tv.dur + 10); assert.ok(s.settled); assert.equal(G.phoneView(s, 'a').got, 200); assert.equal(G.phoneView(s, 'd').cracked, true); assert.equal(G.phoneView(s, 'd').on, 2); assert.equal(G.phoneView(s, 'g').pick, null);
// A melted floe can't be picked.
{ const z = G.setup(ps); z.floes[2].gone = true; G.act(z, 'a', { type: 'jump', i: 2 }, t); assert.equal(z.picks.a, undefined); }
// The last jump pays double.
while (s.n < s.max) { G.hostAct(s, 'next', t); if (s.phase === 'result') G.hostAct(s, 'next', t); }
assert.ok(s.kind.final); const before = { ...s.scores }, i = s.floes.findIndex(f => !f.gone && !f.gold); G.act(s, 'a', { type: 'jump', i }, t); G.hostAct(s, 'next', t);
assert.equal(s.scores.a - before.a, s.floes[i].pts * 200, 'the last jump pays double');
// No host line holds a name; every line is whole sentences.
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion/.test(l), l);
console.log('ok thinice');

// The gold floe always holds at least 2, and its extra place keeps the room the same where another floe can spare one (17 Dec).
{
  const P = [{}, {}, { gold: 1 }, { melt: 1 }, { tight: 1 }, { gold: 1, melt: 1 }, { tight: 1, gold: 1 }, { final: 1, tight: 1 }];
  for (const count of [3, 4, 5, 6, 8, 10, 12]) for (let t = 0; t < 300; t++) for (const n of [3, 6, 7]) {
    const d = G.deal(n, P, count), g = d.floes.find(f => f.gold), live = d.floes.filter(f => !f.gone);
    assert.ok(g && g.cap >= 2 && g.cap <= G.MAX_CAP, `gold holds ${g?.cap} at ${count}`);
    const room = live.reduce((a, f) => a + f.cap, 0), base = Math.max(live.length, count + (P[n - 1].tight ? -1 : 0));
    assert.ok(room === base || (room === base + 1 && live.every(f => f === g || f.cap === 1)), `room ${room} vs ${base} at ${count}`);
  }
}
console.log('gold floe holds 2: ok');
