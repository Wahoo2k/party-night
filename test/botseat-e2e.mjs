// Bots in a real game (Tom, 22 Dec): three at most, out for games that have no use for them, back for the next one, and a
// person takes a bot's seat when the room is full. Run with the local server.
import { chromium, CHROME } from '../tools/pw.mjs';
import { freshCustomer, ownEverything, pickGame } from './_setup.mjs';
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
  await tv.click('.gfoot [data-host=menu]'); await tv.waitForTimeout(400); await pickGame(tv, 'whosaid'); await tv.waitForTimeout(400);
  ok((await host(tv)).players.length === 0 && !(await add()), 'none in Who Said That? either (Tom, 25 Dec)');
  if (process.env.SHOT) await tv.screenshot({ path: process.env.SHOT + '-out.png' });
  await tv.click('.gfoot [data-host=menu]'); await tv.waitForTimeout(400); await pickGame(tv, 'funny'); await tv.waitForTimeout(400);
  ok((await host(tv)).players.length === 3, 'they come back for the next game that fits');
  await ctx.close();
}
{ // Tom's own TV (linked to an admin account): bots in every game, more than three, extras wait out a smaller game
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await ownEverything(ctx);
  const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
  await tv.goto(base + 'tv.html'); await tv.waitForSelector('.gcard', { state: 'attached', timeout: 20000 });
  const add = () => tv.evaluate(() => { const x = document.querySelector('.gfoot [data-host=addbot]'); x?.click(); return !!x; });
  const back = async () => { await tv.click('.gfoot [data-host=menu]'); await tv.waitForTimeout(300); };
  const games = await tv.evaluate(async () => { const { GAMES } = await import('./js/games/index.js'); return Object.values(GAMES).map(G => ({ id: G.meta.id, max: G.meta.max, no: !!G.meta.noBots, side: !!G.meta.side })).filter(g => document.querySelector(`.gcard[data-game=${g.id}]`)); });
  const none = games.filter(g => g.no && !g.side), missed = [];
  await pickGame(tv, 'charades'); let n = 0; for (let i = 0; i < 6; i++) { if (await add()) n++; await tv.waitForTimeout(120); }
  ok(n === 6 && (await host(tv)).players.length === 6, `admin TV: six bots in a game customers get none in (${n})`);
  await back();
  for (const g of games.filter(g => !g.side)) { await pickGame(tv, g.id); const h = await host(tv); if (h.players.length !== Math.min(6, g.max) || h.players.length + (h.bench || []).length !== 6) missed.push(`${g.id} ${h.players.length}/${g.max}`); await back(); }
  ok(none.length >= 12 && !missed.length, `admin TV: the bots are in all ${games.length} games on the menu, ${none.length} of them without bots for customers ${missed}`);
  const side = games.find(g => g.side);
  if (side) {
    await pickGame(tv, side.id); await tv.evaluate(() => document.querySelector('[data-host=start]').click()); await tv.waitForTimeout(800);
    ok(Object.keys((await host(tv)).side?.hands || {}).length === 6, 'admin TV: bots hold secret missions in Pull It Off');
  }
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
