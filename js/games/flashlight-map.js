// Flashlight Tag's mansion and the light itself, with no page and no clock in it. The TV, the phones, the bots and the art
// (tools/clips/mansion.py reads FLOORS from this file, so keep it valid JSON) all use the same three floors.
// A floor is W by H squares. Everything in `things` stops light and feet: x, y is its top left square, w, h its size.
// A mirror bounces light off its long sides.
export const W = 32, H = 20;
export const FLOORS = [
  {"id": "hall", "name": "Downstairs", "gem": [16, 13], "things": [
    {"k": "wall", "x": 10, "y": 0, "w": 1, "h": 6}, {"k": "wall", "x": 10, "y": 14, "w": 1, "h": 6},
    {"k": "wall", "x": 21, "y": 0, "w": 1, "h": 5}, {"k": "wall", "x": 21, "y": 11, "w": 1, "h": 5},
    {"k": "stairs", "x": 14, "y": 0, "w": 4, "h": 4}, {"k": "table", "x": 14, "y": 8, "w": 4, "h": 2},
    {"k": "armor", "x": 12, "y": 5, "w": 1, "h": 1}, {"k": "armor", "x": 19, "y": 5, "w": 1, "h": 1},
    {"k": "clock", "x": 13, "y": 16, "w": 1, "h": 1}, {"k": "plant", "x": 18, "y": 16, "w": 1, "h": 1},
    {"k": "sofa", "x": 3, "y": 4, "w": 5, "h": 2}, {"k": "chair", "x": 7, "y": 9, "w": 2, "h": 2}, {"k": "plant", "x": 1, "y": 9, "w": 1, "h": 1},
    {"k": "piano", "x": 3, "y": 13, "w": 4, "h": 3},
    {"k": "dining", "x": 24, "y": 4, "w": 6, "h": 3}, {"k": "cabinet", "x": 25, "y": 11, "w": 4, "h": 1}, {"k": "chair", "x": 24, "y": 15, "w": 2, "h": 2}, {"k": "crate", "x": 29, "y": 15, "w": 1, "h": 2}
  ]},
  {"id": "library", "name": "The Library", "gem": [16, 13], "things": [
    {"k": "books", "x": 3, "y": 4, "w": 6, "h": 1}, {"k": "books", "x": 1, "y": 9, "w": 6, "h": 1}, {"k": "books", "x": 4, "y": 14, "w": 6, "h": 1},
    {"k": "books", "x": 23, "y": 4, "w": 6, "h": 1}, {"k": "books", "x": 25, "y": 9, "w": 6, "h": 1}, {"k": "books", "x": 22, "y": 14, "w": 6, "h": 1},
    {"k": "mirror", "x": 11, "y": 7, "w": 1, "h": 4}, {"k": "mirror", "x": 20, "y": 7, "w": 1, "h": 4},
    {"k": "mirror", "x": 14, "y": 17, "w": 4, "h": 1}, {"k": "mirror", "x": 14, "y": 2, "w": 4, "h": 1},
    {"k": "desk", "x": 14, "y": 8, "w": 4, "h": 2}, {"k": "globe", "x": 11, "y": 4, "w": 1, "h": 1}, {"k": "plant", "x": 20, "y": 4, "w": 1, "h": 1},
    {"k": "chair", "x": 1, "y": 16, "w": 2, "h": 2}, {"k": "chair", "x": 29, "y": 16, "w": 2, "h": 2}
  ]},
  {"id": "attic", "name": "The Attic", "gem": [16, 14], "things": [
    {"k": "chimney", "x": 14, "y": 7, "w": 4, "h": 3},
    {"k": "trunk", "x": 5, "y": 3, "w": 3, "h": 2}, {"k": "crate", "x": 3, "y": 8, "w": 2, "h": 2}, {"k": "crate", "x": 5, "y": 8, "w": 1, "h": 1}, {"k": "sheet", "x": 8, "y": 11, "w": 3, "h": 2}, {"k": "crate", "x": 4, "y": 15, "w": 2, "h": 2},
    {"k": "mirror", "x": 10, "y": 4, "w": 1, "h": 4}, {"k": "mirror", "x": 9, "y": 16, "w": 4, "h": 1},
    {"k": "sheet", "x": 24, "y": 3, "w": 3, "h": 2}, {"k": "trunk", "x": 27, "y": 9, "w": 3, "h": 2}, {"k": "horse", "x": 22, "y": 9, "w": 2, "h": 1}, {"k": "crate", "x": 25, "y": 14, "w": 2, "h": 2}, {"k": "crate", "x": 27, "y": 15, "w": 1, "h": 1},
    {"k": "mirror", "x": 21, "y": 13, "w": 1, "h": 4}, {"k": "mirror", "x": 18, "y": 3, "w": 4, "h": 1},
    {"k": "plant", "x": 30, "y": 5, "w": 1, "h": 1}, {"k": "armor", "x": 15, "y": 17, "w": 1, "h": 1}
  ]}
];

