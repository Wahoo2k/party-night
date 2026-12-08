// node tools/maplabels.mjs <dir> js/games/maplabels.js
// Place names for Map Dart's phone map, shown as you zoom in: countries, then states and provinces of the biggest
// countries. No cities: in a game about finding places, a city label would give answers away.
// <dir> holds ne_50m_admin_0_countries.geojson and ne_50m_admin_1_states_provinces.geojson from
// github.com/nvkelso/natural-earth-vector/geojson (Natural Earth, public domain).
import fs from 'node:fs';
const [dir, out] = process.argv.slice(2);
const read = f => JSON.parse(fs.readFileSync(`${dir}/${f}.geojson`, 'utf8')).features;
const r2 = v => Math.round(v * 100) / 100, rows = [];
for (const f of read('ne_50m_admin_0_countries')) { const p = f.properties; if (p.LABEL_X == null) continue; rows.push([p.NAME, r2(p.LABEL_X), r2(p.LABEL_Y), Math.round(p.MIN_LABEL * 10) / 10]); }
const BIG = { 'United States of America': 5.5, Canada: 5.5, Australia: 5.5, Brazil: 6, India: 6, China: 6 };
for (const f of read('ne_50m_admin_1_states_provinces')) { const p = f.properties, lvl = BIG[p.admin]; if (!lvl || !p.name || p.latitude == null) continue; rows.push([p.name, r2(p.longitude), r2(p.latitude), lvl]); }
fs.writeFileSync(out, `// Made by tools/maplabels.mjs from Natural Earth (public domain). Do not edit by hand.\n// [name, longitude, latitude, zoom level it appears at]\nexport const LABELS = ${JSON.stringify(rows)};\n`);
console.log(rows.length, 'labels');
