// The wipes made for one game each, checked in real bot games (WIPES in js/tv.js, css/wipes.css). Needs the local server.
//   node tools/wipeshots.mjs <out dir> [ids...]        SLOW=6 slows the computer; FILM=1 also saves the screen before
// For each game it waits for a real wipe and prints when the screen was covered, when the new round was drawn (never sooner)
// and frames a second meanwhile. Saves the last screen before (FILM=1), the first after, and the wipe's own markup for
// tools/wipefilm.mjs.
import { chromium, CHROME } from './pw.mjs';
import { INFO } from '../js/games/list.js';
import fs from 'node:fs';
const [out = '/tmp/wipes', ...only] = process.argv.slice(2), ids = only.length ? only : ['bluff', 'fib', 'deepcut', 'gold', 'dash'];
const SLOW = +(process.env.SLOW || 1), base = process.env.BASE || 'http://localhost:8765/', b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
fs.mkdirSync(out, { recursive: true }); let bad = 0;
async function one(id) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } }), errs = [];
  await ctx.route('**/functions/v1/party', r => r.abort());
  const tv = await ctx.newPage(); tv.on('pageerror', e => errs.push(e.message)); const url = base + 'tv.html?local=1&plainbots=1&wipegap=5';
  await tv.goto(url); await tv.waitForSelector('.code');
  await tv.evaluate(() => { localStorage.setItem('pg-own', JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() })); localStorage.setItem('pg-intro', '1'); }); await tv.reload(); await tv.waitForSelector('.code');
  for (let i = 0; i < Math.min(5, INFO[id][2]); i++) await tv.click('[data-host=addbot]').catch(() => {});
  await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`)?.click(), id); await tv.waitForTimeout(700); await tv.click('[data-host=start]', { timeout: 3000 }).catch(() => {});
  // Watches from inside the page: each frame's time, the wipe's stage, and whether the game's screen has changed yet.
  await tv.evaluate(() => {
    const app = document.querySelector('#app'); let txt = '', log = null;
    const f = t => { const w = document.querySelector('.gamewipe.in,.wipeclip.in');
      if (w && !log) { log = window.__wipe = { frames: [], was: txt, from: window.__was, phase: window.__st().phase, html: w.outerHTML.replace(' in"', '"') }; }
      if (w && log && !log.done) { const moving = w.getAnimations({ subtree: true }).some(a => a.playState === 'running'); log.frames.push([Math.round(t), w.className.split(' ').pop(), app.innerText !== log.was, moving]); } else if (log && !w) log.done = true;
      if (!w && !log) txt = app.innerText; requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });
  if (SLOW > 1) await (await ctx.newCDPSession(tv)).send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  const t0 = Date.now(); let w = null, shot = null;
  while (Date.now() - t0 < 170000) {
    w = await tv.evaluate(() => window.__wipe?.done ? window.__wipe : null); if (w) break;
    if (process.env.FILM && !await tv.evaluate(() => !!window.__wipe)) { const s = await tv.screenshot({ type: 'jpeg', quality: 92 }); if (!await tv.evaluate(() => !!window.__wipe)) shot = s; }
    await tv.waitForTimeout(60); if (Date.now() - t0 > 14000 && Math.random() < .06) await tv.evaluate(() => { if (!window.__wipe) document.querySelector('[data-host=next]')?.click(); });
  }
  if (!w) { console.log(id, 'NO WIPE in 170 s, step', await tv.evaluate(() => window.__st?.()?.phase), errs.join()); bad++; return ctx.close(); }
  const F = w.frames, a = F[0][0], cov = F.find(x => x[1] !== 'in' || !x[3])?.[0], ch = F.find(x => x[2])?.[0], end = F.at(-1)[0], gaps = F.slice(1).map((x, i) => x[0] - F[i][0]);
  await tv.screenshot({ path: `${out}/${id}-after.jpg`, type: 'jpeg', quality: 92 }); if (shot) fs.writeFileSync(`${out}/${id}-before.jpg`, shot); fs.writeFileSync(`${out}/${id}.html`, w.html);
  const early = ch != null && cov != null && ch < cov; if (early || errs.length) bad++;
  console.log(id, JSON.stringify({ into: w.phase, covered: cov - a, drawn: ch == null ? null : ch - a, total: end - a, fps: +(1000 * gaps.length / (end - a)).toFixed(1), worstGap: Math.max(...gaps), order: early ? 'DRAWN TOO EARLY' : 'ok', errs }));
  await ctx.close();
}
await Promise.all(SLOW > 1 ? [ids.reduce((p, id) => p.then(() => one(id)), Promise.resolve())] : ids.map(one));
await b.close(); process.exit(bad ? 1 : 0);
