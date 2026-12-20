// Back after time away (20 Dec): the TV app in the background, or the TV off, for a while brings the menu back, with a
// fresh copy of the page. A short break mid-game changes nothing. A finished game left alone goes back to the menu.
import { chromium, CHROME } from '../tools/pw.mjs';
const base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME }), cx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const errs = []; const tv = await cx.newPage(); tv.on('pageerror', e => errs.push(e.message));
const MIN = 60e3;
const hostNow = () => tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')));
// The TV app's pause and resume, with the clock moved on by `ms` in between.
const away = async ms => {
  const loads = []; const onLoad = () => loads.push(1); tv.on('load', onLoad);
  await tv.evaluate(ms => { window.partyHush(true); const real = Date.now, skew = ms; Date.now = () => real() + skew; window.partyHush(false); }, ms);
  await tv.waitForTimeout(2500); tv.off('load', onLoad); return loads.length > 0;
};
const startGame = async () => {
  await tv.evaluate(() => document.querySelector('.gcard[data-game=funny]').click()); await tv.waitForTimeout(400);
  await tv.click('[data-host=start]'); await tv.waitForSelector('.intro', { timeout: 12000 }); await tv.waitForTimeout(900);
  await tv.keyboard.press('Enter'); await tv.waitForFunction(() => !!window.__st(), null, { timeout: 15000 });
};
await tv.goto(base + 'tv.html?local=1&intro=1&nointro=1'); await tv.waitForSelector('.gcard'); for (let i = 0; i < 3; i++) await tv.click('[data-host=addbot]');
const ph = await cx.newPage(), code = (await hostNow()).code;
await ph.goto(base + 'play.html?local=1'); await ph.fill('#code', code); await ph.fill('#name', 'Ann'); await ph.click('#join'); await tv.waitForTimeout(800);

// 1. A game in progress, away 20 minutes: still there, no reload.
await startGame();
if (await away(20 * MIN)) errs.push('reloaded after 20 min away mid-game');
if (!(await tv.evaluate(() => !!window.__st()))) errs.push('a game in progress was dropped after 20 min away');
// 2. Away 70 minutes mid-game: the menu, freshly loaded.
if (!(await away(70 * MIN))) errs.push('no reload after 70 min away mid-game');
await tv.waitForSelector('.gcard', { timeout: 15000 });
let h = await hostNow(); if (h.state || h.screen !== 'menu') errs.push(`after 70 min away: state ${!!h.state}, screen ${h.screen}`);
if (h.players.length !== 4) errs.push('the players were not kept');
// 3. A finished game, away 16 minutes: the menu.
await startGame();
await tv.evaluate(() => { const st = window.__st(); st.phase = 'over'; st.eventId = (st.eventId || 0) + 1; }); await tv.waitForTimeout(1500);
if (!(await away(16 * MIN))) errs.push('no reload after 16 min away from the end screen');
await tv.waitForSelector('.gcard', { timeout: 15000 });
h = await hostNow(); if (h.state || h.screen !== 'menu') errs.push(`after 16 min away from the end screen: state ${!!h.state}, screen ${h.screen}`);
// 4. A finished game left on screen with nobody touching it: the menu after 15 minutes (checked every 30 s).
await startGame();
await tv.evaluate(() => { const st = window.__st(); st.phase = 'over'; st.eventId = (st.eventId || 0) + 1; }); await tv.waitForTimeout(1500);
await tv.evaluate(() => { const real = Date.now; Date.now = () => real() + 16 * 60e3; });
await tv.waitForTimeout(33000);
h = await hostNow(); if (h.state || h.screen !== 'menu') errs.push(`end screen left alone: state ${!!h.state}, screen ${h.screen}`);
// 5. Opened again long after it was closed on an end screen: the menu.
await tv.evaluate(() => { const h = JSON.parse(localStorage.getItem('pg-host')); h.screen = 'gather'; h.at = Date.now() - 20 * 60e3; localStorage.setItem('pg-host', JSON.stringify(h)); });
const p2 = await cx.newPage(); p2.on('pageerror', e => errs.push(e.message));
await tv.close(); await p2.goto(base + 'tv.html?local=1&intro=1&nointro=1'); await p2.waitForSelector('.gcard'); await p2.waitForTimeout(800);
h = await p2.evaluate(() => JSON.parse(localStorage.getItem('pg-host'))); if (h.screen !== 'menu') errs.push(`reopened after 20 min: screen ${h.screen}`);
console.log(errs.length ? 'FAIL backlater-e2e ' + errs.join('; ') : 'ok backlater-e2e'); await b.close(); process.exit(errs.length ? 1 : 0);
