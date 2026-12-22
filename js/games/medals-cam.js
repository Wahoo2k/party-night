// Medal Rush broadcast replays (21 Dec, Tom: "Are you able to step up the quality of the replays on medal game on
// TV?"). Hurdles and Ski Slalom fill the whole TV and are filmed like sport on television: a camera that follows the
// leaders, big athletes with shadows, depth, a slow-motion close-up as the winner crosses the line, then who won and
// by how much. Everything still comes from the phones' traces; the pictures are Blender stills and sprites
// (tools/clips/medalski.py), so the TV only copies bitmaps and fills a few shapes each frame.
import { art, athlete, runPose, HURDLES, hurdle, BOARD } from './medals-events.js';
import { SKI_LEN, gates, curlPts, GOLD, spear } from './medals-more.js';

export const FULL = new Set(['hurdles', 'ski']);
// The other nine events (22 Dec, Tom: "Give the other games same treatment"): the whole TV, the running order, a
// camera that pushes in on the winner's deciding shot, throw or dive in slow motion, then who won and by how much.
export const BIG = new Set(['hoops', 'darts', 'jump', 'stack', 'kick', 'javelin', 'dive', 'curl', 'lift']);
// The deciding moment: from WIN[0] s before the winner crosses to WIN[1] s after, at SLOW speed, then the result card
// held CARD s, then the rest at normal replay speed.
export const SLOW = 0.25, WIN = [0.8, 0.5], CARD = 2.4;

// When (event seconds) the winner physically crosses the line, and by how much they won. Used by the state to plan
// the replay's length, and by the TV for the card. Scores: higher is better (finishers score 1000 and up).
export function finish(ev, players, d, sc) {
  const rows = players.map(p => ({ pid: p.pid, sc: sc[p.pid] || 0, d: d[p.pid] || {} })).sort((a, b) => b.sc - a.sc);
  const w = rows[0]; if (!w || w.sc < 1000 || !w.d.f) return null;
  const cross = ev === 'ski' ? (w.d.f - (w.d.mg || 0) * 3000) / 1000 : w.d.f / 1000;
  const r2 = rows[1], tie = r2 && r2.sc === w.sc;
  const by = tie ? 'dead heat' : !r2 ? '' : r2.sc >= 1000 ? `by ${((w.sc - r2.sc) / 100).toFixed(2)} s` : 'the only one to finish';
  return { fx: +cross.toFixed(2), who: w.pid, by };
}
// Replay clock: real seconds since the replay began -> event seconds, and what is on screen.
export function warp(rp, real) {
  const k = rp.k || 1;
  if (rp.fx == null) return { tt: real * k, mode: 'run' };
  const sl = rp.sl || SLOW, a = Math.max(0, rp.fx - (rp.pre ?? WIN[0])), b = rp.fx + (rp.post ?? WIN[1]), r1 = a / k, r2 = r1 + (b - a) / sl, r3 = r2 + CARD;
  if (real < r1) return { tt: real * k, mode: 'run' };
  if (real < r2) return { tt: a + (real - r1) * sl, mode: 'slow', q: (real - r1) / (r2 - r1) };
  if (real < r3) return { tt: b + (real - r2) * sl, mode: 'card', q: (real - r2) / CARD };   // the race carries on slowly under the card: nobody freezes on the line
  return { tt: b + CARD * sl + (real - r3) * k, mode: 'run', after: true };
}
// How long the replay runs in real ms for an event that lasts `end` event seconds.
export function length(rp, end) {
  const k = rp.k || 1; if (rp.fx == null) return Math.round((end / k) * 1000);
  const sl = rp.sl || SLOW, a = Math.max(0, rp.fx - (rp.pre ?? WIN[0])), b = rp.fx + (rp.post ?? WIN[1]);
  return Math.round((a / k + (b - a) / sl + CARD + Math.max(0, end - b - CARD * sl) / k) * 1000);
}

// The other nine: the winner's deciding moment (event seconds: when their best or last scoring shot lands) and the
// margin. pre/post: how much of it plays slowly; sl: slow enough to see, never more than about 6 s of slow motion.
const UNIT = { hoops: [1, 0, 'basket', 'baskets'], darts: [1, 0, 'pt', 'pts'], jump: [100, 2, 'm'], stack: [1, 0, 'block', 'blocks'], kick: [1, 0, 'goal', 'goals'], javelin: [10, 1, 'm'], dive: [10, 1, 'pt', 'pts'], curl: [1, 0, 'pt', 'pts'], lift: [10, 1, 's'] };
export function margin(ev, diff) {
  const [k, dp, one, many] = UNIT[ev] || [1, 0, ''], v = diff / k;
  return `by ${v.toFixed(dp)} ${many && v !== 1 ? many : one}`.trim();
}
const nums = a => (Array.isArray(a) ? a.map(Number) : []);
function moment(ev, d) {
  if (ev === 'hoops') { const i = String(d.h || '').lastIndexOf('o'), at = nums(d.ht)[i]; return i >= 0 && at >= 0 ? [at / 10 + 0.75, 1, 0.7] : null; }
  if (ev === 'darts') { const pt = nums(d.pt).slice(0, 6), at = pt[pt.length - 1]; return at >= 0 ? [at / 10 + 0.35, 0.6, 0.7] : null; }
  if (ev === 'stack') { const bt = nums(d.bt), at = bt[bt.length - 1]; return at >= 0 ? [at / 10 + 0.18, 0.5, 0.7] : null; }
  if (ev === 'kick') { const i = String(d.g || '').lastIndexOf('g'), at = nums(d.gt)[i]; return i >= 0 && at >= 0 ? [at / 10 + 0.5, 0.8, 0.7] : null; }
  const best = (a, f) => (Array.isArray(a) ? a.filter(Array.isArray).reduce((b, j) => (!b || f(j) > f(b) ? j : b), null) : null);
  if (ev === 'jump') { const j = best(d.ja, j => +j[3] || 0); return j && j[3] > 0 ? [(+j[1] + 9) / 10, 1.6, 0.6] : null; }
  if (ev === 'javelin') { const j = best(d.jv, j => +j[4] || 0); return j && j[4] > 0 ? [(+j[1] + 11) / 10, 1.6, 0.6] : null; }
  if (ev === 'dive') { const j = best(d.dv, j => +j[2] || 0); return j ? [(+j[0] + 17) / 10, 1.8, 0.9] : null; }
  if (ev === 'curl') { const j = best(d.cs, j => curlPts(j[2], j[3])); return j && curlPts(j[2], j[3]) > 0 ? [+j[1] / 10, Math.min(2.4, Math.max(0.6, (j[1] - j[0]) / 10)), 0.5] : null; }
  if (ev === 'lift') { const end = d.dr ? d.dr / 1000 : (Math.max(1, nums(d.ms).length) - 1) * ((d.xi || 5) / 10); return end > 1 ? [end, 1.2, 0.8] : null; }
  return null;
}
export function decide(ev, players, d, sc) {
  const rows = players.map(p => ({ pid: p.pid, sc: sc[p.pid] || 0, d: d[p.pid] || {} })).sort((a, b) => b.sc - a.sc);
  const w = rows[0]; if (!w || w.sc <= 0) return null;
  const m = ev === 'curl' ? [0, 0, 0] : moment(ev, w.d); if (!m) return null;   // curling: the state sets the moment (the last stone)
  const r2 = rows[1], by = !r2 ? '' : r2.sc === w.sc ? 'tied for gold' : margin(ev, w.sc - r2.sc);
  return { fx: +m[0].toFixed(2), pre: m[1], post: m[2], sl: +Math.max(SLOW, (m[1] + m[2]) / 6).toFixed(3), who: w.pid, by };
}
// The push-in: during the slow motion the picture scales up around the winner's moment (C.tx, C.ty, set by the
// event's drawing), never showing past the picture's edges.
export function camOn(x, w, h, C, W, dt) {
  const slow = W.mode !== 'run';
  C.z = ease(C.z || 1, slow && C.tx != null ? 1.55 : 1, dt, 2.4);
  if (C.tx != null) { C.cx = C.cx == null ? C.tx : ease(C.cx, C.tx, dt, 4); C.cy = C.cy == null ? C.ty : ease(C.cy, C.ty, dt, 4); }
  if (C.z < 1.005 || C.cx == null) return;
  const z = C.z, ox = Math.min(0, Math.max(w - w * z, w / 2 - C.cx * z)), oy = Math.min(0, Math.max(h - h * z, h * 0.5 - C.cy * z));
  x.translate(ox, oy); x.scale(z, z);
}

