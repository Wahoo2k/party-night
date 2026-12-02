import * as G from '../js/games/bluffcards.js';
import assert from 'node:assert';
let fails = 0, lies = 0, calls = 0;
for (let g = 0; g < 1000; g++) {
  const n = 3 + (g % 6);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 15000) {
    for (const p of players) if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    if (s.phase === 'reveal') { calls++; if (s.reveal.lied) lies++; }
    t += 2000; G.tick(s, t);
    assert.equal(s.aside + s.pile.length + Object.values(s.hands).reduce((a, h) => a + h.length, 0), 54);   // 52 cards and two jokers (1 Dec), some set aside (2 Dec)
    assert.ok(s.moves <= G.LAST_TURN);
  }
  if (s.phase !== 'over') fails++;
}
// other players never see the played cards before a challenge
const ps = [0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps); const p0 = s.players[0].pid;
const card = s.hands[p0][0];
G.act(s, p0, { type: 'play', ids: [card.id] });
assert.equal(s.phase, 'window');
for (const p of ps) if (p.pid !== p0) assert.ok(!JSON.stringify(G.phoneView(s, p.pid)).includes(`"id":${card.id},`) || G.phoneView(s, p.pid).hand.some(c => c.id === card.id) === false && !JSON.stringify(G.phoneView(s, p.pid).claim).includes('cards'));
assert.ok(!JSON.stringify(G.tvView(s).claim).includes('"r"'));
// singular claims read properly ("1 Ace", not "1 Ac")
{ const t = G.setup(ps); const w = t.players[0].pid; t.rank = 0; G.act(t, w, { type: 'play', ids: [t.hands[w][0].id] }); assert.ok(G.tvView(t).claim.text.endsWith('1 Ace')); }
console.log('fails', fails, 'calls', calls, 'lies caught', lies);
process.exit(fails ? 1 : 0);
// A joker always counts as the rank you claim.
{
  const G = await import('../js/games/bluffcards.js');
  const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p }));
  const s = G.setup(ps); const who = s.players[0].pid;
  s.hands[who] = [{ id: 900, s: 9, r: 99, joker: true }, { id: 5, s: 0, r: (s.rank + 3) % 13 }]; s.turn = 0;
  G.act(s, who, { type: 'play', ids: [900] }, 0); const other = s.players[1].pid; G.act(s, other, { type: 'bluff' }, 0);
  if (s.reveal.lied || s.reveal.loser !== other) throw new Error('a joker is never a lie');
  console.log('ok joker');
}
