import { AUDIO } from './media.js';
import { tap } from './tap.js';
import { rec } from './recorded.js';
// Sound effects synthesized with Web Audio, so there are no audio files to load or license.
import { store, DEMO, volOf } from './ui.js';
import { TUNES, programme, playing, upNext, advance } from './tunes.js';
import { TUNE_DATA } from './tune-data.js';

let ctx = null;
let master = null;
let on = DEMO ? false : store.get('pg-sfx') ?? true;
let ambient = null;

// Browsers only allow audio after a click or key press, so unlock on the first one. The TV and phone apps allow sound
// straight away, so the sound engine is also made as the page opens: there it starts running at once and the lobby
// music plays without anyone pressing a button first (it used to wait for the first press, which looked like the music
// sometimes not starting until someone moved around the menu).
const readyFns = [];
export const onAudioReady = fn => { readyFns.push(fn); if (ready()) fn(); };
const fireReady = () => { if (ready()) readyFns.forEach(f => { try { f(); } catch {} }); };
let hushed = false;   // the page is hidden (see hush below): the engine stays paused until it is back
// iPad and iPhone (9 Dec, Tom on an iPad TV with AirPods: few effects played): Safari puts the engine in an
// "interrupted" state when the sound route changes (AirPods connecting or switching, a call, Siri, a notification)
// and never brings it back by itself. It used to be woken only from "suspended", so after one interruption every
// effect stayed silent for the rest of the night. Now any state but running is woken: at the next press, when the
// page comes back, when an effect is asked for, and a few times after the interruption ends.
let lastWake = 0;
function wake(force) {
  if (!ctx || hushed || ctx.state === 'running' || ctx.state === 'closed') return;
  if (!force && Date.now() - lastWake < 1500) return;
  lastWake = Date.now();
  try { ctx.resume().then(fireReady, () => {}); } catch {}
}
function unlock() {
  if (ctx) return wake(true);
  try {
    // Safari 16.4+: play through the speakers or headphones even with the ring switch on silent, like the recorded
    // clips already did (made sounds go through Web Audio, which iOS otherwise mutes with the switch).
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
    ctx.onstatechange = () => {
      fireReady();
      if (ctx.state === 'running') warmCore();
      else if (ctx.state !== 'closed' && !hushed) [800, 2500, 6000].forEach(ms => setTimeout(() => wake(true), ms));
    };
    if (ctx.state === 'suspended') ctx.resume().then(fireReady, () => {});
    else setTimeout(warmCore, 0);   // after the module has finished loading
  } catch { ctx = null; }
}
['pointerdown', 'keydown', 'touchend'].forEach(e => addEventListener(e, unlock, { passive: true }));
if (!DEMO) unlock();

export const sfx = {
  // The game on screen (js/tv.js sets it): its own reveal and points sounds (<id>-reveal, <id>-points) play in place of
  // the shared ones once they are recorded (gap review, check 3: "its own sounds").
  game: '',
  get on() { return on; },
  set on(v) { on = v; store.set('pg-sfx', v); if (!v) stopAmbient(); },
};

const ready = () => on && ctx && ctx.state === 'running';
const now = () => ctx.currentTime;

