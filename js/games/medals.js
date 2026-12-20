// Medal Rush (20 Dec; admin-linked TVs only): a sports day. Every round is a different event, played by everyone at
// once on their own phone: Free Throws, Bullseye, Long Jump, Tower Stack and Hurdles (js/games/medals-events.js).
// The TV shows the whole room's attempts together, live, on one picture: every ball at the one hoop, every dart on the
// one board, every runner on the one track. Gold, silver and bronze each event; the last event pays double.
// Built on the Gum Shy pilot's tech (one canvas kept across redraws, phone-side timing, the shell's liveAct lane),
// which Tom tried on the onn 20 Dec (53-57 fps). He asked for skill games instead of luck: every event here is timing
// or aim, and a better player wins more often.
import { esc } from '../ui.js';
import { winnerLine, topNames, nth } from './say.js';
import { EVENTS, EV, HURDLES, BOARD, scoreOf, showScore, botNext, makeSim, ball, target, hurdle, blockColor } from './medals-events.js';
export const REV = '2026-12-20-medals';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=medals]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/medals.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'medals'; document.head.append(l); }

export const meta = {
  id: 'medals',
  name: 'Medal Rush',
  min: 2,
  max: 12,
  kids: true,
  blurb: 'A sports day on your phones. A new event every round, everyone at once, medals for the best.',
};

export const SHORT = ['hoops', 'stack', 'hurdles'];
export const PTS = [300, 200, 100];   // gold, silver, bronze; everyone else who scored gets TOOK_PART
export const TOOK_PART = 50;
export const TIMES = { firstIntro: 9000, intro: 7000, grace: 2500, result: 7500 };
export const TIMESUP_CLIP = [];       // no Time's up clip over the last attempts

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'medals', players: players.map(p => ({ pid: p.pid, name: p.name })), r: 0, round: 0, scores: {}, med: {}, seed: Math.floor(rnd() * 1000) };
  s.plan = opts.short ? [...SHORT] : [...EVENTS];
  s.rounds = s.plan.length;
  s.players.forEach(p => { s.scores[p.pid] = 0; s.med[p.pid] = [0, 0, 0]; });
  intro(s, Date.now());
  return s;
}
const evOf = s => s.plan[s.r];
function intro(s, now) { s.phase = 'intro'; s.round++; s.deadline = now + (s.r ? TIMES.intro : TIMES.firstIntro); s.d = {}; s.sc = {}; s.fin = {}; s.res = null; }

