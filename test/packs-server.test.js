// The packs we sell are listed in js/packs.js, in three server functions and in the database's own rules. If a pack goes
// on sale and one list is missed, someone could pay and get nothing (architecture review, 23 Dec). This compares them all
// for every pack that is on sale or has a release date.
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { PACKS, RELEASE, PRICES, PASS_ON_SALE } from '../js/packs.js';
const read = f => readFileSync(new URL('../supabase/' + f, import.meta.url), 'utf8');
const shop = read('functions/party/index.ts'), ops = read('functions/party-ops/index.ts'), stripe = read('functions/party-stripe/index.ts'), sql = read('party-items.sql');
const find = (src, re, what) => { const m = re.exec(src); assert.ok(m, 'could not find ' + what); return m[1]; };
const words = t => [...t.matchAll(/["']([a-z_]+)["']/g)].map(m => m[1]);
const pairs = t => Object.fromEntries([...t.matchAll(/(\w+):\s*(\d+)/g)].map(m => [m[1], +m[2]]));
const shopPacks = words(find(shop, /\nconst PACKS = \[(.*?)\]/s, 'PACKS in party')), shopLaunch = words(find(shop, /\nconst LAUNCH = \[(.*?)\]/s, 'LAUNCH in party'));
const itemsText = find(shop, /\nconst ITEMS[^=]*= \{\n(.*?)\n\};/s, 'ITEMS in party');
const shopCents = Object.fromEntries([...itemsText.matchAll(/^\s*(\w+): \{.*?cents: (\d+)/gm)].map(m => [m[1], +m[2]]));
const saleFrom = Object.fromEntries([...find(shop, /\nconst SALE_FROM[^=]*= \{(.*?)\};/s, 'SALE_FROM in party').matchAll(/(\w+):\s*["']([\d-]+)["']/g)].map(m => [m[1], m[2]]));
const opsPacks = words(find(ops, /\nconst PACKS = \[(.*?)\]/s, 'PACKS in party-ops')), opsCents = pairs(find(ops, /\nconst CENTS[^=]*= \{(.*?)\}/s, 'CENTS in party-ops'));
const paid = words(find(stripe, /\nconst ITEMS = \[(.*?)\]/s, 'ITEMS in party-stripe'));
const dbItems = words(find(sql, /check \(item in \((.*?)\)\)/s, 'purchase items')), dbGifts = words(find(sql, /check \(grants in \((.*?)\)\)/s, 'gift codes'));

const launch = PACKS.filter(p => p.launch).map(p => p.id), selling = [...launch, ...Object.keys(RELEASE)];
assert.deepEqual([...shopLaunch].sort(), [...launch].sort(), 'the bundle holds the same packs on the site and the server');
assert.deepEqual(shopPacks, opsPacks, 'party and party-ops know the same packs');
assert.deepEqual(saleFrom, { ...RELEASE }, 'the server sells a held pack from the date the site releases it');
const cents = x => Math.round(x * 100);
const items = { ...Object.fromEntries(selling.map(id => [id, cents(PRICES.pack)])), bundle: cents(PRICES.bundle), pass_night: cents(PRICES.passNight), ...(PASS_ON_SALE ? { pass_year: cents(PRICES.passYear) } : {}) };
for (const [id, price] of Object.entries(items)) {
  assert.equal(shopCents[id], price, `${id}: the shop charges what the site says`);
  assert.equal(opsCents[id], price, `${id}: the admin page counts the same price`);
  assert.ok(paid.includes(id), `${id}: party-stripe hands it over once it is paid`);
  assert.ok(dbItems.includes(id), `${id}: the database accepts the purchase`);
}
for (const id of selling) { assert.ok(shopPacks.includes(id), `${id}: the server knows the pack`); assert.ok(dbGifts.includes(id), `${id}: a gift code can give it`); }
// Our name and icon at the top of Stripe's page: the picture is fetched from the site, so it has to be there.
const icon = find(shop, /branding_settings\[icon\]\[url\]": "https:\/\/couchcommotion\.com\/([^"]+)"/, 'the checkout icon');
assert.ok(existsSync(new URL('../' + icon, import.meta.url)), 'the checkout icon is on the site');
console.log('ok packs-server');
