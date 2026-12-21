// Pie Panic (20 Dec; admin-linked TVs only): the test of the "eyes on the TV, phone as a blind controller" style from
// the arcade ideas list. Everyone is on one kitchen floor on the TV and steers by dragging a thumb anywhere on the
// phone, without looking down. One player is holding a hot pie. Bump into someone to hand it over. A fuse nobody can
// see runs down, and whoever is holding the pie when it bursts gets nothing for that pie; everyone else scores.
// Its main job is to find out whether the delay from a phone to the TV is small enough over real Wi-Fi for steering
// to feel right. So the phone measures it: every 1.5 s it pings the TV and times the answer, and the TV logs each
// phone's numbers when the game ends (party.events kind 'lag') and shows them on the end screen.
// How it runs: the TV owns the floor. Phones send only where the thumb points (16 directions, three speeds, only when
// it changes, at most 10 times a second) on their own lane to the TV (js/net.js openLane), so the room channel and the
// project's message allowance aren't flooded. The TV steps everyone 60 times a second (advance) inside its own frame
// loop and the shell's tick, and asks the shell for a full update only when the pie changes hands or bursts.
// The floor is one <canvas> kept across redraws, like Gum Shy and Medal Rush.
import { esc } from '../ui.js';
import { winnerLine, topNames, nth } from './say.js';
export const REV = '2026-12-20-pie';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=pie]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/pie.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'pie'; document.head.append(l); }

export const meta = {
  id: 'pie',
  name: 'Pie Panic',
  min: 3,
  max: 12,
  kids: true,
  blurb: 'Steer with your thumb, eyes on the TV. Bump someone to pass the hot pie before it bursts.',
};

export const W = 1600, H = 900, R = 58;          // the floor, in floor units; R is a player's radius
export const SPEED = 500, HOLD_SPEED = 575;      // floor units a second; the pie holder is a little faster, so a chase can end
export const SAFE = 100;                         // points for everyone not holding the pie when it bursts
export const PIES = 10, SHORT_PIES = 5;
export const FUSE = [9000, 20000];               // each pie's hidden fuse, in ms
export const NO_BACK = 1000;                     // no handing it straight back for this long
export const TIMES = { ready: 10000, burst: 4000 };
export const TIMESUP_CLIP = [];
const STEP = 1000 / 60;

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const isFinal = s => s.r === s.rounds - 1;

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'pie', players: players.map(p => ({ pid: p.pid, name: p.name, ...(p.bot ? { bot: true } : {}) })), r: 0, round: 0, scores: {}, stat: {}, seed: Math.floor(rnd() * 1000) };
  s.rounds = opts.short ? SHORT_PIES : PIES;
  s.fuses = Array.from({ length: s.rounds }, () => FUSE[0] + Math.floor(rnd() * (FUSE[1] - FUSE[0])));
  if (opts.walk) s.sample = true;   // the sample round: nobody's thumb is on it, so everyone is steered like a bot
  s.pos = {}; s.vel = {}; s.in = {}; s.lag = {};
  const n = s.players.length;
  s.players.forEach((p, i) => {
    s.scores[p.pid] = 0; s.stat[p.pid] = { burnt: 0, passes: 0 };
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    s.pos[p.pid] = [Math.round(W / 2 + Math.cos(a) * 330), Math.round(H / 2 + Math.sin(a) * 260)]; s.vel[p.pid] = [0, 0];
  });
  const now = Date.now();
  s.phase = 'ready'; s.round = 1; s.deadline = now + TIMES.ready; s.simAt = now; s.holder = null; s.eventId = 0;
  return s;
}

function startPie(s, now, rnd = Math.random) {
  const pool = s.players.filter(p => p.pid !== s.burnt || s.players.length <= 2);
  s.phase = 'play'; s.round++; s.deadline = 0; s.simAt = Math.max(s.simAt || 0, now - 50);
  s.holder = pool[Math.floor(rnd() * pool.length)].pid; s.from = null; s.noBack = 0; s.passAt = 0;
  s.pieAt = now; s.fuseAt = now + s.fuses[s.r]; s.burnt = null; s.got = null;
  s.eventId++; s.ev = 'new';
}
function burst(s, now) {
  const x = isFinal(s) ? 2 : 1;
  s.phase = 'burst'; s.round++; s.burnt = s.holder; s.deadline = now + TIMES.burst; s.burstAt = now;
  s.got = {};
  s.players.forEach(p => { s.got[p.pid] = p.pid === s.burnt ? 0 : SAFE * x; s.scores[p.pid] += s.got[p.pid]; });
  if (s.stat[s.burnt]) s.stat[s.burnt].burnt++;
  s.eventId++; s.ev = 'burst';
}

// A thumb position from a phone: [x, y], each -1 to 1 (length at most 1).
function setStick(s, pid, x, y) {
  if (s.scores[pid] === undefined || !['ready', 'play', 'burst'].includes(s.phase)) return false;
  x = Number(x); y = Number(y); if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  s.in[pid] = [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000];
  return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (a && a.type === 'stick') { advance(s, now); setStick(s, pid, a.x, a.y); }
  return s;
}
// The lane carries the sticks; this fast lane only matters for a phone that couldn't open its lane.
export function liveAct(s, pid, a, now = Date.now()) {
  if (!a || a.type !== 'stick') return false;
  live(s); advance(s, now); setStick(s, pid, a.x, a.y); return true;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') startPie(s, now, rnd);
  else if (s.phase === 'play') burst(s, now);
  else if (s.phase === 'burst') { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; s.holder = null; } else startPie(s, now, rnd); }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  live(s);
  advance(s, now);
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

