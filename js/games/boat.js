// Party Boat (31 Dec; admin-linked TVs only): two teams share one deck, and the deck tips. Every turn everybody secretly
// picks a place to run to, or a thing on wheels to shove, or hangs on. Then it all happens at once, the boat leans toward
// the heavier side, and everything loose slides that way. Go off the end and you're overboard: 100 to the other team, and
// next turn you climb back on at that rail.
//   The shared weight is the game, not the bumping (Tom's worry was another Bump Off): nobody can push anybody. Weight
//   counts for more the further out it stands, so one person at the rail can tip a whole crowd in, themselves included.
//   Presents bring people out from the middle: 50 to 200 each, more the further out, and everybody who gets there AND
//   stays dry has all of it. So a crowd round a big present is what sinks it.
//   Things: the buffet and the piano weigh as much as two or three people and roll one place further than anybody slides, taking
//   whoever is in the way, even somebody hanging on.
//   Hanging on: no sliding, but you stay where you were, and never two turns running.
//   A team one short: somebody different carries the anchor each turn. They weigh double and count double, both ways, so
//   the two sides always pull, and risk, the same.
//   Three trips of four turns: calm, then the piano, then a sea with a wave announced each turn. The last turn is double.
// Phones show the lean if nobody else moved, teammates' locked places included, so a team can plan a tip together.
// The TV works a turn out in one call (boat-sim.js) and then plays it, so phone delay never matters.
// Art: Blender stills (tools/clips/boat.py), drawn on one <canvas> that is kept across redraws.
import { esc, payCard, nameList } from '../ui.js';
import { nth } from './say.js';
import { avatarUrl } from '../avatars.js';
import { RAIL, REACH, PLACES, THINGS, DUNK, worth, stepFor, canRun, placeOf, sail, payout, pulls } from './boat-sim.js';
export const REV = '2026-12-31-boat1';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=boat]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/boat.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'boat'; document.head.append(l); }

export const meta = {
  id: 'boat',
  teams: true,
  name: 'Party Boat',
  min: 4,
  max: 12,
  kids: true,
  blurb: 'Two teams, one tipping deck. Grab the presents and send the other team overboard.',
};
export const CAST = true;   // phones get everyone's character and colour

export const TURNS = 4;
export const TRIPS = {
  sunset: { name: 'Sunset Cruise', icon: '🌅', how: 'Grab a present, stay out of the sea. The deck tips toward the heavy side!', things: ['cake', 'buffet'] },
  dusk: { name: 'Dinner at Sea', icon: '🎹', how: 'Who brought a piano? It weighs as much as three people, and it rolls.', things: ['piano', 'cake'] },
  storm: { name: 'Rough Water', icon: '🌊', how: 'Now the sea pushes too. Check the wave before you run.', things: ['piano', 'buffet'] },
};
export const PLAN = ['sunset', 'dusk', 'storm'], SHORT_PLAN = ['sunset', 'storm'];
export const TIMES = { firstIntro: 8000, intro: 5000, firstAim: 32000, aim: 19000, allIn: 700, lead: 1700, play: 6000, result: 5200 };
export const TIMESUP_CLIP = [];       // no Time's up clip: the run starts right then
export const TEAMS = ['Team Sun', 'Team Moon'], COLORS = ['#ff8a3d', '#8f7dff'];

