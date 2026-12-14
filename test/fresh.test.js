// Repeat questions (Tom, 14 Dec): the least recently shown comes first and nothing starts the list over.
import assert from 'node:assert';
import { freshFirst, remember, freshOrder } from '../js/games/cards.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));

// 1. the helper: unseen first, then the oldest; what was just shown is always last
{ const o = freshFirst([0, 1, 2, 3, 4, 5], [4, 1, 3]); assert.deepEqual(new Set(o.slice(0, 3)), new Set([0, 2, 5])); assert.deepEqual(o.slice(3), [4, 1, 3]); }
assert.deepEqual(remember([1, 2, 3], [2, 9], 3), [3, 2, 9]);
{ let prev = null; const seen = []; for (let g = 0; g < 5; g++) { const f = freshOrder(10, prev, 4); seen.push(f.order.slice(0, 4)); prev = { seenIdx: f.seenIdx }; } assert.equal(new Set(seen.slice(0, 2).flat()).size, 8); for (let g = 1; g < 5; g++) assert.ok(seen[g].every(i => !seen[g - 1].includes(i)), 'freshOrder repeated the game before'); }

// 2. games handed the last game's state: no repeats until the list is used up, and then the oldest first
async function chain(file, ids, games, players = P(6), opts = {}) {
  const g = await import('../js/games/' + file + '.js'); let prev = null; const out = [];
  for (let n = 0; n < games; n++) { const s = g.setup(players, Math.random, prev, opts); out.push(ids(s)); prev = s; }
  return out;
}
const flat = a => a.flat();
const noRepeat = (name, lists) => { const all = flat(lists); assert.equal(new Set(all).size, all.length, name + ': a repeat before the list ran out'); };
{ const W = await import('../js/games/whosaid.js'), n = W.setup(P(4)).qs.length + 3, k = Math.floor(71 / n);
  const lists = await chain('whosaid', s => [...s.qs, ...s.lqs], k + 3);
  noRepeat('Who Said That?', lists.slice(0, k));
  // past the end of the list it starts on the ones asked longest ago, never the last game's
  for (let i = k; i < lists.length; i++) assert.ok(lists[i].every(q => !lists[i - 1].includes(q)), 'Who Said That? repeated the game before'); }
noRepeat('Flicker Phrase', await chain('spin', s => s.puzzles, 20));
noRepeat('Bracket Battle', await chain('bracket', s => s.prompts, 30));
noRepeat('Crowd Pleaser', await chain('crowd', s => s.qs, 14));
noRepeat('Nice Try', await chain('bluff', s => s.facts, 25));
noRepeat('Trivia Board, Last Card', await chain('trivia', s => [s.finalIdx], 25));
noRepeat('Brain Teasers', await chain('rebus', s => s.list, 35));

// 3. Noise Complaint: every situation on screen (secrets and the others offered) is new for five games of six
{ const S = await import('../js/games/sound.js'); let prev = null, t = 1e12; const games = [];
  for (let g = 0; g < 5; g++) { const s = S.setup(P(6), Math.random, prev), shown = new Set(); let guard = 0;
    while (s.phase !== 'over' && guard++ < 2000) { if (s.phase === 'guess') s.options.forEach(k => shown.add(k)); for (const p of s.players) { const a = S.botAct(S.phoneView(s, p.pid, t)); if (a) S.act(s, p.pid, a, t); } t += 4000; S.tick(s, t, Math.random); }
    assert.ok(shown.size > 20, 'Noise Complaint test did not play'); for (const old of games) assert.ok([...shown].every(k => !old.has(k)), 'Noise Complaint showed a situation from an earlier game');
    games.push(shown); prev = s; }
  assert.equal(new Set(prev.usedPrompts).size, prev.usedPrompts.length, 'usedPrompts has doubles'); }
console.log('fresh ok');
