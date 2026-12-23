// Bridge Out (21 Dec; admin-linked TVs only): build a bridge on your phone, then the TV drives a truck over it.
// Everyone gets the same gap and the same money. While the trucks warm up, everyone secretly loosens one bolt on one
// rival's bridge (each bridge gets exactly one visitor, so nobody is ganged up on) and tightens one of their own; guess
// the right bolt and the sabotage fails. Then the trucks go, and the TV shows who touched what.
// The loose bolts are one switch: BOLTS below turns them off for good, the game's option turns them off for a night.
// Physics and gaps: bridge-kit.js. Drawing: bridge-draw.js. The TV works out every crossing before showing it, so the
// score never depends on how smoothly the picture runs.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames, nth } from './say.js';
import { LEVELS, TRUCKS, PIECES, KINDS, HOLD, FPS, STEP, clean, cost, price, refuse, spots, hasJoint, joints, crossing, preview, makeRun, stepRun } from './bridge-kit.js';
import { art, artCount, onArt, fit, still, built, standing, truck, bolt, piece, place, GREEN, RED, SLACK } from './bridge-draw.js';
export const REV = '2026-12-21-bridge2';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=bridge]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/bridge.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'bridge'; document.head.append(l); }

export const BOLTS = true;
export const meta = {
  id: 'bridge',
  name: 'Bridge Out',
  min: 2,
  max: 12,
  kids: true,
  blurb: 'Build a bridge on your phone. Loosen a bolt on someone else\'s. Then the truck comes.',
  options: BOLTS ? [{ id: 'bolts', name: 'Loose bolts', choices: [['on', 'On'], ['off', 'Off']] }] : [],
};
export const PTS = { across: 200, saved: 100, far: 80, sabotage: 100, caught: 50 };
export const TIMES = { firstIntro: 9000, intro: 6000, firstBuild: 90000, build: 75000, bolt: 35000, check: 4500, lead: 700, tail: 3200, result: 9000, late: 2500 };
export const TIMESUP = ['build', 'bolt'];
export const TIMESUP_CLIP = [];

const shuffle = (a, rnd) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// How many bridges are crossed at once: one each in a small room, two side by side, then up to four in a square.
export const heatSizes = n => { const h = n <= 4 ? n : n <= 8 ? Math.ceil(n / 2) : Math.ceil(n / 4); return Array.from({ length: h }, (_, i) => Math.floor(n / h) + (i < n % h ? 1 : 0)); };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const tiers = opts.short ? [0, 2] : opts.long ? [0, 1, 1, 2, 2] : [0, 1, 2], seen = prev?.game === 'bridge' ? prev.plan || [] : [], plan = [];
  for (const t of tiers) { const all = shuffle(Object.keys(LEVELS).filter(k => LEVELS[k].tier === t && !plan.includes(k)), rnd); plan.push(all.find(k => !seen.includes(k)) || all[0]); }
  const s = { game: 'bridge', players: players.map(p => ({ pid: p.pid, name: p.name })), plan, rounds: plan.length, r: 0, round: 0, scores: {}, stat: {}, bolts: BOLTS && opts.bolts !== 'off', ...(opts.walk ? { walk: 1 } : {}) };
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = { ok: 0, hits: 0 }; });
  intro(s, Date.now(), rnd);
  return s;
}
const L = s => LEVELS[s.plan[Math.min(s.r, s.rounds - 1)]];
function intro(s, now, rnd) {
  s.phase = 'site'; s.round++; s.deadline = now + (s.r ? TIMES.intro : TIMES.firstIntro);
  s.b = {}; s.done = {}; s.loose = {}; s.tight = {}; s.runs = {}; s.res = null; s.heat = 0;
  // A ring in a random order: everyone visits the next one along, so each bridge gets one visitor and nobody their own.
  const o = shuffle(s.players.map(p => p.pid), rnd); s.visit = {}; if (o.length > 1) o.forEach((p, i) => { s.visit[p] = o[(i + 1) % o.length]; });
  const show = shuffle(o, rnd); s.heats = heatSizes(o.length).map(k => show.splice(0, k));
}
const bridge = (s, pid) => s.b[pid] || [];
const visitor = (s, pid) => Object.keys(s.visit).find(k => s.visit[k] === pid);
// Pieces travel as numbers ([ax, ay, bx, by, 0-2]) and are kept only as far as they are a legal bridge.
const unpack = (s, m) => clean(L(s), (Array.isArray(m) ? m : []).map(q => (Array.isArray(q) ? [q[0], q[1], q[2], q[3], PIECES[q[4]]] : null)));
const pack = ms => ms.map(m => [m[0], m[1], m[2], m[3], PIECES.indexOf(m[4])]);
const boltable = (ms, j) => Array.isArray(j) && ms.some(m => (m[0] === j[0] && m[1] === j[1]) || (m[2] === j[0] && m[3] === j[1]));

export function act(s, pid, a, now = Date.now()) {
  if (s.scores[pid] === undefined || !a) return s;
  if (a.type === 'build' && a.r === s.r) {
    if (s.phase === 'build') { s.b[pid] = unpack(s, a.m); if (a.done !== undefined) s.done[pid] = !!a.done; if (s.players.every(p => s.done[p.pid])) s.deadline = Math.min(s.deadline, now + (s.walk ? 3000 : 1200)); }
    // The last edit can land just after the bell: still good, until someone has been at the bridge.
    else if (s.phase === 'bolt' && now < s.lateTill && !s.done[pid] && !s.loose[visitor(s, pid)] && !s.tight[pid]) s.b[pid] = unpack(s, a.m);
    return s;
  }
  if (s.phase !== 'bolt' || !Array.isArray(a.j)) return s;
  const j = [a.j[0] | 0, a.j[1] | 0];
  if (a.type === 'loosen' && !s.loose[pid] && s.visit[pid] && boltable(bridge(s, s.visit[pid]), j)) s.loose[pid] = j;
  if (a.type === 'tighten' && !s.tight[pid] && boltable(bridge(s, pid), j)) s.tight[pid] = j;
  if (now >= s.lateTill && s.players.every(p => boltsDone(s, p.pid))) s.deadline = Math.min(s.deadline, now + (s.walk ? 3000 : 800));
  return s;
}
const boltsDone = (s, pid) => (!s.visit[pid] || !!s.loose[pid] || !bridge(s, s.visit[pid]).length) && (!!s.tight[pid] || !bridge(s, pid).length);
// The shell's fast lane: an edit while building changes nothing on the TV, so nothing is redrawn or sent out.
export function liveAct(s, pid, a, now = Date.now()) { if (a?.type !== 'build' || a.done !== undefined || s.phase !== 'build') return false; act(s, pid, a, now); return true; }

