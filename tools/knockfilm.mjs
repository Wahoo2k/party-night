// Films one game's "loser goes" move (css/knock.css) from the real TV page, frame by frame on a stepped clock
// (tools/gamevideo/shim.js), with the effects the game plays. For looking at the move and for previews.
//   node tools/knockfilm.mjs <scene> <outdir> [every=1] [W=1280]     (local server on :8765; every=6: stills only, no film)
import { chromium, CHROME } from './pw.mjs';
import { fonts } from './promo/fontroute.mjs';
import { execFileSync } from 'child_process';
import fs from 'fs';
const [, , name, out, every = '1', W = '1280'] = process.argv, base = process.env.BASE || 'http://localhost:8765/', FPS = 30, MS = 1000 / FPS;
const ACT = `const A = (p, a) => G.act(S, p, a, Date.now()), P = S.players.map(p => p.pid);`;
// go: runs in the page with G (the game), S (its state) and A(pid, action); leaves the state at the reveal. skip/roll in seconds.
const SCENES = {
  funny: { id: 'funny', go: `S.prompts; const m = S.matchups[S.m]; const T = ['A raccoon with a law degree', 'My uncle, reversing', 'Room temperature shrimp']; for (const q of S.matchups) q.w && q.w.forEach((p, i) => (q.answers[p] = T[i % 3])); G.hostAct(S, 'next', Date.now()); const c = S.matchups[S.m]; const win = c.w[+(window.__v || 0)], other = c.w[(+(window.__v || 0) + 1) % 3]; P.forEach((p, i) => A(p, { type: 'vote', pick: c.w.includes(p) ? (p === win ? other : win) : i % 4 === 3 ? other : win })); if (S.phase === 'vote') G.hostAct(S, 'next', Date.now());`, skip: 9.4, roll: 6.6 },
  fib: { id: 'fib', go: `G.hostAct(S, 'next', Date.now()); G.hostAct(S, 'next', Date.now()); if (window.__v !== undefined) { const { STATEMENTS } = await import('/js/games/fib-bank.js'); S.q = STATEMENTS.findIndex(x => x[1] === (window.__v === '1') && x[0].length > 45 && x[0].length < 75); } P.forEach((p, i) => A(p, { type: 'pick', v: i % 3 > 0 })); if (S.phase === 'ask') G.hostAct(S, 'next', Date.now());`, skip: 3.2, roll: 4.4 },
  bluff: { id: 'bluff', go: `const T = ['a wheeze', 'a loaf', 'a pudding', 'a squish', 'a snortle']; P.forEach((p, i) => A(p, { type: 'lie', text: T[i % 5] })); if (S.phase === 'write') G.hostAct(S, 'next', Date.now()); const o = S.options, truth = o.find(x => x.truth).id; P.forEach((p, i) => { const l = o.filter(x => !x.truth && !x.authors.includes(p)); const id = i < 3 ? l[0].id : i === 3 ? l[1].id : truth; A(p, { type: 'pick', id, pick: id, option: id }); }); if (S.phase === 'pick') G.hostAct(S, 'next', Date.now());`, skip: 6.5, roll: 5 },
};
const sc = SCENES[name], v = process.env.V; if (!sc) throw new Error('scenes: ' + Object.keys(SCENES).join(', '));
const skip = +(process.env.SKIP || sc.skip), roll = +(process.env.ROLL || sc.roll), step1 = +every;
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--hide-scrollbars'] });
const ctx = await b.newContext({ viewport: { width: +W, height: Math.round((+W * 9) / 16) } }); await fonts(ctx);
await ctx.route('**/functions/v1/**', r => r.abort());
await ctx.route('**/js/tv.js*', async r => { const res = await r.fetch(); let t = await res.text();
  await r.fulfill({ response: res, body: t.replace('function runBots() {', 'function runBots() { if (window.__film) return;') + '\n;window.__host = host; window.__game = game; window.__changed = changed;' }); });
