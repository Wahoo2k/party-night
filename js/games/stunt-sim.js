// Stunt Show's stage and flights, with no page and no clock in it. Everybody is a human cannonball: the same shots over
// the same props always fly the same way, so the TV works a whole act out in one go and then plays it back.
// Lengths: the stage is W wide and H high, heights go up from 0 and the boards are at FLOOR. Cannons stand in the wings,
// half the players on each side. k is the size everything is drawn at: a bigger cast means smaller people and props.
export const W = 100, H = 56, FLOOR = 5, G = 30, VMAX = 54, HZ = 120, MAX_T = 10;
export const sizeOf = n => (n <= 4 ? 1 : n <= 8 ? 0.88 : 0.76);
export const RAD = 2.5;   // a person's radius at size 1
// hw, hh: half the room a prop takes up at size 1 (nothing else may stand there).
export const PROPS = {
  tramp:  { name: 'Trampoline', how: 'Bounces people sky high.', hw: 5.6, hh: 2 },
  pies:   { name: 'Wall of Pies', how: 'Splat. You stick to it, then slide down.', hw: 2, hh: 6 },
  fan:    { name: 'Giant Fan', how: 'Blows everybody above it up and away.', hw: 4, hh: 2.6 },
  drum:   { name: 'Big Drum', how: 'Boing! Kicks people away hard.', hw: 3.6, hh: 3.6 },
  hoop:   { name: 'Ring of Fire', how: '50 points for anybody who flies through it.', hw: 2.4, hh: 5 },
  magnet: { name: 'Giant Magnet', how: 'Drags people off course.', hw: 3.4, hh: 3.4 },
  back:   { name: 'Backfire Cannon', how: 'Catches people and fires them back the way they came.', hw: 3.6, hh: 3.6 },
};
export const KINDS = Object.keys(PROPS);
// Props wear out: this many touches, all players together, and then it breaks and is gone for good. That is what keeps
// the stage from filling up, and somebody who goes early clears the way for whoever comes after.
export const LIVES = 2;
export const ZONE = { fan: 19, magnet: 13 };      // how far a fan blows and a magnet pulls, at size 1
export const PTS = { bull: 200, mid: 100, edge: 50, hoop: 50, wreck: 75 };
// The four acts. w: half the cushion's width; amp and per: how far it slides and how long a trip takes.
export const ACTS = {
  open:   { x: 50, y: 9, w: 13 },
  high:   { x: 50, y: 25, w: 11.5 },
  slide:  { x: 50, y: 15, w: 12.5, amp: 15, per: 5.2 },
  finale: { x: 50, y: 18, w: 11 },
};
// A bigger cast gets a wider cushion.
export const wide = (act, n) => ACTS[act].w * (n <= 4 ? 1.1 : n <= 8 ? 1.3 : 1.45) * (act === 'high' ? 1.1 : 1);
export const THICK = 3;   // the cushion's height

// A small seeded random, the same on every device.
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// Where cannon `slot` of `n` stands (its mouth), and which way it faces. Even slots are on the left.
export function cannon(slot, n) {
  const m = Math.ceil(n / 2), i = Math.floor(slot / 2), side = slot % 2, y = m === 1 ? 15 : 11 + (i * Math.min(29, (m - 1) * 13)) / (m - 1);
  return { x: side ? W - 7 : 7, y, dir: side ? -1 : 1 };
}
export const targetX = (T, t) => T.x + (T.amp ? T.amp * Math.sin((2 * Math.PI * t) / T.per) : 0);

