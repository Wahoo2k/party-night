import * as G from '../js/games/meld.js';
import assert from 'node:assert';
assert.equal(G.pointsFor(50, 50), 10); assert.equal(G.pointsFor(59, 50), 5); assert.equal(G.pointsFor(35, 50), 2); assert.equal(G.pointsFor(30, 50), 0); assert.equal(G.pointsFor(71, 50), 0);   // by distance (5 Dec)
assert.ok(!G.cleanClue('about 40').ok); assert.ok(G.cleanClue('A warm bath').ok);
let fails = 0;
for (let g = 0; g < 800; g++) {
  const n = 2 + (g % 19);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 2000) {
    for (const p of players) if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 3000; G.tick(s, t);
  }
  if (s.phase !== 'over') fails++;
  assert.equal(s.turns, Math.min(n <= 3 ? n * 2 : n, 8));
}
// humans never see the target unless mind reader; TV doesn't until reveal
const ps = [0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps);
for (const p of ps) { const v = G.phoneView(s, p.pid); assert.equal(v.choices.length, 2); assert.equal(v.choices.every(c => c.target !== undefined), p.pid === s.reader); assert.ok(p.pid === s.reader || !JSON.stringify(v).includes('target')); }
assert.ok(!JSON.stringify(G.tvView(s)).includes('target')); const second = s.choices[1];
assert.equal(G.tvView(s).target, undefined);
G.act(s, s.reader, { type: 'clue', k: 1, text: 'A warm bath' }); assert.equal(s.target, second.t); assert.deepEqual(G.tvView(s).scale, G.SCALES[second.sc]);
const others = ps.filter(p => p.pid !== s.reader);
G.act(s, others[0].pid, { type: 'lock', v: s.target }); assert.equal(s.phase, 'guess');
G.act(s, others[1].pid, { type: 'dial', v: 0 }); G.act(s, others[1].pid, { type: 'lock', v: 0 }); assert.equal(s.phase, 'reveal');
assert.equal(s.scores[others[0].pid], 10);
// on the TV, no guess's tag covers another in its row or leaves the rail, however close the room is
for (const gs of [[1, 3, 99, 97, 98, 95, 90, 92, 50, 0, 100], Array(11).fill(50), Array(11).fill(0), Array(11).fill(100), [40], []]) {
  const sp = G.tagSpots(gs); assert.equal(sp.length, gs.length);
  for (const a of sp) { assert.ok(a.x >= 7.2 && a.x <= 92.8); for (const b of sp) if (a !== b && a.r === b.r) assert.ok(Math.abs(a.x - b.x) > 14.4); }
}
console.log('fails', fails);
process.exit(fails ? 1 : 0);
