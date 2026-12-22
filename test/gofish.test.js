import * as G from '../js/games/gofish.js';
import assert from 'node:assert';
let fails = 0;
// The game's own clock moves with the test's. On the real clock the bots waited for the TV after the first ask and never
// played again, so every game ran on 30 s timeouts and about 1 in 60,000 hit the step limit ("stuck", 22 Dec).
const realNow = Date.now; let clock = realNow(); Date.now = () => clock;
for (let g = 0; g < 1500; g++) {
  const n = 2 + (g % 5);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = clock, guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (const p of players) if (Math.random() < 0.95) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 2000; clock = t; G.tick(s, t);
    if (s.phase === 'play') { const me = s.players[s.turn].pid; assert.ok(s.hands[me].length && s.players.some(p => p.pid !== me && s.hands[p.pid].length), 'whoever is up has a card and somebody to ask'); }
    const cards = s.deck.length + Object.values(s.hands).reduce((a, h) => a + h.length, 0) + Object.values(s.books).reduce((a, b) => a + b.length * 4, 0);
    assert.equal(cards, 52);
  }
  if (s.phase !== 'over') { if (!fails) console.log('stuck', JSON.stringify(Object.values(s.hands).map(h => h.length)), s.deck.length); fails++; }
  else assert.equal(Object.values(s.books).reduce((a, b) => a + b.length, 0), 13);
}
Date.now = realNow;
// Taking someone's last card with fish left in the pond: you go again, and they draw so you have somebody to ask.
{ const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], () => 0.3);
  s.turn = s.players.findIndex(p => p.pid === 'a'); s.hands.a = [{ id: 900, r: 5 }, { id: 901, r: 6 }]; s.hands.b = [{ id: 902, r: 5 }]; const pond = s.deck.length;
  G.act(s, 'a', { type: 'ask', r: 5, target: 'b' }); assert.equal(s.players[s.turn].pid, 'a'); assert.equal(s.hands.b.length, 1); assert.equal(s.deck.length, pond - 1); }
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
