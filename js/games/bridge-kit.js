// Bridge Out's physics, gaps and price list, shared by the TV (the real crossing) and the phone (the stress preview).
// Plain adds, multiplies and square roots at a fixed step, so the same bridge always ends the same way: the TV's game
// state runs a crossing once without drawing to score it, and the picture then plays the identical run.
// Prices are per piece, whatever its length. Units: one square. The road is y = 0, up is positive, x runs from 0 (left bank) to W (right bank).
export const PIECES = ['wood', 'steel', 'cable'];
export const KINDS = {
  road: { name: 'Road', cost: 0, max: 1, ea: 6000, cap: 170, den: 0.18 },
  wood: { name: 'Wood', say: 'Cheap, but weak', cost: 50, max: 2.9, ea: 5500, cap: 100, den: 0.12 },
  steel: { name: 'Steel', say: 'Twice as strong', cost: 100, max: 2.9, ea: 11000, cap: 200, den: 0.22 },
  cable: { name: 'Cable', say: 'Only pulls: hang it from above', cost: 50, max: 5.1, ea: 7000, cap: 130, den: 0.03, pull: true },
};

export const TRUCKS = {
  icecream: { name: 'Ice cream van', icon: '🍦', mass: 5.5 },
  delivery: { name: 'Delivery truck', icon: '📦', mass: 7 },
  fire: { name: 'Fire engine', icon: '🚒', mass: 9 },
  mixer: { name: 'Cement mixer', icon: '🏗️', mass: 10.5 },
};
// The road is laid in planks two squares long, so only the joints between planks (x = 2, 4, …) need holding up: two in the
// first gap, four in the last (Tom, 21 Dec: it was one joint every square, too hard and too many pieces).
// ys: the heights a bolt can go at. fix: bolts in rock (or on a post) that never move, besides the two ends of the road.
// pier: rock standing in the gap [x, top]. post: a tower on a bank up to that height [x, top]. tools: the pieces on
// offer (cable is left out where there is nothing above to hang it from), first: the one picked to begin with.
// last: what the phone says when one joint is left.
export const STEP = 2;
const lv = o => ({ tools: PIECES, ...o, lo: Math.min(...o.ys), hi: Math.max(...o.ys) });
export const LEVELS = {
  creek: lv({ name: 'Goose Creek', tier: 0, W: 6, ys: [-2, 0, 2], fix: [[0, -2], [6, -2]], tools: ['wood', 'steel'], truck: 'icecream', budget: 400, scene: 'valley', tip: 'Prop the road up from the rock on each side.' }),
  mill: lv({ name: 'Old Mill Crossing', tier: 0, W: 8, ys: [-2, 0, 2], fix: [[4, -2]], pier: [[4, -2]], tools: ['wood', 'steel'], truck: 'icecream', budget: 500, scene: 'valley', tip: 'Prop the road up from the rock in the middle.' }),
  posts: lv({ name: 'Twin Posts', tier: 1, W: 8, ys: [-2, 0, 3], fix: [[0, 3], [8, 3]], post: [[0, 3], [8, 3]], first: 'cable', truck: 'delivery', budget: 500, scene: 'canyon', tip: 'Nothing below. Hang the road from the posts with cable.' }),
  rattle: lv({ name: 'Rattle Canyon', tier: 1, W: 8, ys: [-2, 0, 2], fix: [[0, -2], [8, -2]], last: 'Now the middle: build a triangle above or below the road.', truck: 'delivery', budget: 800, scene: 'canyon', tip: 'The rock only reaches so far. Build a frame to hold the middle.' }),
  lopsided: lv({ name: 'Lopsided Gulch', tier: 1, W: 8, ys: [-2, 0, 3], fix: [[0, -2], [8, 3]], post: [[8, 3]], truck: 'delivery', budget: 500, scene: 'canyon', tip: 'Prop up one side. Hang the other from the post.' }),
  longdrop: lv({ name: 'The Long Drop', tier: 2, W: 10, ys: [-2, 0, 3], fix: [[0, -2], [10, -2], [0, 3], [10, 3]], post: [[0, 3], [10, 3]], truck: 'fire', budget: 800, scene: 'gorge', tip: 'The longest gap. Prop it from below and hang it from above.' }),
  stacks: lv({ name: 'Sea Stacks', tier: 2, W: 10, ys: [-2, 0, 2], fix: [[2, -2], [8, -2]], pier: [[2, -2], [8, -2]], truck: 'mixer', budget: 900, scene: 'gorge', tip: 'Two rocks, and a very heavy truck.' }),
  needle: lv({ name: 'Needle Rock', tier: 2, W: 10, ys: [-2, 0, 3], fix: [[4, -2], [10, 3]], pier: [[4, -2]], post: [[10, 3]], truck: 'mixer', budget: 800, scene: 'gorge', tip: 'One rock, one post, and a very heavy truck.' }),
};
export const FLOOR = -4.4;            // the water
export const MAX_PIECES = 20;
export const BEND = 0.15;             // the steepest a plank can tilt before it snaps
export const LOOSE = 0.6;             // what a loose bolt leaves of the strength of every piece bolted there (the road itself is not touched)