export const reachFor = (n, ruby) => (n <= 5 ? 7 : 6) - (ruby ? 1 : 0);   // how far you can sneak in one turn, in squares; the ruby is heavy
export const BODY = 0.55;                // how wide a person is to a light
export const GRAB = 1.6;                 // how close you have to end up to a ruby on the floor
export const PTS = { catch: 100, trick: 200, hid: 50, ruby: 100 };    // trick: a catch by way of a mirror
export const RANGE = 12;                 // how far a light carries, bounces and all
export const spread = n => (n <= 3 ? 21 : n <= 4 ? 18 : n <= 6 ? 15 : n <= 9 ? 12 : 10) * Math.PI / 180;    // half the width of a light: smaller rooms get wider ones, or nobody is ever caught
const FAR = 60;

const SOLID = FLOORS.map(f => { const g = new Uint8Array(W * H); for (const t of f.things) for (let y = t.y; y < t.y + t.h; y++) for (let x = t.x; x < t.x + t.w; x++) g[y * W + x] = 1; return g; });
export const free = (fl, x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < W && y < H && !SOLID[fl][y * W + x];

// Every square you can sneak to, with the walk there: a Map from "x,y" to { d, from }. No squeezing between two corners.
export function reachable(fl, [x0, y0], far = 6) {
  const key = (x, y) => x + ',' + y, D = new Map([[key(x0, y0), { x: x0, y: y0, d: 0, from: null }]]), open = [D.get(key(x0, y0))];
  while (open.length) {
    let k = 0; for (let i = 1; i < open.length; i++) if (open[i].d < open[k].d) k = i; const q = open.splice(k, 1)[0]; if (q.done) continue; q.done = 1;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue; const x = q.x + dx, y = q.y + dy, d = q.d + (dx && dy ? 1.42 : 1); if (d > far + 0.01 || !free(fl, x, y) || (dx && dy && (!free(fl, q.x + dx, q.y) || !free(fl, q.x, q.y + dy)))) continue;
      const w = D.get(key(x, y)); if (w && w.d <= d) continue; const m = { x, y, d, from: q }; D.set(key(x, y), m); open.push(m);
    }
  }
  return D;
}
export const walk = (D, [x, y]) => { const out = []; for (let q = D.get(x + ',' + y); q; q = q.from) out.unshift([q.x, q.y]); return out; };

