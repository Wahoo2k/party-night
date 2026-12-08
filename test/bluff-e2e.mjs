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
await tv.evaluate(() => document.querySelector('.gcard[data-game=bluff]').click()); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
const shots = {};
// A whole game: six facts with every card turned over takes several minutes (it used to stop after 200 polls, mid-game).
const until = Date.now() + 9 * 60000;
while (Date.now() < until) {
  const s = await st();
  if (s.phase === 'over') break;
  const key = s.phase + s.n;
  if (s.phase === 'write' && await me.$('#lf')) {
    if (!shots.w) { await tv.waitForTimeout(3500); await tv.screenshot({ path: 'test/b-tv-write.png' }); await me.screenshot({ path: 'test/b-write.png' }); shots.w = 1; }
    await me.fill('#lie', 'a tiny hat'); await me.click('#lf .btn');
  }
  if (s.phase === 'pick') {
    if (!shots.p) { await tv.waitForTimeout(3500); await tv.screenshot({ path: 'test/b-tv-pick.png' }); await me.screenshot({ path: 'test/b-pick.png' }); shots.p = 1; }
    const o = await me.$('[data-pick]'); if (o && !(await me.$('.opt.on'))) await o.click();
    const bet = await me.$('[data-bet="2"]'); if (bet && !(await me.$('[data-bet].btn:not(.ghost)'))) { await bet.click(); if (!shots.bet) { await tv.waitForTimeout(800); await me.screenshot({ path: 'test/b-bet.png' }); shots.bet = 1; } }
  }
  if (s.phase === 'reveal' && !shots.r && s.step >= 1) { await tv.screenshot({ path: 'test/b-tv-reveal-mid.png' }); shots.r = 1; }
  if (s.phase === 'scores' && s.n === 5 && !shots.fs) { await tv.waitForTimeout(3000); await tv.screenshot({ path: 'test/b-tv-final-scores.png' }); await me.screenshot({ path: 'test/b-final-scores.png' }); shots.fs = 1; }
  if (s.phase === 'scores') { if (!shots.s) { await tv.screenshot({ path: 'test/b-tv-reveal.png' }); await me.screenshot({ path: 'test/b-reveal.png' }); shots.s = 1; } await tv.click('[data-host=next]', { timeout: 5000 }).catch(() => {}); }
  await tv.waitForTimeout(700);
}
await tv.waitForTimeout(3000);
const s = await st();
console.log(s.phase, JSON.stringify(s.scores));
await tv.screenshot({ path: 'test/b-tv-over.png' });
console.log('bet shot', !!shots.bet, 'errors', errors);
if (errors.length || s.phase !== 'over' || !shots.bet) process.exitCode = 1;
await b.close();
