// The App Store iPhone app's half of play.html: the app asks for the code and the name, the page joins with them, tells the
// app its room, and hands back to the app when the player leaves. No join form and no hosting inside the app.
// The app is stood in for here. Usage: python3 tools/serve.py, then node test/iphoneapp-e2e.mjs
import { chromium, CHROME } from '../tools/pw.mjs';
import { freshCustomer } from './_setup.mjs';
const base = process.env.BASE || 'http://localhost:8765/';
const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } console.log('ok', m); };
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
await freshCustomer(ctx);
const errs = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const phone = async (name, url) => {
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('phone ' + e.message)); await p.setViewportSize({ width: 390, height: 780 });
  await p.addInitScript(n => { if (window.top !== window) return; window.__app = []; window.ReactNativeWebView = { postMessage: m => window.__app.push(JSON.parse(m)) }; window.ccApp = { controller: 1, name: n }; }, name);
  await p.goto(base + url); return p;
};
const said = (p, t) => p.waitForFunction(t => window.__app.find(m => m.t === t), t, { timeout: 15000 }).then(h => h.jsonValue());
const p = await phone('Tom', `play.html?local=1&code=${code}`);
const r = await said(p, 'room'); ok(r.code === code && r.name === 'Tom', 'joins with the app\'s name and tells the app its room');
await tv.waitForFunction(() => JSON.parse(localStorage.getItem('pg-host')).players.length === 1); ok(true, 'the TV has the player');
await p.waitForSelector('#leave'); await p.click('#leave');
const h = await said(p, 'home'); ok(h.left === true && !(await p.$('#f')), 'leaving goes back to the app, not to the page\'s join form');
const rude = await phone('sh1t', `play.html?local=1&code=${code}`); ok(/family-friendly/.test((await said(rude, 'home')).note), 'a rude name goes back with a reason');
const none = await phone('Ana', 'play.html?local=1&host=1'); await said(none, 'home'); ok(!(await none.$('#hosthere, #pghost')), 'no hosting inside the app');
await none.evaluate(() => localStorage.setItem('pg-phonehost', '1')); await none.reload(); await said(none, 'home'); ok(!(await none.$('#pghost')), 'not even after a phone that used to host');
// The TV's picture on the phone never shows a price inside a store app.
const lock = await ctx.newPage(); await lock.goto(base + `watch.html?local=1&code=${code}&embed=1&app=ios`);
await tv.evaluate(() => { const el = document.querySelector('#app'); el.innerHTML = '<div class="lobby gather unlock"><b>$11.99</b></div>'; });
await lock.waitForFunction(() => /choosing a game/.test(document.querySelector('#app').textContent), null, { timeout: 15000 });
ok(!(await lock.textContent('#app')).includes('$'), 'the TV picture leaves out the price screen');
ok(!errs.length, 'no page errors ' + errs.join(' | '));
await b.close();
