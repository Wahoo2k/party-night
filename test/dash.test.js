// Sketch Sprint rules: judging guesses, falling points, the word never leaks, the artist is paid per guesser, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/dash.js';
assert.equal(new Set(G.WORDS).size, G.WORDS.length); assert.ok(G.WORDS.length >= 150);
assert.equal(G.judge('Cats', 'cat'), 'right'); assert.equal(G.judge('ice-cream!', 'ice cream'), 'right'); assert.equal(G.judge('girafe', 'giraffe'), 'close'); assert.equal(G.judge('dog', 'cat'), 'wrong'); assert.equal(G.judge('polar', 'polar bear'), 'close'); assert.equal(G.judge('', 'cat'), 'wrong');
assert.equal(G.pointsAt(0), 300); assert.equal(G.pointsAt(G.TIMES.draw), 100); assert.ok(G.pointsAt(35000) < 300 && G.pointsAt(35000) > 100);
assert.equal(G.hint('ice cream', 0).join(''), '___ _____'); assert.equal(G.hint('giraffe', 0.6).filter(c => c !== '_').length, 1); assert.equal(G.hint('giraffe', 0.8).filter(c => c !== '_').length, 2);
for (let g = 0; g < 150; g++) {
  const ps = Array.from({ length: 3 + (g % 8) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), n = 0;
  while (s.phase !== 'over' && n++ < 6000) {
    if (s.phase === 'draw') { assert.ok(!JSON.stringify(G.tvView(s, t)).includes('"' + s.word + '"'), 'the TV never shows the word while drawing'); }
    for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); } t += 900; G.tick(s, t);
  }
  assert.equal(s.phase, 'over');
}
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), s = G.setup(ps); let t = Date.now(); const art = s.order[0], others = ps.map(p => p.pid).filter(p => p !== art);
assert.equal(G.phoneView(s, others[0]).choices, undefined); G.act(s, others[0], { type: 'word', i: 0 }, t); assert.equal(s.phase, 'pick');
assert.deepEqual(G.phoneView(s, art).hard, [false, false, true]); G.act(s, art, { type: 'word', i: 1 }, t); assert.equal(s.phase, 'draw'); const w = s.word;
assert.equal(G.phoneView(s, art).word, w); assert.ok(!JSON.stringify(G.phoneView(s, others[0])).includes(w));
G.act(s, art, { type: 'draft', strokes: [{ c: 1, w: 1, p: [1, 2, 3, 4] }] }, t); assert.equal(G.tvView(s, t).strokes.length, 1);
G.act(s, others[0], { type: 'draft', strokes: [] }, t); assert.equal(s.strokes.length, 1, 'only the artist draws');
G.act(s, art, { type: 'guess', text: w }, t); assert.equal(Object.keys(s.got).length, 0, 'the artist cannot guess');
G.act(s, others[0], { type: 'guess', text: 'zzzz' }, t + 1000); assert.equal(G.phoneView(s, others[0]).last, 'wrong'); assert.equal(G.tvView(s, t).feed[0].text, 'zzzz');
G.act(s, others[0], { type: 'guess', text: w.toUpperCase() }, t + 2000); assert.equal(s.got[others[0]].pts, G.pointsAt(2000));
G.act(s, others[0], { type: 'guess', text: w }, t + 3000); assert.equal(s.feed.length, 2);
G.act(s, others[1], { type: 'guess', text: w }, t + 40000); assert.equal(s.phase, 'draw');
G.hostAct(s, 'next', t + 70000); assert.equal(s.phase, 'result'); assert.equal(s.scores[art], 100); assert.equal(s.scores[others[2]], 0);
assert.equal(G.tvView(s, t).scores.every(x => x.score === 0), true); assert.equal(G.phoneView(s, art).word, undefined);
G.tick(s, t + 73000); assert.equal(G.phoneView(s, art).pts, 100); assert.equal(G.tvView(s, t).word, w);
// Everyone draws, 45 s turns from 9 players (C133); a finder's bet pays +50 when right (C134).
{ const ps = Array.from({ length: 12 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), s = G.setup(ps); assert.equal(s.order.length, 12); assert.equal(s.drawMs, G.BIG_DRAW);
  const t = Date.now(); G.act(s, s.order[0], { type: 'word', i: 0 }, t); assert.equal(s.deadline - t, G.BIG_DRAW);
  const guessers = ps.map(p => p.pid).filter(p => p !== s.order[0]);
  G.act(s, guessers[0], { type: 'bet', all: false }, t); assert.equal(s.bets[guessers[0]], undefined, 'only a finder bets');
  G.act(s, guessers[0], { type: 'guess', text: s.word }, t + 1000); G.act(s, guessers[0], { type: 'bet', all: false }, t + 1000);
  G.act(s, guessers[1], { type: 'guess', text: s.word }, t + 1000); G.act(s, guessers[1], { type: 'bet', all: true }, t + 1000);
  const b0 = s.scores[guessers[0]];
  G.hostAct(s, 'next', t + 5000); assert.equal(s.result.all, false); assert.deepEqual(s.result.betWon, [guessers[0]]);
  assert.equal(s.scores[guessers[0]] - b0, s.got[guessers[0]].pts + G.BET); }
// 24 Dec: another everyday name for the same thing is right, and the four choices never hold two right answers.
for (const [g, w] of [['bike', 'bicycle'], ['Plane', 'airplane'], ['TV', 'television'], ['burgers', 'hamburger'], ['sofa', 'couch'], ['rubber duck', 'bathtub duck']]) assert.equal(G.judge(g, w), 'right', g);
for (const w of Object.keys(G.ALSO)) assert.ok(G.WORDS.includes(w), w);
for (const w of G.WORDS) { const s = G.setup(ps); s.choices = [w, w, w]; G.act(s, s.order[0], { type: 'word', i: 0 }); assert.equal(new Set(s.four).size, 4, w); assert.equal(s.four.filter(x => G.judge(x, w) === 'right').length, 1, w); }
// 24 Dec (Tom): with 3 or 4 players everyone draws twice, never twice running; Short stays at once each.
for (const n of [3, 4, 5]) { const q = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), o = G.setup(q).order; assert.equal(o.length, n <= G.SMALL ? n * 2 : n);
  for (const p of q) assert.equal(o.filter(x => x === p.pid).length, n <= G.SMALL ? 2 : 1);
  assert.ok(o.every((x, i) => x !== o[i + 1])); assert.equal(G.setup(q, Math.random, null, { short: true }).order.length, Math.min(n, 4)); }
