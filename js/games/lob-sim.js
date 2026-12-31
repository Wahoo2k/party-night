// Lob Squad's forts and throws, with no page and no clock in it. Two forts face each other across a dip in the snow.
// A fort is a grid of blocks; every player has a room in it. The same throws at the same forts always do the same
// damage, so the TV can work a whole turn out in one go and then play it again block by block.
// Lengths: the field is 100 wide, heights go up from 0. Inside a fort: c counts blocks from the back wall to the front
// (the front faces the other fort), r counts rows up from the snow. A block is 1 wide and CH high.
export const W = 100, G = 30, VMAX = 56, GROUND = 9, CH = 0.8, ROOM = 3, RH = 3;
export const STEPS = 60, MAX_T = 6;
export const THROWS = {
  splat: { name: 'Big Splat', icon: '💥', how: 'Wide. Ice blocks stand up to it.', r: 1.7, ice: 0.5, ball: 1.25 },
  bounce: { name: 'Bouncer', icon: '🟠', how: 'Hits twice: once, then further in.', r: 0.8, ice: 0.75, ball: 0.9 },
  ice: { name: 'Ice Ball', icon: '🧊', how: 'Breaks ice, and freezes who it hits.', r: 1.24, ice: 1, ball: 0.85 },
};
export const KINDS = Object.keys(THROWS);
// Two that nobody picks. Avalanche: two teammates land on the same spot in one turn, and the second one brings this down. One a team a turn.
// NEAR over the size of the team is how many blocks apart still counts: with six throwing, two land close by luck far too often.
// Giant: each team's one last snowball. It ploughs on through the fort and hits up to `hits` times.
export const SLIDE = { r: 3.5, ice: 1 }, NEAR = 2.2, GIANT = { r: 2.3, ice: 1, ball: 3.4, hits: 4 };
const throwOf = (k, n) => (k === 'giant' ? { ...GIANT, r: GIANT.r + 0.16 * (n - 2) } : THROWS[k]);   // bigger forts, bigger ball
export const PTS = { block: 10, person: 50, ice: 100, crown: 300 };   // a block, a person hit or dropped a floor, a person frozen, the hidden crown

// A small seeded random, the same on every device.
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The plan for a team of up to n: rooms in each tower from the back, and how big a block is drawn.
const COLS = { 1: [1], 2: [2], 3: [2, 1], 4: [2, 2], 5: [3, 2], 6: [3, 3] };
const PLANS = new Map();
export function plan(n) {
  n = Math.max(1, Math.min(6, n)); let p = PLANS.get(n); if (p) return p;
  const cols = COLS[n], u = [0, 3.8, 3.8, 3.35, 3.35, 2.85, 2.85][n], w = cols.length * (ROOM + 1) + 1, rooms = [], towers = [];
  cols.forEach((k, i) => { const c = i * (ROOM + 1); towers.push({ c, h: k * (RH + 1), wall: Math.max(k, cols[i + 1] || 0) * (RH + 1) }); for (let q = 0; q < k; q++) rooms.push({ c: c + 1, r: q * (RH + 1), t: i }); });
  p = { n, cols, u, w, rooms, towers, x0: Math.max(3, 20.5 - (w * u) / 2), per: n <= 3 ? 4 : 3 }; PLANS.set(n, p); return p;
}
const key = (c, r) => c * 64 + r;
// A new fort. Blocks: w snow, i ice (what players add), l the logs of a floor.
export function build(n, side) {
  const p = plan(n), f = { n, side, cells: new Map(), crew: [], box: p.rooms.map((_, i) => i) }, set = (c, r, t) => f.cells.set(key(c, r), { c, r, t });
  p.towers.forEach((T, i) => {
    for (let r = 0; r < Math.max(T.h, i ? p.towers[i - 1].h : 0); r++) set(T.c, r, 'w');
    for (let r = RH; r < T.h; r += RH + 1) for (let j = 1; j <= ROOM; j++) set(T.c + j, r, 'l');
    if (i === p.towers.length - 1) for (let r = 0; r < T.h; r++) set(T.c + ROOM + 1, r, 'w');
  });
  f.full = f.cells.size; return f;
}
export const has = (f, c, r) => f.cells.has(key(c, r));
export const worldX = (f, c) => { const p = plan(f.n), x = p.x0 + c * p.u; return f.side ? W - x : x; };
export const worldY = (f, y) => GROUND + y * plan(f.n).u;
const localC = (f, x) => ((f.side ? W - x : x) - plan(f.n).x0) / plan(f.n).u, localY = (f, y) => (y - GROUND) / plan(f.n).u;

