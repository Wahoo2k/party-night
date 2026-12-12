// Full play-through (5 Dec, Tom: "Play every game to the end"). Plays a game from the lobby to the end screen and the
// next-game vote with real phones that play like bots, and at every new step keeps a picture of the TV (960×540) and
// of each phone, plus measurements: text off screen or overlapping on the TV, phone screens that scroll, small or
// covered buttons, page errors, missing files, host lines with no recording, and screens that only moved on because
// the host pressed Next.
//   node tools/playthrough.mjs <outdir> <players|min|max> [ids...]      (local server on :8765; all games if no ids)
// Env: REAL=2 (real phones; the rest are bots)  SET='{"short":true}' (Settings)  OPT='{"mode":"last"}' (game options)
//      CAP=1500000 (ms per game)  AT_ONCE=2  INTRO=1 (walkthrough and team picking)  TAG=name (suffix for the folder)
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
const out = process.argv[2], size = process.argv[3] || '5', base = process.env.BASE || 'http://localhost:8765/';
const CAP = +process.env.CAP || 1500000, REAL = +(process.env.REAL ?? 1), INTRO = process.env.INTRO === '1';
const SET = JSON.parse(process.env.SET || '{}'), OPT = JSON.parse(process.env.OPT || '{}'), TAG = process.env.TAG || '';
const { INFO } = await import('../js/games/list.js');
let ids = process.argv.slice(4); if (!ids.length) ids = Object.keys(INFO);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME, args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const OWN = JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() });
const PHONES = [[390, 844, 47, 34], [375, 667, 20, 0], [360, 740, 24, 0]], PH0 = +process.env.PH0 || 0;   // PH0=1: the first real phone is the small one

