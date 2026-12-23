// Lob Squad (21 Dec; admin-linked TVs only): a snowball fight across a hillside. Everyone has a snow fort. On your phone
// you drag to aim, pick one of three snowballs and lock it in; then everybody throws at once and the TV shows every
// ball in the air together. Eight throws on two hillsides. The last throw counts double. Nobody is ever out.
//   Big Splat: wide, 50 a hit. Bouncer: skips once, so it can hit twice, 50 a hit. Ice Ball: small, 150, and it freezes.
//   Far targets pay more (+50, +100). Your own ball can hit your own fort; that pays nothing.
//   Your aim carries over from throw to throw, and if you don't press Throw it goes by itself when the time is up, so
//   nobody ever loses a turn. (Tom, 22 Dec: a leftover arrow looked ready to go and nothing was thrown.) The wind turns
//   or changes a lot every throw, so the same aim again seldom works twice.
//   Frozen: you still throw next time, but without the dotted line that shows the first half of the shot. (The first
//   idea was a missed turn. Nobody should sit and watch: DESIGN.md rule 22.)
// The TV works every throw out in one go (lob-sim.js) and then plays it, so phone delay never matters.
// Art: Blender stills from tools/clips/snow.py, drawn on one <canvas> that is kept across redraws.
import { esc, payCard, nameList } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames, nth } from './say.js';
import { avatarUrl } from '../avatars.js';
import { W, THROWS, KINDS, FAR, farBonus, fortR, hill, ground, handAt, heartAt, preview, fly, rng } from './lob-sim.js';
export const REV = '2026-12-22-lob2';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=lob]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/lob.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'lob'; document.head.append(l); }

export const meta = {
  id: 'lob',
  name: 'Lob Squad',
  min: 3,
  max: 12,
  kids: true,
  blurb: 'A snowball fight across a hillside. Aim in secret, then everyone throws at once.',
};
export const CAST = true;   // phones get everyone's character and colour, for the little hillside they aim on

