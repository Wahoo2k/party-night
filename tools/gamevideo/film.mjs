// The camera for the one-minute game videos: a real TV page and a real phone page playing the real game on a clock we
// step, so every frame is captured whole. A game's script (scripts/<id>.mjs) says who is playing, what they answer and
// which moments to keep.   node tools/gamevideo/film.mjs <id> <outdir>     (local server on :8765; KEYS=1: every 15th frame)
import { chromium, CHROME } from '../pw.mjs';
import { fonts } from '../promo/fontroute.mjs';
import fs from 'fs';
import path from 'path';
const HERE = path.dirname(new URL(import.meta.url).pathname), [, , id, out] = process.argv, base = process.env.BASE || 'http://localhost:8765/';
const errs = [];
const FPS = 30, MS = 1000 / FPS, KEYS = +process.env.KEYS || 0, SHIM = fs.readFileSync(HERE + '/shim.js', 'utf8');
const script = (await import(`./scripts/${id}.mjs`)).default;
fs.rmSync(out, { recursive: true, force: true }); for (const d of ['tv', 'ph']) fs.mkdirSync(`${out}/${d}`, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio', '--hide-scrollbars', '--force-color-profile=srgb'] });
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
await fonts(ctx);
await ctx.route('**/functions/v1/**', r => r.abort());
// Test-only additions to the served TV file: the script plays the other players itself.
await ctx.route('**/js/tv.js*', async r => { const res = await r.fetch(); let t = await res.text();
  t = t.replace('function runBots() {', 'function runBots() { if (window.__film) return;') + `\n;window.__host = host; window.__game = game; window.__changed = changed; window.__act = (name, a) => { const p = host.players.find(x => x.name === name); if (!p) throw new Error('no player ' + name); game().act(host.state, p.pid, a, Date.now()); changed(); };\n`;
  await r.fulfill({ response: res, body: t }); });
// A script can fix what the game deals (its fact, prompt or drawing) by changing the served game file: [file, from, to].
const files = new Map(); for (const [file, from, to] of script.patch || []) files.set(file, [...(files.get(file) || []), [from, to]]);
for (const [file, list] of files) await ctx.route('**/' + file + '*', async r => { const res = await r.fetch(); let t = await res.text(); for (const [from, to] of list) { if (!t.includes(from)) errs.push('patch missed in ' + file); t = t.replace(from, () => to); } await r.fulfill({ response: res, body: t }); });
await ctx.addInitScript({ content: `window.__SEED = ${script.seed || 1}; window.__film = 1;\n` + SHIM });
const watch = (p, w) => { p.on('pageerror', e => errs.push(w + ' ' + e.message.slice(0, 200))); };
const tv = await ctx.newPage(); watch(tv, 'tv');
const OWN = JSON.stringify({ linked: true, packs: [], pass: true, admin: false, at: 1796000000000 });
await tv.goto(base + 'robots.txt');
await tv.evaluate(([o, set, opt, id]) => { localStorage.clear(); localStorage.setItem('pg-own', o); localStorage.setItem('pg-intro', '1'); localStorage.setItem('pg-captions', 'false');
  localStorage.setItem('pg-host', JSON.stringify({ code: 'PLAY', players: [], gameId: 'funny', state: null, settings: set, opts: { [id]: opt } })); }, [OWN, script.settings || {}, script.opts || {}, id]);
await tv.goto(base + 'tv.html?local=1&plainbots=1'); 
const ph = await ctx.newPage(); watch(ph, 'phone');
const cdp = await ctx.newCDPSession(ph), cdt = await ctx.newCDPSession(tv);
await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
const log = m => console.log(`[${(vt / 1000).toFixed(1)}s] ${m}`);
let vt = 0, n = 0, rec = false; const marks = [], frames = [];
const stepAll = async ms => { await Promise.all([tv.evaluate(m => __vt.step(m), ms), ph.evaluate(m => __vt?.step(m), ms).catch(() => {})]); vt += ms; };
const shot = async (c, f) => { const r = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); };
const F = {
  tv, ph, vt: () => vt,
  // Let s seconds of game time go by; recorded frames are kept while F.roll(true).
  async run(s) { const k = Math.max(1, Math.round((s * 1000) / MS)); for (let i = 0; i < k; i++) { await stepAll(MS);
    if (rec) { if (!KEYS || n % KEYS === 0) { const f = String(n).padStart(5, '0'); await Promise.all([shot(cdt, `${out}/tv/${f}.jpg`), shot(cdp, `${out}/ph/${f}.jpg`)]); } frames.push(vt / 1000); n++; } } },
  async skip(s) { const was = rec; rec = false; for (let t = 0; t < s * 1000; t += 100) await stepAll(100); rec = was; },
  roll(on) { rec = on; }, mark(name) { marks.push({ name, f: n, t: vt / 1000 }); log('mark ' + name + ' frame ' + n); },
  phase: () => tv.evaluate(() => window.__st?.()?.phase || ''),
  async until(ph, max = 60, fast = true) { for (let t = 0; t < max; t += fast ? 0.1 : MS / 1000) { if (await F.phase() === ph) return; fast ? await F.skip(0.1) : await F.run(MS / 1000); } throw new Error('never reached ' + ph + ', at ' + await F.phase()); },
  act: (name, a) => tv.evaluate(([n, a]) => window.__act(n, a), [name, a]),
  state: fn => tv.evaluate(fn),
  // The finger: a ring drawn on the phone, moved over k frames, then a press.
  pos: [195, 760],
  async to(x, y, s = 0.35) { const [a, c] = F.pos, k = Math.max(1, Math.round(s * FPS)); for (let i = 1; i <= k; i++) { const e = 1 - (1 - i / k) ** 3; await ph.evaluate(([x, y]) => __finger(x, y), [a + (x - a) * e, c + (y - c) * e]); await F.run(MS / 1000); } F.pos = [x, y]; },
  async box(sel) { const r = await ph.evaluate(s => { const e = typeof s === 'string' ? document.querySelector(s) : null, b = e?.getBoundingClientRect(); return b && [b.left + b.width / 2, b.top + b.height / 2, b.width, b.height]; }, sel); if (!r) throw new Error('phone has no ' + sel); return r; },
  async tap(sel, s = 0.4) { const [x, y] = await F.box(sel); await F.to(x, y, s); await ph.evaluate(() => __finger(null, null, true)); await F.run(0.1); await ph.evaluate(s => { const e = document.querySelector(s); e.focus?.(); e.click(); }, sel); await F.run(0.12); await ph.evaluate(() => __finger(null, null, false)); },
  async type(sel, text, per = 2) { await F.tap(sel); for (let i = 1; i <= text.length; i++) { await ph.evaluate(([s, t]) => { const e = document.querySelector(s); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, [sel, text.slice(0, i)]); await F.run((per * MS) / 1000); } },
  hideFinger: () => ph.evaluate(() => { document.getElementById('__fg').style.opacity = 0; }), log,
};
for (let i = 0; i < 60 && !(await tv.$('.code')); i++) { await tv.evaluate(() => __vt.step(100)); await new Promise(r => setTimeout(r, 60)); }
const code = (await tv.textContent('.code')).trim();
await ph.goto(`${base}play.html?local=1&code=${code}`);
for (let i = 0; i < 20; i++) { await stepAll(100); await new Promise(r => setTimeout(r, 40)); }
await ph.evaluate(([t, bt]) => { const fix = css => css.replace(/env\(safe-area-inset-top(,[^)]*)?\)/g, t + 'px').replace(/env\(safe-area-inset-bottom(,[^)]*)?\)/g, bt + 'px');
  for (const st of document.querySelectorAll('style')) st.textContent = fix(st.textContent);
  return Promise.all([...document.querySelectorAll('link[rel=stylesheet]')].filter(l => l.href.startsWith(location.origin)).map(async l => { const s = document.createElement('style'); s.textContent = fix(await (await fetch(l.href)).text()); l.replaceWith(s); })); }, [47, 34]);
