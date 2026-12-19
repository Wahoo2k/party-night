import * as G from '../js/games/estimate.js';
import assert from 'node:assert';
// 8 Dec (C055): closest either way; crowd odds
assert.deepEqual(G.board({ a: 10, b: 20, c: 30, d: 20 }).map(x => x.id), ['10', '20', '30']);
assert.deepEqual(G.winningSlots({ a: 10, b: 20, c: 30 }, 27), ['30'], 'over can win'); assert.deepEqual(G.winningSlots({ a: 10, b: 20, c: 30 }, 25), ['20', '30'], 'just as close: both');
assert.deepEqual(G.winningSlots({ a: 10 }, 5), ['10']); assert.deepEqual(G.winningSlots({}, 5), []);
assert.equal(G.odds({ a: '10', b: '10', c: '10', d: '20' }, '20'), 4); assert.equal(G.odds({ a: '10', b: '10', c: '10', d: '20' }, '10'), 2);
assert.equal(G.odds({ a: '10', b: '10' }, '30'), 3, 'nobody yet: what it would pay you'); assert.equal(G.odds(Object.fromEntries([...Array(20)].map((_, i) => ['p' + i, i ? '1' : '2'])), '2'), 8, 'capped at 8');
{ const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), s = G.setup(ps), ans = G.QUESTIONS[s.qs[0]][1];
  G.act(s, 'a', { type: 'guess', n: ans + 5 }); G.act(s, 'b', { type: 'guess', n: ans - 50 }); G.act(s, 'c', { type: 'guess', n: ans + 100 }); G.act(s, 'd', { type: 'guess', n: ans + 100 }); assert.equal(s.phase, 'bet');
  const id = String(ans + 5); G.act(s, 'a', { type: 'bet', id }); G.act(s, 'b', { type: 'bet', id: String(ans - 50) }); G.act(s, 'c', { type: 'bet', id: String(ans + 100) }); G.act(s, 'd', { type: 'bet', id: String(ans + 100) });
  assert.equal(s.phase, 'bet', 'first question: waits for the odds rule'); G.tick(s, Date.now() + 7000);
  assert.equal(s.phase, 'reveal'); assert.deepEqual(s.result.wins, [id]); assert.equal(s.scores.a, 3 + 4, 'closest over the answer: 3, and the lone bet pays 4 of 4'); assert.equal(s.scores.b, 0); }
let fails = 0;
for (let g = 0; g < 800; g++) {
  const n = 2 + (g % 19);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 2000) {
    for (const p of players) if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 3000; G.tick(s, t);
    if (s.phase === 'answer') assert.equal(G.tvView(s).result, undefined);
    // Phones wait for the TV's reveal (8 Dec): no answer or points until it has settled.
    if (s.phase === 'reveal' && !s.settled) { const v = G.phoneView(s, players[0].pid); assert.equal(v.answer, undefined); assert.equal(v.score, s.result.before[players[0].pid]); }
  }
  if (s.phase !== 'over') fails++;
}
console.log('fails', fails);
process.exit(fails ? 1 : 0);