// A smooth position from samples taken every `st` s (Catmull-Rom, kept between its neighbours so nobody runs back).
function along(xs, st, tt, pick = v => v) {
  const n = xs.length; if (!n) return 0;
  const k = Math.max(0, tt) / st, j = Math.floor(k), u = k - j;
  if (j >= n - 1) return pick(xs[n - 1]);
  const p0 = pick(xs[Math.max(0, j - 1)]), p1 = pick(xs[j]), p2 = pick(xs[j + 1]), p3 = pick(xs[Math.min(n - 1, j + 2)]);
  const c = p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0)));
  return Math.max(Math.min(p1, p2), Math.min(Math.max(p1, p2), c));
}
const ease = (c, target, dt, rate) => c + (target - c) * (1 - Math.exp(-dt * rate));

// ---------- shared overlays ----------
// Left: the running order (finish times as they come in). Top right: the event. Slow motion: bars and a chip.
// A round copy of a player's face, made once per face.
const ROUND = new WeakMap();
function roundFace(f) {
  let c = ROUND.get(f); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
  g.beginPath(); g.arc(48, 48, 46, 0, 7); g.save(); g.clip(); g.drawImage(f, 0, 0, 96, 96); g.restore(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); ROUND.set(f, c); return c;
}
// TV-sports scoreboard, top left: a header with the event, then one row per player (colour stripe, face, name, score).
// rows: { name, right, done, color, face, marks } where marks is a string of g (scored), x (missed), - (still to come).
export function overlays(x, w, h, H, rows, title, mode, q, card) {
  const px = Math.round(h * 0.028), X = w * 0.016, RW = w * 0.25, RH = px * 1.6, Y0 = h * 0.03 + RH;
  if (mode === 'slow' || mode === 'card') {
    const b = h * 0.075 * Math.min(1, (mode === 'slow' ? q * 6 : 1));
    x.fillStyle = '#000'; x.fillRect(0, 0, w, b); x.fillRect(0, h - b, w, b);
    if (mode === 'slow' && Math.floor(q * 12) % 2 === 0) H.put(x, H.tag('● SLOW MOTION', Math.round(h * 0.032), '#ff6b9a'), w * 0.86, h - b / 2);
  }
  const top = h * 0.03, n = Math.min(8, rows.length);
  x.fillStyle = '#0e142ceb'; x.fillRect(X, top, RW, RH); x.fillStyle = '#ffc400'; x.fillRect(X, top, px * 0.35, RH);
  const tt = H.tag(title.toUpperCase(), Math.round(px * 1.05), '#fff'); x.drawImage(tt, X + px * 0.8, top + RH / 2 - tt.height / 2);
  rows.slice(0, n).forEach((r, i) => {
    const y = Y0 + i * RH, c = r.done && i === 0 ? '#ffd84a' : '#fff';
    x.fillStyle = i % 2 ? '#1e284ce6' : '#18213fe6'; x.fillRect(X, y, RW, RH);
    x.fillStyle = r.color || '#8aa0d0'; x.fillRect(X, y, px * 0.3, RH);
    let tx = X + px * 0.7;
    if (r.face) { x.drawImage(roundFace(r.face), tx, y + RH * 0.1, RH * 0.8, RH * 0.8); tx += RH * 0.95; }
    const t = H.tag(H.short(r.name), px, c); x.drawImage(t, tx, y + RH / 2 - t.height / 2);
    if (r.marks) { const d = px * 0.55; [...r.marks].forEach((m, j) => { x.fillStyle = m === 'g' ? '#3cd26e' : m === 'x' ? '#eb4646' : '#5a6482'; x.beginPath(); x.arc(X + RW * 0.56 + j * d * 1.5, y + RH / 2, d / 2, 0, 7); x.fill(); }); }
    if (r.right) { const s2 = H.tag(r.right, Math.round(px * 1.05), c); x.drawImage(s2, X + RW - px * 0.5 - s2.width, y + RH / 2 - s2.height / 2); }
  });
  if (mode === 'card' && card) {
    // Lower-third winner card: colour stripe, face, "X wins", margin underneath.
    const k = Math.min(1, q * 5), y = (card.top ?? 0.36) * h, cw = w * 0.5, ch = h * 0.2, cx0 = w / 2 - cw / 2 - (1 - k) * w * 0.08;
    x.globalAlpha = k; x.fillStyle = '#0e142cf0'; x.fillRect(cx0, y, cw, ch); x.fillStyle = card.color || '#ffc400'; x.fillRect(cx0, y, h * 0.014, ch);
    x.fillStyle = '#ffc400'; x.fillRect(cx0, y + ch - h * 0.008, cw, h * 0.008);
    let tx = cx0 + h * 0.04; if (card.face) { x.drawImage(roundFace(card.face), tx, y + ch * 0.15, ch * 0.7, ch * 0.7); tx += ch * 0.8; }
    const t1 = H.tag(`🏆 ${card.name} wins`, Math.round(h * 0.06), '#ffd84a'); x.drawImage(t1, tx, y + ch * 0.42 - t1.height / 2);
    if (card.by) { const t2 = H.tag(card.by, Math.round(h * 0.04), '#fff'); x.drawImage(t2, tx, y + ch * 0.74 - t2.height / 2); }
    x.globalAlpha = 1;
  }
}
// Layers that only move sideways or not at all are drawn once at screen size and then copied 1:1 each frame:
// a scaled copy of a big picture every frame is what costs a slow TV box its frame rate.
const LAYER = new Map();
function layer(key, w, h, fn) {
  let c = LAYER.get(key); if (c) return c;
  const W = Math.max(1, Math.round(w)), H = Math.max(1, Math.round(h));
  if (typeof OffscreenCanvas !== 'undefined') { const o = new OffscreenCanvas(W, H); fn(o.getContext('2d'), W, H); c = o.transferToImageBitmap(); }   // a picture the GPU keeps, not a canvas copied up every frame
  else { c = document.createElement('canvas'); c.width = W; c.height = H; fn(c.getContext('2d'), W, H); }
  if (LAYER.size > 12) { for (const v of LAYER.values()) v.close?.(); LAYER.clear(); } LAYER.set(key, c); return c;
}
// Surface tiles (tools/clips/medaltiles.py): one repeating pattern per canvas and surface.
const TILES = new WeakMap();
function tile(c, name, h, k = 1) {
  const im = art('tile-' + name); if (!im) return null;
  let m = TILES.get(c); if (!m) TILES.set(c, (m = {}));
  const key = name + k; if (!m[key]) { m[key] = c.createPattern(im, 'repeat'); const s = (h / 720) * 0.5 * k; m[key].setTransform?.(new DOMMatrix([s, 0, 0, s, 0, 0])); }
  return m[key];
}
// The track, drawn once per size: rubber lanes that get finer toward the back, painted lines, the infield edge, and
// floodlight falling off toward the stands.
function lanes(c, W, h, y0, edge, N) {
  c.fillStyle = tile(c, 'grass', h, 0.6) || '#2f7a46'; c.fillRect(0, y0 - h * 0.025, W, h * 0.03);
  for (let i = 0; i < N; i++) { const k = 0.45 + (0.55 * (i + 1)) / N; c.fillStyle = tile(c, 'track', h, k) || (i % 2 ? '#b84a2c' : '#c4542f'); c.fillRect(0, edge[i], W, edge[i + 1] - edge[i] + 1); if (i % 2) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(0, edge[i], W, edge[i + 1] - edge[i] + 1); } }
  const g = c.createLinearGradient(0, y0, 0, h); g.addColorStop(0, 'rgba(10,16,40,0.32)'); g.addColorStop(0.35, 'rgba(10,16,40,0.05)'); g.addColorStop(0.7, 'rgba(255,240,210,0.06)'); g.addColorStop(1, 'rgba(10,16,40,0.18)');
  c.fillStyle = g; c.fillRect(0, y0, W, h - y0);
  for (let i = 0; i <= N; i++) { const t = Math.max(1.5, 1.5 + (2 * i) / N); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(0, edge[i] - t / 2, W, t); }
}
// A hurdle drawn once (standing and knocked flat) and then copied at any size.
const HUR = {};
function hurdleSprite(down) {
  const k = down ? 'd' : 'u'; if (HUR[k]) return HUR[k];
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; hurdle(c.getContext('2d'), 32, 60, 40, down, 1.6); return (HUR[k] = c);
}
const shadow = (x, X, Y, rx, a = 0.32) => { x.fillStyle = `rgba(10,16,40,${a})`; x.beginPath(); x.ellipse(X, Y, rx, rx * 0.22, 0, 0, 7); x.fill(); };