await ph.fill('#name', script.me); await ph.click('#join', { timeout: 3000 }).catch(e => errs.push('join ' + e.message.slice(0, 80))); 
await ph.evaluate(() => { const f = document.createElement('div'); f.id = '__fg'; f.style.cssText = 'position:fixed;left:0;top:0;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(255,255,255,.38);border:3px solid rgba(255,255,255,.95);box-shadow:0 3px 14px rgba(0,0,0,.45);z-index:2147483647;pointer-events:none;opacity:0'; document.documentElement.append(f); let p = [195, 760], d = false;
  window.__finger = (x, y, down) => { if (x != null) p = [x, y]; if (down != null) d = down; f.style.opacity = 1; f.style.transform = `translate(${p[0]}px,${p[1]}px) scale(${d ? 0.72 : 1})`; f.style.background = d ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.38)'; }; });
for (let i = 0; i < 10; i++) { await stepAll(100); await new Promise(r => setTimeout(r, 40)); }
await tv.addStyleTag({ content: '#vetobar, #joinqr, [data-host=next] { visibility: hidden !important; }' });
await tv.evaluate(([id, others]) => { document.querySelector(`.gcard[data-game=${id}]`).click(); const h = window.__host; others.forEach((n, i) => h.players.push({ pid: 'bot-v' + i, name: n, bot: true })); window.__changed(); }, [id, script.others]);
await F.skip(1); await new Promise(r => setTimeout(r, 800)); await F.skip(1);
await ph.addStyleTag({ content: '#hostfab { display: none !important; }' });   // the host's remote button: every other phone has none
let bad = 0;
try { await script.play(F); } catch (e) { bad = 1; console.log('SCRIPT FAILED', e.message, 'phase', await F.phase().catch(() => '?')); await tv.screenshot({ path: `${out}/fail-tv.png` }); await ph.screenshot({ path: `${out}/fail-ph.png` }); }
const clipOf = await import('../../js/recorded.js');
for (const x of script.edit || []) for (const v of x.vo || []) v[4] = clipOf.sentences(v[1]).map(t => ({ t, id: clipOf.clipId('host', t) }));
fs.writeFileSync(`${out}/film.json`, JSON.stringify({ id, title: script.title, facts: script.facts, music: script.music, edit: script.edit, fps: FPS, n, frames, marks, sounds: await tv.evaluate(() => __vt.log), errs }, null, 0));
console.log(n, 'frames;', errs.length ? 'errors: ' + [...new Set(errs)].join(' | ') : 'no page errors');
const card = await ctx.newPage(); await card.goto(`${base}tools/gamevideo/endcard.html?id=${id}&t=${encodeURIComponent(script.title)}&f=${encodeURIComponent(script.facts)}`); await card.waitForLoadState('networkidle'); await card.evaluate(() => document.fonts.ready.then(() => 0)); await card.screenshot({ path: `${out}/end.png` });
await b.close(); process.exit(bad);
