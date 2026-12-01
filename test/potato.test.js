// Hot Potato, the alphabet ladder.
import * as G from '../js/games/potato.js';
import assert from 'node:assert';
let fails = 0;
for (let g = 0; g < 300; g++) {
  const n = 3 + (g % 10);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 20000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid, t)); if (a) G.act(s, p.pid, a, t); }
    t += 500; G.tick(s, t);
  }
  if (s.phase !== 'over') fails++;
}
// The ladder: answers must start with the next letter, no repeats; a miss puts you out and the next player gets the same letter.
const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }, { pid: 'c', name: 'C' }]);
const t0 = Date.now(); G.hostAct(s, 'next', t0);
const h = s.alive[s.turn];
G.act(s, h, { type: 'answer', text: 'banana' }, t0 + 500); assert.match(s.reject[h].why, /start with A/);
G.act(s, h, { type: 'answer', text: 'Apple' }, t0 + 600); assert.equal(s.li, 1); assert.equal(s.scores[h], G.pointsFor(0));
const h2 = s.alive[s.turn]; assert.notEqual(h2, h);
G.act(s, h2, { type: 'answer', text: 'Banana' }, t0 + 700); const h3 = s.alive[s.turn];
G.act(s, h3, { type: 'answer', text: 'carrot' }, t0 + 800); assert.equal(s.li, 3);
const h4 = s.alive[s.turn];
G.tick(s, s.deadline + 1); assert.equal(s.phase, 'boom'); assert.ok(!s.alive.includes(h4)); assert.equal(s.out.letter, 'D');
G.tick(s, s.deadline + 1); assert.equal(s.phase, 'live'); assert.equal(G.tvView(s).letter, 'D', 'the next player takes the same letter');
const h5 = s.alive[s.turn]; G.tick(s, s.deadline + 1); G.tick(s, s.deadline + 1);
assert.equal(s.phase, 'roundEnd'); assert.equal(s.alive.length, 1); assert.equal(s.scores[s.survivor] >= G.SURVIVE, true);
assert.ok(G.fuse(0) > G.fuse(20) && G.fuse(25) >= 6000);
console.log('fails', fails);
process.exit(fails ? 1 : 0);