// ---------- Hurdles: the side-on track camera ----------
// Lanes run across the screen with depth (far lanes higher, smaller, more metres in view); the camera tracks the race
// leader, then holds on the line for the winner in slow motion and pushes in.
export function hurdlesCam(x, w, h, P, W, t, dt, C, H) {
  const tt = W.tt, T = tt * 10, N = Math.max(P.length, 4), y0 = h * 0.45, y1 = h * 1.02;
  // Lane edges: each lane's height grows toward the camera.
  const sFar = 0.42, sNear = 1, ws = []; for (let i = 0; i < N; i++) ws.push(sFar + ((sNear - sFar) * (i + 0.5)) / N);
  const tot = ws.reduce((a, b) => a + b, 0), edge = [y0]; ws.forEach(s => edge.push(edge[edge.length - 1] + ((y1 - y0) * s) / tot));
  const sAt = y => sFar + ((sNear - sFar) * (y - y0)) / (y1 - y0), pxm = w / 22;
  // Where everyone is, with a glide past the line once they finish.
  const pos = P.map(({ d }) => {
    const xs = Array.isArray(d.xs) ? d.xs : [0], st = (d.xi || 5) / 10, f = d.f ? d.f / 1000 : 0;
    if (f && tt >= f) return 100 + 9 * (1 - Math.exp(-(tt - f) * 1.1));
    return Math.min(99.6, along(xs, st, tt));
  });
  const win = C.who != null ? P.findIndex(p => p.f.pid === C.who) : -1;
  const running = pos.map((m, i) => (m < 100 ? m : -1)), lead = Math.max(...running);
  const focus = W.mode !== 'run' && win >= 0 ? Math.min(pos[win], 101) : lead >= 0 ? lead : Math.max(...pos);
  const target = W.mode !== 'run' ? 99 : Math.max(7, focus - 3.5);
  C.cam = C.cam == null ? target : ease(C.cam, target, dt, W.mode === 'run' ? 3 : 2);
  C.z = ease(C.z || 1, W.mode === 'run' ? 1 : 1.3, dt, 2.2);
  const cam = C.cam, X = (m, y) => w * 0.5 + (m - cam) * pxm * sAt(y);
  x.save();
  if (C.z > 1.01) { const fx = X(100, h * 0.8), fy = h * 0.72; x.translate(fx, fy); x.scale(C.z, C.z); x.translate(-fx, -fy); }
  // Stands: a long Blender strip scrolled slower than the track (parallax).
  // Stands and track in one picture, one copy a frame (the lanes look the same wherever the stands have scrolled to).
  const im = art('standswide'), sh = Math.round(y0 + h * 0.01), sw = im ? Math.max(w, Math.round((im.width * sh) / im.height)) : w;
  const bg = layer(`hbg${w}x${h}n${N}${im ? 'a' : ''}${art('tile-track') && art('tile-grass') ? 't' : ''}`, sw, h, (c, W, Hh) => {
    if (im) c.drawImage(im, 0, 0, W, sh); else { const g = c.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, '#0a1534'); g.addColorStop(1, '#2b4c8a'); c.fillStyle = g; c.fillRect(0, 0, W, y0); }
    lanes(c, W, h, y0, edge, N);
  });
  x.drawImage(bg, -Math.round(Math.max(0, Math.min(sw - w, ((cam + 10) / 120) * (sw - w)))), 0);
  // Distance lines every 10 m, the start, and the finish with its gantry.
  x.strokeStyle = '#ffffff66'; x.lineWidth = 2;
  for (let m = Math.max(0, Math.floor((cam - 26) / 10) * 10); m <= Math.min(90, cam + 26); m += 10) {
    x.beginPath(); x.moveTo(X(m, y0), y0); x.lineTo(X(m, y1), y1); x.stroke();
    if (m) H.put(x, H.tag(`${m} m`, Math.round(h * 0.026), '#ffffffcc'), X(m, y0 + 6), y0 + h * 0.018);
  }
  if (Math.abs(100 - cam) < 30) {
    const a = X(100, y0), b = X(100, y1), n = 14;
    for (let k = 0; k < n; k++) { const ya = y0 + ((y1 - y0) * k) / n, yb = y0 + ((y1 - y0) * (k + 1)) / n, xa = a + ((b - a) * k) / n, xb = a + ((b - a) * (k + 1)) / n; x.fillStyle = k % 2 ? '#10142a' : '#fff'; x.beginPath(); x.moveTo(xa - 5, ya); x.lineTo(xa + 5, ya); x.lineTo(xb + 6, yb); x.lineTo(xb - 6, yb); x.fill(); }
    x.fillStyle = '#d8dde8'; x.fillRect(a - 4, y0 - h * 0.2, 8, h * 0.2); x.fillRect(a + w * 0.08 - 4, y0 - h * 0.2, 8, h * 0.2);
    x.fillStyle = '#e8443a'; x.fillRect(a - 8, y0 - h * 0.24, w * 0.08 + 16, h * 0.05);
    H.put(x, H.tag('FINISH', Math.round(h * 0.034), '#fff'), a + w * 0.04, y0 - h * 0.215);
  }
  // Which hurdle each runner knocked, and when (from their clip times).
  P.forEach(({ a, d }) => {
    if (a.knock) return; a.knock = [];
    const xs = Array.isArray(d.xs) ? d.xs : [0], st = (d.xi || 5) / 10;
    (Array.isArray(d.hit) ? d.hit : []).forEach(j => { const m = along(xs, st, j / 10); const hh = HURDLES.reduce((b, q) => (Math.abs(q - m) < Math.abs(b - m) ? q : b)); a.knock.push([hh, j]); });
  });
  // Lane by lane, far to near: hurdles, then the runner.
  for (let i = 0; i < N; i++) {
    const p = P[i], gy = edge[i] + (edge[i + 1] - edge[i]) * 0.78, s = sAt(gy), lh = edge[i + 1] - edge[i];
    HURDLES.forEach(hh => { const hx = X(hh, gy); if (hx < -60 || hx > w + 60) return; const down = p && p.a.knock?.some(([q, j]) => q === hh && T >= j); const sp = hurdleSprite(down), hp = h * 0.15 * s * 1.45; x.drawImage(sp, hx - hp / 2, gy - hp * 0.94, hp, hp); });
    if (!p) continue;
    const { f, a, d } = p, m = pos[i], Xr = X(m, gy), size = h * 0.34 * s;
    if (Xr < -size || Xr > w + size) continue;
    a.st = (a.st || 0) + Math.max(0, m - (a.m ?? m)) * 1.6; a.m = m;
    const jt = Array.isArray(d.jt) ? d.jt : null;
    let air = -1;
    if (jt) { for (const j of jt) if (T >= j && T < j + 5) air = (T - j) / 5; }
    else { const hh = HURDLES.find(q => m > q - 2.2 && m < q + 2.2); if (hh) air = (m - hh + 2.2) / 4.4; }
    const hit = (a.knock || []).find(([, j]) => T >= j && T < j + 9), clip = !!hit;
    const fin = m >= 100, pose = clip ? 'stumble' : air >= 0 ? 'air' : fin && m > 107.5 ? (win === i ? 'cheer' : 'stand') : runPose(a.st + i * 1.7);
    const lift = air >= 0 ? Math.sin(air * Math.PI) * size * 0.3 : 0;
    shadow(x, Xr, gy + 2, size * (0.2 - lift / size * 0.1), 0.35 - lift / size * 0.3);
    const lean = clip ? Math.sin(Math.min(1, (T - hit[1]) / 9) * Math.PI) * 0.55 : 0;
    // Earned speed shows: gold streaks behind a runner on turbo or a PERFECT burst, and PERFECT over their head.
    const fast = !fin && m - along(Array.isArray(d.xs) ? d.xs : [0], (d.xi || 5) / 10, tt - 0.3) > 3.0;
    if (fast) { x.strokeStyle = '#ffd84acc'; x.lineWidth = Math.max(2, size * 0.02); for (let k = 0; k < 3; k++) { const yy = gy - size * (0.3 + k * 0.17), ln = size * (0.35 + ((t * 6 + k * 0.37 + i * 0.2) % 1) * 0.3); x.beginPath(); x.moveTo(Xr - size * 0.18, yy); x.lineTo(Xr - size * 0.18 - ln, yy); x.stroke(); } }
    const hd = athlete(x, pose, Xr, gy - lift, size, a.color, a.face, lean) || [Xr, gy - size * 0.8, size * 0.3];
    const pf = Array.isArray(d.pf) ? d.pf.find(j => T >= j && T < j + 8) : null;
    H.put(x, H.tag(H.short(f.name), Math.round(Math.max(h * 0.022, size * 0.085)), win === i && fin ? '#ffd84a' : '#fff'), hd[0], hd[1] - hd[2] * 0.62);
    if (pf != null) H.put(x, H.tag('PERFECT!', Math.round(Math.max(h * 0.026, size * 0.1)), '#5be37d'), hd[0], hd[1] - hd[2] * 0.62 - size * 0.13);
  }
  x.restore();
  const rows = P.map((p, i) => ({ name: p.f.name, color: p.a.color, face: p.a.face, m: pos[i], f: p.d.f && tt * 1000 >= p.d.f ? p.d.f : 0 })).sort((p, q) => (p.f && q.f ? p.f - q.f : p.f ? -1 : q.f ? 1 : q.m - p.m));
  const card = win >= 0 ? { name: P[win].f.name, by: C.by, color: P[win].a.color, face: P[win].a.face } : null;
  overlays(x, w, h, H, rows.map(r => ({ name: r.name, color: r.color, face: r.face, done: !!r.f, right: r.f ? (r.f / 1000).toFixed(2) : `${Math.floor(Math.min(99, r.m))} m` })), '🏁 Hurdles', W.mode, W.q, card);
}

