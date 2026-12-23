// How many Supabase messages a room uses, and how long a press takes to reach the TV. Real TV and phone pages, the real
// connection library, a stand-in server (tools/fakert.mjs): nothing reaches the live project.
//   node tools/msgmeter.mjs <out.json> [ids…]     (local server on :8765)
// Env: N=8 phones  SECS=120 measured per game  LANES=1 private lines on  LAT=40 one-way ms  AT_ONCE=2
import { chromium, CHROME } from './pw.mjs';
import { fakeRealtime } from './fakert.mjs';
import fs from 'node:fs';
const out = process.argv[2], ids = process.argv.slice(3), base = process.env.BASE || 'http://localhost:8765/';
const N = +process.env.N || 8, SECS = +process.env.SECS || 120, LAT = +(process.env.LAT ?? 40), Q = process.env.LANES === '1' ? '&lanes=1' : '';
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const OWN = JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() });
const NAMES = ['Tom', 'Kate', 'Liam', 'Nora', 'Owen', 'Ruby', 'Seth', 'Tess', 'Uma', 'Vic', 'Will', 'Xena', 'Yuri', 'Zack', 'Abby', 'Cole'];
const med = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)] ?? null;
const res = {};
async function run(id) {
  const rt = fakeRealtime({ lat: LAT }), ctxs = [], errs = [];
  const page = async (who, url, vp) => { const ctx = await b.newContext({ viewport: vp }); ctxs.push(ctx); await rt.attach(ctx, who); await ctx.route('**/functions/v1/**', r => r.abort()); await ctx.route(/\.(mp3|mp4|webm)(\?|$)/, r => r.abort()); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(who + ' ' + e.message.slice(0, 120))); return p; };
  try {
    const code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
    const tv = await page('tv', '', { width: 960, height: 540 });
    await tv.goto(base + 'robots.txt');
    await tv.evaluate(([o, code, id]) => { localStorage.setItem('pg-own', o); localStorage.setItem('pg-intro', '1'); localStorage.setItem('pg-host', JSON.stringify({ code, players: [], gameId: id, state: null, settings: {}, opts: {} })); }, [OWN, code, id]);
    await tv.goto(base + 'tv.html?local=1&autoplay=1' + Q); await tv.waitForSelector('.code');
    await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`)?.click(), id); await tv.waitForTimeout(500);
    const phones = [];
    for (let i = 0; i < N; i++) { const p = await page('p' + i, '', { width: 390, height: 844 }); await p.goto(`${base}play.html?local=1&autoplay=1&code=${code}`); await p.fill('#name', NAMES[i]); await p.click('#join'); phones.push(p); }
    await tv.waitForTimeout(3000);
    const l0 = Date.now(); await tv.waitForTimeout(22000); const lobby = rt.sum(l0), lobbyS = (Date.now() - l0) / 1000;
    await tv.click('[data-host=start]', { timeout: 5000 }).catch(() => errs.push('Start not clickable'));
    const t0 = Date.now(), seen = new Set(); let last = '', at = Date.now();
    while (Date.now() - t0 < SECS * 1000) {
      const k = await tv.evaluate(() => { const s = window.__st?.(); return s ? s.phase + '|' + (s.round ?? '') : '_none'; }); seen.add(k);
      if (k !== last) { last = k; at = Date.now(); } else if (Date.now() - at > 15000) { at = Date.now(); await tv.evaluate(() => document.querySelector('[data-host=next]')?.click()); }
      if (k.startsWith('over')) break;
      await tv.waitForTimeout(500);
    }
    const s = rt.sum(t0), secs = (Date.now() - t0) / 1000;
    // Delay: from a phone's press leaving it to the TV's next message to that same phone (its screen changing).
    const acts = rt.log.filter(x => x.t >= t0 && x.kind === 'act'), wait = [];
    for (const a of acts) { const v = rt.log.find(x => x.t >= a.t && x.kind === 'view' && x.msg.to === a.msg.pid); if (v && v.t - a.t < 5000) wait.push(v.t - a.t); }
    const joined = await tv.evaluate(() => JSON.parse(localStorage.getItem('pg-host')).players.length);
    res[id] = { players: joined, secs: Math.round(secs), perMin: Math.round(s.n * 60 / secs), kbMin: Math.round(s.bytes / 1024 * 60 / secs), peakSec: s.peak, by: Object.fromEntries(Object.entries(s.by).map(([k, v]) => [k, Math.round(v * 60 / secs)])), lobbyPerMin: Math.round(lobby.n * 60 / lobbyS), actToView: med(wait), acts: acts.length, phases: seen.size, onRoom: rt.on('p0').join(' '), errs: [...new Set(errs)].slice(0, 6) };
  } catch (e) { res[id] = { err: String(e).slice(0, 300), errs }; }
  console.log(id, JSON.stringify(res[id]));
  for (const c of ctxs) await c.close();
}
const q = [...ids]; await Promise.all(Array.from({ length: +process.env.AT_ONCE || 2 }, async () => { while (q.length) await run(q.shift()); }));
fs.writeFileSync(out, JSON.stringify(res, null, 1)); await b.close();