// A phone's summary of its attempt so far. Only during play and only for this event; the TV scores it itself.
function report(s, pid, a, now) {
  if (s.phase !== 'play' || s.scores[pid] === undefined || a.e !== s.r || !a.d || typeof a.d !== 'object') return 0;
  let d; try { const j = JSON.stringify(a.d); if (j.length > 4000) return 0; d = JSON.parse(j); } catch { return 0; }
  s.d[pid] = d; s.sc[pid] = scoreOf(evOf(s), d);
  if (a.fin && !s.fin[pid]) { s.fin[pid] = 1; if (s.players.every(p => s.fin[p.pid])) s.deadline = Math.min(s.deadline, now + 1500); return 2; }
  return 1;
}
export function act(s, pid, a, now = Date.now()) { if (a?.type === 'ev') report(s, pid, a, now); return s; }
// The shell's fast lane (js/tv.js handleAct): a plain progress report only feeds the canvas; a finished attempt goes
// the normal way so its tick shows on the score chips.
export function liveAct(s, pid, a, now = Date.now()) {
  if (a?.type !== 'ev') return false;
  LIVE.s = s;
  return report(s, pid, a, now) === 1;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'intro') { s.phase = 'play'; s.round++; s.playAt = now; s.deadline = now + EV[evOf(s)].ms + TIMES.grace; }
  else if (s.phase === 'play') award(s, now);
  else if (s.phase === 'result') { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else intro(s, now); }
  return s;
}
// Medals by score: ties share a medal, and the next place down is skipped (two golds, then bronze).
function award(s, now) {
  const ev = evOf(s), x = s.r === s.rounds - 1 ? 2 : 1;
  const rows = s.players.map(p => ({ pid: p.pid, sc: s.sc[p.pid] || 0 })).sort((a, b) => b.sc - a.sc);
  rows.forEach((row, i) => { row.place = i && rows[i - 1].sc === row.sc ? rows[i - 1].place : i + 1; });
  s.res = rows.map(row => {
    const m = row.sc > 0 && row.place <= 3 ? row.place : 0, got = row.sc > 0 ? (m ? PTS[m - 1] : TOOK_PART) * x : 0;
    s.scores[row.pid] += got; if (m) s.med[row.pid][m - 1]++;
    return { pid: row.pid, sc: row.sc, show: showScore(ev, row.sc), place: row.place, medal: m, got };
  });
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
// Most golds across the night (two or more, no tie).
export function endAwards(s) {
  if (s.r < 3 || s.players.length < 2) return [];
  const g = [...s.players].sort((a, b) => s.med[b.pid][0] - s.med[a.pid][0]), top = s.med[g[0].pid][0];
  return top >= 2 && !(g[1] && s.med[g[1].pid][0] === top) ? [['🥇 Golden Arm', g[0].name, `${top} gold medals`]] : [];
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  first: ['Welcome to sports day! A new event every round, and everyone competes at once on their own phone. Gold, silver and bronze in every event.'],
  hoops: ['First up, free throws. Swipe up to shoot, and watch that hoop. It moves.'],
  darts: ['Next, bullseye. Six darts each. Wait for the sight to cross the middle.'],
  jump: ['Long jump! Run fast, and jump before the board. Three tries, your best one counts.'],
  stack: ['Tower stack. Drop each block right on top. Anything hanging over gets chopped.'],
  hurdles: ['Hurdles! Everyone on the same track. Jump every hurdle, and do not clip one.'],
  final: ['Last event, and it counts double. Medals on the line!'],
  go: ['Go!', 'And go!', 'Off you go!'],
  result: ['Here are your medals.', 'To the podium!', 'Medal time.'],
};
export function narration(s) {
  if (s.phase === 'intro') { const ev = evOf(s); return s.r === 0 ? SAY.first[0] : s.r === s.rounds - 1 ? SAY.final[0] : SAY[ev][0]; }
  if (s.phase === 'play') return nth(SAY.go, s.r);
  if (s.phase === 'result') return nth(SAY.result, s.r);
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a sports day champion!';
  return '';
}
export function cue(s) {
  if (s.phase === 'intro') { const e = EV[evOf(s)]; return { sound: 'join', wait: 300, title: e.name, sub: `${e.icon} Event ${s.r + 1} of ${s.rounds}${s.r === s.rounds - 1 ? ': double points' : ''}` }; }
  if (s.phase === 'play') return { sound: 'stamp', wait: 100 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Sports day over!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Bots: a step a second from where they were (only bot seats see their own summary in their view).
const BOTD = {};
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'play') return null;
  const k = v.r + '.' + v.ev, prev = v.bot ? v.bd : BOTD[k], d = botNext(v.ev, prev, rnd); BOTD[k] = d;
  return { type: 'ev', e: v.r, d, _now: 1 };
}

export function tvView(s) {
  const ev = evOf(s) || s.plan[s.plan.length - 1], e = EV[ev];
  return {
    phase: s.phase, r: s.r + 1, of: s.rounds, ev, name: e.name, icon: e.icon, how: e.how, final: s.r === s.rounds - 1, seed: s.seed + s.r,
    floor: s.players.map(p => ({ pid: p.pid, name: p.name, d: s.d?.[p.pid] || null, sc: s.sc?.[p.pid] || 0, fin: !!s.fin?.[p.pid] })),
    res: s.res ? s.res.map(x => ({ ...x, name: nameOf(s, x.pid) })) : null,
    med: s.players.map(p => ({ name: p.name, m: s.med[p.pid] })),
    scores: ranking(s),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const ev = evOf(s) || s.plan[s.plan.length - 1];
  const v = { phase: s.phase, r: s.r, of: s.rounds, ev, final: s.r === s.rounds - 1, score: s.scores[pid], seed: s.seed + s.r, med: s.med[pid] };
  if (s.phase === 'play' && pid.startsWith('bot-')) { v.bot = 1; v.bd = s.d[pid] || null; }   // a bot carries on from its last step; a person's phone keeps its own
  if (s.phase === 'result') { const me = s.res.find(x => x.pid === pid); Object.assign(v, { place: me.place, medal: me.medal, got: me.got, show: me.show, of2: s.players.length }); }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'intro') return { wait: true, calm: true, now: 'Get ready. Watch the TV.' };
  if (v.phase === 'play') return PH.sim?.done ? { wait: true, now: 'Done! Watch the others.' } : { now: EV[v.ev].phone };
  return null;
}

// ---------- the TV ----------
const LIVE = { s: null };
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), last: 0, bg: null, bgKey: '' };
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopFloor();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2>${medalTable(v)}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  const head = `<div class="mdhead"><p class="cat">Event ${Math.min(v.r, v.of)} of ${v.of}${v.final ? ' · double points' : ''}</p><h2 class="mdname">${v.icon} ${esc(v.name)}</h2></div>`;
  let body = '';
  if (v.phase === 'intro') { stopFloor(); body = `<p class="mdhow">${esc(v.how)}</p><div class="mdready">Get ready on your phones…</div>`; }
  else if (v.phase === 'play') body = `<div class="mdfloor" id="mdfloor"></div>`;
  else body = podium(v);
  el.innerHTML = `<div class="stage mdstage ${v.fresh ? 'enter' : ''}"><div class="panel mdpanel" data-md="${v.phase}.${v.r}">${head}${body}<div class="mdfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  if (v.phase === 'play') startFloor(el.querySelector('#mdfloor'), v); else stopFloor();
}
export function keepTV(v, el) {
  if (v.fresh || v.phase !== 'play') return false;
  if (!el.querySelector(`.mdpanel[data-md="play.${v.r}"]`) || !E.cv?.isConnected) return false;
  E.v = v; return true;
}
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
const MEDAL = ['', '🥇', '🥈', '🥉'];
// The event's result: everyone in order with their score, medals on the top three, then the points landing.
function podium(v) {
  const rows = v.res || [], n = rows.length;
  return `<div class="mdres" data-owntime>${rows.slice(0, 12).map((x, i) => `<div class="mdrow ${x.medal ? 'm' + x.medal : ''}" style="animation-delay:${(n - 1 - i) * 0.35}s"><span class="mdpl">${x.medal ? MEDAL[x.medal] : x.place}</span><i class="sfmini" data-face="${esc(x.name)}"></i><b>${esc(x.name)}</b><em>${esc(x.show)}</em><span class="mdgot">${x.got ? '+' + x.got : ''}</span></div>`).join('')}</div>`;
}
function medalTable(v) {
  const rows = v.med.filter(r => r.m.some(Boolean)).sort((a, b) => b.m[0] - a.m[0] || b.m[1] - a.m[1] || b.m[2] - a.m[2]);
  return rows.length ? `<div class="mdtable">${rows.map(r => `<div><b>${esc(r.name)}</b><span>${'🥇'.repeat(r.m[0])}${'🥈'.repeat(r.m[1])}${'🥉'.repeat(r.m[2])}</span></div>`).join('')}</div>` : '';
}

function stopFloor() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; }
function startFloor(host, v) {
  if (!host) return;
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'mdcanvas'; E.ctx = E.cv.getContext('2d'); }
  host.append(E.cv);
  if (!E.v || E.v.r !== v.r || E.v.ev !== v.ev) E.A.clear();
  E.v = v;
  if (!E.raf) { E.last = performance.now(); E.raf = requestAnimationFrame(frame); }
}
function faceFor(a) {
  if (a.face) return;
  const i = document.querySelector(`.mdfaces [data-pid="${CSS.escape(a.pid)}"]`); if (!i || !i.innerHTML || a.loading) return;
  a.color = i.style.getPropertyValue('--pc') || '#ff8a3d';
  const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d');
  const img = i.querySelector('img'), svg = i.querySelector('svg');
  const paint = im => { x.drawImage(im, 0, 0, 160, 160); a.face = c; };
  if (img || svg) { a.loading = 1; const im = new Image(); im.onload = () => paint(im); im.onerror = () => { a.loading = 0; }; im.src = img ? img.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"')); }
  else { x.font = '120px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 80, 88); a.face = c; }
}
const TAGS = new Map();
function tag(text, px, fill = '#fff') {
  const k = text + '|' + px + '|' + fill; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px system-ui, sans-serif`; x.font = font;
  const lw = Math.ceil(px * 0.22); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = '#10142a'; x.fillStyle = fill;
  x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
  if (TAGS.size > 800) TAGS.clear(); TAGS.set(k, c); return c;
}
const put = (x, c, cx, cy, k = 1) => x.drawImage(c, cx - (c.width * k) / 2, cy - (c.height * k) / 2, c.width * k, c.height * k);
const short = n => (n.length > 10 ? n.slice(0, 9) + '…' : n);
function face(x, a, cx, cy, s, rot = 0) {
  if (!a.face) { x.fillStyle = a.color || '#fff6'; x.beginPath(); x.arc(cx, cy, s * 0.4, 0, 7); x.fill(); return; }
  if (rot) { x.save(); x.translate(cx, cy); x.rotate(rot); x.drawImage(a.face, -s / 2, -s / 2, s, s); x.restore(); }
  else x.drawImage(a.face, cx - s / 2, cy - s / 2, s, s);
}
// Long jump on the TV: the run-up squeezed into the left half, the pit stretched over the right, so landings read.
const jx = (m, w) => (m <= BOARD ? w * 0.03 + (m / BOARD) * w * 0.5 : w * 0.53 + ((m - BOARD) / 10) * w * 0.44);
// Static backgrounds, drawn once per event and size.
function background(ev, w, h) {
  const key = ev + w + 'x' + h; if (E.bgKey === key) return E.bg;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (ev === 'hoops') { x.fillStyle = '#c98244'; x.fillRect(0, h * 0.62, w, h * 0.38); x.fillStyle = '#b77335'; for (let i = 0; i < 14; i++) x.fillRect((i * w) / 14, h * 0.62, 2, h * 0.38); x.strokeStyle = '#fff8'; x.lineWidth = 4; x.beginPath(); x.ellipse(w / 2, h * 0.62, w * 0.22, h * 0.12, 0, 0, Math.PI); x.stroke(); }
  if (ev === 'darts') { x.fillStyle = '#0b1a33'; x.beginPath(); x.arc(w / 2, h * 0.42, h * 0.4, 0, 7); x.fill(); target(x, w / 2, h * 0.42, h * 0.36); }
  if (ev === 'jump') { const gy = h * 0.72, X = m => jx(m, w); x.fillStyle = '#2f9e55'; x.fillRect(0, gy, w, h - gy); x.fillStyle = '#c4572f'; x.fillRect(0, gy, X(BOARD), h * 0.1); x.fillStyle = '#f0d08a'; x.fillRect(X(BOARD + 1), gy, X(40) - X(BOARD + 1), h * 0.1); x.fillStyle = '#fff'; x.fillRect(X(BOARD) - 4, gy, 8, h * 0.1); x.font = `800 ${Math.round(h * 0.035)}px system-ui`; x.textAlign = 'center'; x.fillStyle = '#ffffffcc'; for (let k = 4; k <= 9; k++) x.fillText(k + (k === 9 ? ' m' : ''), X(BOARD + k), gy + h * 0.16); }
  if (ev === 'hurdles') { const X = m => w * 0.04 + (m / 100) * w * 0.9, top = h * 0.3, bot = h * 0.86; x.fillStyle = '#b84a2c'; x.fillRect(0, top, w, bot - top); x.fillStyle = '#2f9e55'; x.fillRect(0, bot, w, h - bot); x.fillRect(0, 0, w, top); x.strokeStyle = '#ffffff55'; x.lineWidth = 2; for (let m = 0; m <= 100; m += 10) { x.beginPath(); x.moveTo(X(m), top); x.lineTo(X(m), bot); x.stroke(); } x.fillStyle = '#fff'; for (let i = 0; i < 24; i++) if (i % 2) x.fillRect(X(100) - 4, top + ((bot - top) * i) / 24, 8, (bot - top) / 24); x.font = `800 ${Math.round(h * 0.035)}px system-ui`; x.textAlign = 'center'; x.fillStyle = '#ffffffcc'; x.fillText('FINISH', X(100), top - h * 0.02); }
  E.bg = c; E.bgKey = key; return c;
}

