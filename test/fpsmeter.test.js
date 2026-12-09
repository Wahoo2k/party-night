// Frame-rate log for admin test screens (js/fpsmeter.js): the box model read from the browser, and the totals sent.
import assert from 'node:assert';
import { model, summarize } from '../js/fpsmeter.js';
assert.equal(model('Mozilla/5.0 (Linux; Android 9; AFTMM Build/PS7233; wv) AppleWebKit/537.36'), 'AFTMM');
assert.equal(model('Mozilla/5.0 (Linux; Android 12; onn. 4K Pro Build/STT1.211025; wv) AppleWebKit Chrome/120 PartyNightTV'), 'onn. 4K Pro');
assert.equal(model('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36'), 'Android');
assert.equal(model('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15'), 'Mac');
const ev = summarize({ ['quick\u0001reveal']: { f: 600, ms: 10000, low: 42.3, st: 2 }, ['menu\u0001menu']: { f: 10, ms: 900, low: 9, st: 0 } }, 'AFTMM');
assert.equal(ev.length, 1, 'a look under 1.5 s is dropped');
assert.deepEqual(ev[0], { k: 'fps', g: 'quick', page: 'reveal', n: 60, d: { f: 600, ms: 10000, low: 42, st: 2, m: 'AFTMM' } });
assert.ok(JSON.stringify(ev[0].d).length < 600, 'fits the server limit');
// nothing personal: only counts and the model
assert.deepEqual(Object.keys(ev[0].d).sort(), ['f', 'low', 'm', 'ms', 'st']);
console.log('fpsmeter ok');
