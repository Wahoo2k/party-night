import { chromium, CHROME } from '../tools/pw.mjs';
const base = (process.env.BASE || 'http://localhost:8765/');
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const errors = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const me = await ctx.newPage(); me.on('pageerror', e => errors.push('me ' + e.message));
await me.setViewportSize({ width: 390, height: 844 });
await me.goto(base + 'play.html?local=1'); await me.fill('#code', code); await me.fill('#name', 'Tom'); await me.click('#join');
await me.waitForSelector("text=You're in");
for (let i = 0; i < 3; i++) await tv.click('[data-host=addbot]');
await tv.evaluate(() => document.querySelector('.gcard[data-game=shade]').click()); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
const shots = {};
for (let i = 0; i < 400; i++) {
  const s = await st();
  if (s.phase === 'over') break;
  try {
    if (await me.$('#shgo:not([disabled])')) {   // the color wheel: tap it, then lock it in
      const w = await (await me.$('#shw')).boundingBox(); await me.mouse.click(w.x + w.width * 0.7, w.y + w.height * 0.4);
      if (!shots.p) { await me.screenshot({ path: 'test/sh-pick.png' }); shots.p = 1; } await me.click('#shgo', { timeout: 1500 }); shots.locked = (shots.locked || 0) + 1;
    }
  } catch (e) { }
  if (s.phase === 'reveal' && !shots.t) { await tv.waitForTimeout(1200); await tv.screenshot({ path: 'test/sh-tv.png' }); shots.t = 1; }
  if (s.phase === 'reveal' || s.phase === 'look') await tv.click('[data-host=next]', { timeout: 800 }).catch(() => {});
  await tv.waitForTimeout(400);
}
const s = await st(); console.log(s.phase, Object.keys(shots), JSON.stringify(s.scores), 'errors', errors);
await b.close();
if (s.phase !== 'over' || !(shots.locked >= 4) || errors.length) process.exit(1);







