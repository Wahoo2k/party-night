// Releasing the held packs (Tom, 9 Dec): Party Pass first on the release day, on sale as a pack SALE_DAYS later
// (0 since 13 Dec: the Pass is off sale).
import assert from 'node:assert';
import { PACKS, RELEASE, SALE_DAYS, PASS_ON_SALE, packState, saleDay, OUT, ON_SALE, PASS_FIRST, LAUNCH_PACKS } from '../js/packs.js';
import { readFileSync } from 'node:fs';
const wild = PACKS.find(p => p.id === 'quiet'), game = PACKS.find(p => p.id === 'gamenight');
// With nothing released, only the launch packs are out and on sale.
if (!Object.keys(RELEASE).length) {
  assert.deepEqual(OUT.map(p => p.id), LAUNCH_PACKS.map(p => p.id));
  assert.deepEqual(ON_SALE.map(p => p.id), LAUNCH_PACKS.map(p => p.id));
  assert.equal(PASS_FIRST.length, 0);
}
for (const p of PASS_FIRST) assert.ok(!ON_SALE.includes(p));
assert.equal(packState(game, 0), 'sale', 'launch packs are always on sale');
// A release date: held the day before, pass only from midnight Eastern, on sale SALE_DAYS later.
const was = RELEASE.quiet;
RELEASE.quiet = '2027-01-15';
const at = s => Date.parse(s);
assert.equal(packState(wild, at('2027-01-15T04:59:00Z')), 'held');
// 13 Dec (Tom): the yearly Party Pass is off sale, so a released pack goes straight on sale (SALE_DAYS 0). With the
// Pass back, SALE_DAYS > 0 opens the pass-only window again.
const rel = at('2027-01-15T05:00:00Z'), end = rel + SALE_DAYS * 864e5;
if (SALE_DAYS) { assert.equal(packState(wild, rel), 'pass'); assert.equal(packState(wild, end - 1), 'pass'); }
else assert.ok(!PASS_ON_SALE, 'no pass-only window while the Party Pass is off sale');
assert.equal(saleDay(wild).getTime(), end);
assert.equal(packState(wild, end), 'sale');
if (was) RELEASE.quiet = was; else delete RELEASE.quiet;
// The server sells a held pack only from its date, and knows every pack the site can sell.
const fn = readFileSync(new URL('../supabase/functions/party/index.ts', import.meta.url), 'utf8');
for (const p of PACKS.filter(p => !p.lab)) assert.ok(new RegExp(`\\b${p.id}: \\{ name:`).test(fn), `server ITEMS lists ${p.id}`);
// ...and its sale dates match js/packs.js: one for each released pack, its release day plus SALE_DAYS.
const from = Object.fromEntries([...(fn.match(/const SALE_FROM: Record<string, string> = \{([^}]*)\}/)?.[1] || '').matchAll(/(\w+): "(\d{4}-\d\d-\d\d)"/g)].map(m => [m[1], m[2]]));
const eastern = d => new Date(d.getTime() - 5 * 36e5).toISOString().slice(0, 10);
assert.deepEqual(Object.keys(from).sort(), Object.keys(RELEASE).sort(), 'server SALE_FROM has a date for each released pack');
for (const id of Object.keys(RELEASE)) assert.equal(from[id], eastern(saleDay(PACKS.find(p => p.id === id))), `${id} goes on sale on the same day on the server`);
// The yearly Party Pass is sold on the server only when the site offers it (13 Dec, Tom: off sale for launch).
assert.equal(/const OFF_SALE = new Set\(\[[^\]]*"pass_year"/.test(fn), !PASS_ON_SALE, 'server OFF_SALE matches PASS_ON_SALE');
console.log('release ok');
