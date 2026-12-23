import { chromium, CHROME } from '../tools/pw.mjs';
const base = process.env.BASE || 'http://localhost:8765/';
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
for (let i = 0; i < 2; i++) await tv.click('[data-host=addbot]');
await tv.evaluate(() => document.querySelector('.gcard[data-game=trivia]').click()); await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).state);
const shots = {};
const shot = async (k, both = true) => { if (shots[k]) return; shots[k] = 1; await tv.screenshot({ path: `test/t-tv-${k}.png` }); if (both) await me.screenshot({ path: `test/t-${k}.png` }); };
// On a busy computer the time can run out between seeing the box and typing in it: that is a missed answer, not a failure.
const answer = async t => { try { await me.fill('#ans', t, { timeout: 3000 }); await me.click('#tf .btn', { timeout: 3000 }); } catch { } };
for (let i = 0; i < 2000; i++) {
  const s = await st();
  if (s.phase === 'over') break;
  if (s.phase === 'pick') { await tv.waitForTimeout(shots.pick ? 0 : 3500); await shot('pick', false); const t = await me.$('.panel:not(.listening) [data-tile]'); /* the values show dimmed while the host talks (10 Dec) */ if (t) { await me.screenshot({ path: 'test/t-pickphone.png' }); await t.click(); } }
  if (s.phase === 'read') await shot('read');
  if (s.phase === 'buzz') { const bz = await me.$('[data-buzz]:not([disabled])'); if (bz) { await shot('buzz'); await bz.dispatchEvent('pointerdown'); } }
  if (s.phase === 'answer' && await me.$('#tf')) { await shot('answer'); await answer('Paris'); }
  if (s.phase === 'every' && await me.$('#tf')) { await tv.waitForTimeout(1500); await shot('every'); await answer('Paris'); }
  if (s.phase === 'reveal') { await shot(s.everyRes ? 'everyreveal' : 'reveal', !!s.everyRes); await tv.click('[data-host=next]').catch(() => {}); }
  if (s.phase === 'finalAnswer' && await me.$('#tf')) { await tv.waitForTimeout(2500); await shot('fanswer'); await answer('France'); }
  if (s.phase === 'finalBet' && await me.$('#fw')) { await shot('fbet'); await me.click('[data-betset]'); await me.click('#fw button[type=submit]'); }
  if (s.phase === 'finalReveal' && !shots.freveal) { await tv.waitForTimeout(6000); await shot('freveal', false); }
  if (s.phase === 'finalReveal') { await tv.waitForTimeout(500); }
  await tv.waitForTimeout(350);
}
await tv.waitForTimeout(3500);
const s = await st(); console.log(s.phase, JSON.stringify(s.scores));
await tv.screenshot({ path: 'test/t-tv-over.png' });
console.log('seen', Object.keys(shots).join(' '));
for (const k of ['pick', 'every', 'everyreveal', 'fanswer', 'fbet']) if (!shots[k]) errors.push('never saw ' + k);
console.log('errors', errors);
await b.close();
process.exit(errors.length ? 1 : 0);
