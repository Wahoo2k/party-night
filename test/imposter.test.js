import * as G from '../js/games/imposter.js';
import assert from 'node:assert';
for (const [c, ws] of Object.entries(G.WORDS)) for (const [w, hints] of Object.entries(ws)) { assert.ok(hints.length >= 3, w); for (const h of hints) assert.ok(G.cleanClue(h, w).ok, `bad hint ${h} for ${w}`); }
let res = { caught: 0, escaped: 0, guessed: 0 }, fails = 0;
let prev = null;
for (let g = 0; g < 1500; g++) {
  const n = 4 + (g % 9);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(players, Math.random, g % 5 ? prev : null, { short: g % 3 === 0 });
  if (prev && g % 5) assert.notEqual(s.imposter, prev.imposter);
  assert.equal(s.fast, n >= G.FAST_FROM, 'everyone types at once from 5 (C130)');
  let t = 0, guard = 0; const imps = [];
  while (s.phase !== 'over' && guard++ < 2000) {
    if (s.phase === 'roles' && imps[imps.length - 1] !== s.imposter + s.rnd) imps.push(s.imposter + s.rnd);
    for (const p of players) {
      const v = G.phoneView(s, p.pid);
      if (p.pid === s.imposter && s.phase !== 'result') assert.equal(v.word, null);
      if (s.phase === 'guess' && p.pid === s.imposter) { assert.ok(!JSON.stringify(v).includes(JSON.stringify(s.word)), 'the word itself is not sent to the guesser'); }
      const a = G.botAct(v);
      if (a) G.act(s, p.pid, a, t);
    }
    t += 1000; G.tick(s, t);
    if (s.phase === 'discuss') { t += 61000; G.tick(s, t); }
    if (s.phase === 'result') { assert.equal(s.clues.length, n * 2); res[s.result]++; G.hostAct(s, 'next', t); }
  }
  if (s.phase !== 'over') { fails++; console.log('stuck', s.phase); }
  assert.equal(imps.length, s.rounds, 'one imposter per round');
  assert.equal(new Set(imps.map(x => x.slice(0, -1))).size, s.rounds, 'a new imposter each round');
  assert.ok(Object.values(s.scores).some(x => x > 0));
  prev = s;
}
// A typed guess (26 Dec): a rude or empty one is not taken; the right word scores the imposter and the crew keeps its catch.
{
  const players = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(players, Math.random); G.hostAct(s, 'next', 0);
  while (s.phase === 'clues') G.hostAct(s, 'next', 0);
  G.hostAct(s, 'next', 0);
  players.forEach(p => G.act(s, p.pid, { type: 'vote', target: p.pid === s.imposter ? players.find(x => x.pid !== p.pid).pid : s.imposter }, 0));
  assert.equal(s.phase, 'guess');
  G.act(s, s.imposter, { type: 'guess', text: ' ' }, 0); assert.equal(s.phase, 'guess'); G.act(s, s.imposter, { type: 'guess', text: 'shit' }, 0); assert.equal(s.phase, 'guess');
  G.act(s, s.imposter, { type: 'guess', text: 'the ' + s.word.toLowerCase() }, 0);
  assert.equal(s.result, 'guessed'); assert.equal(s.gained[s.imposter], G.PTS.guessed);
  players.filter(p => p.pid !== s.imposter).forEach(p => assert.equal(s.gained[p.pid], G.PTS.crew + G.PTS.vote));
}
assert.ok(G.rightGuess('pengiun', 'Penguin', 'Animals') && !G.rightGuess('pengwen', 'Penguin', 'Animals') && G.rightGuess('pengin', 'Penguin', 'Animals') && G.rightGuess('Penguins', 'Penguin', 'Animals') && G.rightGuess('ski loge', 'Ski lodge', 'Places'));
assert.ok(!G.rightGuess('', 'Penguin', 'Animals') && !G.rightGuess('boat', 'Goat', 'Animals') && !G.rightGuess('Skateboarding', 'Snowboarding', 'Sports'));
for (const [c, ws] of Object.entries(G.WORDS)) for (const a of Object.keys(ws)) for (const b of Object.keys(ws)) if (a !== b) assert.ok(!G.rightGuess(a, b, c), `${a} is not ${b}`);
assert.equal(G.cleanClue('penguin', 'Penguin').ok, false);
assert.equal(G.cleanClue('penguins!', 'Penguin').ok, false);
assert.equal(G.cleanClue('ice', 'Penguin').text, 'ice');
assert.equal(G.cleanClue('cold icy water there', 'Penguin').text, 'cold icy');
assert.equal(G.cleanClue('shit', 'Penguin').ok, false);
const s = G.setup([0,1,2,3].map(i => ({ pid: 'p'+i, name: 'P'+i })));
const tv = JSON.stringify(G.tvView(s));
assert.ok(!tv.includes(s.word), 'TV leaks word'); 
console.log(res, 'fails', fails, 'scores sample', prev.scores);
process.exit(fails ? 1 : 0);