export const TURNS = 4;     // throws on each hillside
export const HILLS = {
  day: { name: 'Sunny Side', icon: '⛄', how: 'Drag on your phone to aim, pick a snowball, and press Throw. Watch the wind: it changes every time!', wind: 2 },
  dusk: { name: 'After Dark', icon: '🌙', how: 'New hill, new spots, and the wind has picked up.', wind: 3 },
};
export const PLAN = ['day', 'dusk'], SHORT_PLAN = ['day'];
export const TIMES = { firstIntro: 8000, intro: 5500, firstAim: 30000, aim: 18000, allIn: 700, lead: 2300, after: 1100, result: 4800 };
export const MIN_POWER = 0.12;
// Where the aim starts until a player has aimed on this hill: up and in, landing in the open snow. It throws a real
// snowball, so nobody is left out, but it should never pay somebody for not aiming.
export function startAim(s, pid) {
  const H = hillOf(s), F = forts(s), R = fortR(s.n0), dir = s.at[pid] < W / 2 ? 1 : -1; let best = null, low = Infinity;
  for (const k of ['splat', 'bounce']) for (let i = 0; i < 48; i++) {
    const p = 0.6 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.012, a = 0.85, q = fly(H, F, R, { from: pid, k, dx: Math.cos(a) * p * dir, dy: Math.sin(a) * p }, s.wind), n = new Set(q.bangs.flatMap(b => b.hit)).size;
    if (n < low) { low = n; best = { k, dx: +(Math.cos(a) * p * dir).toFixed(3), dy: +(Math.sin(a) * p).toFixed(3) }; } if (!n) return best;
  }
  return best;
}
export const TIMESUP_CLIP = [];       // no Time's up clip: the throws start right then

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const kindOf = s => s.plan[Math.min(s.rd, s.rounds - 1)];
const turnNo = s => s.rd * TURNS + s.turn;
const isFinal = s => s.rd === s.rounds - 1 && s.turn >= TURNS - 1;
const hillOf = s => hill(s.hs, s.n0);
const forts = s => s.players.map(p => ({ pid: p.pid, x: s.at[p.pid] }));

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'lob', players: players.map(p => ({ pid: p.pid, name: p.name })), rd: 0, turn: 0, round: 0, scores: {}, stat: {}, seed: Math.floor(rnd() * 100000) };
  s.plan = opts.short ? [...SHORT_PLAN] : [...PLAN]; s.rounds = s.plan.length;
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); });
  s.mv = {}; s.own = {}; s.lock = {}; s.cold = {}; s.last = {}; s.go = null; s.res = null;
  intro(s, Date.now());
  return s;
}
const stat0 = () => ({ hits: 0, far: 0, got: 0, own: 0, froze: 0, best: 0 });
function intro(s, now) {
  s.phase = 'site'; s.round++;   // never 'intro': the shell's Ready screen has that name, and phones would show Start again
  s.turn = 0; s.deadline = now + (s.rd ? TIMES.intro : TIMES.firstIntro);
  s.hs = s.seed + s.rd * 7; s.n0 = s.players.length; s.chip = {}; s.last = {}; s.mv = {}; s.own = {}; s.lock = {}; s.go = null; s.res = null;
  // Who stands where: shuffled, and on the second hill whoever was at an end is put toward the middle (and back).
  const r = rng(s.hs + 5), H = hillOf(s), n = s.n0, mid = i => Math.abs(i - (n - 1) / 2), was = s.slot || {};
  const who = s.players.map(p => ({ pid: p.pid, k: (was[p.pid] === undefined ? 0 : mid(was[p.pid])) + r() * 0.9 })).sort((a, b) => b.k - a.k), spots = H.x.map((_, i) => ({ i, k: mid(i) + r() * 0.1 })).sort((a, b) => a.k - b.k);
  s.at = {}; s.slot = {}; who.forEach((p, j) => { s.slot[p.pid] = spots[j].i; s.at[p.pid] = H.x[spots[j].i]; });
}
function aim(s, now) {
  s.phase = 'aim'; s.round++; s.lock = {};
  // Never calm, and never close to the last one: at least two steps away, so it nearly always turns round.
  const top = HILLS[kindOf(s)].wind, can = [-3, -2, -1, 1, 2, 3].filter(w => Math.abs(w) <= top && Math.abs(w - (s.wind || 0)) >= (s.wind ? 2 : 1));
  s.wind = can[Math.floor(rng(s.hs * 13 + s.turn)() * can.length)];
  s.mv = Object.fromEntries(s.players.map(p => [p.pid, s.own[p.pid] ? s.mv[p.pid] : startAim(s, p.pid)])); s.start = { ...s.mv };   // last throw's aim, ready to go again
  s.deadline = now + (turnNo(s) === 0 ? TIMES.firstAim : TIMES.aim);
}
// Every throw at once, each worked out whole; the TV then plays them (lead: 3, 2, 1).
function go(s, now) {
  const H = hillOf(s), F = forts(s), R = fortR(s.n0), shots = [];
  s.players.forEach(p => { const m = s.mv[p.pid]; if (m) shots.push({ pid: p.pid, dx: +m.dx.toFixed(3), ...fly(H, F, R, { from: p.pid, k: m.k, dx: m.dx, dy: m.dy }, s.wind) }); });
  s.go = { shots, ms: Math.max(400, ...shots.map(q => q.ms)) };
  s.phase = 'go'; s.round++; s.deadline = now + TIMES.lead + s.go.ms + TIMES.after;
}
function score(s, now) {
  const x = isFinal(s) ? 2 : 1, rows = {}; s.cold = {};
  s.players.forEach(p => { rows[p.pid] = { pid: p.pid, k: s.mv[p.pid]?.k || '', hits: [], by: [], ice: [], own: false, far: 0, near: '', got: 0 }; });
  for (const q of s.go.shots) {
    const me = rows[q.pid], all = [...new Set(q.bangs.flatMap(b => b.hit))]; if (!me) continue;
    for (const v of all) {
      s.chip[v] = (s.chip[v] || 0) + 1;
      if (v === q.pid) { me.own = true; s.stat[v].own++; continue; }
      if (!rows[v]) continue;
      const far = farBonus(s.at[v] - s.at[q.pid]); me.hits.push(v); me.got += (THROWS[q.k].pts + far) * x; me.far = Math.max(me.far, far); rows[v].by.push(q.pid);
      const st = s.stat[q.pid]; st.hits++; s.stat[v].got++; if (far >= FAR[0][1]) st.far++;
      if (q.k === 'ice') { rows[v].ice.push(q.pid); s.cold[v] = 1; st.froze++; }
    }
    if (!me.hits.length) me.near = q.bangs.map(b => b.near).find(Boolean) || '';
    s.last[q.pid] = q.pts.slice(-2); s.scores[q.pid] += me.got; s.stat[q.pid].best = Math.max(s.stat[q.pid].best, me.got);
  }
  for (const r of Object.values(rows)) { if (r.hits.length) (s.reel ||= []).push({ kind: 'hit', pid: r.pid, who: r.hits, far: Math.round(Math.max(...r.hits.map(v => Math.abs(s.at[v] - s.at[r.pid])))), got: r.got }); if (r.own) (s.reel ||= []).push({ kind: 'own', pid: r.pid }); }   // for the highlight reel
  if (s.reel) { const best = (f, by) => s.reel.filter(f).sort(by)[0]; s.reel = [...new Set([best(x => x.kind === 'own'), best(x => x.kind === 'hit', (a, b) => b.far - a.far), best(x => x.kind === 'hit', (a, b) => b.who.length - a.who.length || b.got - a.got)])].filter(Boolean); }   // only the best of each is kept
  s.res = Object.values(rows); s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
function nextTurn(s, now) {
  s.turn++;
  if (s.turn < TURNS) return aim(s, now);
  s.rd++; if (s.rd >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  intro(s, now);
}

export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'site') aim(s, now);
  else if (s.phase === 'aim') go(s, now);
  else if (s.phase === 'go') score(s, now);
  else if (s.phase === 'result') nextTurn(s, now);
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

// A phone's throw: { type: 'move', n: the turn it is for, k: which snowball, x, y (y up; length 1 is full power), lock }.
// Whatever a player's aim is when the time runs out gets thrown, locked in or not.
function setMove(s, pid, a) {
  if (s.phase !== 'aim' || s.scores[pid] === undefined || s.lock[pid] || a.n !== turnNo(s) || !KINDS.includes(a.k)) return false;
  let x = Number(a.x), y = Number(a.y); if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const m = Math.hypot(x, y); if (m < MIN_POWER) return false; if (m > 1) { x /= m; y /= m; }
  s.mv[pid] = { k: a.k, dx: x, dy: y }; s.own[pid] = 1; return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'undo' && s.phase === 'aim' && a.n === turnNo(s) && s.lock[pid]) { delete s.lock[pid]; return s; }
  if (a?.type !== 'move' || !setMove(s, pid, a)) return s;
  if (a.lock) { s.lock[pid] = 1; if (s.players.every(p => s.lock[p.pid])) s.deadline = Math.min(s.deadline, now + TIMES.allIn); }
  return s;
}
// Aim that isn't locked in yet changes nothing anybody can see, so it skips the full update.
export function liveAct(s, pid, a) { if (a?.type !== 'move' || a.lock) return false; setMove(s, pid, a); return true; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function endAwards(s) {
  if (turnNo(s) < 2 || s.players.length < 3) return [];
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[r[0].pid][k]; return n >= min && s.stat[r[1].pid][k] < n ? [r[0].name, n] : null; };
  let t; if ((t = top('hits', 4))) out.push(['🎯 Sharpshooter', t[0], `landed ${t[1]} hits`]);
  if ((t = top('far', 2))) out.push(['🔭 Long Arm', t[0], `${t[1]} hits from right across the hill`]);
  if ((t = top('froze', 2))) out.push(['🧊 Ice Cold', t[0], `froze people ${t[1]} times`]);
  if ((t = top('own', 1))) out.push(['🙈 Own Goal', t[0], t[1] === 1 ? 'hit their own fort' : `hit their own fort ${t[1]} times`]);
  else if ((t = top('got', 5))) out.push(['⛄ Snow Magnet', t[0], `got hit ${t[1]} times`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  day: ['Snowball fight! Drag on your phone to aim, pick a snowball, and press Throw. Mind the wind.'],
  dusk: ['New hill, new neighbors. And the wind has picked up.'],
  aim: ['Pick your target.', 'Mind the wind.', 'Who deserves a snowball?', 'Line it up.', 'Aim high. Or low. I am not your coach.'],
  last: ['Last throw, and it counts double.'],
  go: ['Three, two, one, throw!', 'Snowballs away!', 'Heads down!', 'Incoming!'],
  many: ['Direct hits all over the hill!', 'That is a lot of snow down a lot of necks.', 'Nobody is dry after that.'],
  one: ['Right in the fort!', 'That one stung.', 'Somebody has snow in their ears.'],
  own: ['You are supposed to throw it at the others.', 'And that one came straight back down.'],
  none: ['Not one hit. The snow is embarrassed for you.', 'Lovely throws. Shame about the aim.', 'The hill took all of those.'],
};
const mood = s => { const n = (s.res || []).reduce((q, r) => q + r.hits.length, 0); return n >= Math.max(3, s.players.length * 0.7) ? 'many' : n ? 'one' : (s.res || []).some(r => r.own) ? 'own' : 'none'; };
export function narration(s) {
  if (s.phase === 'site') return SAY[kindOf(s)][0];
  if (s.phase === 'aim') return isFinal(s) ? SAY.last[0] : s.turn ? nth(SAY.aim, turnNo(s)) : '';
  if (s.phase === 'go') return nth(SAY.go, turnNo(s));
  if (s.phase === 'result') return nth(SAY[mood(s)], turnNo(s));
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a snowball champion!';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') { const f = HILLS[kindOf(s)]; return { sound: 'join', wait: 300, title: f.name, sub: s.rounds > 1 ? `${f.icon} Hill ${s.rd + 1} of ${s.rounds}` : f.icon }; }
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'result') return { sound: 'points', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Everybody inside for cocoa!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) {
  if (v.phase !== 'result') return [];
  return v.res.flatMap(r => (r.hits.length > 1 ? [[r.name, 'wow', 1]] : r.hits.length ? [[r.name, 'happy', 0]] : r.by.length ? [[r.name, 'sad', 0]] : []));
}

// ---------- bots ----------
// Try a few dozen throws in the head, keep the best, then throw it with an unsteady hand (unsteadier when frozen).
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'aim' || v.lock) return null;
  const me = v.floor.find(f => f.pid === v.me); if (!me) return null;
  const H = hill(v.hs, v.n0), R = fortR(v.n0), k = KINDS[Math.floor(rnd() * KINDS.length)]; let best = [rnd() < me.x / W ? 2.2 : 0.95, 0.7], top = 0;
  for (let i = 0; i < 40; i++) {
    const a = 0.3 + rnd() * 2.54, p = 0.3 + rnd() * 0.7, q = fly(H, v.floor, R, { from: v.me, k, dx: Math.cos(a) * p, dy: Math.sin(a) * p }, v.wind);
    const pts = [...new Set(q.bangs.flatMap(b => b.hit))].reduce((n, f) => n + (f === v.me ? -60 : THROWS[k].pts + farBonus(v.floor.find(z => z.pid === f).x - me.x)), 0) + rnd() * 40;
    if (pts > top) { top = pts; best = [a, p]; }
  }
  const shake = v.cold ? 0.34 : 0.2, a = best[0] + (rnd() + rnd() - 1) * shake, p = Math.max(0.25, Math.min(1, best[1] + (rnd() + rnd() - 1) * shake * 0.7));
  return { type: 'move', n: v.n, k, x: Math.cos(a) * p, y: Math.sin(a) * p, lock: 1 };
}