// ---------- the floor ----------
// Steps everyone forward to `now` in fixed 1/60 s steps. True when the pie changed hands or burst.
export function advance(s, now = Date.now()) {
  if (!['ready', 'play', 'burst'].includes(s.phase)) return false;
  // (The shell moves every time in the state later while a title card covers the screen, simAt included.)
  let t = Math.min(s.simAt || now, now), hit = false;
  if (now - t > 3000) t = now - 3000;
  while (t + STEP <= now) { t += STEP; if (step(s, STEP / 1000, t)) hit = true; if (s.phase === 'burst' && s.ev === 'burst' && s.burstAt === t) break; }
  s.simAt = t;
  return hit;
}
function steer(s, p, i, t) {
  const me = s.pos[p.pid];
  const wander = [Math.cos(t / 1300 + i * 1.7) * 0.5, Math.sin(t / 1700 + i * 2.3) * 0.45];
  const home = [(W / 2 - me[0]) / W, (H / 2 - me[1]) / H];
  if (s.phase !== 'play') return [wander[0] + home[0], wander[1] + home[1]];
  const h = s.pos[s.holder];
  if (p.pid === s.holder) {
    let best = null, bd = Infinity;
    for (const q of s.players) { if (q.pid === p.pid || (q.pid === s.from && t < s.noBack)) continue; const d = Math.hypot(s.pos[q.pid][0] - me[0], s.pos[q.pid][1] - me[1]); if (d < bd) { bd = d; best = q.pid; } }
    if (!best) return wander;
    const o = s.pos[best], d = bd || 1;
    return [((o[0] - me[0]) / d) * 0.85, ((o[1] - me[1]) / d) * 0.85];
  }
  const dx = me[0] - h[0], dy = me[1] - h[1], d = Math.hypot(dx, dy) || 1;
  if (d > 520) return [wander[0] * 0.6 + home[0], wander[1] * 0.6 + home[1]];
  // Run away, but bend toward the middle near a wall, so bots don't sit in a corner.
  return [(dx / d) * 0.8 + home[0] * 1.6 + wander[1] * 0.3, (dy / d) * 0.8 + home[1] * 1.6 + wander[0] * 0.3];
}
function step(s, dt, t) {
  let hit = false;
  const ps = s.players;
  ps.forEach((p, i) => {
    const pid = p.pid, pos = s.pos[pid] || (s.pos[pid] = [W / 2, H / 2]), vel = s.vel[pid] || (s.vel[pid] = [0, 0]);
    let [ix, iy] = p.bot || s.sample ? steer(s, p, i, t) : s.in[pid] || [0, 0];
    const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    const sp = pid === s.holder && s.phase === 'play' ? HOLD_SPEED : SPEED, k = Math.min(1, dt * 12);
    vel[0] += (ix * sp - vel[0]) * k; vel[1] += (iy * sp - vel[1]) * k;
    pos[0] = Math.max(R, Math.min(W - R, pos[0] + vel[0] * dt)); pos[1] = Math.max(R, Math.min(H - R, pos[1] + vel[1] * dt));
  });
  // The pie changes hands on a bump (before the push apart, which would undo the touch).
  if (s.phase === 'play' && s.holder) {
    const h = s.pos[s.holder];
    for (const q of ps) {
      if (q.pid === s.holder || (q.pid === s.from && t < s.noBack)) continue;
      const o = s.pos[q.pid];
      if (Math.hypot(o[0] - h[0], o[1] - h[1]) < R * 2 + 8) {
        if (s.stat[s.holder]) s.stat[s.holder].passes++;
        s.from = s.holder; s.holder = q.pid; s.noBack = t + NO_BACK; s.passAt = t; s.passes = (s.passes || 0) + 1;
        s.eventId++; s.ev = 'pass'; hit = true; break;
      }
    }
  }
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const a = s.pos[ps[i].pid], b = s.pos[ps[j].pid]; let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    if (d >= R * 2) continue;
    if (d < 0.01) { dx = 1; dy = 0; d = 1; }
    const push = (R * 2 - d) / 2, ux = dx / d, uy = dy / d;
    a[0] = Math.max(R, Math.min(W - R, a[0] - ux * push)); a[1] = Math.max(R, Math.min(H - R, a[1] - uy * push));
    b[0] = Math.max(R, Math.min(W - R, b[0] + ux * push)); b[1] = Math.max(R, Math.min(H - R, b[1] + uy * push));
  }
  if (s.phase === 'play' && t >= s.fuseAt) { burst(s, t); hit = true; }
  return hit;
}

