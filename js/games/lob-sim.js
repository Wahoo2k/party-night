// Lob Squad's forts and throws, with no page and no clock in it. One battle: two forts face each other across the snow.
// A fort is a grid of blocks with four rooms and a weapon in each. The same throws at the same forts always do the same
// damage, so the TV can work a whole turn out in one go and then play it again block by block.
// Lengths: the field is 100 wide, heights go up from 0. Inside a fort: c counts blocks from the back wall to the front
// (the front faces the other fort), r counts rows up from the snow. A block is 1 wide and CH high.
export const W = 100, G = 30, VMAX = 56, GROUND = 9, CH = 0.8, ROOM = 3, RH = 3, ROOMS = 4, ROOF = 4;   // ROOF: the spot on top, after rooms 0 to 3
export const STEPS = 60, MAX_T = 7;
// r: the blast, in blocks. ice: how much of it an ice block feels. g: how much it falls. hits: how often it can land.
export const WEAPONS = {
  splat: { name: 'Big Splat', how: 'Wide. Ice blocks stand up to it.', r: 2.1, ice: 0.5, ball: 1.5 },
  bounce: { name: 'Bouncer', how: 'Hits once, then again further in.', r: 0.95, ice: 0.8, ball: 1.2, hits: 2 },
  drill: { name: 'Icicle', how: 'Flies flat and drills straight through.', r: 0.56, ice: 1, ball: 1.2, hits: 4, g: 0.3 },
  triple: { name: 'Triple', how: 'Three at once, spread out.', r: 0.8, ice: 0.7, ball: 0.95 },
  pop: { name: 'Popper', how: 'Bursts at the top and rains down.', r: 0.75, ice: 0.8, ball: 1.3 },
  roll: { name: 'Roller', how: 'Lands short, rolls in and takes out the bottom.', r: 2.35, ice: 1, ball: 1.7 },
  hook: { name: 'Boomerang', how: 'Flies past and comes back into the back wall.', r: 2.25, ice: 0.9, ball: 1.3, back: 15 },
  ice: { name: 'Ice Ball', how: 'Any hit freezes them: no dotted line next time.', r: 1.6, ice: 1, ball: 1.1 },
  giant: { name: 'Giant', how: 'One huge snowball. Make it count.', r: 2.3, ice: 1, ball: 3.2, hits: 4 },
};
export const KINDS = ['bounce', 'drill', 'triple', 'pop', 'roll', 'hook', 'ice'];   // what a room can hold; Big Splat is thrown by hand
// The battlefields. ridge: how high the hill in the middle is. roof: the cave's ceiling. g: how hard things fall.
export const BOARDS = {
  day: { name: 'Sunny Pass', icon: '⛄', how: 'Flat and fair. Hit it low.', g: 1 },
  dusk: { name: 'The Ridge', icon: '⛰️', how: 'A hill in the middle. Go over it.', g: 1, ridge: 19 },
  cave: { name: 'Ice Cave', icon: '🧊', how: 'A low roof. High throws hit it.', g: 1, roof: 38 },
  moon: { name: 'Snow Moon', icon: '🌙', how: 'Everything floats. Use less power.', g: 0.45 },
};
export const PTS = { block: 10, person: 50, weapon: 50, down: 200, win: 300 };
export const groundAt = (B, x) => GROUND + (B?.ridge && Math.abs(x - 50) < 12 ? B.ridge * Math.cos(((x - 50) / 24) * Math.PI) ** 2 : 0);