// One thin ray from a point: where it runs into something, and what. Bounces off up to two mirrors.
//   -> [[x, y], [x, y], ...] in squares (a person on square 3 stands at 3.5)
export function ray(fl, x, y, a, bounces = 2, left = RANGE) {
  let dx = Math.cos(a), dy = Math.sin(a); const pts = [[x, y]];
  for (let b = 0; ; b++) {
    let best = FAR, side = 0, what = null;
    { const tx = dx > 0 ? (W - x) / dx : dx < 0 ? -x / dx : FAR, ty = dy > 0 ? (H - y) / dy : dy < 0 ? -y / dy : FAR; best = Math.min(tx, ty); side = tx < ty ? 1 : 2; }
    for (const t of FLOORS[fl].things) {
      const ax = dx ? (t.x - x) / dx : -Infinity, bx = dx ? (t.x + t.w - x) / dx : Infinity, ay = dy ? (t.y - y) / dy : -Infinity, by = dy ? (t.y + t.h - y) / dy : Infinity;
      if ((!dx && (x < t.x || x > t.x + t.w)) || (!dy && (y < t.y || y > t.y + t.h))) continue;
      const nx = Math.min(ax, bx), ny = Math.min(ay, by), n = Math.max(nx, ny), f = Math.min(Math.max(ax, bx), Math.max(ay, by));
      if (n > 1e-6 && n < f && n < best) { best = n; what = t; side = nx > ny ? 1 : 2; }
    }
    if (best >= left) { pts.push([x + dx * left, y + dy * left]); return pts; }
    left -= best; x += dx * best; y += dy * best; pts.push([x, y]);
    if (b >= bounces || what?.k !== 'mirror' || (side === 1) !== (what.h > what.w)) return pts;   // only the long sides of a mirror are glass
    if (side === 1) { dx = -dx; x += dx * 1e-4; } else { dy = -dy; y += dy * 1e-4; }
  }
}
// A whole light: a fan of rays about a degree apart.
export function fan(fl, [px, py], a, half) {
  const n = Math.ceil((half * 2 * 180) / Math.PI), out = [];
  for (let i = 0; i <= n; i++) out.push(ray(fl, px + 0.5, py + 0.5, a - half + (2 * half * i) / n)); return out;
}
const near = (x, y, [ax, ay], [bx, by]) => { const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy, t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L)) : 0; return Math.hypot(ax + vx * t - x, ay + vy * t - y); };
// Is somebody on this square in the light? 0 no, 1 straight, 2 by way of a mirror.
export function sees(F, [x, y]) {
  let by = 0; for (const r of F) for (let i = 1; i < r.length; i++) if (near(x + 0.5, y + 0.5, r[i - 1], r[i]) < BODY) { if (i === 1) return 1; by = 2; }
  return by;
}

// Where everybody starts a floor: in a ring round the ruby, away from each other. Small rooms start closer in.
export function startAt(fl, pids, rnd = Math.random) {
  const f = FLOORS[fl], out = {}, used = [[f.gem[0], f.gem[1]]], all = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - f.gem[0], y - f.gem[1]); if (free(fl, x, y) && d > 7.2 && d < 9 + pids.length * 0.6) all.push([x, y]); }
  for (const p of pids) { let best = null, top = -1; for (let i = 0; i < 40; i++) { const q = all[Math.floor(rnd() * all.length)], d = Math.min(...used.map(u => Math.hypot(u[0] - q[0], u[1] - q[1]))); if (d > top) { top = d; best = q; } } used.push(best); out[p] = best; }
  return out;
}
// Two people can't end up on one square: later ones shuffle to the nearest free one.
export function settle(fl, want) {
  const took = new Set(), out = {};
  for (const [p, [x, y]] of want) { let best = [x, y], low = Infinity; if (took.has(x + ',' + y)) { for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) { const d = Math.hypot(dx, dy); if (d < low && free(fl, x + dx, y + dy) && !took.has((x + dx) + ',' + (y + dy))) { low = d; best = [x + dx, y + dy]; } } } took.add(best.join()); out[p] = best; }
  return out;
}

// Everybody moves, then every light comes on. people: [{ pid, at, to, a }]; gem: { by: pid } or { at: [x, y] }.
//   -> { at, fans, catches: [{ by, pid, m }], gem, took, got }  took: who picked the ruby up off the floor; got: [from, to] when it changed hands
export function lights(fl, people, gem, half) {
  const at = settle(fl, people.map(p => [p.pid, p.to])), fans = {}, catches = []; let took = '', got = null, g = gem;
  const D = (p, q) => Math.hypot(at[p][0] - q[0], at[p][1] - q[1]);
  if (g.by && !at[g.by]) g = { at: FLOORS[fl].gem };
  if (!g.by) { const n = people.map(p => [D(p.pid, g.at), p.pid]).filter(q => q[0] < GRAB).sort((a, b) => a[0] - b[0])[0]; if (n) { took = n[1]; g = { by: took }; } }
  for (const p of people) { fans[p.pid] = fan(fl, at[p.pid], p.a, half); for (const q of people) if (q.pid !== p.pid) { const m = sees(fans[p.pid], at[q.pid]); if (m) catches.push({ by: p.pid, pid: q.pid, m }); } }
  // Whoever lights up the thief takes the ruby: the nearest one still in the dark, or else the nearest.
  if (g.by) { const lit = new Set(catches.map(c => c.pid)), who = catches.filter(c => c.pid === g.by).map(c => c.by).sort((a, b) => lit.has(a) - lit.has(b) || D(a, at[g.by]) - D(b, at[g.by])); if (who.length) { got = [g.by, who[0]]; g = { by: who[0] }; } }
  return { at, fans, catches, gem: g, took, got };
}

