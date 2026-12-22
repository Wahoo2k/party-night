// Bots in a real game (Tom, 22 Dec): three at most, out for games that have no use for them, back for the next one, and a
// person takes a bot's seat when the room is full. Run with the local server.
import { chromium, CHROME } from '../tools/pw.mjs';
import { freshCustomer, pickGame } from './_setup.mjs';
const base = (process.env.BASE || 'http://localhost:8765/');
const b = await chromium.launch({ executablePath: CHROME });
const errors = [], ok = (c, m) => { if (c) console.log('ok: ' + m); else errors.push(m); };
const host = p => p.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
{ // a customer's TV
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await freshCustomer(ctx);
  const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
  await tv.goto(base + 'tv.html'); await tv.waitForSelector('.gcard', { state: 'attached', timeout: 20000 });
  const add = () => tv.evaluate(() => { const x = document.querySelector('.gfoot [data-host=addbot]'); x?.click(); return !!x; });
  await pickGame(tv, 'funny'); let n = 0; for (let i = 0; i < 6; i++) { if (await add()) n++; await tv.waitForTimeout(150); }
  const h = await host(tv);
  ok(n === 3 && h.players.length === 3 && h.players.every(p => /^Bot /.test(p.name)), `three bots, all called Bot (${n}, ${h.players.map(p => p.name)})`);
  if (process.env.SHOT) await tv.waitForTimeout(6000), await tv.screenshot({ path: process.env.SHOT + '-three.png' });
  await tv.click('.gfoot [data-host=menu]'); await tv.waitForTimeout(400); await pickGame(tv, 'charades'); await tv.waitForTimeout(400);
  ok((await host(tv)).players.length === 0 && !(await add()), 'no bots, and no button, where a bot has no place');
  ok(/Bots sit this one out/.test(await tv.textContent('.gfoot')), 'the lobby says why');
  if (process.env.SHOT) await tv.screenshot({ path: process.env.SHOT + '-out.png' });
  await tv.click('.gfoot [data-host=menu]'); await tv.waitForTimeout(400); await pickGame(tv, 'funny'); await tv.waitForTimeout(400);
  ok((await host(tv)).players.length === 3, 'they come back for the next game that fits');
  await ctx.close();
}
{ // a full room: a person joining takes a bot's seat
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
  await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code', { state: 'attached' }); await pickGame(tv, 'funny');
  for (let i = 0; i < 20; i++) { await tv.evaluate(() => document.querySelector('.gfoot [data-host=addbot]')?.click()); await tv.waitForTimeout(60); }
  const full = (await host(tv)).players.length;
  await tv.goto('about:blank'); await tv.goto(base + 'play.html'); await tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')); h.players.forEach(p => delete p.test); localStorage.setItem('pg-host', JSON.stringify(h)); });
  await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code', { state: 'attached' }); const code = (await host(tv)).code;
  const p = await ctx.newPage(); await p.goto(base + 'play.html?local=1'); await p.fill('#code', code); await p.fill('#name', 'Ann'); await p.click('#join'); await tv.waitForTimeout(2500);
  const h = await host(tv);
  ok(h.players.length === full && h.players.some(x => x.name === 'Ann') && !h.audience.length, `a person takes a bot's seat in a full room (${full} seats)`);
}
await b.close();
if (errors.length) { console.error('FAILED\n' + errors.join('\n')); process.exit(1); }
console.log('bot seats ok');