// Where a player may add a block: two columns out in front, and up on the roofs, always touching something that stands.
export function slots(f) {
  const p = plan(f.n), out = [];
  for (let c = 0; c <= p.w + 1; c++) {
    const T = p.towers[Math.min(p.towers.length - 1, Math.floor(c / (ROOM + 1)))], prev = p.towers[p.towers.indexOf(T) - 1], roof = c >= p.w ? 0 : c % (ROOM + 1) === 0 ? Math.max(T.h, prev?.h || 0) : T.h;
    const top = c >= p.w ? p.towers.at(-1).h : c === p.w - 1 ? p.towers.at(-1).h : roof;
    for (let r = c >= p.w ? 0 : top; r < top + (c >= p.w ? 0 : 2); r++) if (!has(f, c, r) && (r === 0 || has(f, c, r - 1) || (c >= p.w && has(f, c - 1, r)))) out.push([c, r]);
  }
  return out;
}
export const add = (f, c, r, by) => { if (!slots(f).some(q => q[0] === c && q[1] === r)) return false; f.cells.set(key(c, r), { c, r, t: 'i', by }); return true; };
export function remove(f, c, r) { const k = key(c, r), q = f.cells.get(k); if (q?.t !== 'i') return false; f.cells.delete(k); if (loose(f).length) { f.cells.set(k, q); return false; } return true; }
// The square for a bot, or for somebody who ran out of time: mostly the front wall from the bottom up, now and then a roof.
export function pickSlot(f, rnd) { const p = plan(f.n), all = slots(f), front = all.filter(q => q[0] >= p.w), roof = all.filter(q => q[0] < p.w), l = front.length && (rnd() < 0.72 || !roof.length) ? front : roof.length ? roof : all; return l.length ? l.sort((a, b) => a[1] - b[1] || a[0] - b[0])[Math.floor(rnd() * Math.min(4, l.length))] : null; }

// Blocks nothing holds up any more: held means resting on the snow, or on a held block, or out to the side of one by at
// most two. So a floor hangs on by one end for two logs and no further, and with the bottom gone the top comes down.
function loose(f) {
  const ok = new Map(), Q = []; for (const q of f.cells.values()) if (q.r === 0) { ok.set(key(q.c, 0), 0); Q.push([q, 0]); }
  for (let i = 0; i < Q.length; i++) { const [q, s] = Q[i]; if (ok.get(key(q.c, q.r)) < s) continue; for (const [dc, dr] of [[0, 1], [1, 0], [-1, 0]]) { const k = key(q.c + dc, q.r + dr), z = f.cells.get(k), n = dr ? s : s + 1; if (z && n <= 2 && (ok.get(k) ?? 9) > n) { ok.set(k, n); Q.push([z, n]); } } }
  return [...f.cells.values()].filter(q => !ok.has(key(q.c, q.r)));
}
const floorAt = (f, m) => { for (let r = m.r; r > 0; r--) { if (has(f, Math.floor(m.c - 0.4), r - 1) || has(f, Math.floor(m.c + 0.4), r - 1)) return r; } return 0; };
// Everyone with nothing under them drops to the next floor that holds, and people who end up together stand side by side.
function settle(f) {
  const p = plan(f.n), fell = []; for (const m of f.crew) { const r = floorAt(f, m); if (r < m.r) { m.r = r; fell.push(m.pid); } }
  if (fell.length) stand(f, p); return fell;
}
function stand(f, p = plan(f.n)) {
  const by = {}; for (const m of f.crew) (by[m.t + '.' + m.r] ||= []).push(m);
  for (const l of Object.values(by)) { const n = l.length, gap = Math.min(1.15, 2.7 / n), mid = p.towers[l[0].t].c + 1 + ROOM / 2; l.sort((a, b) => a.c - b.c || (a.pid < b.pid ? -1 : 1)).forEach((m, i) => { m.c = +(mid + (i - (n - 1) / 2) * gap).toFixed(2); }); }
}
// A chest stands at the back of every room, and one of a fort's chests holds its crown. A chest opens when a snowball gets
// to it, or when the floor under it goes. box: the rooms whose chest is still shut.
export const chestAt = (f, i) => { const m = plan(f.n).rooms[i]; return { c: m.c + 0.5, r: m.r }; };
function chests(f, c, y, R) {
  const out = f.box.filter(i => { const q = chestAt(f, i); return Math.hypot(q.c - c, q.r * CH + 0.5 - y) < R * (f.n < 4 ? 0.7 : 0.6) || (q.r > 0 && !has(f, Math.floor(q.c), q.r - 1)); });
  if (out.length) f.box = f.box.filter(i => !out.includes(i)); return out;
}
// Put people in rooms (any spare rooms stay empty). A latecomer goes to the emptiest room on their side.
export function crew(f, pids) { const p = plan(f.n); pids.forEach(pid => { const used = p.rooms.map(m => f.crew.filter(z => z.t === m.t && z.r === m.r).length), i = used.indexOf(Math.min(...used)), m = p.rooms[i]; f.crew.push({ pid, t: m.t, r: m.r, c: m.c + ROOM / 2 }); stand(f, p); }); settle(f); }