// ---- bots ----
// v: { me, fl, half, floor: [{ pid, x, y }], gem }. Imagine a few places everybody else might sneak to, then try some spots and
// directions and keep the one that lights up the most of them while the fewest can see back.
export function think(v, rnd = Math.random, o = {}) {
  const me = v.floor.find(p => p.pid === v.me); if (!me) return null;
  const spots = [...reachable(v.fl, [me.x, me.y], reachFor(v.floor.length, v.gem.by === v.me)).values()], G = v.gem.by ? v.floor.find(p => p.pid === v.gem.by) : null, gx = G ? [G.x, G.y] : v.gem.at || [16, 13];
  const pick = l => l[Math.floor(rnd() * l.length)], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const them = v.floor.filter(p => p.pid !== v.me).map(p => { const r = [...reachable(v.fl, [p.x, p.y], reachFor(v.floor.length, p.pid === v.gem.by)).values()], l = []; for (let i = 0; i < 6; i++) { const a = pick(r), b = pick(r); l.push(p.still && rnd() < 0.5 ? [p.x, p.y] : p.pid !== v.gem.by && far([b.x, b.y], gx) < far([a.x, a.y], gx) && rnd() < 0.5 ? [b.x, b.y] : [a.x, a.y]); } return { pid: p.pid, l }; });
  const clear = (a, b) => { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), r = ray(v.fl, a[0] + 0.5, a[1] + 0.5, an, 0); return far(a, b) < RANGE && far(r[1], [a[0] + 0.5, a[1] + 0.5]) > far(a, b) - 0.4; };
  let best = null, top = -Infinity;
  for (let i = 0; i < (o.tries || 12); i++) {
    const q = i ? pick(spots) : me, at = [q.x, q.y], seen = them.flatMap(t => t.l.filter(b => clear(at, b)).map(b => [t.pid, b])); if (o.stay && i) break;
    const risk = seen.length / 6, take = v.gem.by ? (v.gem.by === v.me ? 0 : -far(at, gx) * 3) : far(at, v.gem.at) < GRAB ? 90 : -far(at, v.gem.at) * 5;
    for (let k = 0; k < 4; k++) {
      const aim = seen.length ? pick(seen)[1] : pick(pick(them).l), a = Math.atan2(aim[1] - at[1], aim[0] - at[0]);
      const hits = seen.reduce((s, [pid, b]) => { let d = Math.abs(Math.atan2(b[1] - at[1], b[0] - at[0]) - a) % (2 * Math.PI); d = Math.min(d, 2 * Math.PI - d); return s + (d < v.half ? (pid === v.gem.by ? 1.7 : 1) / 6 : 0); }, 0);
      const pts = hits * 100 - Math.min(1, risk * 0.16) * (v.gem.by === v.me ? 220 : 60) + take + rnd() * 25; if (pts > top) { top = pts; best = { to: at, a }; }
    }
  }
  if (rnd() < 0.5 && FLOORS[v.fl].things.some(t => t.k === 'mirror')) for (let i = 0; i < 24; i++) {   // is there a trick shot?
    const q = pick(spots), a = rnd() * 2 * Math.PI, r = [-0.6, 0, 0.6].map(k => ray(v.fl, q.x + 0.5, q.y + 0.5, a + k * v.half)); if (r.every(l => l.length < 3)) continue;
    const pts = them.reduce((s, t) => s + t.l.reduce((k, b) => k + [0, 100, 200][sees(r, b)] / 6, 0), 0) - (v.gem.by ? 0 : far([q.x, q.y], v.gem.at) * 5); if (pts > top) { top = pts; best = { to: [q.x, q.y], a }; }
  }
  best.a += (rnd() + rnd() - 1) * 0.12; return best;
}
