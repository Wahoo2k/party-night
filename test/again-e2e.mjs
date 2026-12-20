// Play again on a paid game whose free try is used up goes to the join screen, which shows how to unlock it. Until
// 20 Dec it did nothing: the finished game stayed on the TV.
import { chromium, CHROME } from '../tools/pw.mjs';
const base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME }), cx = await b.newContext({ viewport: { width: 1280, height: 720 } });
const errs = []; const tv = await cx.newPage(); tv.on('pageerror', e => errs.push(e.message));
await tv.goto(base + 'tv.html?local=1&intro=1'); await tv.waitForSelector('.gcard'); for (let i = 0; i < 4; i++) await tv.click('[data-host=addbot]');
const code = await tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).code), ph = await cx.newPage();
await ph.goto(base + 'play.html?local=1'); await ph.fill('#code', code); await ph.fill('#name', 'Ann'); await ph.click('#join'); await tv.waitForTimeout(800);
await tv.evaluate(() => document.querySelector('.gcard[data-game=werewolf]').click()); await tv.waitForTimeout(400); await tv.click('[data-host=start]');
let locked = false, tries = 0;
while (!locked && tries++ < 12) {
  await tv.waitForSelector('.intro', { timeout: 12000 }); await tv.waitForTimeout(900); await tv.keyboard.press('Enter'); await tv.waitForTimeout(1200);
  await tv.evaluate(() => { const st = window.__st(); st.phase = 'over'; st.winner = 'village'; st.eventId = (st.eventId || 0) + 1; });
  await ph.waitForSelector('[data-rm=again]', { timeout: 40000, state: 'attached' }); await tv.waitForTimeout(4000); await ph.evaluate(() => document.querySelector('[data-rm=again]').click()); await tv.waitForTimeout(1200);
  if (await tv.evaluate(() => !!window.__st())) { errs.push('the finished game stayed on the TV'); break; }
  locked = await tv.evaluate(() => /Unlock/.test(document.querySelector('#app').innerText));
}
if (!locked) errs.push('never reached the unlock screen');
console.log(errs.length ? 'FAIL again-e2e ' + errs.join('; ') : 'ok again-e2e'); await b.close(); process.exit(errs.length ? 1 : 0);