// Between throws everybody runs to another room that still has a floor, so the same aim again comes down somewhere else.
export function swap(f, rnd) {
  const p = plan(f.n), seen = new Set(), all = []; for (const m of p.rooms) { const r = floorAt(f, { r: m.r, c: m.c + ROOM / 2 }); if (!seen.has(m.t + '.' + r)) { seen.add(m.t + '.' + r); all.push({ t: m.t, r, c: m.c + ROOM / 2 }); } }
  const n = all.map(() => 0); for (const m of [...f.crew].map(q => [rnd(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1])) {
    const i = all.map((z, j) => [n[j] + (z.t === m.t && z.r === m.r ? 0.9 : 0) + rnd() * 0.5, j]).sort((a, b) => a[0] - b[0])[0][1]; n[i]++; Object.assign(m, all[i]); }
  stand(f, p); settle(f);
}

// A snowball lands at (c, y), in blocks from the back and up from the snow. Takes out what is near, then what that held up.
// `slide`: the second half of an avalanche.
export function hit(f, k, c, y, slide = 0) {
  const T = slide ? SLIDE : throwOf(k, f.n), out = [], dist = q => Math.hypot(q.c + 0.5 - c, (q.r + 0.5) * CH - y);
  for (const q of [...f.cells.values()]) if (dist(q) < T.r * (q.t === 'i' ? T.ice : 1)) { f.cells.delete(key(q.c, q.r)); out.push({ ...q, b: 1 }); }
  if (out.length) for (const q of loose(f)) { f.cells.delete(key(q.c, q.r)); out.push(q); }
  const bonk = f.crew.filter(m => Math.hypot(m.c - c, m.r * CH + 1 - y) < T.r + 0.45).map(m => m.pid);
  return { gone: out, bonk, fell: out.length ? settle(f) : [], open: chests(f, c, y, T.r) };
}

export const handOf = (f, pid) => { const m = f.crew.find(z => z.pid === pid); return m ? [worldX(f, m.c), worldY(f, m.r * CH + 1.9)] : [f.side ? 80 : 20, 20]; };
// The giant snowball starts on top of the fort's back tower.
export const giantHand = f => { const p = plan(f.n); return [worldX(f, 2.5), Math.min(41, worldY(f, p.towers[0].h * CH) + GIANT.ball + 0.4)]; };
const copy = f => ({ ...f, box: [...f.box], cells: new Map([...f.cells].map(([k, q]) => [k, q])), crew: f.crew.map(m => ({ ...m })) });
export { copy };

// The dotted line on the phone: points along the first half of the time in the air, never the landing.
export function preview(hand, dx, dy) {
  const [x, y] = hand, vx = dx * VMAX, vy = dy * VMAX; let t = 0; while (t < MAX_T && y + vy * t - (G * t * t) / 2 > GROUND && Math.abs(x + vx * t - 50) < 50) t += 0.05;
  return Array.from({ length: 14 }, (_, i) => { const q = ((t / 2) * (i + 1)) / 14; return [x + vx * q, y + vy * q - (G * q * q) / 2]; });
}

// All the throws of a turn together, step by step, at the two forts (which it changes). shots: [{ pid, side, k, dx, dy, at }];
// `at` is a head start in seconds for the second of two; k 'giant' is a team's one big one (pid '').
// A fort's `crown` is the room it is hidden in; once that chest opens, the others don't matter and go. A throw passes over its own side and can only hit the other.
// Gives { shots: [{ pid, side, k, dx, at, pts (tenths, 30 a second), end, bangs: [i] }], bangs: [{ t, i, k, x, y, side?, c, h, n, bonk, fell, open?, crown? (the room it was in), pal? }], ms }.
// pal: the other half of an avalanche, so both get paid.
export function volley(forts, list) {
  const dt = 1 / STEPS, bangs = [], S = list.map(q => { const h = q.k === 'giant' ? giantHand(forts[q.side]) : handOf(forts[q.side], q.pid); return { q, x: h[0], y: h[1], vx: q.dx * VMAX, vy: q.dy * VMAX, pts: [], live: true, more: q.k === 'bounce' ? 1 : q.k === 'giant' ? GIANT.hits - 1 : 0, deaf: 0, n: 0 }; });
  for (let i = 0; i < (MAX_T + 1) * STEPS && S.some(b => b.live); i++) {
    const t = i * dt; for (let j = 0; j < S.length; j++) {
      const b = S[j], { q } = b; if (!b.live || t < q.at) continue;
      if (b.n++ % 2 === 0) b.pts.push(Math.round(b.x * 10), Math.round(b.y * 10));
      b.vy -= G * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.deaf > 0) b.deaf -= dt;
      if (b.x < -4 || b.x > W + 4) { b.live = false; b.pts.push(Math.round(b.x * 10), Math.round(b.y * 10)); b.end = t; continue; }
      const f = forts[1 - q.side], c = localC(f, b.x), y = localY(f, b.y), down = b.y <= GROUND, r = Math.floor(y / CH);
      const near = c > -1 && c < plan(f.n).w + 3, wall = near && y >= 0 && b.deaf <= 0 && has(f, Math.floor(c), r), who = near && b.deaf <= 0 && f.crew.some(m => Math.hypot(m.c - c, m.r * CH + 1 - y) < 0.75);
      // Close to where a teammate's landed this turn, even through the hole it made: that is an avalanche.
      const h0 = near && q.k !== 'giant' && b.deaf <= 0 && !bangs.some(z => z.side === f.side && z.pal !== undefined) ? bangs.find(z => z.side === f.side && !b.hit && !z.again && S[z.i].q.pid !== q.pid && S[z.i].q.side === q.side && (z.n || z.bonk.length) && Math.hypot(z.c - c, z.h - Math.max(0, y)) < NEAR / f.n) : null;
      if (!wall && !who && !down && !h0) continue;
      if (down) b.y = GROUND;
      const cc = +c.toFixed(2), hh = +Math.max(0, y).toFixed(2), h = near ? hit(f, q.k, cc, hh, h0 ? 1 : 0) : { gone: [], bonk: [], fell: [], open: [] };
      const crown = f.crown !== undefined && h.open.includes(f.crown); if (crown) f.box = [];
      bangs.push({ t: +t.toFixed(3), i: j, k: q.k, x: +b.x.toFixed(1), y: +b.y.toFixed(1), ...(near ? { side: f.side, c: cc, h: hh } : {}), n: h.gone.length, bonk: h.bonk, fell: h.fell, ...(h.open.length ? { open: h.open } : {}), ...(crown ? { crown: f.crown } : {}), ...(h0 ? { pal: h0.i } : {}) });
      if (b.hit) bangs.at(-1).again = 1; b.hit = 1;   // only first landings make an avalanche
      if (!b.more) { b.live = false; b.end = t; b.pts.push(Math.round(b.x * 10), Math.round(b.y * 10)); continue; }
      // The Bouncer goes on: off the snow it skips up, in a fort it carries on through the hole it made.
      b.more--; b.deaf = q.k === 'giant' ? 0.06 : 0.09; if (down && !wall) { b.vx *= 0.72; b.vy = Math.max(9, Math.abs(b.vy) * 0.42); b.y = GROUND + 0.2; } else if (q.k === 'giant') { b.vx = b.vx * 0.7 + Math.sign(b.vx) * 4; b.vy *= 0.55; } else { b.vx *= 0.62; b.vy *= 0.5; }
    }
  }
  for (const b of bangs) delete b.again;
  const end = Math.max(0.4, ...S.map(b => b.end || 0));
  return { shots: S.map(b => ({ pid: b.q.pid, side: b.q.side, k: b.q.k, dx: +b.q.dx.toFixed(3), at: b.q.at, end: +(b.end || MAX_T).toFixed(3), pts: b.pts })), bangs, ms: Math.round(end * 1000) };
}

// A fort as a short string for the phones and the TV: "side.n.full|blocks|people|shut chests", and back.
export const enc = f => `${f.side}.${f.n}.${f.full}|${[...f.cells.values()].map(q => q.t + String.fromCharCode(65 + q.c) + String.fromCharCode(65 + q.r)).join('')}|${f.crew.map(m => `${m.pid},${m.t},${m.r},${m.c}`).join(';')}|${f.box.join('')}`;
export function dec(str) {
  const [a, b, c, d] = str.split('|'), [side, n, full] = a.split('.').map(Number), f = { side, n, full, cells: new Map(), crew: c ? c.split(';').map(q => { const z = q.split(','); return { pid: z[0], t: +z[1], r: +z[2], c: +z[3] }; }) : [], box: [...(d || '')].map(Number) };
  for (let i = 0; i < b.length; i += 3) { const x = b.charCodeAt(i + 1) - 65, r = b.charCodeAt(i + 2) - 65; f.cells.set(key(x, r), { c: x, r, t: b[i] }); }
  return f;
}
