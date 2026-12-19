// Noise Complaint, the guessing version (5 Dec): your own sounds only, no guessing your own, points for right guesses
// and for the noise-maker, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/sound.js';
import { CARDS, PROMPTS } from '../js/games/sound-bank.js';
assert.equal(new Set(CARDS.map(c => c[0])).size, CARDS.length); CARDS.forEach(c => assert.ok(/^(guess|noise)-[a-z]+$/.test(c[0]) && c[1] && c[2], c[0]));
assert.equal(new Set(PROMPTS).size, PROMPTS.length);
for (let g = 0; g < 150; g++) {
  const ps = Array.from({ length: 3 + (g % 8) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), n = 0;
  while (s.phase !== 'over' && n++ < 4000) {
    const tv = JSON.stringify(G.tvView(s, t));
    if (s.phase === 'guess') { assert.equal(new Set(s.options).size, G.OPTIONS); assert.ok(s.options.includes(s.secret[s.order[s.at]])); assert.ok(s.options.filter(k => Object.values(s.secret).includes(k)).length <= 2); /* C116: one other secret from the room at most */ assert.ok(!tv.includes('"right"')); }
    for (const p of ps) { const hand = s.hands[p.pid]; assert.equal(new Set(hand).size, hand.length); const v = G.phoneView(s, p.pid, t); if (s.phase === 'pick') assert.ok(!JSON.stringify(v).includes(PROMPTS[s.secret[ps.find(q => q.pid !== p.pid).pid]]) || s.secret[p.pid] === s.secret[ps.find(q => q.pid !== p.pid).pid]); const a = G.botAct(v); if (a) G.act(s, p.pid, a, t); }
    t += 700; G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.equal(s.n, s.max);
}
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p })), s = G.setup(ps), t = Date.now();
assert.ok(ps.every(p => s.hands[p.pid].length === G.HAND));
G.act(s, 'a', { type: 'pick', cards: [s.hands.b[0], s.hands.a[0]] }, t); assert.ok(!s.picks.a);            // not your card
G.act(s, 'a', { type: 'pick', cards: [s.hands.a[0], s.hands.a[0]] }, t); assert.ok(!s.picks.a);            // the same card twice
ps.forEach(p => G.act(s, p.pid, { type: 'pick', cards: s.hands[p.pid].slice(0, 2) }, t)); assert.equal(s.phase, 'guess');
const maker = s.order[0], right = s.options.indexOf(s.secret[maker]), others = ps.map(p => p.pid).filter(p => p !== maker);
G.act(s, maker, { type: 'guess', i: right }, t); assert.equal(s.guesses[maker], undefined);              // not your own
G.act(s, others[0], { type: 'guess', i: right }, t); G.act(s, others[1], { type: 'guess', i: (right + 1) % 4 }, t);
assert.equal(s.phase, 'show');
assert.equal(s.scores[others[0]], G.GUESS_PTS); assert.equal(s.scores[others[1]], 0); assert.equal(s.scores[maker], G.MAKER_PTS);
{ const s2 = G.setup(ps); s2.n = s2.max; assert.equal(G.need(s2), 3); }
console.log('ok sound');

// 9 Dec (Tom): 3 rounds by default, Long 4, Short 1; only the last is the Mash-up.
{
  const ps3 = [{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }, { pid: 'c', name: 'C' }];
  assert.equal(G.setup(ps3).max, 4); assert.equal(G.setup(ps3, Math.random, null, { long: true }).max, 5);   // 19 Dec: one more round at 3–4 players
  const ps5 = [...ps3, { pid: 'd', name: 'D' }, { pid: 'e', name: 'E' }]; assert.equal(G.setup(ps5).max, 3); assert.equal(G.setup(ps3, Math.random, null, { short: true }).max, 1);
}
