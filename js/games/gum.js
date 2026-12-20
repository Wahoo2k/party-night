// Gum Shy (pilot, 20 Dec; admin-linked TVs only): everyone blows a bubble at once by tapping their phone. Every tap is
// one puff and the bubble grows on the TV, on your own character, live. Each player's gum has its own hidden limit: one
// puff past it and the bubble pops in your face and the round scores nothing. Stop in time and the bubble's size is
// your score, and the biggest bubble left standing gets a bonus. So it is nerve, not just speed: you watch everyone
// else's bubbles swell on the TV and decide when to stop.
// Tom picked one pilot quick-tap game with live 2D animation on the TV (20 Dec) to prove the onn draws ~20 moving
// characters smoothly and that tap lag feels fine. The phone counts its own taps and decides its own pop (it knows its
// limit), so the phone never waits on the network; it sends its count four times a second and the TV eases between.
// The TV draws the floor in one <canvas> kept across redraws (no DOM churn, no CSS animations while blowing).
// Live counts skip the shell's full update (liveAct), so 12 phones tapping don't redraw the screen 50 times a second.
import { esc } from '../ui.js';
import { winnerLine, topNames, nth } from './say.js';
export const REV = '2026-12-20-gum';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=gum]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/gum.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'gum'; document.head.append(l); }

export const meta = {
  id: 'gum',
  name: 'Gum Shy',
  min: 2,
  max: 12,
  kids: true,
  blurb: 'Tap to blow your bubble. Biggest bubble scores. One puff too many and it pops.',
};

// Each round's gum: a flavor and the range its hidden limits are dealt from (every player gets their own limit).
export const GUMS = [
  { name: 'Minty Mild', lo: 18, hi: 40, color: '#ff8ac6' },
  { name: 'Grape Stretch', lo: 22, hi: 55, color: '#b48cff' },
  { name: 'Sour Apple Snap', lo: 10, hi: 28, color: '#8fe36b' },
  { name: 'Cherry Chance', lo: 25, hi: 60, color: '#ff6b7d' },
  { name: 'Mystery Flavor', lo: 12, hi: 70, color: '#ffc94a', final: true },
];
const SHORT = [0, 2, 4];
export const EACH = 10;      // points per puff
export const BIGGEST = 100;  // bonus for the biggest bubble that didn't pop (shared on a tie)
export const MAX_RATE = 18;  // puffs a second a phone may claim (a fast thumb does about 8 to 10)
// No Time's up clip after blowing: it would cover the bubbles at their biggest. The clock still runs.
export const TIMESUP_CLIP = [];
export const TIMES = { firstReady: 8000, ready: 4500, blow: 8000, result: 6500 };

const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const gumOf = s => GUMS[s.plan[s.r]];

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'gum', players: players.map(p => ({ pid: p.pid, name: p.name })), r: 0, round: 0, scores: {}, stat: {}, seed: Math.floor(rnd() * 1000) };
  s.plan = opts.short ? SHORT : GUMS.map((_, i) => i);
  s.rounds = s.plan.length;
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = { pops: 0, puffs: 0, best: 0 }; });
  ready(s, Date.now(), rnd);
  return s;
}
function ready(s, now, rnd = Math.random) {
  const g = gumOf(s);
  s.phase = 'ready'; s.round++; s.deadline = now + (s.r ? TIMES.ready : TIMES.firstReady);
  s.n = {}; s.popped = {}; s.got = {}; s.lim = {}; s.warn = {}; s.at = {}; s.big = [];
  s.players.forEach(p => dealLimit(s, p.pid, g, rnd));
}
function dealLimit(s, pid, g, rnd) {
  s.n[pid] = 0; s.lim[pid] = g.lo + Math.floor(rnd() * (g.hi - g.lo + 1));
  // The phone starts to wobble a few puffs before the limit (3 to 8, so it's a warning, not a ruler).
  s.warn[pid] = Math.max(1, s.lim[pid] - 3 - Math.floor(rnd() * 6));
}