// Quick Hands: passed the pie the most. Pie Magnet: held it the most times when it burst (at least three).
export function endAwards(s) {
  if (s.r < 3 || s.players.length < 3) return [];
  const out = [], st = p => s.stat[p.pid];
  const passers = [...s.players].sort((a, b) => st(b).passes - st(a).passes);
  if (st(passers[0]).passes >= 3 && !(passers[1] && st(passers[1]).passes === st(passers[0]).passes)) out.push(['🥧 Quick Hands', passers[0].name, `passed the pie ${st(passers[0]).passes} times`]);
  const burnt = [...s.players].sort((a, b) => st(b).burnt - st(a).burnt);
  if (st(burnt[0]).burnt >= 3 && !(burnt[1] && st(burnt[1]).burnt === st(burnt[0]).burnt)) out.push(['💥 Pie Magnet', burnt[0].name, `held ${st(burnt[0]).burnt} pies when they burst`]);
  return out;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
// Host lines: no names, whole sentences. Silent until recorded.
export const SAY = {
  intro: ['Eyes on the TV. Drag your thumb anywhere on your phone to move. Someone is about to get a very hot pie. Bump into somebody to pass it on, and do not be holding it when it bursts!'],
  pie: ['Fresh out of the oven!', 'Here comes another one.', 'Hot pie coming through!', 'Mind your fingers.', 'Who wants pie?'],
  final: ['Last pie, and it counts double.'],
  burst: ['Splat!', 'Oh, that one went off.', 'Pie everywhere!', 'Too slow!', 'That is going to stain.'],
};
export function narration(s) {
  if (s.phase === 'ready') return SAY.intro[0];
  if (s.phase === 'play') return isFinal(s) ? SAY.final[0] : nth(SAY.pie, s.r);
  if (s.phase === 'burst') return nth(SAY.burst, s.r);
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a pie champion!';
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') return { sound: 'join', wait: 300, title: 'Pie Panic', sub: '🥧 Eyes on the TV, thumb on your phone' };
  if (s.phase === 'play') return { sound: 'stamp', wait: 100 };
  if (s.phase === 'burst') return { sound: 'lose', wait: 100 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Kitchen closed!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
// A pass: a whoosh (at most a few a second; a scramble in a crowd can pass it back and forth).
export function cueEvent(s) {
  if (!s.eventId || s.ev !== 'pass' || s.phase !== 'play') return null;
  return { id: s.eventId, sound: 'whoosh' };
}
// Bots are steered on the TV's own floor (steer above); they send nothing.
export function botAct() { return null; }

export function tvView(s) {
  const v = {
    phase: s.phase, r: s.r + 1, of: s.rounds, seed: s.seed, final: isFinal(s), holder: s.holder || null, burnt: s.phase === 'burst' ? s.burnt : null, x: isFinal(s) ? 2 : 1,
    floor: s.players.map(p => ({ pid: p.pid, name: p.name, at: (s.pos[p.pid] || [W / 2, H / 2]).map(Math.round), got: s.phase === 'burst' ? s.got[p.pid] : null })),
    scores: ranking(s),
  };
  if (s.phase === 'over') v.lag = lagSummary(s);
  return v;
}
// All phones' round trips together: the middle phone's typical time, the slowest phone's 1-in-10.
export function lagSummary(s) {
  const L = Object.values(s.lag || {}).filter(l => l && l.n >= 3);
  if (!L.length) return null;
  const meds = L.map(l => l.med).sort((a, b) => a - b);
  return { phones: L.length, med: meds[Math.floor((meds.length - 1) / 2)], p90: Math.max(...L.map(l => l.p90)), max: Math.max(...L.map(l => l.max)), n: L.reduce((a, l) => a + l.n, 0) };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { phase: s.phase, r: s.r, of: s.rounds, final: isFinal(s), score: s.scores[pid], me: pid, key: s.seed, ...(s.sample ? { sample: true } : {}) };
  if (s.phase === 'play') { v.hot = s.holder === pid; v.who = s.holder === pid ? '' : nameOf(s, s.holder); }
  if (s.phase === 'burst') { v.burnt = s.burnt === pid; v.got = s.got[pid]; v.who = nameOf(s, s.burnt); }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
// The phone's top line (DESIGN rule 13).
export function phoneHelp(v) {
  if (v.phase === 'ready') return { now: 'Eyes on the TV. Drag to move.' };
  if (v.phase === 'play') return v.hot ? { now: 'You have the pie! Bump someone!' } : { now: 'Keep away from the pie!' };
  if (v.phase === 'burst') return { wait: true, now: v.burnt ? 'It burst on you!' : 'Safe!' };
  return null;
}

// ---------- the TV ----------
const LIVE = { s: null, lanes: new Map(), logged: '' };
// The real game on the TV (never the sample round, never the tests): the frame loop steps it and the lanes feed it.
function live(s) { if (typeof document !== 'undefined' && !s.sample && s.game === 'pie') LIVE.s = s; }
const E = { cv: null, ctx: null, raf: 0, v: null, faces: new Map(), parts: [], last: 0, tile: null, tileKey: '', pie: null, splat: null, glow: null, fps: [] };

export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopFloor(); logLag(); closeLanes();
    const L = v.lag;
    const lag = L ? `<p class="pplag">Delay check (${L.phones} phone${L.phones === 1 ? '' : 's'}): a thumb reaches the TV in about <b>${Math.round(L.med / 2)} ms</b>. Round trip ${L.med} ms; 1 in 10 over ${L.p90} ms; slowest ${L.max} ms.</p>` : '';
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2>${lag}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    import('../sfx.js').then(m => m.stopMusic()).catch(() => {});
    return;
  }
  el.innerHTML = `<div class="stage ppstage ${v.phase === 'burst' ? 'ppshow' : ''} ${v.fresh ? 'enter' : ''}"><div class="panel pppanel" data-pp="${v.r}.${v.of}">${headHtml(v)}<div class="ppfloor" id="ppfloor"></div><div class="ppfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  startFloor(el.querySelector('#ppfloor'), v);
  import('../sfx.js').then(m => (v.phase === 'play' ? m.startMusic(v.seed + v.r) : null)).catch(() => {});
}
// Inside one game the screen is never rebuilt: the head line and the points are patched, the canvas carries on.
export function keepTV(v, el) {
  if (v.fresh || v.phase === 'over') return false;
  const panel = el.querySelector('.pppanel'); if (!panel || !E.cv?.isConnected || panel.dataset.pp.split('.')[1] !== String(v.of)) return false;
  if (v.floor.length !== E.v?.floor.length) return false;
  const head = panel.querySelector('.pphead'), h = headHtml(v); if (head && head.outerHTML !== h) head.outerHTML = h;
  const sc = el.querySelector('.scores'), sh = scoresHtml(v); if (sc && sc.outerHTML !== sh) sc.outerHTML = sh;
  el.querySelector('.ppstage')?.classList.toggle('ppshow', v.phase === 'burst');   // the points show between pies; while playing the floor gets the room
  E.v = v; return true;
}
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
function headHtml(v) {
  const name = pid => esc(v.floor.find(f => f.pid === pid)?.name || 'Someone');
  const call = v.phase === 'ready' ? 'Drag your thumb on your phone. Find yourself!'
    : v.phase === 'play' ? 'Bump someone to pass the pie!'
    : `💥 It burst on ${name(v.burnt)}! Everyone else +${SAFE * v.x}`;
  return `<div class="pphead"><p class="cat">${v.phase === 'ready' ? 'Get moving' : `Pie ${Math.min(v.r, v.of)} of ${v.of}`}${v.final && v.phase !== 'ready' ? ' <em>double points</em>' : ''}</p><h2 class="ppcall">${call}</h2></div>`;
}

function pump(s) {
  ensureLanes(s);
  if (window.__held?.()) { s.simAt = Date.now(); return; }
  const was = s.holder, ph = s.phase;
  if (advance(s, Date.now())) {
    if (s.holder !== was) { laneSend(was, { h: 0 }); laneSend(s.holder, { h: 1 }); }
    if (s.phase !== ph) laneSend(s.burnt, { b: 1 });
    document.dispatchEvent(new CustomEvent('cc-changed'));
  }
}
// If the frame loop isn't running (the TV page is behind another window), a slow timer keeps the floor going.
if (typeof window !== 'undefined' && typeof document !== 'undefined') setInterval(() => {
  const s = LIVE.s; if (!s || !E.v || !['ready', 'play', 'burst'].includes(s.phase) || s.seed !== E.v.seed) return;
  if (performance.now() - (E.pumped || 0) > 150) pump(s);
}, 50);
function stopFloor() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; }
function startFloor(host, v) {
  if (!host) return;
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'ppcanvas'; E.ctx = E.cv.getContext('2d'); }
  host.append(E.cv);
  E.v = v;
  if (!E.raf) { E.last = performance.now(); E.raf = requestAnimationFrame(frame); }
}

// ---- lanes: one per phone, opened by the TV for the real game ----
function ensureLanes(s) {
  for (const p of s.players) {
    if (p.bot || LIVE.lanes.has(p.pid)) continue;
    LIVE.lanes.set(p.pid, null);
    import('../net.js').then(n => n.openLane(p.pid, m => onLane(p.pid, m))).then(r => { if (LIVE.lanes.has(p.pid)) LIVE.lanes.set(p.pid, r); else r.close(); }).catch(() => LIVE.lanes.delete(p.pid));
  }
}
function closeLanes() { LIVE.lanes.forEach(r => { try { r?.close(); } catch {} }); LIVE.lanes.clear(); }
function laneSend(pid, msg) { try { LIVE.lanes.get(pid)?.send(msg); } catch {} }
function onLane(pid, m) {
  const s = LIVE.s; if (!s || !m || typeof m !== 'object') return;
  if (Array.isArray(m.m)) { advance(s, Date.now()); setStick(s, pid, m.m[0] / 8, m.m[1] / 8); }
  if (Number.isFinite(m.p)) laneSend(pid, { q: m.p });   // the phone's ping, straight back
  if (m.lag && typeof m.lag === 'object') {
    const c = k => Math.max(0, Math.min(60000, Math.round(Number(m.lag[k]) || 0)));
    s.lag[pid] = { n: c('n'), med: c('med'), p90: c('p90'), max: c('max'), os: String(m.lag.os || '').slice(0, 12), app: String(m.lag.app || '').slice(0, 12) };
  }
}
// Each phone's numbers once per game, for the admin page and for us: no names (track adds the TV's kind of device).
function logLag() {
  const s = LIVE.s; if (!s || LIVE.logged === s.seed + '.' + s.rounds) return; LIVE.logged = s.seed + '.' + s.rounds;
  const rows = Object.values(s.lag || {}).filter(l => l.n >= 3); if (!rows.length) return;
  import('../track.js').then(t => rows.forEach(l => t.track('lag', { g: 'pie', n: l.med, page: l.os, label: l.app, d: { p90: l.p90, max: l.max, n: l.n, players: s.players.length } }))).catch(() => {});
}

// ---- sprites, drawn once ----
function tileFloor(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const n = 16, tw = w / n, th = tw, rows = Math.ceil(h / th);
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { x.fillStyle = (i + j) % 2 ? '#f3dcb8' : '#e9c99c'; x.fillRect(i * tw, j * th, tw + 1, th + 1); }
  const g = x.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.7); g.addColorStop(0, '#fff3'); g.addColorStop(1, '#4a1d0a66');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.lineWidth = Math.max(6, w / 120); x.strokeStyle = '#7a3a17'; x.strokeRect(x.lineWidth / 2, x.lineWidth / 2, w - x.lineWidth, h - x.lineWidth);
  return c;
}
function pieSprite() {
  const c = document.createElement('canvas'); c.width = 220; c.height = 150; const x = c.getContext('2d');
  x.fillStyle = '#b9b9c8'; x.beginPath(); x.ellipse(110, 98, 104, 40, 0, 0, Math.PI * 2); x.fill();   // tin
  x.fillStyle = '#8a8a99'; x.beginPath(); x.ellipse(110, 104, 96, 34, 0, 0, Math.PI); x.fill();
  const g = x.createRadialGradient(90, 70, 10, 110, 84, 100); g.addColorStop(0, '#ffd98a'); g.addColorStop(1, '#c97a2a');
  x.fillStyle = g; x.beginPath(); x.ellipse(110, 84, 94, 44, 0, 0, Math.PI * 2); x.fill();   // crust
  x.strokeStyle = '#a65a1c'; x.lineWidth = 6; x.stroke();
  x.save(); x.beginPath(); x.ellipse(110, 84, 80, 36, 0, 0, Math.PI * 2); x.clip();
  x.fillStyle = '#b3243f'; x.fillRect(20, 40, 180, 90);   // berry filling under the lattice
  x.strokeStyle = '#f0b560'; x.lineWidth = 11;
  for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(110 + i * 26 - 40, 40); x.lineTo(110 + i * 26 + 40, 130); x.stroke(); x.beginPath(); x.moveTo(110 + i * 26 + 40, 40); x.lineTo(110 + i * 26 - 40, 130); x.stroke(); }
  x.restore();
  x.fillStyle = '#ffffff55'; x.beginPath(); x.ellipse(78, 62, 26, 9, -0.3, 0, Math.PI * 2); x.fill();
  return c;
}
function splatSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#a3203a'; x.strokeStyle = '#6b1024'; x.lineWidth = 5; x.beginPath();
  for (let i = 0; i <= 22; i++) { const a = (i / 22) * Math.PI * 2, r = i % 2 ? 64 + ((i * 37) % 26) : 112 + ((i * 53) % 14); const px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r * 0.62; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#e9b866'; [[70, 110, 18, 8], [170, 140, 22, 9], [120, 160, 14, 7], [190, 100, 12, 6]].forEach(([a, b, w, h]) => { x.beginPath(); x.ellipse(a, b, w, h, 0.4, 0, Math.PI * 2); x.fill(); });   // bits of crust
  x.fillStyle = '#ffffff55'; x.beginPath(); x.ellipse(96, 104, 26, 9, -0.3, 0, Math.PI * 2); x.fill();
  return c;
}
function glowSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#ff7a1acc'); g.addColorStop(1, '#ff7a1a00');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
}
// A player's character, painted once into a round bitmap from the face the shell put on the page, with their colour.
function faceFor(pid) {
  let a = E.faces.get(pid); if (!a) { a = { pid, bob: Math.random() * 6 }; E.faces.set(pid, a); }
  const i = document.querySelector(`.ppfaces [data-pid="${CSS.escape(pid)}"]`); if (!i || !i.innerHTML) return a;
  const key = i.innerHTML; if (key === a.key) return a; a.key = key;
  a.color = i.style.getPropertyValue('--pc') || getComputedStyle(i).getPropertyValue('--pc').trim() || '#ffd84a';
  const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d');
  const paint = im => { x.clearRect(0, 0, 160, 160); x.save(); x.beginPath(); x.arc(80, 80, 76, 0, Math.PI * 2); x.fillStyle = '#fff8e8'; x.fill(); x.clip(); x.drawImage(im, 4, 4, 152, 152); x.restore(); a.face = c; };
  const img = i.querySelector('img'), svg = i.querySelector('svg');
  if (img) { const im = new Image(); im.onload = () => paint(im); im.src = img.src; }
  else if (svg) { const im = new Image(); im.onload = () => paint(im); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"')); }
  else { x.beginPath(); x.arc(80, 80, 76, 0, Math.PI * 2); x.fillStyle = '#fff8e8'; x.fill(); x.font = '110px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 80, 88); a.face = c; }
  return a;
}
const TAGS = new Map();
function tagBitmap(text, px, fill) {
  const k = text + '|' + px + '|' + fill; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px system-ui, sans-serif`; x.font = font;
  const lw = Math.ceil(px * 0.22); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = '#2a1206'; x.fillStyle = fill;
  x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
  if (TAGS.size > 400) TAGS.clear(); TAGS.set(k, c); return c;
}
const putTag = (x, text, px, fill, cx, cy, alpha = 1) => { const c = tagBitmap(text, px, fill); x.globalAlpha = alpha; x.drawImage(c, Math.round(cx - c.width / 2), Math.round(cy - c.height / 2)); x.globalAlpha = 1; };

function frame(t) {
  E.raf = 0;
  if (!E.cv?.isConnected || !E.v || E.v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - E.last) / 1000); E.last = t;
  // The real game: step the floor now (the shell's tick only comes once a second).
  const s = LIVE.s && LIVE.s.game === 'pie' && LIVE.s.seed === E.v.seed && LIVE.s.rounds === E.v.of && ['ready', 'play', 'burst'].includes(LIVE.s.phase) ? LIVE.s : null;   // never a sample round's floor
  if (s) { E.pumped = t; pump(s); }
  const cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, 960 / Math.max(1, box.clientWidth));
  let w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  // Keep the floor's shape: letterbox inside the box.
  const sc = Math.min(w / W, h / H); w = Math.round(W * sc); h = Math.round(H * sc);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w / dpr + 'px'; cv.style.height = h / dpr + 'px'; }
  const x = E.ctx, v = E.v;
  if (E.tileKey !== w + 'x' + h) { E.tile = tileFloor(w, h); E.tileKey = w + 'x' + h; }
  if (!E.pie) { E.pie = pieSprite(); E.splat = splatSprite(); E.glow = glowSprite(); }
  x.drawImage(E.tile, 0, 0);
  const now = Date.now(), r = R * sc;
  const holder = s ? s.holder : v.holder, phase = s ? s.phase : v.phase, burnt = s ? (s.phase === 'burst' ? s.burnt : null) : v.burnt;
  const at = pid => { const p = s?.pos[pid]; if (p) return [p[0] * sc, p[1] * sc]; const f = v.floor.find(q => q.pid === pid); return f ? [f.at[0] * sc, f.at[1] * sc] : [w / 2, h / 2]; };
  const moving = pid => { const q = s?.vel[pid]; return q ? Math.min(1, Math.hypot(q[0], q[1]) / SPEED) : 0; };
  // The splat under whoever it burst on.
  if (phase === 'burst' && burnt) { const [bx, by] = at(burnt), age = s ? (now - s.burstAt) : 400, k = Math.min(1, age / 160); x.drawImage(E.splat, bx - r * 2.6 * k, by - r * 1.4 * k, r * 5.2 * k, r * 3.2 * k); }
  // Lower players drawn last (they stand in front).
  const order = v.floor.map(f => f.pid).sort((a, b) => at(a)[1] - at(b)[1]);
  for (const pid of order) {
    const f = v.floor.find(q => q.pid === pid), a = faceFor(pid), [px, py] = at(pid), mv = moving(pid);
    const bob = mv * Math.abs(Math.sin(t / 90 + a.bob)) * r * 0.18;
    if (pid === holder && phase === 'play') x.drawImage(E.glow, px - r * 2, py - r * 1.6, r * 4, r * 3.6);
    x.fillStyle = '#0000003a'; x.beginPath(); x.ellipse(px, py + r * 0.82, r * 0.85, r * 0.26, 0, 0, Math.PI * 2); x.fill();
    const cy = py - bob;
    x.lineWidth = r * 0.2; x.strokeStyle = a.color || '#ffd84a'; x.beginPath(); x.arc(px, cy, r * 0.96, 0, Math.PI * 2); x.stroke();
    if (a.face) x.drawImage(a.face, px - r * 0.88, cy - r * 0.88, r * 1.76, r * 1.76);
    else { x.fillStyle = '#fff8e8'; x.beginPath(); x.arc(px, cy, r * 0.88, 0, Math.PI * 2); x.fill(); }
    if (pid === burnt && phase === 'burst') { x.fillStyle = '#2a0a1488'; x.beginPath(); x.arc(px, cy, r * 0.88, 0, Math.PI * 2); x.fill(); }
    const nm = f.name.length > 12 ? f.name.slice(0, 11) + '…' : f.name;
    putTag(x, nm, Math.round(Math.max(13, r * 0.42)), '#fff', px, py + r * 1.32);
    if (phase === 'burst' && f.got != null && pid !== burnt && v.phase === 'burst') putTag(x, '+' + f.got, Math.round(Math.max(13, r * 0.42)), '#ffe08a', px, cy - r * 1.4);
  }
  // The pie, over the holder's head (flying over from the last holder just after a pass), wobbling as it heats up.
  if (phase === 'play' && holder) {
    let [hx, hy] = at(holder); hy -= r * 1.25;
    const since = s ? now - (s.passAt ? s.passAt : 0) : 999;
    if (s && s.from && since < 240) { const [fx, fy] = at(s.from), q = since / 240; hx = fx + (hx - fx) * q; hy = fy - r * 1.25 + (hy - fy + r * 1.25) * q - Math.sin(q * Math.PI) * r * 1.2; }
    const heat = s ? Math.max(0, Math.min(1, (now - s.pieAt) / Math.max(1, s.fuseAt - s.pieAt))) : 0.3;
    const wob = Math.sin(t / (heat > 0.75 ? 45 : 110)) * (0.04 + heat * 0.14), pw = r * 2.3, ph = pw * (150 / 220);
    x.save(); x.translate(hx, hy); x.rotate(wob); x.drawImage(E.pie, -pw / 2, -ph / 2, pw, ph); x.restore();
    // Steam: more and faster as the fuse burns.
    x.fillStyle = '#ffffff'; const puffs = 2 + Math.round(heat * 4);
    for (let i = 0; i < puffs; i++) { const q = ((t / (900 - heat * 450)) + i / puffs) % 1; x.globalAlpha = (1 - q) * 0.55; x.beginPath(); x.arc(hx + Math.sin(q * 6 + i) * r * 0.4 + (i - puffs / 2) * r * 0.25, hy - r * 0.4 - q * r * 1.6, r * (0.16 + q * 0.3), 0, Math.PI * 2); x.fill(); }
    x.globalAlpha = 1;
  }
  if (phase === 'burst' && burnt) {
    const [bx, by] = at(burnt), age = s ? now - s.burstAt : 900;
    if (s && E.burstSeen !== s.burstAt) { E.burstSeen = s.burstAt; for (let i = 0; i < 26; i++) { const ang = Math.random() * Math.PI * 2, sp = (260 + Math.random() * 520) * sc; E.parts.push({ x: bx, y: by - r, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 380 * sc, r: (5 + Math.random() * 9) * sc * 1.4, life: 0.9 + Math.random() * 0.5, c: Math.random() < 0.7 ? '#a3203a' : '#e9b866' }); } }
    if (age < 1400) putTag(x, 'BURST!', Math.round(r * 1.1), '#ffcf4a', bx, by - r * (1.8 + age / 1400), 1 - Math.max(0, age - 700) / 700);
  }
  if (E.parts.length) {
    E.parts = E.parts.filter(p => { p.vy += 1700 * sc * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) return false; x.globalAlpha = Math.min(1, p.life * 3); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, Math.PI * 2); x.fill(); return true; });
    x.globalAlpha = 1;
  }
  if (FPS_ON) { E.fps.push(t); while (E.fps[0] < t - 1000) E.fps.shift(); }
}
const FPS_ON = typeof location !== 'undefined' && /[?&]piefps/.test(location.search);
if (FPS_ON && typeof window !== 'undefined') window.__piefps = () => E.fps.length;

