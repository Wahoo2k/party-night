// Phone-screen review (5 Dec): one phone plays along with bots; at each new step, a picture of the phone and
// measurements (scrolls, small or covered tap targets, things under the notch or home bar). The notch's numbers are
// put in for env(safe-area-inset-*). Usage: node tools/phoneshots.mjs <outdir> <id...>   (local server on :8765)
// Env: SMALL=375x667 also measures every step at a second size (`at2` in the json, and a -s picture when it scrolls); CLIPS=1 the look
// admin-linked TVs give the phones; HTML=1 also saves each step's page, for tools/phonelook.mjs. PHONE=390x844  INSETS=47,34  CAP=70000  AT_ONCE=3  BOTS=4 (bots beside the phone). Then look at the pictures; <outdir>/<id>.json has the numbers.
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
const out = process.argv[2], ids = process.argv.slice(3), base = process.env.BASE || 'http://localhost:8765/', CAP = +process.env.CAP || 110000;
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: CHROME });
const OWN = JSON.stringify({ linked: true, packs: [], pass: true, admin: true, at: Date.now() });
const [W, H] = (process.env.PHONE || '390x844').split('x').map(Number), [IT, IB] = (process.env.INSETS || '47,34').split(',').map(Number);
const measure = ([IT, IB]) => {
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.15 && r.bottom > 0 && r.top < innerHeight; };
  const label = e => (e.getAttribute('aria-label') || e.textContent || e.placeholder || e.id || e.className || '').toString().trim().replace(/\s+/g, ' ').slice(0, 28);
  const taps = [...document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[data-act],[data-a],[data-pick],[data-v],label')].filter(vis).filter(e => !e.disabled);
  const small = [], covered = [], zoom = [], edge = [];
  for (const e of taps) { const r = e.getBoundingClientRect();
    if ((r.width < 44 || r.height < 40) && !/^(INPUT|TEXTAREA|SELECT|LABEL)$/.test(e.tagName)) small.push(`${label(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && !/checkbox|radio|range|color|file/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16) zoom.push(`${label(e)} ${getComputedStyle(e).fontSize}`);
    const cx = r.left + r.width / 2, cy = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)), top = document.elementFromPoint(cx, cy);
    if (top && top !== e && !e.contains(top) && !top.contains(e) && e.tagName !== 'LABEL') covered.push(`${label(e)} under ${label(top) || top.tagName}`);
    if (r.bottom > innerHeight - IB + 2 && r.top < innerHeight) edge.push(`${label(e)} in home-bar zone`);
    if (r.top < IT - 2 && r.bottom > 0) edge.push(`${label(e)} under notch`);
  }
  const tiny = new Set();
  const tw = document.createTreeWalker(document.getElementById('app') || document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e || !vis(e)) continue; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 12) tiny.add(`${n.nodeValue.trim().slice(0, 24)} ${fs}px`); }
  const de = document.documentElement;
  return { scroll: de.scrollHeight > innerHeight + 4 ? de.scrollHeight - innerHeight : 0, wide: de.scrollWidth > innerWidth + 4, taps: taps.length, small: [...new Set(small)].slice(0, 8), zoom: [...new Set(zoom)], covered: [...new Set(covered)].slice(0, 6), edge: [...new Set(edge)].slice(0, 6), tiny: [...tiny].slice(0, 8), text: (document.getElementById('app')?.innerText || '').replace(/\s+/g, ' ').slice(0, 160) };
};
async function run(id) {
  const r = { id, steps: [], errs: [] }; const t0 = Date.now();
  const tvc = await b.newContext({ viewport: { width: 960, height: 540 } });
  await tvc.route('**/functions/v1/party', route => route.abort());   // keep the test admin link (held packs)
    try {
    const tv = await tvc.newPage(); tv.on('pageerror', e => r.errs.push('tv ' + e.message.slice(0, 140)));
    await tv.goto(base + 'tv.html?local=1&plainbots=1' + (process.env.INTRO ? '&intro=1&clips' : process.env.CLIPS ? '&clips' : '')); await tv.waitForSelector('.code');
    await tv.evaluate(o => { localStorage.clear(); localStorage.setItem('pg-own', o); localStorage.setItem('pg-intro', '1'); }, OWN); await tv.reload(); await tv.waitForSelector('.code');
    const code = (await tv.textContent('.code')).trim();
    // local mode talks over BroadcastChannel: the phone must share the TV's browser context
    const ph = await tvc.newPage(); await ph.setViewportSize({ width: W, height: H }); ph.on('pageerror', e => r.errs.push('phone ' + e.message.slice(0, 140)));
    await ph.addInitScript(() => { const si = window.setInterval; window.setInterval = (fn, ms, ...a) => { if (ms === 1500) { window.__auto = fn; return 0; } return si(fn, ms, ...a); }; });
    await ph.goto(`${base}play.html?local=1&autoplay=1&code=${code}`);
    await ph.evaluate(([t, bt]) => { const fix = css => css.replace(/env\(safe-area-inset-top(,[^)]*)?\)/g, t + 'px').replace(/env\(safe-area-inset-bottom(,[^)]*)?\)/g, bt + 'px');
      for (const st of document.querySelectorAll('style')) st.textContent = fix(st.textContent);
      return Promise.all([...document.querySelectorAll('link[rel=stylesheet]')].filter(l => l.href.startsWith(location.origin)).map(async l => { const s = document.createElement('style'); s.textContent = fix(await (await fetch(l.href)).text()); l.replaceWith(s); })); }, [IT, IB]);
    await ph.waitForTimeout(600);
    const snap = async name => { const m = await ph.evaluate(measure, [IT, IB]).catch(e => ({ err: String(e).slice(0, 80) })); await ph.screenshot({ path: `${out}/${id}-${String(r.steps.length).padStart(2, '0')}-${name}.png` }); const rec = { name, ...m }, file = `${out}/${id}-${String(r.steps.length).padStart(2, '0')}-${name}`; r.steps.push(rec);
      if (process.env.HTML) fs.writeFileSync(file + '.html', await ph.evaluate(() => { document.querySelectorAll('input,textarea').forEach(e => e.setAttribute('value', e.value)); return document.body.outerHTML; }).catch(() => ''));
      if (process.env.SMALL) { const [w, h] = process.env.SMALL.split('x').map(Number); await ph.setViewportSize({ width: w, height: h }); await ph.waitForTimeout(500);   // still has the notch's numbers in, so about 61 px long for a phone without one; tools/phonelook.mjs with PHONE=375x667 is exact
        const s = await ph.evaluate(measure, [20, 0]).catch(() => ({})); rec.at2 = { scroll: s.scroll, wide: s.wide, small: s.small }; if (s.scroll || s.wide) await ph.screenshot({ path: file + '-s.png', fullPage: true });
        await ph.setViewportSize({ width: W, height: H }); await ph.waitForTimeout(200); } };
    await ph.fill('#name', 'Tom').catch(() => {}); await ph.click('#join').catch(() => {}); await ph.waitForTimeout(900);
    for (let i = 0; i < (+process.env.BOTS || 4); i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(120); }
    await tv.evaluate(g => document.querySelector(`.gcard[data-game=${g}]`)?.click(), id); await tv.waitForTimeout(400);
    for (let i = 0; i < 6 && await tv.$('[data-host=start][disabled]'); i++) { await tv.click('[data-host=addbot]').catch(() => {}); await tv.waitForTimeout(150); }
    await ph.waitForTimeout(500); await snap('picked');
    await tv.click('[data-host=start]', { timeout: 5000 }).catch(() => {});
    if (process.env.INTRO) {   // only the steps before the game: the title, the ready screen, the sample round
      const tvs = n => tv.screenshot({ path: `${out}/${id}-tv-${n}.png` });
      await ph.waitForTimeout(1500); await snap('title'); await tvs('title');
      await ph.waitForSelector('#rdy', { timeout: 15000 }); await ph.waitForTimeout(1500); await snap('ready'); await tvs('ready');
      r.focus = await tv.evaluate(() => document.activeElement?.dataset?.host || '');
      await ph.click('#howto'); await ph.waitForSelector('#skipwalk', { timeout: 8000 }); await ph.waitForTimeout(1500); await snap('sample'); await tvs('sample'); await ph.click('#skipwalk'); await ph.waitForSelector('#rdy', { timeout: 8000 }); await ph.waitForTimeout(1000);
      await ph.click('#rdy'); await ph.waitForTimeout(1500); r.started = await tv.evaluate(() => !!window.__st?.()); await snap('started'); await tvs('started');
      r.secs = Math.round((Date.now() - t0) / 1000); await tvc.close(); fs.writeFileSync(`${out}/${id}.json`, JSON.stringify(r, null, 1)); return console.log(id, r.secs + 's', 'started', r.started, 'focus', r.focus, r.steps.map(x => x.name + ':' + (x.scroll ?? '') + (x.covered?.length ? ' covered ' + x.covered : '') + (x.small?.length ? ' small ' + x.small : '')).join(' | '), r.errs);
    }
    const st = () => tv.evaluate(() => { const s = window.__st?.(); return s ? { ph: s.phase, key: [s.phase, s.round].join('|') } : { ph: '_none', key: '' }; });
    let last = '', at = Date.now(), shot = false; const seen = {};
    while (Date.now() - t0 < CAP) {
      const s = await st();
      if (s.key !== last) { last = s.key; at = Date.now(); shot = false; }
      if (s.ph === '_none') { const go = await tv.$('[data-host=start]:not([disabled])'); if (go) await go.click().catch(() => {}); }
      const el = Date.now() - at;
      if (s.ph !== '_none' && !shot && el > 1500) { shot = true; seen[s.ph] = (seen[s.ph] || 0) + 1; if (seen[s.ph] <= 2) await snap(s.ph + (seen[s.ph] > 1 ? '2' : '')); if (s.ph === 'over') break; }
      if (shot && el > 2200) { await ph.click('#hsok', { timeout: 100 }).catch(() => {}); await ph.click('#rdy', { timeout: 100 }).catch(() => {}); await ph.evaluate(() => window.__auto?.()).catch(() => {}); }
      if (shot && el > 5200 && !seen[s.ph + '!sent'] ) { seen[s.ph + '!sent'] = 1; await snap(s.ph + '-after'); }
      if (el > 28000) { await tv.click('[data-host=next]').catch(() => {}); at = Date.now(); }
      await tv.waitForTimeout(350);
    }
    if (last.startsWith('over')) { await ph.waitForTimeout(9000); await snap('end1'); await ph.waitForTimeout(14000); await snap('end2'); }
  } catch (e) { r.errs.push('harness ' + e.message.slice(0, 140)); }
  r.secs = Math.round((Date.now() - t0) / 1000); r.errs = [...new Set(r.errs)].slice(0, 4);
  await tvc.close();
  fs.writeFileSync(`${out}/${id}.json`, JSON.stringify(r, null, 1));
  console.log(id, r.secs + 's', r.steps.length, 'steps', r.errs.length ? r.errs : '');
}
const queue = [...ids];
await Promise.all(Array.from({ length: +process.env.AT_ONCE || 3 }, async () => { while (queue.length) await run(queue.shift()); }));
await b.close();