const T = s => s.teamNames || TEAMS;
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const kindOf = s => s.plan[Math.min(s.rd, s.rounds - 1)];
const turnNo = s => s.rd * TURNS + s.turn;
const isFinal = s => s.rd === s.rounds - 1 && s.turn >= TURNS - 1;
const side = (s, t) => s.players.filter(p => s.teamOf[p.pid] === t);
const big = s => Math.max(side(s, 0).length, side(s, 1).length);
const heft = (s, pid) => (s.heavy === pid ? 2 : 1);
const crew = s => s.players.map(p => ({ pid: p.pid, t: s.teamOf[p.pid], w: heft(s, p.pid) }));
const stat0 = () => ({ gifts: 0, wet: 0, tips: 0, held: 0, shove: 0 });

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'boat', players: players.map(p => ({ pid: p.pid, name: p.name })), rd: 0, turn: 0, round: 0, pts: [0, 0], scores: {}, stat: {}, seed: Math.floor(rnd() * 100000) };
  s.plan = [...(opts.short ? SHORT_PLAN : PLAN)]; s.rounds = s.plan.length;
  s.teamNames = Array.isArray(opts?.teamNames) && opts.teamNames.length === 2 ? opts.teamNames.map((n, i) => String(n || TEAMS[i]).slice(0, 18)) : null;
  // The sides picked on the phones, evened out to within one: the last to sit down (bots first) cross over.
  const pick = pid => opts?.teams?.[pid]; s.teamOf = {};
  if (players.every(p => pick(p.pid) === 0 || pick(p.pid) === 1)) players.forEach(p => { s.teamOf[p.pid] = pick(p.pid); });
  else { const l = players.map(p => p.pid); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } l.forEach((pid, i) => { s.teamOf[pid] = i % 2; }); }
  for (;;) { const n = [0, 1].map(t => side(s, t)), t = n[0].length > n[1].length ? 0 : 1; if (n[t].length - n[1 - t].length < 2) break; const l = [...n[t]].reverse(); s.teamOf[(l.find(p => String(p.pid).startsWith('bot-')) || l[0]).pid] = 1 - t; }
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); });
  intro(s, Date.now());
  return s;
}
function intro(s, now) {
  s.phase = 'site'; s.round++;   // never 'intro': the shell's Ready screen has that name
  s.turn = 0; s.deadline = now + (s.rd ? TIMES.intro : TIMES.firstIntro); s.mv = {}; s.lock = {}; s.tired = {}; s.go = null; s.res = null; s.gifts = []; s.wave = 0; s.heavy = '';
  const r = rng(s.seed + s.rd * 7);
  // Everybody starts near the middle, each team spread the same way on both sides of the mast.
  s.at = {}; for (const t of [0, 1]) side(s, t).forEach((p, i) => { const x = (1 + (i >> 1) % 2) * (i % 2 ? 1 : -1) * (t ? -1 : 1); s.at[p.pid] = x; });
  const flip = r() < 0.5 ? 1 : -1; s.things = TRIPS[kindOf(s)].things.map((id, i) => ({ id, x: (i ? 2 : -2) * flip }));
}
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function aim(s, now) {
  s.phase = 'aim'; s.round++; s.mv = {}; s.lock = {}; s.go = null; s.res = null;
  const r = rng(s.seed * 3 + turnNo(s)), hot = r() < 0.5 ? -1 : 1, far = 2 + Math.floor(r() * 3);
  // Most of the presents are on one side, so everybody wants to be where everybody else's weight will be. One small one is
  // on the other side, for whoever sees it coming.
  s.gifts = [hot * far, -hot * (1 + Math.floor(r() * 2))]; if (s.players.length > 5) s.gifts.push(hot * (far > 2 ? far - 1 - Math.floor(r() * (far - 2)) : 4));
  // The sea pushes one side down in the last trip, and twice as hard on the last turn.
  s.wave = kindOf(s) === 'storm' ? (r() < 0.5 ? -1 : 1) * Math.round(stepFor(s.players.length) * (isFinal(s) ? 2 : 1)) : 0;
  const a = [0, 1].map(t => side(s, t)), t = a[0].length < a[1].length ? 0 : a[1].length < a[0].length ? 1 : -1; s.heavy = t < 0 || !a[t].length ? '' : a[t][turnNo(s) % a[t].length].pid;
  s.deadline = now + (turnNo(s) === 0 ? TIMES.firstAim : TIMES.aim);
}
const loaded = s => s.players.map(p => ({ pid: p.pid, at: s.at[p.pid], w: heft(s, p.pid), m: s.mv[p.pid] }));
function go(s, now) {
  s.go = sail(loaded(s), s.things, s.wave, s.players.length); s.go.from = { ...s.at };
  s.go.pull = pulls(s.players.map(p => ({ x: s.go.people[p.pid].x, w: heft(s, p.pid) })), s.go.things, s.wave);
  s.phase = 'go'; s.round++; s.deadline = now + TIMES.lead + TIMES.play;
}
function score(s, now) {
  const x = isFinal(s) ? 2 : 1, r = s.go, pay = payout(r, crew(s), s.gifts), d = Math.sign(r.tip);
  s.res = s.players.map(p => { const q = r.people[p.pid], m = s.mv[p.pid]; return { pid: p.pid, t: s.teamOf[p.pid], k: m?.k || '', wet: q.wet, by: q.by === undefined ? '' : r.things[q.by].id, gift: pay.got[p.pid] * x, dunk: q.wet ? DUNK * heft(s, p.pid) * x : 0, took: 0 }; });
  // Who tipped it: on each team, whoever pulled hardest toward the side that went down gets the credit for the others' swims.
  if (d) for (const t of [0, 1]) {
    const best = side(s, t).map(p => { const q = r.people[p.pid]; return [p.pid, (q.x * d + (q.item !== undefined ? q.dir * d * 2 : 0)) * heft(s, p.pid)]; }).sort((a, b) => b[1] - a[1])[0], n = s.res.filter(q => q.t !== t && q.wet).length;
    if (best && best[1] > 0 && n) { s.res.find(q => q.pid === best[0]).took = n; s.stat[best[0]].tips += n; }
  }
  for (const q of s.res) { s.scores[q.pid] += q.gift; const st = s.stat[q.pid]; if (q.gift) st.gifts++; if (q.wet) st.wet++; if (q.k === 'hold' && !q.wet && r.tip) st.held++; if (q.k === 'push') st.shove++; }
  s.won = pay.pts.map(n => n * x); s.pts = s.pts.map((n, t) => n + s.won[t]);
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
function nextTurn(s, now) {
  s.tired = {}; for (const p of s.players) { if (s.mv[p.pid]?.k === 'hold') s.tired[p.pid] = 1; const q = s.go.people[p.pid]; if (q) s.at[p.pid] = q.wet ? Math.sign(q.end) * RAIL : q.end; }
  // What went over the side is replaced from below deck, near the mast; no two things stand in one place.
  const r = rng(s.seed * 5 + turnNo(s)), used = []; s.things = s.go.things.map(q => { let x = q.gone ? Math.floor(r() * 3) - 1 : q.end; while (used.includes(x)) x += x > 0 ? -1 : 1; used.push(x); return { id: q.id, x }; });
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

// A phone's move: { type: 'move', n: the turn it is for, k: 'run', x } | { k: 'push', i: which thing, d: -1 or 1 } | { k: 'hold' }, lock.
// A place that was picked but not locked in still counts when the time runs out.
function setMove(s, pid, a) {
  if (s.phase !== 'aim' || s.scores[pid] === undefined || s.lock[pid] || a.n !== turnNo(s)) return false;
  if (a.k === 'run') { if (!Number.isInteger(a.x) || !canRun(s.at[pid], a.x)) return false; s.mv[pid] = { k: 'run', x: a.x }; }
  else if (a.k === 'push') { const q = Number.isInteger(a.i) && s.things[a.i]; if (!q || !canRun(s.at[pid], q.x) || (a.d !== 1 && a.d !== -1)) return false; s.mv[pid] = { k: 'push', i: a.i, d: a.d }; }
  else if (a.k === 'hold') { if (s.tired[pid]) return false; s.mv[pid] = { k: 'hold' }; }
  else return false;
  return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'undo' && s.phase === 'aim' && a.n === turnNo(s) && s.lock[pid]) { delete s.lock[pid]; return s; }
  if (a?.type !== 'move' || !setMove(s, pid, a)) return s;
  if (a.lock) { s.lock[pid] = 1; if (s.players.every(p => s.lock[p.pid])) s.deadline = Math.min(s.deadline, now + TIMES.allIn); }
  return s;
}
// A pick that isn't locked in yet changes nothing anybody else can see, so it skips the full update.
export function liveAct(s, pid, a) { if (a?.type !== 'move' || a.lock) return false; setMove(s, pid, a); return true; }

export function endAwards(s) {
  if (turnNo(s) < 2) return [];
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[r[0].pid][k]; return n >= min && s.stat[r[1].pid][k] < n ? [r[0].name, n] : null; };
  let t; if ((t = top('tips', 3))) out.push(['⚓ Dead Weight', t[0], `tipped ${t[1]} of the others into the sea`]);
  if ((t = top('gifts', 3))) out.push(['🎁 Gift Grabber', t[0], `kept ${t[1]} presents dry`]);
  if ((t = top('wet', 3))) out.push(['🐟 Mostly Fish', t[0], `went overboard ${t[1]} times`]);
  if ((t = top('held', 2))) out.push(['🧲 Barnacle', t[0], `hung on through ${t[1]} tips`]);
  if ((t = top('shove', 4))) out.push(['🎹 Piano Mover', t[0], `shoved the furniture ${t[1]} times`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  sunset: ['Two teams, one boat, and the deck tips toward the heavy side. Grab a present, and try not to be there when it goes.'],
  dusk: ['Dinner is served. Somebody brought a piano. On wheels. On a boat.'],
  storm: ['The sea has started joining in. Check the wave before you run.'],
  aim: ['Pick your place.', 'Lovely presents. Shame about the floor.', 'Where is everybody else going?', 'The rail pays best. The rail is also the problem.', 'Run, shove or hang on.'],
  last: ['Last turn, double points, and a very big wave.'],
  go: ['And everybody runs!', 'Weight on deck!', 'Hold on to something.', 'Here she goes.'],
  many: ['That is most of the party in the sea.', 'That is a lot of life jackets.', 'The fish were not expecting guests.'],
  some: ['Somebody is swimming.', 'And over they go.', 'The sea is free, at least.'],
  one: ['Just the one in the water. How lonely.', 'One guest has left the party.'],
  none: ['Everybody is still dry. Suspicious.', 'Perfectly balanced. How dull.', 'Not even a wet sock.'],
};
const mood = s => { const n = s.res.filter(r => r.wet).length; return !n ? 'none' : n === 1 ? 'one' : n >= s.players.length / 2 ? 'many' : 'some'; };
const winners = s => (s.pts[0] === s.pts[1] ? [0, 1] : s.pts[0] > s.pts[1] ? [0] : [1]);
const winText = s => { const w = winners(s); return w.length > 1 ? `${T(s)[0]} and ${T(s)[1]} tie!` : `${T(s)[w[0]]} wins!`; };
export function narration(s) {
  if (s.phase === 'site') return SAY[kindOf(s)][0];
  if (s.phase === 'aim') return isFinal(s) ? SAY.last[0] : s.turn ? nth(SAY.aim, turnNo(s)) : '';
  if (s.phase === 'go') return nth(SAY.go, turnNo(s));
  if (s.phase === 'result') return nth(SAY[mood(s)], turnNo(s));
  if (s.phase === 'over') return winners(s).length > 1 ? "It's a tie!" : 'The party is over, and one team is a lot drier.';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') { const f = TRIPS[kindOf(s)]; return { sound: 'join', wait: 300, title: f.name, sub: `${f.icon} Trip ${s.rd + 1} of ${s.rounds}` }; }
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'result') return { sound: 'points', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Back in the harbor!', sub: winText(s), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) {
  if (v.phase !== 'result') return [];
  return v.res.flatMap(r => (r.took > 1 ? [[r.name, 'wow', 1]] : r.wet ? [[r.name, 'sad', 0]] : r.gift ? [[r.name, 'happy', 0]] : []));
}

// ---------- bots ----------
// They picture a few ways the others might move, try each of their own choices against those, and take the best for the
// team, give or take: a wobble keeps them beatable and stops them all having the same idea.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'aim' || v.lock) return null;
  const me = v.floor.find(f => f.pid === v.me); if (!me) return null;
  const opts = PLACES.filter(x => canRun(me.x, x)).map(x => ({ k: 'run', x })); if (!v.tired) opts.push({ k: 'hold' }); v.things.forEach((q, i) => { if (canRun(me.x, q.x)) opts.push({ k: 'push', i, d: -1 }, { k: 'push', i, d: 1 }); });
  const near = f => v.gifts.filter(x => canRun(f.x, x)), any = l => l[Math.floor(rnd() * l.length)], sum = opts.map(() => rnd() * 150), K = 6;
  for (let k = 0; k < K; k++) {
    const crowd = v.floor.map(f => { const q = near(f), z = rnd(), m = f.mv || (z < 0.5 && q.length ? { k: 'run', x: any(q) } : z < 0.62 ? { k: 'hold' } : z < 0.72 ? { k: 'push', i: Math.floor(rnd() * v.things.length), d: rnd() < 0.5 ? -1 : 1 } : { k: 'run', x: any(PLACES.filter(x => canRun(f.x, x) && Math.abs(x) < RAIL)) }); return { pid: f.pid, at: f.x, w: f.w, m }; }), mine = crowd.find(c => c.pid === v.me);
    opts.forEach((m, i) => { mine.m = m; const p = payout(sail(crowd, v.things, v.wave, v.floor.length), v.floor, v.gifts).pts; sum[i] += (p[v.side] - p[1 - v.side]) / K; });
  }
  return { type: 'move', n: v.n, ...opts[sum.indexOf(Math.max(...sum))], lock: 1 };
}

// ---------- views ----------
const teamsOf = s => [0, 1].map(t => ({ name: T(s)[t], members: side(s, t).map(p => p.name), score: s.pts[t] }));
const floorOf = s => s.players.map(p => ({ pid: p.pid, name: p.name, t: s.teamOf[p.pid], x: s.at[p.pid], w: s.phase === 'site' ? 1 : heft(s, p.pid) }));
export function tvView(s) {
  const f = TRIPS[kindOf(s)], res = s.phase === 'result';
  return {
    phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: turnNo(s), kind: kindOf(s), name: f.name, how: f.how, final: isFinal(s), seed: s.seed,
    teams: teamsOf(s), floor: floorOf(s).map(q => ({ ...q, ...(s.phase === 'aim' && s.lock[q.pid] ? { in: 1 } : {}) })),
    things: s.things, gifts: s.gifts, wave: s.wave,
    go: s.phase === 'go' || res ? { ...s.go, mv: Object.fromEntries(s.players.map(p => [p.pid, s.mv[p.pid]?.k || ''])) } : null,
    res: res ? s.res.map(r => ({ ...r, name: nameOf(s, r.pid) })) : null, ...(res ? { won: s.won } : {}),
    ...(s.phase === 'over' ? { win: winText(s) } : {}),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const f = TRIPS[kindOf(s)], t = s.teamOf[pid], v = { phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: turnNo(s), final: isFinal(s), score: s.pts[t], me: pid, side: t, team: T(s)[t], key: s.seed + '.' + turnNo(s) };
  if (s.phase === 'site') Object.assign(v, { name: f.name, icon: f.icon, how: f.how, mates: side(s, t).filter(p => p.pid !== pid).map(p => p.name) });
  if (s.phase === 'aim') Object.assign(v, { kind: kindOf(s), floor: floorOf(s).map(q => (q.pid !== pid && q.t === t && s.lock[q.pid] ? { ...q, mv: s.mv[q.pid] } : q)), things: s.things, gifts: s.gifts, wave: s.wave, tired: !!s.tired[pid], lock: !!s.lock[pid], ...(s.lock[pid] ? { mv: s.mv[pid] } : {}), ...(s.heavy === pid ? { heavy: 1 } : {}) });
  if (s.phase === 'go') v.did = s.mv[pid]?.k || '';
  if (s.phase === 'result') { const r = s.res.find(q => q.pid === pid); Object.assign(v, r ? { gift: r.gift, wet: r.wet, by: r.by, took: r.took, k: r.k, dunk: r.dunk } : { k: '' }); v.won = s.won[t]; v.lost = s.won[1 - t]; v.tip = s.go.tip; v.last = isFinal(s); }
  if (s.phase === 'over') { const w = winners(s); v.won = w.includes(t); v.place = v.won ? 1 : 2; v.tied = w.length > 1; v.winLine = winText(s); v.stat = s.stat[pid]; }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'site' || v.phase === 'go' || v.phase === 'result') return { wait: true, calm: true };
  if (v.phase === 'aim') return v.lock ? { wait: true, now: 'Locked in. Waiting for the others.' } : { now: 'Pick where to run.' };
  return null;
}
// A latecomer joins the smaller side by the mast and plays from the next pick.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  const t = side(s, 0).length <= side(s, 1).length ? 0 : 1; s.players.push({ pid: p.pid, name: p.name }); s.teamOf[p.pid] = t; s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); s.at[p.pid] = 0;
  if (s.go) { s.go.people[p.pid] = { x: 0, end: 0, wet: false }; s.go.from[p.pid] = 0; }
  if (s.res) s.res.push({ pid: p.pid, t, k: '', wet: false, by: '', gift: 0, dunk: 0, took: 0 });
}