// ---------- the phone ----------
// The whole screen under the top line is a pad: put a thumb down anywhere and drag. Where the thumb started is the
// middle; the direction and distance from it steer. Nothing to look at, on purpose: the phone buzzes when you get the
// pie and when it bursts. It sends only when the thumb's direction or speed changes (16 directions, 3 speeds), at most
// 10 times a second, on its own lane to the TV.
const PH = { lane: null, laneFor: '', opening: false, key: '', sent: '0,0', want: [0, 0], at: 0, trail: 0, ping: 0, pings: new Map(), seq: 0, rtt: [], dev: null, phase: '', send: null };
function q16(dx, dy) {
  const d = Math.hypot(dx, dy); if (d < 14) return [0, 0];
  const mag = d < 46 ? 4 : 8, a = Math.round(Math.atan2(dy, dx) / (Math.PI / 8)) * (Math.PI / 8);
  return [Math.round(Math.cos(a) * mag), Math.round(Math.sin(a) * mag)];
}
function sendStick(force) {
  const k = PH.want.join(','); if (k === PH.sent && !force) return;
  const now = Date.now(), gap = now - PH.at;
  if (gap < 100 && !force) { if (!PH.trail) PH.trail = setTimeout(() => { PH.trail = 0; sendStick(); }, 100 - gap); return; }
  PH.sent = k; PH.at = now;
  if (PH.lane) { try { PH.lane.send({ m: PH.want }); return; } catch {} }
  PH.send?.({ type: 'stick', x: PH.want[0] / 8, y: PH.want[1] / 8 });   // no lane (yet): the normal way
}
export function lagStats(arr) {
  if (!arr.length) return { n: 0, med: 0, p90: 0, max: 0 };
  const a = [...arr].sort((x, y) => x - y), at = f => a[Math.min(a.length - 1, Math.floor(f * a.length))];
  return { n: a.length, med: Math.round(at(0.5)), p90: Math.round(at(0.9)), max: Math.round(a[a.length - 1]) };
}
function onPhoneLane(m) {
  if (!m || typeof m !== 'object') return;
  if (Number.isFinite(m.q)) { const t0 = PH.pings.get(m.q); if (t0 != null) { PH.pings.delete(m.q); PH.rtt.push(performance.now() - t0); if (PH.rtt.length > 600) PH.rtt.shift(); } }
  if (m.h === 1) buzz([40, 30, 40, 30, 120]);
  if (m.b === 1) buzz([80, 40, 320]);
}
function buzz(p) { try { navigator.vibrate?.(p); } catch {} }
function openPhoneLane(pid) {
  if (PH.laneFor === pid && (PH.lane || PH.opening)) return;
  try { PH.lane?.close(); } catch {}
  PH.lane = null; PH.laneFor = pid; PH.opening = true;
  import('../net.js').then(n => n.openLane(pid, onPhoneLane)).then(r => { PH.opening = false; if (PH.laneFor === pid) PH.lane = r; else r.close(); }).catch(() => { PH.opening = false; });
  import('../track.js').then(t => { PH.dev = t.device(); }).catch(() => {});
}
function pingTick() {
  if (!PH.lane || !['ready', 'play', 'burst'].includes(PH.phase)) return;
  const n = ++PH.seq; PH.pings.set(n, performance.now()); if (PH.pings.size > 20) PH.pings.delete(PH.pings.keys().next().value);
  try { PH.lane.send({ p: n }); } catch {}
}
function sendLag() { if (!PH.lane || PH.rtt.length < 3) return; try { PH.lane.send({ lag: { ...lagStats(PH.rtt), os: PH.dev?.os || '', app: PH.dev?.app || '' } }); } catch {} }

