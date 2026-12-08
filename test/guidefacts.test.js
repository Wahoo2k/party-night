import assert from 'node:assert/strict';
import { GAMES } from '../js/games/index.js';
import { FACTS } from '../js/games/guide.js';
import { SHELVED } from '../js/packs.js';

// How-to facts (js/games/guide.js FACTS) agree with what each game allows (review 7 Dec: twelve games said a player
// count or length the game doesn't have). "Best with" must sit inside the game's own player range, and the length is a
// whole number of minutes. (0 means "all night": Dares.)
const bad = [];
for (const [id, f] of Object.entries(FACTS)) {
  if (SHELVED.includes(id)) continue;   // kept for when the game comes back
  const G = GAMES[id]; if (!G) { bad.push(`${id}: in FACTS but not a game`); continue; }
  const m = G.meta, b = /^(\d+)(?:\s+to\s+(\d+))?$/.exec(String(f[0]));
  if (!b) { bad.push(`${id}: best "${f[0]}" is not "N" or "N to M"`); continue; }
  const lo = +b[1], hi = +(b[2] || b[1]);
  if (lo > hi) bad.push(`${id}: best "${f[0]}" runs backwards`);
  if (lo < m.min || hi > m.max) bad.push(`${id}: best "${f[0]}" is outside ${m.min}–${m.max} players`);
  if (!Number.isInteger(f[1]) || f[1] < 0 || f[1] > 60) bad.push(`${id}: ${f[1]} minutes`);
  if (typeof f[2] !== 'string' || !f[2]) bad.push(`${id}: no mood`);
}
assert.deepEqual(bad, [], bad.join('\n'));
console.log('guidefacts: ok');
