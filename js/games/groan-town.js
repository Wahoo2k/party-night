// Groan Town's map and one night's rules, with no page and no clock in it. The TV, the phones, the bots and the art
// (tools/clips/town.py reads PLACES and STREETS from this file, so keep those two valid JSON) all use the same town.
// x and y are where people stand, as a share of the picture (0 to 100 both ways).
export const PLACES = [
  {"id": "school", "name": "School", "x": 26, "y": 31},
  {"id": "hall", "name": "Town Hall", "x": 50, "y": 31},
  {"id": "cinema", "name": "Cinema", "x": 74, "y": 31},
  {"id": "diner", "name": "Diner", "x": 13, "y": 61},
  {"id": "gas", "name": "Gas Station", "x": 38, "y": 61},
  {"id": "market", "name": "Market", "x": 62, "y": 61},
  {"id": "fire", "name": "Fire House", "x": 87, "y": 61},
  {"id": "barn", "name": "Barn", "x": 26, "y": 90},
  {"id": "park", "name": "Bandstand", "x": 50, "y": 90},
  {"id": "bowl", "name": "Bowling Alley", "short": "Bowling", "x": 74, "y": 90}
];
export const STREETS = [[0, 1], [1, 2], [3, 0], [4, 1], [5, 1], [6, 2], [3, 4], [4, 5], [5, 6], [7, 3], [8, 4], [8, 5], [9, 6], [7, 8], [8, 9]];

export const HOURS = 6;           // turns in a night
export const PTS = { hour: 25, supply: 50, bite: 100, dawn: 100 };
export const zombiesFor = n => (n >= 8 ? 2 : 1);
export const openFor = n => (n >= 8 ? 10 : n === 7 ? 7 : 6);     // small rooms get a small town, or nobody would ever be caught (tuned with bots)
export const suppliesFor = n => (n >= 8 ? 3 : 2);

// Places you can go from each place (yourself first). shut: places boarded up tonight.
export function links(shut = []) {
  const N = PLACES.map((_, i) => (shut.includes(i) ? [] : [i]));
  for (const [a, b] of STREETS) if (N[a].length && N[b].length) { N[a].push(b); N[b].push(a); }
  return N;
}
export function steps(N, from) {
  const d = Array(N.length).fill(99), q = [from]; d[from] = 0;
  while (q.length) { const x = q.shift(); for (const y of N[x]) if (d[y] > d[x] + 1) { d[y] = d[x] + 1; q.push(y); } }
  return d;
}
const mix = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
// Which places are boarded up: always leaves a town in one piece where every place has at least two ways out.
export function boardUp(open, rnd = Math.random, last = []) {
  const all = PLACES.map((_, i) => i); if (open >= all.length) return [];
  let best = null;
  for (let t = 0; t < 600; t++) {
    const shut = mix(all, rnd).slice(0, all.length - open), N = links(shut), up = all.filter(i => N[i].length);
    if (up.some(i => N[i].length < 3)) continue;
    const d = steps(N, up[0]); if (up.some(i => d[i] > 90)) continue;
    const same = shut.filter(i => last.includes(i)).length;     // a different part of town each night, if there is one
    if (!best || same < best.same) best = { shut, same }; if (!same) break;
  }
  return best ? best.shut.sort((a, b) => a - b) : [];
}
// Where everybody starts: the zombie somewhere, a second one as far from it as it gets, everyone else at least two streets away.
export function startAt(pids, zombies, shut, rnd = Math.random) {
  const N = links(shut), up = PLACES.map((_, i) => i).filter(i => N[i].length), at = {}, first = up[Math.floor(rnd() * up.length)], d = steps(N, first);
  zombies.forEach((p, i) => { at[p] = i ? mix(up, rnd).sort((a, b) => d[b] - d[a])[0] : first; });
  const D = zombies.map(p => steps(N, at[p])); let safe = up.filter(i => D.every(q => q[i] >= 2)); if (!safe.length) safe = up.filter(i => D.every(q => q[i] >= 1));
  let bag = []; for (const p of mix(pids.filter(q => !zombies.includes(q)), rnd)) { if (!bag.length) bag = mix(safe, rnd); at[p] = bag.pop(); }
  return at;
}
export function dropSupplies(k, at, shut, rnd = Math.random, last = []) {
  const N = links(shut), taken = Object.values(at), up = PLACES.map((_, i) => i).filter(i => N[i].length), free = up.filter(i => !taken.includes(i));
  return mix(free, rnd).sort((a, b) => last.includes(a) - last.includes(b)).slice(0, k);
}

