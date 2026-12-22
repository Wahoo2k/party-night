import { chromium, CHROME } from '../tools/pw.mjs';
const base = (process.env.BASE || 'http://localhost:8765/');
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 1280, height: 760 } });
const errors = [];
const tv = await ctx.newPage(); tv.on('pageerror', e => errors.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
await tv.evaluate(() => localStorage.clear()); await tv.reload(); await tv.waitForSelector('.code');
const code = (await tv.textContent('.code')).trim();
const me = await ctx.newPage(); me.on('pageerror', e => errors.push('me ' + e.message));
await me.setViewportSize({ width: 390, height: 760 });
await me.goto(base + 'play.html?local=1'); await me.fill('#code', code); await me.fill('#name', 'Tom'); await me.click('#join');
await me.waitForSelector("text=You're in");
for (let i = 0; i < 3; i++) await tv.click('[data-host=addbot]');
await tv.evaluate(() => document.querySelector('.gcard[data-game=whosaid]').click()); await tv.click('[data-host=start]');
await me.waitForSelector('#af'); await tv.waitForTimeout(3500);
await me.screenshot({ path: 'test/w-answer.png' }); await tv.screenshot({ path: 'test/w-tv-answer.png' });
await me.fill('#a0', 'Grilled cheese'); await me.fill('#a1', 'Fly fishing'); await me.click('#af .btn');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
const shots = {};
for (let i = 0; i < 150; i++) {
  const s = await st();
  if (s.phase === 'over') break;
  if (s.phase === 'guess') {
    if (!shots.g) { await tv.waitForTimeout(2500); await tv.screenshot({ path: 'test/w-tv-guess.png' }); await me.screenshot({ path: 'test/w-guess.png' }); shots.g = 1; }
    // Double down on the first guess with a real tap (22 Dec): the TV calls it, and the phone says it is played.
    if (!shots.d && !(await me.$('.opt.on')) && await me.$('[data-twopen=down]')) { shots.d = 1; await me.click('[data-twopen=down]'); await me.click('[data-tw=down]'); await me.waitForSelector('.twused'); await tv.waitForSelector('.twban.call'); await tv.waitForTimeout(2200); await tv.screenshot({ path: 'test/w-tv-double.png' }); if (Object.keys((await st()).tw.use).length < 1) errors.push('double down not taken'); }
    const o = await me.$('[data-who]'); if (o && !(await me.$('.opt.on'))) await o.click();
  }
  if (s.phase === 'reveal') { if (!shots.r) { await tv.waitForTimeout(1200); await tv.screenshot({ path: 'test/w-tv-reveal.png' }); shots.r = 1; } await tv.click('[data-host=next]'); }
  await tv.waitForTimeout(600);
}
await tv.waitForTimeout(3500);
const s = await st(); console.log(s.phase, s.items.length, JSON.stringify(s.scores));
await tv.screenshot({ path: 'test/w-tv-over.png' });
console.log('errors', errors);
await b.close();