// ---------- the TV ----------
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, done: new Set(), shake: 0, fx: [], ang: 0 };
const thingName = id => THINGS[id]?.name || 'piano';
// The story of the turn in one line: the best thing that happened.
export function headline(v) {
  if (v.phase === 'site') return v.how;
  if (v.phase === 'aim') return v.wave ? `A ${v.final ? 'huge ' : ''}wave will push the ${v.wave < 0 ? 'left' : 'right'} side down!` : v.n === 0 ? 'Pick where to run on your phone!' : 'Where will you run?';
  if (v.phase === 'go') return 'Everybody run!';
  const wet = v.res.filter(r => r.wet), k = [...v.res].sort((a, b) => b.took - a.took)[0], rolled = wet.filter(r => r.by);
  if (!wet.length) return v.go.tip ? 'It tipped, and everybody hung in there!' : 'Perfectly balanced!';
  if (wet.length === v.res.length) return 'Everybody overboard!';
  if (k.took > 1 && k.wet) return `${k.name} went down and took ${k.took} of them along!`;
  if (rolled.length > 1) return `The ${thingName(rolled[0].by)} took ${rolled.length} people with it!`;
  if (k.took > 1) return `${k.name} tipped ${k.took} of them in!`;
  if (wet.length < 4) return `${nameList(wet.map(r => r.name))} went overboard!`;
  return `${wet.length} people overboard!`;
}
const teamHtml = (v, t) => `<div class="btteam t${t}"><b>${esc(v.teams[t].name)}</b><strong>${v.teams[t].score}</strong>${v.won?.[t] ? `<em>+${v.won[t]}</em>` : ''}</div>`;
const headHtml = v => `${teamHtml(v, 0)}<div class="btmid"><p class="btchip">${v.phase === 'site' ? `Trip ${v.rd} of ${v.of}` : `${esc(v.name)} · turn ${v.turn} of ${v.turns}`}${v.final ? ' · <em>double points</em>' : ''}</p><h2 class="btcall">${esc(headline(v))}</h2></div>${teamHtml(v, 1)}`;
const panelKey = v => `${v.seed}.${v.floor.length}`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopBoat();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(v.win)}</h2><p class="lede">${v.teams.map(t => `${esc(t.name)} ${t.score}`).join(' · ')}</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div></div>`;
    return;
  }
  const h = headHtml(v);
  el.innerHTML = `<div class="stage btstage ${v.fresh ? 'enter' : ''}"><div class="panel btpanel" data-bt="${panelKey(v)}"><div class="btsea" id="btsea"></div><div class="bthead">${h}</div><div class="btfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div></div>`;
  E.head = h; const host = el.querySelector('#btsea');
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'btcanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); E.fx = []; E.prev = null; E.ang = 0; }
  host.append(E.cv); setView(v); loadArt(); if (!E.raf) E.raf = requestAnimationFrame(frame);
}
// One game keeps one canvas: only the words over it change.
export function keepTV(v, el) {
  const p = el.querySelector('.btpanel');
  if (v.fresh || v.phase === 'over' || !p || !E.cv?.isConnected || p.dataset.bt !== panelKey(v)) return false;
  const h = headHtml(v); if (E.head !== h) { E.head = h; p.querySelector('.bthead').innerHTML = h; }
  setView(v); return true;
}
function setView(v) {
  const key = `${v.seed}.${v.n}.${v.phase}`;
  if (key !== E.key) { E.prev = E.v?.phase === 'result' && v.phase === 'aim' && E.v.go ? E.v.go : null; if (v.phase === 'go') { E.done.clear(); E.fx = []; } E.key = key; E.t0 = performance.now(); }
  E.v = v;
}
function stopBoat() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; }