// ---------- putting props out ----------
// A prop may stand anywhere between the wings that isn't on the cushion, right above it, or on top of another prop.
const near = q => Math.round(q * 10) / 10, clampAt = (kind, k, x, y) => { const q = PROPS[kind], hw = q.hw * k, hh = q.hh * k; return [near(Math.max(17 + hw, Math.min(W - 17 - hw, x))), near(Math.max(FLOOR + hh, Math.min(H - 7 - hh, y)))]; };   // in tenths, as they are sent
export function free(kind, k, x, y, props, act) {   // k stands for the cast's size, so the widest cushion for that size is kept clear
  const q = PROPS[kind], T = ACTS[act], hw = q.hw * k, hh = q.hh * k, tw = wide(act, k === 1 ? 4 : k > 0.8 ? 8 : 12) + (T.amp || 0) + 1.5;
  if (Math.abs(x - T.x) < tw + hw && y - hh < T.y + (T.amp ? 8 : 11) && y + hh > T.y - THICK - 1) return false;
  return !props.some(p => { const z = PROPS[p.k]; return Math.abs(p.x - x) < (z.hw + q.hw) * k * 0.96 && Math.abs(p.y - y) < (z.hh + q.hh) * k * 0.96; });
}
// The nearest place to (x, y) that is free, or null when the stage has no room left.
export function place(kind, k, x, y, props, act) {
  const [a, b] = clampAt(kind, k, x, y); if (free(kind, k, a, b, props, act)) return [a, b];
  for (let r = 1; r < 46; r += 1) { let best = null, low = Infinity; const n = 8 + Math.round(r * 3); for (let i = 0; i < n; i++) { const t = (i / n) * 2 * Math.PI, [c, d] = clampAt(kind, k, a + Math.cos(t) * r, b + Math.sin(t) * r), e = Math.hypot(c - a, d - b); if (e < low && free(kind, k, c, d, props, act)) { low = e; best = [c, d]; } } if (best) return best; }
  return null;
}
// Put a list of props out one after the other, each as near as it can get to where it was asked for.
export function setOut(list, was, k, act) { const out = [...was]; for (const p of list) { const at = place(p.k, k, p.x, p.y, out, act); if (at) out.push({ ...p, x: at[0], y: at[1] }); } return out; }

