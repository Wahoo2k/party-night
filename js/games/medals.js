// Medal Rush (20 Dec; admin-linked TVs only): a sports day. Every round is a different event, played by everyone at
// once on their own phone: Free Throws, Bullseye, Long Jump, Tower Stack and Hurdles (js/games/medals-events.js).
// The TV shows the whole room's attempts together, live, on one picture: every ball at the one hoop, every dart on the
// one board, every runner on the one track. Gold, silver and bronze each event; the last event pays double.
// Built on the tech of the Gum Shy pilot (since removed) (one canvas kept across redraws, phone-side timing, the shell's liveAct lane),
// which Tom tried on the onn 20 Dec (53-57 fps). He asked for skill games instead of luck: every event here is timing
// or aim, and a better player wins more often.
import { esc } from '../ui.js';
import { winnerLine, topNames, nth } from './say.js';
import { EVENTS as EVENTS1, EV as EV1, HURDLES, BOARD, scoreOf as score1, showScore as show1, botNext as bot1, makeSim as sim1, lastAt as last1, ring, count, ball, target, hurdle, blockColor, art, cover, crowd, stadiumAt, dim, athlete, runPose, backboard, rimBack, rimFront, dart, block } from './medals-events.js';
import { avatarUrl } from '../avatars.js';
import { EVENTS2, EV2, SPEED2, scoreOf2, showScore2, botNext2, makeSim2, lastAt2, gates, SKI_LEN, curlPts, divePts, pitch, goal, soccer, spear, pool, splash, iceSheet, stone, flagPair, skier, barbell } from './medals-more.js';
// Eleven events in all (21 Dec): each game plays five of them (three in a short game), different from last game's where it can.
export const EVENTS = [...EVENTS1, ...EVENTS2];
export const EV = { ...EV1, ...EV2 };
const more = ev => EVENTS2.includes(ev);
export const scoreOf = (ev, d) => (more(ev) ? scoreOf2(ev, d) : score1(ev, d));
export const showScore = (ev, sc) => (more(ev) ? showScore2(ev, sc) : show1(ev, sc));
const botNext = (ev, d, rnd) => (more(ev) ? botNext2(ev, d, rnd) : bot1(ev, d, rnd));
const makeSim = (ev, seed) => (more(ev) ? makeSim2(ev, seed) : sim1(ev, seed));
const lastAt = (ev, d) => (more(ev) ? lastAt2(ev, d) : last1(ev, d));
export const REV = '2026-12-21-medals-turbo';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=medals]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/medals.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'medals'; document.head.append(l); }

export const meta = {
  id: 'medals',
  name: 'Medal Rush',
  min: 2,
  max: 12,
  kids: true,
  blurb: 'A sports day on your phones. A new event every round, everyone at once, medals for the best.',
};

export const PICK = 5, PICK_SHORT = 3;
export const PTS = [300, 200, 100];   // gold, silver, bronze; everyone else who scored gets TOOK_PART
export const TOOK_PART = 50;
export const TIMES = { firstIntro: 7000, intro: 5000, grace: 2500, result: 7500, lead: 1200, hold: 2500 };
// The replay runs faster than real time (hurdles is a real race, so as real as fits in 16 s).
export const SPEED = { hoops: 2, darts: 2, jump: 2, stack: 2.5, hurdles: 1, ...SPEED2 };
export const TIMESUP_CLIP = [];       // no Time's up clip over the last attempts

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'medals', players: players.map(p => ({ pid: p.pid, name: p.name })), r: 0, round: 0, scores: {}, med: {}, seed: Math.floor(rnd() * 1000) };
  const n = opts.short ? PICK_SHORT : PICK, last = prev?.game === 'medals' && Array.isArray(prev.plan) ? prev.plan : [];
  const pool2 = [...EVENTS].sort(() => rnd() - 0.5).sort((a, b) => last.includes(a) - last.includes(b));
  s.plan = Array.isArray(opts.events) && opts.events.every(e => EV[e]) ? [...opts.events] : pool2.slice(0, n);
  s.rounds = s.plan.length;
  s.players.forEach(p => { s.scores[p.pid] = 0; s.med[p.pid] = [0, 0, 0]; });
  intro(s, Date.now());
  return s;
}
const evOf = s => s.plan[s.r];
function intro(s, now) { s.phase = 'event'; s.round++; s.deadline = now + (s.r ? TIMES.intro : TIMES.firstIntro); s.d = {}; s.sc = {}; s.fin = {}; s.res = null; s.rp = null; }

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
  if (s.phase === 'event') { s.phase = 'play'; s.round++; s.playAt = now; s.deadline = now + EV[evOf(s)].ms + TIMES.grace; }
  else if (s.phase === 'play') replay(s, now);
  else if (s.phase === 'replay') award(s, now);
  else if (s.phase === 'result') { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else intro(s, now); }
  return s;
}
// After play: everyone's attempt replayed together on the TV, as long as the busiest attempt needs, sped up.
function replay(s, now) {
  const ev = evOf(s), ms0 = EV[ev].ms;
  const end = Math.min(ms0, Math.max(4000, ...s.players.map(p => lastAt(ev, s.d[p.pid]) * 1000)));
  const k = Math.max(SPEED[ev], end / 16000);
  s.rp = { k: +k.toFixed(3), ms: Math.round(end / k) };
  s.phase = 'replay'; s.round++; s.deadline = now + TIMES.lead + s.rp.ms + TIMES.hold;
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
  hoops: ['Free throws! Swipe up to shoot, and watch that hoop. It moves.'],
  darts: ['Bullseye! Six darts each. Wait for the sight to cross the middle.'],
  jump: ['Long jump! Run fast, and jump before the board. Three tries, your best one counts.'],
  stack: ['Tower stack. Drop each block right on top. Anything hanging over gets chopped.'],
  hurdles: ['Hurdles! Everyone on the same track. Jump every hurdle, and do not clip one.'],
  kick: ['Penalty kicks! Five each. Pick a corner and beat the keeper.'],
  javelin: ['Javelin! Run in time with the beat, then hold and let it fly.'],
  dive: ['High dive! Spin all you like, but hit the water head first.'],
  curl: ['Curling! Slide your stone and steer it right to the middle.'],
  ski: ['Slalom! Through every pair of flags, as fast as you can.'],
  lift: ['Weightlifting! Keep that bar level. It only gets heavier.'],
  final: ['Last event, and it counts double. Medals on the line!'],
  go: ['Go!', 'And go!', 'Off you go!'],
  replay: ['Eyes on the TV. Here is everyone at once.', 'Let us watch that back, all together.', 'Here comes the replay.'],
  result: ['Here are your medals.', 'To the podium!', 'Medal time.'],
};
export function narration(s) {
  if (s.phase === 'event') { const ev = evOf(s); return s.r === 0 ? SAY.first[0] : s.r === s.rounds - 1 ? SAY.final[0] : SAY[ev][0]; }
  if (s.phase === 'play') return nth(SAY.go, s.r);
  if (s.phase === 'replay') return nth(SAY.replay, s.r);
  if (s.phase === 'result') return nth(SAY.result, s.r);
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a sports day champion!';
  return '';
}
export function cue(s) {
  if (s.phase === 'event') { const e = EV[evOf(s)]; return { sound: 'join', wait: 300, title: e.name, sub: `${e.icon} Event ${s.r + 1} of ${s.rounds}${s.r === s.rounds - 1 ? ': double points' : ''}` }; }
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
    floor: s.players.map(p => ({ pid: p.pid, name: p.name, d: s.phase === 'replay' ? s.d?.[p.pid] || null : null, fin: !!s.fin?.[p.pid] })),
    rp: s.phase === 'replay' ? s.rp : null,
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
  if (s.phase === 'replay') v.show = showScore(ev, s.sc[pid] || 0);
  if (s.phase === 'result') { const me = s.res.find(x => x.pid === pid); Object.assign(v, { place: me.place, medal: me.medal, got: me.got, show: me.show, of2: s.players.length }); }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'event') return { wait: true, calm: true, now: 'Get ready. Watch the TV.' };
  if (v.phase === 'play') return PH.sim?.done ? { wait: true, now: 'Done! The replay is next, on the TV.' } : { now: EV[v.ev].phone };
  if (v.phase === 'replay') return { wait: true, calm: true, now: 'Watch the replay on the TV.' };
  return null;
}

