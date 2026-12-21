// node tools/boxv.mjs : writes js/boxv.js, one short fingerprint per game box taken from its picture files. Run it after
// adding or changing a box (after tools/thumbs.py). Only a box whose picture changed gets a new address, so TVs and
// phones download that one again and keep the rest (21 Dec). test/boxv.test.js fails when the list is stale.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { PAINTED } from '../js/art.js';
import { INFO } from '../js/games/list.js';
const root = new URL('../', import.meta.url);
export function boxList() {
  const out = {};
  for (const id of [...new Set([...PAINTED, ...Object.keys(INFO)])].sort()) {
    const files = [`art/${id}.jpg`, `art/${id}-art.jpg`, `art/thumb/${id}.jpg`].map(f => new URL(f, root)).filter(f => fs.existsSync(f));
    if (!files.length) continue;
    const h = createHash('sha256'); files.forEach(f => h.update(fs.readFileSync(f)));
    out[id] = h.digest('hex').slice(0, 8);
  }
  return out;
}
export const boxFile = () => `// Written by tools/boxv.mjs: do not edit by hand. A fingerprint of each game box's pictures (art/<id>.jpg,
// art/<id>-art.jpg, art/thumb/<id>.jpg), used as ?v= in their addresses. sw.js keeps a picture with a fingerprint for good
// and never asks for it again, so run tools/boxv.mjs whenever a box changes (Tom, 19 and 21 Dec).
const V = {
${Object.entries(boxList()).map(([k, v]) => `  ${k}: '${v}',`).join('\n')}
};
export const boxV = id => V[id] || '3';
`;
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) fs.writeFileSync(new URL('js/boxv.js', root), boxFile());
