// Stunt Show (31 Dec; admin-linked TVs only): everybody is a human cannonball. Each act you secretly put one prop on the
// stage and aim yourself at the big cushion, all on your phone. Then the curtain goes up: every new prop appears at once,
// 3, 2, 1, and the whole cast is fired at the same time from cannons on both sides of the stage.
//   Points: 50, 100 or 200 for ending up on the cushion, more the nearer the middle. 50 for each ring of fire you fly
//   through. Miss the cushion and whoever touched you last, themselves or with a prop they put out, gets 75.
//   Where you END counts, so people already on the cushion can be knocked off it again: go low and get there first, or
//   go high and land on everybody.
//   Props stay for the rest of the show, until they have been hit twice (then they break).
//   Four acts, each with the cushion somewhere else; you move to another cannon every act. The last one counts double.
//   Whatever your phone shows when the time runs out is what happens, so nobody ever sits an act out.
// The TV works a whole act out in one go (stunt-sim.js) and then plays it, so phone delay never matters.
// Art: Blender stills (tools/clips/stunt.py), drawn on one <canvas> that is kept across redraws.
import { esc, payCard, nameList } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames, nth } from './say.js';
import { avatarUrl } from '../avatars.js';
import { W, H, FLOOR, RAD, ACTS, PROPS, KINDS, PTS, THICK, LIVES, ZONE, sizeOf, wide, cannon, targetX, place, setOut, fly, preview, worth, bestShot, rng } from './stunt-sim.js';
export const REV = '2026-12-31-stunt2';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=stunt]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/stunt.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'stunt'; document.head.append(l); }

export const meta = {
  id: 'stunt',
  name: 'Stunt Show',
  min: 3,
  max: 12,
  kids: true,
  blurb: 'You are the cannonball. Set a trap on the stage, then everyone gets fired at once.',
};
export const CAST = true;   // phones get everyone's character and colour
export const SHOW = {
  open: { name: 'Opening Night', icon: '🎪', how: 'Put a prop on the stage, aim yourself at the cushion, then everybody gets fired at once!' },
  high: { name: 'The High Dive', icon: '🪜', how: 'The cushion went up. So did the insurance.' },
  slide: { name: 'Moving Target', icon: '↔️', how: 'The cushion slides. It starts in the middle and heads right.' },
  finale: { name: 'Grand Finale', icon: '🌟', how: 'The golden cushion. Everything counts double!' },
};
export const PLAN = ['open', 'high', 'slide', 'finale'], SHORT_PLAN = ['open', 'finale'];
export const TIMES = { firstIntro: 7500, intro: 5000, firstAim: 50000, aim: 38000, allIn: 700, lead: 3600, after: 1500, result: 6500 };
export const MIN_POWER = 0.12;
export const TIMESUP_CLIP = [];       // no Time's up clip: the cannons go off right then

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const actOf = s => s.plan[Math.min(s.rd, s.rounds - 1)];
const isFinal = s => s.rd === s.rounds - 1;
const stat0 = () => ({ on: 0, bull: 0, wreck: 0, hoop: 0, miss: 0, got: 0 });
const world = s => ({ act: actOf(s), k: sizeOf(s.n), n: s.n });
// Where the aim starts until a player drags it: up and over, landing well short of the cushion.
export const startAim = c => ({ dx: +(0.26 * c.dir).toFixed(3), dy: 0.36 });

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'stunt', players: players.map(p => ({ pid: p.pid, name: p.name })), rd: 0, round: 0, scores: {}, stat: {}, seed: Math.floor(rnd() * 100000) };
  s.plan = opts.short ? [...SHORT_PLAN] : [...PLAN]; s.rounds = s.plan.length; s.props = [];
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); });
  s.order = s.players.map(p => [rnd(), p.pid]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
  intro(s, Date.now());
  return s;
}
function intro(s, now) {
  s.phase = 'site'; s.round++;   // never 'intro': the shell's Ready screen has that name
  s.deadline = now + (s.rd ? TIMES.intro : TIMES.firstIntro); s.go = null; s.res = null; s.lock = {}; s.own = {}; s.set = {}; s.mv = {}; s.hand = {}; s.slot = {};
  s.n = s.players.length; const r = rng(s.seed + s.rd * 31), k = sizeOf(s.n);
  if (!s.rd && s.n <= 5) s.props = [{ k: 'tramp', x: 27, y: 7, by: '' }, { k: 'drum', x: 73, y: 30, by: '' }];   // a small cast starts with something on the stage
  s.props = setOut(s.props, [], k, actOf(s));   // props in the new cushion's way are moved aside
  // Everybody to another cannon, on the other side more often than not. Three props each to pick from.
  const l = [...s.order.filter(pid => s.scores[pid] !== undefined && s.players.some(p => p.pid === pid)), ...s.players.map(p => p.pid).filter(pid => !s.order.includes(pid))];
  l.forEach((pid, i) => { const slot = (i + s.rd * (s.n === 3 ? 1 : 3)) % s.n, c = cannon(slot, s.n); s.slot[pid] = slot; const h = [...KINDS]; for (let j = h.length - 1; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [h[j], h[q]] = [h[q], h[j]]; } s.hand[pid] = h.slice(0, 3); const at = place(h[0], k, 24 + r() * 52, 9 + r() * 34, s.props, actOf(s)) || [50, 45]; s.mv[pid] = { k: h[0], x: at[0], y: at[1], ...startAim(c) }; });
}
function aim(s, now) { s.phase = 'aim'; s.round++; s.deadline = now + (s.rd ? TIMES.aim : TIMES.firstAim); }
// Curtain up: the new props go out, then every cannon goes off, worked out whole; the TV plays it (lead: the props, then 3, 2, 1).
function go(s, now) {
  const w = world(s), inIt = s.players.filter(p => s.slot[p.pid] !== undefined), r = rng(s.seed + s.rd * 77 + 5);
  const list = inIt.map(p => [r(), p.pid]).sort((a, b) => a[0] - b[0]).map(q => q[1]).map(pid => ({ k: s.mv[pid].k, x: s.mv[pid].x, y: s.mv[pid].y, by: pid }));
  const old = s.props.length, all = setOut(list, s.props, w.k, w.act), g = fly({ ...w, props: all, shots: inIt.map(p => ({ pid: p.pid, slot: s.slot[p.pid], dx: s.mv[p.pid].dx, dy: s.mv[p.pid].dy })) });
  s.go = { props: all, old, shots: inIt.map(p => [p.pid, s.slot[p.pid], +Math.atan2(s.mv[p.pid].dy, s.mv[p.pid].dx).toFixed(2)]), paths: g.paths, ev: g.ev, end: g.end, ms: g.ms };
  s.props = all.map((p, i) => ({ ...p, left: g.left[i] })).filter(p => p.left > 0);
  s.phase = 'go'; s.round++; s.deadline = now + TIMES.lead + g.ms + TIMES.after;
}
function score(s, now) {
  const x2 = isFinal(s) ? 2 : 1, rows = {}; s.players.forEach(p => { rows[p.pid] = { pid: p.pid, ring: '', hoops: 0, by: '', how: '', took: [], got: 0, in: false }; });
  for (const e of s.go.end) {
    const r = rows[e.pid], st = s.stat[e.pid]; if (!r) continue; r.in = true; r.ring = e.ring; r.hoops = e.hoops; r.got += worth(e) * x2; st.hoop += e.hoops; if (e.ring) st.on++; else st.miss++; if (e.ring === 'bull') st.bull++;
    if (e.by && rows[e.by]) { r.by = e.by; const i = s.go.shots.findIndex(q => q[0] === e.pid), last = s.go.ev.filter(q => q.i === i && q.by === e.by && q.k !== 'hoop').at(-1); r.how = last && !s.go.ev.some(q => q.k === 'bonk' && q.t > last.t && (q.i === i || q.j === i)) ? last.k : 'bonk'; rows[e.by].took.push(e.pid); rows[e.by].got += PTS.wreck * x2; s.stat[e.by].wreck++; }
  }
  for (const r of Object.values(rows)) { s.scores[r.pid] += r.got; s.stat[r.pid].got = Math.max(s.stat[r.pid].got, r.got); if (r.took.length > 1) (s.reel ||= []).push({ kind: 'wreck', pid: r.pid, who: r.took, got: r.got }); if (r.ring === 'bull') (s.reel ||= []).push({ kind: 'bull', pid: r.pid, hoops: r.hoops, act: SHOW[actOf(s)].name, got: r.got }); }
  if (s.reel) { const best = (k, by) => s.reel.filter(q => q.kind === k).sort(by)[0]; s.reel = [best('bull', (a, b) => b.got - a.got), best('wreck', (a, b) => b.who.length - a.who.length || b.got - a.got)].filter(Boolean); }
  s.res = Object.values(rows); s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'site') aim(s, now);
  else if (s.phase === 'aim') go(s, now);
  else if (s.phase === 'go') score(s, now);
  else if (s.phase === 'result') { s.rd++; if (s.rd >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else intro(s, now); }
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

// A phone's act: { type: 'move', n: the act it is for, k: which prop, x, y: where, dx, dy: the aim (length 1 is full power), lock }.
function setMove(s, pid, a) {
  if (s.phase !== 'aim' || s.slot[pid] === undefined || s.lock[pid] || a.n !== s.rd || !s.hand[pid].includes(a.k)) return false;
  let [x, y, dx, dy] = [a.x, a.y, a.dx, a.dy].map(Number); if (![x, y, dx, dy].every(Number.isFinite)) return false;
  const w = world(s), at = place(a.k, w.k, x, y, s.props, w.act), m = Math.hypot(dx, dy), c = cannon(s.slot[pid], s.n); if (!at || m < MIN_POWER) return false; if (m > 1) { dx /= m; dy /= m; }
  if (dx * c.dir < 0) dx = 0.01 * c.dir;   // nobody can be fired into the wings
  s.mv[pid] = { k: a.k, x: at[0], y: at[1], dx, dy }; s.own[pid] = 1; return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'undo' && s.phase === 'aim' && a.n === s.rd && s.lock[pid]) { delete s.lock[pid]; return s; }
  if (a?.type !== 'move' || !setMove(s, pid, a)) return s;
  if (a.lock) { s.lock[pid] = 1; if (s.players.every(p => s.lock[p.pid] || s.slot[p.pid] === undefined)) s.deadline = Math.min(s.deadline, now + TIMES.allIn); }
  return s;
}
// A move that isn't locked in yet changes nothing anybody can see, so it skips the full update.
export function liveAct(s, pid, a) { if (a?.type !== 'move' || a.lock) return false; setMove(s, pid, a); return true; }

