// The website's numbers are written by site/site.js, but the page carries them in its HTML too (seen before the script
// runs, and by search engines). They have to match js/packs.js, and so does the count named in the promo video.
import assert from 'node:assert';
import fs from 'node:fs';
import { FREE, COUNTED, OUT, LAUNCH_PACKS, ON_SALE, PACKS, PRICES } from '../js/packs.js';
const money = n => '$' + n.toFixed(2), free = FREE.filter(COUNTED).length, count = free + OUT.reduce((n, p) => n + p.games.length, 0), sep = LAUNCH_PACKS.length * PRICES.pack;
const later = PACKS.filter(p => !OUT.includes(p) && !p.lab).length;
const want = {
  n: { free, count },
  p: { pack: money(PRICES.pack), bundle: money(PRICES.bundle), night: money(PRICES.passNight), sep: money(sep), save: money(sep - PRICES.bundle), packs: ON_SALE.length, launch: LAUNCH_PACKS.length, free,
    bundlecount: free + LAUNCH_PACKS.reduce((n, p) => n + p.games.length, 0), laterword: ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][later] },
  pr: { pack: money(PRICES.pack), bundle: money(PRICES.bundle), night: money(PRICES.passNight) },
};
let seen = 0;
for (const f of fs.readdirSync('site').filter(f => f.endsWith('.html'))) {
  const html = fs.readFileSync('site/' + f, 'utf8');
  for (const [, attr, key, text] of html.matchAll(/data-(n|p|pr)="(\w+)">([^<]+)</g)) { if (!(key in want[attr])) continue; seen++; assert.equal(text, String(want[attr][key]), `site/${f}: data-${attr}="${key}"`); }
}
assert.ok(seen > 12, 'the numbers were found');
assert.match(fs.readFileSync('site/index.html', 'utf8'), new RegExp(`id="count">${count}<`), 'home page headline');
assert.match(fs.readFileSync('tools/promo/promo.html', 'utf8'), new RegExp(`>${count} party games<`), 'the promo video names today\'s number of games: draw it again (tools/promo/README.md)');
console.log('ok site');
