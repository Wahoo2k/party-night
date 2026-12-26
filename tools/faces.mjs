// Every player face in every mood as a plain picture (art/faces/<face>-<mood>.webp) for TVs in Smooth mode, which are too
// slow to draw the clay look themselves (js/avatars.js, bake). Run after changing a face: node tools/faces.mjs
// Then commit art/faces and js/avatars.js (FACES_V, the fingerprint of all the drawings, is filled in here).
import fs from 'node:fs'; import { createHash } from 'node:crypto';
import { chromium, CHROME } from './pw.mjs';
import { FACES, MOODS, sized } from '../js/avatars.js';
const all = FACES.flatMap(n => MOODS.map(m => [`${n}-${m}`, sized(n, m)])), v = createHash('sha256').update(all.map(a => a[1]).join('')).digest('hex').slice(0, 8);
fs.mkdirSync('art/faces', { recursive: true });
const b = await chromium.launch({ executablePath: CHROME }), p = await b.newPage(); await p.goto('about:blank');
for (let i = 0; i < all.length; i += 16) {
  const part = all.slice(i, i + 16), pics = await p.evaluate(list => Promise.all(list.map(async svg => {
    const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(svg); await img.decode();
    const c = document.createElement('canvas'); c.width = 264; c.height = 280; c.getContext('2d').drawImage(img, 0, 0, 264, 280); return c.toDataURL('image/webp', 0.8).split(',')[1];
  })), part.map(a => a[1]));
  part.forEach(([k], j) => fs.writeFileSync(`art/faces/${k}.webp`, Buffer.from(pics[j], 'base64')));
}
await b.close();
fs.writeFileSync('js/avatars.js', fs.readFileSync('js/avatars.js', 'utf8').replace(/FACES_V = '[0-9a-f]+'/, `FACES_V = '${v}'`));
console.log(all.length, 'pictures', v);
