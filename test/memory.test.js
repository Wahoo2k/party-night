import * as G from '../js/games/memory.js';
import assert from 'node:assert';
let fails = 0;
for (let g = 0; g < 800; g++) {
  const n = 1 + (g % 8);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 1000; G.tick(s, t);
  }
  if (s.phase !== 'over') fails++;
}
// Everyone at once (5 Dec): during play, a phone's face-down cards never show their picture and the TV shows no cards;
// two phones flip at the same time on their own boards; a pair scores, clearing first scores two more.
const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }]); let t = Date.now() + 1e4; G.tick(s, t);
assert.equal(s.phase, 'play'); assert.ok(G.phoneView(s, 'a').cards.every(c => c.pic === null)); assert.ok(!G.tvView(s, t).cards);
const at = p => s.cards.map((x, i) => [x, i]).filter(([x]) => x === p).map(([, i]) => i);
const [x, y] = at(s.cards[0]);
G.act(s, 'a', { type: 'flip', i: x }, t); G.act(s, 'b', { type: 'flip', i: x }, t); G.act(s, 'a', { type: 'flip', i: y }, t);
assert.equal(s.scores.a, 1); assert.equal(s.b.b.open.length, 1, 'b keeps its own open card');
for (const p of [...new Set(s.cards)]) { const [i, j] = at(p); if (!s.b.a.got.includes(i)) { G.act(s, 'a', { type: 'flip', i }, t); G.act(s, 'a', { type: 'flip', i: j }, t); } }
assert.equal(s.scores.a, 6 + G.FIRST); assert.equal(s.firstDone, 'a'); assert.equal(s.phase, 'play');
console.log('fails', fails);
process.exit(fails ? 1 : 0);