export function endAwards(s) {
  if (s.rd < 2 && s.phase !== 'over') return [];
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[r[0].pid][k]; return n >= min && (!r[1] || s.stat[r[1].pid][k] < n) ? [r[0].name, n] : null; };
  let t; if ((t = top('wreck', 2))) out.push(['💥 Show Wrecker', t[0], `ruined ${t[1]} landings`]);
  if ((t = top('bull', 1))) out.push(['🎯 Dead Center', t[0], t[1] > 1 ? `hit the middle ${t[1]} times` : 'hit the very middle']);
  if ((t = top('hoop', 2))) out.push(['🔥 Playing With Fire', t[0], `flew through ${t[1]} rings of fire`]);
  if ((t = top('miss', 3))) out.push(['🩹 Floor Inspector', t[0], `missed the cushion ${t[1]} times`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  open: ['Welcome to the show. You are the cannonball.'], high: ['The cushion went up. So did the insurance.'], slide: ['Now the cushion moves. Good luck with that.'], finale: ['The grand finale. Everything counts double.'],
  aim: ['Put out a prop. Then point yourself at something soft.', 'Somebody is about to regret that trampoline.', 'Aim for the middle. Or for a friend.', 'One last prop. Make it a mean one.'],
  go: ['Curtain up!', 'Places, everybody!', 'Light the fuses!', 'Cannons ready!'],
  all: ['Nearly everybody landed it. How disappointing.', 'What a graceful cast. I hate it.'],
  some: ['The cushion is over there, for next time.', 'That was art. Painful, painful art.', 'Somebody fetch a mop.'],
  none: ['Nobody on the cushion. A perfect disaster.', 'Not one landing. The crowd loved it.'],
};
const mood = s => { const on = s.res.filter(r => r.ring).length, n = s.res.filter(r => r.in).length; return !on ? 'none' : on > n * 0.7 ? 'all' : 'some'; };
export function narration(s) {
  if (s.phase === 'site') return SAY[actOf(s)][0];
  if (s.phase === 'aim') return nth(SAY.aim, s.rd);
  if (s.phase === 'go') return nth(SAY.go, s.rd);
  if (s.phase === 'result') return nth(SAY[mood(s)], s.rd);
  if (s.phase === 'over') return topNames(s.players.map(p => ({ name: p.name, score: s.scores[p.pid] }))).length > 1 ? "It's a tie!" : 'We have a star!';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') { const f = SHOW[actOf(s)]; return { sound: 'join', wait: 300, title: f.name, sub: `${f.icon} Act ${s.rd + 1} of ${s.rounds}` }; }
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'result') return { sound: 'points', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Take a bow!', sub: winnerLine(s.players.map(p => ({ name: p.name, score: s.scores[p.pid] }))), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) {
  if (v.phase !== 'result') return [];
  return v.res.flatMap(r => (!r.in ? [] : r.ring === 'bull' || r.took.length > 1 ? [[r.name, 'wow', 1]] : r.got ? [[r.name, 'happy', 0]] : [[r.name, 'sad', 0]]));
}

// ---------- bots ----------
// A prop somewhere near the middle, then some shots in the head and an unsteady go at the best of them.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'aim' || v.lock || v.late) return null;
  const k = v.hand[Math.floor(rnd() * v.hand.length)], at = place(k, v.k, 22 + rnd() * 56, 9 + rnd() * 34, v.props, v.act) || [v.start[1], v.start[2]];
  const b = bestShot({ act: v.act, k: v.k, n: v.n, slot: v.slot, props: [...v.props, { k, x: at[0], y: at[1], by: v.me }] }, rnd, 18), a = b.a + (rnd() + rnd() - 1) * 0.2, p = Math.max(0.3, Math.min(1, b.p + (rnd() + rnd() - 1) * 0.14));
  return { type: 'move', n: v.rd, k, x: at[0], y: at[1], dx: Math.cos(a) * p * b.dir, dy: Math.sin(a) * p, lock: 1 };
}