await ctx.addInitScript({ content: `window.__SEED = ${process.env.SEED || 3}; window.__film = 1; ${v === undefined ? '' : `window.__v = '${v}';`}\n` + fs.readFileSync(new URL('./gamevideo/shim.js', import.meta.url), 'utf8') });
const tv = await ctx.newPage(), errs = []; tv.on('pageerror', e => errs.push(e.message.slice(0, 200)));
await tv.goto(base + 'robots.txt');
await tv.evaluate(([own, id, lite]) => { localStorage.clear(); localStorage.setItem('pg-own', own); localStorage.setItem('pg-intro', '1'); localStorage.setItem('pg-captions', 'false'); if (lite) localStorage.setItem('cc-smooth', 'on');
  localStorage.setItem('pg-host', JSON.stringify({ code: 'PLAY', players: [], gameId: 'funny', state: null, settings: {}, opts: {} })); }, [JSON.stringify({ linked: true, packs: [], pass: true, admin: !!process.env.ADMIN, at: 1796000000000 }), sc.id, !!process.env.LITE]);
await tv.goto(base + 'tv.html?local=1&plainbots=1');
const cdp = await ctx.newCDPSession(tv), step = ms => tv.evaluate(m => __vt.step(m), ms), wait = ms => new Promise(r => setTimeout(r, ms));
const go = async (s, ms = 100) => { for (let t = 0; t < s * 1000; t += ms) await step(ms); };
for (let i = 0; i < 60 && !(await tv.$('.code')); i++) { await step(100); await wait(50); }
await tv.addStyleTag({ content: '#vetobar, #joinqr, [data-host=next] { visibility: hidden !important; }' });
const NAMES = ['Ben', 'Cleo', 'Eli', 'Fay', 'Nora', 'Theo', 'Ruth'].slice(0, +(process.env.N || 6));
await tv.evaluate(([id, names]) => { document.querySelector(`.gcard[data-game=${id}]`).click(); names.forEach(n => { document.querySelector('[data-host=addbot]').click(); window.__host.players.at(-1).name = n; }); window.__changed(); }, [sc.id, NAMES]);
await go(1); await wait(500); await go(0.5);
// Everybody's in, then the title, then Start on the ready screen.
for (let i = 0; i < 60 && !(await tv.evaluate(() => !!(window.__st() && !window.__host.intro))); i++) { await tv.evaluate(() => document.querySelector('[data-host=start],[data-host=ready],[data-host=introgo]')?.click()); await go(0.5); }
await go(5); for (let i = 0; i < 90 && (await tv.evaluate(() => !!document.querySelector('.fbsoon') || window.__held())); i++) await go(0.5);   // the host's directions
if (!(await tv.evaluate(() => !!window.__st()))) { await tv.screenshot({ path: `${out}/fail.png` }); console.log('never started', errs); process.exit(1); }
await tv.evaluate(`(async () => { const G = window.__game(), S = window.__host.state; ${ACT} ${sc.go}; window.__changed(); })()`);
await wait(300); await go(skip); await wait(200);
const t0 = await tv.evaluate(() => __vt.now()), n = Math.round(roll * FPS);
for (let i = 0; i < n; i++) { await step(MS); if (i % step1) continue; const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 }); fs.writeFileSync(`${out}/${String(i).padStart(4, '0')}.jpg`, Buffer.from(r.data, 'base64')); }
const log = (await tv.evaluate(() => __vt.log)).filter(x => x.kind === 'clip' && /sfx\//.test(x.url) && !/theme-|bed-|music-/.test(x.url) && x.t * 1000 >= t0 && x.t * 1000 < t0 + roll * 1000).map(x => ({ url: x.url, at: Math.round(x.t * 1000 - t0) }));
console.log(name, n, 'frames, phase', await tv.evaluate(() => window.__st()?.phase), JSON.stringify(log.map(x => x.url.split('/').pop() + '@' + x.at)), errs.length ? 'errors: ' + [...new Set(errs)].join(' | ') : 'no page errors');
await b.close();
if (step1 === 1) {
  const snd = log.filter(x => fs.existsSync(x.url)), inp = snd.flatMap(x => ['-i', x.url]), mix = snd.map((x, i) => `[${i + 1}:a]adelay=${x.at}:all=1,volume=0.8[a${i}]`).join(';') + (snd.length ? `;${snd.map((_, i) => `[a${i}]`).join('')}amix=inputs=${snd.length}:normalize=0,alimiter=limit=0.9,apad[a]` : '');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', `${out}/%04d.jpg`, ...inp, ...(snd.length ? ['-filter_complex', mix, '-map', '0:v', '-map', '[a]'] : []), '-t', String(roll), '-c:v', 'libx264', '-crf', '21', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `${out}.mp4`]);
}