// ---------- views ----------
const floorOf = s => s.players.map(p => ({ pid: p.pid, name: p.name, x: s.at[p.pid] }));
export function tvView(s) {
  const f = HILLS[kindOf(s)];
  return {
    phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: turnNo(s), kind: kindOf(s), name: f.name, how: f.how, final: isFinal(s), seed: s.seed, hs: s.hs, n0: s.n0, wind: s.phase === 'site' ? 0 : s.wind || 0,
    floor: floorOf(s).map(p => ({ ...p, chip: s.chip[p.pid] || 0, ...((s.phase === 'aim' || s.phase === 'result') && s.cold[p.pid] ? { cold: 1 } : {}), ...(s.phase === 'aim' && s.lock[p.pid] ? { in: 1 } : {}) })),
    go: s.phase === 'go' || s.phase === 'result' ? s.go : null,
    res: s.phase === 'result' ? s.res.map(r => ({ ...r, name: nameOf(s, r.pid), hits: r.hits.map(q => nameOf(s, q)), by: r.by.map(q => nameOf(s, q)) })) : null,
    scores: ranking(s),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const f = HILLS[kindOf(s)], v = { phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: turnNo(s), kind: kindOf(s), final: isFinal(s), score: s.scores[pid], me: pid, key: s.seed + '.' + turnNo(s) };
  if (s.phase === 'site') Object.assign(v, { name: f.name, icon: f.icon, how: f.how });
  if (s.phase === 'aim') { const m = s.mv[pid]; Object.assign(v, { hs: s.hs, n0: s.n0, wind: s.wind, floor: floorOf(s), cold: !!s.cold[pid], lock: !!s.lock[pid], ...(s.lock[pid] ? { mv: [m.k, +m.dx.toFixed(3), +m.dy.toFixed(3)] } : {}), ...(s.last[pid] && !s.cold[pid] ? { last: s.last[pid] } : {}), start: [s.start[pid].k, +s.start[pid].dx.toFixed(3), +s.start[pid].dy.toFixed(3)], ...(s.own[pid] && s.turn ? { again: 1 } : {}) }); }
  if (s.phase === 'go') { v.did = s.go.shots.some(q => q.pid === pid) ? s.mv[pid].k : ''; if (!s.lock[pid]) v.auto = 1; }
  if (s.phase === 'result') { const r = s.res.find(q => q.pid === pid), nm = l => l.map(q => nameOf(s, q)); Object.assign(v, r ? { k: r.k, hits: nm(r.hits), by: nm(r.by), ice: nm(r.ice), own: r.own, far: r.far, near: r.near ? nameOf(s, r.near) : '', got: r.got } : { k: '', hits: [], by: [], ice: [], got: 0 }); v.lastThrow = isFinal(s); }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(q => q.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); v.stat = s.stat[pid]; }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'site') return { wait: true, calm: true };
  if (v.phase === 'aim') return v.lock ? { wait: true, now: 'Thrown. Waiting for the others.' } : { now: 'Aim, then press Throw.' };
  if (v.phase === 'go' || v.phase === 'result') return { wait: true, calm: true };
  return null;
}

// ---------- the TV ----------
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, fx: [], done: new Set(), shake: 0 };
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
// The story of the turn in one line: the best thing that happened.
export function headline(v) {
  if (v.phase === 'site') return v.how;
  if (v.phase === 'aim') return v.final ? 'Last throw! Everything counts double.' : v.n === 0 ? 'Aim on your phone!' : 'Take aim!';
  if (v.phase === 'go') return 'Everybody throw!';
  const r = v.res || [], best = [...r].sort((a, b) => b.hits.length - a.hits.length || b.got - a.got)[0], own = r.filter(x => x.own);
  if (best?.hits.length > 1) return best.hits.length > 3 ? `${best.name} hit ${best.hits.length} forts!` : `${best.name} hit ${nameList(best.hits)}!`;
  if (best?.hits.length) { const n = r.filter(x => x.hits.length).length; return n > 2 ? `${n} good hits!` : best.k === 'ice' ? `${best.name} froze ${best.hits[0]}!` : `${best.name} got ${best.hits[0]}${best.far >= FAR[0][1] ? ' from right across the hill' : ''}!`; }
  return own.length === 1 ? `${own[0].name} hit their own fort!` : own.length ? `${own.length} players hit their own forts!` : 'Everybody missed!';
}
const headHtml = v => `<div class="lqhead"><p class="lqchip">${esc(v.name)}${v.phase === 'site' ? '' : ` · throw ${v.turn}/${v.turns}`}</p>${v.final ? '<p class="lqchip"><em>Double points</em></p>' : ''}<h2 class="lqcall">${esc(headline(v))}</h2></div>`;
const panelKey = v => `${v.seed}.${v.floor.length}`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopHill();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  el.innerHTML = `<div class="stage lqstage ${v.fresh ? 'enter' : ''}"><div class="panel lqpanel" data-lq="${panelKey(v)}"><div class="lqhill" id="lqhill"></div>${headHtml(v)}<div class="lqfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  const host = el.querySelector('#lqhill');
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'lqcanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); E.fx = []; }
  host.append(E.cv); setView(v); loadArt(); if (!E.raf) E.raf = requestAnimationFrame(frame);
}
// One game keeps one canvas: only the words over it and the points change.
export function keepTV(v, el) {
  const p = el.querySelector('.lqpanel');
  if (v.fresh || v.phase === 'over' || !p || !E.cv?.isConnected || p.dataset.lq !== panelKey(v)) return false;
  const h = headHtml(v), hd = p.querySelector('.lqhead'); if (hd && hd.outerHTML !== h) hd.outerHTML = h;
  setView(v); return true;
}
function setView(v) {
  const key = `${v.seed}.${v.n}.${v.phase}`;
  if (key !== E.key) {
    if (v.phase === 'go') { E.done.clear(); E.fx = []; }
    if (v.phase === 'aim' || v.phase === 'site') E.fx = [];
    E.key = key; E.t0 = performance.now();
  }
  E.v = v;
}
function stopHill() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; }

// ---- art ----
const ART = {}, FW = 3.2; let BODY = null;   // FW: a fort's or player's picture is this many fort-radii across (tools/clips/snow.py)
export function loadArt() {
  if (BODY !== null || typeof Image === 'undefined') return; BODY = 0;
  const at = n => new URL(`../../art/lob/${n}?v=${REV}`, import.meta.url).href;
  for (const n of ['day', 'dusk', 'forts', 'balls', 'burst', 'body', 'tint']) { const im = new Image(); im.onload = () => { ART[n] = im; if (PH.cv?.isConnected) drawPad(); }; im.src = at(n + '.webp'); }
  fetch(at('body.json')).then(r => r.json()).then(j => { BODY = j; }).catch(() => { BODY = null; });
}
// Every strip is redrawn once at the size it is shown, so a frame only copies pixels and never scales them.
const FIT = new Map();
function fit(id, im, cells, px) {
  const k = id + px, was = FIT.get(k); if (was) return was;
  const c = document.createElement('canvas'); c.width = cells * px; c.height = px; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, px);
  if (FIT.size > 60) FIT.clear(); FIT.set(k, c); return c;
}
// One player's strip of poses in their colour, F pixels a pose.
const SHEETS = new Map();
function sheet(color, F) {
  if (!BODY || !ART.body || !ART.tint) return null;
  let c = SHEETS.get(color + F); if (c) return c;
  const w = F * BODY.poses.length, h = F, t = document.createElement('canvas'); t.width = w; t.height = h; const y = t.getContext('2d');
  y.drawImage(ART.tint, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, w, h);
  c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.drawImage(ART.body, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(ART.body, 0, 0, w, h);
  if (SHEETS.size > 24) SHEETS.clear(); SHEETS.set(color + F, c); return c;
}
const PLAIN = ['#ff5f57', '#ffd84a', '#2f8cff', '#7be36b', '#c79bff', '#ff9b3d', '#26c6b0', '#ff5fb0'];
function faceFor(pid) {
  let a = E.A.get(pid); if (!a) { a = { pid, bob: (E.A.size * 1.7) % 6 }; E.A.set(pid, a); }
  const i = document.querySelector(`.lqfaces [data-pid="${CSS.escape(pid)}"]`); if (!i || (i.innerHTML && i.innerHTML === a.html)) return a;
  if (!i.innerHTML) {   // the sample round's players have no characters: a plain head in a colour of their own
    if (a.face || performance.now() - E.t0 < 300) return a;
    const c = a.face = document.createElement('canvas'), n = E.A.size + [...E.A.keys()].indexOf(pid); c.width = c.height = 128; const x = c.getContext('2d'); a.html = ''; a.color = PLAIN[n % PLAIN.length];
    x.fillStyle = PLAIN[(n + 3) % PLAIN.length]; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const q of [44, 84]) { x.beginPath(); x.arc(q, 54, 15, 0, 7); x.fill(); } x.fillStyle = INK; for (const q of [46, 82]) { x.beginPath(); x.arc(q, 55, 7, 0, 7); x.fill(); } x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = INK; x.beginPath(); x.arc(64, 74, 18, 0.4, 2.74); x.stroke();
    return a;
  }
  a.html = i.innerHTML; a.color = i.style.getPropertyValue('--pc') || '#ffd84a';
  const img = i.querySelector('img'), svg = i.querySelector('svg'), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (img || svg) { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 128, 128); a.face = c; }; im.src = img ? img.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"')); }
  else { x.font = '100px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 64, 70); a.face = c; }
  return a;
}
const TAGS = new Map(), INK = '#12305c';
function tag(text, px, fill = '#fff') {
  const k = text + '|' + px + '|' + fill; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px Outfit, system-ui, sans-serif`; x.font = font;
  const lw = Math.ceil(px * 0.24); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = INK; x.fillStyle = fill;
  x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
  if (TAGS.size > 400) TAGS.clear(); TAGS.set(k, c); return c;
}
const put = (x, c, cx, cy, k = 1, al = 1) => { x.globalAlpha = al; x.drawImage(c, cx - (c.width * k) / 2, cy - (c.height * k) / 2, c.width * k, c.height * k); x.globalAlpha = 1; };
const short = (n, m = 10) => (n.length > m ? n.slice(0, m - 1) + '…' : n);
const ease = q => 1 - (1 - q) ** 3, clamp = q => Math.max(0, Math.min(1, q));
let mod = null; const snd = n => { if (mod) { try { mod.play(n); } catch {} } else import('../sfx.js').then(m => { mod = m; m.play(n); }).catch(() => {}); };
const SMACK = ['splat', 'noise-punch', 'noise-squelch'];