// ---------- views ----------
export function tvView(s) {
  const act = actOf(s), f = SHOW[act];
  return {
    phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, act, name: f.name, how: f.how, final: isFinal(s), seed: s.seed, n: s.n, k: sizeOf(s.n), props: s.phase === 'go' ? [] : s.props,
    cast: s.players.map(p => ({ pid: p.pid, name: p.name, slot: s.slot[p.pid] ?? -1, ...(s.phase === 'aim' && s.lock[p.pid] ? { in: 1 } : {}) })),
    go: s.phase === 'go' ? s.go : null, ...(s.phase === 'result' ? { end: s.go.end, tx: +targetX(ACTS[act], s.go.ms / 1000).toFixed(2) } : {}),
    res: s.phase === 'result' ? s.res.map(r => ({ ...r, name: nameOf(s, r.pid), took: r.took.map(q => nameOf(s, q)), by: r.by ? nameOf(s, r.by) : '' })) : null,
    scores: s.players.map(p => ({ name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const act = actOf(s), f = SHOW[act], v = { phase: s.phase, rd: s.rd, of: s.rounds, act, final: isFinal(s), score: s.scores[pid], me: pid, key: s.seed + '.' + s.rd }, late = s.slot[pid] === undefined;
  if (late) v.late = 1;
  if (s.phase === 'site') Object.assign(v, { name: f.name, icon: f.icon, how: f.how, side: late ? 0 : cannon(s.slot[pid], s.n).dir });
  if (s.phase === 'aim' && !late) { const m = s.mv[pid], mv = [m.k, m.x, m.y, +m.dx.toFixed(3), +m.dy.toFixed(3)]; Object.assign(v, { n: s.n, k: sizeOf(s.n), slot: s.slot[pid], hand: s.hand[pid], props: s.props.map(({ k, x, y, left }) => ({ k, x, y, left: left || LIVES })), start: s.start?.[pid] || mv, lock: !!s.lock[pid], ...(s.lock[pid] ? { mv } : {}) }); }
  if (s.phase === 'go' && !late && !s.lock[pid]) v.auto = 1;
  if (s.phase === 'result') { const r = s.res.find(q => q.pid === pid); Object.assign(v, r?.in || r?.took.length ? { in: 1, ring: r.ring, hoops: r.hoops, by: r.by ? nameOf(s, r.by) : '', how: r.how, took: r.took.map(q => nameOf(s, q)), got: r.got } : { got: 0 }); }
  if (s.phase === 'over') { const l = s.players.map(p => ({ name: p.name, score: s.scores[p.pid] })), mine = s.scores[pid]; v.place = 1 + l.filter(p => p.score > mine).length; v.won = v.place === 1; v.tied = l.filter(p => p.score === mine).length > 1; v.winLine = winnerLine(l); v.stat = s.stat[pid]; }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'site') return { wait: true, calm: true };
  if (v.phase === 'aim') return v.late ? { wait: true, calm: true } : v.lock ? { wait: true, now: 'Ready. Waiting for the others.' } : { now: 'Put out a prop, then aim yourself.' };
  if (v.phase === 'go' || v.phase === 'result') return { wait: true, calm: true };
  return null;
}

// ---------- the TV ----------
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, fx: [], done: new Set(), shake: 0, e: 0, alive: null, hit: {}, head: '' };
const HOW = { tramp: 'trampoline', pies: 'wall of pies', fan: 'giant fan', drum: 'big drum', magnet: 'giant magnet', back: 'backfire cannon' };
// The story of the act in one line: the best thing that happened.
export function headline(v) {
  if (v.phase === 'site') return v.how;
  if (v.phase === 'aim') return 'Pick a prop, pick a spot, aim yourself!';
  if (v.phase === 'go') return v.final ? 'Everything counts double!' : 'Curtain up!';
  const r = v.res || [], a = [...r].sort((p, q) => q.took.length - p.took.length)[0], on = r.filter(q => q.ring), bull = on.filter(q => q.ring === 'bull');
  if (a?.took.length > 2) return `${a.name} wrecked ${a.took.length} landings!`;
  if (bull.length) return `${nameList(bull.map(q => q.name))} landed dead center!`;
  if (a?.took.length > 1) return `${a.name} wrecked ${nameList(a.took)}!`;
  if (on.length === 1) return `Only ${on[0].name} landed it!`;
  return on.length ? `${on.length} landed it!` : 'Nobody landed it!';
}
const headHtml = v => `<p class="sschip">Act ${v.rd} of ${v.of}${v.final ? ' · <em>double points</em>' : ''}</p><h2 class="sscall">${esc(headline(v))}</h2>`;
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
const panelKey = v => `${v.seed}.${v.cast.length}`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stop();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  const h = headHtml(v);
  el.innerHTML = `<div class="stage ssstage ${v.fresh ? 'enter' : ''}"><div class="panel sspanel" data-ss="${panelKey(v)}"><div class="sshall" id="sshall"></div><div class="sshead">${h}</div><div class="ssfaces" aria-hidden="true">${v.cast.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  E.head = h; if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'sscanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); E.fx = []; }
  el.querySelector('#sshall').append(E.cv); setView(v); loadArt(); if (!E.raf) E.raf = requestAnimationFrame(frame);
}
// One game keeps one canvas: only the words over it change.
export function keepTV(v, el) {
  const p = el.querySelector('.sspanel');
  if (v.fresh || v.phase === 'over' || !p || !E.cv?.isConnected || p.dataset.ss !== panelKey(v)) return false;
  const h = headHtml(v); if (E.head !== h) { E.head = h; p.querySelector('.sshead').innerHTML = h; }
  setView(v); return true;
}
function setView(v) {
  const key = `${v.seed}.${v.rd}.${v.phase}`;
  if (key !== E.key) { if (v.phase !== 'result') E.fx = []; if (v.phase === 'go') { E.done.clear(); E.e = 0; E.hit = {}; E.gone = new Set(); E.spin = {}; } E.key = key; E.t0 = performance.now(); }
  E.v = v;
}
function stop() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; }

// ---- art ----
const ART = {}; let BODY = null;
export function loadArt() {
  if (BODY !== null || typeof Image === 'undefined') return; BODY = 0;
  const at = n => new URL(`../../art/stunt/${n}?v=${REV}`, import.meta.url).href;
  for (const n of ['stage', 'props', 'cannon', 'pad', 'gold', 'puff', 'body', 'tint']) { const im = new Image(); im.onload = () => { ART[n] = im; E.bgKey = PH.bgKey = ''; if (PH.cv?.isConnected) { drawPad(); cards(); } }; im.src = at(n + '.webp'); }
  fetch(at('body.json')).then(r => r.json()).then(j => { BODY = j; }).catch(() => { BODY = null; });
}
// Every strip is redrawn once at the size it is shown, so a frame only copies pixels and never scales them.
const FIT = new Map();
function fit(id, im, cells, px) {
  const k = id + px, was = FIT.get(k); if (was) return was;
  const c = document.createElement('canvas'); c.width = cells * px; c.height = px; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, px);
  if (FIT.size > 60) FIT.clear(); FIT.set(k, c); return c;
}
function fitTo(id, im, w, h) { const k = id + w + 'x' + h; let c = FIT.get(k); if (c) return c; c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h); FIT.set(k, c); return c; }
const SHEETS = new Map();
function sheet(color, F) {
  if (!BODY || !ART.body || !ART.tint) return null;
  let c = SHEETS.get(color + F); if (c) return c;
  const w = F * BODY.poses.length, t = document.createElement('canvas'); t.width = w; t.height = F; const y = t.getContext('2d');
  y.drawImage(ART.tint, 0, 0, w, F); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, w, F);
  c = document.createElement('canvas'); c.width = w; c.height = F; const x = c.getContext('2d');
  x.drawImage(ART.body, 0, 0, w, F); x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(ART.body, 0, 0, w, F);
  if (SHEETS.size > 24) SHEETS.clear(); SHEETS.set(color + F, c); return c;
}
const PLAIN = ['#ff5f57', '#ffd84a', '#2f8cff', '#7be36b', '#c79bff', '#ff9b3d', '#26c6b0', '#ff5fb0'];
function faceFor(pid) {
  let a = E.A.get(pid); if (!a) { a = { pid, bob: (E.A.size * 1.7) % 6 }; E.A.set(pid, a); }
  const i = document.querySelector(`.ssfaces [data-pid="${CSS.escape(pid)}"]`); if (!i || (i.innerHTML && i.innerHTML === a.html)) return a;
  if (!i.innerHTML) {   // the sample round's players have no characters: a plain head in a colour of their own
    if (a.face || performance.now() - E.t0 < 300) return a;
    const c = a.face = document.createElement('canvas'), n = [...E.A.keys()].indexOf(pid); c.width = c.height = 128; const x = c.getContext('2d'); a.html = ''; a.color = PLAIN[n % PLAIN.length];
    x.fillStyle = PLAIN[(n + 3) % PLAIN.length]; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const q of [44, 84]) { x.beginPath(); x.arc(q, 54, 15, 0, 7); x.fill(); } x.fillStyle = INK; for (const q of [46, 82]) { x.beginPath(); x.arc(q, 55, 7, 0, 7); x.fill(); } x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = INK; x.beginPath(); x.arc(64, 74, 18, 0.4, 2.74); x.stroke();
    return a;
  }
  a.html = i.innerHTML; a.color = i.style.getPropertyValue('--pc') || '#ffd84a';
  const img = i.querySelector('img'), svg = i.querySelector('svg'), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (img || svg) { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 128, 128); a.face = c; }; im.src = img ? img.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"')); }
  else { x.font = '100px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 64, 70); a.face = c; }
  return a;
}
const TAGS = new Map(), INK = '#1a1030', AMBER = '#ffd24a', HOT = '#ff9a6b';
function tag(text, px, fill = '#fff') {
  const k = text + '|' + px + '|' + fill; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px Outfit, system-ui, sans-serif`; x.font = font;
  const lw = Math.ceil(px * 0.24); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = INK; x.fillStyle = fill;
  x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
  if (TAGS.size > 400) TAGS.clear(); TAGS.set(k, c); return c;
}
const ease = q => 1 - (1 - q) ** 3, clamp = q => Math.max(0, Math.min(1, q)), back = q => 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2;
const put = (x, c, cx, cy, k = 1, al = 1) => { if (al <= 0 || k <= 0) return; x.globalAlpha = al; x.drawImage(c, cx - (c.width * k) / 2, cy - (c.height * k) / 2, c.width * k, c.height * k); x.globalAlpha = 1; };
const short = (n, m = 9) => (n.length > m ? n.slice(0, m - 1) + '…' : n);
let mod = null; const snd = n => { if (mod) { try { mod.play(n); } catch {} } else import('../sfx.js').then(m => { mod = m; m.play(n); }).catch(() => {}); };
const SMACK = ['noise-punch', 'splat', 'noise-squelch'], NOISE = { tramp: ['noise-boing'], drum: ['noise-boing', 'noise-punch'], pies: ['splat', 'noise-squelch'], back: ['pop'], fire: ['boom'], fan: ['whoosh'], magnet: ['ding'], hoop: ['safe'], land: ['pop'], floor: ['noise-punch', 'noise-squelch'] };

// One prop, a CELL of 16 units, middle at (X, Y). U: pixels a unit.
const CELL = 16;
function propOn(x, kind, X, Y, U, k, grow = 1) {
  const i = KINDS.indexOf(kind), px = Math.round(CELL * k * U); if (ART.props) { const im = fit('props', ART.props, KINDS.length, px), d = px * grow; x.drawImage(im, i * px, 0, px, px, X - d / 2, Y - d / 2, d, d); return; }
  x.fillStyle = AMBER; x.fillRect(X - PROPS[kind].hw * k * U, Y - PROPS[kind].hh * k * U, PROPS[kind].hw * 2 * k * U, PROPS[kind].hh * 2 * k * U);
}
// The cushion with its middle at tx: the picture is 26 units wide and stretched to fit, on two poles (or wheels when it slides).
function padOn(x, act, n, tx, U, h, k = 1) {
  const T = ACTS[act], w = wide(act, n), im = act === 'finale' ? ART.gold : ART.pad, top = h - T.y * U, wd = (w * 2 + 0.6) * U, hh = 5.25 * U;
  if (T.y > 11) { x.fillStyle = '#55407f'; for (const q of [-0.62, 0.62]) x.fillRect((tx + q * w) * U - U * 0.55, top + U * 2.4, U * 1.1, (T.y - FLOOR - 2.4) * U); x.fillStyle = '#c98f2a'; for (const q of [-0.62, 0.62]) { x.beginPath(); x.arc((tx + q * w) * U, h - (FLOOR + (T.amp ? 0.9 : 0.3)) * U, U * (T.amp ? 1.3 : 0.9), 0, 7); x.fill(); } }
  if (im) { const c = fitTo(act === 'finale' ? 'gold' : 'pad', im, Math.round(wd), Math.round(hh)); x.drawImage(c, Math.round(tx * U - wd / 2), top - hh * 0.19 * k, c.width, hh * k); } else { x.fillStyle = '#ff2f4e'; x.fillRect(tx * U - wd / 2, top, wd, THICK * U); }
}
const gapOf = n => { const m = Math.ceil(n / 2); return m < 2 ? 14 : cannon(2, n).y - cannon(0, n).y; };
export const barrel = n => Math.min(0.95, gapOf(n) / 6.6);   // how big the cannons are: they have to stack
function cannonOn(x, slot, n, an, U, h, kick = 0) {
  const c = cannon(slot, n), q = barrel(n), px = Math.round(CELL * q * U), X = c.x * U, Y = h - c.y * U; if (!ART.cannon) return;
  const im = fit('cannon', ART.cannon, 2, px); x.save(); x.translate(X, Y); x.scale(c.dir, 1); x.save(); x.rotate(c.dir > 0 ? -an : an - Math.PI); x.drawImage(im, 0, 0, px, px, -px / 2 - kick * U * 1.4, -px / 2, px, px); x.restore();
  if (gapOf(n) > 9) x.drawImage(im, px, 0, px, px, -px / 2, -px / 2, px, px); x.restore();
}
// What stands still: the theatre, the ropes, the shelves under the cannons and the props that aren't being hit.
function shelves(x, n, U, h) { const q = barrel(n); for (let i = 0; i < n; i++) { const c = cannon(i, n), y = c.y - (gapOf(n) > 9 ? 5.5 : 2.9) * q, X = c.dir > 0 ? 0 : (W - 11.5) * U; x.fillStyle = '#5b2f16'; x.fillRect(X, h - y * U, 11.5 * U, U * 0.8); x.fillStyle = '#e0a03a'; x.fillRect(X, h - y * U, 11.5 * U, U * 0.22); } }
function ropes(x, p, k, U, h) { const q = PROPS[p.k], y = p.y + q.hh * k; if (p.y - q.hh * k < FLOOR + 1.5) return; x.strokeStyle = '#d9b77a88'; x.lineWidth = Math.max(1, U * 0.16); x.beginPath(); const e = q.hw * k * (p.k === 'tramp' || p.k === 'fan' ? 0.85 : 0); for (const s of e ? [-e, e] : [0]) { x.moveTo((p.x + s) * U, h - (e ? p.y : y - 0.6) * U); x.lineTo((p.x + s * 0.8) * U, h - 50.5 * U); } x.stroke(); }
function still(v, props, w, h, U) {
  const key = `${w}x${h}.${v.n}.${props.map(p => p.k + p.x + ',' + p.y).join()}.${Object.keys(ART).length}`; if (E.bgKey === key) return E.bg;
  const c = E.bg || (E.bg = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d', { alpha: false }); x.imageSmoothingQuality = 'high';
  x.fillStyle = '#17123c'; x.fillRect(0, 0, w, h); if (ART.stage) x.drawImage(fitTo('stage', ART.stage, w, Math.round(H * U)), 0, Math.round(h - H * U));   // redrawn whenever a prop is hit, so it is scaled only once
  for (const p of props) ropes(x, p, v.k, U, h); shelves(x, v.n, U, h); for (const p of props) propOn(x, p.k, p.x * U, h - p.y * U, U, v.k);
  E.bgKey = key; return c;
}
// A place along a flight, `t` seconds after the bang (30 points a second, tenths of a unit).
const along = (pts, t) => { const n = pts.length / 2, k = Math.max(0, Math.min(n - 1, t * 30)), j = Math.floor(k), m = Math.min(n - 1, j + 1), q = k - j; return [(pts[j * 2] + (pts[m * 2] - pts[j * 2]) * q) / 10, (pts[j * 2 + 1] + (pts[m * 2 + 1] - pts[j * 2 + 1]) * q) / 10]; };
// One person: the suit in their colour with their own character on top. an: how far it is turned (0 upright; for 'fly', the way they go).
function personOn(x, a, pose, X, Y, U, k, an, flip = 1) {
  const F = Math.round(BODYW * k * U), Sh = sheet(a.color || '#ffd84a', F), i = BODY ? Math.max(0, BODY.poses.indexOf(pose)) : 0, hd = BODY ? BODY.head[i] : [0, 0], z = F / 10, hs = Math.round(F * 0.44);
  x.save(); x.translate(X, Y); x.scale(flip, 1); x.rotate(an); if (Sh) x.drawImage(Sh, i * F, 0, F, F, -F / 2, -F / 2, F, F);
  if (a.face) { x.translate(hd[0] * z, -hd[1] * z); x.rotate(-an * (pose === 'fly' ? 1 : 0)); x.scale(flip, 1); x.drawImage(fit(a.pid + a.html.length + a.color, a.face, 1, hs), -hs / 2, -hs / 2); } x.restore();
}
const BODYW = 11.6;

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const lite = document.body.classList.contains('lite'), cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (lite ? 800 : 1100) / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  const el = Math.max(0, (t - E.t0) / 1000), G = v.phase === 'go' ? v.go : null; if (!G && el > 1.5 && t - (E.drew || 0) < 30) return;   // calm outside the flights: every other frame is plenty
  E.drew = t; const x = E.ctx, ts = t / 1000, U = w / W, lead = TIMES.lead / 1000, T0 = G ? el - lead : -9, T = ACTS[v.act], who = i => v.cast.find(q => q.pid === G.shots[i]?.[0]), X = q => q * U, Y = q => h - q * U;
  const nameTag = Math.round(Math.max(h * 0.026, h * 0.034 * v.k));

  if (G) {
    while (E.e < G.ev.length && G.ev[E.e].t <= T0) {
      const e = G.ev[E.e++], me = who(e.i); if (e.p !== undefined) { E.hit[e.p] = t; if (e.gone) { E.gone.add(e.p); const p = G.props[e.p]; E.fx.push({ k: 'puff', x: p.x, y: p.y, t0: t, big: 1.2 }); } }
      if (e.k !== 'hoop' && e.k !== 'land') (E.spin[e.i] ||= { a: 0 }).on = 1; if (e.k === 'bonk') (E.spin[e.j] ||= { a: 0 }).on = 1;
      const word = { bonk: 'BONK!', pies: 'SPLAT!', tramp: 'BOING!', drum: 'BOING!', fire: 'BACKFIRE!', hoop: `+${PTS.hoop * (v.final ? 2 : 1)}` }[e.k] || ''; if (e.k !== 'land' && e.k !== 'back' && !(e.k === 'floor' && v.n > 8)) E.fx.push({ k: e.k, x: e.x, y: e.y, t0: t, word, big: e.k === 'bonk' || e.k === 'pies' ? 1 : e.k === 'fire' ? 1.1 : 0.6, hot: e.k === 'hoop' });
      if (e.k === 'bonk' || e.k === 'fire') E.shake = Math.min(1, E.shake + 0.4);
      if (NOISE[e.k] || e.k === 'bonk') if (t - (E.thud || 0) > 80) { E.thud = t; const l = NOISE[e.k] || SMACK; snd(l[E.e % l.length]); }
    }
    if (el > 0.25 && !E.done.has('props')) { E.done.add('props'); snd('whoosh'); }
    const c = 3 - Math.floor((el - 1.8) / 0.6); if (T0 < 0 && el >= 1.8 && c >= 1 && !E.done.has('c' + c)) { E.done.add('c' + c); snd('tick'); }
    if (T0 >= 0 && !E.done.has('bang')) { E.done.add('bang'); snd('boom'); E.shake = 1; G.shots.forEach(q => { const z = cannon(q[1], v.n), d = 5.4 * barrel(v.n); E.fx.push({ k: 'puff', x: z.x + Math.cos(q[2]) * d, y: z.y + Math.sin(q[2]) * d, t0: t, big: 1 }); }); }
    if (T0 * 1000 >= G.ms + 250 && !E.done.has('end')) { E.done.add('end'); const on = G.end.filter(e => e.ring).length; snd(on > G.end.length / 2 ? 'cheer' : on ? 'laugh' : 'crowd-aww'); }
  }
  E.shake *= 0.87; const sh = E.shake > 0.03 ? E.shake * h * 0.008 : 0; x.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh : 0, sh ? Math.cos(t * 0.11) * sh : 0);
  const pop = G && el < 1.7, stand = G ? G.props.filter((p, i) => !E.gone.has(i) && !(E.hit[i] && t - E.hit[i] < 300) && !(pop && i >= G.old)) : v.props;
  x.drawImage(still(v, stand, w, h, U), 0, 0);

  // The cushion: still until the cannons go off, except in the moving act, where it shows its way beforehand.
  const tx = G ? targetX(T, Math.max(0, Math.min(T0, G.ms / 1000))) : v.phase === 'result' ? v.tx : v.phase === 'aim' || v.phase === 'site' ? targetX(T, el) : T.x; padOn(x, v.act, v.n, tx, U, h);
  if (G) G.props.forEach((p, i) => {   // props being hit jump; new ones pop up one after the other, with their owner's name
    if (pop && i >= G.old) { const q = clamp((el - 0.2 - (i - G.old) * Math.min(0.09, 0.8 / v.n)) / 0.28); if (q > 0) { propOn(x, p.k, X(p.x), Y(p.y), U, v.k, back(q)); } }
    else if (E.hit[i] && t - E.hit[i] < 300 && !E.gone.has(i)) propOn(x, p.k, X(p.x), Y(p.y), U, v.k, 1 + 0.28 * Math.sin(((t - E.hit[i]) / 300) * Math.PI));
    if (i >= G.old && T0 < 0 && el > 0.6) { const me = v.cast.find(q => q.pid === p.by); if (me) put(x, tag(short(me.name), nameTag, AMBER), X(p.x), Y(p.y - (PROPS[p.k].hh + 1.4) * v.k), 1, clamp((-T0) * 4)); }
  });
  if (!lite) for (const [i, p] of (G ? G.props : v.props).entries()) { if (G && (E.gone.has(i) || (pop && i >= G.old))) continue;   // moving air over fans, pull lines round magnets
    if (p.k === 'fan') { x.strokeStyle = '#bff2ff'; x.lineWidth = U * 0.28; x.lineCap = 'round'; for (let j = 0; j < 4; j++) { const q = (ts * 1.3 + j * 0.27) % 1, a = X(p.x + (j - 1.5) * 1.9 * v.k), b = Y(p.y + (2 + q * (ZONE.fan - 4)) * v.k); x.globalAlpha = 0.55 * (1 - q); x.beginPath(); x.moveTo(a, b); x.lineTo(a, b - U * 2.2); x.stroke(); } x.globalAlpha = 1; }
    if (p.k === 'magnet') { const q = 1 - ((ts * 0.8) % 1); x.strokeStyle = '#ff9db0'; x.lineWidth = U * 0.3; x.globalAlpha = 0.5 * (1 - q); x.beginPath(); x.arc(X(p.x), Y(p.y), (3 + q * (ZONE.magnet - 4)) * v.k * U, 0, 7); x.stroke(); x.globalAlpha = 1; } }

  // People.
  const tags = [], over = [], cs = v.cast.filter(q => q.slot >= 0), bs = barrel(v.n), flying = G && T0 >= 0;
  const neutral = c => (c.dir > 0 ? 0.75 : Math.PI - 0.75);
  for (const m of cs) {
    const a = faceFor(m.pid), c = cannon(m.slot, v.n), i = G ? G.shots.findIndex(q => q[0] === m.pid) : -1, r = v.res?.find(q => q.pid === m.pid), e = v.end?.find(q => q.pid === m.pid);
    if (flying && i >= 0) {
      const p = G.paths[i], tt = Math.min(T0, G.ms / 1000), [px, py] = along(p, tt), [qx, qy] = along(p, Math.max(0, tt - 0.05)), vx = px - qx, vy = py - qy, sp = Math.hypot(vx, vy) / 0.05, z = (E.spin[i] ||= { a: 0 });
      const held = G.ev.find(q => q.i === i && q.k === 'back' && tt >= q.t && tt < q.t + 0.55); if (held) continue;
      const on = py > T.y && Math.abs(px - targetX(T, tt)) < wide(v.act, v.n) + RAD, carry = on && T.amp ? targetX(T, tt) - targetX(T, Math.max(0, tt - 0.05)) : 0, down = Math.hypot(vx - carry, vy) / 0.05 < 1.8 && tt > 0.5; let pose = 'fly', an = -Math.atan2(vy, Math.abs(vx) || 0.001), fl = vx < 0 ? -1 : 1;
      if (down) { pose = on && py < T.y + RAD * 4 ? 'cheer' : 'flop'; an = 0; } else if (z.on || sp < 6) { pose = 'tumble'; z.a += Math.min(0.32, sp * 0.0055) * (vx < 0 ? -1 : 1); an = z.a; fl = 1; }
      if (!down && !lite && sp > 12) { x.strokeStyle = a.color || AMBER; x.lineCap = 'round'; for (let j = 4; j > 0; j--) { const A = along(p, Math.max(0, tt - j * 0.05)), B = along(p, Math.max(0, tt - (j - 1) * 0.05)); x.globalAlpha = 0.5 - j * 0.1; x.lineWidth = RAD * v.k * U * (1.5 - j * 0.25); x.beginPath(); x.moveTo(X(A[0]), Y(A[1])); x.lineTo(X(B[0]), Y(B[1])); x.stroke(); } x.globalAlpha = 1; }
      if (py > H - 3) { x.fillStyle = a.color || AMBER; x.strokeStyle = INK; x.lineWidth = U * 0.25; x.beginPath(); x.moveTo(X(px), h * 0.13); x.lineTo(X(px) - U * 1.3, h * 0.13 + U * 2.4); x.lineTo(X(px) + U * 1.3, h * 0.13 + U * 2.4); x.closePath(); x.stroke(); x.fill(); }
      else personOn(x, a, pose, X(px), Y(py), U, v.k, an, fl);
      if (py < H - 3) tags.push([short(m.name), X(px), Y(py - RAD * v.k * 1.25)]);
    } else if (e) { const on = !!e.ring, hop = r?.got && on ? Math.abs(Math.sin(ts * 6 + a.bob)) * 0.9 : 0; personOn(x, a, on ? 'cheer' : 'flop', X(e.x), Y(e.y + hop), U, v.k, 0, 1); tags.push([short(m.name), X(e.x), Y(e.y - RAD * v.k * 1.25)]); over.push({ r, X: X(e.x), Y: Y(e.y + RAD * v.k * 1.7 + 1) }); }
    else {   // in the cannon: a head looking out, and the barrel only swings round to the real aim on 3, 2, 1
      const q = G ? ease(clamp((el - 1.8) / 0.7)) : 0, an = neutral(c) + (G && i >= 0 ? (G.shots[i][2] - neutral(c)) * q : Math.sin(ts * 0.8 + a.bob) * 0.05), d = (5.9 + Math.sin(ts * 2 + a.bob) * 0.15) * bs - (G ? ease(clamp((el - 2.8) / 0.5)) * 3 * bs : 0), hs = Math.round(5.6 * bs * U);
      if (a.face) x.drawImage(fit(a.pid + a.html.length + a.color, a.face, 1, hs), Math.round(X(c.x + Math.cos(an) * d) - hs / 2), Math.round(Y(c.y + Math.sin(an) * d) - hs / 2)); m.an = an;
      tags.push([short(m.name), X(c.x + c.dir * 1.2), Y(c.y - 3.1 * bs)]); if (m.in) over.push({ in: 1, X: X(c.x + Math.cos(an) * 9 * bs), Y: Y(c.y + Math.sin(an) * 9 * bs) });
    }
  }
  for (const m of cs) { const c = cannon(m.slot, v.n), i = G ? G.shots.findIndex(q => q[0] === m.pid) : -1, an = flying && i >= 0 ? G.shots[i][2] : v.phase === 'result' ? neutral(c) : m.an ?? neutral(c); cannonOn(x, m.slot, v.n, an, U, h, flying ? clamp(1 - T0 / 0.35) : 0); if (G && T0 < 0 && el > 2.2 && !lite) { const s = 0.5 + 0.5 * Math.sin(t * 0.05 + m.slot); x.fillStyle = s > 0.5 ? '#fff3b0' : '#ff9b3d'; x.beginPath(); x.arc(X(c.x - Math.cos(an) * 5 * bs), Y(c.y - Math.sin(an) * 5 * bs), U * (0.5 + s * 0.6), 0, 7); x.fill(); } }
  const spots = []; for (const [s, a, b] of tags) { let y = b; while (spots.some(q => Math.abs(q[0] - a) < nameTag * 2.8 && Math.abs(q[1] - y) < nameTag * 0.95)) y += nameTag * 0.95; y = Math.min(y, h - nameTag * 0.7); spots.push([a, y]); const c = tag(s, nameTag); put(x, c, Math.max(c.width / 2, Math.min(w - c.width / 2, a)), y); }

  // Smoke, cream and the words over them.
  E.fx = E.fx.filter(e => t - e.t0 < 800);
  for (const e of E.fx) {
    const q = (t - e.t0) / 800, a = X(e.x), b = Y(e.y); if (!e.hot && ART.puff) { const S = U * (v.n > 8 ? 8.5 : 11) * v.k * e.big * (0.45 + 0.75 * ease(q)); x.globalAlpha = 0.92 * (1 - q); x.drawImage(fitTo('puff', ART.puff, 96, 96), a - S / 2, b - S / 2, S, S); x.globalAlpha = 1; }
    if (e.word) put(x, tag(e.word, Math.round(h * (e.hot ? 0.055 : 0.04)), e.hot ? '#ff9b3d' : AMBER), a, b - U * (3.5 + 4 * q), 0.6 + 0.4 * ease(clamp(q * 4)), 1 - q ** 3);
  }
  // The points, and who did it to whom.
  const said = [], bg = Math.round(h * 0.052);
  for (const p of over) {
    if (p.in) { put(x, tag('✓', bg, '#7bf08a'), p.X, p.Y); continue; } if (!p.r) continue;
    const q = ease(clamp((el - 0.3) / 0.35)), l = [p.r.got ? tag('+' + p.r.got, bg, AMBER) : null, p.r.by ? tag('💥 ' + short(p.r.by), Math.round(h * 0.032), HOT) : null].filter(Boolean); let y = p.Y;
    while (l.length && said.some(a => Math.abs(a[0] - p.X) < bg * 2.4 && Math.abs(a[1] - y) < bg * 0.9)) y -= bg * 0.3;
    l.reverse().forEach((c, i) => { said.push([p.X, y - i * bg * 0.85]); put(x, c, Math.max(c.width / 2, Math.min(w - c.width / 2, p.X)), y - i * bg * 0.85, 0.4 + 0.6 * q, q); });
  }
  if (G && T0 < 0.45 && el >= 1.8) { const c = 3 - Math.floor((el - 1.8) / 0.6), q = ((el - 1.8) % 0.6) / 0.6; if (T0 >= 0) put(x, tag('FIRE!', Math.round(h * 0.17), AMBER), w / 2, h * 0.42, 0.8 + T0, 1 - T0 / 0.45); else if (c >= 1) put(x, tag(String(c), Math.round(h * 0.2)), w / 2, h * 0.42, 1.25 - 0.3 * ease(q), q > 0.8 ? (1 - q) * 5 : 1); }
}