// A small seeded random, the same on every device.
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// The plan, the same for everybody: two towers of two rooms. Rooms: 0 back bottom, 1 back top, 2 front bottom, 3 front top.
const H = 2 * (RH + 1);
export const P = { u: 3.35, w: 2 * (ROOM + 1) + 1, h: H, x0: 5.4, towers: [0, 1].map(i => ({ c: i * (ROOM + 1), h: H })), rooms: [0, 1].flatMap(i => [0, 1].map(q => ({ c: i * (ROOM + 1) + 1, r: q * (RH + 1), t: i }))) };
const key = (c, r) => c * 64 + r;
// A new fort. Blocks: w snow, i ice (what players add), l the logs of a floor.
export function build(side) {
  const f = { side, cells: new Map(), crew: [], box: [0, 1, 2, 3] }, set = (c, r, t) => f.cells.set(key(c, r), { c, r, t });
  for (const T of P.towers) { for (let r = 0; r < H; r++) set(T.c, r, 'w'); for (let r = RH; r < H; r += RH + 1) for (let j = 1; j <= ROOM; j++) set(T.c + j, r, 'l'); }
  for (let r = 0; r < H; r++) set(P.w - 1, r, 'w');
  f.full = f.cells.size; return f;
}
export const has = (f, c, r) => f.cells.has(key(c, r));
export const worldX = (f, c) => { const x = P.x0 + c * P.u; return f.side ? W - x : x; };
export const worldY = (f, y) => GROUND + y * P.u;
const localC = (f, x) => ((f.side ? W - x : x) - P.x0) / P.u, localY = y => (y - GROUND) / P.u;

// Where a player may add a block: two columns out in front, and up on the roof, always touching something that stands.
export function slots(f) {
  const out = []; for (let c = 0; c <= P.w + 1; c++) for (let r = c >= P.w ? 0 : H; r < H + (c >= P.w ? 0 : 2); r++) if (!has(f, c, r) && (r === 0 || has(f, c, r - 1) || (c >= P.w && has(f, c - 1, r)))) out.push([c, r]);
  return out;
}
export const add = (f, c, r, by) => { if (!slots(f).some(q => q[0] === c && q[1] === r)) return false; f.cells.set(key(c, r), { c, r, t: 'i', by }); return true; };
export function remove(f, c, r) { const k = key(c, r), q = f.cells.get(k); if (q?.t !== 'i') return false; f.cells.delete(k); if (loose(f).length) { f.cells.set(k, q); return false; } return true; }
// The square for a bot, or for somebody who ran out of time: mostly the front wall from the bottom up, now and then the roof.
export function pickSlot(f, rnd) { const all = slots(f), front = all.filter(q => q[0] >= P.w), roof = all.filter(q => q[0] < P.w), l = front.length && (rnd() < 0.72 || !roof.length) ? front : roof.length ? roof : all; return l.length ? l.sort((a, b) => a[1] - b[1] || a[0] - b[0])[Math.floor(rnd() * Math.min(4, l.length))] : null; }

// Blocks nothing holds up any more: held means resting on the snow, or on a held block, or out to the side of one by at
// most two. So a floor hangs on by one end for two logs and no further, and with the bottom gone the top comes down.
function loose(f) {
  const ok = new Map(), Q = []; for (const q of f.cells.values()) if (q.r === 0) { ok.set(key(q.c, 0), 0); Q.push([q, 0]); }
  for (let i = 0; i < Q.length; i++) { const [q, s] = Q[i]; if (ok.get(key(q.c, q.r)) < s) continue; for (const [dc, dr] of [[0, 1], [1, 0], [-1, 0]]) { const k = key(q.c + dc, q.r + dr), z = f.cells.get(k), n = dr ? s : s + 1; if (z && n <= 2 && (ok.get(k) ?? 9) > n) { ok.set(k, n); Q.push([z, n]); } } }
  return [...f.cells.values()].filter(q => !ok.has(key(q.c, q.r)));
}
const floorAt = (f, m) => { for (let r = m.r; r > 0; r--) { if (has(f, Math.floor(m.c - 0.4), r - 1) || has(f, Math.floor(m.c + 0.4), r - 1)) return r; } return 0; };
// Everyone with nothing under them drops to the next floor that holds, and two people who end up together stand side by side.
function settle(f) { const fell = []; for (const m of f.crew) { const r = floorAt(f, m); if (r < m.r) { m.r = r; fell.push(m.pid); } } if (fell.length) stand(f); return fell; }
function stand(f) {
  const by = {}; for (const m of f.crew) (by[m.t + '.' + m.r] ||= []).push(m);
  for (const l of Object.values(by)) { const n = l.length, mid = P.towers[l[0].t].c + 1 + ROOM / 2; l.sort((a, b) => a.c - b.c || (a.pid < b.pid ? -1 : 1)).forEach((m, i) => { m.c = +(mid + (i - (n - 1) / 2) * 1.15).toFixed(2); }); }
}
// Send a player to a room, or up on the roof. With no floor left there they stand as high as they can.
export function go(f, pid, at) { const q = at === ROOF ? { t: 0, r: H } : P.rooms[at] || { t: 0, r: H }; let m = f.crew.find(z => z.pid === pid); if (!m) f.crew.push(m = { pid }); Object.assign(m, { t: q.t, r: q.r, c: P.towers[q.t].c + 1 + ROOM / 2 }); m.r = floorAt(f, m); stand(f); }