const statusHtml = v => {
  if (v.phase === 'ready') return '<b>Eyes on the TV!</b><span>Drag your thumb anywhere here and find yourself.</span>';
  if (v.phase === 'play') return v.hot ? '<b>🥧 YOU HAVE THE PIE!</b><span>Bump into someone to pass it.</span>' : `<b>Run!</b><span>${esc(v.who)} has the pie.</span>`;
  if (v.phase === 'burst') return v.burnt ? '<b>💥 It burst on you!</b><span>+0 this pie</span>' : `<b>Safe! +${v.got}</b><span>It burst on ${esc(v.who)}.</span>`;
  return '';
};
const padClass = v => 'pppad' + (v.phase === 'play' && v.hot ? ' hot' : '') + (v.phase === 'burst' && v.burnt ? ' burnt' : '');
export function renderPhone(v, el, send) {
  PH.send = send; PH.phase = v.phase;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🥧 Watch the TV</h2><p class="say">You are watching this game.</p>'; return; }
  if (v.phase === 'over') {
    sendLag(); stopPhone();
    el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Nice dodging!'}</h2>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">⭐ ${v.score}</p>`;
    return;
  }
  if (!v.sample) { openPhoneLane(v.me); if (!PH.ping) PH.ping = setInterval(pingTick, 1500); }   // a sample player's phone (the walkthrough) is only a picture
  el.innerHTML = `<p class="kidscore ppscore">⭐ <span id="ppsc">${v.score}</span><small id="pppie">${pieLine(v)}</small></p><div class="${padClass(v)}" id="pppad" data-key="${v.key}" style="--me:${esc(v._me?.[1] || '#ffd84a')}"><div class="ppstat" id="ppstat">${statusHtml(v)}</div><i class="ppknob" id="ppknob"></i><p class="pphint">Drag anywhere</p></div>`;
  if (!v.sample) bindPad(el.querySelector('#pppad'));
}
const pieLine = v => v.phase === 'ready' ? 'Get moving' : `Pie ${Math.min(v.r + 1, v.of)} of ${v.of}${v.final ? ' · double' : ''}`;
// Within one game the pad stays put (a thumb on it must not be cut off by a redraw): only the words and colour change.
export function patchPhone(v, panel, send) {
  const pad = panel.querySelector('#pppad');
  if (!pad || pad.dataset.key !== String(v.key) || !['ready', 'play', 'burst'].includes(v.phase)) return false;
  PH.send = send;
  if (PH.phase !== v.phase && v.phase === 'burst') sendLag();
  PH.phase = v.phase;
  pad.className = padClass(v) + (pad.classList.contains('down') ? ' down' : '');
  const st = panel.querySelector('#ppstat'), h = statusHtml(v); if (st && st.innerHTML !== h) st.innerHTML = h;
  const sc = panel.querySelector('#ppsc'); if (sc) sc.textContent = v.score;
  const pl = panel.querySelector('#pppie'); if (pl) pl.textContent = pieLine(v);
  return true;
}
function bindPad(pad) {
  if (!pad) return;
  const knob = pad.querySelector('#ppknob'); let o = null, id = null;
  const move = e => {
    if (e.pointerId !== id || !o) return;
    const dx = e.clientX - o[0], dy = e.clientY - o[1], d = Math.hypot(dx, dy), k = d > 70 ? 70 / d : 1;
    knob.style.transform = `translate(${o[2] + dx * k}px, ${o[3] + dy * k}px)`;
    PH.want = q16(dx, dy); sendStick();
  };
  pad.addEventListener('pointerdown', e => {
    e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch {}
    const b = pad.getBoundingClientRect(); o = [e.clientX, e.clientY, e.clientX - b.left, e.clientY - b.top];
    pad.classList.add('down'); knob.style.transform = `translate(${o[2]}px, ${o[3]}px)`;
  });
  const up = e => { if (e.pointerId !== id) return; id = null; o = null; pad.classList.remove('down'); PH.want = [0, 0]; sendStick(true); };
  pad.addEventListener('pointermove', move);
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  pad.addEventListener('touchmove', e => e.preventDefault(), { passive: false });   // no page scroll or pull-to-refresh while steering
}
function stopPhone() { clearInterval(PH.ping); PH.ping = 0; clearTimeout(PH.trail); PH.trail = 0; try { PH.lane?.close(); } catch {} PH.lane = null; PH.laneFor = ''; PH.rtt = []; PH.pings.clear(); PH.want = [0, 0]; PH.sent = '0,0'; }

// A latecomer joins the floor in the middle with zero points.
export function addPlayer(s, p) {
  if (s.players.some(x => x.pid === p.pid)) return;
  s.players.push({ pid: p.pid, name: p.name, ...(p.bot ? { bot: true } : {}) }); s.scores[p.pid] = 0; s.stat[p.pid] = { burnt: 0, passes: 0 };
  s.pos[p.pid] = [W / 2, H / 2]; s.vel[p.pid] = [0, 0];
}