// ---------- Ski Slalom: the chase camera down the slope ----------
// The camera rides a few metres behind and above the leader, looking down the course: gates, pines and the finish
// come at you, everyone ahead of the camera in sight. Lateral position 1 = 10 m.
const SKI = {}, POLE = {};
function skiStrip(color) {
  const b = art('skier'), m = art('skiershirt'); if (!b || !m) return null;
  const k = color || '#2f8cff'; let c = SKI[k]; if (c) return c;
  const n = SKIER.poses.length, F = 160, W = F * n; c = document.createElement('canvas'); c.width = W; c.height = F; const x = c.getContext('2d');
  x.drawImage(b, 0, 0, W, F);
  const t = document.createElement('canvas'); t.width = W; t.height = F; const y = t.getContext('2d');
  y.drawImage(m, 0, 0, W, F); y.globalCompositeOperation = 'source-in'; y.fillStyle = k; y.fillRect(0, 0, W, F);
  x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(b, 0, 0, W, F);
  SKI[k] = c; return c;
}
export const SKIER = {"frame":256,"poses":["left","mid","right","cheer"],"ground":210,"head":{"left":[174,73],"mid":[128,65],"right":[82,73],"cheer":[128,46]},"headSize":61};
function pole(color) {
  let c = POLE[color]; if (c) return c;
  c = document.createElement('canvas'); c.width = 64; c.height = 200; const x = c.getContext('2d');
  x.fillStyle = '#10142a'; x.fillRect(29, 0, 7, 200); x.fillStyle = color; x.fillRect(31, 2, 3, 196);
  x.fillStyle = color; x.strokeStyle = '#10142a'; x.lineWidth = 3; x.beginPath(); x.rect(34, 6, 28, 70); x.fill(); x.stroke();
  x.fillStyle = '#ffffff55'; x.fillRect(36, 8, 8, 66);
  POLE[color] = c; return c;
}
let SPRAY = null;
function spray() {
  if (SPRAY) return SPRAY; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ffffff00'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return (SPRAY = c);
}
export function skiCam(x, w, h, P, W, t, dt, C, H, seed) {
  const tt = W.tt, G = gates(seed), hor = h * 0.36, Hc = 3.4, F = h * 0.9, M = 10;
  const st = P.map(({ d }) => (d.xi || 5) / 10);
  const pos = P.map(({ d }, i) => {
    const sk = Array.isArray(d.sk) && d.sk.length ? d.sk : [[0, 0]], cross = d.f ? (d.f - (d.mg || 0) * 3000) / 1000 : 0;
    const L = along(sk, st[i], tt, v => +v[1] || 0) * M, L2 = along(sk, st[i], tt - 0.15, v => +v[1] || 0) * M;
    if (cross && tt >= cross) { const e = tt - cross; return { y: SKI_LEN + 16 * (1 - Math.exp(-e * 1.3)), L, vl: 0, done: true, cross }; }
    return { y: Math.min(SKI_LEN - 0.1, along(sk, st[i], tt, v => +v[0] || 0)), L, vl: (L - L2) / 0.15, done: false, cross };
  });
  const win = C.who != null ? P.findIndex(p => p.f.pid === C.who) : -1;
  const live = pos.filter(p => !p.done), lead = live.length ? live.reduce((a, b) => (b.y > a.y ? b : a)) : pos.reduce((a, b) => (b.y > a.y ? b : a));
  const foc = W.mode !== 'run' && win >= 0 ? pos[win] : lead;
  const back = W.mode === 'run' ? 8 : 5.5;   // closer in for the slow motion
  C.cam = C.cam == null ? foc.y - back : ease(C.cam, Math.min(SKI_LEN + 4, foc.y) - back, dt, 3);
  C.cx = ease(C.cx || 0, foc.L * 0.55, dt, 2);
  C.z = ease(C.z || 1, W.mode === 'run' ? 1 : 1.3, dt, 2.2);
  const camY = C.cam, camX = C.cx;
  const pr = (y, L) => { const dz = y - camY; if (dz < 0.8) return null; const s = F / dz; return [w / 2 + (L - camX) * s, hor + Hc * s, s, dz]; };
  x.save();
  if (C.z > 1.01 && win >= 0) { const q = pr(pos[win].y, pos[win].L); if (q) { x.translate(q[0], q[1]); x.scale(C.z, C.z); x.translate(-q[0], -q[1]); } }
  // Mountains above the horizon (Blender), the slope below it.
  const im = art('alps');
  x.drawImage(layer(`alps${w}x${h}${im ? 'a' : ''}`, w * 1.4, h * 1.2, (c, W, Hh) => {
    const ox = w * 0.2, oy = h * 0.1;
    if (im) { const Hi = Math.max((W * im.height) / im.width, (hor + oy) / 0.56) * 1.02, Wi = (Hi * im.width) / im.height; c.drawImage(im, (W - Wi) / 2, hor + oy - Hi * 0.58, Wi, Hi); }
    else { const g = c.createLinearGradient(0, 0, 0, hor + oy); g.addColorStop(0, '#2f6fc0'); g.addColorStop(1, '#bcd8f2'); c.fillStyle = g; c.fillRect(0, 0, W, hor + oy); }
    const sg = c.createLinearGradient(0, hor + oy, 0, Hh); sg.addColorStop(0, '#d9e4f2'); sg.addColorStop(1, '#ffffff'); c.fillStyle = sg; c.fillRect(0, hor + oy - 1, W, Hh);
  }), -Math.round(w * 0.2 + camX * 2), -Math.round(h * 0.1));
  // Groomed lines across the slope, closer together into the distance: the sense of speed.
  for (let y = Math.ceil((camY + 1) / 3) * 3; y < camY + 90; y += 3) { const q = pr(y, 0); if (!q) continue; x.fillStyle = `rgba(150,172,205,${Math.max(0.08, 0.5 - q[3] / 150)})`; x.fillRect(-w * 0.2, q[1], w * 1.4, Math.max(1, q[2] * 0.08)); }
  // The course edges: orange nets.
  [-1, 1].forEach(sd => { x.strokeStyle = '#ff8a3dcc'; x.lineWidth = 3; x.beginPath(); let first = true; for (let y = camY + 1; y < camY + 160; y += 4) { const q = pr(y, sd * 11.5); if (!q) continue; if (first) { x.moveTo(q[0], q[1]); first = false; } else x.lineTo(q[0], q[1]); } x.stroke(); });
  // Things on the slope, far to near.
  const items = [];
  const pine = art('pine');
  if (pine) for (let k = Math.max(0, Math.floor((camY + 1) / 7)); k * 7 < camY + 140; k++) for (const sd of [-1, 1]) {
    const r = Math.sin(k * 12.9898 + sd * 78.233 + seed) * 43758.5453, u = r - Math.floor(r), y = k * 7 + u * 3, L = sd * (14 + u * 9), q = pr(y, L); if (!q) continue;
    items.push([q[3], () => { const hgt = (6 + u * 3) * q[2], wd = (hgt * pine.width) / pine.height; if (q[0] + wd < 0 || q[0] - wd > w) return; x.drawImage(pine, q[0] - wd / 2, q[1] - hgt, wd, hgt); }]);
  }
  G.forEach(([gy, gx], gi) => {
    const c = gi % 2 ? '#e8443a' : '#2f8cff';
    { const a = pr(gy, (gx - GOLD) * M), b = pr(gy, (gx + GOLD) * M); if (a && b && a[3] < 150) items.push([a[3] + 0.005, () => { x.fillStyle = '#ffd84a'; x.fillRect(a[0], a[1] - Math.max(1, a[2] * 0.06), b[0] - a[0], Math.max(2, a[2] * 0.12)); }]); }   // the gold line: through it = boost
    [-1, 1].forEach(sd => { const q = pr(gy, (gx + sd * 0.16) * M); if (!q || q[3] > 150) return; items.push([q[3], () => { const ph = 2.3 * q[2], im2 = pole(c), pw = (ph * im2.width) / im2.height; shadow(x, q[0] + pw * 0.2, q[1], pw * 0.35, 0.25); x.save(); if (sd < 0) { x.translate(q[0], 0); x.scale(-1, 1); x.translate(-q[0], 0); } x.drawImage(im2, q[0] - pw / 2, q[1] - ph, pw, ph); x.restore(); }]); });
  });
  { const a = pr(SKI_LEN, -11.5), b = pr(SKI_LEN, 11.5); if (a && b && a[3] < 160) items.push([a[3] + 0.01, () => {
    const ph = 3.6 * a[2]; x.fillStyle = '#e8443a'; x.fillRect(a[0], a[1] - 2, b[0] - a[0], Math.max(2, a[2] * 0.25));
    x.fillStyle = '#d8dde8'; x.fillRect(a[0] - a[2] * 0.15, a[1] - ph, a[2] * 0.3, ph); x.fillRect(b[0] - a[2] * 0.15, b[1] - ph, a[2] * 0.3, ph);
    const bh = Math.min(ph * 0.24, h * 0.07); x.fillStyle = '#10142a'; x.fillRect(a[0], a[1] - ph, b[0] - a[0], bh); H.put(x, H.tag('FINISH', Math.max(10, Math.round(Math.min(ph * 0.17, h * 0.045))), '#ffd84a'), (a[0] + b[0]) / 2, a[1] - ph + bh / 2);
  }]); }
  P.forEach(({ f, a, d }, i) => {
    const p = pos[i], q = pr(p.y, p.L); if (!q || q[3] < 2.6) return;   // right under the camera: out of shot
    const bz = Array.isArray(d.bz) ? d.bz.find(j => tt * 10 >= j && tt * 10 < j + 12) : null;
    items.push([q[3] - 0.02, () => {
      const size = 1.9 * q[2], S = skiStrip(a.color), pose = p.done ? (i === win ? 'cheer' : 'mid') : p.vl > 2.2 ? 'left' : p.vl < -2.2 ? 'right' : 'mid';
      shadow(x, q[0] + size * 0.06, q[1], size * 0.28, 0.3);
      if (!p.done && Math.abs(p.vl) > 1.6) { const sp = spray(), dir = p.vl > 0 ? -1 : 1; for (let k = 0; k < 6; k++) { const ph = (t * 3 + k / 6 + i * 0.13) % 1, r = size * (0.08 + ph * 0.12); x.globalAlpha = 0.85 * (1 - ph); x.drawImage(sp, q[0] + dir * size * (0.12 + ph * 0.35) - r, q[1] - size * (0.02 + ph * 0.18) - r, r * 2, r * 2); } x.globalAlpha = 1; }
      let hx = q[0], hy = q[1] - size * 0.85, hs = size * 0.42;
      if (S) { const n = SKIER.poses.indexOf(pose), FR = S.height, k = size / ((SKIER.ground - 40) / SKIER.frame * SKIER.frame), Fp = SKIER.frame * k; x.drawImage(S, n * FR, 0, FR, FR, q[0] - Fp / 2, q[1] - SKIER.ground * k, Fp, Fp); const hd = SKIER.head[pose]; hx = q[0] + (hd[0] - SKIER.frame / 2) * k; hy = q[1] - (SKIER.ground - hd[1]) * k; hs = SKIER.headSize * k * 1.55; }
      if (a.face) x.drawImage(a.face, hx - hs / 2, hy - hs / 2, hs, hs); else { x.fillStyle = a.color || '#ffd84a'; x.beginPath(); x.arc(hx, hy, hs * 0.36, 0, 7); x.fill(); }
      H.put(x, H.tag(H.short(f.name), Math.max(12, Math.round(Math.min(h * 0.05, size * 0.13))), i === win && p.done ? '#ffd84a' : '#fff'), hx, hy - hs * 0.62);
      if (bz != null) { const k = 1 - (tt * 10 - bz) / 12; x.strokeStyle = `rgba(255,216,74,${0.9 * k})`; x.lineWidth = Math.max(2, size * 0.025); for (let j = 0; j < 4; j++) { const lx = q[0] + (j - 1.5) * size * 0.14, ly = q[1] + size * (0.05 + ((t * 5 + j * 0.3) % 1) * 0.25); x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx, ly + size * 0.3); x.stroke(); } H.put(x, H.tag('BOOST!', Math.max(12, Math.round(Math.min(h * 0.045, size * 0.12))), '#ffd84a'), hx, hy - hs * 0.62 - size * 0.14); }
    }]);
  });
  items.sort((p, q) => q[0] - p[0]).forEach(it => it[1]());
  x.restore();
  // The whole course at the bottom: where everyone is.
  { const x0 = w * 0.3, x1 = w * 0.7, y = h * 0.95, lw = Math.max(3, h * 0.008); x.fillStyle = '#10142a99'; x.fillRect(x0 - 8, y - h * 0.022, x1 - x0 + 16, h * 0.044); x.fillStyle = '#ffffff88'; x.fillRect(x0, y - lw / 2, x1 - x0, lw);
    G.forEach(([gy], gi) => { x.fillStyle = gi % 2 ? '#e8443a' : '#2f8cff'; x.fillRect(x0 + ((x1 - x0) * gy) / SKI_LEN - 1, y - h * 0.012, 3, h * 0.024); });
    P.forEach(({ a }, i) => { const X = x0 + ((x1 - x0) * Math.min(SKI_LEN, pos[i].y)) / SKI_LEN; x.fillStyle = a.color || '#fff'; x.strokeStyle = '#10142a'; x.lineWidth = 2; x.beginPath(); x.arc(X, y, h * 0.012, 0, 7); x.fill(); x.stroke(); }); }
  const rows = P.map(({ f, a, d }, i) => ({ name: f.name, color: a.color, face: a.face, y: pos[i].y, f: pos[i].done ? d.f : 0, mg: d.mg || 0 })).sort((p, q) => (p.f && q.f ? p.f - q.f : p.f ? -1 : q.f ? 1 : q.y - p.y));
  const card = win >= 0 ? { name: P[win].f.name, by: C.by, color: P[win].a.color, face: P[win].a.face } : null;
  overlays(x, w, h, H, rows.map(r => ({ name: r.name, color: r.color, face: r.face, done: !!r.f, right: r.f ? `${(r.f / 1000).toFixed(2)}${r.mg ? '*' : ''}` : `${Math.floor(Math.min(SKI_LEN, r.y))} m` })), '⛷️ Ski Slalom', W.mode, W.q, card);
}

