// Walkthrough sweep (19 Dec): for each game, opens the How-to screen with one real phone, plays the sample round
// ("Show me a round", or the walkthrough that starts by itself) and keeps a picture of the TV at each step, the
// phone during it, and each step's caption.  node tools/walkshots.mjs <outdir> [ids...]   (local server on :8765)
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
const out = process.argv[2], base = process.env.BASE || 'http://localhost:8765/';
const { INFO } = await import('../js/games/list.js');
let ids = process.argv.slice(3); if (!ids.length) ids = Object.keys(INFO);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const OWN = JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() });
for (const id of ids) {
  const dir = `${out}/${id}`; if (fs.existsSync(`${dir}/walk.json`)) continue; fs.mkdirSync(dir, { recursive: true });
  const r = { id, auto: false, steps: [], errs: [], introLine: '', phoneIntro: '', secs: 0 };
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.route('**/functions/v1/party', route => route.abort());
  const t0 = Date.now();
  try {
    const tv = await ctx.newPage(); tv.on('pageerror', e => r.errs.push(e.message.slice(0, 160)));
    await tv.goto(base + 'robots.txt');
    await tv.evaluate(o => { localStorage.clear(); localStorage.setItem('pg-own', o); localStorage.setItem('pg-intro', '1');
      localStorage.setItem('pg-host', JSON.stringify({ code: 'WKWK', players: [], gameId: 'funny', state: null, settings: {}, opts: {} })); }, OWN);
    await tv.goto(base + 'tv.html?local=1&plainbots=1&autoplay=1&intro=1'); await tv.waitForSelector('.code');
    const code = (await tv.textContent('.code')).trim();
    const ph = await ctx.newPage(); await ph.setViewportSize({ width: 390, height: 844 });
    await ph.goto(`${base}play.html?local=1&autoplay=1&code=${code}`);
    await ph.fill('#name', 'Tom').catch(() => {}); await ph.click('#join').catch(() => {}); await ph.waitForTimeout(500);
    await tv.mouse.click(5, 5);
    const MODE_OF = { midnight: 'werewolf' };
    if (!await tv.evaluate(g => { const c = document.querySelector(`.gcard[data-game=${g}]`); c?.click(); return !!c; }, MODE_OF[id] || id)) throw new Error('no card');
    if (MODE_OF[id]) { await tv.waitForTimeout(400); await tv.click(`[data-host="mode:${id}"]`); }
    await tv.waitForTimeout(400);
    for (let i = 1; i < INFO[id][1]; i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(120); }
    await tv.waitForTimeout(400);
    await tv.click('[data-host=start]', { timeout: 5000 }).catch(() => r.errs.push('no start'));
    await tv.waitForSelector('.intro [data-host=demo]', { timeout: 15000 }).then(() => tv.waitForTimeout(1000)).then(() => tv.click('.intro [data-host=demo]')).catch(() => r.errs.push('no sample button'));   // asked for, never by itself (20 Dec)
    await tv.waitForTimeout(1800);
    r.auto = !!await tv.$('.walkbar');
    if (!r.auto) {
      await tv.screenshot({ path: `${dir}/00-intro-tv.jpg`, type: 'jpeg', quality: 60 });
      await ph.screenshot({ path: `${dir}/00-intro-ph.jpg`, type: 'jpeg', quality: 60 });
      r.introLine = await tv.evaluate(() => document.querySelector('.introline')?.textContent || '');
      r.phoneIntro = await ph.evaluate(() => (document.getElementById('app')?.innerText || '').replace(/\s+/g, ' ').slice(0, 400));
      await tv.click('[data-host=demo]', { timeout: 3000 }).catch(() => r.errs.push('no demo button'));
      await tv.waitForTimeout(600);
    }
    let last = '', n = 0; const end = Date.now() + 150000;
    while (Date.now() < end) {
      const bar = await tv.evaluate(() => { const b = document.querySelector('.walkbar'); return b ? b.innerText.replace(/\s+/g, ' ') : null; });
      if (bar === null) { if (n) break; await tv.waitForTimeout(400); continue; }
      if (bar !== last) {
        last = bar; n++; const k = String(n).padStart(2, '0');
        await tv.waitForTimeout(+process.env.SETTLE || 900);
        await tv.screenshot({ path: `${dir}/${k}-tv.jpg`, type: 'jpeg', quality: 60 });
        await ph.screenshot({ path: `${dir}/${k}-ph.jpg`, type: 'jpeg', quality: 60 });
        const scr = await tv.evaluate(() => (document.getElementById('app')?.innerText || '').replace(/\s+/g, ' ').slice(0, 300));
        r.steps.push({ k, bar, at: Math.round((Date.now() - t0) / 1000), screen: scr });
      }
      await tv.waitForTimeout(300);
    }
    if (r.auto) { r.introLine = await tv.evaluate(() => document.querySelector('.introline')?.textContent || ''); await tv.screenshot({ path: `${dir}/99-after-tv.jpg`, type: 'jpeg', quality: 60 }); }
  } catch (e) { r.errs.push('harness ' + String(e).slice(0, 160)); }
  r.secs = Math.round((Date.now() - t0) / 1000);
  fs.writeFileSync(`${dir}/walk.json`, JSON.stringify(r, null, 1));
  console.log(id, r.auto ? 'auto' : 'asked', r.steps.length, 'steps', r.secs + 's', r.errs.join(' ; '));
  await ctx.close();
}
await b.close();
