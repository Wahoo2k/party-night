// Pie Panic rules: the pie changes hands on a bump, never straight back within a second, bursts on its hidden fuse;
// whoever holds it then gets 0 and everyone else 100 (double on the last pie). Nobody's view carries the fuse. Sticks
// are clamped. The delay numbers are summed up the same way the end screen shows them.
import assert from 'node:assert';
import * as G from '../js/games/pie.js';
const P = (n, bot = true) => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i, bot }));
// Bots play whole games at every room size, short and long; the pie does change hands.
let passed = 0;
for (let g = 0; g < 40; g++) {
  const ps = P(G.meta.min + (g % (G.meta.max - G.meta.min + 1))), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), k = 0;
  assert.equal(s.rounds, g % 2 === 0 ? G.SHORT_PIES : G.PIES);
  while (s.phase !== 'over' && k++ < 5000) {
    for (const p of ps) { const v = G.phoneView(s, p.pid); JSON.stringify(v); assert.equal(G.botAct(v), null); }
    const tv = JSON.stringify(G.tvView(s)); assert.ok(!/fuse/.test(tv)); assert.equal(typeof G.narration(s), 'string'); G.cue(s); G.cueEvent(s);
    for (const p of ps) { const [x, y] = s.pos[p.pid]; assert.ok(x >= G.R && x <= G.W - G.R && y >= G.R && y <= G.H - G.R); }
    t += 400; G.tick(s, t);
  }
  assert.equal(s.phase, 'over');
  passed += s.passes || 0;
  const tot = Object.values(s.scores).reduce((a, b) => a + b, 0), most = (ps.length - 1) * G.SAFE * (s.rounds + 1);
  assert.equal(tot, most, 'every pie pays everyone but its holder');
  assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
assert.ok(passed > 40, 'bots pass the pie around: ' + passed);

// A hand-built pie with people (no bots): nobody moves unless their thumb says so.
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps, () => 0.5); let t = 1e6;
s.simAt = t; G.hostAct(s, 'next', t, () => 0); assert.equal(s.phase, 'play'); assert.equal(s.holder, 'a');
s.fuseAt = t + 60000;
Object.assign(s.pos, { a: [400, 450], b: [700, 450], c: [1400, 450] });
G.tick(s, t += 1000); assert.deepEqual(s.pos.b, [700, 450], 'no thumb, no movement');
// a runs right into b: the pie goes to b
G.act(s, 'a', { type: 'stick', x: 1, y: 0 }, t);
for (let i = 0; i < 20 && s.holder === 'a'; i++) G.tick(s, t += 100);
assert.equal(s.holder, 'b'); assert.equal(s.from, 'a'); assert.equal(G.cueEvent(s).sound, 'whoosh');
// b can't hand it straight back to a (they are still touching)
G.act(s, 'a', { type: 'stick', x: 0, y: 0 }, t);
G.tick(s, t += 300); assert.equal(s.holder, 'b', 'no pass-back inside a second');
// a stick longer than 1 is cut to 1; nonsense is ignored
G.act(s, 'c', { type: 'stick', x: 9, y: 9 }, t); assert.ok(Math.hypot(...s.in.c) <= 1.001);
G.act(s, 'c', { type: 'stick', x: 'x', y: 1 }, t); assert.ok(Math.hypot(...s.in.c) <= 1.001);
assert.equal(G.liveAct(s, 'c', { type: 'stick', x: 0, y: 0 }, t), true, 'a stick takes the fast lane');
// the fuse burns out on whoever holds it
const holder = s.holder; s.fuseAt = t + 500; G.tick(s, t += 600);
assert.equal(s.phase, 'burst'); assert.equal(s.burnt, holder);
for (const p of ps) assert.equal(s.got[p.pid], p.pid === holder ? 0 : G.SAFE);
assert.equal(G.phoneView(s, holder).burnt, true); assert.equal(G.phoneView(s, 'c').got, G.SAFE);
assert.equal(G.phoneHelp(G.phoneView(s, holder)).now, 'It burst on you!');
// the next pie never starts in the hands it just burst in
G.tick(s, t += G.TIMES.burst + 10, () => 0); assert.equal(s.phase, 'play'); assert.notEqual(s.holder, holder);
// the last pie pays double
while (!(s.phase === 'play' && s.r === s.rounds - 1)) G.hostAct(s, 'next', t);
const before = { ...s.scores }, last = s.holder; G.hostAct(s, 'next', t);
for (const p of ps) assert.equal(s.scores[p.pid] - before[p.pid], p.pid === last ? 0 : G.SAFE * 2);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
// Neither the phones nor the TV are told when the pie bursts.
{ const z = G.setup(ps); G.hostAct(z, 'next', Date.now()); const all = JSON.stringify([G.tvView(z), ...ps.map(p => G.phoneView(z, p.pid))]); assert.ok(!all.includes(String(z.fuseAt)) && !/fuse/i.test(all)); }
// The sample round steers everyone, so the pie moves without any thumbs.
{ const z = G.setup(ps, Math.random, null, { walk: true }); let tt = Date.now(); for (let i = 0; i < 80 && z.phase !== 'over'; i++) { G.tick(z, tt += 1500); if (i % 40 === 39) G.hostAct(z, 'next', tt); } assert.ok((z.passes || 0) > 0, 'sample round passes'); assert.equal(G.phoneView(z, 'a').sample, true); }
// Delay numbers.
assert.deepEqual(G.lagStats([]), { n: 0, med: 0, p90: 0, max: 0 });
assert.deepEqual(G.lagStats([50, 60, 70, 80, 90, 100, 110, 120, 130, 400]), { n: 10, med: 100, p90: 400, max: 400 });
assert.equal(G.lagSummary({ lag: {} }), null);
assert.deepEqual(G.lagSummary({ lag: { a: { n: 10, med: 80, p90: 120, max: 200 }, b: { n: 10, med: 140, p90: 300, max: 500 }, c: { n: 2, med: 9, p90: 9, max: 9 } } }), { phones: 2, med: 80, p90: 300, max: 500, n: 20 });
// Host lines: whole sentences or one-word calls, no names, no product name.
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion/.test(l), l);
console.log('ok pie');