// The snow itself, from the hill's heights: a lit rim, blue shade below, a few soft folds. U is pixels to a unit.
const SNOW = { day: ['#ffffff', '#dcebfa', '#a9c8ea', '#ffffff'], dusk: ['#e6dcff', '#a99ee0', '#6a62b4', '#fff3f6'] };
function paintSnow(x, H, U, w, h, kind) {
  const C = SNOW[kind], line = dy => { x.beginPath(); x.moveTo(0, h + 5); for (let k = 0; k < H.h.length; k++) x.lineTo((k / 2) * U, h - H.h[k] * U + dy * (1 + 0.35 * Math.sin(k * 0.13 + dy))); x.lineTo(w, h + 5); x.closePath(); };
  const top = h - Math.max(...H.h) * U, g = x.createLinearGradient(0, top, 0, h); g.addColorStop(0, C[0]); g.addColorStop(0.45, C[1]); g.addColorStop(1, C[2]);
  line(0); x.fillStyle = g; x.fill(); x.save(); x.clip();
  x.lineWidth = U * 0.7; x.strokeStyle = C[3]; x.lineJoin = 'round'; line(0); x.stroke();
  x.fillStyle = C[2]; for (const [d, al] of [[5, 0.16], [9.5, 0.2], [14.5, 0.22]]) { x.globalAlpha = al; line(d * U); x.fill(); } x.globalAlpha = 1; x.restore();
}
// Mountains and snow are one ready-made picture, so a frame only paints what moves.
function still(v, w, h, U) {
  const key = `${v.hs}.${v.n0}.${v.kind}.${w}x${h}.${ART[v.kind] ? 1 : 0}`; if (E.bgKey === key) return E.bg;
  const c = E.bg || document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { alpha: false }), im = ART[v.kind];
  x.fillStyle = v.kind === 'day' ? '#7cc3f3' : '#3a3478'; x.fillRect(0, 0, w, h);
  if (im) { const k = Math.max(w / im.width, h / im.height); x.drawImage(im, (w - im.width * k) / 2, 0, im.width * k, im.height * k); }
  paintSnow(x, hill(v.hs, v.n0), U, w, h, v.kind); E.bg = c; E.bgKey = key; return c;
}
const col = pid => E.A.get(pid)?.color || '#ffd84a';
// Once the points are up, the paths of the throws that hit are part of the picture too.
function withPaths(v, w, h, U) {
  const bg = still(v, w, h, U), key = E.bgKey + v.n; if (E.pathKey === key) return E.paths;
  const c = E.paths || document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { alpha: false }); x.drawImage(bg, 0, 0); x.strokeStyle = INK; x.lineWidth = Math.max(1, U * 0.09); x.globalAlpha = 0.9;
  for (const q of v.go.shots) if (v.res.find(r => r.pid === q.pid)?.hits.length) { x.fillStyle = col(q.pid); for (let i = 6; i < q.pts.length - 2; i += 4) { x.beginPath(); x.arc((q.pts[i] / 10) * U, h - (q.pts[i + 1] / 10) * U, U * 0.32, 0, 7); x.fill(); x.stroke(); } }
  E.paths = c; E.pathKey = key; return c;
}
const FLAKES = Array.from({ length: 46 }, (_, i) => [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, 0.6 + ((i * 13) % 10) / 12, i]);
const BALLN = { splat: 0, bounce: 1, ice: 2 };
function ballOn(x, k, X, Y, r, rot = 0) {
  const im = ART.balls, S = Math.max(4, Math.round((r * 2.3) / 0.92)); if (!im) { x.fillStyle = k === 'ice' ? '#7be3ff' : k === 'bounce' ? '#ff9b3d' : '#fff'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); return; }
  x.save(); x.translate(X, Y); x.rotate(rot); x.drawImage(fit('balls', im, 3, S), BALLN[k] * S, 0, S, S, -S / 2, -S / 2, S, S); x.restore();
}
// The wind, the same on the TV and the phone: streaks of snow blowing across, and an arrow that is longer when it's stronger.
function gusts(x, w, h, wind, ts, per, th) {
  const n = per * Math.abs(wind), dir = Math.sign(wind); x.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const z = 0.6 + ((i * 13) % 10) / 12, l = w * (0.035 + 0.02 * Math.abs(wind)) * z, X = ((((i * 61) % 97) / 97 + ts * (0.1 + 0.13 * Math.abs(wind)) * z) % 1) * (w + l * 2) - l, Y = (((i * 37) % 89) / 89) * h, a = dir > 0 ? X : w - X;
    x.globalAlpha = 0.3; x.fillRect(a - l / 2, Y, l, th * z); x.globalAlpha = 0.75; x.fillRect(dir > 0 ? a : a - l / 2, Y, l / 2, th * z);
  }
  x.globalAlpha = 1;
}
function windArrow(x, X, Y, S, wind, ts) {
  const L = S * (0.7 + 0.75 * Math.abs(wind)), t = S * 0.17, hd = S * 0.5, dir = Math.sign(wind);
  x.save(); x.translate(X + Math.sin(ts * 5) * S * 0.06 * Math.abs(wind) * dir, Y); x.scale(dir, 1); x.beginPath();
  x.moveTo(-L / 2, -t); x.lineTo(L / 2 - hd, -t); x.lineTo(L / 2 - hd, -hd * 0.85); x.lineTo(L / 2, 0); x.lineTo(L / 2 - hd, hd * 0.85); x.lineTo(L / 2 - hd, t); x.lineTo(-L / 2, t); x.closePath();
  x.lineJoin = 'round'; x.lineWidth = S * 0.16; x.strokeStyle = INK; x.stroke(); x.fillStyle = '#7be3ff'; x.fill(); x.restore();
  const T = tag('WIND', Math.round(S * 0.42)); put(x, T, X, Y - S * 0.72);
}
// A place along a throw at T seconds (30 points a second, tenths of a unit).
const along = (pts, T) => { const n = pts.length / 2, k = clamp(T / ((n - 1) / 30)) * (n - 1), j = Math.min(n - 1, Math.floor(k)), m = Math.min(n - 1, j + 1), q = k - j; return [(pts[j * 2] + (pts[m * 2] - pts[j * 2]) * q) / 10, (pts[j * 2 + 1] + (pts[m * 2 + 1] - pts[j * 2 + 1]) * q) / 10]; };
export const chipState = n => Math.min(3, Math.ceil(n / 2));

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const lite = document.body.classList.contains('lite'), cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (lite ? 720 : 960) / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  // Only snowflakes and gentle bobbing outside the throws, so every other frame is plenty there.
  const el = Math.max(0, (t - E.t0) / 1000), size = w + 'x' + h; if (v.phase !== 'go' && el > 1.2 && E.size === size && t - (E.drew || 0) < 30) return;
  E.drew = t; E.size = size;
  const x = E.ctx, ts = t / 1000, U = w / W, H = hill(v.hs, v.n0), R = fortR(v.n0), PX = q => q * U, PY = q => h - q * U, G = v.go, T = v.phase === 'go' ? el - TIMES.lead / 1000 : v.phase === 'result' ? 99 : -9;

  // Landings, each once, as the throws get to them.
  if (v.phase === 'go' && G) {
    G.shots.forEach((q, i) => q.bangs.forEach((b, j) => {
      const id = i + '.' + j; if (b.t > T || E.done.has(id)) return; E.done.add(id);
      const hit = b.hit.length > 0; E.fx.push({ k: q.k, x: b.x, y: b.y, hit, own: b.hit.length === 1 && b.hit[0] === q.pid, t0: t, skip: q.k === 'bounce' && j === 0 && q.bangs.length > 1, big: q.k === 'splat' ? 1.5 : 1 });
      if (hit) E.shake = Math.min(1, E.shake + 0.5);
      if (t - (E.thud || 0) > 70 || (hit && q.k === 'ice')) { E.thud = t; snd(hit ? (q.k === 'ice' ? 'ice-crack' : SMACK[E.done.size % SMACK.length]) : q.k === 'bounce' && j === 0 ? 'noise-boing' : 'pop'); }
    }));
    if (T >= 0 && !E.done.has('away')) { E.done.add('away'); snd('noise-whip'); }
    if (T * 1000 >= G.ms && !E.done.has('end')) { E.done.add('end'); const n = G.shots.reduce((q, z) => q + z.bangs.reduce((m, b) => m + b.hit.length, 0), 0); snd(n >= 3 ? 'cheer' : n ? 'laugh' : 'crowd-aww'); }
    const c = 3 - Math.floor((el - 0.3) / 0.6); if (T < 0 && el >= 0.3 && c >= 1 && !E.done.has('b' + c)) { E.done.add('b' + c); snd('pop'); }
  }
  E.shake *= 0.86; const sh = E.shake > 0.03 ? E.shake * h * 0.009 : 0;
  x.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh : 0, sh ? Math.cos(t * 0.11) * sh : 0);
  x.drawImage(v.phase === 'result' && G ? withPaths(v, w, h, U) : still(v, w, h, U), 0, 0);

  // Everyone, then their wall in front of them.
  const F = Math.round(FW * R * U), np = Math.round(h * (v.n0 > 8 ? 0.031 : 0.036)), pub = [], order = [...v.floor].sort((a, b) => a.x - b.x);
  order.forEach((f, i) => {
    const a = faceFor(f.pid), X = PX(f.x), Y = PY(ground(H, f.x)), mine = G?.shots.find(q => q.pid === f.pid), left = mine ? mine.dx < 0 : f.x > W / 2, r = v.res?.find(q => q.pid === f.pid);
    let chips = f.chip, cold = f.cold ? 1 : 0, since = 9, pose = 'idle', by = 0;
    if (v.phase === 'go' && G) for (const q of G.shots) { const b = q.bangs.find(z => z.hit.includes(f.pid)); if (b && b.t <= T) { chips++; since = Math.min(since, T - b.t); if (q.k === 'ice' && q.pid !== f.pid) cold = Math.max(cold, clamp((T - b.t) / 0.2)); } }
    if (since < 0.9) pose = 'hit';
    else if (v.phase === 'go' && mine) pose = T < 0 ? (T > -0.75 ? 'wind' : 'idle') : T < 0.4 ? 'throw' : 'idle';
    else if (r) pose = cold ? 'hit' : r.hits.length ? 'cheer' : 'idle';
    if (!cold) by = pose === 'cheer' ? Math.abs(Math.sin(ts * 7 + a.bob)) * 0.16 : pose === 'idle' ? Math.abs(Math.sin(ts * 2.2 + a.bob)) * 0.04 : 0;
    const gy = BODY ? (BODY.ground / BODY.frame) * F : F * 0.82, S = sheet(a.color || '#ffd84a', F), pi = BODY ? Math.max(0, BODY.poses.indexOf(pose)) : 0, hs = Math.round(R * U * 1.2);
    let hx = X, hy = Y - (1.32 + by) * R * U;
    if (S) {
      const hd = BODY.head[pi], k = F / BODY.frame, sx = left ? -1 : 1; hx = X + (hd[0] - BODY.frame / 2) * k * sx; hy = Y - by * R * U + (hd[1] - BODY.ground) * k;
      if (left) { x.save(); x.translate(X, 0); x.scale(-1, 1); x.drawImage(S, pi * F, 0, F, F, -F / 2, Math.round(Y - gy - by * R * U), F, F); x.restore(); }
      else x.drawImage(S, pi * F, 0, F, F, Math.round(X - F / 2), Math.round(Y - gy - by * R * U), F, F);
    }
    if (a.face) x.drawImage(fit(a.pid + a.html.length + a.color, a.face, 1, hs), Math.round(hx - hs / 2), Math.round(hy - hs / 2));
    if (ART.forts) { const fs = fit('forts', ART.forts, 5, F), lo = Math.floor(F * 0.55), X0 = Math.round(X - F / 2), Y0 = Math.round(Y - gy); x.drawImage(fs, chipState(chips) * F, lo, F, F - lo, X0, Y0 + lo, F, F - lo); if (cold) { x.globalAlpha = cold; x.drawImage(fs, 4 * F, 0, F, F, X0, Y0, F, F); x.globalAlpha = 1; } }   // a wall only fills the lower part of its picture
    else { x.fillStyle = '#eaf4ff'; x.fillRect(X - R * U, Y - R * U * 0.7, R * U * 2, R * U * 0.7); }
    pub.push({ f, X, Y, i, up: hy - hs * 0.62, r });
  });

  // The throws in the air.
  if (v.phase === 'go' && G && T >= 0) for (const q of G.shots) {
    if (T * 1000 > q.ms) continue;
    const [bx, by] = along(q.pts, T), X = PX(bx), Y = PY(by), br = THROWS[q.k].ball * U * 1.25;
    x.strokeStyle = col(q.pid); x.lineCap = 'round'; for (let i = 5; i > 0; i--) { const A = along(q.pts, Math.max(0, T - i * 0.05)), B = along(q.pts, Math.max(0, T - (i - 1) * 0.05)); x.globalAlpha = 0.95 - i * 0.14; x.lineWidth = br * (1.5 - i * 0.2); x.beginPath(); x.moveTo(PX(A[0]), PY(A[1])); x.lineTo(PX(B[0]), PY(B[1])); x.stroke(); } x.globalAlpha = 1;
    if (Y < -br) { x.fillStyle = col(q.pid); x.strokeStyle = INK; x.lineWidth = U * 0.25; x.beginPath(); x.moveTo(X, U * 0.6); x.lineTo(X - U * 1.3, U * 2.8); x.lineTo(X + U * 1.3, U * 2.8); x.closePath(); x.stroke(); x.fill(); }   // too high to see: a pointer along the top
    else ballOn(x, q.k, X, Y, br, ts * 5 * Math.sign(q.dx || 1));
  }
  // Puffs of snow and the words over them.
  E.fx = E.fx.filter(e => t - e.t0 < 760);
  for (const e of E.fx) {
    const q = (t - e.t0) / 760, X = PX(e.x), Y = PY(e.y), S = U * R * (e.skip ? 1.1 : e.hit ? 2.7 : 1.9) * e.big * (0.45 + 0.75 * ease(q));
    if (ART.burst) { x.globalAlpha = 1 - q ** 2; x.drawImage(ART.burst, X - S / 2, Y - S * 0.62, S, S); }
    x.fillStyle = e.k === 'ice' ? '#7be3ff' : '#fff'; x.globalAlpha = 1 - q; for (let i = 0; i < (lite ? 5 : 9); i++) { const an = 0.3 + i * 0.32, d = U * R * (0.8 + (i % 3) * 0.5) * e.big * ease(q) * 1.5; x.fillRect(X + Math.cos(an) * d, Y - Math.sin(an) * d + q * q * U * 5, U * 0.5, U * 0.5); } x.globalAlpha = 1;
    if (e.hit) put(x, tag(e.own ? 'OOPS!' : e.k === 'ice' ? 'FROZEN!' : e.k === 'bounce' ? 'BOP!' : 'SPLAT!', Math.round(h * 0.05), e.own ? '#ffc59a' : e.k === 'ice' ? '#7be3ff' : '#ffe14d'), X, Y - U * R * (1.6 + q), 0.6 + 0.4 * ease(clamp(q * 4)), 1 - q ** 3);
  }
  // Snow in the air, racing with the wind, and one big arrow: longer is stronger.
  if (!lite) { x.fillStyle = '#ffffff'; x.globalAlpha = 0.75; const wd = v.wind * 0.06; for (const [fx, fy, z] of FLAKES) { const X = (((fx + ts * (wd * z + 0.004)) % 1) + 1) % 1, Y = (fy + ts * 0.045 * z) % 1, s = U * 0.32 * z; x.fillRect(X * w, Y * h, s, s); } x.globalAlpha = 1; }
  if (v.wind) {
    gusts(x, w, h * 0.8, v.wind, ts, lite ? 4 : 7, U * 0.3);
    const q = v.phase === 'aim' ? ease(clamp((el - 1.7) / 0.6)) : 1, S = h * (0.17 - 0.075 * q);   // each turn it starts big in the middle, then moves up out of the way
    windArrow(x, w * (0.5 + 0.3 * q), h * (0.36 - 0.25 * q), S, v.wind, ts);
  }

  const said = [];
  for (const p of pub) {
    const crowd = v.n0 > 8; put(x, tag(short(p.f.name, crowd ? 8 : 10), np), p.X, p.Y + U * (crowd && p.i % 2 ? 3.9 : 1.9));
    const big = Math.round(h * 0.062);
    if (p.r?.got) { const q = ease(clamp((el - 0.25) / 0.35)); let py = p.up - big * 0.5; while (said.some(a => Math.abs(a[0] - p.X) < big * 2.3 && Math.abs(a[1] - py) < big * 0.9)) py -= big * 0.3; said.push([p.X, py]); const tg = tag('+' + p.r.got, big, '#ffe14d'); put(x, tg, Math.max(tg.width / 2, Math.min(w - tg.width / 2, p.X)), py, 0.4 + 0.6 * q); }
    else if (v.phase === 'aim' && p.f.in) put(x, tag('✓', Math.round(big * 0.9), '#7bf08a'), p.X, p.up);
  }
  if (v.phase === 'go' && T < 0.45) {
    const c = 3 - Math.floor((el - 0.3) / 0.6), q = ((el - 0.3) % 0.6) / 0.6;
    if (T >= 0) put(x, tag('THROW!', Math.round(h * 0.17), '#ffe14d'), w / 2, h * 0.3, 0.8 + T, 1 - T / 0.45);
    else if (el >= 0.3 && c >= 1) put(x, tag(String(c), Math.round(h * 0.2)), w / 2, h * 0.3, 1.25 - 0.3 * ease(q), q > 0.8 ? (1 - q) * 5 : 1);
  }
}