// What really happens to one bridge: with the loose bolt (unless it was tightened), and without it, so the visitor only
// gets paid when their bolt is what brought it down.
function work(s, pid) {
  const v = visitor(s, pid), j = v ? s.loose[v] : null, t = s.tight[pid], ms = bridge(s, pid), caught = !!(j && t && j[0] === t[0] && j[1] === t[1]);
  const run = crossing(L(s), ms, j && !caught ? j : null), fair = j && !caught && !run.ok ? crossing(L(s), ms, null) : run;
  s.runs[pid] = { ...run, by: j ? v : null, j: j || null, caught, blame: !!(j && !caught && !run.ok && fair.ok) };
}
const todo = s => s.players.find(p => !s.runs[p.pid]);
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'site') { s.phase = 'build'; s.round++; s.deadline = now + (s.r ? TIMES.build : TIMES.firstBuild); }
  else if (s.phase === 'build' && s.bolts && s.players.some(p => bridge(s, p.pid).length)) { s.phase = 'bolt'; s.round++; s.deadline = now + TIMES.bolt; s.lateTill = now + TIMES.late; }
  else if (s.phase === 'build' || s.phase === 'bolt') { s.phase = 'check'; s.round++; s.deadline = now + TIMES.check; }
  else if (s.phase === 'check') { while (todo(s)) work(s, todo(s).pid); score(s); s.phase = 'drive'; s.heat = 0; s.round++; s.deadline = now + heatMs(s); }
  else if (s.phase === 'drive') {
    if (s.heat < s.heats.length - 1) { s.heat++; s.round++; s.deadline = now + heatMs(s); }
    else { s.phase = 'result'; s.round++; s.deadline = now + TIMES.result; s.res.forEach(x => { s.scores[x.pid] += x.got; }); }
  } else if (s.phase === 'result') { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else intro(s, now, rnd); }
  return s;
}
const heatMs = s => TIMES.lead + Math.max(...s.heats[s.heat].map(p => s.runs[p]?.frames || 0)) * (1000 / FPS) + TIMES.tail;
export function tick(s, now = Date.now(), rnd = Math.random) {
  // The crossings are worked out while the trucks roll up, a little at a time, so a slow TV never stalls.
  if (s.phase === 'check') { const t0 = Date.now(); while (todo(s)) { work(s, todo(s).pid); if (Date.now() - t0 > 40) break; } if (todo(s)) return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}
const tens = n => Math.round(n / 10) * 10;   // points come in tens (Tom, 23 Dec: +83 and +26 looked odd)
function score(s) {
  const x = s.r === s.rounds - 1 ? 2 : 1, B = L(s).budget;
  s.res = s.players.map(({ pid }) => {
    const R = s.runs[pid], left = B - cost(bridge(s, pid)), hit = s.visit[pid] && s.runs[s.visit[pid]]?.by === pid && s.runs[s.visit[pid]].blame;
    const own = R.ok ? PTS.across + tens((left / B) * PTS.saved) : tens((R.dist / 100) * PTS.far), bon = R.caught ? PTS.caught : 0, sab = hit ? PTS.sabotage : 0;
    if (R.ok) s.stat[pid].ok++; if (hit) s.stat[pid].hits++;
    return { pid, ok: R.ok, dist: R.dist, left, own: own * x, caught: bon * x, sab: sab * x, got: (own + bon + sab) * x };
  }).sort((a, b) => b.got - a.got);
  for (const { pid } of s.players) {   // for the highlight reel
    const R = s.runs[pid];
    if (R.blame && R.by) (s.reel ||= []).push({ kind: 'bolt', pid, by: R.by, dist: Math.round(R.dist) });
    else if (!R.ok && bridge(s, pid).length) (s.reel ||= []).push({ kind: 'fell', pid, dist: Math.round(R.dist) });
    if (R.ok) (s.reel ||= []).push({ kind: 'thrift', pid, left: (B - cost(bridge(s, pid))) / B });
  }
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function endAwards(s) {
  if (s.r < s.rounds || s.players.length < 3) return [];
  const best = (k, min) => { const g = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[g[0].pid][k]; return n >= min && s.stat[g[1].pid][k] < n ? [g[0].name, n] : null; };
  const w = best('hits', 2), b = best('ok', 2);
  return [...(w ? [['🔧 Loose Wrench', w[0], `Brought down ${w[1]} bridges`]] : []), ...(b ? [['👷 Chief Engineer', b[0], `${b[1]} bridges held`]] : [])];
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  first: ['Here is a gap, and here is some money. Build a bridge on your phone, and make it hold a truck.'],
  intro: ['New gap, heavier truck.', 'This one is wider. Good luck.'],
  final: ['Last bridge, and it counts double. The truck is very heavy.'],
  build: ['Start building!', 'Hard hats on. Build!', 'Tools up. Go!'],
  bolt: ['Now for the fun part. Loosen one bolt on someone else\'s bridge. Then tighten one of yours.', 'Wrenches out. Loosen one of theirs, tighten one of yours.', 'Time to visit the neighbors. Bring a wrench.'],
  check: ['Trucks are on their way.', 'Everybody stand back.', 'The drivers have not been told.'],
  result: ['That is what the inspector will be writing down.', 'Here is the damage.', 'Some of those were bridges.'],
};
export function narration(s) {
  if (s.phase === 'site') return s.r === 0 ? SAY.first[0] : s.r === s.rounds - 1 ? SAY.final[0] : nth(SAY.intro, s.r);
  if (s.phase === 'build' || s.phase === 'bolt' || s.phase === 'check' || s.phase === 'result') return nth(SAY[s.phase], s.r);
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a chief engineer!';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') return { sound: 'join', wait: 300, title: L(s).name, sub: `🌉 Bridge ${s.r + 1} of ${s.rounds}${s.r === s.rounds - 1 ? ': double points' : ''}` };
  if (s.phase === 'build') return { sound: 'stamp', wait: 100 };
  if (s.phase === 'bolt') return { sound: 'twist', wait: 100 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Road\'s open!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) {
  if (v.phase !== 'result' || !v.res) return [];
  return v.res.map(x => [x.name, x.ok || x.sab ? 'happy' : 'sad', 0]);
}

// Bots build one of these, sometimes with a piece missing (mirrored pieces are written once). They loosen and tighten
// at random. Every plan crosses with no loose bolt; the tests check that, so they also prove each gap can be done.
const mir = (W, half, mid = []) => [...half, ...half.map(m => [W - m[0], m[1], W - m[2], m[3], m[4]]), ...mid];
export const PLANS = {
  creek: [mir(6, [[0, -2, 2, 0, 'wood']]), mir(6, [[0, -2, 2, 0, 'wood']]), mir(6, [[0, -2, 2, 0, 'steel']])],
  mill: [mir(8, [[4, -2, 2, 0, 'wood']], [[4, -2, 4, 0, 'wood']]), mir(8, [[4, -2, 2, 0, 'steel']], [[4, -2, 4, 0, 'wood']])],
  posts: [mir(8, [[0, 3, 2, 0, 'cable']], [[0, 3, 4, 0, 'cable']]), mir(8, [[0, 3, 2, 0, 'cable'], [0, 3, 4, 0, 'cable']])],
  rattle: [mir(8, [[0, -2, 2, 0, 'steel'], [2, 0, 4, 2, 'wood']], [[4, 2, 4, 0, 'cable']]), mir(8, [[0, -2, 2, 0, 'steel'], [2, 0, 4, -2, 'wood']], [[4, -2, 4, 0, 'wood']])],
  lopsided: [[[0, -2, 2, 0, 'wood'], [8, 3, 4, 0, 'cable'], [8, 3, 6, 0, 'cable']], [[0, -2, 2, 0, 'steel'], [8, 3, 4, 0, 'cable'], [8, 3, 6, 0, 'cable']]],
  longdrop: [mir(10, [[0, -2, 2, 0, 'steel'], [0, 3, 4, 0, 'cable']]), mir(10, [[0, 3, 2, 0, 'cable'], [0, 3, 4, 0, 'cable']])],
  stacks: [mir(10, [[2, -2, 2, 0, 'wood'], [2, -2, 4, 0, 'steel']]), mir(10, [[2, -2, 2, 0, 'steel'], [2, -2, 4, 0, 'steel']])],
  needle: [[[4, -2, 2, 0, 'steel'], [4, -2, 4, 0, 'wood'], [4, -2, 6, 0, 'steel'], [10, 3, 8, 0, 'cable']], [[4, -2, 2, 0, 'steel'], [4, -2, 4, 0, 'steel'], [4, -2, 6, 0, 'steel'], [10, 3, 8, 0, 'cable'], [10, 3, 6, 0, 'cable']]],
};
export function botAct(v, rnd = Math.random) {
  const any = a => a[Math.floor(rnd() * a.length)];
  if (v.phase === 'build' && !v.done) { const m = pack(any(PLANS[v.lv])); if (rnd() < 0.3) m.splice(Math.floor(rnd() * m.length), 1); return { type: 'build', r: v.r, m, done: 1 }; }
  if (v.phase === 'bolt') {
    const pick = ms => { const m = any(ms); return rnd() < 0.5 ? [m[0], m[1]] : [m[2], m[3]]; };
    if (v.them?.m.length && !v.loosed) return { type: 'loosen', j: pick(v.them.m) };
    if (v.m?.length && !v.tightened) return { type: 'tighten', j: pick(v.m) };
  }
  return null;
}

export function tvView(s) {
  const l = L(s), v = { phase: s.phase, r: Math.min(s.r + 1, s.rounds), of: s.rounds, lv: s.plan[Math.min(s.r, s.rounds - 1)], name: l.name, final: s.r >= s.rounds - 1, bolts: s.bolts, scores: ranking(s) };
  if (s.phase === 'build') v.floor = s.players.map(p => ({ pid: p.pid, name: p.name, fin: !!s.done[p.pid] }));
  if (s.phase === 'bolt') v.floor = s.players.map(p => ({ pid: p.pid, name: p.name, fin: boltsDone(s, p.pid) }));
  if (s.phase === 'drive') {
    v.heat = s.heat; v.heats = s.heats.length;
    v.show = s.heats[s.heat].filter(p => s.runs[p]).map(p => { const R = s.runs[p], x = s.res.find(q => q.pid === p); return { pid: p, name: nameOf(s, p), m: pack(bridge(s, p)), j: R.j, by: R.by ? nameOf(s, R.by) : '', byPid: R.by, caught: R.caught, blame: R.blame, ok: R.ok, dist: R.dist, left: x?.left || 0, own: x?.own || 0, bonus: x?.caught || 0, sab: PTS.sabotage * (s.r === s.rounds - 1 ? 2 : 1) }; });
    v.faces = [...new Set(v.show.flatMap(x => [x.pid, x.byPid]).filter(Boolean))].map(p => ({ pid: p, name: nameOf(s, p) }));
  }
  if (s.phase === 'result') v.res = s.res.map(x => ({ ...x, name: nameOf(s, x.pid) }));
  return v;
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { phase: s.phase, r: s.r, of: s.rounds, lv: s.plan[Math.min(s.r, s.rounds - 1)], final: s.r >= s.rounds - 1, score: s.scores[pid] };
  if (s.phase === 'build') { v.done = !!s.done[pid]; if (s.walk) v.m = pack(bridge(s, pid)); }
  if (s.phase === 'bolt') {
    const t = s.visit[pid]; v.m = pack(bridge(s, pid)); v.them = t ? { name: nameOf(s, t), m: pack(bridge(s, t)) } : null;
    v.loosed = s.loose[pid] || null; v.tightened = s.tight[pid] || null;
  }
  if (s.phase === 'result') { const x = s.res.find(q => q.pid === pid); if (x) { const { pid: _, ...me } = x; v.me = me; } }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
const stepOf = v => (v.them?.m.length && !v.loosed ? 'loosen' : v.m?.length && !v.tightened ? 'tighten' : '');
export function phoneHelp(v) {
  if (v.phase === 'site') return { wait: true, calm: true, now: 'Get ready. Watch the TV.' };
  if (v.phase === 'build') return v.done ? { wait: true, now: 'Done. You can still change it.' } : { now: 'Hold up the road.' };
  if (v.phase === 'bolt') { const k = stepOf(v); return k ? { now: k === 'loosen' ? 'Tap a bolt to loosen it.' : 'Tap a bolt to tighten it.' } : { wait: true, now: 'All set. Watch the TV.' }; }
  if (v.phase === 'check' || v.phase === 'drive') return { wait: true, calm: true, now: 'Watch the TV.' };
  return null;
}
export function addPlayer(s, p) {
  if (s.players.some(x => x.pid === p.pid)) return;
  s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.stat[p.pid] = { ok: 0, hits: 0 };
  if (s.phase === 'site' || s.phase === 'build' || s.phase === 'bolt') s.heats.push([p.pid]);
  else s.runs[p.pid] = { ok: false, dist: 0, frames: 0, broke: 0, peak: 0, by: null, j: null, caught: false, blame: false };   // the trucks have already gone this round
}

// ---------- the TV ----------
const E = { cv: null, ctx: null, raf: 0, v: null, key: '', t0: 0, runs: [], stills: [], sk: '', faces: new Map(), said: {}, off: null };
// The price list, shown on the TV before and while people build: what each piece looks like, costs and is for.
const priceList = l => `<div class="brkinds">${l.tools.map(k => `<div class="brkind"><i class="brsw ${k}"></i><b>${KINDS[k].name} <em>$${KINDS[k].cost}</em></b><span>${KINDS[k].say}</span></div>`).join('')}</div>`;
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stop();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  const l = LEVELS[v.lv], T = TRUCKS[l.truck], sub = v.phase === 'drive' && v.heats > 1 ? `Crossing ${v.heat + 1} of ${v.heats}` : `Bridge ${v.r} of ${v.of}`;
  const head = v.phase === 'drive' ? `<div class="brhead one"><p class="cat">${sub}${v.final ? ' · double points' : ''}</p><h2>${esc(v.name)}</h2></div>` : `<div class="brhead"><p class="cat">${sub}${v.final ? ' · double points' : ''}</p><h2>${esc(v.name)}</h2></div>`;
  const cards = done => `<div class="brcards n${v.floor.length > 6 ? 'many' : 'few'}">${v.floor.map(f => `<div class="brcard ${f.fin ? 'fin' : ''}"><i class="sfmini" data-face="${esc(f.name)}"></i><b>${esc(f.name)}</b><span>${f.fin ? '✓ ' + done : v.phase === 'bolt' ? 'Sneaking…' : 'Building…'}</span></div>`).join('')}</div>`;
  let body = '';
  if (v.phase === 'site') body = `<div class="brpic" id="brpic"></div><p class="brfacts"><span>${T.icon} <b>${esc(T.name)}</b></span><span>💵 <b>$${l.budget}</b> to spend</span></p><p class="brtip">${esc(l.tip)}</p>${priceList(l)}`;
  else if (v.phase === 'build') body = `<p class="brbig">📱 Build it on your phone</p>${v.floor.length > 5 ? '' : '<div class="brpic small" id="brpic"></div>'}${priceList(l)}${cards('Done')}`;
  else if (v.phase === 'bolt') body = `<div class="brwrench" aria-hidden="true">🔧</div><p class="brbig">Loosen one of theirs. Tighten one of yours.</p><p class="brtip">Guess which bolt they went for, and the bridge is safe.</p>${cards('Done')}`;
  else if (v.phase === 'check') body = `<div class="brpic" id="brpic"></div><p class="brbig">Here come the trucks…</p>`;
  else if (v.phase === 'drive') body = `<div class="brfloor" id="brfloor"></div>`;
  else body = table(v);
  el.innerHTML = `<div class="stage brstage br-${v.phase} ${v.fresh ? 'enter' : ''}"><div class="panel brpanel" data-br="${v.phase}.${v.r}.${v.heat ?? ''}">${head}${body}<div class="brfaces" aria-hidden="true">${(v.faces || []).map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  if (v.phase === 'drive') start(el.querySelector('#brfloor'), v); else { stop(); const p = el.querySelector('#brpic'); if (p) picture(p, l); }
}
export function keepTV(v, el) { return !v.fresh && v.phase === 'drive' && !!el.querySelector(`.brpanel[data-br="drive.${v.r}.${v.heat}"]`) && !!E.cv?.isConnected; }
// The empty gap with the truck waiting: one still picture, drawn again when the art arrives.
function picture(host, l) {
  const cv = document.createElement('canvas'); host.replaceChildren(cv);   // the box may be the one from the last draw
  const go = () => { if (!host.isConnected && host.parentNode === null) return; const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; const k = Math.min(1.5, 1280 / w); cv.width = Math.round(w * k); cv.height = Math.round(h * k); const x = cv.getContext('2d'), T = fit(l, cv.width, cv.height, 3.2, 4.4); still(x, l, T, cv.width, cv.height); built(x, l, T, []); truck(x, T, l.truck, [-0.35, 0], [-1.4, 0], 0); };
  go(); requestAnimationFrame(go); E.off?.(); E.off = onArt(go);
}
function table(v) {
  return `<div class="brres ${v.res.length > 7 ? 'nmany' : ''}" data-owntime>${v.res.map((x, i) => `<div class="brrow ${x.ok ? 'ok' : ''}" style="animation-delay:${(v.res.length - 1 - i) * 0.25}s"><i class="sfmini" data-face="${esc(x.name)}"></i><b>${esc(x.name)}</b><span class="brwhat">${x.ok ? `✅ Made it, $${x.left} left` : `💥 Got ${x.dist}% across`}${x.sab ? `<em>🔧 Sabotage +${x.sab}</em>` : ''}${x.caught ? `<em>🔩 Caught it +${x.caught}</em>` : ''}</span><strong>+${x.got}</strong></div>`).join('')}</div>`;
}
function stop() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.off?.(); E.off = null; }
function start(host, v) {
  if (!host) return; stop();
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'brcanvas'; E.ctx = E.cv.getContext('2d'); }
  host.append(E.cv);
  const key = [v.lv, v.r, v.heat, v.show.map(x => x.pid + x.m.length + (x.j || '')).join('|')].join('.');
  if (E.key !== key) {
    E.key = key; E.t0 = performance.now() + TIMES.lead; E.said = {}; E.sk = '';
    E.runs = v.show.map(x => ({ x, R: makeRun(LEVELS[v.lv], x.m.map(m => [m[0], m[1], m[2], m[3], PIECES[m[4]]]), x.j && !x.caught ? x.j : null), drops: null, end: 0 }));
  }
  E.v = v; E.raf = requestAnimationFrame(frame);
}
const sound = (k, name) => { const t = performance.now(); if (E.said[k] && t - E.said[k] < 450) return; E.said[k] = t; import('../sfx.js').then(m => m.play(name)).catch(() => {}); };
function faceOf(pid) {
  const a = E.faces.get(pid) || {}; E.faces.set(pid, a);
  const i = document.querySelector(`.brfaces [data-pid="${CSS.escape(pid)}"]`); if (a.busy || !i?.innerHTML || a.html === i.innerHTML) return a.cv;
  const img = i.querySelector('img'), svg = i.querySelector('svg'), html = i.innerHTML, c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  a.color = i.style.getPropertyValue('--pc') || '#ff8a3d'; a.html = html;
  if (img || svg) { a.busy = 1; const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 128, 128); a.cv = c; a.busy = 0; }; im.onerror = () => { a.busy = 0; }; im.src = img ? img.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"')); }
  else { x.font = '100px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 64, 70); a.cv = c; }
  return a.cv;
}
const TAGS = new Map();
function tag(text, px, fill = '#fff', back = '') {
  px = Math.max(8, Math.round(px)); const k = text + '|' + px + '|' + fill + back; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px Outfit, system-ui, sans-serif`; x.font = font;
  const pad = back ? px * 0.5 : px * 0.25; c.width = Math.ceil(x.measureText(text).width + pad * 2); c.height = Math.ceil(px * 1.5);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  if (back) { x.fillStyle = back; x.beginPath(); x.roundRect ? x.roundRect(0, 0, c.width, c.height, c.height / 2) : x.rect(0, 0, c.width, c.height); x.fill(); } else { x.lineWidth = px * 0.24; x.strokeStyle = '#10142a'; x.strokeText(text, c.width / 2, c.height / 2); }
  x.fillStyle = fill; x.fillText(text, c.width / 2, c.height / 2 + px * 0.04);
  if (TAGS.size > 300) TAGS.clear(); TAGS.set(k, c); return c;
}
// Centred on (cx, cy), shrunk to fit `max` wide.
const put = (x, c, cx, cy, max = 1e9, k = 1) => { k *= Math.min(1, max / c.width); x.drawImage(c, cx - (c.width * k) / 2, cy - (c.height * k) / 2, c.width * k, c.height * k); };
const pop = q => (q <= 0 ? 0 : q >= 1 ? 1 : 1 + 0.25 * Math.sin(q * Math.PI) - (1 - q) * (1 - q));

function frame(t) {
  E.raf = 0; const v = E.v; if (!E.cv?.isConnected || !v) return;
  E.raf = requestAnimationFrame(frame);
  const cv = E.cv, box = cv.parentElement, bw = box.clientWidth, bh = box.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5, 1024 / Math.max(1, bw)), w = Math.round(bw * dpr), h = Math.round(bh * dpr);
  if (!w || !h) return;
  const sized = cv.width !== w || cv.height !== h; if (sized) { cv.width = w; cv.height = h; cv.style.width = bw + 'px'; cv.style.height = bh + 'px'; }
  const x = E.ctx, n = E.runs.length, cols = n === 4 ? 2 : n, rows = n === 4 ? 2 : 1, cw = Math.ceil(w / cols), ch = Math.ceil(h / rows), l = LEVELS[v.lv], T = fit(l, cw, ch, l.post ? 3.9 : 3.4, 4.6, n > 1 ? 1.15 : 1.9);
  const sk = [v.lv, w, h, n, artCount()].join('.');
  const fresh = sized || E.sk !== sk; if (fresh) { E.sk = sk; const c = document.createElement('canvas'); c.width = Math.ceil(cw); c.height = Math.ceil(ch); still(c.getContext('2d'), l, T, cw, ch); E.bg = c; }
  const want = Math.max(0, Math.floor(((t - E.t0) / 1000) * FPS));
  // Four at once on a TV that can't keep up: two bridges are redrawn each frame, turn about, so every frame is light.
  const gap = Math.min(100, t - (E.last || t)); E.last = t; E.avg = (E.avg || 16) * 0.95 + gap * 0.05; if (n > 2 && E.avg > 22) E.turns = true; E.odd = !E.odd;
  E.runs.forEach((q, i) => {
    if (E.turns && n > 2 && fresh === false && (i % 2 === 1) === E.odd) return;
    let g = 0; while (q.R.frame < want && g++ < 240) if (!stepRun(q.R)) { if (!q.end) q.end = want || 1; break; }
    const cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch;
    x.save(); x.beginPath(); x.rect(cx, cy, cw, ch); x.clip(); x.translate(cx, cy); x.drawImage(E.bg, 0, 0);
    lane(x, q, l, T, cw, ch, t, want); x.restore();
    x.fillStyle = '#0b1020'; if (cx) x.fillRect(cx - 3, cy, 6, ch); if (cy) x.fillRect(cx, cy - 3, cw, 6);
  });
}
// One bridge: the name, the bolt and who touched it, the truck, the fall, and what it was worth.
function lane(x, q, l, T, w, h, t, want) {
  const { x: d, R } = q, U = T.U, tr = R.truck, big = Math.min(h * 0.085, w * 0.06);
  standing(x, T, R);
  truck(x, T, l.truck, tr.f, tr.r, (tr.f[0] / 0.2) % 6.283);
  if (tr.wet) { const s = (R.frame - tr.wet) / 40; if (s < 1) { const [px, py] = place(T, (tr.f[0] + tr.r[0]) / 2, -4.05), im = art('splash'); x.globalAlpha = 1 - s * s; const W = U * (1.6 + s * 1.6); if (im) x.drawImage(im, px - W / 2, py - W * 0.75, W, W); else { x.fillStyle = '#dff3ff'; for (let k = -4; k <= 4; k++) { x.beginPath(); x.arc(px + k * U * 0.3 * (0.5 + s), py - Math.sin(Math.min(1, s * 1.3) * Math.PI) * U * (1.5 - Math.abs(k) * 0.25), U * 0.13 * (1 - s * 0.6), 0, 7); x.fill(); } } x.globalAlpha = 1; } }
  // Water in front of whatever has gone in.
  if (R.broke.length) { const wy = Math.round(place(T, 0, -4.05)[1]); x.globalAlpha = 0.72; x.drawImage(E.bg, 0, wy, w, h - wy, 0, wy, w, h - wy); x.globalAlpha = 1; }
  if (R.broke.length > (q.heard || 0)) { sound('break' + (q.heard ? 1 : 0), q.heard ? 'thud' : 'ice-crack'); q.heard = R.broke.length; }
  if (R.ok === false && !q.fell) { q.fell = 1; sound('ooh', 'crowd-ooh'); }
  if (tr.wet && !q.wet) { q.wet = 1; sound('splash', 'ice-splash'); }
  if (R.ok === true && !q.yay) { q.yay = 1; sound('yay', 'cheer'); }
  // The builder: face and name at the top, in the middle, where no post or cable stands.
  { const fs = big * 1.7, f = faceOf(d.pid), c = tag(d.name, big * 0.95), k = Math.min(1, (w * 0.8 - fs) / c.width), x0 = (w - fs - c.width * k) / 2; if (f) x.drawImage(f, x0, big * 0.25, fs, fs); x.drawImage(c, x0 + fs, big * 0.25 + (fs - c.height * k) / 2, c.width * k, c.height * k); }
  // The bolt: the visitor's face flies in with a wrench before the truck sets off, and a red ring stays on it.
  if (d.j) {
    const at = R.N.findIndex(m => m[0] === d.j[0] && m[1] === d.j[1]), [jx, jy] = place(T, R.x[at], R.y[at]), z = Math.max(0, Math.min(1, (want - 35) / 35)), e = 1 - (1 - z) * (1 - z), gone = R.frame > HOLD + 60;
    if (z >= 1) { x.strokeStyle = d.caught ? '#3ddc6f' : '#ff3b30'; x.lineWidth = U * 0.06; x.beginPath(); x.arc(jx, jy, U * (0.24 + (gone ? 0 : 0.05 * Math.sin(t / 90))), 0, 7); x.stroke(); if (!q.clink) { q.clink = 1; sound('clink', d.caught ? 'lockin' : 'stamp'); } }
    if (z > 0 && !gone) {
      const s = U * 0.95, sx = w * 0.85, sy = -s, fx = sx + (jx + U * 0.55 - sx) * e, fy = sy + (Math.max(jy - U * 0.65, s * 0.5) - sy) * e, bf = faceOf(d.byPid); if (bf) x.drawImage(bf, fx - s / 2, fy - s / 2, s, s);
      x.save(); x.translate(fx - s * 0.45, fy + s * 0.4); x.rotate(z >= 1 ? Math.sin(t / 70) * 0.5 : 0); x.font = `${Math.round(U * 0.6)}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🔧', 0, 0); x.restore();
    }
    const k = pop((want - 72) / 14); if (k && !R.over) put(x, d.caught ? tag(`Tightened in time! ${d.by}'s bolt is no good`, big * 0.62, '#0c2414', '#3ddc6f') : tag(`${d.by} loosened a bolt`, big * 0.62, '#fff', '#c9281f'), w / 2, big * 2.75, w * 0.94, k);
  }
  if (R.isSlow && !R.over) put(x, tag('SLOW MOTION', big * 0.45, '#fff', '#10142acc'), w / 2, h - big * 0.7, w * 0.8);
  // The verdict, once the truck is over or has gone in: what happened, whose fault it was, and the points.
  if (q.end || (R.over && (R.ok ? R.frame > R.over - 40 : tr.wet && R.frame > tr.wet + 25))) {
    q.v0 = q.v0 || t; const a = (t - q.v0) / 1000, y = h * 0.27;
    put(x, tag(d.ok ? 'MADE IT!' : d.dist ? `${d.dist}% ACROSS` : 'DOWN IT GOES', big * 1.5, d.ok ? '#5dff93' : '#ff8a7d'), w / 2, y, w * 0.92, pop(a / 0.3));
    const why = d.blame ? `${d.by}'s loose bolt did it: +${d.sab} to ${d.by}` : d.j && !d.caught ? (d.ok ? 'Held, even with a loose bolt!' : 'It was coming down anyway') : d.caught && d.bonus ? `Caught the loose bolt: +${d.bonus}` : d.ok ? `$${d.left} left over` : '';
    if (why && a > 0.7) put(x, tag(why, big * 0.62, '#fff', d.blame ? '#c9281f' : '#10142add'), w / 2, y + big * 1.45, w * 0.94, pop((a - 0.7) / 0.3));
    if (a > 1.3) { put(x, tag('+' + d.own, big * 1.35, '#ffd84a'), w / 2, y + big * 2.9, w * 0.9, pop((a - 1.3) / 0.3)); if (!q.pts) { q.pts = 1; sound('pts', 'points'); } }
  }
}

// ---------- the phone ----------
// The bridge lives on the phone while it is being built (and in the tab's storage, so a refresh keeps it). The TV hears
// about it every few seconds, at once when time is short or on Done, and once more when the bell goes.
const PH = { key: '', ms: [], undo: [], tool: 'wood', sel: null, drag: null, cv: null, load: null, send: null, v: null, sent: '', sentAt: 0, timer: 0, end: 0, say: '', sayAt: 0, j: null, jk: '' };
const pkey = v => `br-${v._as || ''}-${v.r}-${v.lv}`;
function keep() { try { sessionStorage.setItem('pg-bridge', JSON.stringify([PH.key, PH.ms])); } catch { /* private tab */ } }
function report(force, done) {
  const m = pack(PH.ms), j = JSON.stringify(m); if (!force && j === PH.sent) return;
  clearTimeout(PH.timer); PH.timer = 0; PH.sent = j; PH.sentAt = performance.now(); PH.send?.({ type: 'build', r: PH.r, m, ...(done === undefined ? {} : { done: done ? 1 : 0 }) });
}
function edited() {
  PH.load = null; keep(); const now = performance.now(), gap = PH.end && PH.end - now < 9000 ? 300 : 3000, wait = Math.max(0, PH.sentAt + gap - now);
  if (!PH.timer) PH.timer = setTimeout(() => { PH.timer = 0; report(false); }, wait);
  drawPhone(); info();
}
const lvOf = v => LEVELS[v.lv];
const SHORT = { wood: 'Cheap, weak', steel: 'Twice as strong', cable: 'Hangs from above' };
// Joints between planks that nothing holds yet.
const loneJoints = (l, ms) => { const o = []; for (let x = STEP; x < l.W; x += STEP) if (!boltable(ms, [x, 0])) o.push([x, 0]); return o; };
function info() {
  const l = lvOf(PH.v), left = l.budget - cost(PH.ms), m = document.getElementById('brmoney'); if (!m) return;
  m.textContent = '$' + left; const s = document.getElementById('brsay'), hot = PH.load ? Math.max(0, ...PH.load.s) : 0;
  const lone = loneJoints(l, PH.ms).length, slack = PH.load && PH.ms.some((q, i) => q[4] === 'cable' && PH.load.s[l.W / STEP + i] < SLACK);
  const base = !PH.ms.length ? 'Drag from a yellow bolt to a ringed joint.' : lone === 1 && l.last ? l.last : lone ? `Hold up every ringed joint. ${lone} to go.` : slack && hot > RED ? 'Cable only pulls. Hang it from above.' : hot > 1 ? 'It will snap at the red ✕. Go stronger, or add a piece.' : hot > RED ? 'Red is about to snap. Close, though.' : hot > GREEN ? 'It should hold, but a loose bolt could end it.' : 'All ✓. Solid, even with a loose bolt.';
  s.textContent = PH.say && performance.now() - PH.sayAt < 2500 ? PH.say : base;
  document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === PH.tool));
  const u = document.getElementById('brundo'); if (u) u.disabled = !PH.undo.length;
}
function tell(t) { PH.say = t; PH.sayAt = performance.now(); info(); clearTimeout(PH.st); PH.st = setTimeout(info, 2600); }
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🌉 Watch the bridges</h2><p class="say">You are watching this game.</p>'; return; }
  const l = lvOf(v), T = TRUCKS[l.truck], key = pkey(v), live = !v._sample && el.isConnected !== false; PH.send = send;
  // The bell went with an edit still on its way: send it now (the TV takes it for a moment longer).
  if (v.phase !== 'build' && PH.key === key && PH.open) { PH.open = false; if (v.phase === 'bolt') report(false); clearTimeout(PH.timer); PH.timer = 0; }
  const top = `<p class="kidscore brphscore">⭐ ${v.score}<small>${esc(l.name)}${v.final ? ' · double points' : ''}</small></p>`;
  if (v.phase === 'site') { el.innerHTML = `${top}<div class="huntbig ready">🌉<b>${esc(l.name)}</b></div><p class="say center">${esc(l.tip)}</p><p class="say center">${T.icon} ${esc(T.name)} · 💵 $${l.budget}</p>`; return; }
  if (v.phase === 'build') {
    if (v.m && !v._me) { el.innerHTML = `${top}<div class="brcv" style="aspect-ratio:${aspect(l)}"></div>`; paint(el.querySelector('.brcv'), l, v.m.map(q => [q[0], q[1], q[2], q[3], PIECES[q[4]]])); return; }   // the sample round's phone
    if (PH.key !== key) { let old = null; try { old = JSON.parse(sessionStorage.getItem('pg-bridge') || 'null'); } catch { /* nothing kept */ } Object.assign(PH, { key, r: v.r, ms: old?.[0] === key ? clean(l, old[1]) : [], undo: [], sel: null, drag: null, load: null, sent: '', sentAt: 0, say: '', tool: l.first || 'wood', end: 0, j: null }); if (PH.ms.length) setTimeout(() => report(true), 300); }
    PH.v = v; PH.open = true; if (v._tl && PH.tk !== v._tl.k) { PH.tk = v._tl.k; PH.end = performance.now() + v._tl.ms; }
    el.innerHTML = `<div class="brbar"><b id="brmoney"></b><span id="brsay" aria-live="polite"></span></div><div class="brcv" id="brcv" style="aspect-ratio:${aspect(l)}"></div>
      <div class="brtools n${l.tools.length}">${l.tools.map(k => `<button class="btn brtool" data-tool="${k}"><i class="brsw ${k}"></i><b>${KINDS[k].name} $${KINDS[k].cost}</b><small>${SHORT[k]}</small></button>`).join('')}</div>
      <div class="brtools two"><button class="btn ghost brtool" data-tool="cut">✂️ Remove</button><button class="btn ghost brtool" id="brundo">↩️ Undo</button><button class="btn brtool brdone" id="brdone">${v.done ? '✏️ Change' : '✅ Done'}</button></div>`;
    el.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', () => { PH.tool = b.dataset.tool; PH.sel = null; info(); drawPhone(); }));
    el.querySelector('#brundo').addEventListener('click', () => { if (!PH.undo.length) return; PH.ms = PH.undo.pop(); PH.sel = null; edited(); });
    el.querySelector('#brdone').addEventListener('click', () => report(true, !v.done));
    mount(el.querySelector('#brcv')); info(); return;
  }
  if (v.phase === 'bolt') {
    const step = stepOf(v), them = step === 'loosen', ms = ((them ? v.them.m : v.m) || []).map(q => [q[0], q[1], q[2], q[3], PIECES[q[4]]]);
    if (!step) { el.innerHTML = `${top}<div class="huntbig">🔧<b>All set</b></div><p class="say center">${v.loosed ? `You were never near ${esc(v.them.name)}'s bridge.` : v.them && !v.them.m.length ? `${esc(v.them.name)} built nothing. No bolts to loosen.` : ''}</p>`; return; }
    const jk = key + step; if (PH.jk !== jk) { PH.jk = jk; PH.j = null; PH.load = null; }
    PH.v = v; PH.bms = ms; PH.bstep = step;
    el.innerHTML = `<h2 class="brstep">${them ? `🔧 Loosen a bolt on ${esc(v.them.name)}'s bridge` : '🔩 Now tighten one of yours'}</h2><p class="say">${them ? 'Pieces marked ! or ✕ are easiest to break.' : 'Someone is loosening one of your bolts. Guess which, and it stays tight.'}</p>
      <div class="brcv" id="brcv" style="aspect-ratio:${aspect(l)}"></div><button class="btn big brgo ${them ? 'bad' : ''}" id="brgo" ${PH.j ? '' : 'disabled'}>${them ? 'Loosen it' : 'Tighten it'}</button>`;
    el.querySelector('#brgo').addEventListener('click', e => { if (!PH.j) return; e.target.disabled = true; send({ type: step, j: PH.j }); });
    if (v._me || live) mount(el.querySelector('#brcv')); return;
  }
  if (v.phase === 'result' && v.me) { const m = v.me; el.innerHTML = `${top}<div class="huntbig">${m.ok ? '✅' : '💥'}<b>${m.ok ? 'It held!' : `${m.dist}% across`}</b></div><p class="say center">+${m.own} for the bridge${m.ok ? ` ($${m.left} left)` : ''}</p>${m.sab ? `<p class="say center">🔧 Your loose bolt worked: +${m.sab}</p>` : ''}${m.caught ? `<p class="say center">🔩 You caught the loose bolt: +${m.caught}</p>` : ''}`; return; }
  if (v.phase === 'over') { el.innerHTML = `${top}<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Good games!'}</h2>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}`; return; }
  el.innerHTML = `${top}<div class="huntbig">${T.icon}<b>Watch the TV</b></div><p class="say center">${v.phase === 'check' ? 'The trucks are rolling up.' : 'Fingers crossed.'}</p>`;
}
const PAD = 0.62, aspect = l => `${l.W + PAD * 2} / ${l.hi - l.lo + PAD * 2}`;
const view = (l, w, h) => { const U = Math.min(w / (l.W + PAD * 2), h / (l.hi - l.lo + PAD * 2)); return { U, ox: (w - l.W * U) / 2, oy: (h - (l.hi - l.lo) * U) / 2 + l.hi * U }; };
function sized(cv, box) { const d = Math.min(window.devicePixelRatio || 1, 2.5), w = box.clientWidth, h = box.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); return [x, w, h]; }
function paint(box, l, ms) { const cv = document.createElement('canvas'); cv.className = 'brphcanvas'; box.append(cv); const go = () => { const [x, w, h] = sized(cv, box); if (!w) return; const T = view(l, w, h); still(x, l, T, w, h, true); built(x, l, T, ms, preview(l, ms).s); }; go(); requestAnimationFrame(go); }
function mount(box) {
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'brphcanvas'; hands(PH.cv); onArt(() => PH.cv.isConnected && drawPhone()); if (typeof ResizeObserver !== 'undefined') PH.ro = new ResizeObserver(() => PH.cv.isConnected && drawPhone()); }
  box.append(PH.cv); PH.ro?.disconnect(); PH.ro?.observe(box); drawPhone();
}
function drawPhone() {
  if (PH.raf) return; PH.raf = requestAnimationFrame(() => {
    PH.raf = 0; const box = PH.cv?.parentElement, v = PH.v; if (!box || !v) return; const [x, w, h] = sized(PH.cv, box); if (!w || !h) return;
    const l = lvOf(v), T = view(l, w, h), bolts = v.phase === 'bolt', ms = bolts ? PH.bms : PH.ms; PH.T = T;
    if (!PH.load) { PH.load = preview(l, ms); if (!bolts) info(); }
    still(x, l, T, w, h, true);
    if (!bolts) { x.fillStyle = '#ffffff70'; for (const q of spots(l)) { x.beginPath(); x.arc(...place(T, ...q), 3.5, 0, 7); x.fill(); } }
    const lone = bolts ? [] : loneJoints(l, ms);
    built(x, l, T, ms, PH.load.s, lone);
    for (const q of lone) { x.strokeStyle = '#ffd84a'; x.lineWidth = 3; x.setLineDash([5, 4]); x.beginPath(); x.arc(...place(T, ...q), T.U * 0.36, 0, 7); x.stroke(); x.setLineDash([]); }
    if (bolts) for (const j of joints(l, ms).filter(q => boltable(ms, q))) { const on = PH.j && PH.j[0] === j[0] && PH.j[1] === j[1], [px, py] = place(T, ...j); x.strokeStyle = on ? (PH.bstep === 'loosen' ? '#ff3b30' : '#3ddc6f') : '#fff'; x.lineWidth = on ? 5 : 2.5; x.beginPath(); x.arc(px, py, T.U * (on ? 0.34 : 0.24), 0, 7); x.stroke(); if (on) { x.font = `${Math.round(T.U * 0.7)}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🔧', px + T.U * 0.42, py - T.U * 0.42); } }
    const from = PH.drag?.from || PH.sel;
    if (!bolts && from && PH.tool !== 'cut') {
      for (const q of spots(l)) if (!refuse(l, ms, [...from, ...q, PH.tool])) { x.fillStyle = '#ffffffe0'; x.beginPath(); x.arc(...place(T, ...q), 8, 0, 7); x.fill(); }
      const [ax, ay] = place(T, ...from); x.strokeStyle = '#ffd84a'; x.lineWidth = 4; x.beginPath(); x.arc(ax, ay, T.U * 0.28, 0, 7); x.stroke();
      if (PH.drag?.to) { const m = [...from, ...PH.drag.to, PH.tool], bad = refuse(l, ms, m), [bx, by] = place(T, ...PH.drag.to); x.globalAlpha = bad ? 0.4 : 0.9; piece(x, PH.tool, ax, ay, bx, by, T.U); x.globalAlpha = 1; x.font = '900 17px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; const lab = bad || '$' + price(m), tw = x.measureText(lab).width + 16, tx = Math.max(tw / 2 + 2, Math.min(w - tw / 2 - 2, (ax + bx) / 2)), ty = Math.max(16, Math.min(ay, by) - 24); x.fillStyle = bad ? '#8d1b14' : '#10142a'; x.fillRect(tx - tw / 2, ty - 13, tw, 26); x.fillStyle = '#fff'; x.fillText(lab, tx, ty + 1); }
    }
  });
}
const near = (list, gx, gy, max) => { let best = null, bd = max * max; for (const q of list) { const d = (q[0] - gx) * (q[0] - gx) + (q[1] - gy) * (q[1] - gy); if (d < bd) { bd = d; best = q; } } return best; };
function hands(cv) {
  const at = e => { const r = cv.getBoundingClientRect(), T = PH.T; return T ? [((e.clientX - r.left) * (cv.clientWidth / r.width) - T.ox) / T.U, (T.oy - (e.clientY - r.top) * (cv.clientHeight / r.height)) / T.U] : null; };
  // The nearest dot this piece can go to, from well away; failing that the nearest dot, to say why not.
  const target = (g, from) => { const l = lvOf(PH.v), all = spots(l), at0 = near([from], g[0], g[1], 0.8); return at0 || near(all.filter(q => !refuse(l, PH.ms, [...from, ...q, PH.tool])), g[0], g[1], 1.4) || near(all, g[0], g[1], 1.1); };
  const add = (from, to) => { const l = lvOf(PH.v), m = [...from, ...to, PH.tool], bad = refuse(l, PH.ms, m); if (bad) { if (bad !== 'Too short') tell(bad + '.'); return false; } PH.undo.push(PH.ms); if (PH.undo.length > 60) PH.undo.shift(); PH.ms = [...PH.ms, m]; edited(); return true; };
  cv.addEventListener('pointerdown', e => {
    e.preventDefault(); const g = at(e), v = PH.v; if (!g || !v) return; try { cv.setPointerCapture(e.pointerId); } catch { /* gone already */ }
    const l = lvOf(v);
    if (v.phase === 'bolt') { const j = near(joints(l, PH.bms).filter(q => boltable(PH.bms, q)), g[0], g[1], 1.2); if (j) { PH.j = j; const b = document.getElementById('brgo'); if (b) b.disabled = false; drawPhone(); } return; }
    if (v.phase !== 'build') return;
    if (PH.tool === 'cut') {   // the piece nearest the finger
      let best = -1, bd = 0.8; PH.ms.forEach((m, i) => { const dx = m[2] - m[0], dy = m[3] - m[1], u = Math.max(0.1, Math.min(0.9, ((g[0] - m[0]) * dx + (g[1] - m[1]) * dy) / (dx * dx + dy * dy))), d = Math.hypot(g[0] - m[0] - dx * u, g[1] - m[1] - dy * u); if (d < bd) { bd = d; best = i; } });
      if (best >= 0) { PH.undo.push(PH.ms); PH.ms = PH.ms.filter((_, i) => i !== best); edited(); } else tell('Tap a piece to take it out.'); return;
    }
    const j = near(joints(l, PH.ms).concat(l.fix), g[0], g[1], 1.2), to = PH.sel && target(g, PH.sel);
    if (PH.sel && to && !refuse(l, PH.ms, [...PH.sel, ...to, PH.tool])) { const s = PH.sel; PH.sel = null; add(s, to); return; }   // tap a bolt, then tap a dot
    PH.sel = null; PH.drag = j ? { from: [j[0], j[1]], to: null } : null; if (!j) tell('Start from a bolt.'); drawPhone();
  });
  cv.addEventListener('pointermove', e => { if (!PH.drag) return; const g = at(e); if (!g) return; const D = PH.drag, to = target(g, D.from); const same = to && to[0] === D.from[0] && to[1] === D.from[1]; const nx = same ? null : to; if (String(nx) !== String(D.to)) { D.to = nx; drawPhone(); } });
  cv.addEventListener('pointerup', () => { const D = PH.drag; if (!D) return; PH.drag = null; if (D.to) add(D.from, D.to); else PH.sel = D.from; drawPhone(); });
  cv.addEventListener('pointercancel', () => { PH.drag = null; drawPhone(); });
}

// The highlight reel (js/reel.js): the bridge that gave way closest to the far side, the one loose bolt that did it, and the thriftiest bridge that held.
export function reelPicks(s) {
  const all = s.reel || [], top = (k, by) => all.filter(x => x.kind === k).sort(by)[0];
  return [top('fell', (a, b) => b.dist - a.dist), top('bolt', (a, b) => b.dist - a.dist), top('thrift', (a, b) => b.left - a.left)].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'fell' ? quote({ kick: x.dist >= 60 ? 'So close to the other side' : 'Not quite a bridge', text: `Made it ${x.dist}% of the way`, by: [N(x.pid)], byLine: 'Built by', foot: 'Splash!' })
    : x.kind === 'bolt' ? quote({ kick: 'One loose bolt', text: 'Down it went', by: [N(x.by)], byLine: 'Loosened by', crowd: [N(x.pid)], mood: 'sad', foot: `It was ${N(x.pid)}’s bridge` })
    : quote({ kick: 'The smartest bridge of the game', text: x.left > 0.01 ? `Held with ${Math.round(x.left * 100)}% of the money left` : 'It held', by: [N(x.pid)], byLine: 'Built by', foot: 'All the way across', end: 'cheer' }));
}
