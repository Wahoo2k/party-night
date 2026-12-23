// Every phone screen of whole games, in minutes (22 Dec). Bots play each game at top speed with no TV; each step's phone view (start and
// end of the step, two players) then goes to the real play.html as if a TV had sent it. Measures them all, and pictures the longest and
// last of each phase: later rounds, final rounds and the final screen included, which tools/phoneshots.mjs rarely reaches.
// Usage: node tools/phoneall.mjs <outdir> [ids]   (local server on :8765)   Env: PHONE=375x667  NP=5 players  WORLD=0 the customers' look
// AUD=1: the phone of somebody watching (joined late) instead of two players'.  PICS=0 only measures. Prints steps that scroll; <outdir>/<id>.json has the numbers.
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
import { loadBots, botView } from '../js/games/bot-brain.js';
await loadBots();
const out = process.argv[2], NP = +process.env.NP || 5, [W, H] = (process.env.PHONE || '390x844').split('x').map(Number), PICS = process.env.PICS !== '0', WORLD = process.env.WORLD !== '0', AUD = !!process.env.AUD;
const [IT, IB] = (process.env.INSETS || (H > 740 ? '47,34' : '20,0')).split(',').map(Number), base = process.env.BASE || 'http://localhost:8765/';
fs.mkdirSync(out, { recursive: true });
const R = new URL('../js/games/', import.meta.url).href, { INFO } = await import(R + 'list.js'), { GAMES } = await import(R + 'index.js');
const ids = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(INFO);
const real = Date.now.bind(Date); let sim = null; Date.now = () => sim ?? real();
const prng = a => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const NAMES = ['Ava', 'Benjamin', 'Cleo', 'Dax', 'Grandma Jo', 'Fay', 'Gus', 'Hana', 'Ivo', 'Jo', 'Kit', 'Lu', 'Max', 'Nia', 'Oz', 'Pip', 'Rex', 'Sam', 'Tess', 'Uma'];
const { REACTIONS: REACTS } = await import('../js/reactions.js'), POSES = [['jump', '🦘', 'Jump'], ['flex', '💪', 'Flex'], ['spin', '🌀', 'Spin'], ['bow', '🎩', 'Bow']];
function play(id) {
  const G = GAMES[id], n = Math.max(INFO[id].min ?? INFO[id][1], Math.min(NP, INFO[id].max ?? INFO[id][2])), rnd = prng(7), players = NAMES.slice(0, n).map((name, i) => ({ pid: 'bot-' + i, name }));
  let t = real(); sim = t; const t0 = t, s = G.setup(players.map(p => ({ ...p })), rnd, null, {}), wait = {}, seq = []; let key = '', keyAt = t, act = t, prev = null, shot = false;
  const kf = () => `${s.phase}|${s.round}|${s.step ?? ''}|${s.turn ?? ''}`;
  const snap = when => ({ phase: s.phase, when, at: t, dl: s.deadline || 0, v: AUD ? [{ phase: 'audience', me: 'Tom', game: G.meta.name, playing: true, soon: !!G.seatNow || undefined, players: players.map(p => p.name), fan: '', reactions: REACTS, ask: JSON.parse(JSON.stringify(G.audienceView?.(s, 'aud-1') || null)) }] : ['bot-0', 'bot-1'].map(pid => { try { return JSON.parse(JSON.stringify(G.phoneView(s, pid, t))); } catch { return null; } }) });
  while (s.phase !== 'over' && t - t0 < 3.6e6) {
    sim = t;
    if (kf() !== key) { if (prev) seq.push(prev); key = kf(); keyAt = t; shot = false; }
    if (!shot && t - keyAt >= 1000) { seq.push(snap('start')); shot = true; }
    prev = snap('end'); let any = false;
    for (const p of players) {
      let a = null; try { a = G.botAct?.(botView(G, s, p.pid, t), rnd); } catch {}
      if (!a) continue; any = true; const { _now, ...m } = a;
      if (!_now) { wait[p.pid] ??= t + 1500 + rnd() * 5000; if (t < wait[p.pid]) continue; delete wait[p.pid]; }
      try { G.act(s, p.pid, m, t, rnd); } catch {} act = t; if (kf() !== key) break;
    }
    if (kf() === key) try { G.tick(s, t, rnd); } catch {}
    if (kf() === key && ((!(s.deadline > t) && !any && t - Math.max(keyAt, act) > 6500) || t - Math.max(act, keyAt) > 90000)) { try { G.hostAct?.(s, 'next', t, rnd); } catch {} act = t; }
    t += 500;
  }
  if (prev) seq.push(prev); if (s.phase === 'over') seq.push(snap('over')); sim = null;
  return { seq, n, over: s.phase === 'over', mins: ((t - t0) / 6e4).toFixed(1) };
}
const b = await chromium.launch({ executablePath: CHROME }), queue = [...ids], bad = [];
await Promise.all(Array.from({ length: +process.env.AT_ONCE || 4 }, async (_, w) => {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }), code = 'QQQ' + 'ABCDEFGH'[w];
  // Supabase is never called (?local). The notch's numbers go in for env(safe-area-inset-*).
  await ctx.route('**/*.css*', async r => { const f = await r.fetch(), t = (await f.text()).replace(/env\(safe-area-inset-top(,[^)]*)?\)/g, IT + 'px').replace(/env\(safe-area-inset-bottom(,[^)]*)?\)/g, IB + 'px'); await r.fulfill({ response: f, body: t }); });
  await ctx.addInitScript(() => { const now = Date.now.bind(Date); window.__off = 0; Date.now = () => now() + window.__off; });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await p.goto(base + 'play.html'); await p.evaluate(c => { localStorage.clear(); const set = (k, v) => { for (const s of [localStorage, sessionStorage]) s.setItem(k, JSON.stringify(v)); }; set('pg-code', c); set('pg-name', 'Tom'); }, code);
  await p.goto(`${base}play.html?local=1&code=${code}`); await p.waitForTimeout(400);
  await p.evaluate(c => { window.__pid = null; window.__bc = null; }, code);
  const tv = await ctx.newPage(); await tv.goto(base + 'site/404.html').catch(() => {});
  const { CHANNEL_PREFIX } = await import('../js/config.js');
  await tv.evaluate(n => { window.bc = new BroadcastChannel(n); bc.onmessage = e => { if (e.data?.pid) window.pid = e.data.pid; }; }, CHANNEL_PREFIX + code);
  const joinBtn = await p.$('#f button[type=submit], #f .btn'); if (joinBtn) await joinBtn.click().catch(() => {});
  for (let i = 0; i < 40 && !(await tv.evaluate(() => window.pid)); i++) await p.waitForTimeout(250);
  if (!(await tv.evaluate(() => window.pid))) throw new Error('the phone never joined');
  for (let id; (id = queue.shift());) {
    let g; try { g = play(id); } catch (e) { sim = null; console.log(id, 'could not play:', e.message); continue; }
    // One screen per look: same phase, same half of the step, same rough length is the same screen.
    const seen = {}, list = [];
    g.seq.forEach((x, i) => x.v.forEach((v, who) => { if (!v) return; const last = i >= g.seq.length - 3, len = JSON.stringify(v).length; list.push({ i, who, phase: AUD ? x.phase : v.phase || x.phase, at: x.at, dl: x.dl, when: x.when, v, last, len }); }));
    const by = {}; for (const x of list) (by[`${x.phase}|${x.when}|${x.who}`] ||= []).push(x);
    const pick = new Set(); for (const l of Object.values(by)) { [...l].sort((a, c) => c.len - a.len).slice(0, 5).forEach(x => pick.add(x)); pick.add(l[0]); pick.add(l[Math.floor(l.length / 2)]); pick.add(l.at(-1)); }
    const res = [], shots = {};
    for (const x of [...pick].sort((a, c) => a.i - c.i)) {
      const over = x.v.phase === 'over', others = Object.keys(INFO).filter(o => o !== id);
      const v = AUD ? x.v : { ...x.v, game: id, _name: GAMES[id].meta.name, _how: [], _as: 'Tom', _me: ['~3', '#4ad'], _reacts: REACTS, _theme: '', ...(GAMES[id].REV ? { _rev: GAMES[id].REV } : {}), ...(WORLD && fs.existsSync(new URL(`../art/plates/${id}-frame.webp`, import.meta.url)) ? { _world: 4 } : {}), _flag: 1, ...(x.who === 0 ? { _remote: true } : {}),
        ...(!over && x.dl > x.at + 3000 ? { _tl: { k: String(x.i), ms: x.dl - x.at } } : {}),
        _place: { n: x.who === 0 ? 1 : 3, of: g.n, pts: 1200 }, ...(over ? { _next: { opts: [id, ...others.slice(3, 6)], same: id, ok: others, tally: { [others[3]]: 2 }, until: x.at + 20000 }, ...(x.who === 0 ? { _pose: { poses: POSES, mine: null } } : {}) } : x.when === 'end' && /result|reveal|score|show/i.test(x.phase) ? { _gain: { id: x.i + 1, n: 200 } } : {}) };
      await p.evaluate(at => { window.__off = 0; window.__off = at - Date.now(); }, x.at);
      await tv.evaluate(v => bc.postMessage({ t: 'view', to: window.pid, view: v }), v);
      await p.waitForFunction(([g, k]) => (g === '' || document.body.dataset.g === g) && document.querySelector('#app > *'), [AUD ? '' : id], { timeout: 6000 }).catch(() => {});
      await p.waitForTimeout(res.length ? 140 : 1200);   // the first screen also waits for the game's styles
      const m = await p.evaluate(() => { const d = document.documentElement, a = document.getElementById('app'), pan = a.firstElementChild; const cv = document.createElement('canvas').getContext('2d'), hint = [...a.querySelectorAll('input[placeholder],textarea[placeholder]')].filter(e => { if (!e.offsetWidth || e.tagName === 'TEXTAREA') return false; const c = getComputedStyle(e); cv.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; return cv.measureText(e.placeholder).width > e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) + 1; }).map(e => e.placeholder).join(' / '); return { hint, scroll: Math.max(0, d.scrollHeight - innerHeight), wide: d.scrollWidth - innerWidth, z: pan?.style.zoom || '', cls: pan?.className || '', sig: [...a.querySelectorAll('*')].map(e => e.tagName[0] + (e.className?.baseVal ?? e.className ?? '')).join(), text: a.innerText.replace(/\s+/g, ' ').slice(0, 140) }; });
      const r = { phase: x.phase, when: x.when, who: x.who, i: x.i, ...m }; delete r.sig; res.push(r);
      const k = `${x.phase}|${x.when}|${x.who}`, fresh = !seen[m.sig]; seen[m.sig] = 1;
      if (m.scroll > 3 || m.wide > 3) bad.push(`${id} ${x.phase} ${x.when} p${x.who} scrolls ${m.scroll}${m.wide > 3 ? ' wide ' + m.wide : ''}: ${m.text.slice(0, 80)}`);
      if (m.hint && !bad.some(b => b.endsWith(m.hint))) bad.push(`${id} ${x.phase} hint cut off in its box: ${m.hint}`);
      if (PICS && (fresh && (shots[k] || 0) < 2 || m.scroll > 3)) { shots[k] = (shots[k] || 0) + 1; r.pic = `${id}-${String(x.i).padStart(3, '0')}-${x.phase}-${x.when}-${x.who}.jpg`; await p.screenshot({ path: `${out}/${r.pic}`, type: 'jpeg', quality: 80, animations: 'disabled' }); }
    }
    fs.writeFileSync(`${out}/${id}.json`, JSON.stringify({ id, over: g.over, mins: g.mins, errs: [...new Set(errs.splice(0))], res }, null, 1));
    const j = JSON.parse(fs.readFileSync(`${out}/${id}.json`)); console.log(id, `${g.mins} min`, g.over ? '' : 'NOT FINISHED', res.length, 'screens', Object.keys(shots).length, j.errs.join(' / '));
  }
}));
await b.close(); console.log('\n' + (bad.length ? bad.sort().join('\n') : 'nothing scrolls')); process.exit(0);
