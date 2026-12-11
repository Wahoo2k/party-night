// Fill in the Funny's robot voice (11 Dec 2026): the server's sound effect, its copy of the word filter, and what the
// game asks to have read.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { readWav, writeWav, robotize, robotWav } from '../supabase/functions/party-voice/robot.js';
import * as G from '../js/games/funny.js';

// The server checks answers with the same word list the phones use: its copy must match js/names.js exactly.
assert.equal(readFileSync('supabase/functions/party-voice/names.js', 'utf8'), readFileSync('js/names.js', 'utf8'), 'copy js/names.js to supabase/functions/party-voice/names.js');
const { isRude } = await import('../supabase/functions/party-voice/names.js');
assert.ok(isRude('what the fuck'));
assert.ok(!isRude('A sandwich with feelings'));

// WAV in and out, 16-bit mono, the rate kept.
const rate = 16000, n = rate;
const tone = new Float32Array(n).map((_, i) => 0.5 * Math.sin((2 * Math.PI * 220 * i) / rate));
const wav = writeWav(tone, rate);
assert.equal(wav.length, 44 + n * 2);
const back = readWav(wav);
assert.equal(back.rate, rate);
assert.ok(Math.abs(back.samples[100] - tone[100]) < 1e-3);
// A header with an extra chunk before "data" (some services add one) still reads.
const extra = new Uint8Array(wav.length + 12); extra.set(wav.subarray(0, 36)); extra.set([76, 73, 83, 84, 4, 0, 0, 0, 0, 0, 0, 0], 36); extra.set(wav.subarray(36), 48);
new DataView(extra.buffer).setUint32(4, extra.length - 8, true);
assert.equal(readWav(extra).samples.length, n);
assert.throws(() => readWav(new Uint8Array(60)));

// The robot: same length, peak evened out, and clearly not the same sound (the ring modulator moves the pitch).
const r = robotize(tone, rate);
assert.equal(r.length, n);
const peak = Math.max(...r.map(Math.abs));
assert.ok(peak > 0.8 && peak <= 0.851, 'peak ' + peak);
let diff = 0; for (let i = 0; i < n; i++) diff += Math.abs(r[i] / peak - tone[i] / 0.5); assert.ok(diff / n > 0.2, 'changed');
assert.equal(readWav(robotWav(wav)).samples.length, n);
assert.equal(robotize(new Float32Array(10), rate).every(x => x === 0), true, 'silence stays silent');

// What the game hands the robot: the answers on screen, in order, only while the room votes.
assert.deepEqual(G.readAloud({ phase: 'vote', answers: [{ text: 'a' }, { text: 'b' }, { text: 'c' }] }), ['a', 'b', 'c']);
assert.deepEqual(G.readAloud({ phase: 'finalVote', list: [{ text: 'x' }, { text: 'y' }] }), ['x', 'y']);
assert.equal(G.readAloud({ phase: 'result', answers: [{ text: 'a' }] }), null);
assert.equal(G.readAloud({ phase: 'write' }), null);
console.log('robovoice ok');