// A count from a phone (or a bot). Counts only go up, no faster than a thumb can, and the TV checks the limit itself.
function blow(s, pid, a, now) {
  if (s.phase !== 'blow' || s.scores[pid] === undefined || s.popped[pid]) return 0;
  const want = Math.floor(Number(a.n)); if (!Number.isFinite(want) || want <= s.n[pid]) return 0;
  const since = Math.max(0.25, (now - (s.at[pid] || s.blowAt || now)) / 1000);
  const n = Math.min(want, s.n[pid] + Math.ceil(since * MAX_RATE) + 2);
  s.at[pid] = now;
  if (n >= s.lim[pid]) {
    s.n[pid] = s.lim[pid]; s.popped[pid] = now - (s.blowAt || now) || 1; s.eventId = (s.eventId || 0) + 1; s.lastPop = pid;
    if (s.players.every(p => s.popped[p.pid])) s.deadline = Math.min(s.deadline, now + 1500);
    return 2;
  }
  s.n[pid] = n; return 1;
}
export function act(s, pid, a, now = Date.now()) {
  if (a && a.type === 'blow') blow(s, pid, a, now);
  return s;
}
// The shell's fast lane (js/tv.js handleAct): a count that only grows a bubble is taken here and the screen is not
// redrawn; the canvas reads the count itself. A pop goes the normal way, so its sound and the phones' views follow.
export function liveAct(s, pid, a, now = Date.now()) {
  if (!a || a.type !== 'blow') return false;
  LIVE.s = s;
  return blow(s, pid, a, now) !== 2;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') { s.phase = 'blow'; s.round++; s.blowAt = now; s.deadline = now + TIMES.blow; }
  else if (s.phase === 'blow') score(s, now);
  else if (s.phase === 'result') { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else ready(s, now, rnd); }
  return s;
}
function score(s, now) {
  const g = gumOf(s), x = g.final ? 2 : 1;
  const alive = s.players.filter(p => !s.popped[p.pid] && s.n[p.pid] > 0), top = Math.max(0, ...alive.map(p => s.n[p.pid]));
  s.big = top > 0 ? alive.filter(p => s.n[p.pid] === top).map(p => p.pid) : [];
  s.players.forEach(p => {
    const pid = p.pid, st = s.stat[pid];
    s.got[pid] = s.popped[pid] ? 0 : (s.n[pid] * EACH + (s.big.includes(pid) ? Math.round(BIGGEST / s.big.length) : 0)) * x;
    s.scores[pid] += s.got[pid];
    if (s.popped[pid]) st.pops++; else { st.puffs += s.n[pid]; st.best = Math.max(st.best, s.n[pid]); }
  });
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

// Steady Nerves: never popped all game and blew the most in total. Pop Star: popped the most (at least three).
export function endAwards(s) {
  if (s.r < 3 || s.players.length < 2) return [];
  const out = [], st = p => s.stat[p.pid];
  const calm = s.players.filter(p => !st(p).pops && st(p).puffs > 0).sort((a, b) => st(b).puffs - st(a).puffs);
  if (calm.length && !(calm[1] && st(calm[1]).puffs === st(calm[0]).puffs)) out.push(['🫧 Steady Nerves', calm[0].name, `never popped, ${st(calm[0]).puffs} puffs in all`]);
  const pops = [...s.players].sort((a, b) => st(b).pops - st(a).pops);
  if (st(pops[0]).pops >= 3 && !(pops[1] && st(pops[1]).pops === st(pops[0]).pops)) out.push(['💥 Pop Star', pops[0].name, `popped ${st(pops[0]).pops} bubbles`]);
  return out;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
// Host lines: no names, whole sentences. Silent until recorded.
export const SAY = {
  intro: ['Tap your phone to blow a bubble. The bigger it gets, the more it scores. But every gum has its limit. One puff too many and it pops in your face!'],
  ready: ['New gum. Chew it over.', 'Fresh piece. Get chewing.', 'Unwrap and get ready.', 'Same rules, new gum.'],
  final: ['Last piece, and it pays double. Nobody knows this flavor.'],
  blow: ['Blow!', 'Start blowing!', 'Go on, blow!'],
  pop: ['Pop!', 'Oh, that one went.', 'Gum everywhere!', 'Too far!', 'Splat!'],
  result: ['Let\'s see what\'s left standing.', 'Measure those bubbles.', 'Who held their nerve?'],
  none: ['Every single bubble popped. Nobody scores!'],
};
export function narration(s) {
  if (s.phase === 'ready') return s.r === 0 ? SAY.intro[0] : gumOf(s).final ? SAY.final[0] : nth(SAY.ready, s.r);
  if (s.phase === 'blow') return nth(SAY.blow, s.r);
  if (s.phase === 'result') return s.players.every(p => s.popped[p.pid] || !s.n[p.pid]) ? SAY.none[0] : nth(SAY.result, s.r);
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a bubble champion!';
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') { const g = gumOf(s); return { sound: 'join', wait: 300, title: s.r === 0 ? 'Gum Shy' : g.final ? 'Last piece' : `Round ${s.r + 1}`, sub: `🫧 ${g.name}${g.final ? ': double points' : ''}` }; }
  if (s.phase === 'blow') return { sound: 'stamp', wait: 100 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Bubbles over!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
// A pop: its sound, and the host says so for the first two of a round (more would talk over each other).
export function cueEvent(s) {
  if (!s.eventId || s.phase !== 'blow') return null;
  const pops = Object.keys(s.popped).length;
  return { id: s.eventId, sound: 'pop', say: pops <= 2 && s.deadline - Date.now() > 1500 ? nth(SAY.pop, s.eventId) : '' };
}
// Bots puff a few at a time and stop somewhere in the range: some careful, some greedy.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'blow' || v.popped) return null;
  const aim = v.lo + (v.hi - v.lo) * (0.05 + 0.5 * (((v.seed || 0) * 7919) % 100) / 100);
  if (v.n >= aim) return null;
  return { type: 'blow', n: v.n + 5 + Math.floor(rnd() * 4), _now: 1 };   // the shell runs bots once a second: about a quick thumb's pace
}

export function tvView(s) {
  const g = gumOf(s) || GUMS[0];
  return {
    phase: s.phase, r: s.r + 1, of: s.rounds, seed: s.seed + s.r, gum: { name: g.name, lo: g.lo, hi: g.hi, color: g.color, final: !!g.final },
    floor: s.players.map(p => ({ pid: p.pid, name: p.name, n: s.n?.[p.pid] || 0, pop: !!s.popped?.[p.pid], got: s.phase === 'result' ? s.got[p.pid] : null, big: (s.big || []).includes(p.pid) })),
    scores: ranking(s),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const g = gumOf(s) || GUMS[0];
  const v = { phase: s.phase, r: s.r, of: s.rounds, gum: g.name, color: g.color, lo: g.lo, hi: g.hi, final: !!g.final, score: s.scores[pid], seed: s.seed + s.r + s.players.findIndex(p => p.pid === pid) };
  if (s.phase === 'ready' || s.phase === 'blow') { v.lim = s.lim[pid]; v.warn = s.warn[pid]; v.popped = !!s.popped[pid]; v.n = s.n[pid] || 0; }
  if (s.phase === 'result') { v.got = s.got[pid]; v.popped = !!s.popped[pid]; v.n = s.n[pid]; v.big = s.big.includes(pid); }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
// The phone's top line (DESIGN rule 13).
export function phoneHelp(v) {
  if (v.phase === 'ready') return { wait: true, calm: true, now: 'Get your thumb ready.' };
  if (v.phase === 'blow') return v.popped ? { wait: true, now: 'Popped! Watch the others.' } : { now: 'Tap to blow. Stop before it pops!' };
  return null;
}

// ---------- the TV ----------
// One canvas for the whole floor, moved from screen to screen so it is never rebuilt.
const LIVE = { s: null };
const E = { cv: null, ctx: null, raf: 0, v: null, actors: new Map(), parts: [], last: 0, w: 0, h: 0, dpr: 1, bub: null, splat: null, fps: [] };
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopFloor();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    import('../sfx.js').then(m => m.stopMusic()).catch(() => {});
    return;
  }
  el.innerHTML = `<div class="stage gmstage ${v.fresh ? 'enter' : ''}"><div class="panel gmpanel" data-gm="${v.phase}.${v.r}">${headHtml(v)}<div class="gmfloor" id="gmfloor"></div><div class="gmfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  startFloor(el.querySelector('#gmfloor'), v);
  import('../sfx.js').then(m => (v.phase === 'blow' ? m.startMusic(v.seed) : m.stopMusic())).catch(() => {});
}
// While the room blows, a bot's puff or a pop only changes the floor: keep the screen and hand the canvas the news.
export function keepTV(v, el) {
  if (v.fresh || v.phase === 'over') return false;
  const panel = el.querySelector(`.gmpanel[data-gm="${v.phase}.${v.r}"]`); if (!panel || !E.cv?.isConnected) return false;
  E.v = v; return true;
}
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
function headHtml(v) {
  const g = v.gum;
  const what = v.phase === 'ready' ? `<p class="gmrange">Pops somewhere between <b>${g.lo}</b> and <b>${g.hi}</b> puffs</p>` : v.phase === 'blow' ? '<h2 class="gmcall">BLOW! 🫧</h2>' : `<h2 class="gmcall">${v.floor.some(f => f.big) ? 'Biggest bubble +' + BIGGEST * (g.final ? 2 : 1) : 'Every bubble popped!'}</h2>`;
  return `<div class="gmhead" style="--gum:${g.color}"><p class="cat">Round ${Math.min(v.r, v.of)} of ${v.of}</p><p class="gmflavor">🫧 ${esc(g.name)}${g.final ? ' <em>double points</em>' : ''}</p>${what}</div>`;
}

function stopFloor() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; }
function startFloor(host, v) {
  if (!host) return;
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'gmcanvas'; E.ctx = E.cv.getContext('2d'); }
  host.append(E.cv);
  if (E.v && (E.v.r !== v.r || E.v.of !== v.of)) { E.actors.clear(); E.parts = []; }
  if (E.v?.phase === 'blow' && v.phase === 'ready') { E.actors.forEach(a => { a.d = 0; a.pop = 0; }); E.parts = []; }
  E.v = v;
  if (!E.raf) { E.last = performance.now(); E.raf = requestAnimationFrame(frame); }
}
// Sprites drawn once: a glossy bubble (tinted per gum) and a gum splat.
function bubbleSprite(color) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(100, 90, 10, 128, 128, 126);
  g.addColorStop(0, '#ffffffbb'); g.addColorStop(0.18, color + 'dd'); g.addColorStop(0.85, color + 'cc'); g.addColorStop(1, shade(color, -40) + 'ee');
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 124, 0, Math.PI * 2); x.fill();
  x.lineWidth = 5; x.strokeStyle = shade(color, -55); x.stroke();
  x.fillStyle = '#ffffffd9'; x.beginPath(); x.ellipse(86, 74, 30, 17, -0.6, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#ffffff8c'; x.beginPath(); x.arc(168, 196, 9, 0, Math.PI * 2); x.fill();
  return c;
}
function splatSprite(color) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = color; x.strokeStyle = shade(color, -55); x.lineWidth = 5;
  x.beginPath();
  for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2, r = i % 2 ? 70 + ((i * 37) % 30) : 108 + ((i * 53) % 18); const px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r * 0.82; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.closePath(); x.fill(); x.stroke();
  [[60, 210, 14], [196, 214, 11], [128, 232, 16]].forEach(([dx, dy, r]) => { x.beginPath(); x.ellipse(dx, dy, r * 0.7, r * 1.4, 0, 0, Math.PI * 2); x.fill(); x.stroke(); });
  x.fillStyle = '#ffffff70'; x.beginPath(); x.ellipse(94, 96, 22, 11, -0.5, 0, Math.PI * 2); x.fill();
  return c;
}
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, v + amt)).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255); }

// A player's character, painted once into a small bitmap from the face the shell put on the page.
function faceFor(a) {
  if (a.face && a.faceKey) return;
  const i = document.querySelector(`.gmfaces [data-pid="${CSS.escape(a.pid)}"]`); if (!i || !i.innerHTML) return;
  const key = i.innerHTML; if (key === a.faceKey) return; a.faceKey = key;
  const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d');
  const img = i.querySelector('img'), svg = i.querySelector('svg');
  const paint = im => { x.clearRect(0, 0, 192, 192); x.drawImage(im, 0, 0, 192, 192); a.face = c; };
  if (img) { const im = new Image(); im.onload = () => paint(im); im.src = img.src; }
  else if (svg) { const im = new Image(); im.onload = () => paint(im); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192"')); }
  else { x.font = '150px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 96, 104); a.face = c; }
}

// Where everyone stands: one row up to six, two rows above that (the back row a little smaller and higher).
function layout(n, W, H) {
  const rows = n <= 6 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)], out = [];
  rows.forEach((k, ri) => {
    const two = rows.length === 2, back = two && ri === 0, sc = back ? 0.85 : 1, base = back ? H * 0.52 : H * 0.96, sx = W / Math.max(k, 3);
    const size = Math.min(sx * 0.5, H * (two ? 0.24 : 0.4)) * sc;
    // The front row sits half a step over, so its bubbles grow between the back row's characters.
    for (let i = 0; i < k; i++) out.push({ x: W / 2 + (i - (k - 1) / 2) * sx + (two && !back && k < rows[0] ? 0 : 0), base, size, rmax: Math.min(sx * 0.6, H * (two ? 0.3 : 0.44)) * sc, back });
  });
  return out;
}
const radius = (n, rmax) => n <= 0 ? 0 : rmax * Math.min(1, 0.16 + 0.84 * Math.pow(Math.min(n, 60) / 60, 0.75));

function frame(t) {
  E.raf = 0;
  if (!E.cv?.isConnected || !E.v || E.v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - E.last) / 1000); E.last = t;
  const cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, 960 / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  const v = E.v, x = E.ctx, color = v.gum.color;
  if (!E.bub || E.bubColor !== color) { E.bub = bubbleSprite(color); E.splat = splatSprite(color); E.bubColor = color; }
  const spots = layout(v.floor.length, w, h), live = LIVE.s && LIVE.s.game === 'gum' && LIVE.s.phase === v.phase ? LIVE.s : null;
  // Nothing moving: leave the last picture up (the TV then has nothing to paint). Waiting to blow, the chewing runs at half rate.
  if (!busy(v, live, t) || (v.phase === 'ready' && t - (E.drawn || 0) < 30)) return;
  E.drawn = t;
  x.clearRect(0, 0, w, h);
  // Back row first, so the front row's bubbles cover it.
  E.frameNo = (E.frameNo || 0) + 1;
  const order = v.floor.map((f, i) => i).sort((a, b) => (spots[b].back ? 1 : 0) - (spots[a].back ? 1 : 0));
  for (const i of order) {
    const f = v.floor[i], sp = spots[i];
    let a = E.actors.get(f.pid); if (!a) { a = { pid: f.pid, d: 0, sq: 0, sv: 0, pop: 0, wob: Math.random() * 6 }; E.actors.set(f.pid, a); }
    faceFor(a);
    const target = live ? live.n?.[f.pid] ?? f.n : f.n, popped = live ? !!live.popped?.[f.pid] : f.pop;
    // Ease toward the latest count; every whole puff passed gives the body a squash.
    if (!popped) { const before = Math.floor(a.d), gap = target - a.d; a.d = gap > 0 ? Math.min(target, a.d + Math.max(gap * 5, 8) * dt) : target;   // catch up at a steady puff rate, so a count that lands in a lump still reads as puffs
      if (Math.floor(a.d) > before) a.sv += 9; }
    if (popped && !a.pop) { a.pop = t; burst(sp, a, color); }
    a.sv += (-120 * a.sq - 11 * a.sv) * dt; a.sq += a.sv * dt;
    const s = sp.size, chew = v.phase === 'ready' ? Math.sin(t / 160 + a.wob) * 0.04 : 0;
    const bx = sp.x, by = sp.base - s * 0.5;
    // Shadow, then the character squashed and stretched.
    x.fillStyle = '#0000002e'; x.beginPath(); x.ellipse(bx, sp.base - s * 0.02, s * 0.42, s * 0.08, 0, 0, Math.PI * 2); x.fill();
    const kx = 1 + a.sq * 0.07 + chew, ky = 1 - a.sq * 0.07 - chew;
    if (a.face) x.drawImage(a.face, bx - (s * kx) / 2, sp.base - s * ky, s * kx, s * ky);
    else { x.fillStyle = '#ffffff33'; x.beginPath(); x.arc(bx, by, s * 0.4, 0, Math.PI * 2); x.fill(); }
    const mx = bx, my = sp.base - s * 0.36;
    if (!popped) {
      const r = radius(a.d, sp.rmax) * (1 + a.sq * 0.05);
      if (r > 1) { const cy = Math.min(my, h - r - 4); x.drawImage(E.bub, mx - r, cy - r, r * 2, r * 2); }   // grows up from the mouth once it reaches the floor
    } else {
      // The splat lands on the face and slides a little.
      const k = Math.min(1, (t - a.pop) / 140), slide = Math.min(1, (t - a.pop) / 2500) * s * 0.06;
      x.drawImage(E.splat, mx - s * 0.5 * k, my - s * 0.42 * k + slide, s * k, s * 0.84 * k);
      const age = t - a.pop; if (age < 700) { const q = age / 700, c = tagBitmap('POP!', 72, '#fff'), k = (s * (0.38 + q * 0.2)) / 72; x.globalAlpha = 1 - q; x.drawImage(c, mx - (c.width * k) / 2, my - s * (0.55 + q * 0.3) - (c.height * k) / 2, c.width * k, c.height * k); x.globalAlpha = 1; }
    }
    label(x, f, sp, a, popped, v);
  }
  // Gum bits from the pops, falling.
  if (E.parts.length) {
    x.fillStyle = color;
    E.parts = E.parts.filter(p => { p.vy += 1800 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life <= 0) return false; x.globalAlpha = Math.min(1, p.life * 3); x.beginPath(); x.arc(p.x, p.y, p.r, 0, Math.PI * 2); x.fill(); return true; });
    x.globalAlpha = 1;
  }
  if (FPS_ON) { E.fps.push(t); while (E.fps[0] < t - 1000) E.fps.shift(); }
}
function busy(v, live, t) {
  if (E.parts.length || v.phase === 'ready' || E.actors.size !== v.floor.length || E.w !== E.cv.width) { E.w = E.cv.width; return true; }
  if (v.phase !== E.lastPhase) { E.lastPhase = v.phase; return true; }
  for (const f of v.floor) {
    const a = E.actors.get(f.pid); if (!a || !a.face) return true;
    const target = live ? live.n?.[f.pid] ?? f.n : f.n, popped = live ? !!live.popped?.[f.pid] : f.pop;
    if (popped ? !a.pop || t - a.pop < 2600 : a.d !== target || Math.abs(a.sq) > 0.003 || Math.abs(a.sv) > 0.03) return true;
  }
  return false;
}
// Names and numbers are painted once each into small bitmaps and reused (text is the costliest thing to draw).
const TAGS = new Map();
function tagBitmap(text, px, fill) {
  const k = text + '|' + px + '|' + fill; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px system-ui, sans-serif`; x.font = font;
  const lw = Math.ceil(px * 0.22); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = '#1c0d24'; x.fillStyle = fill;
  x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
  if (TAGS.size > 600) TAGS.clear(); TAGS.set(k, c); return c;
}
const putTag = (x, text, px, fill, cx, cy) => { const c = tagBitmap(text, px, fill); x.drawImage(c, Math.round(cx - c.width / 2), Math.round(cy - c.height / 2)); };
function label(x, f, sp, a, popped, v) {
  const s = sp.size, fs = Math.round(Math.max(14, s * 0.16));
  const name = f.name.length > 12 ? f.name.slice(0, 11) + '…' : f.name, ny = sp.base - s * 1.02 - (sp.back ? 0 : fs * 0.2);
  putTag(x, name, fs, '#fff', sp.x, ny);
  let tag = '';
  if (v.phase === 'result') tag = popped ? 'popped' : f.got != null ? '+' + f.got : '';
  else if (v.phase === 'blow') tag = popped ? 'popped' : String(Math.round(a.d));
  if (!tag) return;
  const big = v.phase === 'result' && f.big;
  putTag(x, tag, Math.round(fs * (big ? 1.7 : 1.25)), popped ? '#ffb3c8' : big ? '#ffd84a' : '#fff', sp.x, ny - fs * 1.4);
}
function burst(sp, a, color) {
  const mx = sp.x, my = sp.base - sp.size * 0.36, r = Math.max(sp.size * 0.3, radius(a.d, sp.rmax));
  for (let i = 0; i < 16; i++) { const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.3, sp2 = 300 + Math.random() * 500; E.parts.push({ x: mx + Math.cos(ang) * r * 0.8, y: my + Math.sin(ang) * r * 0.8, vx: Math.cos(ang) * sp2, vy: Math.sin(ang) * sp2 - 300, r: 4 + Math.random() * 7, life: 0.9 + Math.random() * 0.4 }); }
  if (E.parts.length > 160) E.parts.splice(0, E.parts.length - 160);
}
const FPS_ON = typeof location !== 'undefined' && /[?&]gumfps/.test(location.search);
if (FPS_ON && typeof window !== 'undefined') window.__gumfps = () => E.fps.length;

// ---------- the phone ----------
// The phone keeps its own count for the round and draws its own bubble at once; the TV hears every quarter second.
const PH = { key: '', n: 0, sent: 0, popped: false, timer: 0, send: null, lim: 0, warn: 0 };
function flush() { if (PH.send && PH.n > PH.sent) { PH.sent = PH.n; PH.at = Date.now(); PH.send({ type: 'blow', n: PH.n }); } }
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🫧 Watch the bubbles</h2><p class="say">You are watching this game.</p>'; return; }
  const key = `${v.r}.${v.of}`;
  if (PH.key !== key) { PH.key = key; PH.n = 0; PH.sent = 0; PH.popped = false; }
  PH.send = send; PH.lim = v.lim || 0; PH.warn = v.warn || 0;
  if (v.n > PH.n) PH.n = v.n;
  if (v.popped) PH.popped = true;
  if (v.phase === 'blow' && !PH.timer && typeof window !== 'undefined') PH.timer = setInterval(flush, 250);
  if (v.phase !== 'blow' && PH.timer) { flush(); clearInterval(PH.timer); PH.timer = 0; }
  let h = `<p class="kidscore gmphscore" style="--gum:${v.color}">⭐ ${v.score}<small>🫧 ${esc(v.gum)}${v.final ? ' · double' : ''}</small></p>`;
  if (v.phase === 'ready') h += `<div class="gmph" style="--gum:${v.color}"><div class="gmphb" style="--k:.15"></div></div><p class="say center">Pops between <b>${v.lo}</b> and <b>${v.hi}</b> puffs.<br>Look at the TV!</p>`;
  else if (v.phase === 'blow') h += `<div class="gmph" style="--gum:${v.color}"><div class="gmphb ${PH.popped ? 'popped' : ''}" id="gmphb"></div><b class="gmphn" id="gmphn">${PH.popped ? 'POP!' : PH.n}</b></div>${PH.popped ? '<p class="say center">Gum on your face. Zero this round.</p>' : '<button class="kidbtn gmblow" data-blow>🫧 BLOW</button>'}`;
  else if (v.phase === 'result') h += `<div class="huntbig">${v.popped ? '💥' : v.big ? '🏆' : '🫧'}<b>${v.popped ? 'Popped! +0' : '+' + v.got}</b></div>${!v.popped && v.n ? `<p class="say center">${v.n} puffs${v.big ? ', the biggest bubble' : ''}.</p>` : ''}`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Nice blowing!'}</h2>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}`;
  el.innerHTML = h;
  if (v.phase === 'blow') { grow(); el.querySelector('[data-blow]')?.addEventListener('pointerdown', e => { e.preventDefault(); puff(); }); }
}
function puff() {
  if (PH.popped) return;
  PH.n++;
  if (PH.lim && PH.n >= PH.lim) {
    PH.n = PH.lim; PH.popped = true; flush();
    try { navigator.vibrate?.([60, 40, 260]); } catch {}
    const b = document.getElementById('gmphb'), n = document.getElementById('gmphn'), btn = document.querySelector('[data-blow]');
    if (b) b.classList.add('popped'); if (n) n.textContent = 'POP!'; if (btn) btn.disabled = true;
    return;
  }
  try { navigator.vibrate?.(12); } catch {}
  if (Date.now() - (PH.at || 0) >= 250) flush();   // the first puff after a pause goes at once; the rest ride the quarter-second beat
  grow();
}
function grow() {
  const b = document.getElementById('gmphb'), n = document.getElementById('gmphn'); if (!b) return;
  b.style.setProperty('--k', Math.min(1, 0.22 + 0.78 * Math.pow(Math.min(PH.n, 70) / 70, 0.8)).toFixed(3));
  b.classList.toggle('thin', !PH.popped && PH.warn > 0 && PH.n >= PH.warn);
  b.classList.remove('puff'); void b.offsetWidth; b.classList.add('puff');
  if (n && !PH.popped) n.textContent = PH.n;
}

// A latecomer takes a seat with zero points and a fresh piece of gum.
export function addPlayer(s, p) { if (s.players.some(x => x.pid === p.pid)) return; s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.stat[p.pid] = { pops: 0, puffs: 0, best: 0 }; if (s.lim) dealLimit(s, p.pid, gumOf(s), Math.random); }