// ---------- the phone ----------
// The same hillside, small. Drag anywhere: which way and how far you drag is the throw. The dotted line shows the
// first half of it, wind and all; the rest is up to you. An X marks where your last throw on this hill came down.
const PH = { key: '', v: null, cv: null, aim: null, k: 'splat', send: null, faces: {}, down: null };
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>⛄ Watch the hill</h2><p class="say">You are watching this game.</p>'; return; }
  let h = `<p class="kidscore lqscore">⭐ ${v.score}<small>${v.phase === 'over' ? 'Lob Squad' : `${v.of > 1 ? `Hill ${v.rd} of ${v.of}` : 'One hill'}${v.phase === 'site' ? '' : ` · throw ${v.turn} of ${v.turns}`}${v.final ? ' · double points' : ''}`}</small></p>`;
  if (v.phase === 'site') h += `<div class="huntbig ready">${v.icon}<b>${esc(v.name)}</b></div><p class="say center">${esc(v.how)}</p>`;
  else if (v.phase === 'aim') h += `<div class="lqpad" id="lqpad" data-grow data-key="${esc(v.key)}"></div><p class="say center lqsay" id="lqsay"></p><div class="lqkinds" id="lqkinds" role="group" aria-label="Pick a snowball"></div><div class="row lqrow" id="lqrow"></div>`;
  else if (v.phase === 'go') h += `<div class="huntbig">📺<b>${v.did ? 'Snowballs away!' : 'Heads down!'}</b></div><p class="say center">${v.did ? (v.auto ? 'Time was up, so yours went as it was aimed.' : 'Watch the TV.') : 'You throw from the next turn.'}</p>`;
  else if (v.phase === 'result') h += resultCard(v);
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '⛄ Good throwing!'}</h2>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">You landed ${v.stat?.hits || 0} hit${v.stat?.hits === 1 ? '' : 's'} and got hit ${v.stat?.got || 0} time${v.stat?.got === 1 ? '' : 's'}.</p>`;
  el.innerHTML = h;
  if (v.phase !== 'aim') return;
  loadArt();
  if (PH.key !== v.key) { PH.key = v.key; PH.k = v.start[0]; PH.aim = [v.start[1], v.start[2]]; PH.down = null; PH.touched = false; }
  if (v.mv) { PH.k = v.mv[0]; PH.aim = [v.mv[1], v.mv[2]]; }
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'lqphcanvas'; bind(PH.cv); if ('ResizeObserver' in window) new ResizeObserver(() => drawPad()).observe(PH.cv); }
  el.querySelector('#lqpad').append(PH.cv); controls(el); requestAnimationFrame(drawPad);
}
// During one turn the pad stays put, so a thumb on it is never cut off by a redraw.
export function patchPhone(v, panel, send) {
  if (v.phase !== 'aim' || panel.querySelector('#lqpad')?.dataset.key !== v.key || !!v.lock !== !!PH.v?.lock || !PH.cv?.isConnected) return false;
  PH.send = send; PH.v = v; if (v.mv) { PH.k = v.mv[0]; PH.aim = [v.mv[1], v.mv[2]]; } controls(panel); drawPad(); return true;
}
function resultCard(v) {
  const n = v.hits.length, by = [...new Set(v.by)], ice = [...new Set(v.ice)], took = ice.length ? `${nameList(ice)} froze you${v.lastThrow ? '!' : ': no dotted line next throw.'}` : by.length ? `${by.length > 3 ? `${by.length} players` : nameList(by)} hit your fort.` : '';
  if (n) return payCard(v.key, `You ${v.k === 'ice' ? 'froze' : 'hit'} ${n > 3 ? `${n} forts` : nameList(v.hits)}!`, v.got, true, [v.far ? 'Far targets pay extra.' : '', took].filter(Boolean).join(' '));
  return payCard(v.key, !v.k ? 'No throw this turn' : v.own ? 'You hit your own fort!' : v.near ? `So close to ${v.near}!` : 'Missed!', 0, false, took || 'Nobody hit you, either.');
}
const move = lock => { const [x, y] = PH.aim; PH.send({ type: 'move', n: PH.v.n, k: PH.k, x: +x.toFixed(3), y: +y.toFixed(3), ...(lock ? { lock: 1 } : {}) }); };
function controls(el) {
  const v = PH.v, row = el.querySelector('#lqrow'), kinds = el.querySelector('#lqkinds'), say = el.querySelector('#lqsay'); if (!row) return;
  const set = (box, html, on) => { if (box.dataset.h === html) return; box.dataset.h = html; box.innerHTML = html; box.querySelectorAll('button').forEach(b => (b.onclick = () => on(b))); };
  set(kinds, KINDS.map(k => `<button class="btn ghost lqkind${PH.k === k ? ' on' : ''}" data-lqk="${k}" aria-pressed="${PH.k === k}" ${v.lock && PH.k !== k ? 'disabled' : ''}><i class="lqball b${BALLN[k]}"></i>${THROWS[k].name}</button>`).join(''), b => { if (PH.v.lock) return; PH.k = b.dataset.lqk; PH.touched = true; controls(el); drawPad(); move(); });
  set(row, v.lock ? '<button class="btn ghost" data-lq="undo">Take it back</button>' : '<button class="btn" data-lq="lock" data-autolock>Throw!</button>', b => { if (b.dataset.lq === 'undo') PH.send({ type: 'undo', n: PH.v.n }); else move(true); });
  const t = v.lock ? 'Waiting for the others.' : v.cold ? 'Brrr! No dotted line this time.' : PH.touched ? THROWS[PH.k].how : !v.again ? 'Drag or tap to aim, then press Throw.' : 'Same aim, but new wind.';
  const html = `<b class="lqstat${v.lock ? ' in' : ''}">${v.lock ? '✓ Thrown' : 'Not thrown yet'}</b><span>${t}</span>`; if (say.dataset.h !== html) { say.dataset.h = html; say.innerHTML = html; }
}
const full = cv => Math.min(150, cv.clientWidth * 0.4);   // this long a drag is full power
function bind(cv) {
  cv.addEventListener('pointerdown', e => { if (!PH.v || PH.v.lock || PH.v.phase !== 'aim') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} PH.down = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', e => {
    const d = PH.down, v = PH.v; if (!d || d.id !== e.pointerId || v.lock || v.phase !== 'aim') return;
    let x = (e.clientX - d.x) / full(cv), y = (d.y - e.clientY) / full(cv); const m = Math.hypot(x, y); if (m < MIN_POWER) return; if (m > 1) { x /= m; y /= m; }
    const first = !PH.touched; PH.touched = true; PH.aim = [x, y]; d.moved = 1; drawPad(); if (first) controls(cv.closest('#lqpad').parentElement);
  });
  const up = e => { const d = PH.down; if (!d || d.id !== e.pointerId) return; PH.down = null;
    if (!d.moved && e.type === 'pointerup') {   // a tap: throw toward that spot, harder the further it is from you
      const v = PH.v, me = v?.floor?.find(f => f.pid === v.me); if (!me || v.lock || v.phase !== 'aim') return;
      const b = cv.getBoundingClientRect(), U = b.width / W, [hx, hy] = handAt(hill(v.hs, v.n0), me.x, fortR(v.n0)); let x = (e.clientX - b.left - hx * U) / full(cv), y = (b.bottom - BAND - hy * U - e.clientY) / full(cv); const m = Math.hypot(x, y); if (m < MIN_POWER) return; if (m > 1) { x /= m; y /= m; }
      PH.touched = true; PH.aim = [x, y]; d.moved = 1; drawPad(); controls(cv.closest('#lqpad').parentElement);
    }
    if (d.moved && PH.aim && PH.v.phase === 'aim' && !PH.v.lock) move(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
}
function phFace(f) {
  if (!f) return null; if (PH.faces[f] !== undefined) return PH.faces[f]; PH.faces[f] = null;
  if (f[0] === '~') { const im = new Image(); im.onload = () => { PH.faces[f] = im; drawPad(); }; im.src = avatarUrl(+f.slice(1)); }
  return null;
}
const BAND = 24;   // room under the little hill for the far-target strip
function padBack(v, W0, H0, dpr, U, H) {   // sky, snow and the far-target bands: painted once a turn
  const key = `${v.key}.${W0}x${H0}`; if (PH.bgKey === key) return PH.bg;
  const c = PH.bg || document.createElement('canvas'); c.width = Math.round(W0 * dpr); c.height = Math.round(H0 * dpr); const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = x.createLinearGradient(0, 0, 0, H0); (v.kind === 'day' ? ['#3f9fe8', '#cdeaff'] : ['#1d2360', '#a5669a']).forEach((q, i) => g.addColorStop(i, q)); x.fillStyle = g; x.fillRect(0, 0, W0, H0);
  paintSnow(x, H, U, W0, H0 - BAND, v.kind); x.fillStyle = SNOW[v.kind][2]; x.fillRect(0, H0 - BAND, W0, BAND);
  const me = v.floor.find(f => f.pid === v.me); x.font = '900 13px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const band = (a, b, pts) => { a = Math.max(0, a); b = Math.min(W, b); if (b - a < 7) return; x.fillStyle = pts === 100 ? '#e0483e' : '#2f7fe0'; x.fillRect(a * U + 1, H0 - 17, (b - a) * U - 2, 17); x.fillStyle = '#fff'; x.fillText('+' + pts, ((a + b) / 2) * U, H0 - 8); };
  if (me) for (const s of [-1, 1]) { const at = d => me.x + s * d, [[f2, p2], [f1, p1]] = FAR; band(Math.min(at(f1), at(f2)), Math.max(at(f1), at(f2)), p1); band(Math.min(at(f2), at(200)), Math.max(at(f2), at(200)), p2); }
  PH.bg = c; PH.bgKey = key; return c;
}
// On the first throw of a hill, a finger slides out along your own arrow until you've aimed. Never a second arrow: one that
// is only an example looks like a throw that is ready to go.
function showHow(x, X, Y, dx, dy) {
  const q = (performance.now() % 1900) / 1900, k = ease(clamp(q / 0.6)); x.globalAlpha = q > 0.85 ? (1 - q) / 0.15 : 1;
  x.font = '30px system-ui'; x.textAlign = 'center'; x.textBaseline = 'top'; x.fillText('👆', X + dx * k, Y + dy * k - 2); x.globalAlpha = 1;
}
let padRaf = 0, padAt = 0;   // the wind keeps blowing on the pad while you aim, 30 pictures a second at most
function padLoop() { if (!padRaf) padRaf = requestAnimationFrame(t => { padRaf = 0; if (document.hidden || t - padAt < 30) return padLoop(); padAt = t; drawPad(); }); }
function padArrow(x, X, Y, l, an, fill) {
  if (l < 8) return; const q = Math.min(l, 13); x.save(); x.translate(X, Y); x.rotate(an); x.beginPath(); x.moveTo(0, -2.5); x.lineTo(l - q, -3.5); x.lineTo(l - q, -9); x.lineTo(l, 0); x.lineTo(l - q, 9); x.lineTo(l - q, 3.5); x.lineTo(0, 2.5); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.fillStyle = fill; x.fill(); x.restore();
}
function drawPad() {
  const v = PH.v, cv = PH.cv; if (!v || v.phase !== 'aim' || !cv?.isConnected) return;
  const W0 = cv.clientWidth, H0 = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2); if (!W0 || !H0) return;
  if (cv.width !== Math.round(W0 * dpr) || cv.height !== Math.round(H0 * dpr)) { cv.width = Math.round(W0 * dpr); cv.height = Math.round(H0 * dpr); }
  const x = cv.getContext('2d'), U = W0 / W, H = hill(v.hs, v.n0), R = fortR(v.n0), PX = q => q * U, PY = q => H0 - BAND - q * U, cast = v._cast || {};
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(padBack(v, W0, H0, dpr, U, H), 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const text = (s, X, Y, px, fill) => { x.font = `800 ${px}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 3.5; x.strokeStyle = INK; x.fillStyle = fill; x.strokeText(s, X, Y); x.fillText(s, X, Y); };
  const order = [...v.floor].sort((a, b) => a.x - b.x), rr = Math.max(10.5, R * U);
  order.forEach((f, i) => {
    const mine = f.pid === v.me, [hx, hy] = heartAt(H, f.x, R), X = PX(hx), Y = PY(hy) - 2, c = cast[f.pid] || [], im = phFace(c[0]);
    x.fillStyle = mine ? '#ffe14d' : '#fff'; x.beginPath(); x.arc(X, Y, rr, 0, 7); x.fill(); x.lineWidth = mine ? 3.5 : 2.5; x.strokeStyle = mine ? INK : c[1] || '#2f7fe0'; x.stroke();
    if (im) x.drawImage(im, X - rr * 0.85, Y - rr * 0.85, rr * 1.7, rr * 1.7); else { x.fillStyle = INK; x.font = `900 ${Math.round(rr)}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText([...f.name][0].toUpperCase(), X, Y + 1); }
    const nx = Math.max(18, Math.min(W0 - 18, X)), many = v.n0 > 6; text(mine ? 'YOU' : short(f.name, many ? 5 : 8), nx, Y + rr + 8 + (many && i % 2 ? 11 : 0), many ? 11 : 12, mine ? '#ffe14d' : '#fff');
  });
  if (v.last && !v.lock) { const X = Math.max(18, Math.min(W0 - 18, PX(v.last[0] / 10))), Y = PY(v.last[1] / 10); for (const [lw, c] of [[7, INK], [3.5, '#ffb27a']]) { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - 5, Y - 5); x.lineTo(X + 5, Y + 5); x.moveTo(X + 5, Y - 5); x.lineTo(X - 5, Y + 5); x.stroke(); } text('last', X, Y - 15, 12, '#ffb27a'); }
  gusts(x, W0, H0 - BAND, v.wind, performance.now() / 1000, 4, 2);
  const me = v.floor.find(f => f.pid === v.me);
  if (me && PH.aim) {
    const [ax, ay] = handAt(H, me.x, R), [dx, dy] = PH.aim, L = 5 + Math.hypot(dx, dy) * 13, an = Math.atan2(-dy, dx), X = PX(ax), Y = PY(ay);
    if (!v.cold) { const dots = preview(H, me.x, R, dx, dy, v.wind); for (const [px, py] of dots) { x.beginPath(); x.arc(PX(px), PY(py), 3.4, 0, 7); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(PX(px), PY(py), 2.2, 0, 7); x.fillStyle = '#ffe14d'; x.fill(); } }
    padArrow(x, X, Y, L * U, an, v.cold ? '#9be8ff' : '#ff5f57');
    ballOn(x, PH.k, X, Y, 6.5); text(`Power ${Math.round(Math.hypot(dx, dy) * 100)}%`, 52, 14, 14, '#ffe14d');
    if (!PH.touched && !v.lock && !v.again) showHow(x, X, Y, Math.cos(an) * L * U, Math.sin(an) * L * U);
  }
  if (v.cold) { const g = x.createRadialGradient(W0 / 2, H0 / 2, H0 * 0.35, W0 / 2, H0 / 2, W0 * 0.62); g.addColorStop(0, '#c8f3ff00'); g.addColorStop(1, '#c8f3ffee'); x.fillStyle = g; x.fillRect(0, 0, W0, H0); }
  windArrow(x, W0 / 2 + 10, 42, 34, v.wind, performance.now() / 1000); if (!v.lock) padLoop();
}

