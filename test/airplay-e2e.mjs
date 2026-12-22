// AirPlay from the iPhone app: the TV page tells the app its room, the phone page joins it, and the app's remote drives
// the TV page by key presses. The app itself is stood in for here; test it for real on an iPhone and a TV.
// Usage: python3 tools/serve.py, then node test/airplay-e2e.mjs
import { chromium, CHROME } from '../tools/pw.mjs';
import { freshCustomer } from './_setup.mjs';
const base = process.env.BASE || 'http://localhost:8765/';
const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } console.log('ok', m); };
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
await freshCustomer(ctx);
await ctx.addInitScript(() => {
  window.__tv = []; window.__app = [];
  if (/tv\.html/.test(location.pathname)) window.webkit = { messageHandlers: { ccTv: { postMessage: m => window.__tv.push(m) } } };
  else window.ReactNativeWebView = { postMessage: m => window.__app.push(JSON.parse(m)) };
});
const errs = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1&app=ios-tv'); await tv.waitForSelector('.code');
await tv.waitForFunction(() => window.__tv.some(m => m.t === 'room'));
const code = await tv.evaluate(() => window.__tv.find(m => m.t === 'room').code);
ok(code === (await tv.textContent('.code')).trim(), 'the TV page tells the app its room');
const ph = await ctx.newPage(); ph.on('pageerror', e => errs.push('phone ' + e.message)); await ph.setViewportSize({ width: 390, height: 780 });
await ph.goto(base + 'play.html?local=1'); await ph.waitForSelector('#f');
await ph.evaluate(c => { window.ccTvOn(); window.ccTvRoom(c); }, code).catch(() => {});
await ph.waitForFunction(c => document.querySelector('#code')?.value === c, code);
ok(true, 'the phone page opens on that room');
await ph.fill('#name', 'Tom'); await ph.click('#join');
await tv.waitForFunction(() => JSON.parse(localStorage.getItem('pg-host')).players.length === 1);
ok(true, 'and joins it');
ok(await ph.evaluate(() => { window.__app = []; window.ccTvRoom('ZZZZ'); return window.__app[0].joined === false && !/ZZZZ/.test(location.href); }), 'a phone already in another room is not pulled out of it');
const key = k => tv.evaluate(k => window.ccKey(k), k);
const focus = () => tv.evaluate(() => document.activeElement?.dataset?.game || document.activeElement?.dataset?.host || document.activeElement?.tagName);
await tv.waitForTimeout(500); await key('ArrowDown'); const a = await focus(); await key('ArrowRight'); await tv.waitForTimeout(300); const c2 = await focus();
ok(a !== c2, `arrows move on the menu (${a} to ${c2})`);
await key('Enter'); await tv.waitForTimeout(900);
ok(await tv.$('[data-host=start]'), 'OK opens the game');
await key('Back'); await tv.waitForTimeout(600);
ok(!(await tv.$('[data-host=start]')), 'Back returns to the menu');
// A game this phone was hosting unseen hands over: the hidden host stops.
ok(await ph.evaluate(() => { const f = document.createElement('iframe'); f.id = 'pghost'; document.body.append(f); window.ccTvOn(); return !document.getElementById('pghost'); }), 'a phone that was hosting lets go when the TV takes over');
ok(!errs.length, 'no page errors ' + errs.join(' | '));
await b.close();
