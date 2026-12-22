// Lob Squad's hillside and throws, with no page and no clock in it. The hill is worked out from a seed, so the TV and
// every phone draw the same one without sending it. One call plays one throw; the same throw always lands the same way.
// Lengths: the hillside is 100 wide; heights go up from 0.
export const W = 100, G = 30, VMAX = 54, WIND = 3.6;   // gravity, a full-power throw, and the push of one step of wind
export const STEPS = 60, MAX_T = 6;
export const THROWS = {
  splat: { name: 'Big Splat', icon: '💥', how: 'Wide splash. 50 a hit.', pts: 50, r: 5.8, ball: 1.25 },
  bounce: { name: 'Bouncer', icon: '🟠', how: 'Skips once. 50 a hit.', pts: 50, r: 0.6, ball: 0.85 },
  ice: { name: 'Ice Ball', icon: '🧊', how: 'Small, but it freezes. 150 a hit.', pts: 150, r: 0.6, ball: 0.8 },
};
export const KINDS = Object.keys(THROWS);
export const FAR = [[55, 100], [28, 50]];              // this far away or more: this many extra points
export const farBonus = d => (FAR.find(f => Math.abs(d) >= f[0]) || [0, 0])[1];
export const fortR = n => (n <= 5 ? 4.4 : n <= 8 ? 3.6 : 2.9);   // how big a target a fort (with its player) is

// A small seeded random, the same on every device.
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The hillside for a room of n: { x: where each fort stands, h: heights every half unit }.
const HILLS = new Map();
export function hill(seed, n) {
  const key = seed + '.' + n; let H = HILLS.get(key); if (H) return H;
  const r = rng(seed * 31 + n), edge = 5.5, gap = (W - edge * 2) / (n - 1), R = fortR(n), x = [];
  for (let i = 0; i < n; i++) x.push(+(edge + gap * i + (i && i < n - 1 ? (r() - 0.5) * gap * 0.24 : 0)).toFixed(2));
  const p1 = r() * 7, p2 = r() * 7, a1 = 2.6 + r() * 2.4, f1 = 1 + r() * 0.8, tilt = (r() - 0.5) * 7;
  const bumps = x.slice(1).map((b, i) => { const g = b - x[i]; return { c: (b + x[i]) / 2 + (r() - 0.5) * g * 0.16, w: g * 0.2, a: Math.min(11, (g - R * 2) * 0.55) * (0.45 + r() * 0.55) }; });
  const h = [];
  for (let k = 0; k <= W * 2; k++) {
    const q = k / 2; let y = 12.5 + tilt * (q / W - 0.5) + a1 * Math.sin((q / W) * 6.283 * f1 + p1) + 0.7 * Math.sin(q * 0.31 + p2);
    for (const b of bumps) y += b.a * Math.exp(-(((q - b.c) / b.w) ** 2));
    h.push(Math.max(4, y));
  }
  // A level spot under every fort, eased into the slope around it.
  const raw = [...h];
  x.forEach(c => { const lv = raw[Math.round(c * 2)]; for (let k = Math.max(0, Math.ceil((c - R * 1.6) * 2)); k <= Math.min(W * 2, (c + R * 1.6) * 2); k++) { const q = Math.min(1, Math.max(0, (Math.abs(k / 2 - c) / R - 1) / 0.6)), e = q * q * (3 - 2 * q); h[k] = lv + (h[k] - lv) * e; } });
  h.forEach((y, k) => { h[k] = +y.toFixed(2); });
  H = { x, h }; if (HILLS.size > 30) HILLS.clear(); HILLS.set(key, H); return H;
}
export function ground(H, x) { const k = Math.max(0, Math.min(W * 2 - 0.001, x * 2)), i = Math.floor(k); return H.h[i] + (H.h[i + 1] - H.h[i]) * (k - i); }

// Where a throw leaves from: just over the wall. And the middle of a fort, for hits.
export const handAt = (H, x, R) => [x, ground(H, x) + R * 1.75];
export const heartAt = (H, x, R) => [x, ground(H, x) + R * 0.8];