// A latecomer gets a fort in the widest gap on the hill.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  const at = Object.values(s.at).sort((a, b) => a - b); let x = W / 2, wide = 0; at.slice(1).forEach((b, i) => { if (b - at[i] > wide) { wide = b - at[i]; x = (b + at[i]) / 2; } });
  s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); s.at[p.pid] = +x.toFixed(2);
  if (s.phase === 'aim') s.mv[p.pid] = s.start[p.pid] = startAim(s, p.pid);
  if (s.res) s.res.push({ pid: p.pid, k: '', hits: [], by: [], ice: [], own: false, far: 0, near: '', got: 0 });
}

// The highlight reel (js/reel.js): somebody who hit their own fort, the longest throw that landed, and the throw that hit the most.
export function reelPicks(s) { const all = s.reel || [], own = all.find(x => x.kind === 'own'), hit = all.filter(x => x.kind === 'hit'); return [own, ...hit.map((x, i) => ({ ...x, kind: i === 0 ? 'far' : 'most' }))].filter(x => x && (x.kind !== 'most' || x.who.length > 1)); }
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'own' ? quote({ kick: 'Wrong fort', text: 'Hit their own fort', by: [N(x.pid)], byLine: 'Thrown by', mood: 'sad', foot: 'It looked good leaving the hand' })
    : quote({ kick: x.kind === 'far' ? 'The longest shot of the game' : 'One throw, everybody ducks', text: x.kind === 'far' ? 'All the way across' : `${x.who.length} forts in one throw`, by: [N(x.pid)], byLine: 'Thrown by', crowd: x.who.map(N), mood: 'sad', foot: `${x.got} points`, end: 'cheer' }));
}
