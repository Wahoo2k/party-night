// Plays a whole game by itself for the camera: the TV's own bots are the other players, and the phone we film is
// played with a finger (the same choices a bot would make, tapped, typed or drawn on the real buttons). A script only has
// to say which moments to keep, by the step they happen in: { at: 'vote:2', a: 1, d: 6 } is six seconds of the second
// time the game reached `vote`, one second in. SCOUT=1 films nothing: it plays the game to the end once, saves a small
// picture of both screens every couple of seconds and writes down when each step came (scout.json).
import fs from 'fs';
export const TVPATCH = [
  ['const a = g.botAct(botView(g, host.state, p.pid));', 'const v_ = botView(g, host.state, p.pid), a0_ = g.botAct(v_), a = window.__bot ? window.__bot(p.name, host.state, v_, a0_) : a0_;'],
  ['(DEMO ? 1200 + Math.random() * 2600 : 2000 + Math.random() * 6000)', '(window.__pace || 1200) + Math.random() * (window.__spread || 2600)'],
  ["if (typeof a.text === 'string' && !DEMO) at += a.text.length * 120;", ''],
  ['const trialOn = () =>', 'const trialOn = () => false && '],   // what customers see: no crowd shouts, no rendered wipes
];
export const PHPATCH = [["if (params.has('local') && params.has('autoplay')) {", "window.__P = { v, G, send }; if (params.has('local') && params.has('autoplay')) {"]];
const VIS = `(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 4 && r.height > 4 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > .15 && !e.disabled && r.top < innerHeight && r.bottom > 0; })`;
// Finds what to press for this choice; marks it data-gv so the finger can go there.
const FIND = `(a => { const vis = ${VIS}, app = document.getElementById('app'); document.querySelectorAll('[data-gv]').forEach(e => e.removeAttribute('data-gv'));
  const mark = (e, k) => { e.setAttribute('data-gv', k); return '[data-gv="' + k + '"]'; };
  const text = Object.entries(a).find(([k, v]) => k !== 'type' && typeof v === 'string' && ['text', 'word', 'guess', 'answer', 'name', 'line', 'clue', 'title', 'catch'].includes(k))?.[1];
  const inp = [...app.querySelectorAll('input:not([type=hidden]):not([type=range]):not([type=checkbox]):not([type=radio]), textarea')].filter(vis);
  const go = root => [...root.querySelectorAll('button')].filter(vis).filter(b => !b.matches('.ghost, .reactbtn, .twb, .gtwist') && !b.closest('.reacts, .aim, .cheers'));
  const list = Object.values(a).find(v => Array.isArray(v) && v.length && v.every(x => typeof x === 'string'));
  if (list && inp.length > 1) { const b = go(inp[0].closest('form') || app).at(-1); return { fields: inp.slice(0, list.length).map((e, i) => [mark(e, 'in' + i), list[i]]), go: b && mark(b, 'go') }; }
  if (text && inp.length) { const i = inp[0], f = i.closest('form') || app, b = f.querySelector('button[type=submit]:not([disabled])') || go(f)[0] || go(app).at(-1); return { type: mark(i, 'in'), text: String(text), go: b && mark(b, 'go') }; }
  const vals = Object.entries(a).filter(([k, v]) => k !== 'type' && k !== '_now' && (typeof v !== 'object' || v === null)).map(([k, v]) => [k, String(v)]);
  let best = null, top = 0;
  for (const e of app.querySelectorAll('button, [data-act], [data-a], [data-pick], [data-vote], [data-v], [data-id], [data-i], [role=button], [data-k], [onclick]')) { if (!vis(e) || e.closest('.reacts, .aim, .teampick, .cheers') || e.matches('.reactbtn')) continue; let s = 0; const d = Object.entries(e.dataset);
    for (const [k, v] of vals) for (const [dk, dv] of d) if (dv === v) s += dk === k ? 4 : 3;
    if (vals.length > 1 && d.some(([, dv]) => dv === vals.map(([, v]) => v).join(','))) s += 6;
    if ((e.dataset[a.type] ?? e.dataset[a.type.toLowerCase()]) !== undefined) s += s || !vals.length || e.dataset[a.type] === '' ? 4 : 0;
    if (!vals.length || !s) { for (const [, dv] of d) if (dv === a.type) s += 3; if (e.id && (e.id === a.type || e.id.includes(a.type))) s += 2; }
    if (!s && d.some(([dk]) => dk.length > 2 && a.type.toLowerCase().startsWith(dk.toLowerCase()))) s += 3;
    if (vals.some(([, v]) => v.length > 1 && e.textContent.trim().toLowerCase() === v.toLowerCase())) s += 3;
    if (s > top) { top = s; best = e; } }
  const b = go(app).filter(e => !Object.keys(e.dataset).length || e.id), lock = b.find(e => /lock|done|send|submit|confirm|ready|that's it|save/i.test(e.textContent));
  if (best) { const on = best.matches('.on, .sel, .picked, .mine, [aria-pressed=true]') && lock; return { tap: mark(on ? lock : best, 'go'), more: !!lock }; }
  if (lock) return { tap: mark(lock, 'go') }; if (b.length === 1) return { tap: mark(b[0], 'go') };
  return null; })`;