// ---------- the TV ----------
// While people play, the TV shows only who has finished (Tom, 20 Dec: eyes on your phone, no scores until the replay).
// Then everyone's attempt is replayed together on one canvas from the phones' traces, sped up, and the podium follows.
const LIVE = { s: null };
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), last: 0, t0: 0, key: '' };
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopFloor();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2>${medalTable(v)}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  const head = `<div class="mdhead"><p class="cat">Event ${Math.min(v.r, v.of)} of ${v.of}${v.final ? ' · double points' : ''}</p><h2 class="mdname">${v.icon} ${esc(v.name)}</h2></div>`;
  let body = '';
  if (v.phase === 'event') body = `<p class="mdhow">${esc(v.how)}</p><div class="mdready">Get ready on your phones…</div>`;
  else if (v.phase === 'play') body = `<div class="mdplay"><div class="mdeyes">📱 Eyes on your phone!</div><div class="mdlive">${v.floor.map(f => `<div class="mdcard ${f.fin ? 'fin' : ''}"><i class="sfmini" data-face="${esc(f.name)}"></i><b>${esc(f.name)}</b><span>${f.fin ? '✓ Done' : 'Playing…'}</span></div>`).join('')}</div><p class="mdnext">📺 Everyone's replay on the TV after</p></div>`;
  else if (v.phase === 'replay') body = `<div class="mdfloor" id="mdfloor"></div>`;
  else body = podium(v);
  el.innerHTML = `<div class="stage mdstage ${v.fresh ? 'enter' : ''}"><div class="panel mdpanel" data-md="${v.phase}.${v.r}">${head}${body}<div class="mdfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  if (v.phase === 'replay') startFloor(el.querySelector('#mdfloor'), v); else stopFloor();
}
export function keepTV(v, el) {
  if (v.fresh || v.phase !== 'replay') return false;
  if (!el.querySelector(`.mdpanel[data-md="replay.${v.r}"]`) || !E.cv?.isConnected) return false;
  return true;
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
  const key = v.r + '.' + v.ev + '.' + v.seed;
  if (E.key !== key) { E.key = key; E.A.clear(); E.t0 = performance.now() + TIMES.lead; }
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
// A player's whole athlete (Blender body, their character as the head); just the head while the pictures load.
function body(x, a, pose, X, ground, size, rot = 0) {
  const r = athlete(x, pose, X, ground, size, a.color, a.face);
  if (r) return r;
  const s = size * 0.45; face(x, a, X, ground - size + s / 2, s, rot); return [X, ground - size + s / 2, s];
}
// Long jump on the TV: the run-up squeezed into the left half, the pit stretched over the right, so landings read.
const jx = (m, w) => (m <= BOARD ? w * 0.03 + (m / BOARD) * w * 0.5 : w * 0.53 + ((m - BOARD) / 10) * w * 0.44);
const HX = (m, w) => w * 0.04 + (m / 100) * w * 0.9;
const lanes = (n, h) => { const top = h * 0.34, bot = h * 0.9; return { top, bot, lane: (bot - top) / Math.max(n, 4) }; };
// Everything that doesn't move, drawn once per event, size and room: art, stands, lines, the hurdles in every lane.
function background(v, w, h) {
  const ev = v.ev, n = v.floor.length, key = ev + w + 'x' + h + 'n' + n + (art('stadium') ? 'a' : '') + (art('court') ? 'c' : '') + (art('pub') ? 'p' : '') + (art('board') ? 'b' : '') + (art('aquatic') ? 'q' : '') + (art('ice') ? 'i' : '') + (art('snow') ? 's' : '');
  if (E.bgKey === key) return E.bg;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const sky = (im, fy, gy = h * 0.6) => { if (im === art('stadium') && im) stadiumAt(x, w, h, gy); else if (im) { x.fillStyle = '#0b1430'; x.fillRect(0, 0, w, h); const H = Math.max((w * im.height) / im.width, gy / 0.62), W = (H * im.width) / im.height; if (fy === 'pub') cover(x, im, w, h); else { x.drawImage(im, (w - W) / 2, gy - H * 0.62, W, H); dim(x, w, gy); } } else { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1638'); g.addColorStop(1, '#2a4a80'); x.fillStyle = g; x.fillRect(0, 0, w, h); crowd(x, 0, h * 0.12, w, h * 0.22, 6); } };
  if (ev === 'hoops') {
    const im = art('court'); sky(im, 0, h * 0.6);
    { const f = x.createLinearGradient(0, h * 0.6, 0, h); f.addColorStop(0, '#c98244'); f.addColorStop(1, '#e09b55'); x.fillStyle = f; x.fillRect(0, h * 0.6, w, h * 0.4); x.fillStyle = '#b7733566'; for (let i = 0; i < 16; i++) x.fillRect((i * w) / 16, h * 0.6, 2, h * 0.4); x.strokeStyle = '#ffffffaa'; x.lineWidth = 5; x.beginPath(); x.ellipse(w / 2, h * 0.6, w * 0.22, h * 0.12, 0, 0, Math.PI); x.stroke(); }
    backboard(x, w / 2, h * 0.27, h * 1.15, h, 1.05);
  }
  if (ev === 'darts') { const im = art('pub'); sky(im, 'pub'); if (!im) { x.fillStyle = '#0b1a3399'; x.fillRect(0, 0, w, h); } target(x, w / 2, h * 0.42, h * 0.34); }
  if (ev === 'stack') { sky(art('stadium'), 0, h * 0.75); x.fillStyle = '#3a4560'; x.fillRect(0, h * 0.965, w, h * 0.035); }
  if (ev === 'jump') { sky(art('stadium'), 0, h * 0.72); const gy = h * 0.72, X = m => jx(m, w); x.fillStyle = '#2f9e55'; x.fillRect(0, gy, w, h - gy); x.fillStyle = '#c4572f'; x.fillRect(0, gy, X(BOARD), h * 0.1); x.fillStyle = '#f0d08a'; x.fillRect(X(BOARD + 1), gy, X(40) - X(BOARD + 1), h * 0.1); x.fillStyle = '#fff'; x.fillRect(X(BOARD) - 4, gy, 8, h * 0.1); x.font = `800 ${Math.round(h * 0.035)}px system-ui`; x.textAlign = 'center'; x.fillStyle = '#ffffffcc'; for (let k = 4; k <= 9; k++) x.fillText(k + (k === 9 ? ' m' : ''), X(BOARD + k), gy + h * 0.16); }
  if (ev === 'hurdles') {
    const X = m => HX(m, w), { top, bot, lane } = lanes(n, h); sky(art('stadium'), 0, top);
    x.fillStyle = '#b84a2c'; x.fillRect(0, top, w, bot - top); x.fillStyle = '#2f9e55'; x.fillRect(0, bot, w, h - bot);
    x.strokeStyle = '#ffffff88'; x.lineWidth = 2; for (let k = 0; k <= Math.max(n, 4); k++) { x.beginPath(); x.moveTo(0, top + k * lane); x.lineTo(w, top + k * lane); x.stroke(); }
    x.fillStyle = '#fff'; for (let i = 0; i < 24; i++) if (i % 2) x.fillRect(X(100) - 4, top + ((bot - top) * i) / 24, 8, (bot - top) / 24);
    x.font = `900 ${Math.round(h * 0.04)}px system-ui`; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#10142a'; x.fillStyle = '#fff'; x.strokeText('FINISH', X(100), top - h * 0.02); x.fillText('FINISH', X(100), top - h * 0.02);
    const k = Math.min(1, (lane / 40) * 0.9);
    HURDLES.forEach(m => { for (let j = 0; j < Math.max(n, 4); j++) hurdle(x, X(m), top + (j + 1) * lane - 3, lane * 0.5, false, k); });
  }
  if (ev === 'kick') { pitch(x, w, h, h * 0.62); goal(x, w / 2, h * 0.62, h * 1.0, h * 0.42); }
  if (ev === 'javelin') { sky(art('stadium'), 0, h * 0.7); const gy = h * 0.7, X = m => JX(m, w); x.fillStyle = '#2f9e55'; x.fillRect(0, gy, w, h - gy); x.fillStyle = '#c4572f'; x.fillRect(0, gy, X(15), h * 0.07); x.fillStyle = '#fff'; x.fillRect(X(15) - 3, gy, 6, h * 0.09); x.font = `800 ${Math.round(h * 0.035)}px system-ui`; x.textAlign = 'center'; for (let m = 20; m <= 90; m += 10) { x.fillStyle = '#ffffff55'; x.fillRect(X(15 + m) - 1, gy, 2, h * 0.3); x.fillStyle = '#ffffffcc'; if (m % 20 === 0 || m === 90) x.fillText(m + ' m', X(15 + m), gy + h * 0.12); } }
  if (ev === 'dive') { pool(x, w, h, h * 0.86); if (art('aquatic')) dim(x, w, h * 0.86); const { sx } = cols(n, w); for (let i = 0; i < n; i++) { const X = w / 2 + (i - (n - 1) / 2) * sx; x.fillStyle = '#8a93a8'; x.fillRect(X - sx * 0.3, h * 0.22, sx * 0.6, 6); x.fillStyle = '#d8dde866'; x.fillRect(X - sx * 0.36, h * 0.22, 5, h * 0.64); } }
  if (ev === 'curl') { iceSheet(x, w, h); }
  if (ev === 'ski') { x.fillStyle = '#eef4fb'; x.fillRect(0, 0, w, h); if (art('snow')) cover(x, art('snow'), w, h); else { x.fillStyle = '#d4e2f1'; for (let k = 0; k < 40; k++) x.fillRect(SX(k * 8, w), 0, 2, h); } gates(v.seed).forEach(([gy, gx], i) => { x.save(); x.translate(SX(gy, w), SY(gx, h)); x.rotate(-Math.PI / 2); flagPair(x, 0, 0, 0.32 * h * 0.42, i % 2 ? '#e8443a' : '#2f8cff', Math.max(1, h / 220)); x.restore(); }); x.fillStyle = '#10142a'; x.fillRect(SX(SKI_LEN, w) - 3, 0, 6, h); }
  if (ev === 'lift') { sky(art('stadium'), 0, h * 0.8); x.fillStyle = '#5a3a22'; x.fillRect(0, h * 0.8, w, h * 0.2); }
  E.bg = c; E.bgKey = key; return c;
}
// Javelin on the TV: the run-up squeezed to the left, the field over the rest. Ski: the course runs left to right.
const JX = (m, w) => (m <= 15 ? w * 0.03 + (m / 15) * w * 0.13 : w * 0.16 + ((m - 15) / 85) * w * 0.8);
const SX = (y, w) => w * 0.05 + (y / SKI_LEN) * w * 0.88, SY = (x, h) => h * 0.55 + x * h * 0.42;
// Hurdles: where a runner was at tt seconds, from the positions their phone logged, on a smooth curve (no corners
// where the speed changes), never past the line before their finishing time.
function hpos(d, tt) {
  if (d.f && tt * 1000 >= d.f) return 100;
  const xs = Array.isArray(d.xs) ? d.xs : [0], st = (d.xi || 5) / 10, k = Math.max(0, tt) / st, j = Math.floor(k), u = k - j;
  if (j >= xs.length - 1) return Math.min(xs[xs.length - 1] || 0, 99.5);
  const p0 = xs[Math.max(0, j - 1)], p1 = xs[j], p2 = xs[j + 1], p3 = xs[Math.min(xs.length - 1, j + 2)];
  const c = p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0)));
  return Math.min(99.5, Math.max(p1, Math.min(p2, c)));
}
const cols = (n, w) => { const sx = w / Math.max(n, 4); return { sx }; };

function frame(t) {
  E.raf = 0;
  if (!E.cv?.isConnected || !E.v || E.v.phase !== 'replay') return;
  E.raf = requestAnimationFrame(frame);
  E.last = t;
  const cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, 960 / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  const v = E.v, x = E.ctx, rp = v.rp || { k: 2, ms: 10000 }, real = (t - E.t0) / 1000, tt = Math.max(0, Math.min(real, rp.ms / 1000)) * rp.k;
  const P = v.floor.map(f => { let a = E.A.get(f.pid); if (!a) { a = { pid: f.pid }; E.A.set(f.pid, a); } faceFor(a); return { f, a, d: f.d || {} }; });
  x.drawImage(background(v, w, h), 0, 0);
  DRAW[v.ev]?.(x, w, h, P, tt, t / 1000);
  // The replay chip and how far through it is.
  const q = Math.max(0, Math.min(1, real / (rp.ms / 1000)));
  put(x, tag(real < 0 ? '▶ REPLAY' : `▶ REPLAY ×${rp.k % 1 ? rp.k.toFixed(1) : rp.k}`, Math.round(h * 0.04), '#ff6b9a'), w * 0.1, h * 0.05);
  x.fillStyle = '#0007'; x.fillRect(0, h - 8, w, 8); x.fillStyle = '#ff6b9a'; x.fillRect(0, h - 8, w * q, 8);
}
// Characters along the bottom (hoops, darts): where each stands.
const row = (n, w, h) => { const sx = w / Math.max(n, 4), s = Math.min(sx * 0.55, h * 0.16), g = h * 0.985; return i => ({ x: w / 2 + (i - (n - 1) / 2) * sx, y: g - s * 1.6, g, s }); };
const t10 = tt => Math.floor(tt * 10 + 1e-6);
const arr3 = p => (Array.isArray(p) ? [+p[0] || 0, +p[1] || 0, +p[2] || 0] : [0, 0, 0]);
const DRAW = {
  // Every shot flies at the one hoop: in is in, short clanks off the front, long off the board, wide off the side.
  hoops(x, w, h, P, tt, t) {
    const hx = w / 2, hy = h * 0.27, R = h * 0.12, at = row(P.length, w, h);
    rimBack(x, hx, hy, R);
    const fly = [];
    let swish = false;
    P.forEach(({ f, a, d }, i) => {
      const p = at(i), hs = String(d.h || ''), n = Math.min(hs.length, count(d.ht, t10(tt)));
      a.balls = a.balls || []; a.seen = a.seen || 0;
      for (; a.seen < n; a.seen++) { const c = hs[a.seen]; a.balls.push({ t0: t, c: c === 'x' ? (Math.random() < 0.5 ? 'L' : 'R') : c }); }
      a.balls = a.balls.filter(b => t - b.t0 < 1.5);
      a.made = [...hs.slice(0, n)].filter(c => c === 'o').length;
      a.balls.forEach(b => {
        const q = Math.min(1, (t - b.t0) / 0.7), k = Math.max(0, t - b.t0 - 0.7), c = b.c;
        const ex = c === 'o' ? hx : c === 'L' ? hx - R * 1.05 : c === 'R' ? hx + R * 1.05 : hx, ey = c === 's' ? hy + h * 0.02 : c === 'l' ? hy - h * 0.14 : hy - h * 0.02;
        let bx = p.x + (ex - p.x) * q, by = p.y - p.s * 0.4 + (ey - (p.y - p.s * 0.4)) * q - Math.sin(q * Math.PI) * h * 0.3, behind = false;
        if (k > 0) {
          if (c === 'o') { by = ey + k * h * 0.5 + k * k * h; behind = k < 0.3; if (k < 0.3) swish = true; }
          else if (c === 's') { by = ey + k * k * h * 1.6 - k * h * 0.35; bx += (p.x - hx) * k * 0.4; }
          else if (c === 'l') { by = ey + k * k * h * 1.6 - k * h * 0.1; bx += (p.x - hx) * k * 0.3; }
          else { const sd = c === 'L' ? -1 : 1; bx += sd * k * w * 0.22; by += k * k * h * 1.6 - k * h * 0.35; }
        }
        fly.push({ bx, by, r: h * 0.032 * (1 - q * 0.25), behind, plus: c === 'o' && k > 0 && k < 0.6 ? k : -1 });
      });
    });
    fly.filter(b => b.behind).forEach(b => ball(x, b.bx, b.by, b.r));
    rimFront(x, hx, hy, R, swish);
    fly.filter(b => !b.behind).forEach(b => ball(x, b.bx, b.by, b.r));
    fly.forEach(b => { if (b.plus >= 0) put(x, tag('+1', Math.round(h * 0.05), '#5be37d'), hx + R * 1.6, hy - b.plus * h * 0.2); });
    P.forEach(({ f, a }, i) => {
      const p = at(i), cheer = a.balls.some(b => b.c === 'o' && t - b.t0 > 0.7 && t - b.t0 < 1.3), shoot = a.balls.some(b => t - b.t0 < 0.3);
      const hd = body(x, a, shoot ? 'shoot' : cheer ? 'cheer' : 'idle', p.x, p.g - (cheer ? Math.abs(Math.sin(t * 12)) * p.s * 0.1 : 0), p.s * 2.2);
      put(x, tag(short(f.name), Math.round(p.s * 0.2)), p.x, p.g - p.s * 0.08);
      put(x, tag(String(a.made), Math.round(p.s * 0.32), '#ffd84a'), hd[0], hd[1] - hd[2] * 0.62);
    });
  },
  darts(x, w, h, P, tt, t) {
    const cx = w / 2, cy = h * 0.42, R = h * 0.34, at = row(P.length, w, h);
    P.forEach(({ f, a, d }, i) => {
      const p = at(i), ds = Array.isArray(d.p) ? d.p.slice(0, 6) : [], n = Math.min(ds.length, count(d.pt, t10(tt)));
      a.darts = a.darts || [];
      while (a.darts.length < n) a.darts.push({ t0: t, p: ds[a.darts.length] });
      a.pts = a.darts.reduce((s2, dt) => s2 + (t - dt.t0 > 0.35 ? ring(+dt.p[0] || 0, +dt.p[1] || 0) : 0), 0);
      a.darts.forEach(dt => {
        const q = Math.min(1, (t - dt.t0) / 0.35), tx = cx + dt.p[0] * R, ty = cy + dt.p[1] * R, X = p.x + (tx - p.x) * q, Y = p.y + (ty - p.y) * q - Math.sin(q * Math.PI) * h * 0.1;
        dart(x, X, Y, h * 0.022, q < 1 ? 1.5 : 1, a.color || '#ffd84a');
      });
    });
    P.forEach(({ f, a }, i) => { const p = at(i), thrown = (a.darts || []).some(dt => t - dt.t0 < 0.3), hd = body(x, a, thrown ? 'shoot' : 'idle', p.x, p.g, p.s * 2.2); put(x, tag(short(f.name), Math.round(p.s * 0.2)), p.x, p.g - p.s * 0.08); put(x, tag(String(a.pts || 0), Math.round(p.s * 0.32), '#ffd84a'), hd[0], hd[1] - hd[2] * 0.62); });
  },
  jump(x, w, h, P, tt, t) {
    const gy = h * 0.72, X = m => jx(m, w), s = Math.min(h * 0.16, (w / Math.max(P.length, 4)) * 0.55), T = tt * 10;
    [...P].reverse().forEach(({ f, a, d }, ri) => {
      const i = P.length - 1 - ri;
      const ja = Array.isArray(d.ja) ? d.ja : [];
      // Landing marks stay: each try, in the jumper's colour.
      ja.forEach(j => { if (j[3] > 0 && T >= j[1] + 9) { x.fillStyle = a.color || '#fff'; x.fillRect(X(BOARD + j[3]) - 3, gy + 2 + i * 3, 6, h * 0.04); } });
      let px = 0, py = gy - s * 0.42 + h * 0.08 - i * Math.min(h * 0.03, (h * 0.09) / Math.max(1, P.length - 1)), rot = 0, label = null, pose = 'stand';
      const cur = ja.find(j => T < j[1] + 25) || null, prev = [...ja].reverse().find(j => T >= j[1] + 9);
      if (cur && T >= cur[0] && T < cur[1]) { const q = (T - cur[0]) / Math.max(1, cur[1] - cur[0]); px = cur[2] * q * q; pose = runPose(t * 14 + i); }
      else if (cur && T >= cur[1] && T < cur[1] + 9 && cur[3] >= 0) { const q = (T - cur[1]) / 9; px = cur[2] + (BOARD + cur[3] - cur[2]) * q; py -= Math.sin(q * Math.PI) * h * 0.25; rot = q * 0.6; pose = 'air'; }
      else if (cur && T >= cur[1]) { px = cur[3] >= 0 ? BOARD + cur[3] : BOARD; label = cur[3] >= 0 ? [cur[3].toFixed(2) + ' m', '#ffd84a'] : ['FOUL', '#ff6b6b']; }
      else if (!cur && prev) { px = prev[3] >= 0 ? BOARD + prev[3] : BOARD; }
      else if (!ja.length || (cur && T < cur[0])) px = (cur && cur !== ja[0]) ? 0 : i * 1.6;   // waiting their turn: lined up at the start
      const hd = body(x, a, label && label[1] === '#ff6b6b' ? 'stumble' : pose, X(px), py + s * 0.42, s * 1.9, rot);
      put(x, tag(short(f.name), Math.round(s * 0.2)), X(px), py + s * 0.6);
      if (label) put(x, tag(label[0], Math.round(h * 0.045), label[1]), hd[0], hd[1] - hd[2] * 0.75);
      a.best = ja.filter(j => T >= j[1] + 9 && j[3] > 0).reduce((m, j) => Math.max(m, j[3]), 0);
    });
    const best = P.filter(p => p.a.best > 0).sort((p, q) => q.a.best - p.a.best).slice(0, 5);
    best.forEach((p, k) => put(x, tag(`${k + 1}. ${short(p.f.name)} ${p.a.best.toFixed(2)} m`, Math.round(h * 0.04), k ? '#fff' : '#ffd84a'), w * 0.22, h * 0.14 + k * h * 0.065));
  },
  stack(x, w, h, P, tt, t) {
    const n = P.length, sx = w / Math.max(n, 4), U = sx * 0.85, base = h * 0.965, T = t10(tt);
    const most = Math.max(8, ...P.map(p => 1 + (Array.isArray(p.d.bt) ? p.d.bt.length : 0))), bh = Math.min(h * 0.07, (h * 0.66) / most);
    P.forEach(({ f, a, d }, i) => {
      const cx = w / 2 + (i - (n - 1) / 2) * sx, all = Array.isArray(d.b) && d.b.length ? d.b : [[0, 0.6]], bs = all.slice(0, 1 + count(d.bt, T));
      if ((a.n || 0) < bs.length) { if (a.n) { const prev = bs[a.n - 1], cur = bs[a.n]; if (prev && cur && prev[1] - cur[1] > 0.005) a.chop = { t0: t, off: cur[0] > prev[0] ? cur[0] + cur[1] / 2 + (prev[1] - cur[1]) / 2 : cur[0] - cur[1] / 2 - (prev[1] - cur[1]) / 2, w: prev[1] - cur[1], y: a.n }; } a.n = bs.length; a.drop = t; }
      bs.forEach(([o, bw], k) => { let y = base - (k + 1) * bh; if (k === bs.length - 1 && t - (a.drop || 0) < 0.18) y -= (1 - (t - a.drop) / 0.18) * bh * 2; block(x, cx + (o - bw / 2) * U, y, bw * U, bh - 1, blockColor(k)); });
      if (a.chop && t - a.chop.t0 < 0.9) { const q = t - a.chop.t0; x.globalAlpha = 1 - q; x.fillStyle = '#fff'; x.fillRect(cx + (a.chop.off - a.chop.w / 2) * U + Math.sign(a.chop.off) * q * 40, base - (a.chop.y + 1) * bh + q * q * h, a.chop.w * U, bh - 1); x.globalAlpha = 1; }
      const top = bs[bs.length - 1], s = Math.min(sx * 0.55, h * 0.14), ty = base - bs.length * bh - s * 0.45;
      face(x, a, cx + top[0] * U, ty, s);
      put(x, tag(String(bs.length - 1), Math.round(s * 0.34), '#ffd84a'), cx + top[0] * U, ty - s * 0.72);
      put(x, tag(short(f.name), Math.round(Math.min(sx * 0.12, h * 0.03))), cx, h * 0.1 + (i % 2) * h * 0.035);
    });
  },
  // A real race: everyone's run at the same moment on one track, from the positions their phones logged.
  hurdles(x, w, h, P, tt, t) {
    const X = m => HX(m, w), { top, lane } = lanes(P.length, h), s = Math.min(lane * 1.5, h * 0.12), T = tt * 10;
    P.forEach(({ f, a, d }, i) => {
      const m = hpos(d, tt), y = top + (i + 0.5) * lane, v = (hpos(d, tt + 0.1) - hpos(d, tt - 0.1)) * 5;
      // Strides from the distance covered, so nobody runs on the spot or skates; a hop is a real arc over 0.5 s.
      a.st = (a.st || 0) + Math.max(0, m - (a.m ?? m)) * 1.6; a.m = m;
      const jt = Array.isArray(d.jt) ? d.jt : null;
      let air = -1;
      if (jt) { const j = jt.findLast?.(j => T >= j && T < j + 5) ?? [...jt].reverse().find(j => T >= j && T < j + 5); if (j !== undefined) air = (T - j) / 5; }
      else { const hh = HURDLES.find(hh => m > hh - 2.2 && m < hh + 2.2); if (hh) air = (m - hh + 2.2) / 4.4; }   // bots don't log presses: hop each hurdle
      const lift = air >= 0 ? Math.sin(air * Math.PI) * lane * 0.55 : 0;
      const hit = Array.isArray(d.hit) ? d.hit.find(j => T >= j && T < j + 9) : undefined, clip = hit !== undefined;
      const tip = clip ? Math.sin(Math.min(1, (T - hit) / 9) * Math.PI) * 0.55 : 0;
      if (v > 9.5 && m < 100 && air < 0 && !clip) { x.strokeStyle = '#ffffff88'; x.lineWidth = 2; for (let k = 0; k < 3; k++) { const yy = y + lane * 0.1 - k * lane * 0.25, L = w * 0.03 * (1 + ((t * 6 + k * 0.4 + i * 0.3) % 1)); x.beginPath(); x.moveTo(X(m) - lane * 0.5, yy); x.lineTo(X(m) - lane * 0.5 - L, yy); x.stroke(); } }
      const pose = clip ? 'stumble' : air >= 0 ? 'air' : m <= 0 || m >= 100 ? 'stand' : runPose(a.st + i * 1.7);
      body(x, a, pose, X(m), y + lane * 0.42 - lift, Math.min(lane * 1.3, h * 0.2), clip ? tip : m > 0 && m < 100 && air < 0 ? Math.min(0.18, Math.max(0, (v - 8) * 0.05)) : 0);
      if (m >= 100) { const k = P.filter(q => q.d.f && tt * 1000 >= q.d.f).sort((p1, p2) => p1.d.f - p2.d.f).findIndex(q => q.f.pid === f.pid); put(x, tag(`${k + 1}. ${short(f.name)} ${(d.f / 1000).toFixed(2)} s`, Math.round(Math.min(lane * 0.6, h * 0.04)), k === 0 ? '#ffd84a' : '#fff'), X(100) - w * 0.14, y); }
      else put(x, tag(short(f.name), Math.round(Math.min(lane * 0.5, h * 0.03))), X(m) - s * 0.95, y);
    });
    put(x, tag(`${tt.toFixed(1)} s`, Math.round(h * 0.05), '#fff'), w * 0.9, h * 0.06);
  },
  // One goal, one keeper who dives for each kick as it comes; every player kicks from the bottom.
  kick(x, w, h, P, tt, t) {
    const gy = h * 0.62, gw = h * 1.0, gh = h * 0.42, GX = v => w / 2 + v * gw * 0.5, GY = v => gy - Math.min(1.25, v) * gh, at = row(P.length, w, h);
    let dive = null;
    P.forEach(({ a, d }) => { const g = String(d.g || ''), n = Math.min(g.length, count(d.gt, t10(tt))); a.k = a.k || []; while (a.k.length < n) { const i = a.k.length; a.k.push({ t0: t, c: g[i], p: arr3(d.gx?.[i]) }); } a.goals = a.k.filter(k => k.c === 'g' && t - k.t0 > 0.5).length; a.k.forEach(k => { if (t - k.t0 < 0.9 && (!dive || k.t0 > dive.t0)) dive = k; }); });
    const kq = dive ? Math.min(1, (t - dive.t0) / 0.45) : 0, kx = dive ? dive.p[2] * kq : 0;
    body(x, { color: '#ffd84a' }, dive ? 'shoot' : 'idle', GX(kx), gy + 2, gh * 0.85, kx * 0.9);
    P.forEach(({ a }, i) => { const p = at(i); a.k.forEach(k => { const q = Math.min(1, (t - k.t0) / 0.5), e = Math.max(0, t - k.t0 - 0.5); if (t - k.t0 > 1.6) return; let bx = p.x + (GX(k.p[0]) - p.x) * q, by = p.g - p.s * 0.3 + (GY(k.p[1]) - (p.g - p.s * 0.3)) * q - Math.sin(q * Math.PI) * h * 0.1; if (e && k.c === 's') { by += e * h * 0.5; bx += (bx - w / 2) * e * 0.8; } if (e && k.c === 'g') by = Math.min(gy - 4, by + e * h * 0.3); soccer(x, bx, by, h * 0.028 * (1 - q * 0.3)); if (e > 0 && e < 0.8) put(x, tag(k.c === 'g' ? 'GOAL!' : k.c === 's' ? 'SAVED' : 'WIDE', Math.round(h * 0.04), k.c === 'g' ? '#5be37d' : '#ff6b6b'), GX(k.p[0]), GY(k.p[1]) - h * 0.06 - e * h * 0.1); }); });
    P.forEach(({ f, a }, i) => { const p = at(i), kick = a.k.some(k => t - k.t0 < 0.3), cheer = a.k.some(k => k.c === 'g' && t - k.t0 > 0.5 && t - k.t0 < 1.2); const hd = body(x, a, kick ? runPose(2) : cheer ? 'cheer' : 'idle', p.x, p.g, p.s * 2.2); put(x, tag(short(f.name), Math.round(p.s * 0.2)), p.x, p.g - p.s * 0.08); put(x, tag(String(a.goals), Math.round(p.s * 0.32), '#ffd84a'), hd[0], hd[1] - hd[2] * 0.62); });
  },
  javelin(x, w, h, P, tt, t) {
    const gy = h * 0.7, X = m => JX(m, w), s = Math.min(h * 0.2, (w / Math.max(P.length, 4)) * 0.6), T = tt * 10;
    [...P].reverse().forEach(({ f, a, d }, ri) => {
      const i = P.length - 1 - ri, jv = Array.isArray(d.jv) ? d.jv : [], g = gy + h * 0.06 - i * Math.min(h * 0.025, (h * 0.07) / Math.max(1, P.length - 1));
      jv.forEach(j => { if (j[4] > 0 && T >= j[1] + 11) { spear(x, X(15 + j[4]), gy - 8, 0.7, h * 0.08); } });
      const cur = jv.find(j => T < j[1] + 26) || null;
      let px = i * 1.2, pose = 'stand';
      if (cur && T >= cur[0] && T < cur[1]) { const q = (T - cur[0]) / Math.max(1, cur[1] - cur[0]); px = 14 * q; pose = runPose(t * 13 + i); spear(x, X(px) + s * 0.1, g - s * 0.85, 0.3, h * 0.08); }
      else if (cur && T >= cur[1]) { px = 14; if (cur[4] > 0 && T < cur[1] + 11) { const q = (T - cur[1]) / 11, m = 15 + cur[4] * q, top = h * 0.5 * Math.sin((cur[3] * Math.PI) / 180) * (cur[4] / 90); spear(x, X(m), gy - 8 - Math.sin(q * Math.PI) * top, ((cur[3] * Math.PI) / 180) * (1 - 2 * q), h * 0.08); } else put(x, tag(cur[4] > 0 ? cur[4].toFixed(1) + ' m' : 'FOUL', Math.round(h * 0.04), cur[4] > 0 ? '#ffd84a' : '#ff6b6b'), cur[4] > 0 ? X(15 + cur[4]) : X(15), gy - h * 0.12); }
      body(x, a, pose, X(px), g, s * 1.9);
      a.best = jv.filter(j => T >= j[1] + 11 && j[4] > 0).reduce((m, j) => Math.max(m, j[4]), 0);
    });
    P.filter(p => p.a.best > 0).sort((p, q) => q.a.best - p.a.best).slice(0, 5).forEach((p, k) => put(x, tag(`${k + 1}. ${short(p.f.name)} ${p.a.best.toFixed(1)} m`, Math.round(h * 0.04), k ? '#fff' : '#ffd84a'), w * 0.25, h * 0.14 + k * h * 0.065));
  },
  // A row of boards; everyone's dives at once, spinning as much as they did, a splash as big as the mistake.
  dive(x, w, h, P, tt, t) {
    const { sx } = cols(P.length, w), top = h * 0.22, wy = h * 0.86, T = tt * 10, s = Math.min(sx * 0.9, h * 0.2);
    P.forEach(({ f, a, d }, i) => {
      const X = w / 2 + (i - (P.length - 1) / 2) * sx, dv = Array.isArray(d.dv) ? d.dv : [];
      const cur = dv.find(j => T < j[0] + 17 + 13) || null;
      a.pts = dv.filter(j => T >= j[0] + 17).reduce((m, j) => m + j[2], 0);
      if (cur && T >= cur[0] && T < cur[0] + 17) { const q = (T - cur[0]) / 17; body(x, a, q > 0.1 && q < 0.85 ? 'air' : 'stand', X, top + (wy - top) * q * q, s, ((cur[1] * q) * Math.PI) / 180); }
      else if (cur && T >= cur[0] + 17) { const q = (T - cur[0] - 17) / 13; splash(x, X, wy, sx * 0.08 + (10 - Math.min(10, cur[2])) * sx * 0.035, q); if (q < 0.8) put(x, tag(cur[2].toFixed(1), Math.round(h * 0.045), cur[2] >= 8 ? '#5be37d' : '#ffd84a'), X, wy - h * 0.14); }
      else if (cur || !dv.length) body(x, a, 'stand', X, top, s);
      put(x, tag(short(f.name), Math.round(Math.min(sx * 0.12, h * 0.03))), X, h * 0.95);
      put(x, tag(a.pts.toFixed(1), Math.round(Math.min(sx * 0.2, h * 0.05)), '#ffd84a'), X, h * 0.1);
    });
  },
  // Every stone on one target, sliding in at the moment it was thrown.
  curl(x, w, h, P, tt, t) {
    const X = v => w / 2 + v * w * 0.62, Y = v => h * 0.92 - ((v + 0.1) / 1.5) * h * 0.86, T = tt * 10, r = Math.min(w * 0.02, h * 0.035), at = row(P.length, w, h);
    P.forEach(({ a, d }) => {
      a.pts = 0;
      (Array.isArray(d.cs) ? d.cs : []).forEach(c => { if (T < c[0]) return; const q = Math.min(1, (T - c[0]) / Math.max(1, c[1] - c[0])), e = 1 - (1 - q) * (1 - q); stone(x, X(c[2] * e), Y(-0.1 + (c[3] + 0.1) * e), r, a.color || '#e8443a'); if (q >= 1) a.pts += curlPts(c[2], c[3]); });
    });
    P.forEach(({ f, a }, i) => { const p = at(i); face(x, a, p.x, p.g - p.s * 0.45, p.s * 0.8); put(x, tag(short(f.name), Math.round(p.s * 0.2)), p.x, p.g - p.s * 0.02); put(x, tag(String(a.pts), Math.round(p.s * 0.3), '#ffd84a'), p.x, p.g - p.s * 1.0); });
  },
  // The whole course left to right; everyone skis it at once from the positions their phones logged.
  ski(x, w, h, P, tt, t) {
    const done = P.filter(p => p.d.f && tt * 1000 >= p.d.f - (p.d.mg || 0) * 3000).sort((a, b) => a.d.f - b.d.f).map(p => p.f.pid), s = Math.min(h * 0.12, w * 0.05);
    P.forEach(({ f, a, d }, i) => {
      const sk = Array.isArray(d.sk) && d.sk.length ? d.sk : [[0, 0]], st = (d.xi || 5) / 10, k = tt / st, j = Math.floor(k);
      const A = sk[Math.min(j, sk.length - 1)], B = sk[Math.min(j + 1, sk.length - 1)], q = Math.min(1, k - j), y = A[0] + (B[0] - A[0]) * q, xx = A[1] + (B[1] - A[1]) * q;
      skier(x, SX(y, w), SY(xx, h) + (i - (P.length - 1) / 2) * 3, s, 0, a.face, a.color);
      if (done.includes(f.pid)) { const n = done.indexOf(f.pid); put(x, tag(`${n + 1}. ${short(f.name)} ${(d.f / 1000).toFixed(2)} s`, Math.round(h * 0.04), n ? '#fff' : '#ffd84a'), w * 0.82, h * 0.08 + n * h * 0.06); }
      else put(x, tag(short(f.name), Math.round(h * 0.028)), SX(y, w), SY(xx, h) + s * 0.55);
    });
    put(x, tag(`${tt.toFixed(1)} s`, Math.round(h * 0.05), '#fff'), w * 0.5, h * 0.06);
  },
  lift(x, w, h, P, tt, t) {
    const { sx } = cols(P.length, w), s = Math.min(sx * 1.1, h * 0.5), g = h * 0.82;
    P.forEach(({ f, a, d }, i) => {
      const X = w / 2 + (i - (P.length - 1) / 2) * sx, ms = Array.isArray(d.ms) ? d.ms : [0], st = (d.xi || 5) / 10, k = tt / st, j = Math.min(Math.floor(k), ms.length - 1), mk = (ms[j] || 0) + ((ms[Math.min(j + 1, ms.length - 1)] || 0) - (ms[j] || 0)) * Math.min(1, k - j);
      const dropped = d.dr && tt * 1000 >= d.dr, dq = dropped ? Math.min(1, (tt * 1000 - d.dr) / 500) : 0, held = dropped ? d.dr / 1000 : Math.min(tt, 20);
      const hd = body(x, a, dropped ? 'stumble' : 'shoot', X, g, s);
      barbell(x, X, hd[1] - hd[2] * 0.55 + dq * h * 0.3, sx * 0.85, mk * 0.6 + dq * 0.5, 1 + Math.floor(Math.min(19.9, held) / 5));
      put(x, tag(short(f.name), Math.round(Math.min(sx * 0.12, h * 0.03))), X, h * 0.93);
      put(x, tag(dropped ? `${held.toFixed(1)} s` : `${held.toFixed(1)} s`, Math.round(Math.min(sx * 0.18, h * 0.045)), dropped ? '#ff6b6b' : '#ffd84a'), X, h * 0.1);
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
const HINT = { hoops: '⬆️ Swipe up on the court to shoot', kick: '⬆️ Swipe up at the goal to shoot', ski: '👆 Slide your thumb left and right on the slope', lift: '👆 Slide your thumb against the wobble' };
const BTN = { hoops: '', kick: '', ski: '', lift: '', javelin: '<div class="mdtwo mdeven"><button class="kidbtn mdbtn mdrun" data-md="run">🏃 RUN</button><button class="kidbtn mdbtn mdjump" data-md="throw" data-hold="1">THROW</button></div>', dive: '<button class="kidbtn mdbtn" data-md="tuck" data-hold="1">🤸 Hold to TUCK</button>', curl: '<button class="kidbtn mdbtn" data-md="slide">🥌 SLIDE</button>', darts: '<button class="kidbtn mdbtn" data-md="throw">🎯 THROW</button>', stack: '<button class="kidbtn mdbtn" data-md="drop">🧱 DROP</button>', hurdles: '<div class="mdtwo mdeven"><button class="kidbtn mdbtn mdturbo" data-md="turbo" data-hold="1">⚡ TURBO</button><button class="kidbtn mdbtn mdjump" data-md="jump">⬆️ JUMP</button></div>', jump: '<div class="mdtwo"><button class="kidbtn mdbtn mdrun" data-md="run">🏃 RUN</button><button class="kidbtn mdbtn mdjump" data-md="jump">⬆️ JUMP</button></div>' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🏅 Watch the events</h2><p class="say">You are watching this game.</p>'; return; }
  const e = EV[v.ev], key = v.r + '.' + v.ev + '.' + v.seed;
  PH.send = send; myFace(v);
  let h = `<p class="kidscore mdphscore">⭐ ${v.score}<small>${e.icon} ${esc(e.name)}${v.final ? ' · double points' : ''}</small></p>`;
  if (v.phase === 'event') h += `<div class="huntbig ready">${e.icon}<b>${esc(e.name)}</b></div><p class="say center">${esc(e.how)}</p>`;
  else if (v.phase === 'play') h += `<div class="mdcv ev-${v.ev}" id="mdcv"><div class="mddone" id="mddone" ${PH.key === key && PH.fin ? '' : 'hidden'}><span>Done!</span><b>${PH.key === key && PH.sim ? esc(showScore(v.ev, scoreOf(v.ev, PH.sim.d))) : ''}</b></div></div>${HINT[v.ev] ? `<p class="say center mdswipe">${HINT[v.ev]}</p>` : ''}${BTN[v.ev]}`;
  else if (v.phase === 'replay') h += `<div class="huntbig">📺<b>Watch the replay</b></div><p class="say center">You: <b>${esc(v.show)}</b>. Medals right after.</p>`;
  else if (v.phase === 'result') h += `<div class="huntbig">${v.medal ? MEDAL[v.medal] : '🏅'}<b>${esc(v.show)}</b></div><p class="say center">${v.medal ? ['', 'Gold!', 'Silver!', 'Bronze!'][v.medal] : `Place ${v.place} of ${v.of2}.`} ${v.got ? '+' + v.got : ''}</p>`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Good games!'}</h2><p class="say center">${'🥇'.repeat(v.med?.[0] || 0)}${'🥈'.repeat(v.med?.[1] || 0)}${'🥉'.repeat(v.med?.[2] || 0)}</p>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}`;
  el.innerHTML = h;
  if (v.phase !== 'play') { if (PH.sim && !PH.fin && PH.key) { PH.fin = true; sendRep(true); } if (PH.raf) cancelAnimationFrame(PH.raf); PH.raf = 0; return; }
  if (PH.key !== key) { PH.key = key; PH.r = v.r; PH.ev = v.ev; PH.ms = e.ms; PH.sim = makeSim(v.ev, v.seed); PH.t0 = performance.now(); PH.fin = false; PH.sentJ = ''; PH.sentAt = 0; }
  PH.sim.face = PH.face; PH.sim.color = v._me?.[1] || null;
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'mdphcanvas'; bindCanvas(PH.cv); }
  el.querySelector('#mdcv').prepend(PH.cv);
  el.querySelectorAll('[data-md]').forEach(b => { b.disabled = PH.fin; b.addEventListener('pointerdown', ev => { ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch {} PH.sim?.press?.(b.dataset.md); }); if (b.dataset.hold) ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => b.addEventListener(k, () => PH.sim?.release?.(b.dataset.md))); });
  if (!PH.raf) { PH.last = performance.now(); PH.raf = requestAnimationFrame(loop); }
}
// The player's own character, drawn once into a small canvas, for the runner's head on the phone.
function myFace(v) {
  const f = v._me?.[0]; if (!f || PH.faceKey === f + (v._me[2] || '').length) return;
  PH.faceKey = f + (v._me[2] || '').length;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const src = f[0] === '~' ? avatarUrl(+f.slice(1)) : v._me[2] && /^data:image|^https?:/.test(v._me[2]) ? v._me[2] : '';
  if (src) { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 128, 128); PH.face = c; if (PH.sim) PH.sim.face = c; }; im.src = src; }
  else { x.font = '100px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(f, 64, 70); PH.face = c; if (PH.sim) PH.sim.face = c; }
}
function bindCanvas(cv) {
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  let held = false;
  cv.addEventListener('pointerdown', e => { e.preventDefault(); held = true; try { cv.setPointerCapture(e.pointerId); } catch {} const S = PH.sim; if (!S) return; if (S.onDown) S.onDown(...at(e)); });
  cv.addEventListener('pointermove', e => { const S = PH.sim; if (S?.onMove && held) S.onMove(...at(e)); });
  ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { held = false; }));
  cv.addEventListener('pointerup', e => { const S = PH.sim; if (S?.onUp) S.onUp(...at(e)); });
  cv.addEventListener('pointercancel', () => { if (PH.sim) PH.sim.down = null; });
}

export function addPlayer(s, p) { if (s.players.some(x => x.pid === p.pid)) return; s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.med[p.pid] = [0, 0, 0]; }
