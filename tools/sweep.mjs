// Quality sweep (Tom, 1 Dec: "Do all eight"). Plays every game in the browser with 4 bots and one real phone that
// does nothing, at the TV app's size (960×540) and a small phone (375×667), and reports per game:
//   tvIssues    text off the screen, cut short, or sitting on top of other text, per phase
//   phoneScroll phone screens taller than the phone (you'd have to scroll)
//   rebuilds    phases where the idle phone's screen was rebuilt over and over (loses typing, drawing, pinching)
//   end         whether the end screen (podium and what's next) appeared after the game
// Usage: node tools/sweep.mjs <outdir> [ids...] (all games if none). Needs the local server. Runs 4 games at a time.
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
const out = process.argv[2], base = (process.env.BASE || 'http://localhost:8765/'), CAP = +process.env.CAP || 240000, AT_ONCE = +process.env.AT_ONCE || 4;
let ids = process.argv.slice(3);
if (!ids.length) { const { INFO } = await import('../js/games/list.js'); ids = Object.keys(INFO); }
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME });
const OWN = JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() });

// Text that is off screen, cut short with "…", or overlapping other text (ignoring things meant to sit on top: pop-ups).
const tvCheck = () => {
  const out = [], W = innerWidth, H = innerHeight, boxes = [];
  for (const el of document.querySelectorAll('#app *')) {
    if (!el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el); let op = 1; for (let p = el; p && op >= 0.2; p = p.parentElement) op *= +getComputedStyle(p).opacity; if (cs.visibility === 'hidden' || op < 0.2) continue;   // a parent still faded out (waiting to animate in) hides it too
    if (el.closest('.sgain,.leadflag,.callouts,.cshout,.scalls,.fxflash,.ttl,.titlecard,[aria-hidden=true],.fireflies')) continue;
    // Stamps are meant to land on what they judge (a card, a picture), and the two faces of a flip card share one box
    // with one face turned away (8 Dec: Blackjack's "Lose" on the cards, Straight Face's "?" over the number): skip them.
    if (el.closest('[class*=stamp]') || cs.backfaceVisibility === 'hidden') continue;
    const t = el.textContent.trim().slice(0, 30);
    if (r.right > W + 4 || r.bottom > H + 4 || r.left < -4 || r.top < -4) out.push('off screen: ' + t);
    if (el.scrollWidth > el.clientWidth + 6 && cs.textOverflow === 'ellipsis') out.push('cut short: ' + t);
    // The text itself, line by line (a sentence that wraps is not one big box), cut to its own box (a big font's glyph
    // area is taller than its line, and clipped text is not seen).
    const rs = [];
    for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) { const x = { left: Math.max(q.left, r.left), right: Math.min(q.right, r.right), top: Math.max(q.top, r.top), bottom: Math.min(q.bottom, r.bottom) }; if (x.right - x.left > 1 && x.bottom - x.top > 1) rs.push(x); } }
    boxes.push({ el, r, t, rs });
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], c = boxes[j]; if (a.el.contains(c.el) || c.el.contains(a.el)) continue;
    if (a.rs.some(p => c.rs.some(q => { const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); return w > 6 && h > 6 && w * h > 0.25 * Math.min((p.right - p.left) * (p.bottom - p.top), (q.right - q.left) * (q.bottom - q.top)); }))) out.push(`overlap: "${a.t}" / "${c.t}"`);
  }
  return [...new Set(out)].slice(0, 6);
};
const phoneCheck = () => ({ scroll: document.documentElement.scrollHeight > innerHeight + 4, wide: document.documentElement.scrollWidth > innerWidth + 4 });

