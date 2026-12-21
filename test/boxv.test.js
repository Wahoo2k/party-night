// The box pictures' fingerprints match the picture files. Stale: a changed box would keep showing its old picture.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boxFile } from '../tools/boxv.mjs';
assert.equal(fs.readFileSync(new URL('../js/boxv.js', import.meta.url), 'utf8'), boxFile(), 'js/boxv.js is stale: run node tools/boxv.mjs');
console.log('boxv ok');
