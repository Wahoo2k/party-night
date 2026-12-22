// Map Dart's phone map (js/games/pinmap.js): the shapes, what gets drawn, and where the map may sit.
import assert from 'node:assert';
import * as MAP from '../js/games/worldmap.js';
import { rings, shapes, trace, clampCam, bounds, fitScale } from '../js/games/pinmap.js';
{ const [a, b] = rings('M10 20l5-3l-.5 .25zM1 2l3 4'); assert.deepEqual([...a.p], [10, 20, 15, 17, 14.5, 17.25]); assert.ok(a.shut && !b.shut); assert.deepEqual(b.box, [1, 2, 4, 6]); }
const geo = shapes(MAP), pen = () => { const q = []; return { q, moveTo: (x, y) => q.push([x, y, 1]), lineTo: (x, y) => q.push([x, y, 0]), closePath() {} }; };
assert.ok(geo.land.length > 3000 && geo.land.every(r => r.p.length >= 2 && [...r.p.slice(0, 2)].every(Number.isFinite)));
// far out, most points are too close together to matter; close in, only what's near the view is drawn
const all = geo.land.reduce((n, r) => n + r.p.length / 2, 0);
const world = trace(pen(), geo.land, 0, 0, 1.1, 1.1, 1100, 550, 1.8), near = trace(pen(), geo.land, 500, 90, 40, 40, 1600, 1600, 1.8);
assert.ok(world < all * 0.5, `the whole world draws ${world} of ${all} points`); assert.ok(near < all * 0.2, `Europe up close draws ${near} of ${all}`);
// skipping what's off screen never changes what's on it: every on-screen point is still there with no thinning
{ const c = pen(), x0 = 480, y0 = 100, s = 20, W = 800, H = 800; trace(c, geo.land, x0, y0, s, s, W, H, 0); const seen = new Set(c.q.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)));
  for (const r of geo.land) for (let i = 0; i < r.p.length; i += 2) { const x = (r.p[i] - x0) * s, y = (r.p[i + 1] - y0) * s; if (x > 0 && x < W && y > 0 && y < H) assert.ok(seen.has(x.toFixed(1) + ',' + y.toFixed(1))); } }
// zoomed out the map is centered; zoomed in any spot on it can come to the middle; zoom stays in its limits
const home = [0, 0, 1000, 500], W = 340, H = 400;
assert.equal(fitScale(home, W, H), 0.34);
{ const c = clampCam({ cx: 5, cy: 5, z: 0.4 }, home, W, H, 40); assert.ok(Math.abs(c.cx - 500) < 1e-6 && Math.abs(c.cy - 250) < 1e-6 && c.z === 1); }
assert.deepEqual(clampCam({ cx: 60, cy: 480, z: 5 }, home, W, H, 40), { cx: 60, cy: 480, z: 5 });
assert.equal(clampCam({ cx: -90, cy: 700, z: 99 }, home, W, H, 40).z, 40); assert.equal(clampCam({ cx: -90, cy: 700, z: 9 }, home, W, H, 40).cx, 0);
// pinching anywhere on the whole map keeps the spot between the fingers in place at every zoom on the way in
for (const [px, py] of [[20, 20], [980, 480], [170, 320], [880, 370]]) for (let z = 1.02; z < 6; z *= 1.05) { const [bx, by] = bounds(z, home, W, H), cx = px - (px - 500) / z, cy = py - (py - 250) / z; assert.ok(cx >= bx[0] && cx <= bx[1] && cy >= by[0] && cy <= by[1], `${px},${py} at ${z}`); }
console.log('fails', 0);