let pitchK = 1;   // a made (not recorded) short sound is nudged in pitch each time it plays, like the recorded ones
function tone({ type = 'sine', f0, f1 = f0, t = 0, dur = 0.3, vol = 0.4, attack = 0.01, curve = 'exp', dest = master, bus = 'fx' }) {
  if (bus === 'music') vol *= danceVol(); else { vol *= volOf('fx'); f0 *= pitchK; f1 *= pitchK; }
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  const s = now() + t;
  o.frequency.setValueAtTime(f0, s);
  if (f1 !== f0) curve === 'exp' ? o.frequency.exponentialRampToValueAtTime(f1, s + dur) : o.frequency.linearRampToValueAtTime(f1, s + dur);
  g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(vol, s + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  o.connect(g).connect(dest);
  o.start(s);
  o.stop(s + dur + 0.05);
  return o;
}

function noise({ t = 0, dur = 0.2, vol = 0.3, freq = 1200, q = 1, type = 'bandpass', bus = 'fx' }) {
  if (bus === 'music') vol *= danceVol();
  const len = Math.ceil(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  const s = now() + t;
  g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(vol, s + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
  src.connect(f).connect(g).connect(master);
  src.start(s);
}

// A wolf howl: a rising then falling sine with vibrato, plus a softer echo.
function howl(t = 0, scale = 1, vol = 0.35) {
  const o = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lg = ctx.createGain();
  const g = ctx.createGain();
  const s = now() + t;
  o.type = 'sine';
  o.frequency.setValueAtTime(330 * scale, s);
  o.frequency.exponentialRampToValueAtTime(620 * scale, s + 0.6);
  o.frequency.setValueAtTime(620 * scale, s + 1.4);
  o.frequency.exponentialRampToValueAtTime(380 * scale, s + 2.4);
  lfo.frequency.value = 5.5;
  lg.gain.value = 9;
  lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, s);
  g.gain.exponentialRampToValueAtTime(vol, s + 0.35);
  g.gain.setValueAtTime(vol, s + 1.6);
  g.gain.exponentialRampToValueAtTime(0.0001, s + 2.5);
  o.connect(g).connect(master);
  o.start(s); lfo.start(s);
  o.stop(s + 2.6); lfo.stop(s + 2.6);
}

// A crowd of villagers, made from shaped noise: used for the reaction beat after a reveal.
function crowd({ t = 0, dur = 1.4, vol = 0.22, lo = 700, hi = 2600, rise = true }) {
  for (let i = 0; i < 7; i++) noise({ t: t + i * (dur / 9), dur: dur * 0.55, vol: vol * (rise ? 0.5 + i / 12 : 1 - i / 10), freq: lo + ((hi - lo) * (rise ? i : 6 - i)) / 6, q: 0.8 });
}
const COIN = [1319, 1480, 1661, 1760, 1976, 2217];
function coin(k) { tone({ type: 'square', f0: COIN[k] / 2, dur: 0.05, vol: 0.05 }); tone({ type: 'square', f0: COIN[k], t: 0.05, dur: 0.16, vol: 0.07 }); }
const SOUNDS = {
  // Coins landing in a score, each a step higher (coin1..coin6): the "collect" run after points.
  coin1() { coin(0); }, coin2() { coin(1); }, coin3() { coin(2); }, coin4() { coin(3); }, coin5() { coin(4); }, coin6() { coin(5); },
  // A firework bursting: a thump and a crackle.
  boom() { tone({ type: 'sine', f0: 120, f1: 40, dur: 0.5, vol: 0.4 }); for (let i = 0; i < 8; i++) noise({ t: 0.08 + i * 0.05, dur: 0.05, vol: 0.12, freq: 3000 + Math.random() * 3000, q: 1 }); },
  // Four bars of a disco groove: kick on every beat, open hats between, a bass walk.
  disco() { for (let b = 0; b < 16; b++) { const t = b * 0.27; tone({ type: 'sine', f0: 110, f1: 45, t, dur: 0.18, vol: 0.35 }); noise({ t: t + 0.135, dur: 0.08, vol: 0.09, freq: 8000, q: 0.7 }); tone({ type: 'square', f0: [110, 110, 165, 147][b % 4], t: t + 0.135, dur: 0.12, vol: 0.06 }); } [523, 659, 784, 1047].forEach((f, i) => tone({ type: 'triangle', f0: f, t: 2.16 + i * 0.27, dur: 0.25, vol: 0.1 })); },
  // A slot machine crank and a prize capsule popping open.
  crank() { for (let i = 0; i < 8; i++) tone({ type: 'square', f0: 220 + i * 30, t: i * 0.06, dur: 0.04, vol: 0.08 }); },
  capsule() { tone({ type: 'sine', f0: 400, f1: 1600, dur: 0.18, vol: 0.2 }); [1047, 1319, 1568, 2093].forEach((f, i) => tone({ type: 'triangle', f0: f, t: 0.2 + i * 0.08, dur: 0.4, vol: 0.14 })); },
  // Flicker Phrase: a neon tube striking (a stutter of clicks, then a warm hum and a soft glow tone), its own per-letter sound (C018).
  flicker() { [0, 0.045, 0.1].forEach((t, i) => noise({ t, dur: 0.025, vol: 0.1 + i * 0.03, freq: 3200, q: 2 })); tone({ type: 'sawtooth', f0: 120, t: 0.1, dur: 0.32, vol: 0.045 }); tone({ type: 'sine', f0: 698, f1: 740, t: 0.1, dur: 0.42, vol: 0.13 }); tone({ type: 'triangle', f0: 1397, t: 0.12, dur: 0.3, vol: 0.05 }); },
  ding() { tone({ type: 'sine', f0: 1568, dur: 0.55, vol: 0.22 }); tone({ type: 'sine', f0: 2093, t: 0.02, dur: 0.4, vol: 0.12 }); tone({ type: 'triangle', f0: 784, dur: 0.25, vol: 0.06 }); },
  cheer() { crowd({}); [784, 988, 1175, 1568].forEach((f, i) => tone({ type: 'triangle', f0: f, t: 0.15 + i * 0.09, dur: 0.5, vol: 0.12 })); },
  groan() { crowd({ dur: 1.1, vol: 0.16, lo: 300, hi: 900, rise: false }); tone({ type: 'sawtooth', f0: 220, f1: 130, dur: 0.9, vol: 0.1, curve: 'lin' }); },
  gasp() { noise({ dur: 0.35, vol: 0.25, freq: 2400, q: 0.6 }); noise({ t: 0.05, dur: 0.5, vol: 0.12, freq: 1200, q: 0.5 }); },
  laugh() { for (let i = 0; i < 6; i++) { noise({ t: i * 0.13, dur: 0.09, vol: 0.16, freq: 1100 + (i % 2) * 500, q: 1.2 }); tone({ type: 'triangle', f0: 520 - i * 30, t: i * 0.13, dur: 0.08, vol: 0.08 }); } },
  stamp() { tone({ type: 'sine', f0: 140, f1: 60, dur: 0.22, vol: 0.5 }); noise({ dur: 0.12, vol: 0.3, freq: 300, type: 'lowpass' }); },
  whoosh() { noise({ dur: 0.35, vol: 0.2, freq: 900, q: 0.4 }); tone({ type: 'sine', f0: 300, f1: 1400, dur: 0.3, vol: 0.05 }); },
  pop() { tone({ type: 'sine', f0: 500, f1: 1100, dur: 0.09, vol: 0.25 }); },
  lockin() { tone({ type: 'triangle', f0: 740, dur: 0.07, vol: 0.14 }); tone({ type: 'triangle', f0: 1110, t: 0.06, dur: 0.1, vol: 0.12 }); },
  points() { [660, 880, 1320].forEach((f, i) => tone({ type: 'triangle', f0: f, t: i * 0.07, dur: 0.25, vol: 0.16 })); },
  fanfare() { [523, 523, 659, 784, 1047].forEach((f, i) => tone({ type: 'square', f0: f, t: [0, 0.16, 0.32, 0.48, 0.72][i], dur: i === 4 ? 1.1 : 0.15, vol: 0.13 })); [262, 330, 392].forEach(f => tone({ type: 'triangle', f0: f, t: 0.72, dur: 1.1, vol: 0.1 })); },
  night() { howl(0, 1, 0.32); howl(0.5, 0.85, 0.14); tone({ type: 'sine', f0: 110, dur: 3, vol: 0.12, attack: 0.8 }); },
  dawn() { // rooster-ish crow then a bright chime
    tone({ type: 'sawtooth', f0: 500, f1: 900, dur: 0.18, vol: 0.18 });
    tone({ type: 'sawtooth', f0: 900, f1: 1100, t: 0.18, dur: 0.5, vol: 0.18, curve: 'lin' });
    tone({ type: 'sawtooth', f0: 1100, f1: 600, t: 0.68, dur: 0.35, vol: 0.15 });
    [784, 988, 1175].forEach((f, i) => tone({ type: 'triangle', f0: f, t: 1.2 + i * 0.12, dur: 1, vol: 0.2 }));
  },
  death() { [196, 185, 147].forEach((f, i) => tone({ type: 'triangle', f0: f, t: i * 0.45, dur: 0.9, vol: 0.3 })); noise({ t: 0, dur: 0.5, vol: 0.15, freq: 200, type: 'lowpass' }); },
  safe() { [523, 659, 784, 1047].forEach((f, i) => tone({ type: 'triangle', f0: f, t: i * 0.1, dur: 0.6, vol: 0.22 })); },
  vote() { tone({ type: 'square', f0: 880, dur: 0.12, vol: 0.12 }); tone({ type: 'square', f0: 660, t: 0.15, dur: 0.18, vol: 0.12 }); },
  drumroll() { for (let i = 0; i < 26; i++) noise({ t: i * 0.06, dur: 0.08, vol: 0.12 + i * 0.008, freq: 180, q: 0.7 }); noise({ t: 1.6, dur: 0.6, vol: 0.4, freq: 120, type: 'lowpass' }); },
  tick() { tone({ type: 'square', f0: 1400, dur: 0.05, vol: 0.08 }); },
  // Ten seconds left (Tom, 10 Dec: "when the clock is running out there should be some sort of audible warning"): a
  // clear two-note alarm, twice, then the ticks; the last five ticks are louder (tickhi).
  hurry() { [0, 0.18, 0.5, 0.68].forEach((t, i) => tone({ type: 'square', f0: i % 2 ? 988 : 1319, t, dur: 0.14, vol: 0.12 })); },
  tickhi() { tone({ type: 'square', f0: 1760, dur: 0.07, vol: 0.16 }); tone({ type: 'sine', f0: 880, dur: 0.09, vol: 0.12 }); },
  // The opening 3, 2, 1, GO! (26 Dec, Tom: it was silent): a low hit and a clear note for each number, then a chord on GO.
  count() { tone({ type: 'sine', f0: 150, f1: 62, dur: 0.24, vol: 0.42 }); tone({ type: 'triangle', f0: 587, dur: 0.3, vol: 0.2 }); tone({ type: 'square', f0: 1175, dur: 0.07, vol: 0.05 }); },
  countgo() { tone({ type: 'sine', f0: 170, f1: 50, dur: 0.4, vol: 0.45 }); noise({ dur: 0.35, vol: 0.14, freq: 2600, q: 0.5 }); [587, 740, 880, 1175].forEach((f, i) => tone({ type: 'triangle', f0: f, t: i * 0.02, dur: 0.75, vol: 0.13 })); },
  join() { tone({ type: 'triangle', f0: 660, dur: 0.12, vol: 0.2 }); tone({ type: 'triangle', f0: 990, t: 0.1, dur: 0.2, vol: 0.2 }); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone({ type: 'square', f0: f, t: i * 0.14, dur: i === 5 ? 0.9 : 0.16, vol: 0.12 })); },
  lose() { howl(0, 1.1, 0.35); [392, 370, 349, 330].forEach((f, i) => tone({ type: 'triangle', f0: f, t: 0.6 + i * 0.35, dur: 0.6, vol: 0.2 })); },
};

// Recorded effects kept decoded in memory, so they play at once and need no new audio player each time.
// Short effects only, and about two minutes of sound in all (some 40 MB), so a small TV stick keeps its memory;
// anything past that plays the old way.
const bufs = {}, loading = {}, KEEP_S = 120;
let kept = 0;
function loadBuf(n) {
  if (!ctx || bufs[n] || loading[n] || !rec.sfx.has(n)) return loading[n];
  return (loading[n] = fetch(`${AUDIO}sfx/${n}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(raw => new Promise((ok, no) => { const p = ctx.decodeAudioData(raw, ok, no); p?.catch?.(no); }))
    .then(b => { if (b.duration <= 6 && kept + b.duration <= KEEP_S) { bufs[n] = b; kept += b.duration; } }).catch(() => {}).finally(() => { delete loading[n]; }));
}
// A game's key sounds, every take, decoded ahead of time (Spin a Yarn, 10 Dec: Tom heard no drumroll on the TV; a take
// not yet in memory is dropped if it takes more than 450 ms to load, which a slow TV box often does).
export function preload(names) { for (const n of names) { const takes = [n]; for (let i = 2; rec.sfx.has(`${n}-${i}`); i++) takes.push(`${n}-${i}`); takes.forEach(loadBuf); } }
function oldWay(n, vol, rate) { try { const a = new Audio(`${AUDIO}sfx/${n}.mp3`); a.volume = vol; if (rate !== 1) { a.preservesPitch = false; a.playbackRate = rate; } a.play().catch(() => {}); } catch {} }
function playBuf(buf, vol, rate) {
  try {
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; src.playbackRate.value = rate; g.gain.value = vol;
    src.connect(g).connect(ctx.destination); src.start();
  } catch {}
}
// A sound that must stay in step with a video (the logo sting, 20 Dec: Tom heard nothing while the couch fell and the
// sound only at the end, because it was a new audio player that only began loading once the video was already
// playing, which on a TV box takes seconds). The file is fetched and decoded while the video loads, without waiting
// for the sound list, and started at the video's own position, so a late start still lands on the right frame.
export function loadClip(url) {
  unlock();
  if (!ctx) return Promise.resolve(null);
  return fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(raw => new Promise((ok, no) => { const p = ctx.decodeAudioData(raw, ok, no); p?.catch?.(no); })).catch(() => null);
}
export const engineOn = () => ready();
export function playClipAt(buf, at = 0, vol = 0.8) {
  if (!buf || !ready() || at >= buf.duration) return null;
  try {
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; g.gain.value = vol * volOf('fx');
    src.connect(g).connect(ctx.destination); src.start(0, Math.max(0, at));
    return () => { try { src.stop(); } catch {} };
  } catch { return null; }
}
// The narrator's clips through the sound engine too (9 Dec, Tom on an iPad: Map Dart's host spoke once all game, Real
// or Rubbish not at all). Each clip used to be a new audio player; iPad Safari can refuse one that no tap started, and
// another player starting (music, an effect) can pause it. When the engine is running, ui.js gets this player instead:
// the same few things an audio player does (play, pause, volume, speed, ended, onended, onerror), with nothing kept
// in memory once the clip has played. When the engine is down it gets nothing and uses an audio player as before.
class EngineClip {
  constructor(src) { this.src = src; this.ended = false; this.paused = true; this.onended = null; this.onerror = null; this._vol = 1; this.playbackRate = 1; this.preservesPitch = true; this._at = 0; this._node = null; this._buf = null; }
  set volume(v) { this._vol = v; if (this._g) try { this._g.gain.value = v; } catch {} }
  get volume() { return this._vol; }
  async play() {
    if (!this.paused || this.ended) return;
    this.paused = false;
    try {
      if (!this._buf) {
        const raw = await fetch(this.src).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
        this._buf = await new Promise((ok, no) => { const p = ctx.decodeAudioData(raw, ok, no); p?.catch?.(no); });
      }
    } catch (e) { this.paused = true; this.onerror?.(e); throw e; }
    if (this.paused) return;   // paused while loading
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = this._buf; src.playbackRate.value = this.playbackRate; g.gain.value = this._vol;
    src.connect(g).connect(ctx.destination);
    src.onended = () => { if (this._node !== src) return; this._node = null; this.ended = true; this.paused = true; this.onended?.(); };
    this._node = src; this._g = g; this._t0 = ctx.currentTime;
    src.start(0, Math.min(this._at, Math.max(0, this._buf.duration - 0.01)));
  }
  pause() {
    if (this.paused) return; this.paused = true;
    const n = this._node; this._node = null;
    if (n) { this._at += (ctx.currentTime - this._t0) * this.playbackRate; try { n.stop(); } catch {} }
  }
}
tap.clip = src => (ready() && !hushed ? new EngineClip(src) : null);

// The everyday effects (first take; the others load when first used), ready as soon as the engine runs.
const CORE = ['pop', 'ding', 'stamp', 'lockin', 'points', 'safe', 'win', 'lose', 'death', 'cheer', 'groan', 'gasp', 'laugh', 'whoosh', 'tick', 'vote', 'join', 'twist', 'fanfare', 'drumroll', 'boom', 'sting-comic', 'buzzer', 'thud', 'bleat', 'cup-shake'];
let coreWarm = false;
function warmCore() {
  if (coreWarm || !ctx || !rec.loaded) { if (!rec.loaded && ctx) setTimeout(warmCore, 1500); return; }
  coreWarm = true;
  CORE.forEach(n => loadBuf(n));
}

const lastTake = {};
const VARY = new Set(['pop', 'ding', 'flicker', 'stamp', 'tick', 'lockin', 'points', 'vote', 'join', 'safe', 'whoosh', 'lose', 'death', 'thud', 'bleat', 'cup-shake']);
export function play(name, opt = {}) {
  if (!quiet.on) tap.fn?.('play', [name]);
  if (!on || hushed) return;
  if (ctx && ctx.state !== 'running') wake();
  // 'reveal' and 'points' are the game's own sounds when recorded; 'reveal|pop' names what to play until then.
  const [own, until] = String(name).split('|');
  if ((own === 'reveal' || own === 'points') && sfx.game && rec.sfx.has(`${sfx.game}-${own}`)) name = `${sfx.game}-${own}`;
  else if (until) name = until;
  // A recorded effect, when one has been made for this name; the synthesized one otherwise.
  if (rec.sfx.has(name)) {
    // A sound can have extra takes on file (fanfare-2, fanfare-3…). One is picked at random, never the same twice running.
    const takes = [name]; for (let i = 2; rec.sfx.has(`${name}-${i}`); i++) takes.push(`${name}-${i}`);
    let pick = takes[Math.floor(Math.random() * takes.length)];
    if (takes.length > 1 && pick === lastTake[name]) pick = takes[(takes.indexOf(pick) + 1) % takes.length];
    lastTake[name] = pick;
    // Short effects also shift a little in pitch and speed each time, so a pop heard twenty times is never quite
    // the same pop. Longer, musical pieces (fanfares, stings, crowd sounds) are left as recorded.
    // While the host talks, effects come in under him (5 Dec, Tom: drumrolls and pops were as loud as his lines).
    const vol = (opt.loud ? 1 : ducked ? 0.4 : 0.8) * volOf('fx'), rate = VARY.has(name) ? 0.9 + Math.random() * 0.22 : 1;
    // Played from memory through the sound engine when it is running (9 Dec): iPad and iPhone Safari often refuse a
    // new audio player started by something other than a tap (a goat landing, a pin dropping), and each one also had
    // to load its file first, which over AirPods came late or not at all.
    if (ready() && bufs[pick]) return playBuf(bufs[pick], vol, rate);
    // Not in memory yet (a second or third take, a game's own sound): wait a moment for it to load and play it through
    // the engine (Tom, 9 Dec: some of Real or Rubbish's answer cards were silent on the iPad); only if that takes too
    // long, or the engine is down, use an audio player.
    const asked = Date.now(), load = loadBuf(pick);
    if (ready() && load) return void load.then(() => {
      if (Date.now() - asked > (opt.wait || 450)) return;   // a title sting may wait longer: it is started with its picture
      if (bufs[pick] && ready()) playBuf(bufs[pick], vol, rate); else oldWay(pick, vol, rate);
    });
    return oldWay(pick, vol, rate);
  }
  if (!ready()) return;
  // A plain clay character with no recording yet gets a little voice of its own, made here: three quick notes whose
  // pitch, shape and rhythm come from its number, so all twenty are different.
  const pc = /^char-p(\d+)$/.exec(name);
  if (pc) {
    const n = +pc[1], base = [262, 294, 330, 392, 440, 494, 523, 587, 659, 784][n % 10] * (n >= 10 ? 0.75 : 1), type = ['triangle', 'square', 'sine', 'sawtooth'][n % 4];
    const steps = [[1, 1.26, 1.5], [1.5, 1.26, 1], [1, 1.5, 1.26], [1, 1, 1.5], [1.26, 1, 1.68]][n % 5], gap = n % 3 === 0 ? 0.09 : n % 3 === 1 ? 0.13 : 0.07;
    try { steps.forEach((k, i) => tone({ type, f0: base * k, f1: base * k * (i === 2 ? (n % 2 ? 1.25 : 0.8) : 1.04), t: i * gap, dur: i === 2 ? 0.22 : 0.1, vol: type === 'square' || type === 'sawtooth' ? 0.16 : 0.3 })); } catch {}
    return;
  }
  // New sounds fall back to a close relative until their own recording exists.
  const kin = { reveal: 'lockin', 'board-ding': 'ding', twist: 'points', applause: 'cheer', stampede: 'stamp', page: 'whoosh', rise: 'whoosh', 'sting-fuse': 'sting-show' }[name];
  if (kin) return play(kin);
  if (!SOUNDS[name]) return;
  if (VARY.has(name)) pitchK = 0.91 + Math.random() * 0.2;
  try { SOUNDS[name](); } catch {} finally { pitchK = 1; }
}

// Quiet crickets under the night phase.
export function startAmbient() {
  if (startLoop('bed-night')) return;
  if (!ready() || ambient) return;
  const id = setInterval(() => {
    if (!ready()) return;
    const t = Math.random() * 0.4;
    for (let i = 0; i < 3; i++) tone({ type: 'sine', f0: 4200 + Math.random() * 300, t: t + i * 0.07, dur: 0.04, vol: 0.025 });
  }, 900);
  ambient = id;
}
export function stopAmbient() { clearInterval(ambient); ambient = null; stopLoop('bed-night'); }

// Phones: a short buzz when it's your turn (Android; iPhones ignore it).
// Inside the iPhone/iPad and Android apps the page talks to the app through this door: web views cannot vibrate, the apps can.
export const inApp = () => !!window.ReactNativeWebView;
export const toApp = m => { try { window.ReactNativeWebView?.postMessage(JSON.stringify(m)); } catch {} };
export const buzz = (p = 120) => { try { if (inApp()) return toApp({ t: 'buzz', p }); navigator.vibrate?.(p); } catch {} };
// Inside our apps (iPhone and Android), the games' own navigator.vibrate calls go to the app too: web views can't vibrate.
if (typeof window !== 'undefined' && inApp()) {
  try { Object.defineProperty(navigator, 'vibrate', { configurable: true, value: p => { if (p) toApp({ t: 'buzz', p }); return true; } }); } catch {}
}

// A single note, for games that play tunes or patterns.
// While the lobby's game preview is running, the games' own notes and music stay silent.
export const quiet = { on: false };
export function note(f, dur = 0.35, t = 0, type = 'triangle', vol = 0.35) { if (ready() && !quiet.on) tone({ type, f0: f, dur, t, vol }); }

// Pattern Parrot's animal calls (C012, 8 Dec): the recorded pp-<animal> when there is one (audio/SFX.md), else a short
// made-up call with the animal's own shape, so each pad still sounds like its animal and not like a note.
const CALLS = {
  frog: () => { tone({ type: 'square', f0: 190, f1: 150, dur: 0.09, vol: 0.2 }); tone({ type: 'square', f0: 210, f1: 140, dur: 0.12, t: 0.12, vol: 0.2 }); },
  duck: () => { tone({ type: 'sawtooth', f0: 640, f1: 470, dur: 0.12, vol: 0.18 }); tone({ type: 'sawtooth', f0: 620, f1: 450, dur: 0.12, t: 0.15, vol: 0.16 }); },
  owl: () => { tone({ type: 'sine', f0: 440, f1: 400, dur: 0.16, vol: 0.4, attack: 0.04 }); tone({ type: 'sine', f0: 420, f1: 360, dur: 0.22, t: 0.19, vol: 0.4, attack: 0.04 }); },
  cow: () => tone({ type: 'sawtooth', f0: 230, f1: 150, dur: 0.38, vol: 0.2, attack: 0.06, curve: 'lin' }),
  pig: () => { tone({ type: 'square', f0: 300, f1: 220, dur: 0.07, vol: 0.18 }); tone({ type: 'square', f0: 280, f1: 200, dur: 0.07, t: 0.09, vol: 0.18 }); tone({ type: 'square', f0: 320, f1: 210, dur: 0.08, t: 0.18, vol: 0.16 }); },
  cat: () => { tone({ type: 'triangle', f0: 620, f1: 900, dur: 0.14, vol: 0.32 }); tone({ type: 'triangle', f0: 900, f1: 620, dur: 0.18, t: 0.13, vol: 0.32 }); },
};
export function animal(kind) {
  if (rec.sfx.has('pp-' + kind)) return play('pp-' + kind);
  if (ready() && !quiet.on && CALLS[kind]) try { CALLS[kind](); } catch {}
}

// A bouncy dance loop (Freeze Dance). Pentatonic melody over a simple bass and a click beat.
// The music is the game, so it plays even with sound effects switched off (C093, Tom 8 Dec), at the music level (and
// half volume if music is set to off). Recorded tracks (music-dance, music-dance-2, -3 in audio/SFX.md) take over once
// they are on file; until then the four synthesized tunes play.
let music = null, danceTrack = null;
const danceVol = () => volOf('music') || 0.5;
const musicReady = () => !!ctx && ctx.state === 'running';
export function startMusic(seed = 0) {
  stopMusic();
  if (quiet.on) return;
  if (rec.sfx.has('music-dance')) {
    const takes = ['music-dance']; for (let i = 2; rec.sfx.has(`music-dance-${i}`); i++) takes.push(`music-dance-${i}`);
    try { const a = new Audio(`${AUDIO}sfx/${takes[Math.abs(seed) % takes.length]}.mp3`); a.loop = true; a.volume = 0.5 * danceVol(); a.currentTime = (Math.abs(seed) * 7) % 20; danceTrack = a; a.play().catch(() => {}); return; } catch {}
  }
  // Four tunes at four speeds, picked by the round, so Freeze Dance isn't the same song every time (one is slow motion).
  const TUNES = [
    { ms: 200, mel: [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 1047, 880, 784, 659, 523], bass: [131, 131, 165, 165, 196, 196, 175, 175] },
    { ms: 170, mel: [659, 784, 880, 988, 880, 784, 659, 587, 659, 880, 988, 1175, 988, 880, 784, 659], bass: [110, 110, 147, 147, 165, 165, 147, 147] },
    { ms: 240, mel: [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 659, 587, 494, 392], bass: [98, 98, 131, 131, 147, 147, 98, 98] },
    { ms: 330, mel: [523, 494, 440, 392, 440, 494, 523, 659, 587, 523, 494, 440, 392, 440, 494, 523], bass: [131, 131, 110, 110, 87, 87, 98, 98] },
  ];
  const { mel, bass, ms } = TUNES[Math.abs(seed) % TUNES.length];
  let i = seed % 16;
  music = setInterval(() => {
    if (!musicReady()) return;
    if (i % 2 === 0) tone({ type: 'square', f0: bass[(i >> 1) % 8], dur: 0.22, vol: 0.12, bus: 'music' });
    if ((i * 7 + seed) % 3 !== 0) tone({ type: 'triangle', f0: mel[(i * 5 + seed) % 16], dur: 0.2, vol: 0.18, bus: 'music' });
    if (i % 4 === 0) noise({ dur: 0.05, vol: 0.12, freq: 4000, type: 'highpass', bus: 'music' });
    i++;
  }, ms);
}
export function stopMusic() { clearInterval(music); music = null; if (danceTrack) { try { danceTrack.pause(); } catch {} danceTrack = null; } }

// A quiet thinking-music bed for phases where people are typing, drawing or deciding.
// 'hurry' is the same tune, faster and brighter, for the last ten seconds.
let bed = null, bedKind = '';
const BED = { think: { ms: 420, notes: [392, 0, 494, 587, 0, 494, 392, 0, 440, 0, 523, 659, 0, 523, 440, 0], bass: [98, 98, 110, 110] }, hurry: { ms: 210, notes: [523, 659, 784, 659, 523, 659, 784, 988, 587, 698, 880, 698, 587, 698, 880, 1047], bass: [131, 131, 147, 147] } };
// Each game family has its own recorded thinking music (bed-think-show, bed-think-noir…); a family without one, and
// the last-ten-seconds hurry music, use the shared recording.
let bedLoop = '';
export function startBed(kind = 'think', theme = '', exact = false) {   // exact: play that very recording, not one of its takes
  const name = kind === 'think' && theme && rec.sfx.has('bed-think-' + theme) ? 'bed-think-' + theme : 'bed-' + kind;
  if (rec.sfx.has(name)) { if (bedLoop && bedLoop !== name) stopLoop(bedLoop); clearInterval(bed); bed = null; bedKind = kind; bedLoop = name; startLoop(name, exact); return; }
  if (bedKind === kind && bed) return;
  stopBed();
  const b = BED[kind] || BED.think;
  let i = 0;
  bedKind = kind;
  bed = setInterval(() => {
    if (!ready()) return;
    const f = b.notes[i % 16];
    if (f) tone({ type: 'sine', f0: f, dur: 0.32, vol: 0.07 }), tone({ type: 'triangle', f0: f * 2, dur: 0.12, vol: 0.025 });
    if (i % 4 === 0) tone({ type: 'sine', f0: b.bass[(i >> 2) % 4], dur: 0.5, vol: 0.09 });
    i++;
  }, b.ms);
}
export function stopBedOnly() { clearInterval(bed); bed = null; bedKind = ''; if (bedLoop) stopLoop(bedLoop); bedLoop = ''; stopLoop('bed-think'); stopLoop('bed-hurry'); }
export function stopBed() { stopTheme(); stopBedOnly(); }

// A game's music (js/tunes.js says which tunes, and when they change). A theme (audio/THEMES.json) has a calm part that
// loops while people think and a tense part for a game's own tense moments; the older background tracks have
// one part. Loop points and volumes are measured from the recordings (js/tune-data.js, tools/tuneloops.py), so a loop
// comes round on the beat and no tune is much louder or quieter than another.
let theme = null;   // what is on: { id, take, buf, src, gain, mode, push, vol, next }
const themeBufs = {};
// Load-ahead (1 Dec): while the room is still in the lobby, the tune this game will open on is chosen, downloaded and,
// once sound is on, unpacked, so the music starts the moment the game does instead of after a pause on a slow TV.
const rawTheme = {};
let prog = null, nextProg = null;   // this game's programme (js/tunes.js), and the one made ready for the next game
const hasTune = n => rec.sfx.has(n);
const progFor = id => { if (prog?.id !== id) { prog = nextProg?.id === id ? nextProg : programme(id, hasTune); nextProg = null; } return prog; };
const fetchTheme = take => fetch(`${AUDIO}sfx/${take}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
// An unpacked tune is about 35 MB, so only the one playing and the newest other are kept.
function keepFew(take) { for (const n of Object.keys(themeBufs)) if (n !== take && n !== theme?.take) delete themeBufs[n]; }
async function unpack(take) {
  if (themeBufs[take]) return themeBufs[take];
  const raw = rawTheme[take] || fetchTheme(take); delete rawTheme[take];
  const buf = await ctx.decodeAudioData((await raw).slice(0));
  keepFew(take);
  return (themeBufs[take] = buf);
}
export async function warmTheme(id) {
  const p = prog?.id === id ? prog : nextProg?.id === id ? nextProg : (nextProg = programme(id, hasTune)); if (!p) return;
  const take = playing(p);
  if (themeBufs[take]) return;
  try {
    for (const n of Object.keys(rawTheme)) if (n !== take) delete rawTheme[n];
    if (ctx && !theme) await unpack(take); else await (rawTheme[take] = rawTheme[take] || fetchTheme(take));   // unpacked only between games
  } catch { delete rawTheme[take]; }
}
// Other recordings a game is about to use (its sting, its next tune): fetched once so they are on the device.
const warmed = new Set();
export function warmSounds(names) { for (const n of names) if (n && rec.sfx.has(n) && !warmed.has(n)) { warmed.add(n); if (n.startsWith('sting-')) loadBuf(n); else fetch(`${AUDIO}sfx/${n}.mp3`).catch(() => warmed.delete(n)); } }
export const hasTheme = id => !!TUNES[id]?.list.some(hasTune);
export const hasSound = n => rec.sfx.has(n);
// The game's music for this moment. `s`: the game's state (none on the ready screen, which plays the opening tune).
// `final`: the shell's "Final round!". `pick`: a game's own choice of recording (Medal Rush, one per event).
export function gameMusic(id, s, { mode = 'calm', push = false, final = false, pick = '', menu = false } = {}) {
  const p = progFor(id); if (!p) return false;
  const take = pick && hasTune(pick) ? pick : s ? advance(p, s, Date.now(), final) : playing(p);
  if (s && !pick) warmSounds(upNext(p));
  return startTune(id, take, { mode, push, menu, vol: p.loud * (p.last ? 1.25 : 1) });
}
// The game is over or ended: the next one starts its music afresh.
export function endMusic() { if (prog?.since) prog = null; }
const PUSH = 1.07;   // the end of a clock: about 7% faster and a semitone higher, on any tune
async function startTune(id, take, { mode = 'calm', push = false, menu = false, vol = 1 } = {}) {
  if (!ready() || (quiet.on && !menu) || !hasTune(take)) return false;
  let t = theme;
  if (t && t.id === id) {
    t.want = { mode, push };
    if (t.take === take) t.next = '';
    if (!t.buf) return true;   // still loading; it starts as wanted
    if (t.take === take) { if (t.mode !== mode) themeSwitch(mode); if (t.push !== push) themePush(push); return true; }
    if (t.next === take) { if (t.mode !== mode) themeSwitch(mode); if (t.push !== push) themePush(push); return true; }
    // A new tune for the same game: the old one plays on until the new one is ready, then they cross over.
    t.next = take;
    try {
      await unpack(take);
      if (theme !== t || t.next !== take) return false;
      t.next = '';
      themeFade(t, 1.4); theme = { id, take, buf: themeBufs[take], vol, want: t.want }; themePlay(theme, t.want.mode, 1.4, t.want.push);
      return true;
    } catch { if (t.next === take) t.next = ''; return false; }
  }
  stopTheme();
  t = theme = { id, take, mode, buf: null, src: null, gain: null, vol, want: { mode, push } };
  try {
    const buf = await unpack(take);
    if (theme !== t) return false;   // stopped while loading
    t.buf = buf; themePlay(t, t.want.mode, 0.8, t.want.push);
    return true;
  } catch { if (theme === t) theme = null; return false; }
}
const themeLevel = t => 0.32 * (TUNE_DATA[t.take]?.[4] || 1) * t.vol * (ducked ? 0.35 : 1) * held * volOf('music');
function themePlay(t, mode, fade, push = false) {
  const [a, b, c, d] = TUNE_DATA[t.take] || [0, t.buf.duration, 0, 0], tense = mode === 'intense' && d > 0;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = t.buf; src.loop = true; src.loopStart = tense ? c : a; src.loopEnd = Math.min(tense ? d : b, t.buf.duration);
  src.playbackRate.value = push ? PUSH : 1;
  g.gain.value = 0; g.connect(master); src.connect(g);
  g.gain.linearRampToValueAtTime(themeLevel(t), ctx.currentTime + fade);
  // Calm starts from the top once (with the intro) and after a tense moment carries on where it was: starting over each
  // time meant a game of short questions played the same first seconds all night. The tense part
  // carries on from its own last place too.
  const from = tense ? t.tenseAt || c : t.calmAt || 0; src.start(0, from);
  t.src = src; t.gain = g; t.mode = mode; t.push = push; t.pos = from; t.posAt = ctx.currentTime;
}
function themeFade(t, secs) {
  if (!t?.src) return;
  try { const g = t.gain.gain, at = ctx.currentTime; g.cancelScheduledValues(at); g.setValueAtTime(g.value, at); g.linearRampToValueAtTime(0, at + secs); t.src.stop(at + secs + 0.1); } catch {}
}
// Where in the recording the tune is now, looping and speed counted in.
function whereNow(t) {
  const at = t.pos + (ctx.currentTime - t.posAt) * (t.push ? PUSH : 1), { loopStart: a, loopEnd: b } = t.src;
  return at < b ? at : a + ((at - a) % (b - a));
}
function themeSwitch(mode) {
  const t = theme; if (!t?.buf || t.mode === mode) return;
  if (!TUNE_DATA[t.take]?.[3]) { t.mode = mode; return; }   // one part only
  t[t.mode === 'intense' ? 'tenseAt' : 'calmAt'] = whereNow(t);
  themeFade({ src: t.src, gain: t.gain }, 1.2);
  themePlay(t, mode, 1.2, t.push);
}
function themePush(on) {
  const t = theme; if (!t?.src) return;
  t.pos = whereNow(t); t.posAt = ctx.currentTime; t.push = on;
  try { const r = t.src.playbackRate, at = ctx.currentTime; r.cancelScheduledValues(at); r.setValueAtTime(r.value, at); r.linearRampToValueAtTime(on ? PUSH : 1, at + (on ? 0.6 : 1)); } catch {}
}
export function stopTheme() { const t = theme; theme = null; themeFade(t, 0.6); }
export const themeOn = () => !!theme;

// Recorded music. Each loop is a file in audio/sfx/ (listed in the manifest); with no file, nothing plays, except the
// thinking bed and night ambience, which keep their synthesized versions until recorded ones exist.
const loops = {};
let ducked = false, held = 1;
const level = name => (name.startsWith('bed-') ? 0.35 : 0.42) * (ducked ? 0.35 : 1) * (name.startsWith('bed-reveal') ? 1 : held) * volOf('music');   // a game's reveal music is what plays while its theme is held down
export function startLoop(name, exact = false) {
  if (!ready() || !rec.sfx.has(name) || loops[name]) return !!loops[name];
  // Music can have extra takes on file too (music-lobby-2, bed-think-3…): each time a loop starts it is a different one.
  const takes = [name]; for (let i = 2; !exact && rec.sfx.has(`${name}-${i}`); i++) takes.push(`${name}-${i}`);
  let pick = takes[Math.floor(Math.random() * takes.length)];
  if (takes.length > 1 && pick === lastTake['loop:' + name]) pick = takes[(takes.indexOf(pick) + 1) % takes.length];
  lastTake['loop:' + name] = pick;
  // If the browser refuses to start it (no press yet) or the file fails, forget it, so the next try starts it again
  // instead of thinking it is already playing.
  try { const a = new Audio(`${AUDIO}sfx/${pick}.mp3`); a.loop = true; a.volume = level(name); loops[name] = a;
    const drop = () => { if (loops[name] === a) delete loops[name]; };
    a.play().catch(drop); a.onerror = drop; return true; } catch { return false; }
}
export function stopLoop(name) { const a = loops[name]; if (a) { try { a.pause(); } catch {} delete loops[name]; } }
// Music drops under the narrator while a line is spoken.
// After a volume change in Settings: loops and the theme take the new level now.
export const relevel = () => duck(ducked);
export function duck(on, k = 0.15) { ducked = !!on; for (const [n, a] of Object.entries(loops)) a.volume = level(n); if (theme?.gain && ctx) { try { theme.gain.gain.setTargetAtTime(themeLevel(theme), ctx.currentTime, k); } catch {} } }
tap.duck = duck;
// A game's own music level for a moment (Spin a Yarn, 10 Dec: the music sits low under the reveal and drops out for
// the drumroll before the truth, then comes back with the stamp). 1 is normal; anything a game sets is put back to 1
// when the game's screen changes (js/tv.js).
export function holdMusic(k = 1, fade = 0.25) { k = Math.max(0, Math.min(1, +k)); if (k === held) return; held = k; duck(ducked, fade); }

// When the TV app goes to the background (another app is opened) or the page is hidden, everything goes silent:
// music and beds pause, effects and the narrator stop. It all picks up again when the page is back in front.
export function hush(on) {
  if (on) try { window.__fpsFlush?.(); } catch {}   // frame-rate log: send before the TV app's timers stop (js/fpsmeter.js)
  if (!!on === hushed) return; hushed = !!on;
  try { if (ctx) (on ? ctx.suspend() : ctx.resume())?.then?.(fireReady, () => {}); } catch {}
  for (const a of Object.values(loops)) { try { on ? a.pause() : a.play().catch(() => {}); } catch {} }
  const v = window.__voiceNow; try { if (v && !v.ended) on ? v.pause() : v.play().catch(() => {}); } catch {}
}
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => hush(document.hidden));
  window.partyHush = hush;   // the TV app calls this from its own pause and resume
}