async function run(id) {
  const r = { id, phases: [], tvIssues: {}, phoneScroll: [], rebuilds: {}, errs: [], over: false, end: false, secs: 0 };
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 } });
  await ctx.route('**/functions/v1/party', route => route.abort());   // keep the test admin link (held packs)
  const t0 = Date.now();
  try {
    const tv = await ctx.newPage(); tv.on('pageerror', e => r.errs.push('tv ' + e.message.slice(0, 140)));
    await tv.goto(base + 'tv.html?local=1'); await tv.waitForSelector('.code');
    await tv.evaluate(o => { localStorage.clear(); localStorage.setItem('pg-own', o); localStorage.setItem('pg-intro', '1'); }, OWN); await tv.reload(); await tv.waitForSelector('.code');
    const code = (await tv.textContent('.code')).trim();
    const ph = await ctx.newPage(); await ph.setViewportSize({ width: +(process.env.PHONE || '375x667').split('x')[0], height: +(process.env.PHONE || '375x667').split('x')[1] }); ph.on('pageerror', e => r.errs.push('phone ' + e.message.slice(0, 140)));
    await ph.goto(`${base}play.html?local=1&autoplay=1&code=${code}`); await ph.fill('#name', 'Tom').catch(() => {}); await ph.click('#join').catch(() => {});
    // Count how often the phone's screen is rebuilt, per phase.
    await ph.evaluate(() => { window.__rb = 0; const app = document.getElementById('app') || document.body; new MutationObserver(ms => { if (ms.some(m => m.type === 'childList' && m.target === app)) window.__rb++; }).observe(app, { childList: true }); });
    for (let i = 0; i < 4; i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(120); }
    await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`)?.click(), id); await tv.waitForTimeout(400);
    for (let i = 0; i < 6 && await tv.$('[data-host=start][disabled]'); i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(150); }
    await tv.click('[data-host=start]', { timeout: 5000 }).catch(() => {});
    const st = () => tv.evaluate(() => { const s = window.__st?.(); return s ? { ph: s.phase, key: [s.phase, s.round].join('|') } : { ph: '_none', key: '' }; });
    let last = '', lastChange = Date.now(), phaseAt = Date.now(), rb0 = 0;
    while (Date.now() - t0 < CAP) {
      const s = await st();
      if (s.key !== last) {
        // The phase just ended: how many rebuilds did the idle phone see, per second, with no change of phase?
        const rb = await ph.evaluate(() => window.__rb).catch(() => 0), secs = (Date.now() - phaseAt) / 1000;
        if (last && secs > 3 && (rb - rb0) / secs > 0.9) r.rebuilds[last.split('|')[0]] = Math.round((rb - rb0) / secs * 10) / 10;
        last = s.key; lastChange = phaseAt = Date.now(); rb0 = await ph.evaluate(() => window.__rb).catch(() => 0);
        await ph.click('#hsok', { timeout: 200 }).catch(() => {}); await ph.click('#rdy', { timeout: 200 }).catch(() => {});
      }
      if (s.ph === '_none') { const go = await tv.$('[data-host=start]:not([disabled])'); if (go) await go.click().catch(() => {}); }
      if (s.ph !== '_none' && !r.phases.includes(s.ph) && Date.now() - phaseAt > 2500) {
        r.phases.push(s.ph);
        const tvi = await tv.evaluate(tvCheck).catch(() => []); if (tvi.length) { r.tvIssues[s.ph] = tvi; await tv.screenshot({ path: `${out}/${id}-${s.ph}-tv.png` }); }
        const pc = await ph.evaluate(phoneCheck).catch(() => ({})); if (pc.scroll || pc.wide) { r.phoneScroll.push(s.ph + (pc.wide ? ' (wide)' : '')); await ph.screenshot({ path: `${out}/${id}-${s.ph}-phone.png`, fullPage: true }); }
        if (s.ph === 'over') { r.over = true; break; }
      }
      if (Date.now() - lastChange > 30000) { await tv.click('[data-host=next]').catch(() => {}); lastChange = Date.now(); }
      await tv.waitForTimeout(400);
    }
    if (r.over) { try { await tv.waitForSelector('#endscreen .after, #app .after', { timeout: 40000 }); r.end = true; const e = await tv.evaluate(tvCheck); if (e.length) { r.tvIssues.endscreen = e; } await tv.screenshot({ path: `${out}/${id}-endscreen.png` }); } catch { await tv.screenshot({ path: `${out}/${id}-noend.png` }); } }
  } catch (e) { r.errs.push('harness ' + e.message.slice(0, 140)); }
  if (!r.phases.length) r.errs.unshift('harness: the game did not start (no card in the launcher?)');   // not a clean result
  else if (!r.over) r.errs.unshift(`harness: stopped at the ${Math.round(CAP / 1000)} s cap before the end (raise CAP, in ms)`);
  r.secs = Math.round((Date.now() - t0) / 1000); r.errs = [...new Set(r.errs)].slice(0, 4);
  await ctx.close();
  fs.writeFileSync(`${out}/${id}.json`, JSON.stringify(r, null, 1));
  console.log(JSON.stringify({ id, over: r.over, end: r.end, secs: r.secs, tv: Object.keys(r.tvIssues).length, scroll: r.phoneScroll.length, rebuilds: Object.keys(r.rebuilds).length, errs: r.errs.length }));
}
const queue = [...ids];
await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (queue.length) await run(queue.shift()); }));
await b.close();
