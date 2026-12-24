import { claimFx, fxBusy } from './fxgate.js';
// Little celebrations on the TV, in the spirit of platform games (Tom, 30 Nov): points you can see, a hype meter the
// room fills with reactions, prize hats. Our own look and sounds; nothing from any other game.

const reduce = () => (matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('calm'));
// Smooth mode (16 Dec, traced on the onn 4K Pro): a score step's coins (up to nine a player, each its own animation that
// removes itself) restyled the page on nearly every frame for 1.7 s. On a slow box the score just catches, with a ding.
const lite = () => document.body.classList.contains('lite');

// Plays a class's animation again without forcing a layout: the class comes off now and back on two frames later.
// (The old way, remove + read offsetWidth + add, made the onn TV lay out the whole screen each time: 20-50 ms, 5 Dec.)
export function replayClass(el, ...cls) {
  if (!el) return;
  el.classList.remove(...cls);
  requestAnimationFrame(() => requestAnimationFrame(() => el.isConnected && el.classList.add(...cls)));
}

// Coins burst out of a player's character and get pulled into their score, one rising "ding" each.
// scorers: how many score at this moment. A full room shares about 30 coins: ten players with six each took the onn from
// 55 to 30-40 frames a second whenever points landed (23 Dec).
export function coinBurst(row, d, play, scorers = 1) {
  if (!row || !row.isConnected || reduce() || !(d > 0)) return;
  if (lite()) { setTimeout(() => { if (row.isConnected) { play?.('coin1'); replayClass(row, 'fxcatch'); } }, 600); return; }
  const from = (row.querySelector('[data-who]') || row).getBoundingClientRect(), to = (row.querySelector('b') || row).getBoundingClientRect();
  const n = Math.max(3, Math.min(9, Math.round(30 / Math.max(1, scorers)), Math.round(Math.log10(d + 1) * 2.4)));
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'fxcoin';
    const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, x1 = to.left + to.width / 2, y1 = to.top + to.height / 2;
    const ang = (Math.PI * 2 * i) / n + Math.random() * 0.6, r = 50 + Math.random() * 40;
    c.style.left = x0 + 'px'; c.style.top = y0 + 'px';
    document.body.append(c);
    const mid = [Math.cos(ang) * r, Math.sin(ang) * r - 40];
    const a = c.animate([
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
      { transform: `translate(calc(-50% + ${mid[0]}px), calc(-50% + ${mid[1]}px)) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(calc(-50% + ${x1 - x0}px), calc(-50% + ${y1 - y0}px)) scale(.5)`, opacity: 0.9 },
    ], { duration: 900 + i * 70, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' });
    a.onfinish = () => { c.remove(); if (i < 6) play?.('coin' + (i + 1)); if (i === n - 1) { replayClass(row, 'fxcatch'); } };
  }
}

// Coins from one element (a letter tile) down into a player's score row.
export function coinsFrom(from, row, n = 4, play) {
  if (!from?.isConnected || !row?.isConnected || reduce()) return;
  if (lite()) { setTimeout(() => { if (row.isConnected) { play?.('coin2'); replayClass(row, 'fxcatch'); } }, 600); return; }
  const a = from.getBoundingClientRect(), b = (row.querySelector('[data-who]') || row.querySelector('b') || row).getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'fxcoin';
    c.style.left = a.left + a.width / 2 + 'px'; c.style.top = a.top + a.height / 2 + 'px'; document.body.append(c);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), sx = (i - (n - 1) / 2) * 26;
    c.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: `translate(calc(-50% + ${sx}px), calc(-50% - 40px)) scale(1.1)`, opacity: 1, offset: 0.25 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.6)`, opacity: 0.9 }], { duration: 950 + i * 90, delay: i * 60, easing: 'cubic-bezier(.4,.1,.6,1)', fill: 'forwards' })
      .onfinish = () => { c.remove(); if (i < 3) play?.('coin' + (i + 2)); if (i === n - 1) { replayClass(row, 'fxcatch'); } };
  }
}

// The hype meter: every reaction from a phone fills it a little; it drains slowly. Full: onFull() (confetti, a word
// from the host) and it empties again.
const hype = { v: 0, el: null, at: 0 };
export function hypeAdd(amount, onFull) {
  if (!hype.el) {
    hype.el = document.createElement('div'); hype.el.id = 'hype'; hype.el.innerHTML = '<span>HYPE</span><div><i></i></div>';
    document.body.append(hype.el);
    setInterval(() => { if (hype.v > 0) { hype.v = Math.max(0, hype.v - 1.2); draw(); } }, 500);
  }
  hype.v = Math.min(100, hype.v + amount); hype.at = Date.now(); draw();
  if (hype.v >= 100) { hype.el.classList.add('full'); setTimeout(() => { hype.v = 0; hype.el.classList.remove('full'); draw(); }, 2200); onFull?.(); }
}
function draw() {
  if (!hype.el) return;
  hype.el.querySelector('i').style.setProperty('--h', hype.v + '%');
  hype.el.classList.toggle('on', hype.v > 0);
}

// Prize hats from the capsule machine. A class per hat (css/app.css .hp0 … ) draws it on the character.
export const PRIZE_HATS = ['🎩', '🧢', '🎓', '⛑️', '🪖', '👒', '🤠', '🎉', '🌸', '🍕', '🦄', '⭐', '🐙', '🍩', '🔥', '🌈'];
export const PRIZE_NAMES = ['Top hat', 'Ball cap', 'Grad cap', 'Rescue helmet', 'Army helmet', 'Sun hat', 'Cowboy hat', 'Party popper', 'Flower crown', 'Pizza slice', 'Unicorn', 'Gold star', 'Octopus', 'Donut', 'Flame', 'Rainbow'];

// Victory poses the winner can pick on their phone; the TV's podium plays it.
export const POSES = [['dance', '💃', 'Dance'], ['flex', '💪', 'Flex'], ['mic', '🎤', 'Mic drop'], ['spin', '🌀', 'Spin'], ['clap', '👏', 'Slow clap'], ['bow', '🙇', 'Take a bow']];

// ---------- Bigger celebrations (Tom, 30 Nov: "what about fireworks, disco ball…") ----------
// Each draws over everything for a few seconds and cleans itself up. `play` is the sound player (or nothing).
const layer = cls => { const el = document.createElement('div'); el.className = 'fxl ' + cls; document.body.append(el); return el; };
const canvasLayer = () => { const c = document.createElement('canvas'); c.className = 'fx fxtop'; document.body.append(c); c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; return c; };
const COLORS = ['#ff5a4e', '#ffc83d', '#2ed3b7', '#a9b8ff', '#ff8fd1', '#fff4e0'];

// Fireworks: rockets climb and burst into rings of sparks, a boom each.
export function fireworks(play, n = 6) {
  if (reduce() || !claimFx(5200 + n * 380)) return;
  const c = canvasLayer(), x = c.getContext('2d'), W = c.width, H = c.height, parts = [], rockets = [];
  for (let i = 0; i < n; i++) setTimeout(() => rockets.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vy: -(H / 60) * (0.9 + Math.random() * 0.3), top: H * (0.15 + Math.random() * 0.3), col: COLORS[i % COLORS.length] }), i * 380);
  const t0 = performance.now();
  const step = t => {
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
    for (const r of rockets) if (!r.done) {
      r.y += r.vy; x.fillStyle = '#fff'; x.fillRect(r.x - 2, r.y, 4, 14);
      if (r.y <= r.top) { r.done = true; play?.('boom'); const k = 60 + Math.random() * 30; for (let j = 0; j < k; j++) { const a = (Math.PI * 2 * j) / k, sp = (2 + Math.random() * 5) * devicePixelRatio; parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 60 + Math.random() * 30, col: Math.random() < 0.2 ? '#fff' : r.col }); } }
    }
    for (const p of parts) if (p.life > 0) { p.life--; p.vy += 0.05 * devicePixelRatio; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; x.globalAlpha = Math.min(1, p.life / 40); x.fillStyle = p.col; x.beginPath(); x.arc(p.x, p.y, 2.2 * devicePixelRatio, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    t - t0 < 5200 + n * 380 ? requestAnimationFrame(step) : c.remove();
  };
  requestAnimationFrame(step);
}

// Disco ball: drops from the top, spins, and throws light spots around the room for a few seconds.
export function discoBall(play, ms = 5200) {
  if (reduce() || !claimFx(ms)) return;
  const el = layer('disco');
  el.innerHTML = '<i class="dball"></i>' + Array.from({ length: 22 }, (_, i) => `<b style="--a:${(i * 360) / 22}deg;--c:${COLORS[i % COLORS.length]};--d:${(i % 5) * 0.2}s"></b>`).join('');
  play?.('disco');
  setTimeout(() => el.classList.add('out'), ms - 600); setTimeout(() => el.remove(), ms);
}

// Balloons float up from the bottom.
export function balloons(play, n = 14) {
  if (reduce() || !claimFx(6500)) return;
  const el = layer('balloons');
  el.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${4 + Math.random() * 88}%;--c:${COLORS[i % COLORS.length]};--d:${(Math.random() * 1.4).toFixed(2)}s;--s:${(0.8 + Math.random() * 0.6).toFixed(2)};--w:${(Math.random() * 40 - 20).toFixed(0)}px"></i>`).join('');
  play?.('rise');
  setTimeout(() => el.remove(), 6500);
}