export const len = (a, b, c, d) => Math.sqrt((a - c) * (a - c) + (b - d) * (b - d));
export const price = m => KINDS[m[4]].cost;
export const cost = ms => ms.reduce((t, m) => t + price(m), 0);
export const isFixed = (L, x, y) => (y === 0 && (x === 0 || x === L.W)) || L.fix.some(f => f[0] === x && f[1] === y);
// A place a bolt can go: on the grid, inside the gap, not inside a bank or a rock.
export function spot(L, x, y) {
  if (!Number.isInteger(x) || x % STEP || x < 0 || x > L.W || !L.ys.includes(y)) return false;
  if (x === 0 || x === L.W) return isFixed(L, x, y);
  return !(L.pier || []).some(p => p[0] === x && y < p[1]);
}
const same = (m, a, b, c, d) => (m[0] === a && m[1] === b && m[2] === c && m[3] === d) || (m[0] === c && m[1] === d && m[2] === a && m[3] === b);
// Every place a bolt can go.
export function spots(L) { const o = []; for (let x = 0; x <= L.W; x += STEP) for (const y of L.ys) if (spot(L, x, y)) o.push([x, y]); return o; }
// Can this piece go here? '' when it can, else why not.
export function refuse(L, ms, m) {
  const [a, b, c, d, k] = m, K = KINDS[k];
  if (!K || !L.tools.includes(k) || !spot(L, a, b) || !spot(L, c, d)) return 'You can\'t build there';
  if (a === c && b === d) return 'Too short';
  if (len(a, b, c, d) > K.max + 1e-9) return L.tools.includes('cable') && k !== 'cable' ? 'Too long. Cable reaches further' : 'Too long';
  if (isFixed(L, a, b) && isFixed(L, c, d)) return 'Both ends are already fixed';
  if (b === 0 && d === 0 && Math.abs(a - c) === STEP) return 'The road is already there';
  if (ms.some(x => same(x, a, b, c, d))) return 'There is one there already';
  if (ms.length >= MAX_PIECES) return 'That is all the pieces you get';
  if (cost(ms) + price(m) > L.budget) return 'Not enough money';
  return '';
}
// What a phone sent, kept only as far as it is a legal bridge.
export function clean(L, list) {
  const out = [];
  for (const m of Array.isArray(list) ? list.slice(0, MAX_PIECES) : []) if (Array.isArray(m) && m.length === 5 && !refuse(L, out, m)) out.push(m.map((v, i) => (i < 4 ? v | 0 : v)));
  return out;
}
export function joints(L, ms) {
  const o = new Map(), add = (x, y) => o.set(x + ',' + y, [x, y]);
  for (let i = 0; i <= L.W; i += STEP) add(i, 0);
  ms.forEach(m => { add(m[0], m[1]); add(m[2], m[3]); });
  return [...o.values()];
}
export const hasJoint = (L, ms, j) => Array.isArray(j) && joints(L, ms).some(q => q[0] === j[0] && q[1] === j[1]);

// ---------- the crossing ----------
export const FPS = 60, SUB = 20, SLOW = 6, DT = 1 / (FPS * SUB), G = 10;
export const HOLD = 150;              // frames before the truck sets off: the name, the bolt, the bridge settling
export const SPEED = 1.55, BASE = 1.05, START = -0.45;   // squares a second, between the wheels, front wheel at the start
const TAIL = 100, SLOWMAX = 200;