// ---------- Long jump and javelin: the side-on field camera ----------
// Same picture as the hurdles (a lane each, far lanes smaller), the camera follows whoever is running or flying, and in
// the slow motion it rides with the winner's jump or javelin. Distances are marked where they land.
function fieldState(ev, d, T, t, i) {
  if (ev === 'jump') {
    const ja = Array.isArray(d.ja) ? d.ja : [], cur = ja.find(j => T < +j[1] + 25) || null, prev = [...ja].reverse().find(j => T >= +j[1] + 9);
    const marks = ja.filter(j => j[3] > 0 && T >= +j[1] + 9).map(j => BOARD + +j[3]), best = ja.filter(j => j[3] > 0 && T >= +j[1] + 9).reduce((m, j) => Math.max(m, +j[3]), 0);
    if (cur && T >= cur[0] && T < cur[1]) { const q = (T - cur[0]) / Math.max(1, cur[1] - cur[0]); return { m: cur[2] * q * (2 - q) * 0.5 + cur[2] * q * q * 0.5, air: -1, pose: runPose(t * 14 + i), act: 1, marks, best }; }
    if (cur && T >= cur[1] && T < +cur[1] + 9 && cur[3] >= 0) { const q = (T - cur[1]) / 9; return { m: cur[2] + (BOARD + +cur[3] - cur[2]) * q, air: q, pose: 'air', act: 1, marks, best }; }
    if (cur && T >= cur[1]) { const ok = cur[3] >= 0; return { m: ok ? BOARD + +cur[3] : BOARD, air: -1, pose: ok ? 'stand' : 'stumble', marks, best, label: ok ? [(+cur[3]).toFixed(2) + ' m', '#ffd84a'] : ['FOUL', '#ff6b6b'], act: T < +cur[1] + 14 ? 1 : 0 }; }
    if (!cur && prev) return { m: prev[3] >= 0 ? BOARD + +prev[3] : BOARD, air: -1, pose: 'stand', marks, best };
    return { m: 0, air: -1, pose: 'idle', marks, best };
  }
  const jv = Array.isArray(d.jv) ? d.jv : [], cur = jv.find(j => T < +j[1] + 26) || null;
  const marks = jv.filter(j => j[4] > 0 && T >= +j[1] + 11).map(j => 15 + +j[4]), best = jv.filter(j => j[4] > 0 && T >= +j[1] + 11).reduce((m, j) => Math.max(m, +j[4]), 0);
  if (cur && T >= cur[0] && T < cur[1]) { const q = (T - cur[0]) / Math.max(1, cur[1] - cur[0]); return { m: 14 * q, air: -1, pose: runPose(t * 13 + i), act: 1, carry: 1, marks, best }; }
  if (cur && T >= cur[1]) {
    const fly = cur[4] > 0 && T < +cur[1] + 11, q = fly ? (T - cur[1]) / 11 : 1;
    return { m: 14, air: -1, pose: T < +cur[1] + 4 ? 'shoot' : 'stand', act: fly ? 1 : 0, hide: T >= +cur[1] + 6, marks, best, sp: cur[4] > 0 ? { m: 15 + cur[4] * q, q, ang: (+cur[3] * Math.PI) / 180, dist: +cur[4], fly } : null, label: !fly ? (cur[4] > 0 ? [(+cur[4]).toFixed(1) + ' m', '#ffd84a'] : ['FOUL', '#ff6b6b']) : null };
  }
  return { m: 0, air: -1, pose: 'idle', marks, best, hide: ev === 'javelin' };   // javelin: only the thrower on the runway, no queue standing in a column
}
export function fieldCam(ev, x, w, h, P, W, t, dt, C, H) {
  const tt = W.tt, T = tt * 10, N = Math.max(P.length, 4), y0 = h * 0.47, y1 = h * 1.02, jav = ev === 'javelin';
  const sFar = 0.42, ws = []; for (let i = 0; i < N; i++) ws.push(sFar + ((1 - sFar) * (i + 0.5)) / N);
  const tot = ws.reduce((a, b) => a + b, 0), edge = [y0]; ws.forEach(s2 => edge.push(edge[edge.length - 1] + ((y1 - y0) * s2) / tot));
  const sAt = y => sFar + ((1 - sFar) * (y - y0)) / (y1 - y0), pxm = w / (jav ? 30 : 20);
  const S = P.map(({ d, a }, i) => { const z = fieldState(ev, d, T, t, i); a.best = z.best; return z; });
  const win = C.who != null ? P.findIndex(p => p.f.pid === C.who) : -1;
  const at = z => (z.sp ? z.sp.m : z.m);   // a thrown javelin: where it is, or where it landed (never back to the line)
  const act = S.filter(z => z.act), slow = W.mode !== 'run' && win >= 0;
  const focus = slow ? at(S[win]) + (jav ? 0 : 1) : act.length ? Math.max(...act.map(at)) : jav ? Math.max(14, ...S.map(z => (z.marks.length ? Math.max(...z.marks) : 0))) - 6 : BOARD + 3;
  // Javelin (Tom, 22 Dec: "let's not go back to the players"): once the winner's throw has landed, the camera stays out
  // on the field and the top three walk out to stand by their best javelin.
  const top3 = jav && win >= 0 && (W.mode === 'card' || W.after) ? P.map((p, i) => ({ i, b: S[i].best })).filter(r => r.b > 0).sort((a, b) => b.b - a.b).slice(0, 3) : [];
  const pod = top3.length ? (15 + top3[0].b + 15 + top3[top3.length - 1].b) / 2 : null;
  const lo = jav ? 8 : 9, hi = jav ? 106 : BOARD + 6, target = Math.max(lo, Math.min(hi, pod != null ? pod : focus + (slow ? 0 : jav ? 2 : 1)));
  C.cam = C.cam == null ? target : ease(C.cam, target, dt, slow ? 2.5 : 2.2);
  C.z = ease(C.z || 1, slow && pod == null ? 1.3 : 1, dt, 2.2);
  const cam = C.cam, X = (m, y) => w * 0.5 + (m - cam) * pxm * sAt(y);
  x.save();
  if (C.z > 1.01 && win >= 0 && pod == null) { const gy = edge[win] + (edge[win + 1] - edge[win]) * 0.78, fx = X(at(S[win]), gy), fy = gy - h * 0.12; x.translate(fx, fy); x.scale(C.z, C.z); x.translate(-fx, -fy); }
  const im = art('standswide'), sh = Math.round(y0 + h * 0.01), sw = im ? Math.max(w, Math.round((im.width * sh) / im.height)) : w;
  const bg = layer(`hbg${w}x${h}n${N}${im ? 'a' : ''}${art('tile-track') && art('tile-grass') ? 't' : ''}`, sw, h, (c, Wd) => {
    if (im) c.drawImage(im, 0, 0, Wd, sh); else { const g = c.createLinearGradient(0, 0, 0, y0); g.addColorStop(0, '#0a1534'); g.addColorStop(1, '#2b4c8a'); c.fillStyle = g; c.fillRect(0, 0, Wd, y0); }
    lanes(c, Wd, h, y0, edge, N);
  });
  x.drawImage(bg, -Math.round(Math.max(0, Math.min(sw - w, ((cam + 10) / (jav ? 130 : 60)) * (sw - w)))), 0);
  const quad = (m0, m1, ya, yb, fill) => { x.fillStyle = fill; x.beginPath(); x.moveTo(X(m0, ya), ya); x.lineTo(X(m1, ya), ya); x.lineTo(X(m1, yb), yb); x.lineTo(X(m0, yb), yb); x.fill(); };
  if (jav) {
    { const gl = tile(x, 'grass', h) && layer(`jgrass${w}x${h}`, w, h - y0, (c, Wd, Hd) => { c.fillStyle = tile(c, 'grass', h); c.fillRect(0, 0, Wd, Hd); const g = c.createLinearGradient(0, 0, 0, Hd); g.addColorStop(0, 'rgba(10,16,40,0.3)'); g.addColorStop(0.5, 'rgba(255,240,210,0.05)'); g.addColorStop(1, 'rgba(10,16,40,0.15)'); c.fillStyle = g; c.fillRect(0, 0, Wd, Hd); });
      if (!gl) quad(15, 130, y0, y1, '#2f9e55');
      else if (X(15, y1) <= 0) x.drawImage(gl, 0, y0);   // the throwing line is off to the left: the field fills the view
      else { x.save(); x.beginPath(); x.moveTo(X(15, y0), y0); x.lineTo(w, y0); x.lineTo(w, y1); x.lineTo(X(15, y1), y1); x.clip(); x.drawImage(gl, 0, y0); x.restore(); } } for (let m = 20; m <= 100; m += 10) { quad(15 + m - 0.15, 15 + m + 0.15, y0, y1, '#ffffff77'); if (Math.abs(15 + m - cam) < 20) H.put(x, H.tag(`${m} m`, Math.round(h * 0.034), '#ffffffee'), X(15 + m, y1 - h * 0.05), y1 - h * 0.05); }
    quad(14.8, 15.1, y0, y1, '#ffffff');
  } else {
    for (let i = 0; i < N; i++) quad(BOARD + 1, BOARD + 11, edge[i] + 2, edge[i + 1] - 2, tile(x, 'sand', h) || '#f0d08a');
    quad(BOARD - 0.12, BOARD + 0.12, y0, y1, '#ffffff');
    for (let k = 4; k <= 9; k++) { quad(BOARD + k - 0.03, BOARD + k + 0.03, y0, y1, '#c8a66a'); H.put(x, H.tag(`${k} m`, Math.round(h * 0.032), '#ffffffee'), X(BOARD + k, y1 - h * 0.05), y1 - h * 0.05); }
  }
  for (let i = 0; i < N; i++) {
    const p = P[i]; if (!p) continue;
    const z = S[i], gy = edge[i] + (edge[i + 1] - edge[i]) * 0.78, s2 = sAt(gy), size = h * 0.34 * s2, Xr = X(z.m, gy);
    z.marks.forEach(mm => { const mx = X(mm, gy); x.fillStyle = p.a.color || '#fff'; x.fillRect(mx - 3, gy - size * 0.05, 6, size * 0.1); });
    if (z.sp) { const sp = z.sp, top = h * 0.4 * Math.sin(sp.ang) * Math.min(1, sp.dist / 70) * s2, Y = gy - size * 0.1 - (sp.fly ? Math.sin(sp.q * Math.PI) * top : 0), ang = sp.fly ? sp.ang * (1 - 2 * sp.q) : -0.5; shadow(x, X(sp.m, gy), gy, size * 0.12, 0.25); spear(x, X(sp.m, gy), sp.fly ? Y : gy - size * 0.06, ang, size * (sp.fly ? 0.9 : 0.55));
      if (sp.fly && i === win) { C.tx = X(sp.m, gy); C.ty = Y; } }
    const tp = top3.findIndex(r => r.i === i);
    if (tp >= 0) {   // walked out to their best javelin
      if (!C.walk) C.walk = t; const q = Math.min(1, (t - C.walk) / 0.6), mx = X(15 + z.best, gy) + size * 0.32, yy = gy + (1 - q) * size * 0.2;
      x.globalAlpha = q; shadow(x, mx, yy + 2, size * 0.2, 0.35);
      const hd2 = athlete(x, tp === 0 ? 'cheer' : 'stand', mx, yy - (tp === 0 ? Math.abs(Math.sin(t * 6)) * size * 0.05 : 0), size, p.a.color, p.a.face) || [mx, gy - size * 0.8, size * 0.3];
      H.put(x, H.tag(`${['🥇', '🥈', '🥉'][tp]} ${H.short(p.f.name)}`, Math.round(Math.max(h * 0.03, size * 0.11)), tp === 0 ? '#ffd84a' : '#fff'), hd2[0], hd2[1] - hd2[2] * 0.62);
      H.put(x, H.tag(`${z.best.toFixed(1)} m`, Math.round(Math.max(h * 0.026, size * 0.1)), '#ffd84a'), hd2[0], hd2[1] - hd2[2] * 0.62 - size * 0.14);
      x.globalAlpha = 1; continue;
    }
    if (Xr < -size || Xr > w + size || z.hide) continue;
    const lift = z.air >= 0 ? Math.sin(z.air * Math.PI) * size * 0.55 : 0;
    shadow(x, Xr, gy + 2, size * (0.2 - (lift / size) * 0.08), 0.35 - (lift / size) * 0.25);
    if (z.air >= 0 && z.air > 0.85) { for (let k = 0; k < 5; k++) { const ph = (t * 4 + k / 5) % 1; x.fillStyle = `rgba(240,208,138,${0.9 * (1 - ph)})`; x.beginPath(); x.arc(Xr + (k - 2) * size * 0.07, gy - ph * size * 0.18, size * 0.03, 0, 7); x.fill(); } }   // sand spray on landing
    const hd = athlete(x, z.pose, Xr, gy - lift, size, p.a.color, p.a.face, z.air >= 0 ? z.air * 0.5 : 0) || [Xr, gy - size * 0.8, size * 0.3];
    if (z.carry) spear(x, Xr + size * 0.05, gy - size * 0.78, 0.25, size * 0.55);
    H.put(x, H.tag(H.short(p.f.name), Math.round(Math.max(h * 0.022, size * 0.085)), '#fff'), hd[0], hd[1] - hd[2] * 0.62);
    if (z.label) { const lm = jav && z.sp ? X(15 + z.sp.dist, gy) : Xr; H.put(x, H.tag(z.label[0], Math.round(Math.max(h * 0.03, size * 0.11)), z.label[1]), lm, hd[1] - hd[2] * 0.62 - size * 0.15); }
  }
  x.restore();
}