// ---- art ----
const ART = {}; let BODY = null;
const TH = { cake: 0, buffet: 1, piano: 2, 50: 3, 100: 4, 200: 5 };
export function loadArt() {
  if (BODY !== null || typeof Image === 'undefined') return; BODY = 0;
  const at = (n, d = 'boat') => new URL(`../../art/${d}/${n}?v=${REV}`, import.meta.url).href, get = (n, src) => { const im = new Image(); im.onload = () => { ART[n] = im; if (PH.cv?.isConnected) drawPad(); }; im.src = src; };
  for (const n of ['sunset', 'dusk', 'storm', 'deck', 'things', 'body', 'tint']) get(n, at(n + '.webp')); get('splash', at('splash.webp', 'bumpoff'));
  fetch(at('body.json')).then(r => r.json()).then(j => { BODY = j; }).catch(() => { BODY = null; });
}
// Every picture is redrawn once at the size it is shown, so a frame only copies pixels and never scales them.
const FIT = new Map();
function fit(id, im, w, h) {
  const k = `${id}.${w}x${h}`, was = FIT.get(k); if (was) return was;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
  if (FIT.size > 60) FIT.clear(); FIT.set(k, c); return c;
}
// The part of each square picture in a strip that has anything in it, as shares of its side. Most of a pose is empty, and a TV
// pays for every empty pixel it draws, tilted ones most of all.
const BOUNDS = {};
function bounds(id) {
  const im = ART[id]; if (BOUNDS[id] || !im) return BOUNDS[id]; const n = Math.round(im.width / im.height), S = 100, c = document.createElement('canvas'); c.width = n * S; c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n * S, S); const d = x.getImageData(0, 0, n * S, S).data;
  return (BOUNDS[id] = Array.from({ length: n }, (_, k) => { let l = S, t = S, r = 0, b = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) if (d[((j * n * S) + k * S + i) * 4 + 3] > 6) { l = Math.min(l, i); r = Math.max(r, i + 1); t = Math.min(t, j); b = Math.max(b, j + 1); } return [Math.max(0, l - 1) / S, Math.max(0, t - 1) / S, Math.min(S, r + 1) / S, Math.min(S, b + 1) / S]; }));
}
// Picture k of a strip whose squares are s wide, its corner at X, Y.
function cell(x, strip, id, k, s, X, Y) { const [l, t, r, b] = bounds(id)[k], sx = Math.floor(l * s), sy = Math.floor(t * s), w = Math.ceil(r * s) - sx, h = Math.ceil(b * s) - sy; x.drawImage(strip, k * s + sx, sy, w, h, X + sx, Y + sy, w, h); }
// Both teams' passengers: the strip of poses with the vest in the team's colour, F pixels a pose.
const SHEETS = new Map();
function sheet(color, F) {
  if (!BODY || !ART.body || !ART.tint) return null;
  let c = SHEETS.get(color + F); if (c) return c;
  const w = F * BODY.poses.length, t = document.createElement('canvas'); t.width = w; t.height = F; const y = t.getContext('2d');
  y.drawImage(ART.tint, 0, 0, w, F); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, w, F);
  c = document.createElement('canvas'); c.width = w; c.height = F; const x = c.getContext('2d');
  x.drawImage(ART.body, 0, 0, w, F); x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(ART.body, 0, 0, w, F);
  if (SHEETS.size > 8) SHEETS.clear(); SHEETS.set(color + F, c); return c;
}
const PLAIN = ['#ff5f57', '#ffd84a', '#2f8cff', '#7be36b', '#c79bff', '#ff9b3d', '#26c6b0', '#ff5fb0'], INK = '#131b3f';
function faceFor(pid) {
  let a = E.A.get(pid); if (!a) { a = { pid, bob: (E.A.size * 1.7) % 6 }; E.A.set(pid, a); }
  const i = document.querySelector(`.btfaces [data-pid="${CSS.escape(pid)}"]`); if (!i || (i.innerHTML && i.innerHTML === a.html)) return a;
  if (!i.innerHTML) {   // the sample round's players have no characters: a plain head in a colour of their own
    if (a.face || performance.now() - E.t0 < 300) return a;
    const c = a.face = document.createElement('canvas'), n = [...E.A.keys()].indexOf(pid); c.width = c.height = 128; const x = c.getContext('2d'); a.html = '';
    x.fillStyle = PLAIN[(n + 3) % PLAIN.length]; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const q of [44, 84]) { x.beginPath(); x.arc(q, 54, 15, 0, 7); x.fill(); } x.fillStyle = INK; for (const q of [46, 82]) { x.beginPath(); x.arc(q, 55, 7, 0, 7); x.fill(); } x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = INK; x.beginPath(); x.arc(64, 74, 18, 0.4, 2.74); x.stroke();
    return a;
  }
  a.html = i.innerHTML; const img = i.querySelector('img'), svg = i.querySelector('svg'), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (img || svg) { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 128, 128); a.face = c; }; im.src = img ? img.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"')); }
  else { x.font = '100px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 64, 70); a.face = c; }
  return a;
}
const TAGS = new Map();
function tag(text, px, fill = '#fff') {
  const k = text + '|' + px + '|' + fill; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px Outfit, system-ui, sans-serif`; x.font = font;
  const lw = Math.ceil(px * 0.24); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = INK; x.fillStyle = fill;
  x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
  if (TAGS.size > 300) TAGS.clear(); TAGS.set(k, c); return c;
}
const put = (x, c, cx, cy, k = 1, al = 1) => { x.globalAlpha = al; x.drawImage(c, cx - (c.width * k) / 2, cy - (c.height * k) / 2, c.width * k, c.height * k); x.globalAlpha = 1; };
const short = (n, m = 9) => (n.length > m ? n.slice(0, m - 1) + '…' : n);
const clamp = (q, a = 0, b = 1) => Math.max(a, Math.min(b, q)), ease = q => 1 - (1 - clamp(q)) ** 3, both = q => { const k = clamp(q); return k * k * (3 - 2 * k); };
let mod = null; const snd = n => { if (mod) { try { mod.play(n); } catch {} } else import('../sfx.js').then(m => { mod = m; m.play(n); }).catch(() => {}); };

// How the boat's picture maps to the deck (tools/clips/boat.py): one camera, 24 degrees down. A place is `u` pixels.
const SQ = 0.4067, CO = 0.9135, DECK = { w: 13, h: 6.8, z: 1.0, parts: [[0.09, 0.42, 0.91, 0.975], [0.46, 0, 0.54, 0.42], [0.31, 0.09, 0.46, 0.42], [0.54, 0.09, 0.69, 0.42], [0.09, 0.3, 0.31, 0.42], [0.69, 0.3, 0.91, 0.42]] }, THW = 2.4, THZ = 0.75, WET = 5.15;
// The turn, in seconds after the run starts: run, shove, weigh, lean, slide, splash, back level.
export const BEAT = { shove: 0.95, weigh: 1.6, lean: 2.55, slide: 2.95, level: 4.7 };
const PULL = 15, rest = v => { const l = pulls(v.floor, v.things, v.wave * 0); return clamp((l[1] - l[0]) / stepFor(v.floor.length), -3, 3) * 0.013; };
const slid = t => (t <= 0 ? 0 : 0.5 * PULL * t * t);   // how far a loose thing has gone, t seconds into the slide
// Where somebody is along the deck, T seconds into the turn; x past WET means off the end, `off` seconds ago.
export function along(G, pid, T) {
  const p = G.people[pid], x0 = G.from[pid], d = Math.sign(G.tip); if (!p) return { x: 0 };
  if (T < BEAT.shove) { const q = both(T / BEAT.shove); return { x: x0 + (p.x - x0) * q, run: p.x !== x0 && T > 0 ? Math.sign(p.x - x0) : 0 }; }
  const t = T - BEAT.slide; if (t <= 0 || !d) return { x: p.x };
  const stop = p.wet ? 99 : Math.abs(p.end - p.x), own = p.hold ? 0 : p.by === undefined ? stop : Math.min(stop, Math.abs(G.tip)); let go = Math.min(own, slid(t));
  if (p.by !== undefined) { const q = G.things[p.by]; go = Math.max(go, Math.min(stop, (q.x - p.x) * d + 0.55 + slid(t) * 1.5)); }
  const x = p.x + d * go, lim = WET - Math.abs(p.x) * Math.sign(p.x * d || 1);
  if (p.wet && go >= lim) {   // over the edge: seconds since then
    const own = Math.sqrt((2 * lim) / PULL), th = p.by === undefined ? 9 : Math.sqrt((2 * Math.max(0, lim - (G.things[p.by].x - p.x) * d - 0.55)) / (PULL * 1.5)), at = p.hold ? th : p.by !== undefined && Math.abs(G.tip) < lim ? th : Math.min(own, th);
    return { x: d * WET, off: t - at, d };
  }
  return { x, slide: go > 0.02 && go < stop ? d : 0 };
}
function thingAt(G, i, T) {
  const q = G.things[i], d = Math.sign(G.tip); if (T < BEAT.shove) return { x: q.x0 };
  if (T < BEAT.slide || !d) return { x: q.x0 + (q.x - q.x0) * ease((T - BEAT.shove) / 0.55) };
  const go = Math.min(q.gone ? 99 : Math.abs(q.end - q.x), slid(T - BEAT.slide) * 1.5), lim = 5.3 - q.x * d;
  return q.gone && go >= lim ? { x: d * 5.3, off: T - BEAT.slide - Math.sqrt((2 * lim) / (PULL * 1.5)), d } : { x: q.x + d * go };
}
// Sky and sea, painted once; and the near water, a strip with a wavy top that hides the foot of the hull.
function still(v, w, h, wl) {
  const key = `${v.kind}.${w}x${h}.${ART[v.kind] ? 1 : 0}`; if (E.bgKey === key) return;
  const c = E.bg || (E.bg = document.createElement('canvas')); c.width = w; c.height = h; const x = c.getContext('2d', { alpha: false }), im = ART[v.kind];
  x.fillStyle = { sunset: '#d9808a', dusk: '#3a2f7a', storm: '#2f4252' }[v.kind]; x.fillRect(0, 0, w, h); if (im) { const k = Math.max(w / im.width, h / im.height); x.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) * 0.5, im.width * k, im.height * k); }
  const f = E.front || (E.front = document.createElement('canvas')), W = w + 240, C = { sunset: ['#4a7fa8', '#123f66', '#ffd9b8'], dusk: ['#4b3a8a', '#141a4a', '#e8b4e0'], storm: ['#3d6470', '#0f2a35', '#cfe6e6'] }[v.kind]; f.width = W; f.height = h - wl + 24; const y = f.getContext('2d');
  const top = (o, a) => { y.beginPath(); y.moveTo(0, f.height); for (let i = 0; i <= W; i += 6) y.lineTo(i, 14 + o + Math.sin((i / 120) * Math.PI * 2) * a + Math.sin((i / 48) * Math.PI) * a * 0.35); y.lineTo(W, f.height); y.closePath(); };
  top(0, 5); y.fillStyle = C[2]; y.fill(); top(4, 5); const g = y.createLinearGradient(0, 0, 0, f.height); g.addColorStop(0, C[0]); g.addColorStop(1, C[1]); y.fillStyle = g; y.fill();
  y.globalAlpha = 0.28; y.fillStyle = C[2]; for (let i = 0; i < 70; i++) { const q = (i * 97) % W, z = 34 + ((i * 53) % Math.max(1, f.height - 40)); y.fillRect(q, z, 26 + (i % 5) * 13, 2.5); } y.globalAlpha = 1;
  E.bgKey = key;
}

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const lite = document.body.classList.contains('lite'), cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (lite ? 720 : 960) / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  // Only bobbing outside the turn itself, so every other frame is plenty there.
  const el = Math.max(0, (t - E.t0) / 1000), size = w + 'x' + h; if (v.phase !== 'go' && el > 1.6 && E.size === size && t - (E.drew || 0) < 30) return;
  E.drew = t; E.size = size;
  const x = E.ctx, ts = t / 1000, u = Math.min(w / 13.4, h / 6.75), cx = w / 2, cy = h * 0.6, wl = Math.round(cy + u * 1.72), G = v.go, live = v.phase === 'go', T = live ? el - TIMES.lead / 1000 : G ? 99 : -9;
  still(v, w, h, wl);

  // Sounds, each once, as the turn gets to them.
  const once = (k, at, f) => { if (live && T >= at && !E.done.has(k)) { E.done.add(k); f(); } };
  if (live) {
    for (let c = 3; c > 0; c--) once('c' + c, -0.45 * c, () => snd('pop'));
    once('run', 0, () => snd('whoosh')); if (G.things.some(q => q.x !== q.x0)) once('shove', BEAT.shove, () => snd('noise-whip'));
    once('weigh', BEAT.weigh, () => snd('drumroll')); once('lean', BEAT.lean, () => { snd(G.tip ? 'noise-slidedown' : 'ding'); if (v.wave) snd('ice-splash'); });
    once('end', BEAT.level + 0.25, () => { const n = Object.values(G.people).filter(p => p.wet).length; snd(n >= v.floor.length / 2 ? 'cheer' : n ? 'laugh' : 'crowd-aww'); });
  }
  // The lean: a little one from where everybody stands now, the real one in the turn.
  const tip = G ? G.tip * 0.066 : 0, lean = live ? (T < BEAT.weigh ? E.ang0 * (1 - both((T + 0.5) / 1)) : T < BEAT.lean ? Math.sin((T - BEAT.weigh) * 13) * 0.012 : T < BEAT.level ? tip * (1 - Math.exp(-(T - BEAT.lean) * 5) * Math.cos((T - BEAT.lean) * 7)) : tip * (1 - both((T - BEAT.level) / 0.8))) : v.phase === 'aim' ? rest(v) * both(el / 0.9) : 0;
  if (!live) E.ang0 = lean; const a = lean + Math.sin(ts * 1.1) * (v.kind === 'storm' ? 0.013 : 0.006), bob = Math.sin(ts * 1.5) * u * (v.kind === 'storm' ? 0.08 : 0.04), ca = Math.cos(a), sa = Math.sin(a), py = u * 0.9;
  // From a place on the deck (x along, y toward the back, z up) to the picture, tipped with the boat.
  const at = (X, Y, Z) => { const px = X * u, q = -(Z * CO + Y * SQ) * u - py; return [cx + px * ca - q * sa, cy + py + bob + px * sa + q * ca]; };

  E.shake *= 0.86; const sh = E.shake > 0.03 ? E.shake * h * 0.008 : 0; x.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh : 0, sh ? Math.cos(t * 0.11) * sh : 0);
  x.drawImage(E.bg, 0, 0);
  if (v.kind === 'storm' && !lite) { x.strokeStyle = '#cfe6e655'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 26; i++) { const X = ((i * 0.377 + ts * 0.35) % 1) * (w + 60) - 30, Y = ((i * 0.619 + ts * 1.7) % 1) * h; x.moveTo(X, Y); x.lineTo(X + 7, Y + 24); } x.stroke(); }

  const n = v.floor.length, F = Math.round(u * (n > 8 ? 2.0 : 2.3)), scale = F / u / 2.3, np = Math.round(Math.max(15, u * 0.27)), labels = [];
  // Everybody has a lane of their own (front to back) and a small step to the side, so twelve fit on one place.
  const lanes = n > 8 ? 4 : n > 5 ? 3 : 2, lastGo = G || E.prev, wets = lastGo ? v.floor.filter(f => lastGo.people[f.pid]?.wet).map(f => f.pid) : [], who = v.floor.map((f, i) => {
    const lane = i % lanes, Y = 1.05 - (lane * 2.05) / (lanes - 1), jx = ((Math.floor(i / lanes) % 3) - (n > lanes * 2 ? 1 : n > lanes ? 0.5 : 0)) * 0.2 + (lane / (lanes - 1) - 0.5) * 0.4, o = { f, i, Y, a: faceFor(f.pid), pose: 'idle', z: 0, rot: 0, flip: 1 }, bobs = o.a.bob;
    let q = { x: f.x }; if (G) q = along(G, f.pid, T); else if (E.prev?.people[f.pid]?.wet && el < 0.9) q = { x: Math.sign(f.x) * WET, back: el / 0.9 };
    o.X = q.x + jx * (q.off === undefined ? 1 : 0); const sea = wets.indexOf(f.pid), swim = [Math.sign(q.x || 1) * (5.95 - Math.max(0, sea) * (n > 8 ? 0.72 : 0.95)), sea % 2 ? -0.95 : -0.2];
    if (q.off !== undefined) {   // over the edge, a turn in the air, and in
      const k = q.off / 0.62; o.d = q.d; o.wet = k >= 1; const [ax, ay] = at(q.d * WET, Y, 0.1), bx = cx + swim[0] * u, by = wl + u * 0.15 - swim[1] * u * SQ;
      if (k < 1) { o.pose = 'fly'; o.S = [ax + (bx - ax) * k, ay + (by - ay) * k * k - Math.sin(k * Math.PI) * u * 0.75]; o.rot = q.d * k * 2.2; o.flip = q.d; }
      else { o.pose = 'swim'; o.S = [bx, by + Math.sin(ts * 3 + bobs) * u * 0.06]; o.sp = q.off - 0.62; if (live) once('w' + f.pid, T - 0.001, () => { if (t - (E.thud || 0) > 80) { E.thud = t; snd('ice-splash'); } E.shake = Math.min(1, E.shake + 0.3); E.fx.push({ X: bx, Y: by, t0: t, k: 1 }); }); }
    } else if (q.back !== undefined) { const k = both(q.back), [bx, by] = at(f.x + jx, Y, 0), sx = cx + swim[0] * u, sy = wl - swim[1] * u * SQ; o.pose = k < 0.05 ? 'swim' : 'fly'; o.S = [sx + (bx - sx) * k, sy + (by - sy) * k - Math.sin(k * Math.PI) * u * 1.6]; o.flip = -Math.sign(f.x); }
    else {
      const mv = G?.mv[f.pid], p = G?.people[f.pid];
      if (q.run) { o.pose = Math.floor(ts * 9 + i) % 2 ? 'runa' : 'runb'; o.flip = q.run; }
      else if (q.slide) { o.pose = 'slide'; o.flip = q.slide; }
      else if (mv === 'hold') o.pose = live ? 'hold' : 'idle';
      else if (live && mv === 'push' && T >= BEAT.shove - 0.1 && T < BEAT.weigh) { o.pose = 'push'; o.flip = p.dir; }
      else if (v.phase === 'result' && v.res[i]?.gift) { o.pose = 'cheer'; o.z = Math.abs(Math.sin(ts * 7 + bobs)) * 0.2; }
      if (o.pose === 'idle') o.z = Math.abs(Math.sin(ts * 2.2 + bobs)) * 0.05;
    }
    return o;
  });
  const drawOne = o => {
    const S = o.S || at(o.X, o.Y, o.z), Sh = sheet(COLORS[o.f.t], F), [X, Y] = S, tilt = o.S ? o.rot : a; o.at = S;
    x.save(); x.translate(Math.round(X), Math.round(Y)); if (Math.abs(tilt) > 0.022) x.rotate(tilt);   // copying a picture straight is several times cheaper than turning it
    if (!o.S) { x.fillStyle = '#0a102855'; x.beginPath(); x.ellipse(0, o.z * u * CO, u * 0.36 * scale, u * 0.15 * scale, 0, 0, 7); x.fill(); }
    if (o.f.w > 1) { x.strokeStyle = '#ffe14d'; x.lineWidth = Math.max(2.5, u * 0.05); x.beginPath(); x.ellipse(0, 0, u * 0.46 * scale, u * 0.2 * scale, 0, 0, 7); x.stroke(); }
    let hx = 0, hy = -u * 1.35 * scale;
    if (Sh) { const pi = Math.max(0, BODY.poses.indexOf(o.pose)), k = F / BODY.frame, hd = BODY.head[pi], g = BODY.ground * k; if (o.flip < 0) x.scale(-1, 1); if (o.pose === 'swim') { x.beginPath(); x.rect(-F, -F * 1.2, F * 2, F * 1.2 - u * 0.02); x.clip(); } cell(x, Sh, 'body', pi, F, -Math.round(F / 2), -Math.round(g)); if (o.flip < 0) x.scale(-1, 1); hx = (hd[0] - BODY.frame / 2) * k * o.flip; hy = (hd[1] - BODY.ground) * k; }
    const hs = Math.round(F * 0.42); if (o.a.face) x.drawImage(fit(o.a.pid + (o.a.html || '').length, o.a.face, hs, hs), Math.round(hx - hs / 2), Math.round(hy - hs / 2)); x.restore();
    labels.push([o, X, Y, hy - hs * 0.55]);
  };
  const prop = (id, X, Y, S, px, lift = 0) => { const s = Math.round(THW * u * S), k = s / THW, p = at(X, Y, lift); if (ART.things && s > 1) { x.save(); x.translate(Math.round(p[0]), Math.round(p[1])); if (Math.abs(a) > 0.022) x.rotate(a); cell(x, fit('things', ART.things, s * 6, s), 'things', TH[id], s, -Math.round(s / 2), -Math.round(s / 2 + THZ * CO * k)); x.restore(); } return p; };

  // A big wave comes up behind the side it lifts.
  if (live && v.wave && T > BEAT.weigh && T < BEAT.level + 0.8) { const k = (T - BEAT.weigh) / 1.9, d = Math.sign(v.wave), X = cx - d * w * (0.6 - 0.24 * both(k)), H = u * (v.final ? 4.2 : 3) * Math.sin(clamp(k / 2) * Math.PI), lip = o => { x.beginPath(); x.moveTo(X - w * 0.34, wl + 14); x.bezierCurveTo(X - w * 0.16, wl + 6, X - w * 0.12, wl - H + o, X + d * w * 0.03, wl - H + o); x.bezierCurveTo(X + w * 0.15, wl - H + o, X + w * 0.14, wl + 6, X + w * 0.34, wl + 14); }; if (H > 1) { lip(0); x.fillStyle = '#cfe6e6'; x.fill(); lip(u * 0.16); x.fillStyle = '#3f7683'; x.fill(); lip(H * 0.45); x.fillStyle = '#2c5a68'; x.fill(); } }
  // The boat, then what stands on it from the back lane to the front. Anybody overboard is drawn in front, in the water.
  if (ART.deck) { const W = Math.round(DECK.w * u), H = Math.round(DECK.h * u); x.save(); x.translate(cx, cy + py + bob); x.rotate(a); const D = fit('deck', ART.deck, W, H), Y = Math.round(-H / 2 - DECK.z * CO * u - py); for (const [l, t, r, b] of DECK.parts) { const X = Math.round(l * W), y = Math.round(t * H), w = Math.round(r * W) - X, h = Math.round(b * H) - y; x.drawImage(D, X, y, w, h, X - W / 2, Y + y, w, h); } x.restore(); }
  else { x.save(); x.translate(cx, cy + py + bob); x.rotate(a); x.fillStyle = '#8a5a3c'; x.fillRect(-5 * u, -py - u * 0.6, 10 * u, u * 1.6); x.restore(); }
  const T1 = live ? T : 99, kept = G ? new Set(v.floor.filter(f => v.gifts.includes(G.people[f.pid]?.x)).map(f => G.people[f.pid].x)) : new Set(), pop = [];
  if (v.phase === 'aim' || (live && T < BEAT.slide + 0.4)) v.gifts.forEach((g, i) => { const seen = v.phase === 'aim' ? ease((el - 0.15 - i * 0.12) / 0.4) : 1, gone = kept.has(g) && T1 > BEAT.shove ? ease((T1 - BEAT.shove) / 0.35) : live && T > BEAT.slide ? 1 : 0; if (seen > 0 && gone < 1) { x.globalAlpha = 1 - gone; const p = prop(String(worth(g)), g, 1.3, seen * 0.85, 0, (1 - seen) * 2.5 + gone); x.globalAlpha = 1; pop.push([g, p, seen * (1 - gone)]); } });
  const items = v.things.map((q, i) => { const z = G ? thingAt(G, i, T) : { x: q.x }, back = E.prev?.things[i]?.gone && el < 0.7 ? 1 - ease(el / 0.7) : 0; return { q, i, z, back, Y: i ? -0.15 : 0.45 }; });
  const drawThing = o => {
    if (o.z.off !== undefined) { const k = o.z.off / 0.7; if (k >= 1) { if (live) once('t' + o.i, T - 0.001, () => { snd('noise-crash'); E.shake = 1; E.fx.push({ X: cx + o.z.d * u * 6.2, Y: wl, t0: t, k: 1.9 }); }); return; }
      const s = Math.round(THW * u), [ax, ay] = at(o.z.x, o.Y, 0), X = ax + o.z.d * u * 1.1 * k, Y = ay + (wl + u * 0.9 - ay) * k * k - Math.sin(k * Math.PI) * u * 0.3; if (ART.things) { x.save(); x.translate(X, Y - s * 0.3); x.rotate(a + o.z.d * k * 1.1); cell(x, fit('things', ART.things, s * 6, s), 'things', TH[o.q.id], s, -Math.round(s / 2), -Math.round(s / 2)); x.restore(); } return; }
    if (o.back) x.globalAlpha = 1 - o.back; prop(o.q.id, o.z.x, o.Y, 1, 0, o.back * 1.5); x.globalAlpha = 1;
  };
  const deckside = [...who.filter(o => !o.S).map(o => [o.Y, () => drawOne(o)]), ...items.map(o => [o.Y, () => drawThing(o)])].sort((p, q) => q[0] - p[0]); deckside.forEach(q => q[1]());
  who.filter(o => o.S && !o.wet).forEach(drawOne);
  // The near water slides sideways.
  const drift = ((ts * 26) % 120) - 120; x.drawImage(E.front, Math.round(drift), Math.round(wl - 12 + Math.sin(ts * 1.5) * 3));
  who.filter(o => o.wet).sort((p, q) => p.at?.[1] - q.at?.[1]).forEach(drawOne);
  E.fx = E.fx.filter(e => t - e.t0 < 750);
  for (const e of E.fx) { const q = (t - e.t0) / 750, S = Math.round(u * 2.6 * e.k); if (!ART.splash) break; const z = S * (0.5 + 0.65 * ease(q)); x.globalAlpha = 1 - q * q; x.drawImage(ART.splash, e.X - z / 2, e.Y - z * 0.72, z, z); x.globalAlpha = 1; }

  // Words over the picture: what presents pay, names, ticks, points.
  const gp = Math.round(u * 0.36); for (const [g, p, k] of pop) if (k > 0.4) put(x, tag('+' + worth(g) * (v.final ? 2 : 1), gp, '#ffe14d'), ...at(g, -1.72, 0), k);
  // One tag a person, over their head: the name, and a tick or what they just made beside it. While the boat decides which way to go, only the people in the water keep theirs.
  const spots = [], rs = v.phase === 'result', busy = live && T > BEAT.weigh - 0.2;
  for (const [o, X, Y, up] of labels.sort((p, q) => q[2] - p[2])) {
    if (o.pose === 'fly' || (busy && !o.wet)) continue; const r = rs && el > 0.25 && v.res[o.i], made = r?.gift;
    const c = tag((v.phase === 'aim' && o.f.in ? '✓ ' : '') + (o.f.w > 1 ? '⚓' : '') + short(o.f.name, n > 6 ? 8 : 10) + (made ? ' +' + made : ''), made ? Math.round(np * 1.2) : np, v.phase === 'aim' && o.f.in ? '#7bf08a' : r?.gift ? '#ffe14d' : o.wet ? '#c9d6ef' : '#fff');
    let y = Y + up - np * 0.35; while (spots.some(q => Math.abs(q[0] - X) < (c.width + q[2]) * 0.46 && Math.abs(q[1] - y) < np * 1.05)) y -= np * 0.35; spots.push([X, y, c.width]); put(x, c, clamp(X, c.width / 2, w - c.width / 2), y);
  }
  // How hard each side pulls, counted up while everybody waits for the lean.
  if (live && T > BEAT.weigh && T < BEAT.level) { const q = ease((T - BEAT.weigh) / 0.7), al = clamp((BEAT.level - T) * 3), px = Math.round(h * 0.12), hi = G.pull[0] === G.pull[1] ? -1 : G.pull[0] > G.pull[1] ? 0 : 1; for (const i of [0, 1]) put(x, tag(String(Math.round(G.pull[i] * q)), px, q >= 0.99 && i === hi ? '#ffe14d' : '#fff'), cx + (i ? 1 : -1) * u * 2.6, h * 0.25, q >= 0.99 && i === hi ? 1.2 : 1, al); if (T > BEAT.lean) put(x, tag(G.tip ? (Math.abs(G.tip) > 3 ? 'WHOA!' : 'TIPPING!') : 'LEVEL!', Math.round(h * 0.075), '#fff'), cx, h * 0.25, 0.7 + 0.3 * ease((T - BEAT.lean) * 3), al); }
  if (v.wave && (v.phase === 'aim' || (live && T < BEAT.weigh))) { const d = Math.sign(v.wave), X = cx + d * w * 0.4, Y = h * 0.36 + Math.sin(ts * 4) * u * 0.12, s = u * (v.final ? 0.62 : 0.45); x.fillStyle = '#7be3ff'; x.strokeStyle = INK; x.lineWidth = u * 0.12; x.lineJoin = 'round'; x.beginPath(); x.moveTo(X, Y + s * 1.7); x.lineTo(X - s * 1.2, Y + s * 0.3); x.lineTo(X - s * 0.5, Y + s * 0.3); x.lineTo(X - s * 0.5, Y - s); x.lineTo(X + s * 0.5, Y - s); x.lineTo(X + s * 0.5, Y + s * 0.3); x.lineTo(X + s * 1.2, Y + s * 0.3); x.closePath(); x.stroke(); x.fill(); put(x, tag(`Wave +${Math.abs(v.wave)}`, Math.round(u * 0.36), '#7be3ff'), X, Y - s - u * 0.3); }
  if (live && T < 0.4) { const c = Math.ceil(-T / 0.45); if (T >= 0) put(x, tag('GO!', Math.round(h * 0.18), '#ffe14d'), cx, h * 0.4, 0.8 + T, 1 - T / 0.4); else if (c > 0 && c < 4) put(x, tag(String(c), Math.round(h * 0.2)), cx, h * 0.4, 1.2 - 0.25 * ease(1 - (-T / 0.45 - c + 1))); }
}

// ---------- the phone ----------
// The deck as nine tall stripes: tap where to run. The whole deck leans the way it would if nobody else moved.
const PH = { key: '', v: null, cv: null, m: null, send: null, faces: {} };
const STRIPE = ['#2f9e8f', '#58a85a', '#d8a83a', '#dd7a35', '#cf4a3f'];
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🛥️ Watch the deck</h2><p class="say">You are watching this game.</p>'; return; }
  let h = `<p class="kidscore btscore">⭐ ${v.score}<small>${v.phase === 'over' ? 'Party Boat' : `<i class="btdot t${v.side}"></i>${esc(v.team)}${v.phase === 'site' ? '' : ` · turn ${v.turn} of ${v.turns}`}${v.final ? ' · double' : ''}`}</small></p>`;
  if (v.phase === 'site') h += `<div class="huntbig ready">${v.icon}<b>You're on ${esc(v.team)}</b></div><p class="say center">${v.mates.length ? `With ${esc(nameList(v.mates))}.` : ''}</p><p class="say center">${esc(v.how)}</p>`;
  else if (v.phase === 'aim') h += `<div class="btpad" id="btpad" data-grow data-key="${esc(v.key)}"></div><p class="say center btsay" id="btsay"></p><div class="btshove" id="btshove"></div><div class="row btrow" id="btrow"></div>`;
  else if (v.phase === 'go') h += `<div class="huntbig">📺<b>${v.did === 'hold' ? 'Hanging on!' : v.did === 'push' ? 'Heave!' : v.did ? 'Run!' : 'Hold tight!'}</b></div><p class="say center">${v.did ? 'Watch the TV.' : 'You didn\'t pick, so you\'re standing still.'}</p>`;
  else if (v.phase === 'result') h += resultCard(v);
  else if (v.phase === 'over') h += `<h2 class="${v.won ? 'win' : ''}">${v.won ? (v.tied ? '🏆 Tied!' : '🏆 Your team won!') : '🛥️ Good sailing!'}</h2>${v.won && !v.tied ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">You kept ${v.stat?.gifts || 0} present${v.stat?.gifts === 1 ? '' : 's'} dry and went overboard ${v.stat?.wet === 1 ? 'once' : `${v.stat?.wet || 0} times`}.</p>`;
  el.innerHTML = h;
  if (v.phase !== 'aim') return;
  loadArt(); if (PH.key !== v.key) { PH.key = v.key; PH.m = null; } if (v.mv) PH.m = v.mv;
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'btphcanvas'; bind(PH.cv); if ('ResizeObserver' in window) new ResizeObserver(() => drawPad()).observe(PH.cv); }
  el.querySelector('#btpad').append(PH.cv); controls(el); requestAnimationFrame(drawPad);
}
// During one turn the pad stays put, so a thumb on it is never cut off by a redraw.
export function patchPhone(v, panel, send) {
  if (v.phase !== 'aim' || panel.querySelector('#btpad')?.dataset.key !== v.key || !PH.cv?.isConnected) return false;
  PH.send = send; PH.v = v; if (v.mv) PH.m = v.mv; controls(panel); drawPad(); return true;
}
function resultCard(v) {
  const team = v.won || v.lost ? `This turn: your team ${v.won}, them ${v.lost}.` : 'Nobody scored this turn.', next = v.last ? '' : ' You climb back on at the rail.';
  const took = v.took ? `Your weight tipped ${v.took} of them in! ` : '';
  if (v.wet) return payCard(v.key, v.by ? `The ${thingName(v.by)} took you with it!` : v.took ? `You went in, and took ${v.took} of them with you!` : 'You went overboard!', 0, false, `${v.dunk} points to the other team.${next}`);
  if (v.gift) return payCard(v.key, 'You kept a present dry!', v.gift, true, took + team);
  return payCard(v.key, v.took ? `You tipped ${v.took} of them in!` : 'Still dry!', 0, !!v.took, team);
}
// What would happen if nobody moved but me and the teammates who are locked in.
function guess(v, m = PH.m) { return sail(v.floor.map(f => ({ pid: f.pid, at: f.x, w: f.w, m: f.pid === v.me ? m : f.mv })), v.things, v.wave, v.floor.length); }
const DEG = 0.028;
function controls(el) {
  const v = PH.v, m = PH.m, row = el.querySelector('#btrow'), sh = el.querySelector('#btshove'), say = el.querySelector('#btsay'); if (!row) return;
  const set = (box, html, on) => { if (box.dataset.h === html) return; box.dataset.h = html; box.innerHTML = html; box.querySelectorAll('button').forEach(b => (b.onclick = () => on(b.dataset))); };
  const pick = q => { PH.m = q; controls(el); drawPad(); PH.send({ type: 'move', n: PH.v.n, ...q }); };
  const spot = m && (m.k === 'run' ? m.x : m.k === 'push' ? v.things[m.i]?.x : null), i = spot === null || spot === undefined ? -1 : v.things.findIndex(q => q.x === spot), nm = i < 0 ? '' : thingName(v.things[i].id);
  // A place with something on wheels: stand there, or shove it.
  set(sh, i < 0 || v.lock ? '' : `<button class="btn ghost${m.k === 'push' && m.d < 0 ? ' on' : ''}" data-d="-1">← Shove</button><button class="btn ghost${m.k === 'run' ? ' on' : ''}" data-d="0">Just stand</button><button class="btn ghost${m.k === 'push' && m.d > 0 ? ' on' : ''}" data-d="1">Shove →</button>`, d => pick(+d.d ? { k: 'push', i, d: +d.d } : { k: 'run', x: v.things[i].x }));
  sh.hidden = !sh.innerHTML;
  set(row, v.lock ? '<button class="btn ghost" data-bt="undo">Change it</button>' : `<button class="btn ghost${m?.k === 'hold' ? ' on' : ''}" data-bt="hold" ${v.tired ? 'disabled' : ''}>${v.tired ? 'Arms are tired' : 'Hang on here'}</button><button class="btn" data-bt="lock" data-autolock ${m ? '' : 'disabled'}>Lock in</button>`, d => {
    if (d.bt === 'undo') PH.send({ type: 'undo', n: PH.v.n }); else if (d.bt === 'hold') pick({ k: 'hold' }); else if (PH.m) PH.send({ type: 'move', n: PH.v.n, ...PH.m, lock: 1 }); });
  const g = guess(v), me = g.people[v.me], tips = g.tip ? `tips ${Math.abs(g.tip)} to the ${g.tip < 0 ? 'left' : 'right'}` : 'stays level';
  const text = !m ? (v.heavy ? 'You have the anchor: you weigh double and count double. Tap where to run.' : v.tired ? 'Tap where to run.' : 'Tap where to run. Further out weighs more.') : `${m.k === 'push' ? `You shove the ${nm}. ` : m.k === 'hold' ? 'You hang on. Only wheels can take you. ' : ''}If nobody else moves, it ${tips}${me.wet ? ' and you\'re in the sea!' : '.'}`;
  const html = `<b class="btstat${v.lock ? ' in' : ''}">${v.lock ? '✓ Locked in' : m ? 'Not locked in yet' : v.wave ? `Wave: ${Math.abs(v.wave)} to the ${v.wave < 0 ? 'left' : 'right'}` : 'No place yet'}</b><span>${esc(text)}</span>`;
  if (say.dataset.h !== html) { say.dataset.h = html; say.innerHTML = html; }
}
const padBox = (W, H) => { const u = (W - 14) / 9.3; return { u, top: 34, bot: H - 30, X: p => W / 2 + p * u }; };
function bind(cv) {
  cv.addEventListener('pointerdown', e => {
    const v = PH.v; if (!v || v.phase !== 'aim' || v.lock) return; e.preventDefault(); const b = cv.getBoundingClientRect(), B = padBox(b.width, b.height), me = v.floor.find(f => f.pid === v.me); if (!me) return;
    const dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - (B.top + B.bot) / 2, p = clamp(Math.round((dx * Math.cos(PH.deg || 0) + dy * Math.sin(PH.deg || 0)) / B.u), -RAIL, RAIL), x = clamp(p, me.x - REACH, me.x + REACH); PH.m = { k: 'run', x }; drawPad(); controls(cv.closest('#btpad').parentElement); PH.send({ type: 'move', n: v.n, ...PH.m });
  });
  cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
}
function phFace(f) {
  if (!f) return null; if (PH.faces[f] !== undefined) return PH.faces[f]; PH.faces[f] = null;
  if (f[0] === '~') { const im = new Image(); im.onload = () => { PH.faces[f] = im; drawPad(); }; im.src = avatarUrl(+f.slice(1)); }
  return null;
}
const write = (x, s, X, Y, px, fill) => { x.font = `800 ${px}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 3.5; x.strokeStyle = INK; x.fillStyle = fill; x.strokeText(s, X, Y); x.fillText(s, X, Y); };
let padRaf = 0, padAt = 0;   // only the finger moves by itself, 30 pictures a second at most
function padLoop() { if (!padRaf) padRaf = requestAnimationFrame(t => { padRaf = 0; if (document.hidden || t - padAt < 30) return padLoop(); padAt = t; drawPad(); }); }
function drawPad() {
  const v = PH.v, cv = PH.cv; if (!v || v.phase !== 'aim' || !cv?.isConnected) return;
  const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2); if (!W || !H) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingQuality = 'high';
  const S = { sunset: ['#f0a08a', '#2a6a92'], dusk: ['#5b4aa0', '#1a2258'], storm: ['#56707c', '#16323f'] }[v.kind], sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, S[0]); sky.addColorStop(0.62, S[0]); sky.addColorStop(0.63, S[1]); sky.addColorStop(1, S[1]); x.fillStyle = sky; x.fillRect(0, 0, W, H);
  const B = padBox(W, H), g = guess(v), me = v.floor.find(f => f.pid === v.me), hgt = B.bot - B.top, deg = g.tip * DEG * Math.min(1, 260 / W); PH.deg = deg;
  x.save(); x.translate(W / 2, (B.top + B.bot) / 2); x.rotate(deg); x.translate(-W / 2, -(B.top + B.bot) / 2);
  x.fillStyle = '#c8324a'; x.beginPath(); x.roundRect(B.X(-4.62), B.top - 5, B.u * 9.24, hgt + 16, 14); x.fill(); x.fillStyle = '#8a5a3c'; x.beginPath(); x.roundRect(B.X(-4.56), B.top - 1, B.u * 9.12, hgt + 3, 9); x.fill();
  const target = PH.m ? placeOf(me.x, PH.m, v.things).x : null, d = Math.sign(g.tip);
  for (const p of PLACES) {
    const X = B.X(p) - B.u / 2 + 1.5, can = canRun(me.x, p), sink = PH.m && g.tip && Math.abs(p + g.tip) > RAIL; x.fillStyle = STRIPE[Math.abs(p)]; x.beginPath(); x.roundRect(X, B.top + 2, B.u - 3, hgt - 3, 6); x.fill();
    if (!can) { x.fillStyle = '#131b3fb0'; x.fill(); } if (p === target) { x.lineWidth = 3.5; x.strokeStyle = '#fff'; x.stroke(); }
    if (sink) { x.fillStyle = '#0e6fa3'; x.globalAlpha = 0.75; x.beginPath(); x.roundRect(X, B.bot - 21, B.u - 3, 20, 6); x.fill(); x.globalAlpha = 1; x.font = '13px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🌊', B.X(p), B.bot - 11); }
  }
  const icon = (id, X, Y, s) => { if (ART.things) x.drawImage(ART.things, TH[id] * 260, 0, 260, 260, X - s / 2, Y - s / 2, s, s); };
  const low = hgt < 175, gy = low ? 14 : 20, head0 = low ? 38 : 58, foot = low ? 32 : 66;   // a small phone with buttons under it: everything closer together
  for (const p of v.gifts) { icon(String(worth(p)), B.X(p), B.top + gy, B.u * (low ? 1.5 : 1.75)); write(x, String(worth(p) * (v.final ? 2 : 1)), B.X(p), B.top + (low ? 29 : 44), low ? 13 : 14, '#ffe14d'); }
  v.things.forEach(q => { icon(q.id, B.X(q.x), B.bot - (low ? 20 : 40), B.u * (low ? 1.5 : 1.9)); });
  // Heads: where everybody stands now; teammates who are locked in stand where they're going, with a tick.
  const col = {}, room = hgt - head0 - foot, spot = f => (f.pid === v.me || !f.mv ? f.x : placeOf(f.x, f.mv, v.things).x), most = Math.max(1, ...PLACES.map(p => v.floor.filter(f => spot(f) === p).length + (p === target ? 1 : 0))), full = Math.min(16, B.u * 0.43), two = room / most < full * 1.3, r0 = two ? full * 0.72 : full, rows = two ? Math.ceil(most / 2) : most, gap = Math.min(r0 * 2.15, room / rows);   // a crowd on one place stands two abreast
  const head = (f, p, ghost) => {
    const k = (col[p] = (col[p] ?? -1) + 1), X = B.X(p) + (two ? (k % 2 ? 1 : -1) * B.u * 0.24 : 0), Y = B.top + head0 + r0 + (two ? k >> 1 : k) * gap, c = v._cast?.[f.pid] || [], im = phFace(c[0]), mine = f.pid === v.me; x.globalAlpha = ghost ? 0.45 : 1;
    x.fillStyle = mine ? '#fff' : COLORS[f.t]; x.beginPath(); x.arc(X, Y, r0, 0, 7); x.fill(); x.fillStyle = '#1b2350'; x.beginPath(); x.arc(X, Y, r0 - 3, 0, 7); x.fill(); if (im) x.drawImage(im, X - r0 + 3, Y - r0 + 3, r0 * 2 - 6, r0 * 2 - 6); else write(x, [...f.name][0].toUpperCase(), X, Y, 13, '#fff');
    if (f.w > 1) write(x, '⚓', X + r0 * 0.7, Y - r0 * 0.6, 12, '#ffe14d'); if (f.mv && !mine) write(x, '✓', X + r0 * 0.7, Y + r0 * 0.6, 13, '#7bf08a'); if (mine && !ghost) write(x, 'YOU', X, Y + r0 * 0.9, 11, '#ffe14d'); x.globalAlpha = 1; return [X, Y];
  };
  const moved = target !== null && target !== me.x; v.floor.filter(f => f !== me).forEach(f => head(f, spot(f))); if (moved) head(me, me.x, true); head(me, moved ? target : me.x);
  x.restore();
  write(x, d ? `${d < 0 ? '◀ ' : ''}Tips ${Math.abs(g.tip)}${d > 0 ? ' ▶' : ''}` : 'Level', W / 2, 15, 15, d ? '#ffe14d' : '#fff');
  if (v.wave) write(x, `🌊 ${Math.abs(v.wave)}`, v.wave < 0 ? 34 : W - 34, 15, 15, '#9be8ff');
  // Until something is picked, a finger taps from present to present. Never an example arrow: it would look like a move.
  if (!PH.m && !v.lock) { const ok = v.gifts.filter(p => canRun(me.x, p)), q = performance.now() / 1300, p = ok.length ? ok[Math.floor(q) % ok.length] : 0, k = q % 1; x.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; x.font = '30px system-ui'; x.textAlign = 'center'; x.textBaseline = 'top'; x.fillText('👆', B.X(p), B.top + 60 + Math.abs(Math.sin(k * Math.PI)) * -10); x.globalAlpha = 1; padLoop(); }
}