// ---------- the phone ----------
// The whole stage, small. First your prop: pick one of three, tap or drag it where you want it. Then yourself: drag
// anywhere, and which way and how far is how you are fired. The dotted line is the first part of the flight, over the props
// you know about; what the others are putting out, nobody knows.
const PH = { key: '', v: null, cv: null, step: 'prop', p: null, aim: null, send: null, faces: {}, down: null };
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🎪 Watch the show</h2><p class="say">You are watching this game.</p>'; return; }
  let h = `<p class="kidscore ssscore">⭐ ${v.score}<small>${v.phase === 'over' ? 'Stunt Show' : `Act ${v.rd + 1} of ${v.of}${v.final ? ' · double points' : ''}`}</small></p>`;
  if (v.phase === 'site') h += `<div class="huntbig ready">${v.icon}<b>${esc(v.name)}</b></div><p class="say center">${esc(v.how)}</p>${v.side ? `<p class="say center">Your cannon is on the ${v.side > 0 ? 'left' : 'right'}.</p>` : ''}`;
  else if (v.phase === 'aim' && !v.late) h += `<div class="sspad" id="sspad" data-grow data-key="${esc(v.key)}"></div><p class="say center sssay" id="sssay"></p><div class="sscards" id="sscards" role="group" aria-label="Pick a prop"></div><div class="row ssrow" id="ssrow"></div>`;
  else if (v.phase === 'aim' || (v.phase === 'go' && v.late)) h += '<div class="huntbig">🎪<b>You go on in the next act</b></div><p class="say center">Watch the TV.</p>';
  else if (v.phase === 'go') h += `<div class="huntbig">💥<b>There you go!</b></div><p class="say center">${v.auto ? 'Time was up, so you went as you were.' : 'Watch the TV.'}</p>`;
  else if (v.phase === 'result') h += resultCard(v);
  else if (v.phase === 'over') h += `<h2 class="${v.won ? 'win' : ''}">${v.won ? (v.tied ? '🏆 Tied for first!' : '🏆 Star of the show!') : '🎪 Take a bow!'}</h2>${v.won && !v.tied ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">You landed it ${v.stat.on} time${v.stat.on === 1 ? '' : 's'} and wrecked ${v.stat.wreck} landing${v.stat.wreck === 1 ? '' : 's'}.</p>`;
  el.innerHTML = h;
  if (v.phase !== 'aim' || v.late) return;
  loadArt(); if (PH.key !== v.key) { PH.key = v.key; PH.step = 'prop'; PH.moved = PH.touched = false; PH.down = null; PH.p = v.start.slice(0, 3); PH.aim = v.start.slice(3); }
  if (v.mv) { PH.p = v.mv.slice(0, 3); PH.aim = v.mv.slice(3); PH.step = 'aim'; }
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'ssphcanvas'; bind(PH.cv); if ('ResizeObserver' in window) new ResizeObserver(() => drawPad()).observe(PH.cv); }
  el.querySelector('#sspad').append(PH.cv); controls(el); requestAnimationFrame(drawPad);
}
// During one act the pad stays put, so a thumb on it is never cut off by a redraw.
export function patchPhone(v, panel, send) {
  if (!PH.cv?.isConnected || v.phase !== 'aim' || v.late || panel.querySelector('#sspad')?.dataset.key !== v.key || !!v.lock !== !!PH.v?.lock) return false;
  PH.send = send; PH.v = v; controls(panel); drawPad(); return true;
}
function resultCard(v) {
  if (!v.in) return payCard(v.key, 'You go on in the next act', 0, false, '');
  const took = v.took.length ? `You wrecked ${v.took.length > 2 ? `${v.took.length} landings` : `${nameList(v.took)}`}!` : '', fire = v.hoops ? (v.hoops > 1 ? `${v.hoops} rings of fire.` : 'Through a ring of fire.') : '', them = v.by ? `${v.by}${v.how === 'bonk' ? ' bonked you off course' : `'s ${HOW[v.how] || 'prop'} got you`}.` : '';
  const head = v.ring ? { bull: 'Dead center!', mid: 'On the cushion!', edge: 'Just made it!' }[v.ring] : v.got ? (took || 'Through the fire!') : 'You missed the cushion';
  return payCard(v.key, head, v.got, !!v.got, [v.ring || !v.got ? took : '', head === 'Through the fire!' ? '' : fire, them].filter(Boolean).slice(0, 2).join(' ') || (v.ring ? '' : 'All your own work.'));
}
const move = lock => { const [k, x, y] = PH.p, [dx, dy] = PH.aim; PH.send({ type: 'move', n: PH.v.rd, k, x, y, dx: +dx.toFixed(3), dy: +dy.toFixed(3), ...(lock ? { lock: 1 } : {}) }); };
function cards() { document.querySelectorAll('.sscards canvas').forEach(c => { const x = c.getContext('2d'); if (!ART.props) return; const n = KINDS.length, i = KINDS.indexOf(c.dataset.k), s = ART.props.height; x.clearRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; const z = c.dataset.k === 'pies' ? 0.06 : 0.12; x.drawImage(ART.props, (i + z) * s, z * s, s * (1 - 2 * z), s * (1 - 2 * z), 0, 0, c.width, c.height); void n; }); }
function controls(el) {
  const v = PH.v, row = el.querySelector('#ssrow'), hand = el.querySelector('#sscards'), say = el.querySelector('#sssay'); if (!row) return;
  const set = (box, html, on) => { if (box.dataset.h === html) return false; box.dataset.h = html; box.innerHTML = html; box.querySelectorAll('button').forEach(b => (b.onclick = () => on(b))); return true; };
  const words = (stat, on, t) => { const html = `<b class="ssstat${on ? ' in' : ''}">${stat}</b><span>${t}</span>`; if (say.dataset.h !== html) { say.dataset.h = html; say.innerHTML = html; } };
  const prop = PH.step === 'prop' && !v.lock; hand.hidden = !prop;
  if (set(hand, v.hand.map(k => `<button class="btn ghost sscard${PH.p[0] === k ? ' on' : ''}" data-ssk="${k}" aria-pressed="${PH.p[0] === k}"><canvas width="112" height="112" data-k="${k}"></canvas>${PROPS[k].name}</button>`).join(''), b => { const k = b.dataset.ssk, at = place(k, v.k, PH.p[1], PH.p[2], v.props, v.act); if (!at) return; PH.p = [k, ...at]; controls(el); drawPad(); move(); })) cards();
  set(row, v.lock ? '<button class="btn ghost" data-ss="undo">Change something</button>' : prop ? '<button class="btn" data-ss="next">Next: aim yourself</button>' : '<button class="btn ghost" data-ss="back">Move my prop</button><button class="btn" data-ss="lock" data-autolock>Ready!</button>', b => {
    const q = b.dataset.ss; if (q === 'undo') return PH.send({ type: 'undo', n: PH.v.rd }); if (q === 'lock') return move(true); PH.step = q === 'next' ? 'aim' : 'prop'; if (q === 'next') move(); controls(el); drawPad(); });
  if (v.lock) return words('✓ Ready to fire', true, 'Waiting for the others.');
  if (prop) return words('1. Your prop', false, PH.moved ? PROPS[PH.p[0]].how : 'Pick one, then tap or drag it into place. Nobody can see it yet.');
  words('2. Yourself', false, !PH.touched ? 'Drag to aim. Further is harder.' : v.act === 'slide' ? 'The cushion starts in the middle and slides right.' : 'Watch out for props you can\'t see yet.');
}
const geo = cv => { const W0 = cv.clientWidth, H0 = cv.clientHeight, U = Math.min(W0 / W, H0 / H), ox = (W0 - W * U) / 2, oy = H0 - Math.max(0, (H0 - H * U) * 0.35); return { W0, H0, U, ox, X: q => ox + q * U, Y: q => oy - q * U, ux: q => (q - ox) / U, uy: q => (oy - q) / U }; };
const full = cv => Math.min(150, cv.clientWidth * 0.4);   // this long a drag is full power
const turn = (dx, dy) => { const d = cannon(PH.v.slot, PH.v.n).dir, m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; } return [dx * d < 0 ? 0.01 * d : dx, dy]; };
function bind(cv) {
  cv.addEventListener('pointerdown', e => { const v = PH.v; if (!v || v.lock || v.phase !== 'aim') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} PH.down = { id: e.pointerId, x: e.clientX, y: e.clientY, p: [...PH.p] }; });
  const ui = () => controls(cv.closest('#sspad').parentElement);
  const spot = (x, y) => { const v = PH.v, at = place(PH.p[0], v.k, x, y, v.props, v.act); if (at) PH.p = [PH.p[0], ...at]; const first = !PH.moved; PH.moved = true; drawPad(); if (first) ui(); };
  cv.addEventListener('pointermove', e => {
    const d = PH.down, v = PH.v; if (!d || d.id !== e.pointerId || v.lock || v.phase !== 'aim') return; const mx = e.clientX - d.x, my = e.clientY - d.y; if (!d.moved && Math.hypot(mx, my) < 6) return; const g = geo(cv);
    if (PH.step === 'prop') { d.moved = 1; return spot(d.p[1] + mx / g.U, d.p[2] - my / g.U); }
    const a = mx / full(cv), b = -my / full(cv); if (Math.hypot(a, b) < MIN_POWER) return; const first = !PH.touched; PH.touched = true; PH.aim = turn(a, b); d.moved = 1; drawPad(); if (first) ui();
  });
  const up = e => { const d = PH.down, v = PH.v; if (!d || d.id !== e.pointerId) return; PH.down = null; if (v.lock || v.phase !== 'aim') return;
    if (!d.moved && e.type === 'pointerup') { const b = cv.getBoundingClientRect(), g = geo(cv), x = e.clientX - b.left, y = e.clientY - b.top; d.moved = 1;
      if (PH.step === 'prop') spot(g.ux(x), g.uy(y)); else { const c = cannon(v.slot, v.n), a = (x - g.X(c.x)) / full(cv), q = (g.Y(c.y) - y) / full(cv); if (Math.hypot(a, q) < MIN_POWER) return; PH.touched = true; PH.aim = turn(a, q); drawPad(); ui(); } }   // a tap: fired toward that spot, harder the further it is
    if (d.moved) move(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
}
function phFace(f) {
  if (!f) return null; if (PH.faces[f] !== undefined) return PH.faces[f]; PH.faces[f] = null;
  if (f[0] === '~') { const im = new Image(); im.onload = () => { PH.faces[f] = im; drawPad(); }; im.src = avatarUrl(+f.slice(1)); }
  return null;
}
const write = (x, s, X, Y, px, fill) => { x.font = `800 ${px}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 3.5; x.strokeStyle = INK; x.fillStyle = fill; x.strokeText(s, X, Y); x.fillText(s, X, Y); };
let padRaf = 0; const padLoop = () => { if (!padRaf) padRaf = setTimeout(() => { padRaf = 0; drawPad(); }, 40); };
// The theatre, the cushion and the props everybody knows: painted once an act.
function padBack(v, g, dpr) {
  const key = `${v.key}.${g.W0}x${g.H0}.${Object.keys(ART).length}`; if (PH.bgKey === key) return PH.bg; const c = PH.bg || document.createElement('canvas'); c.width = Math.round(g.W0 * dpr); c.height = Math.round(g.H0 * dpr);
  const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingQuality = 'high'; const h = g.Y(0), U = g.U; x.fillStyle = '#8f1029'; x.fillRect(0, 0, g.W0, g.H0); x.fillStyle = '#2a1238'; x.fillRect(0, h - U, g.W0, g.H0); if (ART.stage) x.drawImage(ART.stage, g.ox, h - H * U, W * U, H * U);
  x.save(); x.translate(g.ox, 0); shelves(x, v.n, U, h); for (const p of v.props) ropes(x, p, v.k, U, h); padOn(x, v.act, v.n, ACTS[v.act].x, U, h); for (const p of v.props) propOn(x, p.k, p.x * U, h - p.y * U, U * dpr > 0 ? U : U, v.k);
  for (let i = 0; i < v.n; i++) if (i !== v.slot) { x.globalAlpha = 0.55; cannonOn(x, i, v.n, cannon(i, v.n).dir > 0 ? 0.75 : Math.PI - 0.75, U, h); x.globalAlpha = 1; } x.restore();
  const T = ACTS[v.act]; if (T.amp) { const y = g.Y(T.y + 5.5), e = T.amp + wide(v.act, v.n) * 0.6; x.strokeStyle = x.fillStyle = '#ffffff'; x.lineWidth = 2; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(g.X(T.x - e), y); x.lineTo(g.X(T.x + e), y); x.stroke(); x.setLineDash([]); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(g.X(T.x + s * (e + 2.2)), y); x.lineTo(g.X(T.x + s * e), y - 5); x.lineTo(g.X(T.x + s * e), y + 5); x.fill(); } }
  PH.bg = c; PH.bgKey = key; return c;
}
function drawPad() {
  const v = PH.v, cv = PH.cv; if (!v || v.phase !== 'aim' || v.late || !cv?.isConnected) return; const g = geo(cv), dpr = Math.min(window.devicePixelRatio || 1, 2); if (!g.W0 || !g.H0) return;
  if (cv.width !== Math.round(g.W0 * dpr) || cv.height !== Math.round(g.H0 * dpr)) { cv.width = Math.round(g.W0 * dpr); cv.height = Math.round(g.H0 * dpr); }
  const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(padBack(v, g, dpr), 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const U = g.U, h = g.Y(0), [k, px, py] = PH.p, q = PROPS[k], c = cannon(v.slot, v.n), prop = PH.step === 'prop' && !v.lock, [dx, dy] = PH.aim, an = Math.atan2(dy, dx), me = v._cast?.[v.me] || [], im = phFace(me[0]);
  x.save(); x.translate(g.ox, 0); ropes(x, { k, x: px, y: py }, v.k, U, h); x.restore();
  if (prop) { x.fillStyle = '#ffd24a2e'; x.strokeStyle = AMBER; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.roundRect(g.X(px - q.hw * v.k - 1), g.Y(py + q.hh * v.k + 1), (q.hw * v.k + 1) * 2 * U, (q.hh * v.k + 1) * 2 * U, 6); x.fill(); x.stroke(); x.setLineDash([]); }
  propOn(x, k, g.X(px), g.Y(py), U, v.k);
  // You: your head in the barrel, and in step two the arrow and the start of the flight.
  const bs = barrel(v.n), X = g.X(c.x), Y = g.Y(c.y), rr = Math.max(8, 2.7 * bs * U), hx = X + Math.cos(an) * 6.4 * bs * U, hy = Y - Math.sin(an) * 6.4 * bs * U;
  if (!prop) for (const [a, b] of preview({ act: v.act, k: v.k, n: v.n, props: [...v.props, { k, x: px, y: py, by: v.me }], shot: { pid: v.me, slot: v.slot, dx, dy } })) { if (Math.hypot(g.X(a) - X, g.Y(b) - Y) < rr * 2.2) continue; x.beginPath(); x.arc(g.X(a), g.Y(b), 3.6, 0, 7); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(g.X(a), g.Y(b), 2.4, 0, 7); x.fillStyle = AMBER; x.fill(); }
  x.fillStyle = AMBER; x.beginPath(); x.arc(hx, hy, rr + 2, 0, 7); x.fill(); if (im) x.drawImage(im, hx - rr, hy - rr, rr * 2, rr * 2); x.save(); x.translate(g.ox, 0); cannonOn(x, v.slot, v.n, an, U, h); x.restore();
  write(x, 'YOU', Math.max(20, Math.min(g.W0 - 20, X)), Y + Math.max(17, 4.4 * bs * U), 13, AMBER);
  if (prop) return;
  const m = Math.hypot(dx, dy); write(x, `Power ${Math.round(m * 100)}%`, g.W0 / 2, Math.max(14, g.Y(H) + 14), 14, AMBER);
  if (!PH.touched && !v.lock) {   // a finger that shows the drag, never an example arrow (Tom, 22 Dec)
    const f = (performance.now() % 1700) / 1700, z = ease(clamp(f * 1.5)), L = 74, fx = g.W0 / 2 - (c.dir * L) / 2 + c.dir * L * z, fy = g.H0 * 0.62 - L * 0.7 * z; x.globalAlpha = f > 0.8 ? (1 - f) * 5 : 1; for (let i = 0; i < 6; i++) { const p = (i / 6) * z; x.fillStyle = '#ffffffaa'; x.beginPath(); x.arc(g.W0 / 2 - (c.dir * L) / 2 + c.dir * L * p, g.H0 * 0.62 - L * 0.7 * p, 3, 0, 7); x.fill(); } x.font = '30px system-ui'; x.textAlign = 'center'; x.textBaseline = 'top'; x.fillText('👆', fx, fy); x.globalAlpha = 1; padLoop();
  }
}

// A latecomer goes on from the next act.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); s.order.push(p.pid);
  if (s.res) s.res.push({ pid: p.pid, ring: '', hoops: 0, by: '', how: '', took: [], got: 0, in: false });
}

// The highlight reel (js/reel.js): the best landing, and the most landings one person ruined in an act.
export function reelPicks(s) { return (s.reel || []).filter(Boolean); }
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'wreck' ? quote({ kick: 'Biggest menace on the stage', text: `Wrecked ${x.who.length} landings at once`, by: [N(x.pid)], byLine: 'By', crowd: x.who.map(N), mood: 'sad', foot: `${x.got} points` })
    : quote({ kick: 'Landing of the night', text: `Dead center${x.hoops ? ', through fire' : ''}`, by: [N(x.pid)], byLine: x.act, foot: `${x.got} points`, end: 'cheer' }));
}
