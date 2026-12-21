// Bump Off's crash physics, with no page and no clock in it: everyone is a round swim ring on a round float, and one
// call plays a whole turn. The same moves always give the same crash, so the TV works it out once and then shows it.
// Lengths are in swim rings: every player's radius is 1, and the float is sized to the room.
export const FRICTION = 5;                       // how fast a slide dies, rings per second per second
export const STEPS = 120, SAMPLE = 4;            // steps a second; every 4th is kept for the TV (30 a second)
const E = 0.92, BRACE_MASS = 6, MAX_T = 5;

export const floatSize = n => Math.max(5.4, 2.55 * Math.sqrt(n));       // the first turn's float for a room of n
export const SHRINK = [1, 0.9, 0.8, 0.7, 0.61, 0.53];                           // its size on each turn of a round
export const HOLE = 0.3;                                               // the donut's hole, as a share of the float
export const reach = R0 => R0 * 1.25;                                  // a full-power slide, with nobody in the way
export const speedFor = d => Math.sqrt(2 * FRICTION * Math.max(0, d)); // the push that slides exactly d

// players: [{ pid, x, y, dx, dy, brace }], (dx, dy) being where they'd end up from here with nobody in the way.
// boost: how much harder every bump throws people (1 is normal).
// Gives { pts: { pid: [x, y, x, y…] } (hundredths, 30 a second), ms, hits, falls: [{ t, pid, by, hole }] }.
// splashes: [{ pid, x, y }] thrown from the water; each lands the moment everyone sets off and shoves whoever is close
// outward from where it landed. A fall it causes on its own belongs to the thrower ({ by, splash: true }).
export function crash(players, { R, hole = 0, boost = 1, splashes = [] }) {
  const B = players.map(p => {
    const d = Math.hypot(p.dx || 0, p.dy || 0), v = p.brace ? 0 : speedFor(d);
    return { pid: p.pid, x: p.x, y: p.y, vx: d ? (p.dx / d) * v : 0, vy: d ? (p.dy / d) * v : 0, m: p.brace ? BRACE_MASS : 1, brace: !!p.brace, by: null, out: 0, tr: [] };
  });
  const top = Math.max(...B.map(b => Math.hypot(b.vx, b.vy)), 1) * 1.35, hits = [], falls = [], dt = 1 / STEPS, touching = new Set();
  for (const b of B) {
    let sx = 0, sy = 0, best = 0;
    for (const w of splashes) { const p = splashPush(w, b.x, b.y); sx += p[0]; sy += p[1]; const m = Math.hypot(...p); if (m > best) { best = m; b.sp = w.pid; } }
    const m = Math.hypot(sx, sy); if (!m) continue; const c = Math.min(m, SPLASH_MAX) / m / (b.brace ? 2 : 1); b.vx += sx * c; b.vy += sy * c;
  }
  let k = 0;
  for (; k <= MAX_T * STEPS; k++) {
    const t = k / STEPS;
    if (k % SAMPLE === 0) B.forEach(b => b.tr.push(Math.round(b.x * 100), Math.round(b.y * 100)));
    let moving = false;
    for (const b of B) {
      if (b.out && t - b.out > 0.55) continue;   // under water
      const v = Math.hypot(b.vx, b.vy); if (v > 0.01) moving = true;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.out) continue;   // in the air: no floor to slow them
      const nv = Math.max(0, v - FRICTION * (b.brace ? 2.5 : 1) * dt); if (v) { b.vx *= nv / v; b.vy *= nv / v; }
      const r = Math.hypot(b.x, b.y);
      if (r > R || r < hole) {
        b.out = t || dt; falls.push({ t: +t.toFixed(3), pid: b.pid, by: b.by || b.sp || null, ...(!b.by && b.sp ? { splash: true } : {}), ...(r < hole ? { hole: true } : {}) });
        const s = Math.hypot(b.vx, b.vy), low = r < hole ? 0.6 : 3.2; if (s > 5.5) { b.vx *= 5.5 / s; b.vy *= 5.5 / s; }
        if (s < low) { const u = r < hole ? -1 : 1; b.vx = (b.x / (r || 1)) * low * u; b.vy = (b.y / (r || 1)) * low * u; }   // tip well clear of the edge
        if (r < hole) { b.vx *= 0.15; b.vy *= 0.15; }
      }
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const a = B[i], b = B[j]; if (a.out || b.out) continue;
      let nx = b.x - a.x, ny = b.y - a.y; const d = Math.hypot(nx, ny) || 0.001, key = i * 99 + j;
      if (d >= 2) { if (d > 2.05) touching.delete(key); continue; }
      nx /= d; ny /= d;
      const inv = 1 / a.m + 1 / b.m, push = (2 - d) / inv;
      a.x -= (nx * push) / a.m; a.y -= (ny * push) / a.m; b.x += (nx * push) / b.m; b.y += (ny * push) / b.m;
      const ua = a.vx * nx + a.vy * ny, ub = -(b.vx * nx + b.vy * ny), close = ua + ub;   // each one's speed toward the other
      if (close <= 0.02) continue;
      const J = ((1 + E) * close) / inv;
      a.vx -= (nx * J) / a.m; a.vy -= (ny * J) / a.m; b.vx += (nx * J) / b.m; b.vy += (ny * J) / b.m;
      if (boost !== 1) for (const q of [a, b]) if (!q.brace) { q.vx *= boost; q.vy *= boost; }
      for (const q of [a, b]) { const s = Math.hypot(q.vx, q.vy); if (s > top) { q.vx *= top / s; q.vy *= top / s; } }
      // Who gets the splash if this sends somebody in: whoever started it. A shoved player passes the credit back.
      const ra = a.by && a.by !== b.pid ? a.by : a.pid, rb = b.by && b.by !== a.pid ? b.by : b.pid;
      const toB = ua > 0.4 || (a.brace && !b.brace), toA = ub > 0.4 || (b.brace && !a.brace);
      if (toB) b.by = ra;
      if (toA) a.by = rb;
      if (close > 1 && !touching.has(key)) hits.push({ t: +t.toFixed(3), a: a.pid, b: b.pid, p: Math.round(Math.min(1, close / 11) * 100), x: Math.round((a.x + b.x) * 50), y: Math.round((a.y + b.y) * 50), ...(a.brace || b.brace ? { brace: a.brace ? a.pid : b.pid } : {}) });
      touching.add(key);
    }
    if (!moving) break;
  }
  const pts = {}; B.forEach(b => { pts[b.pid] = b.tr; });
  const end = {}; B.forEach(b => { end[b.pid] = [b.x, b.y]; });
  return { pts, end, ms: Math.round((Math.min(k, MAX_T * STEPS) / STEPS) * 1000), hits, falls };
}

