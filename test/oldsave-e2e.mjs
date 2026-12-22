// A game saved by an older version of its code (22 Dec, Tom's onn stuck on "Connecting…"): the TV must open the menu,
// connect, and keep the room and players. A save that still works must carry on. Also: the screensaver starts.
import { chromium, CHROME } from '../tools/pw.mjs';
import { ownEverything } from './_setup.mjs';
import * as bump from '../js/games/bumpoff.js';
const base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
const errs = [], players = ['Ann', 'Bo', 'Cy'].map((name, i) => ({ pid: 'p' + i, name, face: ['🦊', '#ff8800', ''], score: 0, bot: i > 0 }));
const good = JSON.parse(JSON.stringify(bump.setup(players, Math.random, null, {})));
const old = Object.fromEntries(Object.entries(good).filter(([k]) => ['game', 'players', 'rd', 'turn', 'round', 'scores', 'phase', 'deadline'].includes(k)));
async function open(name, state, q = '', ms = 5000) {
  const cx = await b.newContext({ viewport: { width: 1280, height: 720 } }); await ownEverything(cx);
  await cx.addInitScript(([state, players]) => { if (window !== top || sessionStorage.x) return; sessionStorage.x = 1;
    localStorage.setItem('pg-host', JSON.stringify({ code: 'ABCD', players, gameId: 'bumpoff', screen: state ? 'gather' : 'menu', state, at: Date.now() - 5 * 60e3 })); }, [state, players]);
  const tv = await cx.newPage(); tv.on('pageerror', e => errs.push(`${name}: ${e.message}`));
  await tv.goto(base + 'tv.html?local=1&nointro=1' + q); await tv.waitForTimeout(ms);
  const r = await tv.evaluate(() => ({ status: document.getElementById('status').textContent, menu: !!document.querySelector('.gcard'), saver: !!document.querySelector('.momclip.saver'), h: JSON.parse(localStorage.getItem('pg-host')) }));
  if (!/connected/.test(r.status)) errs.push(`${name}: status "${r.status}"`);
  if (r.h.code !== 'ABCD' || r.h.players.length !== 3) errs.push(`${name}: room or players lost`);
  await cx.close(); return r;
}
const [a, c, d] = await Promise.all([open('old save', old), open('good save', good), open('screensaver', null, '&saver=2&clips=1', 9000)]);
if (!a.menu || a.h.state) errs.push('old save: not on the menu');
if (!c.h.state) errs.push('good save: the game was dropped');
if (!d.saver) errs.push('screensaver did not start');
console.log(errs.length ? 'FAIL oldsave-e2e ' + errs.join('; ') : 'ok oldsave-e2e'); await b.close(); process.exit(errs.length ? 1 : 0);
