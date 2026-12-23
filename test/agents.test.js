import * as G from '../js/games/agents.js';
import assert from 'node:assert';
assert.equal(new Set(G.WORDS).size, G.WORDS.length, 'dupe words');
assert.ok(G.WORDS.length >= 100);
// clue rules
const board = ['Moon', 'Sun', 'Star'];
assert.ok(!G.cleanClue('Moonlight', board).ok);
assert.ok(!G.cleanClue('two words', ['x']).ok === false); // first word only is used
assert.ok(!G.cleanClue('123', board).ok);
assert.ok(G.cleanClue('Space', board).ok);
// a short board word only blocks itself and its plural
assert.ok(G.cleanClue('Giant', ['Ant']).ok);
assert.ok(G.cleanClue('Pink', ['Ink']).ok);
assert.ok(!G.cleanClue('Ants', ['Ant']).ok);
assert.ok(!G.cleanClue('Suns', board).ok);
assert.ok(!G.cleanClue('Sta', ['Starfish']).ok);
assert.ok(!G.cleanClue('Moonbeams', board).ok);
// the board words are our list: none repeats, all short enough for a card
assert.ok(G.WORDS.length >= 262);
assert.ok(G.WORDS.every(w => /^[A-Z][a-z]{1,8}$/.test(w)), 'one plain word, at most 9 letters');
let fails = 0, prev = null; const out = { trap: 0, found: 0 };
for (let g = 0; g < 1500; g++) {
  const n = 4 + (g % 13);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, prev);
  assert.equal(s.key.length, 20); assert.equal(s.words.length, 20); assert.deepEqual([s.key.filter(k => k === 0).length, s.key.filter(k => k === 1).length].sort(), [6, 7]); assert.equal(s.key.filter(k => k === 'n').length, 6);   // C030: 4x5, 7/6/6/1
  assert.equal(s.key.filter(k => k === 'x').length, 1);
  let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 2000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 3000; G.tick(s, t);
  }
  if (s.phase !== 'over') { if (!fails) console.log('stuck', s.phase); fails++; } else out[s.why]++;
  prev = s;
}
// real players never see the key unless captain; TV never shows it mid-game
const ps = [0, 1, 2, 3, 4].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps);
const guesser = ps.find(p => !s.captain.includes(p.pid)).pid;
assert.ok(G.phoneView(s, guesser).board.every(b => b.k === null));
assert.ok(G.phoneView(s, s.captain[0]).board.every(b => b.k !== null));
assert.ok(G.tvView(s).board.every(b => b.k === null));
// only the captain on turn can clue; guesses only by guessers on turn
G.act(s, s.captain[1 - s.turn], { type: 'clue', word: 'Zap', n: 2 }); assert.equal(s.phase, 'clue');
G.act(s, s.captain[s.turn], { type: 'clue', word: 'Zap', n: 2 }); assert.equal(s.phase, 'guess'); assert.equal(s.guessesLeft, 3);
const offTeam = ps.find(p => s.teamOf[p.pid] !== s.turn).pid;
G.act(s, offTeam, { type: 'vote', i: 0 }); assert.ok(!s.revealed[0]);
console.log('fails', fails, out);
// 19 Dec: the waiting team marks words; a better read than the guessers means one bonus guess. Captains rotate.
{
  const ps = ['a', 'b', 'c', 'd', 'e', 'f'].map(x => ({ pid: x, name: x.toUpperCase() }));
  const s = G.setup(ps, () => 0.3, null, { teams: { a: 0, b: 0, c: 0, d: 1, e: 1, f: 1 } });
  const t = s.turn, cap = s.captain[t], other = ps.map(p => p.pid).filter(p => s.teamOf[p] !== t && p !== s.captain[1 - t]);
  G.act(s, cap, { type: 'clue', word: 'Zebra', n: 2 });
  assert.equal(s.phase, 'guess');
  const theirs = s.key.map((k, i) => (k === t ? i : -1)).filter(i => i >= 0);
  other.forEach(p => { G.act(s, p, { type: 'mark', i: theirs[0] }); G.act(s, p, { type: 'mark', i: theirs[1] }); G.act(s, p, { type: 'mark', i: theirs[2] }); });
  assert.deepEqual(s.marks[other[0]], [theirs[1], theirs[2]], 'only n marks, the oldest drops');
  assert.equal(G.phoneView(s, other[0]).canCall, true); assert.equal(G.phoneView(s, cap).canCall, false);
  G.hostAct(s, 'next');   // the guessers stop with nothing found; the markers had 2 of their words
  assert.equal(s.callNote.right, true); assert.equal(s.callNote.read, 2); assert.equal(s.bonus[1 - t], 1);
  assert.notEqual(s.captain[t], cap, 'a new captain next time');
  const cap2 = s.captain[s.turn]; G.act(s, cap2, { type: 'clue', word: 'Zebra', n: 1 });
  if (s.phase === 'guess') { assert.equal(s.guessesLeft, 3, 'one bonus guess'); assert.equal(s.bonus[s.turn], 0); }
  console.log('marks ok');
}
// Nobody left to guess: six turns with no guess end the game, and the team with more words found wins (23 Dec).
{ const s = G.setup(['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p }))); const t = s.turn;
  G.act(s, s.captain[t], { type: 'clue', word: 'Zebra', n: 1 });
  s.players.filter(p => s.teamOf[p.pid] === t && p.pid !== s.captain[t]).forEach(p => G.act(s, p.pid, { type: 'vote', i: s.key.indexOf(t) }));
  assert.equal(s.revealed.filter(Boolean).length, 1);
  let n = 0; while (s.phase !== 'over' && n < 20) { G.tick(s, s.deadline + 1); n++; }
  assert.equal(s.phase, 'over'); assert.equal(s.winner, t); assert.equal(s.why, 'quiet'); assert.ok(n >= 6 && n <= 7, 'turns ' + n);
}
process.exit(fails ? 1 : 0);
