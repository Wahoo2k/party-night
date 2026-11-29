// node tools/worldmap2.mjs <dir> js/games/worldmap.js
// Builds the Pin Drop map from Natural Earth 1:10m data (public domain): coastlines with small islands kept
// (Hawaii, the Caribbean, the Canaries), country borders, state lines, lakes and the big rivers.
// <dir> holds node_modules/world-atlas (countries-10m.json) and these files from
// github.com/nvkelso/natural-earth-vector/geojson: ne_10m_land, ne_10m_minor_islands, ne_10m_lakes,
// ne_10m_rivers_lake_centerlines, ne_50m_admin_1_states_provinces_lines.
// Paths sit on a 1000 x 500 grid: x = (lon + 180) / 360 * 1000, y = (90 - lat) / 180 * 500.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const [dir, out] = process.argv.slice(2), W = 1000, H = 500;
const { mesh } = createRequire(dir + '/')('topojson-client');
const px = ([lon, lat]) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];
const read = f => JSON.parse(fs.readFileSync(`${dir}/${f}.geojson`, 'utf8')).features;
// Douglas-Peucker: keeps the points that carry the shape.
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const stack = [[0, pts.length - 1]];
  while (stack.length) { const [a, b] = stack.pop(); let far = 0, at = -1; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = dx || dy ? Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / len : Math.hypot(pts[i][0] - ax, pts[i][1] - ay); if (d > far) { far = d; at = i; } }
    if (far > tol && at > 0) { keep[at] = 1; stack.push([a, at], [at, b]); } }
  return pts.filter((_, i) => keep[i]);
}
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s / 2); };
const n2 = v => { const s = (Math.round(v * 100) / 100).toString(); return s.startsWith('0.') ? s.slice(1) : s.startsWith('-0.') ? '-' + s.slice(2) : s; };
// Relative line commands keep the file small at two decimals.
const draw = (pts, close) => { let d = 'M' + n2(pts[0][0]) + ' ' + n2(pts[0][1]), cx = Math.round(pts[0][0] * 100), cy = Math.round(pts[0][1] * 100);
  for (let i = 1; i < pts.length; i++) { const x = Math.round(pts[i][0] * 100), y = Math.round(pts[i][1] * 100); if (x === cx && y === cy) continue; const a = n2((x - cx) / 100), b = n2((y - cy) / 100); d += 'l' + a + (b.startsWith('-') ? '' : ' ') + b; cx = x; cy = y; }
  return d + (close ? 'z' : ''); };
const tolAt = pts => (pts[0][1] > 420 ? 0.2 : pts[0][1] < 55 ? 0.16 : 0.085);   // Antarctica and the high Arctic need less
function ring(coords, minArea, tolK = 1) {
  let pts = coords.map(px); if (area(pts) < minArea) return '';
  pts = simplify(pts, tolAt(pts) * tolK); if (pts.length < 4) return '';
  // A shape crossing the 180° line would draw a streak across the map: split it there.
  const parts = [[]]; pts.forEach((q, i) => { if (i && Math.abs(q[0] - pts[i - 1][0]) > W / 2) parts.push([]); parts[parts.length - 1].push(q); });
  if (parts.length > 1) parts[0] = parts.pop().concat(parts[0]);
  return parts.filter(p => p.length > 2).map(p => draw(p, true)).join('');
}
const polys = g => (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const lines = g => (g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : []);
const line = (c, tol) => { const parts = [[]]; const pts = c.map(px); pts.forEach((q, i) => { if (i && Math.abs(q[0] - pts[i - 1][0]) > W / 2) parts.push([]); parts[parts.length - 1].push(q); }); return parts.map(p => simplify(p, tol)).filter(p => p.length > 1).map(p => draw(p, false)).join(''); };

const LAND = [...read('ne_10m_land'), ...read('ne_10m_minor_islands')].map(f => polys(f.geometry).map(p => p.map((r, i) => ring(r, i ? 0.05 : 0.006)).join('')).join('')).join('');
const topo = JSON.parse(fs.readFileSync(`${dir}/node_modules/world-atlas/countries-10m.json`));
const BORDERS = lines(mesh(topo, topo.objects.countries, (a, b) => a !== b)).map(c => line(c, 0.08)).join('');
const WANT = new Set(['United States of America', 'Canada', 'Australia', 'Brazil']);
const STATES = read('ne_50m_admin_1_states_provinces_lines').filter(f => WANT.has(f.properties.ADM0_NAME)).map(f => lines(f.geometry).map(c => line(c, 0.06)).join('')).join('');
const LAKES = read('ne_10m_lakes').filter(f => f.properties.scalerank <= 3).map(f => polys(f.geometry).map(p => ring(p[0], 0.02)).join('')).join('');
const RIVERS = read('ne_10m_rivers_lake_centerlines').filter(f => f.properties.scalerank <= 3 && f.properties.featurecla === 'River').map(f => lines(f.geometry).map(c => line(c, 0.1)).join('')).join('');
const src = `// World map for Pin Drop: coasts, borders, state lines, lakes and big rivers as SVG paths on a 1000 x 500\n// latitude/longitude grid (x = (lon + 180) / 360 * 1000, y = (90 - lat) / 180 * 500). Made by tools/worldmap2.mjs\n// from Natural Earth 1:10m data (public domain). Do not edit by hand.\nexport const MAP_W = ${W}, MAP_H = ${H};\nexport const LAND = '${LAND}';\nexport const BORDERS = '${BORDERS}';\nexport const STATES = '${STATES}';\nexport const LAKES = '${LAKES}';\nexport const RIVERS = '${RIVERS}';\n`;
fs.writeFileSync(out, src); console.log({ land: LAND.length, borders: BORDERS.length, states: STATES.length, lakes: LAKES.length, rivers: RIVERS.length, file: src.length });
