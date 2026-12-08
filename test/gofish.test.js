import * as G from '../js/games/gofish.js';
import assert from 'node:assert';
let fails = 0;
for (let g = 0; g < 1500; g++) {
  const n = 2 + (g % 5);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (const p of players) if (Math.random() < 0.95) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 2000; G.tick(s, t);
    const cards = s.deck.length + Object.values(s.hands).reduce((a, h) => a + h.length, 0) + Object.values(s.books).reduce((a, b) => a + b.length * 4, 0);
    assert.equal(cards, 52);
  }
  if (s.phase !== 'over') { if (!fails) console.log('stuck', JSON.stringify(Object.values(s.hands).map(h => h.length)), s.deck.length); fails++; }
  else assert.equal(Object.values(s.books).reduce((a, b) => a + b.length, 0), 13);
}
// C087: an out player picks who makes the next set; a right pick scores
{ const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }, { pid: 'c', name: 'C' }], () => 0.3);
  s.hands.c = []; s.turn = s.players.findIndex(p => p.pid === 'a');
  G.act(s, 'c', { type: 'pick', target: 'a' }); assert.equal(G.phoneView(s, 'c').canPick, true); assert.equal(G.phoneView(s, 'c').myPick, 'A');
  const r = 5; s.hands.a = [{ id: 900, r }, { id: 901, r }, { id: 902, r }]; s.hands.b = [{ id: 903, r }]; s.books.a = []; s.books.b = [];
  G.act(s, 'a', { type: 'ask', r, target: 'b' }); assert.equal(s.guess.c, 1); assert.deepEqual(s.picks, {}); assert.deepEqual(s.last.guessed, ['C']);
  assert.ok(G.tvView(s).scores.find(x => x.name === 'C').books >= 1);
  // C086: the asked-for tile shows on the asker's seat while they hold it
  s.hands.a.push({ id: 904, r: 7 }); s.asked[7] = 'a'; assert.deepEqual(G.tvView(s).seats.find(x => x.name === 'A').asked, [7]); }
console.log('fails', fails);
process.exit(fails ? 1 : 0);
