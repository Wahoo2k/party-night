// Frame-rate meter for our own test screens (9 Dec, Tom: "record the frame rates when I'm playing so we can pinpoint
// where it is slowing down"). Only on a screen linked to an admin account (or with ?fps, which shows the readout but
// records nothing). Customers' screens never run it.
//
// A small readout sits in the top-left corner: frames a second now, and the lowest one-second stretch of this game.
// Every frame is counted against the game and the game's step on screen at that moment (or the menu), and each
// step's totals go to the admin page's counts as an 'fps' event: frames, milliseconds, the lowest one-second
// stretch, freezes (a single frame over 100 ms) and the box's model. No names, nothing typed, no game content.
//
// Cost: one extra frame callback that adds to a counter, and one tiny text change a second on an element that
// lays itself out apart from the page (contain: strict).
import { track, device, flushNow } from './track.js';

const FREEZE_MS = 100, SEND_EVERY = 3 * 60000;

// The box's model from the browser's description of itself: a Fire TV code (AFTMM…) or the Android model name
// (onn. 4K Pro, Chromecast…). Not personal: it names a kind of box.
export function model(ua = navigator.userAgent) {
  const fire = ua.match(/\bAFT[A-Z0-9]+/);
  if (fire) return fire[0];
  const a = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build\/|;|\))/);
  if (a && !/^(K|wv)$/.test(a[1].trim())) return a[1].trim().slice(0, 30);
  return device(ua).os;
}

// What the screen paints: CSS size times pixel ratio (px), and the TV app's drawing scale (rs, 1.5 = 1280x720 drawn
// for a 1920x1080 screen). Added 16 Dec to compare full and reduced drawing on the onn.
function screenSize() {
  if (typeof window === 'undefined' || !window.innerWidth) return {};
  const r = window.devicePixelRatio || 1;
  return { px: Math.round(innerWidth * r) + 'x' + Math.round(innerHeight * r), rs: window.__renderScale || 1 };
}

// Totals for one place (game + step): frames, time, lowest one-second rate, freezes.
const blank = () => ({ f: 0, ms: 0, low: Infinity, st: 0 });
export function summarize(buckets, mdl) {
  const out = [];
  for (const [key, b] of Object.entries(buckets)) {
    if (b.ms < 1500) continue;   // too short a look to say anything
    const [g, step] = key.split('\u0001');
    out.push({ k: 'fps', g, page: step.slice(0, 40), n: Math.round((b.f * 1000) / b.ms), d: { f: b.f, ms: Math.round(b.ms), low: Number.isFinite(b.low) ? Math.round(b.low) : null, st: b.st, m: mdl, ...(b.lite ? { lite: 1 } : {}), ...screenSize() } });
  }
  return out;
}

// where(): [game id or 'menu', step]. record: true sends the totals (admin screens); false only shows the readout.
export function startMeter(where, record) {
  if (startMeter.on) return; startMeter.on = true;
  const el = Object.assign(document.createElement('div'), { id: 'fpsmeter' });
  el.setAttribute('aria-hidden', 'true');
  document.body.append(el);
  const mdl = model();
  let buckets = {}, where_ = null, game = null, gameLow = Infinity, last = 0, n = 0, t0 = 0, frames = 0, ms = 0, st = 0, lastSend = performance.now();
  const send = () => {
    if (record) for (const e of summarize(buckets, mdl)) track(e.k, e);
    buckets = {}; lastSend = performance.now();
  };
  const loop = t => {
    requestAnimationFrame(loop);
    if (!last) { last = t0 = t; return; }
    const dt = t - last; last = t;
    if (dt > 2000) { t0 = t; n = frames = ms = st = 0; return; }   // hidden or asleep: not a frame worth counting
    n++; frames++; ms += dt; if (dt > FREEZE_MS) st++;
    if (t - t0 < 1000) return;
    // Once a second: fold the second into the place on screen now, and update the readout.
    const fps = (n * 1000) / (t - t0);
    let g = 'menu', step = 'menu';
    try { [g, step] = where(); } catch {}
    // Each step is sent as soon as the screen moves on (15 Dec: the TV app paused before the last minutes of a game were
    // sent, so a whole Nice Try final and its celebration went missing); the game's low resets with a new game.
    const here = g + '\u0001' + step;
    if (here !== where_ && where_ !== null) send();
    where_ = here;
    if (g !== game) { game = g; gameLow = Infinity; }
    const b = (buckets[g + '\u0001' + step] ||= blank());
    b.f += frames; b.ms += ms; b.st += st; b.low = Math.min(b.low, fps); if (document.body.classList.contains('lite')) b.lite = 1;   // Smooth mode was on: the readings are for the plain look
    gameLow = Math.min(gameLow, fps);
    el.textContent = `${Math.round(fps)} fps · low ${Math.round(gameLow)}`;
    el.className = fps >= 50 ? 'ok' : fps >= 30 ? 'meh' : 'bad';
    n = frames = ms = st = 0; t0 = t;
    if (performance.now() - lastSend > SEND_EVERY) send();
  };
  // Leaving or hiding the page sends what has been counted; coming back starts a fresh second.
  document.addEventListener('visibilitychange', () => { if (document.hidden) { send(); flushNow(); } last = 0; n = frames = ms = st = 0; });
  // The TV app also says when it is about to pause (js/sfx.js partyHush): send then too, as its timers are about to stop.
  window.__fpsFlush = () => { send(); flushNow(); };
  requestAnimationFrame(loop);
}
