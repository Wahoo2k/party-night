// Ready-made faces for slow TVs (26 Dec): every face and mood has its picture, made from today's drawing.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import { createHash } from 'node:crypto';
import { FACES, FACES_V, MOODS, sized } from '../js/avatars.js';
const svgs = FACES.flatMap(n => MOODS.map(m => { assert.ok(fs.existsSync(`art/faces/${n}-${m}.webp`), `art/faces/${n}-${m}.webp is missing: node tools/faces.mjs`); return sized(n, m); }));
assert.equal(createHash('sha256').update(svgs.join('')).digest('hex').slice(0, 8), FACES_V, 'a face changed: run node tools/faces.mjs');
console.log('ok faces');