function frame(t) {
  E.raf = 0;
  if (!E.cv?.isConnected || !E.v || E.v.phase !== 'play') return;
  E.raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - E.last) / 1000); E.last = t;
  const cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, 1280 / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  const v = E.v, x = E.ctx, live = LIVE.s && LIVE.s.game === 'medals' && LIVE.s.phase === 'play' && LIVE.s.r === v.r - 1 ? LIVE.s : null;
  const P = v.floor.map(f => { let a = E.A.get(f.pid); if (!a) { a = { pid: f.pid }; E.A.set(f.pid, a); } faceFor(a); return { f, a, d: (live ? live.d[f.pid] : f.d) || {}, sc: live ? live.sc[f.pid] || 0 : f.sc }; });
  x.clearRect(0, 0, w, h); x.drawImage(background(v.ev, w, h), 0, 0);
  DRAW[v.ev]?.(x, w, h, P, t / 1000, dt);
}
// Characters along the bottom (hoops, darts): where each stands.
const row = (n, w, h) => { const sx = w / Math.max(n, 4), s = Math.min(sx * 0.6, h * 0.15); return i => ({ x: w / 2 + (i - (n - 1) / 2) * sx, y: h - s * 0.9, s }); };
const DRAW = {
  hoops(x, w, h, P, t) {
    const hx = w / 2, hy = h * 0.24, R = h * 0.11, at = row(P.length, w, h);
    x.fillStyle = '#fff'; x.fillRect(hx - h * 0.22, hy - h * 0.2, h * 0.44, h * 0.18); x.strokeStyle = '#e04a2a'; x.lineWidth = 5; x.strokeRect(hx - h * 0.08, hy - h * 0.14, h * 0.16, h * 0.11);
    P.forEach(({ f, a, d, sc }, i) => {
      const p = at(i), hs = String(d.h || '');
      a.balls = a.balls || []; a.seen = a.seen || 0;
      for (; a.seen < hs.length; a.seen++) a.balls.push({ t0: t + (a.balls.length ? 0.15 : 0), make: hs[a.seen] === 'o', side: Math.random() < 0.5 ? -1 : 1 });
      a.balls = a.balls.filter(b => t - b.t0 < 1.3);
      face(x, a, p.x, p.y, p.s, a.balls.some(b => b.make && t - b.t0 > 0.6 && t - b.t0 < 0.9) ? Math.sin(t * 30) * 0.1 : 0);
      put(x, tag(short(f.name), Math.round(p.s * 0.2)), p.x, p.y + p.s * 0.6);
      put(x, tag(String(sc), Math.round(p.s * 0.3), '#ffd84a'), p.x, p.y - p.s * 0.62);
      a.balls.forEach(b => {
        const q = Math.min(1, Math.max(0, (t - b.t0) / 0.7)), ex = hx + (b.make ? 0 : b.side * R * 0.9);
        let bx = p.x + (ex - p.x) * q, by = p.y - p.s * 0.4 + (hy - (p.y - p.s * 0.4)) * q - Math.sin(q * Math.PI) * h * 0.3;
        if (t - b.t0 > 0.7) { const k = t - b.t0 - 0.7; if (b.make) by = hy + k * h * 0.6; else { bx = ex + b.side * k * w * 0.25; by = hy + k * k * h * 1.6 - k * h * 0.3; } }
        x.globalAlpha = q < 1 || t - b.t0 < 1.2 ? 1 : 0.5; ball(x, bx, by, h * 0.028 * (1 - q * 0.3)); x.globalAlpha = 1;
        if (b.make && t - b.t0 > 0.7 && t - b.t0 < 1.2) put(x, tag('+1', Math.round(h * 0.05), '#5be37d'), hx + h * 0.15, hy - (t - b.t0 - 0.7) * h * 0.2);
      });
    });
    // The rim and net go over the balls that drop through.
    x.strokeStyle = '#ff5a1f'; x.lineWidth = 7; x.beginPath(); x.ellipse(hx, hy, R, R * 0.22, 0, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = '#ffffffbb'; x.lineWidth = 2; for (let i = -4; i <= 4; i++) { x.beginPath(); x.moveTo(hx + (i * R) / 4, hy); x.lineTo(hx + (i * R) / 6, hy + R * 0.9); x.stroke(); }
  },
  darts(x, w, h, P, t) {
    const cx = w / 2, cy = h * 0.42, R = h * 0.36, at = row(P.length, w, h);
    P.forEach(({ f, a, d, sc }, i) => {
      const p = at(i), ds = Array.isArray(d.p) ? d.p.slice(0, 6) : [];
      a.darts = a.darts || [];
      while (a.darts.length < ds.length) a.darts.push({ t0: t, p: ds[a.darts.length] });
      a.darts.forEach(dt => {
        const q = Math.min(1, (t - dt.t0) / 0.35), tx = cx + dt.p[0] * R, ty = cy + dt.p[1] * R, X = p.x + (tx - p.x) * q, Y = p.y + (ty - p.y) * q - Math.sin(q * Math.PI) * h * 0.1;
        x.fillStyle = a.color || '#ffd84a'; x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.beginPath(); x.arc(X, Y, h * 0.014 * (q < 1 ? 1.4 : 1), 0, 7); x.fill(); x.stroke();
      });
      face(x, a, p.x, p.y, p.s);
      put(x, tag(short(f.name), Math.round(p.s * 0.2)), p.x, p.y + p.s * 0.6);
      put(x, tag(String(sc), Math.round(p.s * 0.3), '#ffd84a'), p.x, p.y - p.s * 0.62);
    });
  },
  jump(x, w, h, P, t, dt) {
    const gy = h * 0.72, X = m => jx(m, w), s = Math.min(h * 0.14, (w / Math.max(P.length, 4)) * 0.5);
    P.forEach(({ f, a, d }, i) => {
      const ls = Array.isArray(d.l) ? d.l : [];
      // Landing marks stay: each try, coloured by its jumper.
      ls.forEach((len, k) => { if (len > 0) { x.fillStyle = a.color || '#fff'; x.fillRect(X(BOARD + len) - 3, gy + 2 + i * 3, 6, h * 0.04); } });
      a.x = a.x ?? 0; a.lastLen = a.lastLen ?? 0;
      if (ls.length > a.lastLen) { a.lastLen = ls.length; a.land = { t0: t, len: ls[ls.length - 1] }; a.air = null; }
      if (d.s === 'air' && !a.air) a.air = { t0: t, from: d.x || a.x, v: d.v || 8 };
      let px = a.x, py = gy - s * 0.42 - i * (h * 0.012), rot = 0;
      if (a.air && t - a.air.t0 < 0.9) { const q = (t - a.air.t0) / 0.9, to = a.air.from + a.air.v * 0.78 * q; px = to; py -= Math.sin(q * Math.PI) * h * 0.25; rot = q * 0.6; }
      else if (a.land && t - a.land.t0 < 1.6) { px = a.land.len > 0 ? BOARD + a.land.len : a.x; if (a.land.len > 0 && t - a.land.t0 < 1.2) put(x, tag(a.land.len.toFixed(2) + ' m', Math.round(h * 0.045), '#ffd84a'), X(px), py - s * 0.9); else if (a.land.len < 0 && t - a.land.t0 < 1.2) put(x, tag('FOUL', Math.round(h * 0.045), '#ff6b6b'), X(BOARD), py - s * 0.9); }
      else { a.air = null; if (d.s === 'run') { a.x += (d.v || 0) * dt; if (Math.abs(a.x - (d.x || 0)) > 1.5 || (d.x || 0) < a.x - 0.8) a.x = d.x || 0; } else if (d.s !== 'air') a.x = d.x || 0; px = a.x; }
      const bob = d.s === 'run' && (d.v || 0) > 0.5 ? Math.abs(Math.sin(t * (6 + (d.v || 0)))) * s * 0.12 : 0;
      face(x, a, X(px), py - bob, s, rot);
      put(x, tag(short(f.name), Math.round(s * 0.2)), X(px), py + s * 0.55 - bob);
    });
    // Each player's best, top left.
    const best = P.filter(p => (p.d.b || 0) > 0).sort((a, b) => b.d.b - a.d.b).slice(0, 5);
    best.forEach((p, k) => put(x, tag(`${k + 1}. ${short(p.f.name)} ${p.d.b.toFixed(2)} m`, Math.round(h * 0.04)), w * 0.2, h * 0.08 + k * h * 0.065));
  },
  stack(x, w, h, P, t) {
    const n = P.length, sx = w / Math.max(n, 4), U = sx * 0.85, base = h * 0.97;
    const most = Math.max(8, ...P.map(p => (Array.isArray(p.d.b) ? p.d.b.length : 1))), bh = Math.min(h * 0.07, (h * 0.66) / most);
    P.forEach(({ f, a, d, sc }, i) => {
      const cx = w / 2 + (i - (n - 1) / 2) * sx, bs = Array.isArray(d.b) && d.b.length ? d.b : [[0, 0.6]];
      if ((a.n || 0) < bs.length) { if (a.n) { const prev = bs[a.n - 1], cur = bs[a.n]; if (prev && cur && prev[1] - cur[1] > 0.005) a.chop = { t0: t, off: cur[0] > prev[0] ? cur[0] + cur[1] / 2 + (prev[1] - cur[1]) / 2 : cur[0] - cur[1] / 2 - (prev[1] - cur[1]) / 2, w: prev[1] - cur[1], y: a.n }; } a.n = bs.length; a.drop = t; }
      bs.forEach(([o, bw], k) => { let y = base - (k + 1) * bh; if (k === bs.length - 1 && t - (a.drop || 0) < 0.18) y -= (1 - (t - a.drop) / 0.18) * bh * 2; x.fillStyle = blockColor(k); x.fillRect(cx + (o - bw / 2) * U, y, bw * U, bh - 1); });
      if (a.chop && t - a.chop.t0 < 0.9) { const q = t - a.chop.t0; x.globalAlpha = 1 - q; x.fillStyle = '#fff'; x.fillRect(cx + (a.chop.off - a.chop.w / 2) * U + Math.sign(a.chop.off) * q * 40, base - (a.chop.y + 1) * bh + q * q * h, a.chop.w * U, bh - 1); x.globalAlpha = 1; }
      const top = bs[bs.length - 1], s = Math.min(sx * 0.5, h * 0.13), ty = base - bs.length * bh - s * 0.45;
      face(x, a, cx + top[0] * U, ty, s);
      put(x, tag(String(sc), Math.round(s * 0.34), '#ffd84a'), cx + top[0] * U, ty - s * 0.72);
      put(x, tag(short(f.name), Math.round(Math.min(sx * 0.12, h * 0.03))), cx, h * 0.035 + (i % 2) * h * 0.035);
    });
  },
  hurdles(x, w, h, P, t, dt) {
    const X = m => w * 0.04 + (m / 100) * w * 0.9, top = h * 0.3, bot = h * 0.86, n = P.length, lane = (bot - top) / Math.max(n, 4), s = Math.min(lane * 1.6, h * 0.12);
    HURDLES.forEach(m => { for (let k = 0; k < Math.max(n, 4); k++) hurdle(x, X(m), top + (k + 1) * lane - 2, lane * 0.5, false); });
    const done = P.filter(p => p.d.f).sort((a, b) => a.d.f - b.d.f).map(p => p.f.pid);
    P.forEach(({ f, a, d }, i) => {
      a.x = a.x ?? 0;
      if (d.f) a.x = 100; else { a.x += (d.v || 0) * dt; if (Math.abs(a.x - (d.x || 0)) > 2 || a.x < (d.x || 0) - 0.5) a.x = d.x || 0; a.x = Math.min(a.x, 99.5); }
      const y = top + (i + 0.5) * lane, hop = d.j ? lane * 0.9 : Math.abs(Math.sin(t * 12 + i)) * lane * 0.12, slow = !d.f && (d.v || 0) < 5;
      face(x, a, X(a.x), y - hop, s, slow ? 0.5 : 0);
      if (d.f) { const k = done.indexOf(f.pid); put(x, tag(`${k + 1}. ${short(f.name)} ${(d.f / 1000).toFixed(2)} s`, Math.round(Math.min(lane * 0.6, h * 0.04)), k === 0 ? '#ffd84a' : '#fff'), X(100) - w * 0.13, y); }
      else put(x, tag(short(f.name), Math.round(Math.min(lane * 0.5, h * 0.03))), X(a.x) - s * 0.9, y);
    });
  },
};

// ---------- the phone ----------
// The event runs on the phone itself; it tells the TV four times a second, and at once after a shot, a throw or a jump.
const PH = { key: '', sim: null, cv: null, raf: 0, t0: 0, last: 0, sentAt: 0, sentJ: '', fin: false, send: null, ms: 0, ev: '' };
function sendRep(force) {
  const S = PH.sim; if (!S || !PH.send) return;
  const j = JSON.stringify(S.d); if (!force && j === PH.sentJ) return;
  PH.sentJ = j; PH.sentAt = performance.now(); PH.send({ type: 'ev', e: PH.r, d: S.d, ...(PH.fin ? { fin: 1 } : {}) });
}
function loop(now) {
  PH.raf = 0; const S = PH.sim; if (!S || !PH.cv?.isConnected) return;
  PH.raf = requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - PH.last) / 1000); PH.last = now;
  if (!S.done) { S.el = (now - PH.t0) / 1000; S.step?.(dt); if (S.el * 1000 >= PH.ms) S.done = true; }
  if (S.done && !PH.fin) { PH.fin = true; sendRep(true); const o = document.getElementById('mddone'); if (o) { o.hidden = false; o.querySelector('b').textContent = showScore(PH.ev, scoreOf(PH.ev, S.d)); } document.querySelectorAll('[data-md]').forEach(b => (b.disabled = true)); }
  else if (S.sendNow || now - PH.sentAt > 250) { S.sendNow = 0; sendRep(false); }
  const cv = PH.cv, dpr = Math.min(window.devicePixelRatio || 1, 2), cw = cv.clientWidth, ch = cv.clientHeight;
  if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
  const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, cw, ch);
  S.draw(x, cw, ch);
  const left = Math.max(0, Math.ceil((PH.ms - S.el * 1000) / 1000));
  x.font = '900 22px system-ui'; x.textAlign = 'center'; x.fillStyle = left <= 5 ? '#ff6b6b' : '#fff'; if (!S.done) x.fillText(String(left), cw / 2, 26);
  if (S.msg && S.el - S.flash < 1.1) { x.font = '900 30px system-ui'; x.lineWidth = 6; x.strokeStyle = '#10142a'; x.fillStyle = '#ffd84a'; x.strokeText(S.msg, cw / 2, ch * 0.45); x.fillText(S.msg, cw / 2, ch * 0.45); }
}
const BTN = { hoops: '', darts: '<button class="kidbtn mdbtn" data-md="throw">🎯 THROW</button>', stack: '<button class="kidbtn mdbtn" data-md="drop">🧱 DROP</button>', hurdles: '<button class="kidbtn mdbtn" data-md="jump">⬆️ JUMP</button>', jump: '<div class="mdtwo"><button class="kidbtn mdbtn mdrun" data-md="run">🏃 RUN</button><button class="kidbtn mdbtn mdjump" data-md="jump">⬆️ JUMP</button></div>' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🏅 Watch the events</h2><p class="say">You are watching this game.</p>'; return; }
  const e = EV[v.ev], key = v.r + '.' + v.ev + '.' + v.seed;
  PH.send = send;
  let h = `<p class="kidscore mdphscore">⭐ ${v.score}<small>${e.icon} ${esc(e.name)}${v.final ? ' · double points' : ''}</small></p>`;
  if (v.phase === 'intro') h += `<div class="huntbig ready">${e.icon}<b>${esc(e.name)}</b></div><p class="say center">${esc(e.how)}</p>`;
  else if (v.phase === 'play') h += `<div class="mdcv ev-${v.ev}" id="mdcv"><div class="mddone" id="mddone" ${PH.key === key && PH.fin ? '' : 'hidden'}><span>Done!</span><b>${PH.key === key && PH.sim ? esc(showScore(v.ev, scoreOf(v.ev, PH.sim.d))) : ''}</b></div></div>${v.ev === 'hoops' ? '<p class="say center mdswipe">⬆️ Swipe up on the court to shoot</p>' : BTN[v.ev]}`;
  else if (v.phase === 'result') h += `<div class="huntbig">${v.medal ? MEDAL[v.medal] : '🏅'}<b>${esc(v.show)}</b></div><p class="say center">${v.medal ? ['', 'Gold!', 'Silver!', 'Bronze!'][v.medal] : `Place ${v.place} of ${v.of2}.`} ${v.got ? '+' + v.got : ''}</p>`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Good games!'}</h2><p class="say center">${'🥇'.repeat(v.med?.[0] || 0)}${'🥈'.repeat(v.med?.[1] || 0)}${'🥉'.repeat(v.med?.[2] || 0)}</p>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}`;
  el.innerHTML = h;
  if (v.phase !== 'play') { if (PH.sim && !PH.fin && PH.key) { PH.fin = true; sendRep(true); } if (PH.raf) cancelAnimationFrame(PH.raf); PH.raf = 0; return; }
  if (PH.key !== key) { PH.key = key; PH.r = v.r; PH.ev = v.ev; PH.ms = e.ms; PH.sim = makeSim(v.ev, v.seed); PH.t0 = performance.now(); PH.fin = false; PH.sentJ = ''; PH.sentAt = 0; }
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'mdphcanvas'; bindCanvas(PH.cv); }
  el.querySelector('#mdcv').prepend(PH.cv);
  el.querySelectorAll('[data-md]').forEach(b => { b.disabled = PH.fin; b.addEventListener('pointerdown', ev => { ev.preventDefault(); PH.sim?.press?.(b.dataset.md); }); });
  if (!PH.raf) { PH.last = performance.now(); PH.raf = requestAnimationFrame(loop); }
}
function bindCanvas(cv) {
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} const S = PH.sim; if (!S) return; if (S.onDown) S.onDown(...at(e)); });
  cv.addEventListener('pointerup', e => { const S = PH.sim; if (S?.onUp) S.onUp(...at(e)); });
  cv.addEventListener('pointercancel', () => { if (PH.sim) PH.sim.down = null; });
}

export function addPlayer(s, p) { if (s.players.some(x => x.pid === p.pid)) return; s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.med[p.pid] = [0, 0, 0]; }
