// Face Down, everyone at once (5 Dec): every card accounted for, whole games by bots, the rules of a call.
import * as G from '../js/games/bluffcards.js';
import assert from 'node:assert';
const total = s => s.stock.length + s.discard.length + Object.values(s.table).reduce((a, c) => a + c.length, 0) + Object.values(s.hands).reduce((a, h) => a + h.length, 0);
let fails = 0, caught = 0, wrong = 0, outs = 0, rounds = 0;
for (let g = 0; g < 600; g++) {
  const n = 3 + (g % 6), players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), guard = 0, seen = '';
  while (s.phase !== 'over' && guard++ < 5000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    if (s.phase === 'reveal' && seen !== s.n) { seen = s.n; rounds++; caught += s.result.steps.filter(x => x.lied).length; wrong += s.result.steps.filter(x => !x.lied).length; outs += s.result.out.length; }
    assert.equal(total(s), n >= G.BIG_AT ? 105 : 53);   // 52 (two decks from 6 players, review 19 Dec) and one joker (C045)
    JSON.stringify(G.tvView(s, t));
    t += 1500; G.tick(s, t);
  }
  if (s.phase !== 'over') fails++;
  assert.ok(s.n <= s.max);
}
// Nobody sees anyone's played cards before the reveal (only how many).
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
{
  const s = G.setup(ps), t = Date.now();
  const card = s.hands.a[0];
  G.act(s, 'a', { type: 'play', ids: [card.id] }, t); assert.equal(s.phase, 'play');
  G.act(s, 'b', { type: 'play', ids: [s.hands.b[0].id, s.hands.b[1].id, s.hands.b[2].id, s.hands.b[3].id, s.hands.b[4].id] }, t); assert.equal(s.table.b.length, 4);   // at most 4 (C045)
  G.act(s, 'c', { type: 'play', ids: [s.hands.c[0].id] }, t); assert.equal(s.phase, 'call');
  for (const p of ['b', 'c']) assert.ok(!JSON.stringify(G.phoneView(s, p)).includes(`"id":${card.id},`));
  assert.ok(!JSON.stringify(G.tvView(s, t)).includes('"r":'));
  G.act(s, 'a', { type: 'call', who: 'a' }, t); assert.equal(s.calls.a, undefined);   // not yourself
}
// A caught liar takes the cards back plus one per caller (up to 2); a wrong caller loses points, never below zero.
{
  const s = G.setup(ps), t = Date.now(); s.rank = 6;
  s.hands.a = [{ id: 1, s: 0, r: 2 }, { id: 2, s: 0, r: 3 }]; s.hands.b = [{ id: 3, s: 1, r: 6 }, { id: 4, s: 1, r: 8 }]; s.hands.c = [{ id: 900, s: 9, r: 99, joker: true }, { id: 5, s: 2, r: 9 }];
  G.act(s, 'a', { type: 'play', ids: [1] }, t); G.act(s, 'b', { type: 'play', ids: [3] }, t); G.act(s, 'c', { type: 'play', ids: [900] }, t);
  G.act(s, 'a', { type: 'call', who: 'c' }, t); G.act(s, 'b', { type: 'call', who: 'a' }, t); G.act(s, 'c', { type: 'call', who: 'a' }, t);
  assert.equal(s.phase, 'reveal');
  assert.equal(s.hands.a.length, 1 + 1 + 2);        // kept one, took back one, two for the callers; the wrong call on c costs points, not a card
  assert.equal(s.scores.a, 0);
  assert.equal(s.scores.b, G.CATCH_PTS + G.CARD_PTS);   // caught a, and b's own card got away
  assert.equal(s.hands.b.length + s.hands.c.length, 1 + 1);
  assert.equal(s.result.steps.find(x => x.pid === 'c').lied, false);   // a joker is never a lie
}
// Three calls a game (24 Dec): each call uses one, trusting is free, and out of calls means you trust everyone without a tap.
{ const s = G.setup(ps); let t = Date.now(); const deal = () => { for (const p of 'abc') if (!s.table[p] && s.hands[p].length) G.act(s, p, { type: 'play', ids: [s.hands[p][0].id] }, t); };
  for (let i = 0; i < G.CALLS; i++) { deal(); assert.equal(G.phoneView(s, 'a').callsLeft, G.CALLS - i); G.act(s, 'a', { type: 'call', who: 'b' }, t); G.act(s, 'b', { type: 'call', who: 'none' }, t); G.act(s, 'c', { type: 'call', who: 'none' }, t); assert.equal(s.phase, 'reveal'); s.last = false; G.hostAct(s, 'next', t); }
  deal(); assert.equal(s.phase, 'call'); assert.equal(s.calls.a, 'none'); assert.equal(s.left.b, G.CALLS); G.act(s, 'a', { type: 'call', who: 'b' }, t); assert.equal(s.calls.a, 'none');
  s.left = { a: 0, b: 0, c: 0 }; G.hostAct(s, 'next', t); s.last = false; G.hostAct(s, 'next', t); deal(); assert.equal(s.phase, 'reveal', 'nobody left to call: straight to the reveal'); }
console.log('fails', fails, 'rounds', rounds, 'liars caught', caught, 'wrong calls', wrong, 'emptied hands', outs);
process.exit(fails ? 1 : 0);