// 24 Dec: one of the three words is hard and pays the artist double; it is not said on the TV or the guessers' phones while they draw.
for (const w of G.HARD) assert.ok(G.WORDS.includes(w), w);
{ const s = G.setup(ps), t = Date.now(), art = s.order[0]; G.act(s, art, { type: 'word', i: 2 }, t); const o = ps.map(p => p.pid).filter(p => p !== art); assert.ok(!('hard' in G.tvView(s, t)) && !('hard' in G.phoneView(s, o[0])));
  for (const p of o) G.act(s, p, { type: 'guess', text: s.word }, t); assert.equal(s.scores[art], 3 * G.ARTIST_HARD); }
{ let prev = null; for (let g = 0; g < 60; g++) { const s = G.setup(ps, Math.random, prev); let n = 0;
  while (s.phase !== 'over' && n++ < 50) { if (s.phase === 'pick') { assert.equal(s.choices.filter(w => G.HARD.has(w)).length, 1); assert.equal(new Set(s.choices).size, 3); } G.hostAct(s, 'next'); } prev = s; } }
console.log('ok dash');
// 25 Dec (Tom's flag 230): every word has a kind to show, and a kind never says the word.
for (const w of G.WORDS) { assert.ok(G.kindOf(w), `no kind for ${w}`); assert.ok(!G.kindOf(w).toLowerCase().split(' ').includes(w), w); }
