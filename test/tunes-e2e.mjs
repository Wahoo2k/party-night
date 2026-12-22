// The music engine in a real browser (js/sfx.js gameMusic): a tense moment and back carries on where it was, the end of
// a clock speeds the same tune up and back, a new tune crosses over, and only two unpacked tunes are kept.
import assert from 'node:assert';
import { chromium, CHROME } from '../tools/pw.mjs';
const base = process.env.BASE || 'http://localhost:8765/';
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.addInitScript(() => {
  window.__play = []; const S = AudioBufferSourceNode.prototype, st = S.start, sp = S.stop;
  S.start = function (w, off = 0, ...r) { if (this.loop) window.__play.push({ off, a: this.loopStart, rate: this.playbackRate, src: this, dur: this.buffer.duration }); return st.call(this, w, off, ...r); };
  S.stop = function (...a) { const e = window.__play.find(x => x.src === this); if (e) e.stopped = true; return sp.apply(this, a); };
});
await p.goto(base + 'robots.txt');   // a bare page: on the TV page the shell would stop the music at once
const r = await p.evaluate(async () => {
  const m = await import('/js/sfx.js'), wait = ms => new Promise(f => setTimeout(f, ms)), P = window.__play, out = {};
  const s = { phase: 'ask', n: 1, max: 3 }, go = o => m.gameMusic('fib', s, { menu: true, ...o });
  for (let i = 0; i < 50 && !(m.hasTheme('fib') && m.engineOn?.() !== false); i++) await wait(100);
  go(); for (let i = 0; i < 80 && !P.length; i++) await wait(100);
  await wait(1500); out.first = P[0].off; go({ push: true }); await wait(900); out.fast = P[0].rate.value; go(); await wait(1300); out.slow = P[0].rate.value; out.same = P.length;
  go({ mode: 'intense' }); await wait(700); out.tense = P[1].off - P[1].a; go(); await wait(200); out.back = P[2].off;
  go({ mode: 'intense' }); await wait(200); out.tense2 = P[3].off - P[3].a; go(); await wait(200);
  s.n = 3; go(); out.kept = !P[4].stopped; for (let i = 0; i < 80 && P.length < 6; i++) await wait(100);   // the last round
  out.big = P.length === 6; out.faded = !!P[4].stopped; m.stopBed(); await wait(100); out.off = P[5].stopped && !m.themeOn();
  return out;
});
console.log(JSON.stringify(r)); await b.close();
assert.equal(r.first, 0); assert.ok(Math.abs(r.fast - 1.07) < 0.001 && Math.abs(r.slow - 1) < 0.001); assert.equal(r.same, 1);
assert.ok(Math.abs(r.tense) < 0.01); assert.ok(r.back > 3 && r.back < 6, 'calm carries on: ' + r.back); assert.ok(r.tense2 > 0.4, 'tense carries on');
assert.ok(r.kept && r.big && r.faded && r.off); assert.deepEqual(errs, []);
console.log('ok tunes e2e');
