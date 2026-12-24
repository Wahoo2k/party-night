// Line Up on a TV with a real phone: move cards with the arrows, lock in, watch the order turn over, get scored.
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything } from './_setup.mjs';
import { SETS } from '../js/games/lineup.js';
const base = (process.env.BASE || 'http://localhost:8765/'), errs = [], out = process.argv[2];
const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); await ownEverything(ctx); const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push('tv ' + e.message));
await tv.goto(base + 'tv.html?local=1&lite=1'); await tv.waitForSelector('.code'); const code = (await tv.textContent('.code')).trim();
for (let i = 0; i < 3; i++) await tv.click('[data-host=addbot]');
const ph = await ctx.newPage(); await ph.setViewportSize({ width: 390, height: 800 }); ph.on('pageerror', e => errs.push('phone ' + e.message));
await ph.goto(base + 'play.html?local=1'); await ph.fill('#code', code); await ph.fill('#name', 'Tom'); await ph.click('#join'); await tv.waitForTimeout(500);
await tv.evaluate(() => document.querySelector('.gcard[data-game=lineup]').click()); await tv.waitForTimeout(700);
await tv.click('[data-host=start]'); await tv.waitForTimeout(500); if (await tv.$('[data-host=start]')) await tv.click('[data-host=start]');
const st = () => tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')), s = h.state, me = h.players.find(p => p.name === 'Tom').pid; return s ? { ph: s.phase, set: s.order[s.i], score: s.scores[me], settled: s.settled, line: s.lines[me] } : null; });
await ph.waitForSelector('.lulist', { timeout: 20000 }); await tv.waitForTimeout(3000);
if (out) await tv.screenshot({ path: out + '-order.png' });
// Someone else locking in redraws this phone; the card must stay put (22 Dec, flag 209: it went blank and faded in each time),
// and "Your move" must survive the arrows.
const blink = await ph.evaluate(async () => {
  const app = document.querySelector('#app'); let draws = 0, low = 1; const mo = new MutationObserver(() => draws++); mo.observe(app, { childList: true });
  const t0 = performance.now(); while (performance.now() - t0 < 14000 && draws < 2) { await new Promise(r => requestAnimationFrame(r)); if (draws) low = Math.min(low, +getComputedStyle(app.firstElementChild).opacity); }
  mo.disconnect(); return { draws, low };
});
await ph.click('[data-down="0"]'); await ph.waitForTimeout(200); const barStays = !!(await ph.$('.actbar'));
if (!blink.draws || blink.low < 1 || !barStays) errs.push('phone flashes: ' + JSON.stringify({ blink, barStays }));
const truth = SETS[(await st()).set][1].map(x => x[0]);
// sort the phone's list into the true order using only the up arrows (a simple insertion sort, as a person would)
for (let want = 0; want < 5; want++) {
  for (let guard = 0; guard < 6; guard++) {
    const names = await ph.$$eval('.luitem b', els => els.map(e => e.textContent));
    const at = names.indexOf(truth[want]); if (at === want) break;
    await ph.click(`[data-up="${at}"]`);
  }
}
if (out) await ph.screenshot({ path: out + '-phone.png' });
await ph.click('#lulock');
await ph.waitForSelector('[data-star]'); if (out) await ph.screenshot({ path: out + '-star.png' }); await ph.click('.starpick [data-star]:nth-child(3)');   // the middle one, surest of it
let t0 = Date.now(); while ((await st()).ph !== 'reveal' && Date.now() - t0 < 50000) await tv.waitForTimeout(100);
const mine = (await st()).line;
await tv.waitForTimeout(3000); if (out) await tv.screenshot({ path: out + '-mid.png' });
t0 = Date.now(); while (!(await st()).settled && Date.now() - t0 < 20000) await tv.waitForTimeout(100);
await tv.waitForTimeout(900); if (out) await tv.screenshot({ path: out + '-end.png' });
const end = await st(); const phoneSays = await ph.evaluate(() => document.querySelector('#app').innerText.replace(/\s+/g, ' ').slice(0, 140));
const tiles = await tv.evaluate(() => [...document.querySelectorAll('.luline .tstile b')].map(e => e.textContent));
// the final round, The Long Line: skip to it, pick a gap, change it, lock it with a second tap, and watch it land
const fs = () => tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')), s = h.state, me = h.players.find(p => p.name === 'Tom').pid; return { ph: s.phase, k: s.fin?.k, settled: s.settled, score: s.scores[me], pick: s.fin?.picks[me], gap: s.result?.gap ?? s.fin?.line.filter(x => x < s.fin.queue[s.fin.k]).length }; });
t0 = Date.now(); while (!/^final/.test((await fs()).ph) && Date.now() - t0 < 60000) { await tv.evaluate(() => document.querySelector('.stage [data-host=next]')?.click()); await tv.waitForTimeout(400); }
await ph.waitForSelector('[data-gap]', { timeout: 20000 }); const f0 = await fs(), wrong = f0.gap ? 0 : 2;
await ph.click(`[data-gap="${wrong}"]`); await ph.click(`[data-gap="${f0.gap}"]`); const early = (await fs()).pick; await ph.click(`[data-gap="${f0.gap}"]`);
t0 = Date.now(); while (!((await fs()).ph === 'finalReveal' && (await fs()).settled) && Date.now() - t0 < 50000) await tv.waitForTimeout(150);
await tv.waitForTimeout(700); if (out) await tv.screenshot({ path: out + '-final.png' });
const f1 = await fs(), gapSays = await ph.evaluate(() => document.querySelector('#app').innerText.replace(/\s+/g, ' ')), rows = await tv.$$eval('.llrow', e => e.length);
const finOk = early == null && f1.score === f0.score + 300 && /Right! \+300/i.test(gapSays) && rows === 3; if (!finOk) console.log('final', JSON.stringify({ f0, f1, early, rows, gapSays: gapSays.slice(0, 160) }));
const ok = finOk && JSON.stringify(mine) === '[0,1,2,3,4]' && end.score === 1700 && JSON.stringify(tiles) === JSON.stringify(truth) && /Perfect line/.test(phoneSays) && !errs.length;
console.log(ok ? 'ok lineup-e2e' : 'FAIL', JSON.stringify({ mine, score: end.score, tiles: tiles.length, phoneSays, errs }));
await b.close(); process.exit(ok ? 0 : 1);
