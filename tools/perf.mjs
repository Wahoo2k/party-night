// Frame-rate sweep (2 Dec, Tom: "prioritize a smooth and lag free experience"). For each game: a TV with 8 test
// players on a computer slowed down 6× (roughly a cheap TV box), frames counted for 5 s at two moments.
// Numbers are for comparing games and before/after, not the TV's real rate. Needs the local server.
// Usage: node tools/perf.mjs [out.json] [ids...]
import { chromium, CHROME } from './pw.mjs';
import { INFO } from '../js/games/list.js';
import fs from 'node:fs';
const [out = '/tmp/perf.json', ...only] = process.argv.slice(2);
const ids = only.length ? only : Object.keys(INFO);
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required'] });
const res = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
const measure = tv => tv.evaluate(() => new Promise(r => { const ts = []; const t0 = performance.now(); const f = t => { ts.push(t); if (t - t0 < 5000) requestAnimationFrame(f); else { const d = ts.slice(1).map((x, i) => x - ts[i]).sort((a, b) => a - b); r({ fps: +(ts.length / 5).toFixed(1), p95: Math.round(d[Math.floor(d.length * .95)] || 0) }); } }; requestAnimationFrame(f); }));
const anims = tv => tv.evaluate(() => { const m = {}; document.getAnimations().forEach(a => { if (a.playState !== 'running') return; const n = a.animationName || a.transitionProperty || '?'; m[n] = (m[n] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k}×${v}`).join(' '); });
for (const id of ids) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  try {
    // The TV's test admin link must survive (the server would answer "not linked" and hide the held packs), as in the play-through.
    await ctx.route('**/functions/v1/party', route => route.abort());
    const tv = await ctx.newPage(); await tv.goto((process.env.BASE || 'http://localhost:8765/') + 'tv.html?local=1&plainbots=1'); await tv.waitForSelector('.code');
    await tv.evaluate(() => { localStorage.setItem('pg-own', JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() })); localStorage.setItem('pg-intro', '1'); }); await tv.reload(); await tv.waitForSelector('.code');
    const n = Math.min(8, INFO[id][2]); for (let i = 0; i < n; i++) await tv.click('[data-host=addbot]').catch(() => {});
    await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`)?.click(), id); await tv.waitForTimeout(700);
    await tv.click('[data-host=start]', { timeout: 3000 }).catch(() => {});
    if (!await tv.evaluate(() => !!window.__st?.()?.phase)) throw new Error('game did not start (no card in the launcher?)');
    const cdp = await ctx.newCDPSession(tv); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.SLOW || 6) });
    const row = {};
    for (const at of [18000, 22000]) { await tv.waitForTimeout(at === 18000 ? at : 12000); const m = await measure(tv); row[`t${at / 1000 | 0}`] = { ...m, phase: await tv.evaluate(() => window.__st?.()?.phase), anims: await anims(tv) }; }
    res[id] = row; console.log(id, JSON.stringify(row));
  } catch (e) { console.log(id, 'error', e.message.slice(0, 80)); }
  await ctx.close(); fs.writeFileSync(out, JSON.stringify(res, null, 1));
}
await b.close();
