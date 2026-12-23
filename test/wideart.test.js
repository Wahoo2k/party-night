// Every game's big menu picture exists (a missing one leaves the menu's backdrop empty).
import { existsSync } from 'node:fs';
import { GAMES } from '../js/games/index.js';
import { wideArt } from '../js/art.js';
const ids = Array.isArray(GAMES) ? GAMES.map(g => g.meta.id) : Object.keys(GAMES);
const gone = ids.filter(id => !existsSync(new URL(`../${wideArt(id)}`, import.meta.url)));
if (ids.length < 60 || gone.length) { console.error(`FAIL wideart: ${ids.length} games, no picture for ${gone.join(', ')}`); process.exit(1); }
console.log(`ok wideart (${ids.length} games)`);
