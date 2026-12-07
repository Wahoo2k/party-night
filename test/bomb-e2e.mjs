import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { ownEverything } from './_setup.mjs';
const base = 'http://localhost:8765/';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); await ownEverything(ctx);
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
await tv.evaluate(() => document.querySelector('.gcard[data-game=bomb]').click()); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
const shots = {};
for (let i = 0; i < 400; i++) {
  const s = await st();
  if (s.phase === 'over') break;
  try {
    if (s.phase === 'brief') { if (!shots.b) { await tv.waitForTimeout(1500); await tv.screenshot({ path: 'test/bs-tv.png' }); await me.screenshot({ path: 'test/bs-phone.png' }); shots.b = 1; } await tv.click('[data-host=next]', { timeout: 800 }); }
    else if (await me.$('[data-cut]')) { await me.screenshot({ path: 'test/bs-cutter.png' }); shots.c = 1; await me.click('[data-cut] >> nth=' + s.bomb.answer, { timeout: 1500 }); }
  } catch (e) { }
  if (s.phase === 'result') { if (!shots.r) { await tv.waitForTimeout(1200); await tv.screenshot({ path: 'test/bs-tv-result.png' }); shots.r = 1; } await tv.click('[data-host=next]', { timeout: 800 }).catch(() => {}); }
  await tv.waitForTimeout(400);
}
const s = await st(); console.log(s.phase, Object.keys(shots), JSON.stringify(s.scores), 'errors', errors);
await b.close();










