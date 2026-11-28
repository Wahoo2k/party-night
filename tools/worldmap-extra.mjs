// node tools/worldmap-extra.mjs <dir with the two Natural Earth geojson files> js/games/worldmap.js
// Adds state and province lines (USA, Canada, Australia, Brazil) and the big lakes to the map made by worldmap.mjs.
// Source: Natural Earth 1:50m (public domain): ne_50m_admin_1_states_provinces_lines and ne_50m_lakes from
// github.com/nvkelso/natural-earth-vector. Run after worldmap.mjs; it replaces any STATES / LAKES already there.
import fs from 'node:fs';
const [dir, out] = process.argv.slice(2), W = 1000, H = 500, MIN = 0.35;
const px = ([lon, lat]) => [((lon + 180) / 360) * W, ((90 - lat) / 180) * H];
const line = (coords, close) => { const pts = []; coords.forEach((p, i) => { const q = px(p), l = pts[pts.length - 1]; if (!l || i === coords.length - 1 || Math.hypot(q[0] - l[0], q[1] - l[1]) >= MIN) pts.push(q); }); return pts.length < (close ? 4 : 2) ? '' : pts.map(([x, y], i) => (i ? 'L' : 'M') + +x.toFixed(1) + ' ' + +y.toFixed(1)).join('') + (close ? 'Z' : ''); };
const read = f => JSON.parse(fs.readFileSync(`${dir}/${f}.geojson`, 'utf8')).features;
const WANT = new Set(['United States of America', 'Canada', 'Australia', 'Brazil']);
const STATES = read('ne_50m_admin_1_states_provinces_lines').filter(f => WANT.has(f.properties.ADM0_NAME)).map(f => (f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates).map(c => line(c, false)).join('')).join('');
const LAKES = read('ne_50m_lakes').filter(f => f.properties.scalerank <= 1).map(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(poly => line(poly[0], true)).join('')).join('');
let src = fs.readFileSync(out, 'utf8').replace(/\nexport const (STATES|LAKES) = '[^']*';/g, '');
src = src.trimEnd() + `\nexport const STATES = '${STATES}';\nexport const LAKES = '${LAKES}';\n`;
fs.writeFileSync(out, src); console.log('states', STATES.length, 'lakes', LAKES.length, 'file', src.length);
