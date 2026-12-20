// Every title clip has its still picture (shown by a TV too slow to start the clip): bash tools/clips/stills.sh
import fs from 'node:fs';
import assert from 'node:assert';
const s = fs.readFileSync(new URL('../js/tv.js', import.meta.url), 'utf8');
const ids = [...s.match(/const TITLE_CLIPS = \[([^\]]*)\]/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]);
assert(ids.length > 50);
for (const id of ids) for (const x of ['mp4', 'jpg']) assert(fs.existsSync(new URL(`../art/clips/title/${id}.${x}`, import.meta.url)), `art/clips/title/${id}.${x} is missing`);
console.log('titles ok');
