// The TV menu on a touch screen (25 Dec, Tom's iPad): a swipe reaches the packs below the first rows, a sideways swipe
// moves one row, letting go does not open a game, and a tap still does. Local server on :8765.
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything, freshCustomer } from './_setup.mjs';
const base = process.env.BASE || 'http://localhost:8765/', out = process.argv[2];
const b = await chromium.launch({ executablePath: CHROME }); let bad = 0;
const ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) bad++; };
for (const [name, setup, w, h] of [['admin iPad', ownEverything, 1180, 820], ['customer iPad', freshCustomer, 1180, 820], ['iPad upright', freshCustomer, 820, 1180], ['iPad Pro', ownEverything, 1366, 1024]].filter(x => !process.env.ONLY || x[0] === process.env.ONLY)) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true }); await setup(ctx);
  const tv = await ctx.newPage(), errs = []; tv.on('pageerror', e => errs.push(e.message));
  await tv.goto(base + 'tv.html?local=1&nosting'); await tv.waitForSelector('.gcard', { state: 'attached' }); await tv.waitForTimeout(6000);
  // A room that has played eight games, so one row is wider than the screen.
  await tv.evaluate(() => document.querySelector('[data-host=addbot]').click()); await tv.waitForTimeout(1000);
  await tv.evaluate(() => { const o = JSON.parse(localStorage.getItem('pg-host')); o.played = { spin: 4, fib: 3, trivia: 2, straight: 2, funny: 1, potato: 1, crowd: 1, pindrop: 1 }; localStorage.setItem('pg-host', JSON.stringify(o)); });
  await tv.reload(); await tv.waitForSelector('.gcard', { state: 'attached' }); await tv.waitForTimeout(6000);
  const cdp = await ctx.newCDPSession(tv), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const swipe = async (x, y, dx, dy, hold = 0) => { await touch('touchStart', x, y); for (let i = 1; i <= 10; i++) { await touch('touchMove', x + dx * i / 10, y + dy * i / 10); await tv.waitForTimeout(16); } await tv.waitForTimeout(hold); await touch('touchEnd'); await tv.waitForTimeout(700); };
  const st = () => tv.evaluate(() => { const g = document.querySelector('#grows').getBoundingClientRect(), rows = [...document.querySelectorAll('.grow')]; return { seen: rows.filter(r => { const q = r.getBoundingClientRect(); return q.top >= g.top - 5 && q.bottom <= g.bottom + 40; }).map(r => r.dataset.row), all: rows.map(r => r.dataset.row), menu: !!document.querySelector('.hub'), g: { x: g.x, y: g.y, w: g.width, h: g.height } }; });
  { const g = (await st()).g; for (let i = 0; i < 6; i++) await swipe(g.x + g.w / 2, g.y + g.h * .2, 0, g.h * .5); }   // the menu opens at the chosen game: start from the top
  const s0 = await st(), { x, y, w: gw, h: gh } = s0.g, seen = new Set(s0.seen);
  for (let i = 0; i < 22; i++) { await swipe(x + gw / 2, y + gh * .8, 0, -gh * .3, 150); (await st()).seen.forEach(r => seen.add(r)); if (out && i === 1) await tv.screenshot({ path: `${out}/${name.replace(/ /g, '-')}-swiped.png` }); }
  const s1 = await st();
  ok(s1.menu, `${name}: still on the menu after swiping`);
  ok(s1.seen.includes(s1.all.at(-1)), `${name}: the last of ${s1.all.length} rows is reached`);
  ok(s1.all.every(r => seen.has(r)), `${name}: every row was in view on the way (${s1.all.filter(r => !seen.has(r)).join(',') || 'none missed'})`);
  if (out) await tv.screenshot({ path: `${out}/${name.replace(/ /g, '-')}-bottom.png` });
  for (let i = 0; i < 16; i++) await swipe(x + gw / 2, y + gh * .3, 0, gh * .5);
  ok((await st()).seen.includes(s0.all[0]), `${name}: back up to the first row`);
  const side = await tv.evaluate(() => { const g = document.querySelector('#grows').getBoundingClientRect(); const r = [...document.querySelectorAll('.rail')].find(r => r.children.length > 6 && r.getBoundingClientRect().bottom < g.bottom + 20); if (!r) return null; r.id = 'tst'; const q = r.getBoundingClientRect(); return { y: q.top + q.height / 2 }; });
  ok(!!side, `${name}: a row wider than the screen to try`);
  if (side) { await swipe(x + gw * .8, side.y, -gw * .5, 4); ok(await tv.evaluate(() => (document.querySelector('#tst')._x || 0) > 50) && (await st()).menu, `${name}: a sideways swipe moves a row`); }
  const c = await tv.evaluate(() => { const g = document.querySelector('#grows').getBoundingClientRect(); const q = [...document.querySelectorAll('.gcard[data-game]')].map(c => c.getBoundingClientRect()).find(q => q.left > g.left + g.width * .3 && q.right < g.right - g.width * .2 && q.top > g.top && q.bottom < g.bottom); return [q.left + q.width / 2, q.top + q.height / 2]; });
  if (process.env.WHY) await tv.evaluate(([x, y]) => { for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click']) addEventListener(t, e => console.log(t, Math.round(e.clientX - x), Math.round(e.clientY - y), e.target.closest?.('button,.railarrow')?.outerHTML.slice(0, 90)), true); }, c), tv.on('console', m => console.log('   ', m.text()));
  await tv.waitForTimeout(1200); await tv.touchscreen.tap(...c); await tv.waitForFunction(() => !document.querySelector('.hub'), null, { timeout: 5000 }).catch(() => {});
  ok(!(await st().catch(() => ({ menu: false }))).menu, `${name}: a tap opens the game`);
  ok(!errs.length, `${name}: no page errors ${errs.join(' | ')}`); await ctx.close();
}
await b.close(); process.exit(bad ? 1 : 0);