// Everybody moves at once. people: [{ pid, z, at, to }]. A survivor is bitten by any zombie they end up with, or walk
// straight into on the same street. Bitten people move as they chose and hunt from the next hour.
//   -> { bites: [{ pid, by: [pid], place, street }], got: { pid: place } } (got: who picked up supplies)
export function resolve(people, supplies = []) {
  const Z = people.filter(p => p.z), bites = [], got = {};
  for (const h of people) {
    if (h.z) continue;
    const meet = Z.filter(z => z.at === h.to && z.to === h.at && z.to !== z.at), there = Z.filter(z => z.to === h.to);
    if (meet.length) bites.push({ pid: h.pid, by: meet.map(z => z.pid), place: h.to, street: [h.at, h.to] });
    else if (there.length) bites.push({ pid: h.pid, by: there.map(z => z.pid), place: h.to });
    else if (supplies.includes(h.to)) got[h.pid] = h.to;
  }
  return { bites, got };
}
export const share = n => Math.ceil(PTS.bite / n / 5) * 5;     // a bite's points, shared by the zombies who were there

// A place along a street, 0 to 1, in picture units. Streets that climb the picture leave the lower place sideways, so
// they go round its building.
export function along(a, b, q) {
  const A = PLACES[a], B = PLACES[b]; if (a === b) return [A.x, A.y];
  if (A.y === B.y) return [A.x + (B.x - A.x) * q, A.y];
  const low = A.y > B.y, L = low ? A : B, U = low ? B : A, t = low ? q : 1 - q, dx = U.x - L.x, dy = U.y - L.y, u = 1 - t;
  const c = [[L.x, L.y], [L.x + dx * 0.95, L.y + dy * 0.12], [U.x, U.y - dy * 0.5], [U.x, U.y]], w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [0, 1].map(k => c.reduce((s, p, i) => s + p[k] * w[i], 0));
}

// ---- bots ----
// v: { me, z, floor: [{ pid, at, z }], shut, supplies }. Guess where the others are likely to go, then pick with an unsteady hand.
export function think(v, rnd = Math.random, wobble = 25) {
  const N = links(v.shut), me = v.floor.find(p => p.pid === v.me); if (!me) return null;
  const Z = v.floor.filter(p => p.z), H = v.floor.filter(p => !p.z), opts = N[me.at];
  if (!opts.length) return me.at;
  let val;
  if (me.z) {
    const D = H.map(h => steps(N, h.at));
    val = opts.map(x => H.reduce((s, h) => s + (N[h.at].includes(x) ? ((v.supplies || []).includes(x) ? 160 : 100) / N[h.at].length : 0), 0) - 12 * Math.min(9, ...D.map(d => d[x])));
  } else {
    const D = Z.map(z => steps(N, z.at));
    val = opts.map(x => {
      const heat = Z.reduce((s, z) => { const w = N[z.at].map(y => 1 + (2 * H.filter(h => N[h.at].includes(y)).length) / H.length), i = N[z.at].indexOf(x); return s + (i < 0 ? 0 : w[i] / w.reduce((a, b) => a + b, 0)); }, 0);
      return -140 * (1 - Math.exp(-heat)) + ((v.supplies || []).includes(x) ? 35 : 0) + 8 * Math.min(3, ...D.map(d => d[x]));
    });
  }
  const top = Math.max(...val), w = val.map(q => Math.exp((q - top) / wobble)); let r = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return opts[i]; }
  return opts[0];
}
