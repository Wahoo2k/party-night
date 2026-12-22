// The highlight reel in a browser: an Out You Go game one step from its end → podium → reel → final results. It plays by itself and
// ends within 15 s; a press ends it early; the press that closed the podium doesn't; a customer's TV has none; and the next game
// picked while it plays takes it off. node test/reel-e2e.mjs (local server)
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything, freshCustomer } from './_setup.mjs';
import * as K from '../js/games/knockout.js';
const ps = ['Ava', 'Ben', 'Cleo', 'Dax'].map((name, i) => ({ pid: 'bot-' + i, name })); let t = Date.now(), last;
const s = K.setup(ps); while (s.phase !== 'over') { last = JSON.stringify(s); for (const p of ps) { const a = K.botAct(K.phoneView(s, p.pid)); if (a) K.act(s, p.pid, a, t); } t += 1500; K.tick(s, t); }
const b = await chromium.launch({ executablePath: CHROME }), errs = [];
async function end(own = true) {
  const cx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await (own ? ownEverything : freshCustomer)(cx);
  const st = JSON.parse(last); st.deadline = Date.now() + 9000;
  await cx.addInitScript(([state, players]) => { if (window !== top || sessionStorage.x) return; sessionStorage.x = 1; localStorage.setItem('pg-intro', '1'); localStorage.setItem('pg-host', JSON.stringify({ code: 'ABCD', players, gameId: 'knockout', screen: 'game', state, at: Date.now() })); }, [st, ps]);
  const tv = await cx.newPage(); tv.on('pageerror', e => errs.push(e.message)); await tv.goto((process.env.BASE || 'http://localhost:8765/') + 'tv.html?local=1&nointro=1');
  await tv.waitForSelector('.ceremony:not(.reel)', { timeout: 40000 }); await tv.waitForTimeout(5500); await tv.keyboard.press('Enter'); await tv.waitForTimeout(150); await tv.keyboard.press('Enter');
  return tv;
}
const gone = (tv, ms) => tv.waitForSelector('.ceremony', { state: 'detached', timeout: ms }).then(() => true, () => false);
const ok4 = await Promise.all([
  end().then(async tv => { await tv.waitForTimeout(1500); const up = await tv.isVisible('.ceremony.reel'), t0 = Date.now(), done = await gone(tv, 16000); return up && done && Date.now() - t0 > 5000 && await tv.isVisible('#endscreen .endcard'); }),
  end().then(async tv => { await tv.waitForTimeout(1500); await tv.keyboard.press('Enter'); return await gone(tv, 1500) && await tv.isVisible('#endscreen .endcard'); }),
  end(false).then(async tv => { await tv.waitForTimeout(300); return !(await tv.$('.ceremony.reel')); }),
  end().then(async tv => { await tv.waitForTimeout(1000); const up = await tv.isVisible('.ceremony.reel'); await tv.evaluate(() => document.querySelector('#endscreen [data-host=again]').click()); await tv.waitForTimeout(800); return up && !(await tv.$('.ceremony')) && !(await tv.evaluate(() => document.body.classList.contains('cerfull'))); }),
]);
const ok = ok4.every(Boolean) && !errs.length; console.log((ok ? 'ok' : 'FAIL') + ' reel-e2e ' + JSON.stringify({ playsByItself: ok4[0], skips: ok4[1], customersNone: ok4[2], nextGameClears: ok4[3], errs })); await b.close(); process.exit(ok ? 0 : 1);
