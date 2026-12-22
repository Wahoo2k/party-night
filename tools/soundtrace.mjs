// Live sound trace: plays a game on the TV page in a real browser (sound on, bots playing) and writes down every
// sound the TV starts, stops or turns up/down, with the time. tools/soundmix.py then rebuilds what the room would
// have heard from those notes and the real files, checks it, and writes a listenable mp3 and a picture.
//
//   python3 -m http.server 8765 &   (from the repo root)
//   node tools/soundtrace.mjs <outdir> <game> [seconds=240] [bots=5]
//   python3 tools/soundmix.py <outdir>/<game>
//
// Nothing in the game's code changes: the notes come from watching the browser's own audio calls.
import { chromium, CHROME } from './pw.mjs';
import fs from 'node:fs';

const [out = '/tmp/trace', game = 'funny', secs = '240', nbots = '5'] = process.argv.slice(2);
const dir = `${out}/${game}`; fs.mkdirSync(dir, { recursive: true });
const base = (process.env.BASE || 'http://localhost:8765/');

const hook = () => {
  const T0 = performance.now(), log = (window.__snd = []);
  const t = () => Math.round(performance.now() - T0);
  const ids = new WeakMap(); let n = 0; const id = o => { if (!ids.has(o)) ids.set(o, ++n); return ids.get(o); };
  const path = s => { try { return new URL(s, location.href).pathname.replace(/^\//, ''); } catch { return String(s); } };
  // <audio> / new Audio(): effects, music loops, the narrator
  const M = HTMLMediaElement.prototype, play = M.play, pause = M.pause;
  M.play = function () {
    const me = this, i = id(me);
    if (!me.__hooked) { me.__hooked = 1; me.addEventListener('ended', () => log.push({ t: t(), ev: 'end', id: i })); me.addEventListener('error', () => log.push({ t: t(), ev: 'error', id: i, src: path(me.src) })); }
    log.push({ t: t(), ev: 'play', kind: 'el', id: i, src: path(me.currentSrc || me.src), vol: me.volume, rate: me.playbackRate, loop: me.loop, at: me.currentTime });
    const p = play.call(this);
    p?.catch?.(e => log.push({ t: t(), ev: 'refused', id: i, why: String(e && e.name) }));
    return p;
  };
  M.pause = function () { if (ids.has(this)) log.push({ t: t(), ev: 'stop', id: id(this) }); return pause.call(this); };
  const vd = Object.getOwnPropertyDescriptor(M, 'volume');
  Object.defineProperty(M, 'volume', { ...vd, set(v) { if (ids.has(this) && Math.abs(v - this.volume) > 1e-3) log.push({ t: t(), ev: 'vol', id: id(this), vol: v }); vd.set.call(this, v); } });
  // Web Audio: the game themes (decoded files on looping buffer sources) and synthesized tones
  const tag = new WeakMap();
  const f0 = window.fetch;
  window.fetch = async function (u, ...r) {
    const res = await f0.call(this, u, ...r); const url = path(typeof u === 'string' ? u : u.url);
    if (/\.mp3$/.test(url)) { const ab = res.arrayBuffer.bind(res); res.arrayBuffer = async () => { const b = await ab(); tag.set(b, url); return b; }; }
    return res;
  };
  const sl = ArrayBuffer.prototype.slice;
  ArrayBuffer.prototype.slice = function (...a) { const r = sl.apply(this, a); if (tag.has(this)) tag.set(r, tag.get(this)); return r; };
  const BAC = window.BaseAudioContext?.prototype || window.AudioContext.prototype, dec = BAC.decodeAudioData;
  BAC.decodeAudioData = function (ab, ...r) { const url = tag.get(ab); return dec.call(this, ab, ...r).then(buf => { if (url) tag.set(buf, url); return buf; }); };
  const S = AudioBufferSourceNode.prototype, ss = S.start, sp = S.stop;
  S.start = function (when = 0, offset = 0, ...r) {
    const lag = Math.max(0, (when - this.context.currentTime) * 1000);
    log.push({ t: t() + Math.round(lag), ev: 'play', kind: 'buf', id: id(this), src: tag.get(this.buffer) || '(unknown buffer)', at: offset, rate: this.playbackRate.value, loop: this.loop, ls: this.loopStart, le: this.loopEnd, vol: 0.32 * 0.55 });
    return ss.call(this, when, offset, ...r);
  };
  S.stop = function (when = 0, ...r) { const lag = Math.max(0, (when - this.context.currentTime) * 1000); log.push({ t: t() + Math.round(lag), ev: 'stop', id: id(this) }); return sp.call(this, when, ...r); };
  const AP = AudioParam.prototype, lr = AP.linearRampToValueAtTime;
  AP.linearRampToValueAtTime = function (v, at) { if (v > 1 && v < 1.2 || this.__rate) { this.__rate = 1; log.push({ t: t(), ev: 'speed', to: v }); } return lr.call(this, v, at); };   // the last ten seconds play faster
  const O = OscillatorNode.prototype, os = O.start;
  O.start = function (...a) { log.push({ t: t(), ev: 'synth' }); return os.apply(this, a); };
};

const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
await ctx.addInitScript(hook);
const tv = await ctx.newPage();
const errs = [], missing = [];
tv.on('pageerror', e => errs.push(e.message));
tv.on('response', r => { if (/\/audio\//.test(r.url()) && r.status() >= 400) missing.push(`${r.status()} ${new URL(r.url()).pathname}`); });
await tv.goto(base + 'tv.html?local=1&plainbots=1');
await tv.waitForSelector('.code');
await tv.mouse.click(5, 5);   // a press, as on a real remote, so the sound engine runs
await tv.waitForTimeout(4000);   // lobby music
for (let i = 0; i < +nbots; i++) await tv.click('[data-host=addbot]');
await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`)?.click(), game);
await tv.waitForTimeout(800);
const shots = [];
const startAt = await tv.evaluate(() => performance.now());
await tv.click('[data-host=start]'); await tv.waitForTimeout(600);
if (await tv.$('[data-host=start]')) await tv.click('[data-host=start]');
const t0 = Date.now(); let overAt = 0;
while (Date.now() - t0 < +secs * 1000) {
  await tv.waitForTimeout(1000);
  // Walkthroughs and "tap Next" holds wait for a press on the TV; press on, the way a host would.
  const next = await tv.$('[data-host=next], [data-host=skipintro], [data-host=go]');
  if (next && (Date.now() - t0) % 7000 < 1000) await next.click().catch(() => {});
  if ((Date.now() - t0) % 20000 < 1000) { const f = `${dir}/shot-${String(Math.round((Date.now() - t0) / 1000)).padStart(3, '0')}.jpg`; await tv.screenshot({ path: f, type: 'jpeg', quality: 60 }); shots.push(f); }
  const over = await tv.$('[data-host=again], .podium');
  if (over && !overAt) overAt = Date.now();
  if (overAt && Date.now() - overAt > 12000) break;
}
const log = await tv.evaluate(() => window.__snd);
const meta = { game, bots: +nbots, gameStartMs: Math.round(startAt), ranSeconds: Math.round((Date.now() - t0) / 1000), finished: !!overAt, errors: errs, missing, shots };
fs.writeFileSync(`${dir}/events.json`, JSON.stringify({ meta, log }, null, 1));
console.log(`${game}: ${log.length} sound events, ${meta.ranSeconds}s, finished=${meta.finished}, page errors=${errs.length}, missing files=${missing.length}`);
await b.close();
