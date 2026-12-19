// Hint Squad rules: matching clues merge as echoes (a point each), hint cards, predictions, clue checks, the TV never shows the word early, whole games by bots.
import assert from 'node:assert';
import * as G from '../js/games/crew.js';
let fails = 0;
{ const gr = G.groupClues({ a: 'Ocean', b: 'oceans', c: 'Wave' }); assert.deepEqual(gr.map(x => [x.text, x.pids]), [['Ocean', ['a', 'b']], ['Wave', ['c']]]); assert.equal(G.echoCount(gr), 1); }
assert.equal(G.wordPts(0), 3); assert.equal(G.wordPts(1), 2); assert.equal(G.wordPts(5), 1);
assert.equal(G.hintFor('first', 'Beach'), 'Starts with B'); assert.equal(G.hintFor('len', 'Beach'), '5 letters'); assert.equal(G.hintFor('len', 'New Year'), '2 words: 3 + 4 letters');
assert.equal(G.categoryOf('Penguin'), 'Animals'); assert.equal(G.categoryOf('Banjo'), 'Music'); assert.equal(G.categoryOf('Wire'), 'Things');
assert.equal(G.cleanClue('two words', 'Beach').ok, false); assert.equal(G.cleanClue('Beaches', 'Beach').ok, false); assert.equal(G.cleanClue('sand', 'Beach').ok, true); assert.equal(G.cleanClue('x', 'Beach').ok, false); assert.equal(G.cleanClue('h2o', 'Water').ok, false);
assert.ok(G.rightGuess('  beaches ', 'Beach')); assert.ok(!G.rightGuess('bench', 'Beach'));
for (let g = 0; g < 200; g++) {
  const nP = 3 + (g % 8), players = Array.from({ length: nP }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), guard = 0;
  assert.equal(new Set(s.words).size, s.words.length);
  while (s.phase !== 'over' && guard++ < 4000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    const v = G.tvView(s, t), word = s.words[s.i];
    if (s.phase === 'clue' || s.phase === 'guess') assert.ok(!JSON.stringify(v).includes('"' + word + '"'), 'the TV never shows the word while it is being guessed');
    if (s.phase === 'clue' || s.phase === 'guess') { const gp = s.order[s.i % s.order.length]; assert.equal(G.phoneView({ ...s }, gp).word, undefined, 'the guesser\'s phone never has the word'); }
    t += 700; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; continue; }
  assert.ok(s.hits >= 0 && s.hits <= s.words.length); assert.ok(s.pts >= s.hits && s.pts <= 3 * s.hits);
}
// four people: two matching clues merge into one echo (a point off), a hint card, predictions, a right guess scores for the room
const ps = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i })); const s = G.setup(ps); const t0 = Date.now();
const gp = s.order[0], others = ps.map(p => p.pid).filter(p => p !== gp), word = s.words[0];
G.act(s, gp, { type: 'clue', text: 'cheat' }, t0); assert.equal(s.clues[gp], undefined);
G.act(s, others[0], { type: 'hint', k: 'first' }, t0); assert.equal(s.hint, null, 'only the guesser picks a hint');
G.act(s, gp, { type: 'hint', k: 'first' }, t0); G.act(s, gp, { type: 'hint', k: 'len' }, t0); assert.equal(s.hint.k, 'first'); assert.equal(G.tvView(s, t0).hint.text, 'Starts with ' + word[0].toUpperCase());
G.act(s, others[0], { type: 'clue', text: 'Zzyzx' }, t0); G.act(s, others[1], { type: 'clue', text: 'zzyzxs' }, t0); G.act(s, others[2], { type: 'clue', text: 'Qwfp' }, t0);
assert.equal(s.phase, 'guess'); assert.deepEqual(G.phoneView(s, gp).clues, [{ text: 'Zzyzx', n: 2 }, { text: 'Qwfp', n: 1 }]); assert.equal(G.tvView(s, t0).echoes, 1);
G.act(s, others[0], { type: 'predict', yes: true }, t0); G.act(s, others[1], { type: 'predict', yes: false }, t0); G.act(s, others[0], { type: 'predict', yes: false }, t0); G.act(s, gp, { type: 'predict', yes: true }, t0);
assert.deepEqual(s.predict, { [others[0]]: true, [others[1]]: false });
G.act(s, others[0], { type: 'guess', text: word }, t0); assert.equal(s.phase, 'guess');
G.act(s, gp, { type: 'guess', text: '  ' + word.toLowerCase() + ' ' }, t0); assert.equal(s.phase, 'guess', 'a quick guess waits for the host line'); assert.ok(G.phoneView(s, gp).held);
G.tick(s, t0 + G.GUESS_HOLD); assert.equal(s.phase, 'result'); assert.equal(s.hits, 1); assert.equal(s.pts, 2, 'a right guess is 3, less 1 for the echo');
assert.deepEqual(s.result.called, [others[0]]); assert.equal(s.scores[others[0]], 2); assert.equal(s.scores[others[1]], 1); assert.equal(s.scores[gp], 2);
assert.equal(G.tvView(s, t0).hits, 0); assert.equal(G.tvView(s, t0).pts, 0); assert.ok(!/The word was/.test(G.narration(s))); assert.equal(G.phoneView(s, gp).word, undefined);
let t = t0; for (let i = 0; i < 400 && s.phase !== 'over'; i++) { t += 4000; G.tick(s, t); }
assert.equal(s.phase, 'over');
console.log('fails', fails);
if (fails) process.exit(1);
