// Map Dart rules: distances, points, and a full game played by bots.
import assert from 'node:assert';
import * as G from '../js/games/pindrop.js';
let fails = 0;
// distance: London to Paris is about 344 km; same point is 0; opposite side of the world about 20,000
assert.ok(Math.abs(G.km(51.507, -0.128, 48.857, 2.352) - 344) < 6);
assert.equal(Math.round(G.km(10, 20, 10, 20)), 0);
assert.ok(Math.abs(G.km(0, 0, 0, 180) - 20015) < 30);
// points: bullseye is 1000, never negative, never rises with distance, zero from 5,000 km
assert.equal(G.pointsFor(0), 1000); assert.equal(G.pointsFor(99), 1000); assert.equal(G.pointsFor(5000), 0); assert.equal(G.pointsFor(15000), 0);
for (let d = 100; d < 6000; d += 50) assert.ok(G.pointsFor(d) >= G.pointsFor(d + 50) && G.pointsFor(d) >= 0 && G.pointsFor(d) <= 1000);
// every place is on the map and has all its parts
for (const p of G.PLACES) { assert.equal(p.length, 5); assert.ok(p[2] >= -90 && p[2] <= 90 && p[3] >= -180 && p[3] <= 180, p[0]); assert.ok(p[0] && p[1] && p[4]); }
assert.equal(new Set(G.PLACES.map(p => p[0])).size, G.PLACES.length);
for (let g = 0; g < 200; g++) {
  const nP = 2 + (g % 9), players = Array.from({ length: nP }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, null, { short: g % 2 === 0 }); let t = Date.now(), guard = 0;
  assert.equal(new Set(s.order).size, s.order.length);
  while (s.phase !== 'over' && guard++ < 4000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    const v = G.tvView(s, t);
    if (s.phase === 'reveal' && !s.settled) { const held = Object.fromEntries(v.scores.map(x => [x.pid, x.score])); for (const p of players) assert.equal(held[p.pid], s.result.before[p.pid]); for (const p of players) assert.equal(G.phoneView(s, p.pid).where, undefined); }
    t += 700; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; continue; }
  for (const p of players) assert.ok(s.scores[p.pid] >= 0 && s.scores[p.pid] <= 4000 * s.order.length);   // twists can double a round
  // a second game with the same crowd does not repeat places until they run out
  const s2 = G.setup(players, Math.random, s, {}); assert.ok(s2.order.every(i => !s.order.includes(i)));
}
// nobody pins: the timer still moves the game on and everyone scores nothing
const ps = [0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i })); const s = G.setup(ps); let t = Date.now();
for (let i = 0; i < 400 && s.phase !== 'over'; i++) { t += 4000; G.tick(s, t); }
assert.equal(s.phase, 'over'); assert.ok(ps.every(p => s.scores[p.pid] === 0));
// a human's phone is never told where the place is before the reveal has played
assert.equal(G.phoneView(G.setup(ps), 'p0')._t, undefined);
// region games: only places inside the region, half landmarks and half states or countries, tighter scoring
// The regional maps only ask for places in that region, not neighbors inside the same box.
for (const [where, bad] of [['usa', /Canada|Cuba|Bahamas/], ['europe', /Morocco|Tunisia|Iraq/]]) for (let k = 0; k < 60; k++) {
  const st = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], Math.random, null, { where }), all = [...G.PLACES, ...G.REGION_PLACES];
  for (const i of st.order) assert.ok(!bad.test(all[i][1]), `the ${where} map asked for ${all[i][0]}`);
}
for (const where of ['usa', 'europe']) {
  const R = G.REGIONS[where], st = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], Math.random, null, { where, twists: false });
  assert.equal(st.where, where); assert.equal(st.order.length, 8);
  const all = [...G.PLACES, ...G.REGION_PLACES], ps = st.order.map(i => all[i]);
  for (const p of ps) assert.ok(p[3] >= R.lon[0] && p[3] <= R.lon[1] && p[2] >= R.lat[0] && p[2] <= R.lat[1], where + ': ' + p[0]);
  assert.equal(ps.filter(p => p[6]).length, 0);   // no "where is this state" questions
  const p0 = ps[0]; G.act(st, 'a', { type: 'pin', lon: p0[3], lat: p0[2] }, 0); G.act(st, 'b', { type: 'pin', lon: p0[3], lat: p0[2] - 12 }, 0);
  assert.equal(st.scores.a, 1000); assert.ok(st.scores.b < 350, 'a pin 12 degrees off scores little in a region: ' + st.scores.b);
}
assert.ok(G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }]).order.every(i => i < G.PLACES.length), 'a world game asks no states');
for (const p of G.REGION_PLACES) assert.ok(p.length === 7 && p[5] > 0 && G.REGIONS[p[6]], p[0]);
assert.equal(G.pointsFor(60, 1600, 60), 1000); assert.equal(G.pointsFor(1600, 1600, 60), 0);
// Across the date line (Tom, 21 Dec): a pin near Hawaii for Guam is the short way, ~3,800 miles, and the TV draws it
// just east of Guam past the map's edge rather than across the whole map.
assert.ok(Math.abs(G.km(13.444, 144.794, 21.307, -157.858) * 0.621371 - 3800) < 30);
{ const w = G.wrapPoints([144.794, 13.444], [[-157.858, 21.307], [120, 15]]); assert.ok(w.wrap); assert.equal(w.target[0], 144.794); assert.ok(Math.abs(w.ats[0][0] - 202.142) < 1e-6); assert.equal(w.ats[1][0], 120); }
{ const w = G.wrapPoints([-157.858, 21.307], [[144.794, 13.444]]); assert.ok(w.wrap); assert.ok(Math.abs(w.target[0] - 202.142) < 1e-6 && w.ats[0][0] === 144.794); }
{ const w = G.wrapPoints([2.35, 48.86], [[-0.13, 51.5], [-74, 40.7]]); assert.ok(!w.wrap); assert.equal(w.ats[1][0], -74); }
console.log('fails', fails);
if (fails) process.exit(1);
