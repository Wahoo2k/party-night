// Runs inside the TV and phone pages while they are filmed (film.mjs). The page gets a clock that only moves when the
// camera says so: timers, animation frames, CSS animations and videos all follow it, so every frame is sharp and smooth
// however slow the computer is. Sounds are not played but written down with their time, for mix.py.
(() => {
  if (window.__vt) return;
  const real = { setTimeout: setTimeout.bind(window), Date, fetch: fetch.bind(window) };
  const EPOCH = 1796000000000, t0 = window.__SEED || 1;
  let vt = 0, nid = 1, rafs = new Map(); const timers = new Map(), log = [];
  let seed = t0 * 7919; Math.random = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const D = class extends real.Date { constructor(...a) { a.length ? super(...a) : super(EPOCH + vt); } static now() { return EPOCH + Math.floor(vt); } };
  window.Date = D; performance.now = () => vt;
  const add = (fn, ms, iv, a) => { const id = nid++; timers.set(id, { at: vt + Math.max(iv ? 4 : 0, +ms || 0), iv: iv ? Math.max(4, +ms || 0) : 0, fn: typeof fn === 'function' ? () => fn(...a) : () => (0, eval)(fn) }); return id; };
  window.setTimeout = (fn, ms, ...a) => add(fn, ms, false, a); window.setInterval = (fn, ms, ...a) => add(fn, ms, true, a);
  window.clearTimeout = window.clearInterval = id => { timers.delete(id); };
  window.requestAnimationFrame = fn => { const id = nid++; rafs.set(id, fn); return id; }; window.cancelAnimationFrame = id => { rafs.delete(id); };
  window.requestIdleCallback = fn => add(() => fn({ didTimeout: false, timeRemaining: () => 10 }), 1, false, []); window.cancelIdleCallback = window.clearTimeout;
  // ---- sound, written down ----
  const RATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], urls = new Map();
  const length = raw => { const b = new Uint8Array(raw); let i = 0; if (b[0] === 0x49 && b[1] === 0x44) i = 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]); while (i < b.length - 4 && !(b[i] === 0xff && (b[i + 1] & 0xe0) === 0xe0)) i++; const v2 = (b[i + 1] & 0x18) !== 0x18, k = b[i + 2] >> 4; const br = v2 ? [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160][k] : RATES[k]; return ((b.length - i) * 8) / ((br || 128) * 1000); };
  window.fetch = async (u, o) => { const r = await real.fetch(u, o), s = String(u?.url || u); if (/\.mp3/.test(s)) { const ab = r.arrayBuffer.bind(r); r.arrayBuffer = async () => { const x = await ab(); urls.set(x.byteLength, s); return x; }; } return r; };
  const file = u => String(u).replace(/^https?:\/\/[^/]+\//, '').replace(/\?.*/, '');
  class Param { constructor(v) { this._v = v; this.ev = [[0, v, 'set']]; } get value() { return this._v; } set value(v) { this._v = v; this.ev.push([vt / 1000, v, 'set']); }
    setValueAtTime(v, t) { this._v = v; this.ev.push([t, v, 'set']); return this; } linearRampToValueAtTime(v, t) { this._v = v; this.ev.push([t, v, 'lin']); return this; } exponentialRampToValueAtTime(v, t) { this._v = v; this.ev.push([t, v, 'exp']); return this; }
    setTargetAtTime(v, t) { this._v = v; this.ev.push([t, v, 'set']); return this; } cancelScheduledValues() { return this; } }
  class Node2 { constructor(c) { this.context = c; this.out = null; } connect(n) { this.out = n; return n; } disconnect() {} }
  const chain = n => { const g = []; let x = n.out; while (x) { if (x.gain) g.push(x.gain.ev); x = x.out; } return g; };
  class AC { constructor() { this.state = 'running'; this.sampleRate = 44100; this.destination = new Node2(this); this.onstatechange = null; add(() => this.onstatechange?.(), 0, false, []); }
    get currentTime() { return vt / 1000; } resume() { return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); } addEventListener() {}
    createGain() { const n = new Node2(this); n.gain = new Param(1); return n; }
    createBiquadFilter() { const n = new Node2(this); n.frequency = new Param(350); n.Q = new Param(1); n._bq = true; return n; }
    createDynamicsCompressor() { const n = new Node2(this); for (const k of ['threshold', 'knee', 'ratio', 'attack', 'release']) n[k] = new Param(0); return n; }
    createStereoPanner() { const n = new Node2(this); n.pan = new Param(0); return n; }
    createAnalyser() { const n = new Node2(this); n.fftSize = 256; n.frequencyBinCount = 128; n.getByteFrequencyData = n.getByteTimeDomainData = () => {}; return n; }
    createMediaElementSource() { return new Node2(this); } createMediaStreamDestination() { const n = new Node2(this); n.stream = new MediaStream(); return n; }
    createOscillator() { const n = new Node2(this); n.frequency = new Param(440); n.detune = new Param(0); n.type = 'sine'; n.start = t => { n._e = { t: t || vt / 1000, kind: 'osc', type: n.type, f: n.frequency.ev, g: chain(n) }; if (n._e.g.length) log.push(n._e); }; n.stop = t => { if (n._e) n._e.end = t || vt / 1000; }; return n; }
    createBuffer(c, len, sr) { const d = new Float32Array(Math.min(len, 400000)); return { duration: len / sr, length: len, sampleRate: sr, getChannelData: () => d, noise: true }; }
    createBufferSource() { const n = new Node2(this); n.playbackRate = new Param(1); n.buffer = null; n.start = (t, off = 0) => { const b = n.buffer; if (!b) return; const at = Math.max(vt / 1000, t || 0); const flt = n.out?._bq ? { freq: n.out.frequency._v, q: n.out.Q._v, type: n.out.type } : null;
        n._e = { t: at, kind: b.noise ? 'noise' : 'clip', url: b.url && file(b.url), off, rate: n.playbackRate._v, loop: !!n.loop, dur: b.duration, flt, g: chain(n) }; log.push(n._e); if (!n.loop) add(() => { if (!n._stopped) n.onended?.(); }, (at * 1000 - vt) + ((b.duration - off) / n.playbackRate._v) * 1000, false, []); };
      n.stop = t => { n._stopped = !t; if (n._e) n._e.end = t || vt / 1000; }; return n; }
    decodeAudioData(raw, ok) { const b = { duration: length(raw), url: urls.get(raw.byteLength) || '' }; ok?.(b); return Promise.resolve(b); } }
  window.AudioContext = window.webkitAudioContext = AC;
  window.Audio = class { constructor(src) { this.src = src; this.volume = 1; this.playbackRate = 1; this.paused = true; this.ended = false; this.currentTime = 0; this.loop = false; }
    addEventListener(k, f) { this['on' + k] = f; } removeEventListener() {} load() {} setAttribute() {}
    async play() { this.paused = false; const raw = await real.fetch(this.src).then(r => { if (!r.ok) throw new Error('no file'); return r.arrayBuffer(); }); if (this.paused) return; this._e = { t: vt / 1000, kind: 'clip', url: file(this.src), off: 0, rate: this.playbackRate, loop: this.loop, dur: length(raw), g: [[[0, this.volume, 'set']]] }; log.push(this._e); if (!this.loop) add(() => { if (!this.paused) { this.ended = true; this.paused = true; this.onended?.(); } }, (this._e.dur / this.playbackRate) * 1000, false, []); }
    pause() { this.paused = true; if (this._e && !this._e.end) this._e.end = vt / 1000; } };
  // ---- video ----
  const VP = HTMLMediaElement.prototype, cur = Object.getOwnPropertyDescriptor(VP, 'currentTime'), nPause = VP.pause, vids = new Map();
  Object.defineProperty(VP, 'paused', { configurable: true, get() { return !vids.get(this)?.on; } });
  VP.play = function () { const s = vids.get(this) || {}; if (!s.on) { s.on = true; s.at = vt - cur.get.call(this) * 1000; if (this.ended || cur.get.call(this) >= (this.duration || 1e9) - 0.02) { s.at = vt; } vids.set(this, s); nPause.call(this); this.dispatchEvent(new Event('play')); add(() => this.dispatchEvent(new Event('playing')), 0, false, []); } return Promise.resolve(); };
  VP.pause = function () { const s = vids.get(this); if (s?.on) { s.on = false; this.dispatchEvent(new Event('pause')); } nPause.call(this); };
  const seek = (v, t) => new Promise(ok => { if (v.readyState < 1) return ok(); let d = false; const fin = () => { if (!d) { d = true; v.removeEventListener('seeked', fin); ok(); } }; v.addEventListener('seeked', fin); real.setTimeout(fin, 400); cur.set.call(v, t); });
  async function videos() {
    for (const v of document.querySelectorAll('video[autoplay]')) if (!vids.has(v)) { nPause.call(v); v.play(); }
    for (const [v, s] of vids) { if (!s.on) continue; if (v.readyState < 1) { s.at = vt; if (!v.isConnected && (s.idle = (s.idle || 0) + 1) > 200) vids.delete(v); continue; }
      let t = ((vt - s.at) / 1000) * (v.playbackRate || 1); const d = v.duration || 0;
      if (d && t >= d) { if (v.loop) { s.at += d * 1000; t -= d; } else { s.on = false; await seek(v, Math.max(0, d - 0.01)); v.dispatchEvent(new Event('ended')); continue; } }
      if (v.isConnected) await seek(v, t); }
  }
  // ---- CSS animations and transitions ----
  const seen = new WeakMap();
  function anims(ms) { for (const a of document.getAnimations()) { try {
    let t = seen.get(a); if (t === undefined) { a.pause(); t = 0; } else { if (a.playState === 'running') a.pause(); t += ms * (a.playbackRate || 1); }
    const end = a.effect?.getComputedTiming?.().endTime ?? Infinity; seen.set(a, t);
    if (t >= end) a.finish(); else a.currentTime = t; } catch {} } }
  const breathe = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); });
  async function step(ms) {
    const to = vt + ms; let n = 0;
    for (;;) { let best = null, bid = 0; for (const [id, x] of timers) if (x.at <= to && (!best || x.at < best.at)) { best = x; bid = id; } if (!best || n++ > 400) break;
      vt = Math.max(vt, best.at); if (best.iv) best.at = vt + best.iv; else timers.delete(bid); try { best.fn(); } catch (e) { console.error(e); } await 0; }
    vt = to; await breathe();
    const q = [...rafs.values()]; rafs = new Map(); for (const f of q) try { f(vt); } catch (e) { console.error(e); }
    anims(ms); await videos(); await breathe();
    return vt;
  }
  window.__vt = { step, log, now: () => vt };
})();