// ---------- the flight ----------
// shots: [{ pid, slot, dx, dy }], dx and dy the aim (length 1 is full power). props: [{ k, x, y, by }].
// Gives { paths: [[x, y, ...] in tenths, 30 a second], ev: [{ t, i, k, x, y, by?, j?, p? }], end: [{ ring, hoops, by, x }], ms }.
//   ev kinds: a prop's own kind, 'bonk' (i and j hit each other), 'land' (first touch of the cushion), 'floor' (first touch of the boards).
//   by: whoever touched that person last, themselves or with a prop they put out ('' for nobody or yourself).
export function fly({ act, k, n, props, shots, until = MAX_T, hz = HZ }) {
  const T = { ...ACTS[act], w: wide(act, n) }, dt = 1 / hz, R = RAD * k, ev = [], hot = props.map(p => ({ ...p, hw: PROPS[p.k].hw * k, hh: PROPS[p.k].hh * k, left: p.left || LIVES }));
  const S = shots.map(q => { const c = cannon(q.slot, n); return { pid: q.pid, x: c.x, y: c.y, vx: q.dx * VMAX, vy: q.dy * VMAX, last: '', seen: {}, hoops: 0, hold: 0, stick: null, pts: [], still: 0 }; });
  const note = (t, i, kind, b, more) => ev.push({ t: +t.toFixed(3), i, k: kind, x: +b.x.toFixed(1), y: +b.y.toFixed(1), ...more });
  let f = 0, t = 0;
  for (; t < until; f++, t = f * dt) {
    const tx = targetX(T, t), tv = T.amp ? (targetX(T, t + dt) - tx) / dt : 0;
    for (let i = 0; i < S.length; i++) {
      const b = S[i]; if (f % 4 === 0) b.pts.push(Math.round(b.x * 10), Math.round(b.y * 10));
      if (b.hold > 0) { b.hold -= dt; if (b.hold <= 0) { b.vx = -b.from * 25; b.vy = 31; note(t, i, 'fire', b); } continue; }   // inside the Backfire Cannon
      const ox = b.x, touch = (p, j, more) => { b.last = p.by && p.by !== b.pid ? p.by : ''; p.left--; note(t, i, p.k, b, { p: j, ...(p.by ? { by: p.by } : {}), ...(p.left <= 0 ? { gone: 1 } : {}), ...more }); };
      if (b.stick) { const p = b.stick; b.vx = 0; b.vy = b.wait > 0 ? 0 : -7; b.wait -= dt; b.y += b.vy * dt; if (b.y < p.y - p.hh - R * 0.5) b.stick = null; }
      else { b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
      for (let j = 0; j < hot.length; j++) {
        const p = hot[j]; if (p.left <= 0 && p.t0 === undefined) p.t0 = t; if (p.left <= 0 && t - p.t0 > (p.k === 'fan' || p.k === 'magnet' ? 0.5 : 0)) continue; const X = b.x - p.x, Y = b.y - p.y;
        if (p.k === 'tramp') { if (b.vy < 0 && Math.abs(X) < p.hw + R * 0.3 && Y < R && Y > R - 2.4 * k - Math.abs(b.vy) * dt) { b.y = p.y + R; b.vy = Math.min(44, 17 - b.vy * 0.85); touch(p, j); } }
        else if (p.k === 'drum') { const d = Math.hypot(X, Y) || 0.01; if (d < p.hw + R) { const nx = X / d, ny = Y / d, vn = b.vx * nx + b.vy * ny; b.x = p.x + nx * (p.hw + R); b.y = p.y + ny * (p.hw + R); if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; } const v = Math.hypot(b.vx, b.vy) || 1, to = Math.min(46, Math.max(32, v * 1.05)); b.vx *= to / v; b.vy *= to / v; touch(p, j); } }
        else if (p.k === 'pies') { if (!b.stick && !b.seen[j] && Math.abs(X) < p.hw * 0.6 + R * 0.7 && Math.abs(Y) < p.hh + R * 0.4) { b.seen[j] = 1; b.stick = p; b.wait = 0.45; b.x = p.x + Math.sign(ox - p.x || 1) * (p.hw * 0.6 + R * 0.7); touch(p, j); } }
        else if (p.k === 'fan') { const up = ZONE.fan * k; if (!b.stick && (b.seen[j] || 0) < 1 && Math.abs(X) < p.hw + R * 0.4 && Y > 0 && Y < up) { b.vy += 105 * (1 - 0.7 * (Y / up)) * dt; b.vy = Math.min(b.vy, 34); b.seen[j] = (b.seen[j] || 0) + dt; if (b.seen[j] >= 0.08 && !b.seen['f' + j]) { b.seen['f' + j] = 1; touch(p, j); } } }
        else if (p.k === 'magnet') { const d = Math.hypot(X, Y) || 0.01, far = ZONE.magnet * k; if (d < far && (b.seen[j] || 0) < 0.9 && !b.stick) { const a = 125 * (1 - 0.5 * (d / far)); b.vx -= (X / d) * a * dt; b.vy -= (Y / d) * a * dt; b.seen[j] = (b.seen[j] || 0) + dt; if (b.seen[j] >= 0.1 && !b.seen['f' + j]) { b.seen['f' + j] = 1; touch(p, j); } } }
        else if (p.k === 'hoop') { if (!b.seen[j] && (ox - p.x) * (b.x - p.x) <= 0 && ox !== b.x && Math.abs(Y) < p.hh) { b.seen[j] = 1; b.hoops++; p.left--; note(t, i, 'hoop', b, { p: j, ...(p.left <= 0 ? { gone: 1 } : {}) }); } }
        else if (p.k === 'back') { if (!b.seen[j] && Math.hypot(X, Y) < p.hw + R * 0.6) { b.seen[j] = 1; b.from = Math.sign(b.vx) || (p.x < W / 2 ? 1 : -1); b.hold = 0.55; b.stick = null; b.x = p.x; b.y = p.y; b.vx = b.vy = 0; touch(p, j); break; } }
      }
      if (b.hold > 0) continue;
      // The cushion: soft on top, so you stay about where you came down; its sides knock you back.
      const cx = Math.max(tx - T.w, Math.min(tx + T.w, b.x)), cy = Math.max(T.y - THICK, Math.min(T.y, b.y)), qx = b.x - cx, qy = b.y - cy, d = Math.hypot(qx, qy);
      if (d < R) {
        if (qy > 0 && Math.abs(qx) < R * 0.8 || !d) { b.y = T.y + Math.sqrt(Math.max(0, R * R - qx * qx)); if (b.vy < 0) b.vy = b.vy < -9 ? -b.vy * 0.2 : 0; b.vx = tv + (b.vx - tv) * Math.exp(-13 * dt); if (qx) b.vx += Math.sign(qx) * 14 * dt; b.stick = null; if (!b.land) { b.land = 1; note(t, i, 'land', b); } }
        else { const nx = qx / d, ny = qy / d, vn = (b.vx - tv) * nx + b.vy * ny; b.x = cx + nx * R; b.y = cy + ny * R; if (vn < 0) { b.vx -= 1.4 * vn * nx; b.vy -= 1.4 * vn * ny; } }
      }
      if (b.y < FLOOR + R) { b.y = FLOOR + R; if (b.vy < 0) b.vy = b.vy < -8 ? -b.vy * 0.35 : 0; b.vx *= Math.exp(-(Math.abs(b.vx) < 9 ? 11 : 3.4) * dt); b.stick = null; if (!b.floor) { b.floor = 1; note(t, i, 'floor', b); } }
      if (b.x < R || b.x > W - R) { b.x = Math.max(R, Math.min(W - R, b.x)); b.vx *= -0.6; }
    }
    // People into people. Each is the last one to have touched the other.
    if (t > 0.12) for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
      const a = S[i], b = S[j]; if (a.hold > 0 || b.hold > 0) continue; const X = b.x - a.x, Y = b.y - a.y, d = Math.hypot(X, Y) || 0.01; if (d >= 2 * R) continue;
      const nx = X / d, ny = Y / d, push = (2 * R - d) / 2, vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      if (vn < 0) { const e = vn < -6 ? 0.9 : 0.5, m = (vn * (1 + e)) / 2 * (vn < -6 ? 1.15 : 1); a.vx += m * nx; a.vy += m * ny; b.vx -= m * nx; b.vy -= m * ny; }
      if (vn < -5) { a.last = b.pid; b.last = a.pid; a.stick = b.stick = null; if (vn < -9) note(t, i, 'bonk', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, { j }); }
    }
    const rest = b => b.hold <= 0 && !b.stick && Math.abs(b.vy) < 2 && Math.abs(b.vx - (b.y > T.y ? tv : 0)) < 0.8 && (b.y < FLOOR + R + 0.3 || b.y > T.y); for (const b of S) b.still = rest(b) ? b.still + 1 : 0;
    if (S.every(b => b.still > hz * 0.35)) break;
  }
  const tx = targetX(T, t), end = S.map(b => { const off = Math.abs(b.x - tx), on = b.y > T.y && off < T.w + R * 0.3 && b.hold <= 0, ring = !on ? '' : off < T.w * 0.25 ? 'bull' : off < T.w * 0.62 ? 'mid' : 'edge'; return { pid: b.pid, ring, hoops: b.hoops, by: ring ? '' : b.last, x: +b.x.toFixed(1), y: +b.y.toFixed(1) }; });
  return { paths: S.map(b => b.pts), ev, end, left: hot.map(p => Math.max(0, p.left)), ms: Math.round(t * 1000) };
}
// The dotted line on the phone: the first part of your own flight over the props you know about, never where it ends.
export function preview(o) { const g = fly({ ...o, shots: [o.shot], until: 5 }), l = g.ev.find(e => e.k === 'land' || e.k === 'floor'), p = g.paths[0], m = Math.min(p.length / 2, Math.max(8, Math.round((l ? l.t : 3) * 30 * 0.5))); return Array.from({ length: 16 }, (_, i) => { const j = Math.min(m - 1, Math.round(((i + 1) * m) / 16)); return [p[j * 2] / 10, p[j * 2 + 1] / 10]; }); }
// What a flight pays the person who made it.
export const worth = e => (e.ring ? PTS[e.ring] : 0) + e.hoops * PTS.hoop;
// A good try: some shots in the head, and the best of them. Used by bots (in coarser steps: a slow TV works these out while it draws).
export function bestShot(o, rnd, tries = 24) {
  const c = cannon(o.slot, o.n); let best = [0.8, 0.7], top = -1;
  for (let i = 0; i < tries; i++) { const a = 0.1 + rnd() * 1.2, p = 0.45 + rnd() * 0.55, g = fly({ ...o, until: 6, hz: 40, shots: [{ pid: 'me', slot: o.slot, dx: Math.cos(a) * p * c.dir, dy: Math.sin(a) * p }] }), w = worth(g.end[0]) + rnd() * 10; if (w > top) { top = w; best = [a, p]; } }
  return { a: best[0], p: best[1], dir: c.dir, top };
}