// How hard a splash at w shoves somebody standing at (x, y): strongest close by, nothing past SPLASH_R.
export const SPLASH_R = 2.3, SPLASH_V = 6.6, SPLASH_MAX = 8.5;
export function splashPush(w, x, y) {
  let dx = x - w.x, dy = y - w.y; const d = Math.hypot(dx, dy); if (d >= SPLASH_R) return [0, 0];
  if (d < 0.05) { const r = Math.hypot(x, y) || 1; dx = x / r; dy = y / r; } else { dx /= d; dy /= d; }   // dead centre: outward
  const v = SPLASH_V * (1 - 0.55 * (d / SPLASH_R)); return [dx * v, dy * v];
}

// Everyone onto the float with room to stand: inside the edge, out of the hole, nobody overlapping.
export function settle(at, R, hole = 0) {
  const ids = Object.keys(at), P = ids.map((id, i) => [at[id][0] + Math.cos(i * 2.4) * 0.001, at[id][1] + Math.sin(i * 2.4) * 0.001]);
  for (let k = 0; k < 160; k++) {
    let off = false;
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      let dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1]; const d = Math.hypot(dx, dy) || 0.001; if (d >= 2.04) continue;
      const u = (2.06 - d) / 2; dx /= d; dy /= d; P[i][0] -= dx * u; P[i][1] -= dy * u; P[j][0] += dx * u; P[j][1] += dy * u; off = true;
    }
    for (const p of P) { const r = Math.hypot(...p) || 0.001, hi = R - 0.45, lo = hole ? hole + 0.45 : 0, w = Math.min(hi, Math.max(lo, r)); if (w !== r) { p[0] *= w / r; p[1] *= w / r; off = true; } }
    if (!off) break;
  }
  return Object.fromEntries(ids.map((id, i) => [id, [+P[i][0].toFixed(2), +P[i][1].toFixed(2)]]));
}
// The emptiest spot for somebody climbing back on.
export function freeSpot(at, R, hole = 0) {
  let best = [0, R * 0.65], far = -1;
  for (const k of hole ? [0.68] : [0.4, 0.72]) for (let i = 0; i < 24; i++) {
    const p = [Math.cos(i * 0.2618) * R * k, Math.sin(i * 0.2618) * R * k], d = Math.min(9, ...Object.values(at).map(q => Math.hypot(q[0] - p[0], q[1] - p[1])));
    if (d > far + 0.01) { far = d; best = p; }
  }
  return best;
}