// Streamers: curly ribbons rain down.
export function streamers() {
  if (reduce() || !claimFx(4500)) return;
  const c = canvasLayer(), x = c.getContext('2d'), W = c.width, H = c.height;
  const rib = Array.from({ length: 26 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * H * 0.5, vy: (3 + Math.random() * 3) * devicePixelRatio, ph: Math.random() * 6, col: COLORS[i % COLORS.length], len: 60 + Math.random() * 60 }));
  const t0 = performance.now();
  const step = t => {
    x.clearRect(0, 0, W, H); x.lineWidth = 6 * devicePixelRatio; x.lineCap = 'round';
    for (const r of rib) { r.y += r.vy; r.ph += 0.15; x.strokeStyle = r.col; x.beginPath(); for (let k = 0; k <= 12; k++) { const yy = r.y - (k * r.len * devicePixelRatio) / 12, xx = r.x + Math.sin(r.ph + k * 0.7) * 14 * devicePixelRatio; k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); }
    t - t0 < 4500 ? requestAnimationFrame(step) : c.remove();
  };
  requestAnimationFrame(step);
}

// A spotlight sweeps in and settles on one element (the winner).
export function spotlight(target, ms = 3500) {
  if (reduce() || !target?.isConnected) return;
  const r = target.getBoundingClientRect(), el = layer('spot');
  el.style.setProperty('--x', r.left + r.width / 2 + 'px'); el.style.setProperty('--y', r.top + r.height / 2 + 'px'); el.style.setProperty('--r', Math.max(r.width, r.height) * 0.9 + 'px');
  setTimeout(() => el.classList.add('out'), ms - 500); setTimeout(() => el.remove(), ms);
}

// A random big celebration (not the same twice running). Confetti comes from ui.js, passed in.
let lastKind = '';
export function celebrate(play, confetti, kinds = ['confetti', 'fireworks', 'balloons', 'streamers', 'disco']) {
  if (fxBusy()) return null;   // one big celebration at a time (js/fxgate.js)
  const pool = kinds.filter(k => k !== lastKind), k = pool[Math.floor(Math.random() * pool.length)] || 'confetti';
  lastKind = k;
  if (k === 'fireworks') fireworks(play); else if (k === 'balloons') balloons(play); else if (k === 'streamers') { streamers(); confetti?.(); } else if (k === 'disco') discoBall(play); else confetti?.();
  return k;
}