const tvCheck = () => {
  const out = [], W = innerWidth, H = innerHeight, boxes = [];
  for (const el of document.querySelectorAll('#app *, #endscreen *')) {
    if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < 0.2) continue;
    if (el.closest('.sgain,.leadflag,.callouts,.cshout,.scalls,.fxflash,.ttl,.titlecard,[aria-hidden=true],.fireflies')) continue;
    const t = el.textContent.trim().slice(0, 30);
    if (r.right > W + 4 || r.bottom > H + 4 || r.left < -4 || r.top < -4) out.push('off screen: ' + t);
    if (el.scrollWidth > el.clientWidth + 6 && cs.textOverflow === 'ellipsis') out.push('cut short: ' + t);
    boxes.push({ el, r, t });
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], c = boxes[j]; if (a.el.contains(c.el) || c.el.contains(a.el)) continue;
    const w = Math.min(a.r.right, c.r.right) - Math.max(a.r.left, c.r.left), h = Math.min(a.r.bottom, c.r.bottom) - Math.max(a.r.top, c.r.top);
    if (w > 6 && h > 6 && w * h > 0.25 * Math.min(a.r.width * a.r.height, c.r.width * c.r.height)) out.push(`overlap: "${a.t}" / "${c.t}"`);
  }
  const scores = [...document.querySelectorAll('.chip .pts, .schip b, [data-score]')].map(e => e.textContent.trim()).join(',');
  return { issues: [...new Set(out)].slice(0, 6), text: (document.getElementById('app')?.innerText || '').replace(/\s+/g, ' ').slice(0, 500), cap: document.querySelector('#caption.on')?.textContent || '', scores };
};
const measure = ([IT, IB]) => {
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.15 && r.bottom > 0 && r.top < innerHeight; };
  const label = e => (e.getAttribute('aria-label') || e.textContent || e.placeholder || e.id || e.className || '').toString().trim().replace(/\s+/g, ' ').slice(0, 28);
  const taps = [...document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[data-act],[data-a],[data-pick],[data-v],label')].filter(vis).filter(e => !e.disabled);
  const small = [], covered = [], edge = [];
  for (const e of taps) { const r = e.getBoundingClientRect();
    if ((r.width < 44 || r.height < 40) && !/^(INPUT|TEXTAREA|SELECT|LABEL)$/.test(e.tagName) && label(e) !== 'Menu') small.push(`${label(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    const cx = r.left + r.width / 2, cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)), top = document.elementFromPoint(cx, cy);
    if (top && top !== e && !e.contains(top) && !top.contains(e) && e.tagName !== 'LABEL') covered.push(`${label(e)} under ${label(top) || top.tagName}`);
    if (r.bottom > innerHeight - IB + 2 && r.top < innerHeight) edge.push(`${label(e)} in home-bar zone`);
    if (r.top < IT - 2 && r.bottom > 0) edge.push(`${label(e)} under notch`);
  }
  const de = document.documentElement;
  return { scroll: de.scrollHeight > innerHeight + 4 ? de.scrollHeight - innerHeight : 0, wide: de.scrollWidth > innerWidth + 4, taps: taps.length, small: [...new Set(small)].slice(0, 6), covered: [...new Set(covered)].slice(0, 4), edge: [...new Set(edge)].slice(0, 4), text: (document.getElementById('app')?.innerText || '').replace(/\s+/g, ' ').slice(0, 300) };
};

async function run(id) {
  const [, min, max] = INFO[id];
  const n = size === 'min' ? min : size === 'max' ? max : Math.max(min, Math.min(max, +size));
  const real = Math.max(1, Math.min(REAL, n));
  const name = `${id}-p${n}${TAG ? '-' + TAG : ''}`, dir = `${out}/${name}`;
  if (fs.existsSync(`${dir}/run.json`)) return;   // done in an earlier pass
  fs.mkdirSync(dir, { recursive: true });
  const r = { id, players: n, real, set: SET, opt: OPT, steps: [], errs: [], missing: [], silent: [], nexts: [], slow: [], over: false, end: false, vote: false, secs: 0 };
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
  // A host line with no recording is silent: note which ones (test-only change to the served file).
  await ctx.route('**/js/ui.js*', async route => { const res = await route.fetch(); let body = await res.text(); body = body.replace('if (!clips.length) return;', 'if (!clips.length) { (window.__silent = window.__silent || []).push(String(text)); return; }'); await route.fulfill({ response: res, body }); });
  // The TV's test admin link (OWN) must survive: the server would answer "not linked" and hide the held packs.
  await ctx.route('**/functions/v1/party', route => route.abort());
  const t0 = Date.now();
  try {
    const tv = await ctx.newPage();
    const watch = (p, who) => { p.on('pageerror', e => r.errs.push(who + ' ' + e.message.slice(0, 160))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) r.errs.push(who + ' console: ' + m.text().slice(0, 140)); }); p.on('response', x => { if (x.status() >= 400 && x.url().startsWith(base)) r.missing.push(`${x.status()} ${new URL(x.url()).pathname}`); }); };
    watch(tv, 'tv');
    await tv.goto(base + 'robots.txt');
    await tv.evaluate(([o, set, opt, id]) => { localStorage.clear(); localStorage.setItem('pg-own', o); localStorage.setItem('pg-intro', '1');
      const code = Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join('');
      localStorage.setItem('pg-host', JSON.stringify({ code, players: [], gameId: 'funny', state: null, settings: set, opts: { [id]: opt } })); }, [OWN, SET, OPT, id]);
    await tv.goto(base + 'tv.html?local=1&plainbots=1&autoplay=1' + (INTRO ? '&intro=1' : '')); await tv.waitForSelector('.code');
    const code = (await tv.textContent('.code')).trim();
    const phones = [];
    for (let k = 0; k < real; k++) {
      const [W, H, IT, IB] = PHONES[(k + PH0) % PHONES.length];
      const ph = await ctx.newPage(); await ph.setViewportSize({ width: W, height: H }); watch(ph, 'phone' + k);
      // Nobody waits (check 8 of the fixed bar): twice a second, is this phone's top bar "Your move" or "Watch the TV"?
      await ph.addInitScript(() => { const si = window.setInterval, t0 = Date.now(); window.__idle = []; si(() => { const b = document.querySelector('.actbar'); if (b) window.__idle.push([Date.now() - t0, b.classList.contains('go') ? 1 : 0]); }, 500); });
      await ph.addInitScript(() => { const si = window.setInterval; window.setInterval = (fn, ms, ...a) => { if (ms === 1500) { window.__auto = fn; return 0; } return si(fn, ms, ...a); }; });
      await ph.goto(`${base}play.html?local=1&autoplay=1&code=${code}`);
      await ph.evaluate(([t, bt]) => { const fix = css => css.replace(/env\(safe-area-inset-top(,[^)]*)?\)/g, t + 'px').replace(/env\(safe-area-inset-bottom(,[^)]*)?\)/g, bt + 'px');
        for (const st of document.querySelectorAll('style')) st.textContent = fix(st.textContent);
        return Promise.all([...document.querySelectorAll('link[rel=stylesheet]')].filter(l => l.href.startsWith(location.origin)).map(async l => { const s = document.createElement('style'); s.textContent = fix(await (await fetch(l.href)).text()); l.replaceWith(s); })); }, [IT, IB]);
      await ph.fill('#name', ['Tom', 'Kate', 'Liam'][k] || 'P' + k).catch(() => {}); await ph.click('#join').catch(() => {}); await ph.waitForTimeout(500);
      phones.push({ ph, IT, IB });
    }
    await tv.mouse.click(5, 5);
    // SIDE=1: Pull It Off first (it starts the all-night side game and returns to the menu), then the game itself.
    if (process.env.SIDE === '1') { for (let i = real; i < n; i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(120); } await tv.evaluate(() => document.querySelector('.gcard[data-game=dares]')?.click()); await tv.waitForTimeout(400); await tv.click('[data-host=start]', { timeout: 5000 }).catch(() => r.errs.push('harness: side game Start not clickable')); await tv.waitForTimeout(1500); }
    const MODE_OF = { midnight: 'werewolf' };   // a game that is a mode of another game's card (Werewolf: Quick Night)
    if (!await tv.evaluate(g => { const c = document.querySelector(`.gcard[data-game=${g}]`); c?.click(); return !!c; }, MODE_OF[id] || id)) throw new Error('no card for this game in the launcher');
    if (MODE_OF[id]) { await tv.waitForTimeout(400); await tv.click(`[data-host="mode:${id}"]`); }
    // Bots join after the game is picked: before that the room is capped at the size of whichever game was highlighted.
    await tv.waitForTimeout(400);
    if (process.env.SIDE !== '1') for (let i = real; i < n; i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(120); }
    r.joined = await tv.evaluate(() => (document.querySelector('#app')?.innerText.match(/(\d+) players? in/) || [])[1] || null);
    await tv.waitForTimeout(500);
    const jpg = (p, f) => p.screenshot({ path: `${dir}/${f}.jpg`, type: 'jpeg', quality: 62 }).catch(() => {});
    const snap = async (label, key) => {
      const k = String(r.steps.length).padStart(3, '0');
      const t = await tv.evaluate(tvCheck).catch(e => ({ issues: ['check failed ' + String(e).slice(0, 60)] })); await jpg(tv, `${k}-${label}-tv`);
      const pm = [];
      for (let i = 0; i < phones.length; i++) { const { ph, IT, IB } = phones[i]; pm.push(await ph.evaluate(measure, [IT, IB]).catch(e => ({ err: String(e).slice(0, 80) }))); await jpg(ph, `${k}-${label}-ph${i}`); }
      r.steps.push({ k, label, key, t: Math.round((Date.now() - t0) / 1000), tv: t, phones: pm });
    };
    await snap('lobby', '');
    await tv.click('[data-host=start]', { timeout: 5000 }).catch(() => r.errs.push('harness: Start not clickable'));
    const st = () => tv.evaluate(() => { const s = window.__st?.(); if (!s) return { ph: '_none', key: '_none|' + (document.querySelector('.walk,.intro,.introteams,.howto') ? 'intro' : '') };
      const sub = ['round', 'n', 'i', 'k', 'turn', 'q', 'd', 'step', 'act', 'ev', 'hand', 'trick', 'm'].map(f => (typeof s[f] === 'number' || typeof s[f] === 'string') ? s[f] : '').join('.');
      return { ph: String(s.phase), key: s.phase + '|' + sub }; });
    let keyAt = Date.now(), last = '', at = Date.now(), shot = false, after = false, lastNext = 0, introShots = 0, lastLong = Date.now(), longShots = 0; const seen = {};
    while (Date.now() - t0 < CAP) {
      const s = await st();
      if (s.key !== last) { keyAt = Date.now(); const d = Date.now() - at; if (last && d > 90000) r.slow.push(`${last} ${Math.round(d / 1000)}s`); last = s.key; at = Date.now(); shot = false; after = false; }
      const el = Date.now() - at;
      if (s.ph === '_none') {   // lobby, team picking, the walkthrough
        if (el > 2500 && introShots < 8 && Date.now() - lastNext > 6000) { lastNext = Date.now(); introShots++; await snap('intro' + introShots, s.key);
          if (introShots >= 3 || !INTRO) { for (const { ph } of phones) { await ph.click('#hsok', { timeout: 100 }).catch(() => {}); await ph.click('#rdy', { timeout: 100 }).catch(() => {}); }
            const go = await tv.$('[data-host=start]:not([disabled])'); if (go) await go.click().catch(() => {}); } }
        if (el > 60000) { await tv.click('[data-host=next], [data-host=skipintro], [data-host=go], [data-host=start]').catch(() => {}); at = Date.now(); r.nexts.push('intro'); }
        await tv.waitForTimeout(400); continue;
      }
      if (!shot && el > 1500) { shot = true; seen[s.ph] = (seen[s.ph] || 0) + 1; const c = seen[s.ph];
        if (c <= 3 || c % 4 === 0 || s.ph === 'over') await snap(s.ph + (c > 1 ? c : ''), s.key);
        if (s.ph === 'over') { r.over = true; break; } }
      if (shot && el > 2200) for (const { ph } of phones) { await ph.click('#hsok', { timeout: 60 }).catch(() => {}); await ph.click('#rdy', { timeout: 60 }).catch(() => {}); await ph.evaluate(() => window.__auto?.()).catch(() => {}); }
      if (shot && !after && el > 6500 && seen[s.ph] <= 2) { after = true; await snap(s.ph + (seen[s.ph] > 1 ? seen[s.ph] : '') + '-later', s.key); }
      // A long step whose name never changes (GOAT Toss is one long "turn"): a picture every 45 s all the same.
      if (shot && Date.now() - lastLong > 45000 && Date.now() - keyAt > 45000 && longShots < 12) { lastLong = Date.now(); longShots++; await snap(`${s.ph}-t${Math.round((Date.now() - t0) / 1000)}`, s.key); }
      if (el > 30000) { const nx = await tv.$('[data-host=next]'); if (nx) { await nx.click().catch(() => {}); r.nexts.push(`${s.key} after ${Math.round(el / 1000)}s`); } else if (el > 120000) { r.errs.push('harness: stuck with no Next at ' + s.key); break; } at = Date.now(); }
      await tv.waitForTimeout(350);
    }
    if (r.over) {   // the last points, the podium, final results, then the next-game vote on phones
      for (const [w, nm] of [[2500, 'end-a'], [4000, 'end-b'], [5000, 'end-c'], [7000, 'end-d'], [9000, 'end-e'], [12000, 'end-f']]) { await tv.waitForTimeout(w); await snap(nm, 'over'); if (await tv.$('#endscreen .after')) r.end = true; }
      if (!r.end) { try { await tv.waitForSelector('#endscreen .after', { timeout: 30000 }); r.end = true; } catch {} await snap('end-g', 'over'); }
      for (const { ph } of phones) { const v = await ph.$('[data-vote], [data-next], .nextvote button, .nv button'); if (v) { r.vote = true; await v.click().catch(() => {}); } }
      await tv.waitForTimeout(2500); await snap('end-vote', 'over');
    }
    // Idle time per phone: share of the game spent on "Watch the TV", and the longest stretch of it (seconds).
    r.idle = [];
    for (const { ph } of phones) { const smp = await ph.evaluate(() => window.__idle || []).catch(() => []); let run = 0, longest = 0, wait = 0; for (const [, go] of smp) { if (go) run = 0; else { run += 0.5; wait += 0.5; longest = Math.max(longest, run); } } r.idle.push({ secs: smp.length / 2, waitPerMin: smp.length ? Math.round(wait / (smp.length / 2) * 60) : null, longest }); }
    r.silent = [...new Set(await tv.evaluate(() => window.__silent || []).catch(() => []))];
  } catch (e) { r.errs.push('harness ' + e.message.slice(0, 200)); }
  r.secs = Math.round((Date.now() - t0) / 1000); r.errs = [...new Set(r.errs)].slice(0, 12); r.missing = [...new Set(r.missing)].slice(0, 20);
  await ctx.close();
  fs.writeFileSync(`${dir}/run.json`, JSON.stringify(r, null, 1));
  const iss = r.steps.filter(s => s.tv?.issues?.length).length, scr = r.steps.filter(s => s.phones?.some(p => p.scroll)).length;
  console.log(JSON.stringify({ run: name, over: r.over, end: r.end, vote: r.vote, secs: r.secs, steps: r.steps.length, tvIssues: iss, scroll: scr, nexts: r.nexts.length, slow: r.slow.length, silent: r.silent.length, missing: r.missing.length, errs: r.errs.length, idle: r.idle }));
}
const queue = [...ids];
await Promise.all(Array.from({ length: +process.env.AT_ONCE || 2 }, async () => { while (queue.length) await run(queue.shift()); }));
await b.close();
