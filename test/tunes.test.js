// Game music (js/tunes.js, 22 Dec): every game has tunes that exist, pack mates never share one, a round brings a new
// one, and the last stretch brings the big one and keeps it.
import assert from 'node:assert';
import fs from 'node:fs';
import { TUNES, programme, playing, upNext, advance, hasLast, ROUND_MS, STEP_MS, LONG_MS } from '../js/tunes.js';
import { TUNE_DATA } from '../js/tune-data.js';
import { INFO } from '../js/games/list.js';
import { PACKS } from '../js/packs.js';

const OWN = ['freeze', 'copycat', 'sound'];   // games that make their own sound (OWN_AUDIO in js/tv.js)
const sfx = new Set(JSON.parse(fs.readFileSync(new URL('../audio/manifest.json', import.meta.url))).sfx);
for (const id of Object.keys(INFO)) assert.ok(OWN.includes(id) || TUNES[id], id + ' has no music in js/tunes.js');
for (const [id, t] of Object.entries(TUNES)) {
  const all = [...t.list, t.big].filter(Boolean);
  assert.equal(new Set(all).size, all.length, id + ' lists a tune twice');
  for (const n of all) {
    assert.ok(sfx.has(n) && fs.existsSync(new URL(`../audio/sfx/${n}.mp3`, import.meta.url)), `${id}: no recording ${n}`);
    const d = TUNE_DATA[n]; assert.ok(d, `${n}: run tools/tuneloops.py`);
    assert.ok(d[1] - d[0] >= 30 && d[4] >= 0.5 && d[4] <= 2.5, n);
    if (n.startsWith('theme-')) assert.ok(d[2] >= 67.5 && d[3] - d[2] >= 14 && d[3] <= 96, n);
  }
  if (t.big && INFO[id] && !['charades', 'shade', 'pindrop', 'potato', 'tower', 'describe', 'meld', 'faker', 'hide', 'quick', 'hunt', 'cookiejar'].includes(id)) assert.ok(hasLast(id), id + ' never reaches its last tune');   // the list: ROUNDS_OF in js/tv.js says it
}
for (const p of PACKS) { const by = {}; for (const id of p.games) for (const n of [...(TUNES[id]?.list || []), TUNES[id]?.big].filter(Boolean)) (by[n] ||= []).push(id); for (const [n, ids] of Object.entries(by)) assert.equal(ids.length, 1, `${p.id}: ${ids.join(' and ')} both play ${n}`); }

const has = n => sfx.has(n);
{ // opens on one of its own takes; a round shorter than a minute does not change it, a longer one does; the final sticks
  assert.equal(playing(programme('funny', has, () => 0)), 'theme-funny'); assert.equal(playing(programme('funny', has, () => 0.99)), 'theme-funny-2');
  const p = programme('fib', has, () => 0), s = { phase: 'ask', n: 1, max: 10 };
  assert.equal(advance(p, s, 1000), 'theme-fib'); s.n = 2; assert.equal(advance(p, s, 1000 + ROUND_MS - 1), 'theme-fib');
  s.phase = 'reveal'; assert.equal(advance(p, s, 1000 + ROUND_MS + 1), 'theme-fib');   // a new step of the same round
  s.n = 3; assert.equal(advance(p, s, 1000 + ROUND_MS + 2), 'theme-fib-2'); assert.deepEqual(upNext(p), ['bed-think-show-4', 'tune-fib-final']);
  s.phase = 'ask'; assert.equal(advance(p, s, 1000 + ROUND_MS + 3 + STEP_MS), 'bed-think-show-4');
  assert.equal(advance(p, s, 1000 + ROUND_MS + 4 + STEP_MS + LONG_MS), 'theme-fib');
  s.n = 10; assert.equal(advance(p, s, 6e5), 'tune-fib-final'); s.n = 1; assert.equal(advance(p, s, 9e9), 'tune-fib-final'); assert.deepEqual(upNext(p), []);
}
{ const p = programme('quick', has, () => 0); assert.equal(advance(p, { phase: 'vote', n: 0 }, 1), 'theme-quick'); assert.equal(advance(p, { phase: 'vote', n: 8 }, 2, true), 'bed-think-show-2'); }   // the shell's "Final round!"
assert.equal(programme('fib', n => n === 'theme-fib').big, ''); assert.equal(programme('nothing', has), null);
console.log('ok tunes');