// A press that survives the screen being redrawn while the finger is on its way: looked up again just before it lands.
async function press(F, act, k, s) {
  const find = async () => { const f = await F.ph.evaluate(`${FIND}(${JSON.stringify(act)})`); return f && (f[k] || f.tap || f.go); };
  let q = await find(); if (!q) return false; let [x, y] = await F.box(q); await F.to(x, y, s);
  if (!await F.ph.$(q)) { q = await find(); if (!q) return false; [x, y] = await F.box(q); if (Math.hypot(x - F.pos[0], y - F.pos[1]) > 12) await F.to(x, y, 0.15); }
  await F.ph.evaluate(q => { __finger(null, null, true); const e = document.querySelector(q), r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    e.focus?.({ preventScroll: true }); e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); if (e.isConnected) e.click(); }, q);
  await F.run(0.13); await F.ph.evaluate(() => __finger(null, null, false)); return true;
}
export async function auto(F, script, { scout, out, shot }) {
  const { tv, ph } = F, seen = {}, steps = [], fell = {}; let key = '', at0 = 0, last = '', lastStill = -9, over = 0;
  if (script.bots) await tv.evaluate(s => { window.__bot = (0, eval)(s); }, `(${script.bots})`);
  if (script.nora) await ph.evaluate(s => { window.__nora = (0, eval)(s); }, `(${script.nora})`);
  if (script.key) await tv.evaluate(s => { window.__key = (0, eval)(s); }, `(${script.key})`);
  if (script.pace) await tv.evaluate(([a, b]) => { window.__pace = a; window.__spread = b; }, script.pace);
  const wins = (script.edit || []).map((x, i) => ({ ...x, i, name: 'w' + i })).filter(x => x.at && !/^(pre|post):/.test(x.at));   // pre: and post: shots are marked by the script itself
  // Runs after every step of the clock: which step of the game are we in, and is this a moment to keep?
  const look = async () => {
    const s = await tv.evaluate(() => { const s = window.__st?.(); const c = document.querySelector('.ceremony, #endscreen'); return s ? { p: String(s.phase), r: s.round ?? '', e: s.eventId ?? '', k: window.__key ? window.__key(s) : '', c: c ? (document.querySelector('#endscreen .after') ? 'after' : c.className || 'end') : '' } : { p: '_', r: '', e: '' }; });
    const k = s.p + '|' + s.r + '|' + (s.k ?? ''); if (k !== key) { key = k; seen[s.p] = (seen[s.p] || 0) + 1; at0 = F.vt(); steps.push({ step: `${s.p}:${seen[s.p]}`, r: s.r, t: +(at0 / 1000).toFixed(2) }); F.log(steps.at(-1).step + ' r' + s.r); }
    const el = (F.vt() - at0) / 1000, step = `${s.p}:${seen[s.p]}`; F.step = step; F.el = el;
    if (scout) { if (F.vt() / 1000 - lastStill >= (scout > 1 ? scout : 2.5) * (el > 40 ? 5 : el > 20 ? 2 : 1) || Math.abs(el - 1.2) < 0.017) { lastStill = F.vt() / 1000; await shot(step, el); } }
    else { let on = false, phone = false; for (const w of wins) { if (w.done) continue; if (w.at === step && !w.on && el >= w.a - 0.001) { w.on = F.vt(); F.mark(w.name); } if (w.on !== undefined && w.on) { const u = (F.vt() - w.on) / 1000; if (u < w.d + 0.1) { on = true; phone ||= u < 0.8 || w.cam.some(([a, c], i) => /both|phone/.test(c) && u > a - 0.2 && u < (w.cam[i + 1]?.[0] ?? 99) + 0.8); } else w.done = true; } } F.roll(on); F.phoneOn = phone; }   // the phone's picture is only taken while it is in the shot
    F.over = s.p === 'over'; return s;
  };
  F.hook = look;
  const due = {}; let wait = 0, again = 0;
  const cap = script.cap || 1500; const end = script.after ?? 24;
  while (F.vt() < cap * 1000) {
    await F.run(0.1);
    if (F.over) { over ||= F.vt(); if (F.vt() - over > end * 1000) break; continue; }
    if (!scout && wins.length && wins.every(w => w.done)) break;
    const el = F.el;
    const nx = script.next?.[F.step] ?? script.next?.[F.step.split(':')[0]];
    if (nx !== undefined && el > nx) { await tv.evaluate(() => (document.querySelector('[data-host=next]') || {}).click?.()); await F.run(0.3); continue; }
    if (nx === undefined && el > (script.stuck || 45) && F.vt() - wait > 8000) { wait = F.vt(); const w = await tv.evaluate(() => { const s = __st(), b = document.querySelector('[data-host=next]'); if (b && !(s.deadline > Date.now())) { b.click(); return 1; } return 0; }); if (w) F.log('pressed Next at ' + F.step); }
    if (script.tick && await script.tick(F, F.step, el)) continue;   // a script's own hands, for a game a bot can't play on a phone
    // What only bots are told (the right answer, the words in a grid): borrowed from another player's view, so the phone plays well too.
    const hint = await tv.evaluate(() => { try { const h = window.__host, b = h.players.find(p => p.bot), v = window.__game().phoneView(h.state, b.pid); return Object.fromEntries(Object.entries(v || {}).filter(([k, x]) => k[0] === '_' && !['_listen', '_seed'].includes(k) && x !== undefined)); } catch { return {}; } });
    const a = await ph.evaluate(hint => { document.querySelector('#hsok')?.click(); const P = window.__P; if (!P?.v || !P.G?.botAct || P.v._listen) return null; P.v._seed = 'nora'; for (const k in hint) if (P.v[k] === undefined) P.v[k] = hint[k]; let a = null; try { a = P.G.botAct(P.v, Math.random); } catch (e) { if (!window.__nora) return { err: e.message }; } if (window.__nora) a = window.__nora(P.v, a); return a || null; }, hint);
    if (!a || a.err) { if (a?.err && !fell[a.err]) { fell[a.err] = 1; F.log('phone bot: ' + a.err); } continue; }
    const id = F.step + '|' + a.type; due[id] ||= F.vt() + (a._now ? 0 : 1000 * (script.think?.[F.step] ?? script.think?.[F.step.split(':')[0]] ?? 2)); if (F.vt() < due[id]) continue;
    const { _now, ...act } = a, sig = id + JSON.stringify(act).slice(0, 200);
    const say = why => { const k = act.type + ' ' + why; if (!fell[k]) { fell[k] = 1; F.log(`phone: ${k} ${JSON.stringify(act).slice(0, 120)}`); } };
    try {
      const own = script.do?.[act.type];
      if (sig === last && !own && ++again > 2) { again = 0; say('sent by hand'); await ph.evaluate(a => __P.send(a), act); await F.run(0.5); last = ''; due[id] = F.vt() + 700; continue; }
      if (own && await own(F, act) !== false) { last = sig; due[id] = F.vt() + 600; continue; }
      if (act.strokes && act.type === 'draw' && await ph.$('#skc')) { await F.draw(act.strokes, script.drawSpeed); last = sig; due[id] = F.vt() + 900; continue; }
      const f = await ph.evaluate(`${FIND}(${JSON.stringify(act)})`);
      if (!f) { say('no button'); await ph.evaluate(a => __P.send(a), act); await F.run(0.3); due[id] = F.vt() + 700; continue; }
      if (f.fields) { for (const [q, t] of f.fields) { await F.type(q, t, script.typing || 3); await F.run(0.3); } if (f.go) await F.tap(await F.ph.$(f.go) ? f.go : '#none', 0.35); }
      else if (f.type) { await F.type(f.type, f.text, script.typing || 3); await F.run(0.35); if (f.go) await press(F, act, 'go', 0.35); }
      else { await press(F, act, 'tap', _now ? 0.12 : 0.5); if (f.more) { await F.run(0.35); const g = await ph.evaluate(`${FIND}(${JSON.stringify(act)})`); if (g?.tap && await ph.evaluate(() => /lock|done|send|submit|confirm|ready/i.test(document.querySelector('[data-gv=go]')?.textContent || ''))) await F.tap(g.tap, 0.4); } }
      await F.run(0.35); F.hideFinger(); last = sig; due[id] = F.vt() + (act.type === 'tap' ? 150 : 900);
    } catch (e) { say('failed: ' + e.message.split('\n')[0].slice(0, 90)); await ph.evaluate(a => __P.send(a), act).catch(() => {}); await F.run(0.4); due[id] = F.vt() + 900; }
  }
  F.log('done, over ' + !!over);
  // What the host said, and in which step: these clips play in the cut wherever a shot has no line of its own.
  if (scout) { const said = await tv.evaluate(() => __vt.log.filter(e => /audio\/voice/.test(e.url || '')).map(e => [e.t, e.url, e.dur])); const rows = Object.fromEntries(fs.readFileSync(new URL('../../audio/record-list.csv', import.meta.url), 'utf8').split('\n').map(l => [l.split(',')[0], l.split(',').slice(4).join(',').replace(/^"|"$/g, '')]));
    fs.writeFileSync(`${out}/said.txt`, said.map(([t, u, d]) => { const st = steps.filter(x => x.t <= t).at(-1) || steps[0]; return `${st.step} +${(t - st.t).toFixed(1)} (${d.toFixed(1)}s) ${rows[u.match(/voice\/(.+)\.mp3/)[1]]}`; }).join('\n')); }
  if (!scout) for (const w of wins) if (!w.on) F.log(`MISSED ${w.at}+${w.a}`);
  fs.writeFileSync(`${out}/steps.json`, JSON.stringify(steps));
}