// The dotted line on the phone: points along the first half of the time in the air, wind and all (never the landing).
export function preview(H, x0, R, dx, dy, wind) {
  const [x, y] = handAt(H, x0, R), vx = dx * VMAX, vy = dy * VMAX; let t = 0;
  for (; t < MAX_T; t += 0.05) { const X = x + vx * t + (wind * WIND * t * t) / 2, Y = y + vy * t - (G * t * t) / 2; if (X < 0 || X > W || Y <= ground(H, X)) break; }
  const out = [], end = t / 2; for (let i = 1; i <= 14; i++) { const q = (end * i) / 14; out.push([x + vx * q + (wind * WIND * q * q) / 2, y + vy * q - (G * q * q) / 2]); }
  return out;
}

// One throw. forts: [{ pid, x }]; from: the thrower's pid; (dx, dy) up to length 1; k: which snowball.
// Gives { k, pts: [x, y, x, y…] (tenths, 30 a second), ms, bangs: [{ t, x, y, hit: [pid], near }] , out: left the hillside }.
export function fly(H, forts, R, { from, k, dx, dy }, wind) {
  const T = THROWS[k], me = forts.find(f => f.pid === from), dt = 1 / STEPS;
  let [x, y] = handAt(H, me.x, R), vx = dx * VMAX, vy = dy * VMAX, clear = false, skipped = false, last = null, out = false, i = 0;
  const pts = [], bangs = [], hearts = forts.map(f => ({ pid: f.pid, x: f.x, c: heartAt(H, f.x, R) }));
  const bang = t => {
    const hit = hearts.filter(f => Math.hypot(x - f.c[0], y - f.c[1]) <= R + T.r + 0.35).map(f => f.pid), oth = hearts.filter(f => f.pid !== from && !hit.includes(f.pid)).map(f => [f.pid, Math.hypot(x - f.c[0], y - f.c[1]) - R - T.r]).sort((a, b) => a[1] - b[1])[0];
    bangs.push({ t: +t.toFixed(3), x: +x.toFixed(1), y: +y.toFixed(1), hit, ...(oth && oth[1] < 3 ? { near: oth[0] } : {}) });
  };
  for (; i <= MAX_T * STEPS; i++) {
    if (i % 2 === 0) pts.push(Math.round(x * 10), Math.round(y * 10));
    vx += wind * WIND * dt; vy -= G * dt; x += vx * dt; y += vy * dt; const t = (i + 1) * dt;
    if (x < -3 || x > W + 3) { out = true; break; }
    if (!clear && Math.hypot(x - me.x, y - heartAt(H, me.x, R)[1]) > R + 0.9) clear = true;
    const f = hearts.find(q => (q.pid !== from || clear) && q.pid !== last && Math.hypot(x - q.c[0], y - q.c[1]) <= R), g = ground(H, x), down = y <= g;
    if (!f && !down) continue;
    if (down) y = g;
    bang(t);
    if (k !== 'bounce' || skipped) break;
    // The skip: off the snow (or off a fort) once, on in the same direction, lower and slower.
    skipped = true; last = f ? f.pid : bangs[0].hit[0] || null;
    const s = (ground(H, x + 0.6) - ground(H, x - 0.6)) / 1.2, nl = Math.hypot(1, s), nx = -s / nl, ny = 1 / nl;
    if (f) { vx *= 0.55; vy = Math.max(11, Math.abs(vy) * 0.6); }
    else { const vn = vx * nx + vy * ny; vx = (vx - 1.62 * vn * nx) * 0.86; vy = (vy - 1.62 * vn * ny) * 0.86; vy = Math.max(vy, 6); y = g + 0.2; }
    clear = true;
  }
  pts.push(Math.round(x * 10), Math.round(y * 10));
  return { k, pts, ms: Math.round((i / STEPS) * 1000), bangs, ...(out ? { out: true } : {}) };
}
