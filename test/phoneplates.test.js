// The phones borrow the TV's plates (22 Dec): the same picture version on both, and every picture the phone asks for exists.
import fs from 'fs';
import assert from 'assert';
const play = fs.readFileSync('js/play.js', 'utf8'), tvCss = fs.readFileSync('css/plates.css', 'utf8'), css = fs.readFileSync('css/phone-plates.css', 'utf8');
const v = play.match(/const PLATES_V = (\d+)/)[1], tv = new Set([...tvCss.matchAll(/\.webp\?v=(\d+)/g)].map(m => m[1]));
for (const n of tv) assert.equal(n, v, 'PLATES_V in js/play.js must match the ?v= in css/plates.css');
const kin = new Function('return ' + play.match(/PLATE_KIN = ({.*?});/)[1])();
for (const id of Object.values(kin)) for (const k of ['plate', 'chip', 'frame']) assert(fs.existsSync(`art/plates/${id}-${k}.webp`), id);
for (const m of css.matchAll(/url\(\.\.\/([^)?]+)/g)) assert(fs.existsSync(m[1]), m[1]);
console.log('ok phoneplates');
