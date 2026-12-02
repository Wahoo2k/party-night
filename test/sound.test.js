// Noise Complaint rules: two cards from your own hand, no voting for yourself, votes pay, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/sound.js';
import { CARDS, PROMPTS } from '../js/games/sound-bank.js';
assert.equal(new Set(CARDS.map(c => c[0])).size, CARDS.length); CARDS.forEach(c => assert.ok(/^(guess|noise)-[a-z]+$/.test(c[0]) && c[1] && c[2], c[0]));
assert.equal(new Set(PROMPTS).size, PROMPTS.length);
for (let g = 0; g < 120; g++) { const ps = Array.from({ length: 3 + (g % 8) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), n = 0;
  while (s.phase !== 'over' && n++ < 4000) { JSON.stringify(G.tvView(s, t)); if (s.phase === 'vote') assert.ok(!JSON.stringify(G.tvView(s, t)).includes('"name":"B0","votes"')); for (const p of ps) { const hand = s.hands[p.pid]; assert.equal(new Set(hand).size, hand.length); const a = G.botAct(G.phoneView(s, p.pid, t)); if (a) G.act(s, p.pid, a, t); } t += 700; G.tick(s, t); }
  assert.equal(s.phase, 'over'); assert.equal(s.n, s.max); }
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p })), s = G.setup(ps), t = Date.now();
assert.ok(ps.every(p => s.hands[p.pid].length === G.HAND));
G.act(s, 'a', { type: 'pick', cards: [s.hands.b[0], s.hands.a[0]] }, t); assert.ok(!s.picks.a);            // not your card
G.act(s, 'a', { type: 'pick', cards: [s.hands.a[0], s.hands.a[0]] }, t); assert.ok(!s.picks.a);            // the same card twice
ps.forEach(p => G.act(s, p.pid, { type: 'pick', cards: s.hands[p.pid].slice(0, 2) }, t)); assert.equal(s.phase, 'play');
G.tick(s, s.deadline + 1); assert.equal(s.phase, 'vote');
G.act(s, 'a', { type: 'vote', for: 'a' }, t); assert.ok(!s.votes.a);                                         // no voting for yourself
G.act(s, 'a', { type: 'vote', for: 'b' }, t); G.act(s, 'b', { type: 'vote', for: 'c' }, t); G.act(s, 'c', { type: 'vote', for: 'b' }, t);
assert.equal(s.phase, 'vote');                                                                                // tomatoes still to throw
G.act(s, 'a', { type: 'boo', for: 'a' }, t); assert.ok(!s.boos.a);                                          // not at yourself
G.act(s, 'a', { type: 'boo', for: 'c' }, t); G.act(s, 'b', { type: 'boo', for: 'a' }, t); G.act(s, 'c', { type: 'boo', for: 'a' }, t);
assert.equal(s.phase, 'reveal'); assert.equal(s.scores.b, 2 * G.VOTE_PTS + G.WIN_PTS); assert.equal(s.scores.c, G.VOTE_PTS - G.BOO_PTS); assert.equal(s.scores.a, 0);
// the last prompt is the Mash-up: three sounds, double points
{ const s2 = G.setup(ps); s2.n = s2.max; assert.equal(G.need(s2), 3); }
assert.ok(ps.every(p => s.hands[p.pid].length === G.HAND - 2));
console.log('ok sound');
