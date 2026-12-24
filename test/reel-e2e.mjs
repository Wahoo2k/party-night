// The highlight reel in a browser: an Out You Go game one step from its end → podium → reel → final results. It plays by itself and
// ends within 15 s; a press ends it early; the press that closed the podium doesn't; a customer's TV has none
// for Out You Go (LOOK_HOLD in js/tv.js) but has one for Nice Try, unless Less motion is on; and the next game
// picked while it plays takes it off. node test/reel-e2e.mjs (local server)
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything, freshCustomer } from './_setup.mjs';
import * as K from '../js/games/knockout.js';
import * as N from '../js/games/bluff.js';
const ps = ['Ava', 'Ben', 'Cleo', 'Dax'].map((name, i) => ({ pid: 'bot-' + i, name }));
function lastStep(G) { let t = Date.now(), last; const s = G.setup(ps); while (s.phase !== 'over') { last = JSON.stringify(s); for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); } t += 1500; G.tick(s, t); } const off = t - Date.now(); return JSON.stringify(JSON.parse(last, (k, v) => (typeof v === 'number' && v > 1.6e12 ? v - off : v))); }   // its clocks moved to now
const LAST = { knockout: lastStep(K), bluff: lastStep(N) };
const b = await chromium.launch({ executablePath: CHROME }), errs = [];
async function end(own = true, id = 'knockout', settings = null) {
  const cx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await (own ? ownEverything : freshCustomer)(cx);
  const st = JSON.parse(LAST[id]); st.deadline = Date.now() + 9000;
  await cx.addInitScript(([state, players, gameId, settings]) => { if (window !== top || sessionStorage.x) return; sessionStorage.x = 1; localStorage.setItem('pg-intro', '1'); localStorage.setItem('pg-host', JSON.stringify({ code: 'ABCD', players, gameId, screen: 'game', state, at: Date.now(), ...(settings ? { settings } : {}) })); }, [st, ps, id, settings]);
  const tv = await cx.newPage(); tv.on('pageerror', e => errs.push(e.message)); await tv.goto((process.env.BASE || 'http://localhost:8765/') + 'tv.html?local=1&nointro=1');
  await tv.waitForSelector(settings?.calm ? '#endscreen .endcard' : '.ceremony:not(.reel)', { timeout: 60000 }); await tv.waitForTimeout(5500); await tv.keyboard.press('Enter'); await tv.waitForTimeout(150); await tv.keyboard.press('Enter');
  return tv;
}
const gone = (tv, ms) => tv.waitForSelector('.ceremony', { state: 'detached', timeout: ms }).then(() => true, () => false);
const ok4 = await Promise.all([
  end().then(async tv => { await tv.waitForTimeout(1500); const up = await tv.isVisible('.ceremony.reel'), t0 = Date.now(), done = await gone(tv, 16000); return up && done && Date.now() - t0 > 5000 && await tv.isVisible('#endscreen .endcard'); }),
  end().then(async tv => { await tv.waitForTimeout(1500); await tv.keyboard.press('Enter'); return await gone(tv, 1500) && await tv.isVisible('#endscreen .endcard'); }),
  end(false).then(async tv => { await tv.waitForTimeout(300); return !(await tv.$('.ceremony.reel')); }),
  end().then(async tv => { await tv.waitForTimeout(1000); const up = await tv.isVisible('.ceremony.reel'); await tv.evaluate(() => document.querySelector('#endscreen [data-host=again]').click()); await tv.waitForTimeout(800); return up && !(await tv.$('.ceremony')) && !(await tv.evaluate(() => document.body.classList.contains('cerfull'))); }),
  end(false, 'bluff').then(async tv => { await tv.waitForTimeout(300); return !!(await tv.$('.ceremony.reel.inworld')); }),
  end(false, 'bluff', { calm: true }).then(async tv => { await tv.waitForTimeout(300); return !(await tv.$('.ceremony.reel')); }),
]);
const ok = ok4.every(Boolean) && !errs.length; console.log((ok ? 'ok' : 'FAIL') + ' reel-e2e ' + JSON.stringify({ playsByItself: ok4[0], skips: ok4[1], heldGameNone: ok4[2], nextGameClears: ok4[3], customersSeeIt: ok4[4], lessMotionNone: ok4[5], errs })); await b.close(); process.exit(ok ? 0 : 1);
