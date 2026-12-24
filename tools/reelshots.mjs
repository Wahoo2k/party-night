// CUSTOMER=1: the screen of somebody who isn't linked to an admin account.
// TIE=<n> makes the first n players finish level (with POD).
// COOP=win|lose plays the same end as one team against the TV (POD=<ms> pictures that ending).
// Pictures of the highlight reels on the real TV page: a bot game, stopped one step before its end, played through the podium into the
// reel, one picture near the end of each moment.  node tools/reelshots.mjs <outdir> <players> <ids...>   (local server)
import { chromium, CHROME } from './pw.mjs';
import { ownEverything, freshCustomer } from '../test/_setup.mjs';
import fs from 'fs';
const [out, n, ...ids] = process.argv.slice(2), base = process.env.BASE || 'http://localhost:8765/'; fs.mkdirSync(out, { recursive: true });
const NAMES = ['Grandma Jo', 'Ben', 'Cleo', 'Maximilian', 'Ava', 'Dax', 'Uncle Pete', 'Ivy', 'Noah', 'Priya', 'Sam', 'Zoe'];
const b = await chromium.launch({ executablePath: CHROME, args: ['--mute-audio'] });
async function one(id) {
  const G = await import(`../js/games/${id}.js`), ps = NAMES.slice(0, +n).map((name, i) => ({ pid: 'bot-' + i, name })), OPT = JSON.parse(process.env.OPT || '{}');
  let t = Date.now(), last, s; const real = Date.now; Date.now = () => t;
  if (id === 'grid') await G.ready();   // its word list
  s = G.setup(ps, Math.random, null, OPT);
  for (let g = 0; s.phase !== 'over' && g < 9000; g++) { last = JSON.stringify(s); for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid, t), Math.random); if (a && Math.random() < 0.4) G.act(s, p.pid, a, t, Math.random); } t += 900; G.tick(s, t, Math.random); if (s.phase === 'result' && !s.deadline) { last = JSON.stringify(s); G.hostAct(s, 'next', t, Math.random); } }
  const shift = t - real(); Date.now = real;
  const { buildReel } = await import('../js/reel.js'), r = G.reel ? buildReel(G.reel(s)) : null; if (!r && !process.env.POD) return console.log(id, 'no reel this time');
  const cx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await (process.env.CUSTOMER ? freshCustomer : ownEverything)(cx);
  // AWARDS=n: that many awards on the podium (use with POD=12000)
  if (process.env.AWARDS) await cx.route('**/js/tv.js*', async r => { const res = await r.fetch(), body = await res.text(); await r.fulfill({ response: res, body: body.replace('const aw = (host.awards || [])', `const aw = [['🚀 Comeback of the game', 'was dead last, finished second'], ['💸 Should have folded', '3 double downs gone wrong'], ['🛋️ Never in doubt', 'led from the first round to the last'], ['💥 Biggest round', '+262 in one go'], ['🎯 Sharpest guesser', 'closest four times']].slice(0, ${+process.env.AWARDS}).map((a, i) => [a[0], host.players[i].name, a[1]])`) }); });
  // TIE=n: the first n players finish level (n: how many), to picture a shared step
  if (process.env.TIE) await cx.route('**/js/tv.js*', async r => { const res = await r.fetch(), body = await res.text(); await r.fulfill({ response: res, body: body.replace('  list = bestFirst(list);\n', `  list = bestFirst(list); { const k = ['score', 'chips', 'hearts', 'books'].find(x => typeof list?.[0]?.[x] === 'number'); if (k) list = list.map((p, i) => i < ${+process.env.TIE} ? { ...p, [k]: list[0][k], label: list[0].label } : p); }\n`) }); });
  // every clock in the state moves to now, so the last step ends a few seconds after the page opens
  const st = JSON.parse(last, (k, v) => (typeof v === 'number' && v > 1.6e12 ? v - shift + 5000 : v));
  await cx.addInitScript(([state, players, gameId, coop]) => { if (window !== top || sessionStorage.x) return; sessionStorage.x = 1; localStorage.setItem('pg-intro', '1'); localStorage.setItem('pg-host', JSON.stringify({ code: 'ABCD', players, gameId, screen: 'game', state, at: Date.now(), ...(coop ? { settings: { coop: true, music: true }, coop: { target: coop === 'win' ? 1 : 9999999 } } : {}) })); }, [st, ps, id, process.env.COOP]);
  const tv = await cx.newPage(), errs = []; tv.on('pageerror', e => errs.push(e.message)); await tv.goto(base + 'tv.html?local=1&nointro=1');
  if (st.phase === 'result' && !st.deadline) await tv.click('[data-host=next]', { timeout: 20000 });   // a game that waits for the room
  if (process.env.LAST) { await tv.waitForSelector('.momclip.on:not([data-clip=timesup]), .tcard', { timeout: 60000 }).catch(async e => { await tv.screenshot({ path: `${out}/${id}-stuck.png` }); console.log(id, 'no last card' + errs.join(' | ')); }); await tv.waitForTimeout(1300); await tv.screenshot({ path: `${out}/${id}-last.png` }); }   // LAST=1: the card before the podium, and the final results
  if (process.env.BEAT) { await tv.waitForSelector('.ceremony.endbeat', { timeout: 60000 }); await tv.waitForTimeout(3000); await tv.screenshot({ path: `${out}/${id}-beat.png` }); await tv.waitForSelector('.ceremony.endbeat', { state: 'detached', timeout: 15000 }); }   // BEAT=1: the game's own last moment before the podium
  await tv.waitForSelector('.ceremony:not(.reel)', { timeout: 60000 }).catch(async e => { await tv.screenshot({ path: `${out}/${id}-stuck.png` }); throw new Error('no podium: ' + await tv.evaluate(() => { const s = JSON.parse(localStorage.getItem('pg-host')).state; return s.phase + ' ' + ((s.deadline - Date.now()) | 0) + ' ms left'; }) + ' ' + errs.join(' | ')); }); if (process.env.POD) { await tv.waitForTimeout(+process.env.POD); await tv.screenshot({ path: `${out}/${id}-podium.png` }); } await tv.waitForTimeout(process.env.POD ? 500 : 5500);
  if (process.env.LAST) { for (let k = 0; k < 8 && !(await tv.$('.after.full')); k++) { await tv.keyboard.press('Enter'); await tv.waitForTimeout(1200); } await tv.waitForTimeout(6000); for (let k = 0; k < 3 && (await tv.$('.ceremony')); k++) { await tv.keyboard.press('Enter'); await tv.waitForTimeout(900); } await tv.screenshot({ path: `${out}/${id}-end.png` }); console.log(id, 'last', errs.join(' | ')); return cx.close(); }
  if (!r) { console.log(id, 'podium only', errs.join(' | ')); return cx.close(); }
  await tv.keyboard.press('Enter'); await tv.waitForSelector('.ceremony.reel', { timeout: 15000 });
  const marks = await tv.$$eval('.ceremony.reel .rm', l => l.map(e => parseFloat(e.style.getPropertyValue('--s')) + parseFloat(e.style.getPropertyValue('--len')) - 450)), t0 = Date.now(); let k = 0;
  for (const m of marks) { await tv.waitForTimeout(Math.max(0, m - (Date.now() - t0))); await tv.screenshot({ path: `${out}/${id}-${++k}.png` }); }
  const over = await tv.$$eval('.ceremony.reel .rcard, .ceremony.reel .rfact, .ceremony.reel .rends b, .ceremony.reel .rfoot', l => l.filter(e => e.scrollHeight > e.clientHeight + 3 || e.scrollWidth > e.clientWidth + 3).map(e => e.className + ': ' + e.textContent.slice(0, 60)));
  console.log(id, k, 'moments', r.ms, 'ms', over.length ? 'TOO LONG ' + over.join(' | ') : '', errs.join(' | ')); await cx.close();
}
await Promise.all(ids.map(id => one(id).catch(e => console.log(id, 'FAILED', e.message.split('\n')[0])))); await b.close();
