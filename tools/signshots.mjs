// Pictures of the rendered sign between rounds on the real TV page: a bot game, stopped one step before its next round card, let run into it.
//   node tools/signshots.mjs <outdir> <players> <ids...>   (local server)
import { chromium, CHROME } from './pw.mjs';
import { ownEverything } from '../test/_setup.mjs';
import fs from 'fs';
const [out, n, ...ids] = process.argv.slice(2), base = process.env.BASE || 'http://localhost:8765/'; fs.mkdirSync(out, { recursive: true });
const NAMES = ['Grandma Jo', 'Ben', 'Cleo', 'Maximilian', 'Ava', 'Dax', 'Uncle Pete', 'Ivy', 'Noah', 'Priya', 'Sam', 'Zoe'];
const b = await chromium.launch({ executablePath: CHROME, args: ['--mute-audio'] });
async function one(id) {
  const G = await import(`../js/games/${id}.js`), ps = NAMES.slice(0, +n).map((name, i) => ({ pid: 'bot-' + i, name })), real = Date.now;
  let t = real(), s, cards = 0, key, at = null; Date.now = () => t;
  if (id === 'grid') await G.ready();
  s = G.setup(ps, Math.random, null, JSON.parse(process.env.OPT || '{}')); key = s.phase + s.round;
  for (let g = 0; !at && s.phase !== 'over' && g < 9000; g++) {
    const last = JSON.stringify(s);
    for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid, t), Math.random); if (a && Math.random() < 0.4) G.act(s, p.pid, a, t, Math.random); } t += 900; G.tick(s, t, Math.random);
    if (s.phase + s.round !== key) { key = s.phase + s.round; let c = null; try { c = G.cue?.(s); } catch {} if (c?.title && s.phase !== 'over' && ++cards === (+process.env.CARD || 1)) at = last; }   // the game's opening card is not counted
  }
  const shift = t - real(); Date.now = real; if (!at) return console.log(id, 'no second round card');
  const st = JSON.parse(at, (k, v) => (typeof v === 'number' && v > 1.6e12 ? v - shift + 4000 : v));
  const cx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await ownEverything(cx);
  await cx.addInitScript(([state, players, gameId]) => { if (window !== top || sessionStorage.x) return; sessionStorage.x = 1; localStorage.setItem('pg-intro', '1'); localStorage.setItem('pg-host', JSON.stringify({ code: 'ABCD', players, gameId, screen: 'game', state, at: Date.now() })); }, [st, ps, id]);
  const tv = await cx.newPage(), errs = []; tv.on('pageerror', e => errs.push(e.message)); await tv.goto(base + 'tv.html?local=1&nointro=1');
  await tv.waitForSelector(`[data-clip="rb-${id}"]`, { timeout: 45000 }).catch(async e => { await tv.screenshot({ path: `${out}/${id}-stuck.png` }); throw e; });
  await tv.waitForTimeout(1500); await tv.screenshot({ path: `${out}/${id}.png` }); console.log(id, 'ok', errs.join(' | ')); await cx.close();
}
for (const id of ids) await one(id).catch(e => console.log(id, 'FAILED', e.message.split('\n')[0])); await b.close();
