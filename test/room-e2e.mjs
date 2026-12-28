// What a room promises (27 Dec 2026 review):
//   1. the phone page and the far-away screen run our own script files and nothing else;
//   2. a phone listens to one TV for as long as it is in a room, and finds it again after the TV reloads;
//   3. a TV seats its players and 100 watchers, and takes only ids that phones make for themselves;
//   4. the picture sent to far-away screens leaves out the code for the TV's owner.
// Local server on :8765 (or BASE=…): node test/room-e2e.mjs
import { chromium, CHROME } from '../tools/pw.mjs';
import { freshCustomer } from './_setup.mjs';
import { CHANNEL_PREFIX } from '../js/config.js';
const base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME });
let bad = 0; const ok = (name, good, more = '') => { if (!good) bad++; console.log(good ? '  ok' : '  FAILED', name, good ? '' : more); };
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); await freshCustomer(ctx);
const problems = [], tab = async (path, who, c = ctx) => { const p = await c.newPage(); p.on('pageerror', e => problems.push(who + ' ' + e.message)); await p.goto(base + path); return p; };
const listen = (page, name) => page.evaluate(n => { window.bc?.close(); window.bc = new BroadcastChannel(n); window.seen = []; bc.onmessage = e => window.seen.push(e.data); }, CHANNEL_PREFIX + name);

for (const page of ['play.html?local=1', 'watch.html?local=1']) {   // 1
  const p = await tab(page, page); await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = '<img src="nothing-here.png" onerror="window.__ran = 1">'; document.body.append(d); }); await p.waitForTimeout(700);
  ok(page.split('?')[0] + ' runs only our own files', !(await p.evaluate(() => window.__ran))); await p.close();
}
const tv = await tab('tv.html?local=1', 'tv'); await tv.waitForSelector('.code'); await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim(), host = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host'))), other = await tab('robots.txt', 'other'); await listen(other, code);
let phone;
{ // 2
  const p = phone = await tab('play.html?local=1', 'Ann'); await p.setViewportSize({ width: 390, height: 844 }); await p.fill('#code', code); await p.fill('#name', 'Ann'); await p.click('#join'); await p.waitForSelector("text=You're in"); await p.waitForTimeout(500);
  const to = await other.evaluate(() => window.seen.find(m => m.t === 'hello').pid);
  await other.evaluate(async to => {
    const view = { phase: 'lobby', game: 'SECOND TV', players: ['SECOND TV'], me: 'Ann' }; bc.postMessage({ t: 'view', to, view });
    const { newKeys, sharedKey, seal } = await import('/js/secure.js'), k = await newKeys(), pub = window.seen.find(m => m.t === 'hello' && m.pub).pub;
    bc.postMessage({ t: 'view', to, hpub: k.pub, enc: await seal(await sharedKey(k.priv, pub), { n: Date.now() * 10, view }) });
  }, to);
  let took = false; for (let i = 0; i < 8; i++) { if (/SECOND TV/.test(await p.textContent('#app'))) took = true; await p.waitForTimeout(60); } ok('a phone listens to one TV', !took);
  await tv.reload(); await tv.waitForSelector('.gcard', { state: 'attached' }); await tv.waitForTimeout(800); await tv.evaluate(() => document.querySelector('.gcard[data-game=bluff]').click());
  ok('and finds it again after the TV reloads', await p.waitForFunction(() => /Game: Nice Try/.test(document.querySelector('#app').textContent), null, { timeout: 15000 }).then(() => true, () => false), (await p.textContent('#app')).slice(0, 120));
}
{ // 2, a new room code
  const p = phone; await other.evaluate(() => bc.postMessage({ t: 'move', code: 'ZZZZ' })); await p.waitForTimeout(1500);
  ok('only its own TV can move it to another room', (await p.textContent('#status')).includes(code), await p.textContent('#status'));
  await tv.evaluate(async () => { for (const h of ['menu', 'settings', 'set:room', 'newcode']) { document.querySelector(`[data-host="${h}"]`)?.click(); await new Promise(r => setTimeout(r, 250)); } });
  await tv.waitForFunction(c => JSON.parse(localStorage.getItem('pg-host')).code !== c, code); const next = (await host()).code;
  ok('and does when the TV changes its code', await p.waitForFunction(c => document.querySelector('#status').textContent.includes(c) && /You're in/.test(document.querySelector('#app').textContent), next, { timeout: 15000 }).then(() => true, () => false), next + ' ' + await p.textContent('#status'));
  await listen(other, next);
}
{ // 3
  const n = (await host()).players.length; await other.evaluate(() => ['bot-1', 'a b', ''].forEach(pid => bc.postMessage({ t: 'hello', pid, name: 'Odd' }))); await tv.waitForTimeout(600); ok('only a phone\'s own kind of id takes a seat', (await host()).players.length === n);
  await other.evaluate(() => { for (let i = 0; i < 300; i++) bc.postMessage({ t: 'hello', pid: 'guest' + i, name: 'G' + i }); }); await tv.waitForFunction(() => JSON.parse(localStorage.getItem('pg-host')).audience?.length >= 100, null, { timeout: 40000 }).catch(() => {}); await tv.waitForTimeout(2500);
  const h = await host(); ok('a full house is 100 watchers', h.audience.length === 100, `${h.audience.length} watching, ${h.players.length} playing`);
}
{ // 4
  const c = await b.newContext({ viewport: { width: 1280, height: 800 } }); await freshCustomer(c); const t = await tab('tv.html?local=1&shop', 'shop', c); await t.waitForSelector('.gcard', { state: 'attached' });
  await t.evaluate(() => localStorage.setItem('pg-tried', JSON.stringify({ bluff: 1 }))); await t.reload(); await t.waitForSelector('.gcard', { state: 'attached' });
  await t.evaluate(() => document.querySelector('.gcard[data-game=bluff]').click()); await t.waitForSelector('.unlock .qr svg');
  const away = await tab('robots.txt', 'away', c); await listen(away, await t.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).code) + '-tv'); await away.evaluate(() => bc.postMessage({ t: 'watch', pid: 'far', need: true }));
  const html = await away.waitForFunction(() => window.seen.filter(m => m.t === 'screen' && /unlock/.test(m.html)).at(-1)?.html, null, { timeout: 8000 }).then(x => x.jsonValue(), () => '');
  ok('far-away screens see the page without the owner\'s code', html && /class="qr/.test(html) && !/class="qr[^"]*">\s*<(?!\/)/.test(html), `picture ${html.length} long`);
}
console.log('page errors', problems.length ? problems : 'none'); await b.close(); console.log(bad ? bad + ' FAILED' : 'ok room'); process.exit(bad ? 1 : 0);