// The weapon in a room is buried when a snowball gets to it, or when the floor under it goes. box: rooms that still have theirs.
export const armAt = i => ({ c: P.rooms[i].c + 0.7, r: P.rooms[i].r });
function arms(f, c, y, R) {
  const out = f.box.filter(i => { const q = armAt(i); return Math.hypot(q.c - c, q.r * CH + 0.6 - y) < R * 0.8 || (q.r > 0 && !has(f, Math.floor(q.c), q.r - 1)); });
  if (out.length) f.box = f.box.filter(i => !out.includes(i)); return out;
}
// A snowball lands at (c, y), in blocks from the back and up from the snow. Takes out what is near, then what that held up.
// s: how big this one is (a ring can make it bigger or smaller).
export function hit(f, k, c, y, s = 1) {
  const T = WEAPONS[k], R = T.r * s, out = [], dist = q => Math.hypot(q.c + 0.5 - c, (q.r + 0.5) * CH - y);
  for (const q of [...f.cells.values()]) if (dist(q) < R * (q.t === 'i' ? T.ice : 1)) { f.cells.delete(key(q.c, q.r)); out.push({ ...q, b: 1 }); }
  if (out.length) for (const q of loose(f)) { f.cells.delete(key(q.c, q.r)); out.push(q); }
  const bonk = f.crew.filter(m => Math.hypot(m.c - c, m.r * CH + 1 - y) < R + 0.35).map(m => m.pid);
  return { gone: out, bonk, fell: out.length ? settle(f) : [], open: arms(f, c, y, R) };
}
// Where a throw leaves from: the room its weapon is in, or the roof.
export function handAt(f, at) { const q = at === ROOF || !P.rooms[at] ? { t: 0, r: H } : P.rooms[at], m = { c: P.towers[q.t].c + 1 + ROOM / 2, r: q.r }; m.r = floorAt(f, m); return [worldX(f, m.c), worldY(f, m.r * CH + 1.9)]; }
export const copy = f => ({ ...f, box: [...f.box], cells: new Map([...f.cells].map(([k, q]) => [k, q])), crew: f.crew.map(m => ({ ...m })) });
export const ruined = f => !f.box.length || f.cells.size < f.full * DOWN;
export const DOWN = 0.36;   // a fort is down with no weapon left, or with less than this much of it standing

