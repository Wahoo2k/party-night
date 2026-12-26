// The shop, as a new customer's screen sees it (rewritten 5 Dec for the live shop):
//  - free games are open; a paid game says "Free try";
//  - leaving a paid game early does not use the try; finishing it does, and the game then locks;
//  - the lock screen shows the prices from js/packs.js and a code to scan;
//  - inside a store app (?app=1) the same lock screen shows no price and nothing about buying, only "Link this screen".
import { chromium, CHROME } from '../tools/pw.mjs';
import { freshCustomer } from './_setup.mjs';
import { PRICES, FREE, PASS_ON_SALE } from '../js/packs.js';
const base = (process.env.BASE || 'http://localhost:8765/'), errors = [], notes = [];
const ok = (c, m) => { notes.push((c ? 'ok: ' : 'FAIL: ') + m); if (!c) errors.push(m); };
const b = await chromium.launch({ executablePath: CHROME });
const money = n => '$' + n.toFixed(2);
async function screen(q) {
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); await freshCustomer(ctx);
  const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
  await tv.goto(base + 'tv.html?local=1' + q); await tv.waitForSelector('.code');
  const badge = id => tv.evaluate(g => { const c = document.querySelector(`.gcard[data-game=${g}]`); return !c ? 'none' : /🔒/.test(c.innerText) || c.querySelector('.glock') ? 'lock' : /Free try/.test(c.innerText) ? 'try' : /Free/.test(c.innerText) ? 'free' : 'open'; }, id);
  const pick = async id => { await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`).click(), id); await tv.waitForTimeout(600); };
  const H = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
  const text = async () => (await tv.evaluate(() => document.querySelector('#app').innerText)).replace(/\s+/g, ' ');
  return { ctx, tv, badge, pick, H, text };
}
// ---- in a browser ----
{
  const { ctx, tv, badge, pick, H, text } = await screen('');
  ok(FREE.includes('sound') && (await badge('sound')) === 'free' && (await badge('fib')) === 'free', 'free games are marked Free');
  ok((await badge('trivia')) === 'try' && (await badge('werewolf')) === 'try' && (await badge('funny')) === 'try', 'paid games are on their free try (Fill in the Funny paid since 22 Dec)');
  ok((await badge('charades')) === 'free' && (await badge('control')) === 'try', 'Picture Charades is free and Control Room is on its free try (26 Dec)');
  ok((await badge('gold')) === 'none' && (await badge('dares')) === 'none', 'held-back packs are not on a customer\'s launcher');
  for (let i = 0; i < 3; i++) await tv.click('[data-host=addbot]');
  await pick('trivia');
  ok(/Free try/.test(await text()), 'the join screen says this is the free try');
  for (let i = 0; i < 10 && !(await H()).state; i++) { await tv.click('[data-host=start]', { timeout: 500 }).catch(() => {}); await tv.waitForTimeout(500); }
  ok(!!(await H()).state, 'the free try starts');
  // leaving straight away does not use it up
  await tv.evaluate(() => window.partyBack()); await tv.waitForTimeout(300); await tv.evaluate(() => window.partyBack()); await tv.waitForTimeout(900);
  if ((await H()).state) { await tv.evaluate(() => document.querySelector('[data-host=lobby]')?.click()); await tv.waitForTimeout(600); }
  if ((await H()).screen !== 'menu') { await tv.evaluate(() => window.partyBack()); await tv.waitForTimeout(600); }
  ok((await badge('trivia')) === 'try', 'leaving a game early does not use the free try');
  // a finished game does
  await pick('trivia'); for (let i = 0; i < 10 && !(await H()).state; i++) { await tv.click('[data-host=start]', { timeout: 500 }).catch(() => {}); await tv.waitForTimeout(500); }
  await tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')); h.state.phase = 'over'; h.state.round = (h.state.round || 0) + 5; h.state.deadline = 0; localStorage.setItem('pg-host', JSON.stringify(h)); });
  await tv.reload(); await tv.waitForTimeout(5000);
  for (let i = 0; i < 20 && (await H()).state; i++) { await tv.evaluate(() => document.querySelector('.ceremony')?.click()); await tv.waitForTimeout(900); await tv.evaluate(() => document.querySelector('.endcard[data-host=lobby]')?.click()); await tv.waitForTimeout(500); }
  if ((await H()).screen !== 'menu') { await tv.evaluate(() => window.partyBack()); await tv.waitForTimeout(600); }
  ok((await badge('trivia')) === 'lock', 'after a finished game the free try is used and the game locks (card: ' + (await badge('trivia')) + ')');
  await pick('trivia');
  const t = await text();
  ok(!!(await tv.$('.unlock')) && !(await H()).state, 'a locked game opens the unlock screen, not the game');
  ok([PRICES.pack, PRICES.bundle, PRICES.passNight].every(p => t.includes(money(p))), 'the unlock screen shows today\'s prices: ' + (t.match(/\$\d+\.\d\d/g) || []).join(' '));
  ok(PASS_ON_SALE || !/Party Pass/.test(t), 'the yearly Party Pass is not offered while it is off sale (13 Dec)');
  ok(!!(await tv.$('.unlock .qr')), 'and a code to scan');
  const fits = await tv.evaluate(() => { const p = document.querySelector('.unlockinfo'), r = p.getBoundingClientRect(); return [...p.querySelectorAll('h2, .introkick, .unlockways, .btn')].every(e => { const x = e.getBoundingClientRect(); return x.top >= r.top - 1 && x.bottom <= r.bottom + 1; }); });
  ok(fits, 'everything on the unlock screen fits its panel at 960×540 (pack name at the top, Back at the bottom)');
  ok((await badge('sound')) !== 'lock', 'the free games stay open');
  await ctx.close();
}
// ---- inside a store app ----
{
  const { ctx, tv, badge, pick, H, text } = await screen('&app=1');
  const launcher = await text();
  ok(!/\$\d/.test(launcher) && !/\bbuy\b|bought|pricing|price/i.test(launcher), 'store app: the launcher shows no price and no buying words');
  ok(/Link this screen/.test(launcher), 'store app: the launcher offers "Link this screen"');
  ok((await badge('blackjack')) === 'none', 'store app: Blackjack is left out (shelved 19 Dec)');
  await tv.evaluate(() => localStorage.setItem('pg-tried', JSON.stringify({ trivia: Date.now() }))); await tv.reload(); await tv.waitForSelector('.code'); await tv.waitForTimeout(800);
  await pick('trivia');
  const t = await text();
  ok(!!(await tv.$('.unlock')), 'store app: a locked game opens the link screen');
  ok(/Link this screen/.test(t) && !/\$\d/.test(t) && !/\bbuy\b|bought|pricing|price|purchase|couchcommotion\.com/i.test(t), 'store app: no price, no buying words, no web address on it: ' + t.slice(0, 140));
  const qr = await tv.evaluate(async () => (await import('./js/own.js')).accountUrl('gamenight', 'trivia'));
  ok(/applink=1/.test(qr) && !/want=|[?&]g=/.test(qr), 'store app: the code opens the account page in its link-only form');
  await ctx.close();
}
// ---- the website: the free try is said beside every price and way to buy (22 Dec) ----
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(); p.on('pageerror', e => errors.push('site ' + e.message));
  await p.goto(base + 'site/pricing.html'); await p.waitForSelector('#packs .pack');
  const miss = () => p.evaluate(() => [...document.querySelectorAll('.plan, .pack')].filter(c => { const x = c.querySelector('.price'); return x && x.textContent.trim() !== '$0' && !c.querySelector('.trynote'); }).map(c => c.querySelector('h3').textContent));
  ok(!(await miss()).length, 'pricing page: every price has the free try beside it ' + (await miss()).join(', '));
  ok(await p.isVisible('.trybar .btn') && !(await p.$('#later .trynote')), 'pricing page: "Try one now" shows, and packs not out yet promise no free try');
  await p.goto(base + 'site/index.html'); await p.waitForSelector('#homepacks .pack');
  ok(!(await miss()).length, 'home page: every pack price has the free try beside it');
  await ctx.close();
}
// ---- the account page (23 Dec): nobody is sold something that costs them more or gives them nothing ----
async function account(own, query = '') {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(); p.on('pageerror', e => errors.push('account ' + e.message));
  await p.addInitScript(() => { const jwt = [{ alg: 'HS256', typ: 'JWT' }, { sub: 'u', exp: 4e9 }].map(x => btoa(JSON.stringify(x)).replace(/=/g, '')).join('.') + '.x'; localStorage.setItem('party-night-account', JSON.stringify({ access_token: jwt, refresh_token: 'r', token_type: 'bearer', expires_in: 9e6, expires_at: 4e9, user: { id: 'u', email: 'pat@example.com' } })); });
  await ctx.route(/supabase\.co/, r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: JSON.stringify(/"action":"me"/.test(r.request().postData() || '') ? { email: 'pat@example.com', admin: false, packs: [], pass: false, tvs: [], maxScreens: 4, atOnce: 2, selling: true, ...own } : { ok: true }) }));
  await p.goto(base + 'site/account.html' + query); await p.waitForSelector('#gift');
  const r = { text: (await p.innerText('#acct')).replace(/\s+/g, ' '), bundle: !!(await p.$('[data-buy=bundle]:not([disabled])')), night: !!(await p.$('[data-buy=pass_night]:not([disabled])')), url: p.url() }; await ctx.close(); return r;
}
{
  const none = await account({}), one = await account({ packs: ['gamenight'] }), every = await account({ packs: ['gamenight', 'family', 'bignight'] }, '?bought=bundle'), app = await account({ packs: ['family'] }, '?applink=1');
  ok(none.bundle && none.night, 'account page: a new customer can buy the bundle and the weekend pass');
  ok(!one.bundle && one.text.includes(money(2 * PRICES.pack)), 'account page: an owner of one launch pack is not offered the bundle, which costs more than the two they lack');
  ok(!every.night && !every.bundle, 'account page: an owner of every pack is not sold a pass that adds nothing');
  ok(/One step left/.test(every.text) && !/bought=/.test(every.url), 'account page: after paying with no screen linked, it says how to link one, once');
  ok(!/\$\d|\bbuy\b|bought/i.test(app.text), 'account page from a store app: no price and no buying words');
}
console.log(notes.join('\n')); console.log(errors.length ? 'FAILED shop-e2e: ' + errors.join(' | ') : 'ok shop-e2e');
await b.close(); process.exit(errors.length ? 1 : 0);