export function makeRun(L, ms, loose = null) {
  const all = []; for (let i = 0; i < L.W; i += STEP) all.push([i, 0, i + STEP, 0, 'road']); all.push(...ms);
  const N = joints(L, ms), id = new Map(N.map((n, i) => [n[0] + ',' + n[1], i])), n = N.length, m = all.length;
  const R = {
    L, n, m, all, N, planks: L.W / STEP, frame: 0, over: 0, ok: null, slow: 0, broke: [], hot: 0, dist: 0, splash: 0,
    x: new Float64Array(n), y: new Float64Array(n), vx: new Float64Array(n), vy: new Float64Array(n), w: new Float64Array(n), fx: new Float64Array(n), fy: new Float64Array(n),
    a: new Int32Array(m), b: new Int32Array(m), l0: new Float64Array(m), k: new Float64Array(m), cap: new Float64Array(m), pull: new Uint8Array(m), dead: new Uint8Array(m), s: new Float64Array(m), diedAt: new Int32Array(m),
    truck: { x: START, on: true, f: [START, 0], r: [START - BASE, 0], vf: [0, 0], vr: [0, 0], wet: 0 }, W2: (TRUCKS[L.truck].mass * G) / 2,
    deck: Array.from({ length: L.W / STEP + 1 }, (_, i) => id.get(i * STEP + ',0')),
  };
  const mass = new Float64Array(n).fill(0.25);
  N.forEach(([x, y], i) => { R.x[i] = x; R.y[i] = y; });
  all.forEach((q, i) => {
    const K = KINDS[q[4]], a = id.get(q[0] + ',' + q[1]), b = id.get(q[2] + ',' + q[3]), l = len(q[0], q[1], q[2], q[3]);
    const bad = loose && q[4] !== 'road' && ((q[0] === loose[0] && q[1] === loose[1]) || (q[2] === loose[0] && q[3] === loose[1]));
    R.a[i] = a; R.b[i] = b; R.l0[i] = l; R.k[i] = K.ea / l; R.cap[i] = K.cap * (bad ? LOOSE : 1); R.pull[i] = K.pull ? 1 : 0;
    mass[a] += (K.den * l) / 2; mass[b] += (K.den * l) / 2;
  });
  N.forEach(([x, y], i) => { R.w[i] = isFixed(L, x, y) ? 0 : 1 / mass[i]; });
  R.mass = mass;
  return R;
}
// Height of the road under x, or null when there is no road there any more.
function under(R, x) {
  if (x <= 0 || x >= R.L.W) return 0;
  const i = Math.floor(x / STEP), a = R.deck[i], b = R.deck[i + 1]; if (R.dead[i]) return null;
  const u = x / STEP - i, y = R.y[a] * (1 - u) + R.y[b] * u; return y < -1.3 ? null : y;
}
function push(R, x, f) { if (x <= 0 || x >= R.L.W) return; const i = Math.floor(x / STEP), u = x / STEP - i; R.fy[R.deck[i]] -= f * (1 - u); R.fy[R.deck[i + 1]] -= f * u; }
// One small step. park: where a truck stands still (the phone's preview); nothing breaks then.
function sub(R, g, park) {
  const { n, m, x, y, vx, vy, fx, fy, w, a, b, l0, k, cap, pull, dead, s } = R, T = R.truck;
  for (let i = 0; i < n; i++) { fx[i] = 0; fy[i] = -R.mass[i] * G * g; }
  if (park) { push(R, park - BASE / 2, R.W2 * g); push(R, park + BASE / 2, R.W2 * g); }
  else if (T.on) { push(R, T.f[0], R.W2); push(R, T.r[0], R.W2); }
  for (let i = 0; i < m; i++) {
    if (dead[i]) continue;
    const p = a[i], q = b[i], dx = x[q] - x[p], dy = y[q] - y[p], l = Math.sqrt(dx * dx + dy * dy) || 1e-6, ux = dx / l, uy = dy / l;
    let f = k[i] * (l - l0[i]); if (pull[i] && f < 0) f = 0;
    let load = (f < 0 ? -f : f) / cap[i];
    if (i < R.planks && (park || (T.on && T.f[0] > i * STEP + 0.15 && T.r[0] < (i + 1) * STEP))) { const bend = (dy < 0 ? -dy : dy) / l / BEND; if (bend > load) load = bend; }   // a plank left hanging snaps under the truck: every joint needs holding up
    s[i] += (load - s[i]) * 0.05;   // a hair of smoothing: a jolt is not a break
    if (!park && s[i] > 1) { dead[i] = 1; R.diedAt[i] = R.frame; R.broke.push(i); continue; }
    if (!(pull[i] && f === 0)) f += 6 * ((vx[q] - vx[p]) * ux + (vy[q] - vy[p]) * uy);
    fx[p] += f * ux; fy[p] += f * uy; fx[q] -= f * ux; fy[q] -= f * uy;
  }
  const drag = 1 - (park ? 6 : 1.2) * DT;
  for (let i = 0; i < n; i++) {
    if (!w[i]) continue;
    vx[i] = (vx[i] + fx[i] * w[i] * DT) * drag; vy[i] = (vy[i] + fy[i] * w[i] * DT) * drag; x[i] += vx[i] * DT; y[i] += vy[i] * DT;
    if (y[i] < FLOOR) { y[i] = FLOOR; vy[i] = 0; vx[i] *= 0.99; }
  }
}
function drive(R) {
  const T = R.truck;
  if (T.on) {
    T.x += SPEED * DT;
    const f = under(R, T.x), r = under(R, T.x - BASE);
    R.dist = Math.max(R.dist, Math.min(1, Math.max(0, T.x / R.L.W)));
    if (f === null || r === null || f - r > 1 || r - f > 1) { T.on = false; T.vf = [SPEED, f === null ? -0.6 : 0]; T.vr = [SPEED, r === null ? -0.6 : 0]; R.ok = false; R.over = R.frame + TAIL; return; }
    T.f[0] = T.x; T.f[1] = f; T.r[0] = T.x - BASE; T.r[1] = r;
    if (T.x - BASE >= R.L.W + 0.15 && R.ok === null) { R.ok = true; R.dist = 1; R.over = R.frame + 50; }
    return;
  }
  // Falling: two wheels on a stiff rod. A wheel over a bank stays on it.
  for (const [p, v] of [[T.f, T.vf], [T.r, T.vr]]) {
    v[1] -= G * DT; if (p[1] < FLOOR + 0.5) { if (!T.wet) T.wet = R.frame; v[0] *= 0.99; v[1] *= 0.985; }
    p[0] += v[0] * DT; p[1] += v[1] * DT;
    if ((p[0] <= 0 || p[0] >= R.L.W) && p[1] < 0 && p[1] > -0.35) { p[1] = 0; if (v[1] < 0) v[1] = 0; }
    if (p[0] < 0.25 && p[1] < -0.35) { p[0] = 0.25; v[0] = Math.max(0, v[0]); } if (p[0] > R.L.W - 0.25 && p[1] < -0.35) { p[0] = R.L.W - 0.25; v[0] = Math.min(0, v[0]); }
  }
  const dx = T.f[0] - T.r[0], dy = T.f[1] - T.r[1], l = Math.sqrt(dx * dx + dy * dy) || 1e-6, e = (l - BASE) / l / 2, r = ((T.vf[0] - T.vr[0]) * dx + (T.vf[1] - T.vr[1]) * dy) / (l * l) / 2;
  T.f[0] -= dx * e; T.f[1] -= dy * e; T.r[0] += dx * e; T.r[1] += dy * e; T.vf[0] -= dx * r; T.vf[1] -= dy * r; T.vr[0] += dx * r; T.vr[1] += dy * r;
}
// One picture's worth (1/60 s on the clock). Goes slow while a piece is about to give, and for the first of a fall.
export function stepRun(R) {
  if (R.over && R.frame >= R.over) return false;
  const T = R.truck, going = R.frame >= HOLD, first = R.broke.length ? R.diedAt[R.broke[0]] : -1;
  const tense = going && R.slow < SLOWMAX && R.ok !== true && ((T.on && T.x > 0.3 && R.hot > 0.86) || (!T.on && T.f[1] > -1.2) || (first >= HOLD && R.frame - first < 40));
  R.isSlow = tense; if (tense) R.slow++;
  const steps = tense ? SLOW : SUB, g = Math.min(1, R.frame / 40);
  for (let i = 0; i < steps; i++) { sub(R, g, 0); if (going) drive(R); }
  R.hot = 0; for (let i = 0; i < R.m; i++) if (!R.dead[i] && R.s[i] > R.hot) R.hot = R.s[i];
  R.frame++;
  return true;
}
export function crossing(L, ms, loose = null) {
  const R = makeRun(L, ms, loose); let peak = 0; while (stepRun(R) && R.frame < 1500) if (R.frame > HOLD && R.hot > peak) peak = R.hot;
  return { ok: R.ok === true, dist: Math.round(R.dist * 100), frames: R.frame, broke: R.broke.length, peak: Math.round(peak * 100) };
}
// The phone's preview: how hard each piece works with the truck parked over each joint in turn (1 = about to break). Not
// the real crossing: it doesn't know what happens as the truck drives, or about loose bolts. A piece under 60%
// also holds with a loose bolt.
export function preview(L, ms) {
  const R = makeRun(L, ms), top = new Array(R.m).fill(0);
  for (let j = STEP; j < L.W; j += STEP) {
    for (let i = 0; i < 700; i++) sub(R, j === STEP ? Math.min(1, i / 300) : 1, j);
    R.s.forEach((v, i) => { if (v > top[i]) top[i] = v; });
  }
  return { s: top };
}