// The dotted line on the phone: points along the first half of the time in the air, never the landing.
export function preview(hand, dx, dy, k, B) {
  const [x, y] = hand, w = WEAPONS[k], g = G * B.g * (w.g || 1), ax = w.back ? -Math.sign(dx) * w.back * B.g : 0, vx = dx * VMAX, vy = dy * VMAX, X = t => x + vx * t + (ax * t * t) / 2, Y = t => y + vy * t - (g * t * t) / 2; let t = 0;
  while (t < MAX_T && Y(t) > groundAt(B, X(t)) && !(B.roof && Y(t) > B.roof) && X(t) > -2 && X(t) < W + 2) t += 0.04;
  return Array.from({ length: 14 }, (_, i) => { const q = ((t / 2) * (i + 1)) / 14; return [X(q), Y(q)]; });
}

// All the throws of one battle's turn together, step by step, at the two forts (which it changes).
// list: [{ pid, side, k, from (a room or ROOF), dx, dy, at }]; `at` is a head start in seconds for the second of two.
// B: the battlefield, with this turn's ring in it: { x, y, r, kind: 'x3' | 'big' }. Flying through it triples a snowball or makes it big.
// Gives { shots: [{ pid, side, k, at, end, s, pts (tenths, 30 a second), kid? }], bangs: [{ t, i, k, x, y, side?, c, h, s, n, bonk, fell, open? }], rings: [{ t, i }], ms }.
export function volley(forts, list, B) {
  const dt = 1 / STEPS, bangs = [], rings = [], S = [], ring = B.ring;
  const ball = (q, x, y, vx, vy, at, s, more) => { const w = WEAPONS[q.k]; S.push({ q, x, y, vx, vy, at, s, pts: [], live: true, more: (w.hits || 1) - 1, deaf: 0, n: 0, ...more }); };
  for (const q of list) { const [x, y] = handAt(forts[q.side], q.from), a = Math.atan2(q.dy, q.dx), m = Math.hypot(q.dx, q.dy) * VMAX; for (const o of q.k === 'triple' ? [0, 0.07, -0.07] : [0]) ball(q, x, y, Math.cos(a + o) * m, Math.sin(a + o) * m, q.at || 0, 1, o ? { kid: 1 } : {}); }
  for (let i = 0; i < (MAX_T + 1) * STEPS && S.some(b => b.live); i++) {
    const t = i * dt; for (let j = 0; j < S.length && j < 60; j++) {
      const b = S[j], { q } = b, w = WEAPONS[q.k]; if (!b.live || t < b.at) continue;
      if (b.n++ % 2 === 0) b.pts.push(Math.round(b.x * 10), Math.round(b.y * 10));
      const end = () => { b.live = false; b.end = t; b.pts.push(Math.round(b.x * 10), Math.round(b.y * 10)); };
      if (b.roll) { const g0 = groundAt(B, b.x), g1 = groundAt(B, b.x + b.vx * dt); if (g1 > g0 + 0.15) { end(); continue; } b.x += b.vx * dt; b.y = groundAt(B, b.x) + 1.2; }
      else { b.vy -= G * B.g * (w.g || 1) * dt; if (w.back) b.vx -= (q.side ? -1 : 1) * w.back * B.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
      if (b.deaf > 0) b.deaf -= dt;
      if (b.x < -4 || b.x > W + 4 || t - b.at > MAX_T) { end(); continue; }
      if (ring && !b.rung && Math.hypot(b.x - ring.x, b.y - ring.y) < ring.r) { b.rung = 1; rings.push({ t: +t.toFixed(3), i: j }); if (ring.kind === 'big') b.s *= 1.5; else { b.s *= 0.85; for (const o of [5, -5]) ball(q, b.x, b.y, b.vx * (1 + o * 0.012), b.vy + o, t, b.s, { rung: 1, kid: 1, popped: b.popped, more: b.more }); } }
      if (q.k === 'pop' && !b.popped && b.vy <= 0 && t - b.at > 0.2) { end(); for (const o of [0.78, 0.93, 1.08, 1.23]) ball(q, b.x, b.y, b.vx * o, 2, t, b.s, { popped: 1, kid: 1, rung: b.rung }); continue; }
      if (B.roof && b.y > B.roof) { b.y = B.roof; bangs.push({ t: +t.toFixed(3), i: j, k: q.k, x: +b.x.toFixed(1), y: B.roof, s: b.s, n: 0, bonk: [], fell: [], up: 1 }); end(); continue; }
      const f = forts[1 - q.side], c = localC(f, b.x), y = localY(b.y), gy = groundAt(B, b.x), down = !b.roll && b.y <= gy, r = Math.floor(y / CH);
      const near = c > -1 && c < P.w + 3, wall = near && y >= 0 && b.deaf <= 0 && has(f, Math.floor(c), r), who = near && b.deaf <= 0 && f.crew.some(m => Math.hypot(m.c - c, m.r * CH + 1 - y) < 0.75);
      if (!wall && !who && !down) continue;
      if (down) b.y = gy;
      if (down && q.k === 'roll' && !wall) { b.roll = 1; b.vx = (q.side ? -1 : 1) * Math.max(20, Math.abs(b.vx) * 0.8); b.y = gy + 1.2; continue; }   // it starts to roll
      const s = b.s * (q.k === 'roll' && !b.roll ? 0.65 : 1), cc = +c.toFixed(2), hh = +Math.max(0, y).toFixed(2), h = near ? hit(f, q.k, cc, hh, s) : { gone: [], bonk: [], fell: [], open: [] };
      bangs.push({ t: +t.toFixed(3), i: j, k: q.k, x: +b.x.toFixed(1), y: +b.y.toFixed(1), s, ...(near ? { side: f.side, c: cc, h: hh } : {}), n: h.gone.length, bonk: h.bonk, fell: h.fell, ...(h.open.length ? { open: h.open } : {}) });
      if (!b.more || (q.k === 'drill' && down)) { end(); continue; }
      // Some go on: off the snow they skip up, in a fort they carry on through the hole they made.
      b.more--; b.deaf = { giant: 0.06, drill: 0.015 }[q.k] || 0.09;
      if (down && !wall) { b.vx *= 0.72; b.vy = Math.max(9, Math.abs(b.vy) * 0.42); b.y = gy + 0.2; } else if (q.k === 'giant') { b.vx = b.vx * 0.7 + Math.sign(b.vx) * 4; b.vy *= 0.55; } else if (q.k === 'drill') { b.vx *= 0.9; b.vy *= 0.8; } else { b.vx *= 0.62; b.vy *= 0.5; }
    }
  }
  const end = Math.max(0.4, ...S.map(b => b.end || 0));
  return { shots: S.map(b => ({ pid: b.q.pid, side: b.q.side, k: b.q.k, at: +b.at.toFixed(3), end: +(b.end || MAX_T).toFixed(3), s: +b.s.toFixed(2), pts: b.pts, ...(b.kid ? { kid: 1 } : {}) })), bangs, rings, ms: Math.round(end * 1000) };
}

// A fort as a short string for the phones and the TV: "side.full|blocks|people|rooms with a weapon", and back.
export const enc = f => `${f.side}.${f.full}|${[...f.cells.values()].map(q => q.t + String.fromCharCode(65 + q.c) + String.fromCharCode(65 + q.r)).join('')}|${f.crew.map(m => `${m.pid},${m.t},${m.r},${m.c}`).join(';')}|${f.box.join('')}`;
export function dec(str) {
  const [a, b, c, d] = str.split('|'), [side, full] = a.split('.').map(Number), f = { side, full, cells: new Map(), crew: c ? c.split(';').map(q => { const z = q.split(','); return { pid: z[0], t: +z[1], r: +z[2], c: +z[3] }; }) : [], box: [...(d || '')].map(Number) };
  for (let i = 0; i < b.length; i += 3) { const x = b.charCodeAt(i + 1) - 65, r = b.charCodeAt(i + 2) - 65; f.cells.set(key(x, r), { c: x, r, t: b[i] }); }
  return f;
}
