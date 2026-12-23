// Bump Off (21 Dec; admin-linked TVs only): a rooftop pool party at night. Everyone stands on one big float in an inner tube. Each turn
// you secretly pick, on your phone, which way to charge and how far, or you brace. Then everybody goes at once on the
// TV. Tom's idea: queue the moves, so nobody knows what happens until the turn.
// Go in the pool and you're off until the next float, but still playing (Tom, 21 Dec: coming straight back made a
// knock-in feel like nothing): each turn you throw a water balloon at a spot, and it bursts and shoves whoever stands
// there the moment everyone sets off ("splash" in the code). The float shrinks every turn; the last one standing wins it, then everyone is back on.
//   Points: 100 for everyone you knock in, 50 for each one your balloon puts in, 200 for the last one standing (if
//   everyone goes in, the last to go in). The last float counts double.
//   Brace: you barely move, and whoever hits you bounces off (if that puts them in the pool, they count as yours).
//   You can't brace two turns running, and the TV and phones show who just did.
// The TV works the whole crash out in one go (bumpoff-sim.js) and then plays it, so phone delay never matters.
// Art: Blender stills from tools/clips/pool.py, drawn on one <canvas> that is kept across redraws.
import { esc, payCard, nameList } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames, nth } from './say.js';
import { avatarUrl } from '../avatars.js';
import { crash, settle, freeSpot, floatSize, reach, SHRINK, HOLE, SPLASH_R } from './bumpoff-sim.js';
export const REV = '2026-12-22-bumpoff6';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=bumpoff]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/bumpoff.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'bumpoff'; document.head.append(l); }

export const meta = {
  id: 'bumpoff',
  name: 'Bump Off',
  min: 3,
  max: 12,
  kids: true,
  blurb: 'Pick your charge in secret, then everyone goes at once. Bump the others into the pool.',
};
export const CAST = true;   // phones get everyone's character and colour (js/tv.js _cast), for the little float they aim on

export const KNOCK = 100, SPLASH = 50, LAST = 200, MAX_TURNS = SHRINK.length;
export const FLOATS = {
  big: { name: 'The Big Float', icon: '🌃', how: 'Tap where to charge, or brace. Then everyone goes at once! Last one standing wins the float.', boost: 1 },
  donut: { name: 'The Ring', icon: '⭕', how: 'Mind the hole. You can go in at the edge or in the middle.', boost: 1 },
  cream: { name: 'Ice Bucket', icon: '🧊', how: 'Somebody tipped the ice bucket. Every bump sends people flying further.', boost: 1.25 },
};
export const PLAN = ['big', 'donut', 'cream'], SHORT_PLAN = ['big', 'cream'];
const SMALL_PLAN = ['big', 'donut', 'big', 'cream'], SMALL = 4;   // with 3 or 4 players a float is won sooner (bots: often on turn 1 or 2), so there are more of them
export const TIMES = { firstIntro: 8000, intro: 5500, firstAim: 25000, aim: 16000, allIn: 700, lead: 2900, after: 1300, result: 4200, won: 5600 };
export const SLOW = { by: 4, for: 0.14, most: 3 };   // the hardest hits play this many times slower, for this much of the crash (seconds)
export const THROW = 0.95;   // seconds a water balloon is in the air, landing on GO
export const SLOW_MS = SLOW.for * (SLOW.by - 1) * 1000;   // what each one adds to the turn
export const TIMESUP_CLIP = [];       // no Time's up clip: the charge starts right then

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const isFinal = s => s.rd === s.rounds - 1;
const kindOf = s => s.plan[Math.min(s.rd, s.rounds - 1)];
const R0 = s => floatSize(s.players.length);
const radius = s => R0(s) * SHRINK[Math.min(s.turn, SHRINK.length - 1)];
const holeOf = s => (kindOf(s) === 'donut' ? radius(s) * HOLE : 0);

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'bumpoff', players: players.map(p => ({ pid: p.pid, name: p.name })), rd: 0, turn: 0, round: 0, scores: {}, stat: {}, seed: Math.floor(rnd() * 1000) };
  s.plan = [...(opts.short ? SHORT_PLAN : players.length <= SMALL ? SMALL_PLAN : PLAN)]; s.rounds = s.plan.length;
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = { in: 0, wet: 0, own: 0, wall: 0, last: 0, spl: 0 }; });
  s.pos = {}; s.out = {}; s.mv = {}; s.lock = {}; s.tired = {}; s.go = null; s.res = null;
  intro(s, Date.now());
  return s;
}
function intro(s, now) {
  s.phase = 'site'; s.round++; s.turn = 0; s.deadline = now + (s.rd ? TIMES.intro : TIMES.firstIntro);
  s.mv = {}; s.lock = {}; s.tired = {}; s.go = null; s.res = null; s.out = {}; s.win = null;
  const n = s.players.length, off = (s.seed + s.rd * 41) % 7, r = R0(s) * 0.62;   // a fresh ring of people each round, dealt round differently
  const at = {}; s.players.forEach((p, i) => { const a = (((i * (s.rd === 1 && n % 2 ? 2 : 1)) % n) / n) * Math.PI * 2 + off; at[p.pid] = [Math.cos(a) * r, Math.sin(a) * r]; });
  s.pos = settle(at, radius(s), holeOf(s));
}
function aim(s, now) {
  s.phase = 'aim'; s.round++; s.mv = {}; s.lock = {}; s.go = null; s.res = null;
  s.deadline = now + (s.rd === 0 && s.turn === 0 ? TIMES.firstAim : TIMES.aim);
}
// Everyone's moves at once. The crash is worked out here, whole; the TV then plays it (lead: the arrows and 3, 2, 1).
const standing = s => s.players.filter(p => !s.out[p.pid]);
function go(s, now) {
  const R = radius(s), hole = holeOf(s), kind = kindOf(s), splashes = s.players.filter(p => s.out[p.pid] && s.mv[p.pid]?.k === 'splash').map(p => ({ pid: p.pid, x: +s.mv[p.pid].x.toFixed(2), y: +s.mv[p.pid].y.toFixed(2) }));
  const c = crash(standing(s).map(p => { const m = s.mv[p.pid] || {}, [x, y] = s.pos[p.pid]; return { pid: p.pid, x, y, dx: m.k === 'go' ? m.dx : 0, dy: m.k === 'go' ? m.dy : 0, brace: m.k === 'brace' }; }), { R, hole, boost: FLOATS[kind].boost, splashes });
  s.end = c.end; s.players.forEach(p => { if (s.out[p.pid]) { s.end[p.pid] = s.pos[p.pid]; c.pts[p.pid] = s.pos[p.pid].map(z => Math.round(z * 100)); } });
  s.go = { pts: c.pts, hits: c.hits, falls: c.falls, sp: splashes, ms: Math.max(c.ms, splashes.length ? 700 : 0), holds: holdsOf(c.hits), mv: Object.fromEntries(s.players.map(p => { const m = s.mv[p.pid]; return [p.pid, !m ? null : m.k !== 'go' ? m.k : [+m.dx.toFixed(2), +m.dy.toFixed(2)]]; })) };
  s.phase = 'go'; s.round++; s.deadline = now + TIMES.lead + s.go.ms + s.go.holds.length * SLOW_MS + TIMES.after;
}
// The hardest few hits, which play in slow motion; never two on top of each other.
export function holdsOf(hits) {
  const out = []; for (const h of [...hits].filter(q => q.p >= 55).sort((a, b) => b.p - a.p)) if (out.length < SLOW.most && out.every(t => Math.abs(t - h.t) >= 0.4)) out.push(h.t); return out.sort((a, b) => a - b);
}
// Seconds into the crash at `real` seconds after GO, slow motion included.
export function crashTime(holds, real) {
  let t = real; for (const h of holds) { if (t <= h) return t; if (t <= h + SLOW.for * SLOW.by) return h + (t - h) / SLOW.by; t -= SLOW_MS / 1000; } return t;
}
function score(s, now) {
  const x = isFinal(s) ? 2 : 1, rows = {}, up = standing(s), falls = s.go.falls;
  s.players.forEach(p => { const k = s.mv[p.pid]?.k; rows[p.pid] = { pid: p.pid, in: [], spl: [], wet: false, out: !!s.out[p.pid], by: null, brace: k === 'brace', moved: k === 'go', threw: k === 'splash', last: false, got: 0 }; });
  for (const f of falls) { const r = rows[f.pid]; r.wet = true; r.by = f.by; r.hole = !!f.hole; r.splashed = !!f.splash; if (f.by && rows[f.by] && f.by !== f.pid) rows[f.by][f.splash ? 'spl' : 'in'].push(f.pid); }
  // One left (or none: then whoever went in last), or the float has shrunk as far as it goes: the float is won.
  const left = up.filter(p => !rows[p.pid].wet), end = falls.length ? Math.max(...falls.map(f => f.t)) : 0;
  const win = left.length === 1 || (left.length && s.turn >= MAX_TURNS - 1) ? left.map(p => p.pid) : left.length ? null : falls.filter(f => f.t === end).map(f => f.pid);
  s.win = win; (win || []).forEach(q => { rows[q].last = true; });
  for (const r of Object.values(rows)) {
    r.got = (r.in.length * KNOCK + r.spl.length * SPLASH + (r.last ? LAST : 0)) * x; s.scores[r.pid] += r.got;
    const st = s.stat[r.pid]; if (st) { st.in += r.in.length; st.spl += r.spl.length; if (r.last) st.last++; if (r.wet) { st.wet++; if (!r.by) st.own++; } if (r.brace) st.wall += r.in.length; }
  }
  for (const r of Object.values(rows)) { if (r.in.length + r.spl.length > 1) (s.reel ||= []).push({ kind: 'sweep', pid: r.pid, who: [...r.in, ...r.spl] }); if (r.wet && !r.by && !r.splashed) (s.reel ||= []).push({ kind: 'own', pid: r.pid, hole: !!r.hole }); if (r.brace && r.in.length) (s.reel ||= []).push({ kind: 'wall', pid: r.pid, who: r.in }); }   // for the highlight reel
  s.res = Object.values(rows); s.phase = 'result'; s.round++; s.deadline = now + (win ? TIMES.won : TIMES.result);
}
function nextTurn(s, now) {
  s.tired = {}; s.res.forEach(r => { if (r.brace) s.tired[r.pid] = 1; if (r.wet) s.out[r.pid] = 1; });
  if (s.win) { s.rd++; if (s.rd >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; return; } return intro(s, now); }
  s.turn++;
  // Whoever is still up stays where they slid to, pulled in as the float shrinks. The others tread water round the edge.
  const R = radius(s), at = {}; standing(s).forEach(p => { at[p.pid] = s.end[p.pid]; });
  s.pos = { ...settle(at, R, holeOf(s)), ...swimmers(s, R) };
  aim(s, now);
}
// Spread round the float near where each one fell, so nobody hides anybody.
function swimmers(s, R) {
  const T = Math.PI * 2, l = s.players.filter(p => s.out[p.pid]).map(p => ({ pid: p.pid, a: (Math.atan2(s.end[p.pid][1], s.end[p.pid][0]) + T) % T })).sort((a, b) => a.a - b.a), n = l.length; if (!n) return {};
  const gap = Math.min(2.6 / (R + 2.3), T / n), room = l.map((p, i) => (i ? p.a - l[i - 1].a : p.a + T - l[n - 1].a)), k = room.indexOf(Math.max(...room));
  const u = l.map((_, i) => l[(k + i) % n].a + (k + i >= n ? T : 0)), was = u.reduce((a, b) => a + b, 0);   // start after the widest opening
  for (let i = 1; i < n; i++) u[i] = Math.max(u[i], u[i - 1] + gap);
  if (u[n - 1] - u[0] > T - gap) u.forEach((_, i) => { u[i] = u[0] + (i * T) / n; });
  const back = (u.reduce((a, b) => a + b, 0) - was) / n;
  return Object.fromEntries(u.map((a, i) => [l[(k + i) % n].pid, [+(Math.cos(a - back) * (R + 2.3)).toFixed(2), +(Math.sin(a - back) * (R + 2.3)).toFixed(2)]]));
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

// A phone's move: { type: 'move', n: the turn it is for, k: 'go' | 'brace', x, y (share of a full charge), lock }.
// An unlocked arrow still counts when the time runs out.
const turnNo = s => s.rd * MAX_TURNS + s.turn;
function setMove(s, pid, a) {
  if (s.phase !== 'aim' || s.scores[pid] === undefined || s.lock[pid] || a.n !== turnNo(s)) return false;
  if (s.out[pid]) {
    const x = Number(a.x), y = Number(a.y); if (a.k !== 'splash') return !!(a.lock && s.mv[pid]); if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const R = radius(s), d = Math.hypot(x, y) * reach(R0(s)), k = d > R ? R / d : 1; s.mv[pid] = { k: 'splash', x: x * reach(R0(s)) * k, y: y * reach(R0(s)) * k };
  } else if (a.k === 'brace') { if (s.tired[pid]) return false; s.mv[pid] = { k: 'brace' }; }
  else if (a.k === 'go') {
    let x = Number(a.x), y = Number(a.y); if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
    s.mv[pid] = { k: 'go', dx: x * reach(R0(s)), dy: y * reach(R0(s)) };
  } else if (!(a.lock && s.mv[pid])) return false;
  return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'undo' && s.phase === 'aim' && a.n === turnNo(s) && s.lock[pid]) { delete s.lock[pid]; if (s.mv[pid]?.k === 'brace') delete s.mv[pid]; return s; }
  if (a?.type !== 'move' || !setMove(s, pid, a)) return s;
  if (a.lock) { s.lock[pid] = 1; if (s.players.every(p => s.lock[p.pid])) s.deadline = Math.min(s.deadline, now + TIMES.allIn); }
  return s;
}
// An arrow that isn't locked in yet changes nothing anybody can see, so it skips the full update.
export function liveAct(s, pid, a) { if (a?.type !== 'move' || a.lock) return false; setMove(s, pid, a); return true; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function endAwards(s) {
  if (s.rd < 1 || s.players.length < 3) return [];
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]); const n = s.stat[r[0].pid][k]; return n >= min && s.stat[r[1].pid][k] < n ? [r[0].name, n] : null; };
  let t; if ((t = top('in', 3))) out.push(['💥 Cannonball', t[0], `knocked ${t[1]} into the pool`]);
  if ((t = top('wall', 2))) out.push(['🧱 Brick Wall', t[0], `${t[1]} bounced off into the pool`]);
  if ((t = top('last', 2))) out.push(['🏝️ Last One Dry', t[0], `won ${t[1]} floats`]);
  if ((t = top('spl', 2))) out.push(['🎈 Good Arm', t[0], `put ${t[1]} in with water balloons`]);
  if ((t = top('own', 2))) out.push(['🏊 Fancied a Swim', t[0], `ran off the edge ${t[1]} times with no help`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  big: ['Pool party! Tap your phone where you want to charge, or brace yourself. Then everybody goes at once. If you go in, you can throw water balloons at the others. Last one standing wins the float.'],
  donut: ['Onto the ring. Mind the hole in the middle.'],
  cream: ['Last float, and it counts double. Somebody tipped the ice bucket, so every bump goes further.'],
  aim: ['Pick your target.', 'Choose your charge.', 'Who looks wobbly?', 'Plan your bump.', 'Make your move, in secret.'],
  go: ['Three, two, one, charge!', 'Here comes trouble.', 'Everybody go!', 'Hold on tight.'],
  many: ['Look at them all go in!', 'That is a very full pool.', 'It is raining swimmers!', 'Splash, splash, splash!'],
  one: ['And somebody is swimming.', 'In you go!', 'How is the water?', 'Man overboard! Sort of.'],
  own: ['Nobody even touched you.', 'That was just running into a pool.', 'Bold. Wet, but bold.'],
  none: ['Nobody got wet? Cowards.', 'Still standing. For now.', 'All that, and not one splash.'],
  won: ['And that is the float won!', 'Last one standing!', 'We have a winner, and it is still dry.'],
  wipe: ['Everybody is in the pool! Last one in wins it.'],
};
const mood = s => { const w = s.go?.falls || []; if (s.win) return s.res.some(r => r.last && r.wet) ? 'wipe' : 'won'; return !w.length ? 'none' : w.length >= 3 || w.length >= s.players.length / 2 ? 'many' : w.every(f => !f.by) ? 'own' : 'one'; };
export function narration(s) {
  if (s.phase === 'site') return s.plan.indexOf(kindOf(s)) === s.rd ? SAY[kindOf(s)][0] : '';
  if (s.phase === 'aim') return s.turn ? nth(SAY.aim, turnNo(s)) : '';
  if (s.phase === 'go') return nth(SAY.go, turnNo(s));
  if (s.phase === 'result') return nth(SAY[mood(s)], turnNo(s));
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a pool party champion!';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') { const f = FLOATS[kindOf(s)]; return { sound: 'join', wait: 300, title: f.name, sub: `${f.icon} Round ${s.rd + 1} of ${s.rounds}${isFinal(s) ? ': double points' : ''}` }; }
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'result') return { sound: 'points', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Everybody out of the pool!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Characters react once the splashes are over: a knock-in is a wow, a dunking is sad.
export function moments(v) {
  if (v.phase !== 'result') return [];
  return v.res.flatMap(r => (r.last || r.in.length > 1 ? [[r.name, 'wow', 1]] : r.in.length || r.spl.length ? [[r.name, 'happy', 0]] : r.wet ? [[r.name, 'sad', 0]] : []));
}

// ---------- bots ----------
// Pick somebody who can be reached and is near an edge, and charge through them; brace now and then when at the edge.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'aim' || v.lock) return null;
  if (v.out) {   // from the water: just inside whoever stands nearest an edge, so the shove goes outward
    const t = [...v.floor].sort((a, b) => Math.hypot(b.x, b.y) + rnd() * 2 - Math.hypot(a.x, a.y) - rnd() * 2)[0]; if (!t) return null; const d = Math.hypot(t.x, t.y) || 1, k = (d - 0.7) / d;
    return { type: 'move', n: v.n, k: 'splash', x: (t.x * k + (rnd() - 0.5) * 0.9) / v.reach, y: (t.y * k + (rnd() - 0.5) * 0.9) / v.reach, lock: 1 };
  }
  const me = v.floor.find(f => f.pid === v.me); if (!me) return null;
  const mv = (dx, dy) => ({ type: 'move', n: v.n, k: 'go', x: dx / v.reach, y: dy / v.reach, lock: 1 }), rim = (x, y, ux, uy) => { const b = x * ux + y * uy; return -b + Math.sqrt(Math.max(0, b * b - (x * x + y * y - v.R * v.R))); };
  const edge = v.R - Math.hypot(me.x, me.y);
  if (!v.tired && rnd() < (edge < 1.6 ? 0.34 : 0.12)) return { type: 'move', n: v.n, k: 'brace', lock: 1 };
  const opts = v.floor.filter(f => f.pid !== v.me).map(f => {
    const dx = f.x - me.x, dy = f.y - me.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, need = d - 2 + rim(f.x, f.y, ux, uy) * 1.12 + 0.5;
    const blocked = v.floor.some(o => { if (o === f || o === me) return false; const k = (o.x - me.x) * ux + (o.y - me.y) * uy; return k > 0 && k < d && Math.abs((o.x - me.x) * uy - (o.y - me.y) * ux) < 1.6; });
    return { ux, uy, need, cost: need + (blocked ? 4 : 0) + rnd() * v.R * 0.8 };
  }).sort((a, b) => a.cost - b.cost), t = opts[0];
  const a = Math.atan2(t.uy, t.ux) + (rnd() - 0.5) * 0.3, d = Math.min(v.reach, Math.max(2, t.need * (0.85 + rnd() * 0.3)));
  return mv(Math.cos(a) * d, Math.sin(a) * d);
}

// ---------- views ----------
const floorOf = s => s.players.map(p => { const [x, y] = s.pos[p.pid] || [0, 0]; return { pid: p.pid, name: p.name, x, y, ...(s.out[p.pid] ? { out: 1 } : {}), ...(s.tired[p.pid] ? { tired: 1 } : {}) }; });
export function tvView(s) {
  const f = FLOATS[kindOf(s)], over = s.phase === 'over';
  return {
    phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: s.turn + 1, left: standing(s).filter(p => !(s.phase === 'result' && s.res.find(r => r.pid === p.pid)?.wet)).length, n: turnNo(s), kind: kindOf(s), name: f.name, how: f.how, final: isFinal(s), seed: s.seed,
    R: over ? 0 : radius(s), R0: R0(s), hole: over ? 0 : holeOf(s),
    floor: floorOf(s).map(p => ({ ...p, ...(s.phase === 'aim' && s.lock[p.pid] ? { in: 1 } : {}) })),
    go: s.phase === 'go' || s.phase === 'result' ? s.go : null,
    res: s.phase === 'result' ? s.res.map(r => ({ ...r, name: nameOf(s, r.pid), in: r.in.map(q => nameOf(s, q)), spl: r.spl.map(q => nameOf(s, q)), by: r.by && r.by !== r.pid ? nameOf(s, r.by) : '' })) : null,
    scores: ranking(s),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const f = FLOATS[kindOf(s)], v = { phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: s.turn + 1, left: standing(s).filter(p => !(s.phase === 'result' && s.res.find(r => r.pid === p.pid)?.wet)).length, n: turnNo(s), kind: kindOf(s), final: isFinal(s), score: s.scores[pid], me: pid, key: s.seed + '.' + turnNo(s) };
  if (s.phase === 'site') Object.assign(v, { name: f.name, icon: f.icon, how: f.how });
  if (s.phase === 'aim') Object.assign(v, { R: radius(s), hole: holeOf(s), reach: reach(R0(s)), floor: floorOf(s).filter(p => !p.out), out: !!s.out[pid], tired: !!s.tired[pid], lock: !!s.lock[pid], ...(s.lock[pid] ? { mv: s.mv[pid].k === 'brace' ? 'brace' : s.mv[pid].k === 'splash' ? [+s.mv[pid].x.toFixed(2), +s.mv[pid].y.toFixed(2)] : [+s.mv[pid].dx.toFixed(2), +s.mv[pid].dy.toFixed(2)] } : {}) });
  if (s.phase === 'go') { const m = s.mv[pid]; v.did = !m ? '' : m.k; v.out = !!s.out[pid]; }
  if (s.phase === 'result') { const r = s.res.find(q => q.pid === pid); if (r) Object.assign(v, { in: r.in.map(q => nameOf(s, q)), spl: r.spl.map(q => nameOf(s, q)), last: r.last, over: !!s.win, out: r.out, threw: r.threw, splashed: !!r.splashed, wet: r.wet, hole: !!r.hole, by: r.by && r.by !== pid ? nameOf(s, r.by) : '', got: r.got, braced: r.brace }); else v.got = 0; }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(q => q.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); v.stat = s.stat[pid]; }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'site') return { wait: true, calm: true, now: 'Get ready. Watch the TV.' };
  if (v.phase === 'aim') return v.lock ? { wait: true, now: 'Locked in. Waiting for the others.' } : v.out ? { now: 'Throw a water balloon at somebody.' } : { now: 'Pick where to charge, or brace.' };
  if (v.phase === 'go') return { wait: true, calm: true, };
  if (v.phase === 'result') return { wait: true, calm: true };
  return null;
}

// ---------- the TV ----------
const SQ = 0.62, LIFT = 0.785;            // how the picture's camera squashes the float, and how tall a height looks (tools/clips/pool.py)
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, R: 0, played: 0, fx: [], shake: 0 };
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
// The story of the turn in one line: the biggest thing that happened.
export function headline(v) {
  if (v.phase === 'site') return v.how;
  if (v.phase === 'aim') return v.turn === 1 && v.rd === 1 ? 'Pick your charge on your phone!' : v.turn > 1 ? 'The float is shrinking. Pick your charge!' : 'Pick your charge!';
  if (v.phase === 'go') return 'Everybody go!';
  const won = (v.res || []).filter(x => x.last); if (won.length) return won.some(x => x.wet) ? `All in! ${nameList(won.map(x => x.name))} went last and ${won.length > 1 ? 'win' : 'wins'} the float!` : `${nameList(won.map(x => x.name))} ${won.length > 1 ? 'win' : 'wins'} the float!`;
  const r = v.res || [], best = [...r].sort((a, b) => b.in.length - a.in.length)[0], own = r.filter(x => x.wet && !x.by);
  if (best?.in.length) { const tied = r.filter(x => x.in.length === best.in.length); return tied.length > 1 && best.in.length === 1 ? `${tied.length} good bumps!` : best.brace ? `${nameList(best.in)} bounced off ${best.name}!` : `${best.name} knocked in ${nameList(best.in)}!`; }
  const sp = r.find(x => x.spl.length); if (sp) return `${sp.name}\'s water balloon got ${nameList(sp.spl)}!`;
  return own.length ? (own.length === 1 ? `${own[0].name} ran straight into the pool!` : `${own.length} players ran straight into the pool!`) : 'Nobody got wet!';
}
const headHtml = v => `<div class="bohead"><p class="cat">${esc(v.name)}${v.phase === 'site' ? '' : ` · ${v.left} left`}</p>${v.final ? '<p class="cat"><em>Double points</em></p>' : ''}<h2 class="bocall">${esc(headline(v))}</h2></div>`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopFloor();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  el.innerHTML = `<div class="stage bostage ${v.fresh ? 'enter' : ''}"><div class="panel bopanel" data-bo="${v.seed}.${v.floor.length}"><div class="bopool" id="bopool"></div>${headHtml(v)}<div class="bofaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  startFloor(el.querySelector('#bopool'), v);
}
// One game keeps one canvas: only the words over it and the points change.
export function keepTV(v, el) {
  const p = el.querySelector('.bopanel');
  if (v.fresh || v.phase === 'over' || !p || !E.cv?.isConnected || p.dataset.bo !== `${v.seed}.${v.floor.length}`) return false;
  const h = headHtml(v), hd = p.querySelector('.bohead'); if (hd && hd.outerHTML !== h) hd.outerHTML = h;
  setView(v); return true;
}
function setView(v) {
  const key = `${v.seed}.${v.n}.${v.phase}`;
  if (key !== E.key) {
    if (v.phase === 'go') { E.played = 0; E.said = 0; }
    if (v.phase === 'result' && !E.key.endsWith('.go')) E.fx = [];
    if (v.phase === 'site') for (const a of E.A.values()) a.wet = 0;
    E.A.forEach(a => { a.from = a.at ? [...a.at] : null; a.was = a.wet || 0; });
    E.R1 = E.R || v.R; E.key = key; E.t0 = performance.now();
  }
  E.v = v;
}
function stopFloor() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; }
function startFloor(host, v) {
  if (!host) return;
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'bocanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); E.fx = []; E.R = 0; }
  host.append(E.cv); setView(v); loadArt();
  if (!E.raf) E.raf = requestAnimationFrame(frame);
}

// ---- art ----
const ART = {}, CELL = 160; let BODY = null;
export function loadArt() {
  if (BODY !== null || typeof Image === 'undefined') return; BODY = 0;
  const at = n => new URL(`../../art/bumpoff/${n}?v=${REV}`, import.meta.url).href;
  for (const n of ['pool', 'big', 'donut', 'cream', 'splash', 'body', 'tint', 'gloss']) { const im = new Image(); im.onload = () => { ART[n] = im; }; im.src = at(n + '.webp'); }
  fetch(at('body.json')).then(r => r.json()).then(j => { BODY = j; }).catch(() => { BODY = null; });
}
// One player's whole sheet of poses in their colour, painted once (smaller than the original: a canvas each).
const SHEETS = new Map();
function sheet(color) {
  if (!BODY || !ART.body || !ART.tint || !ART.gloss) return null;
  let c = SHEETS.get(color); if (c) return c;
  const w = BODY.cols * CELL, h = Math.ceil(BODY.poses.length / BODY.cols) * CELL;
  const t = document.createElement('canvas'); t.width = w; t.height = h; const y = t.getContext('2d');
  y.drawImage(ART.tint, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, w, h);
  c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.drawImage(ART.body, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(ART.body, 0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.drawImage(ART.gloss, 0, 0, w, h);
  // The swimming pose again, greyed, for whoever is off the float: their own colour still shows through.
  const i = BODY.poses.indexOf('swim'); c.off = document.createElement('canvas'); c.off.width = c.off.height = CELL;
  c.off.getContext('2d').drawImage(c, (i % BODY.cols) * CELL, Math.floor(i / BODY.cols) * CELL, CELL, CELL, 0, 0, CELL, CELL); greyed(c.off);
  if (SHEETS.size > 24) SHEETS.clear(); SHEETS.set(color, c); return c;
}
function greyed(c) { const x = c.getContext('2d'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#454a66'; x.globalAlpha = 0.56; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return c; }
function faceFor(pid) {
  let a = E.A.get(pid); if (!a) { a = { pid, bob: (E.A.size * 1.7) % 6 }; E.A.set(pid, a); }
  const i = document.querySelector(`.bofaces [data-pid="${CSS.escape(pid)}"]`); if (!i || !i.innerHTML || i.innerHTML === a.html) return a;
  a.html = i.innerHTML; a.color = i.style.getPropertyValue('--pc') || '#ffd84a';
  const img = i.querySelector('img'), svg = i.querySelector('svg'), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (img || svg) { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 128, 128); a.face = c; }; im.src = img ? img.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"')); }
  else { x.font = '100px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 64, 70); a.face = c; }
  return a;
}
const TAGS = new Map();
function tag(text, px, fill = '#fff') {
  const k = text + '|' + px + '|' + fill; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px Outfit, system-ui, sans-serif`; x.font = font;
  const lw = Math.ceil(px * 0.17); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = '#0b1030'; x.fillStyle = fill;
  x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
  if (TAGS.size > 400) TAGS.clear(); TAGS.set(k, c); return c;
}
const put = (x, c, cx, cy, k = 1, al = 1) => { x.globalAlpha = al; x.drawImage(c, cx - (c.width * k) / 2, cy - (c.height * k) / 2, c.width * k, c.height * k); x.globalAlpha = 1; };
const short = n => (n.length > 10 ? n.slice(0, 9) + '…' : n);
const ease = q => 1 - (1 - q) ** 3, clamp = q => Math.max(0, Math.min(1, q));

let mod = null; const snd = n => { if (mod) { try { mod.play(n); } catch {} } else import('../sfx.js').then(m => { mod = m; m.play(n); }).catch(() => {}); };
const THUDS = ['noise-boing', 'noise-punch', 'noise-squeak'];

// Someone (pose, colour, head) standing at a point on the canvas; u is one swim ring in pixels. Gives the head's place.
function drawBody(x, a, pose, X, Y, u, rot = 0, off = false) {
  const sh = sheet(a.color || '#ffd84a');
  if (!sh) { x.fillStyle = a.color || '#ffd84a'; x.beginPath(); x.ellipse(X, Y - u * 0.3, u, u * SQ, 0, 0, 7); x.fill(); if (a.face) x.drawImage(a.face, X - u * 0.7, Y - u * 2, u * 1.4, u * 1.4); return [X, Y - u * 1.3, u * 1.4]; }
  const i = Math.max(0, BODY.poses.indexOf(pose)), k = u / (0.67 * BODY.unit), F = BODY.frame * k, sx = (i % BODY.cols) * CELL, sy = Math.floor(i / BODY.cols) * CELL;
  const hd = BODY.head[i], hx = (hd[0] - BODY.frame / 2) * k, hy = (hd[1] - BODY.ground) * k, s = u * 1.55, back = /^run[567]/.test(pose);
  if (rot) { x.save(); x.translate(X, Y - u * 0.7); x.rotate(rot); x.translate(-X, -(Y - u * 0.7)); }
  if (off) x.drawImage(sh.off, X - F / 2, Y - BODY.ground * k, F, F); else x.drawImage(sh, sx, sy, CELL, CELL, X - F / 2, Y - BODY.ground * k, F, F);
  if (off && a.face && a.offOf !== a.face) { a.offOf = a.face; a.offFace = document.createElement('canvas'); a.offFace.width = a.offFace.height = 128; a.offFace.getContext('2d').drawImage(a.face, 0, 0); greyed(a.offFace); }
  if (a.face) x.drawImage(off ? a.offFace : a.face, X + hx - s / 2, Y + hy - s / 2 - (back ? u * 0.06 : 0), s, s);
  if (rot) x.restore();
  return [X + hx, Y + hy, s];
}
const poseTo = (dx, dy, t) => `run${((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8}${Math.floor(t * 9) % 2 ? 'a' : 'b'}`;

function arrow(x, X, Y, dx, dy, u, color, q) {
  const L = Math.hypot(dx, dy) * q; if (L < 4) return; const a = Math.atan2(dy, dx), w = u * 0.3, hd = Math.min(L, u * 0.95);
  x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.moveTo(0, -w * 0.6); x.lineTo(L - hd, -w); x.lineTo(L - hd, -w * 2.2); x.lineTo(L, 0); x.lineTo(L - hd, w * 2.2); x.lineTo(L - hd, w); x.lineTo(0, w * 0.6); x.closePath();
  x.lineWidth = Math.max(3, u * 0.13); x.strokeStyle = '#0b1030'; x.lineJoin = 'round'; x.stroke(); x.fillStyle = color; x.fill(); x.restore();
}
// A water balloon in the thrower's colour, painted once: shine, a dark side and the knot (at the top, so it trails).
const BALLOONS = new Map();
function balloon(color) {
  let c = BALLOONS.get(color); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  const body = () => { x.beginPath(); x.moveTo(48, 14); x.bezierCurveTo(60, 22, 84, 34, 84, 58); x.bezierCurveTo(84, 80, 66, 92, 48, 92); x.bezierCurveTo(30, 92, 12, 80, 12, 58); x.bezierCurveTo(12, 34, 36, 22, 48, 14); };
  x.lineWidth = 6; x.lineJoin = 'round'; x.strokeStyle = '#0b1030'; x.fillStyle = color; x.beginPath(); x.moveTo(48, 18); x.lineTo(38, 5); x.lineTo(58, 5); x.closePath(); x.stroke(); x.fill(); body(); x.stroke(); x.fill();
  let g = x.createRadialGradient(36, 44, 6, 48, 56, 44); g.addColorStop(0, '#ffffff88'); g.addColorStop(0.45, '#ffffff00'); g.addColorStop(1, '#0b103077'); x.fillStyle = g; body(); x.fill();
  g = x.createRadialGradient(50, 88, 2, 50, 84, 26); g.addColorStop(0, '#b8f6ffaa'); g.addColorStop(1, '#b8f6ff00'); x.fillStyle = g; body(); x.fill();   // the pool's light from below
  x.fillStyle = '#ffffffe6'; x.beginPath(); x.ellipse(33, 41, 5, 10, 0.6, 0, 7); x.fill();
  if (BALLOONS.size > 24) BALLOONS.clear(); BALLOONS.set(color, c); return c;
}
let offMark = null;   // the small X on somebody who is off the float
function cross() {
  if (offMark) return offMark; const c = offMark = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = '#e5484d'; x.strokeStyle = '#0b1030'; x.lineWidth = 5; x.beginPath(); x.arc(32, 32, 27, 0, 7); x.fill(); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(22, 22); x.lineTo(42, 42); x.moveTo(42, 22); x.lineTo(22, 42); x.stroke(); return c;
}
function backdrop(w, h) {
  const key = w + 'x' + h + (ART.pool ? 'a' : ''); if (E.bgKey === key) return E.bg;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = ART.pool; x.fillStyle = '#0b5f85'; x.fillRect(0, 0, w, h);
  if (im) { const k = Math.max(w / im.width, h / im.height); x.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) * 0.42, im.width * k, im.height * k); }
  E.bg = c; E.bgKey = key; return c;
}
// The float at the size it is shown, so the big picture isn't scaled down again every frame.
function sized(im, id, w, h) {
  const key = id + w + 'x' + h; if (E.fk === key) return E.fc;
  E.fc = document.createElement('canvas'); E.fc.width = w; E.fc.height = h; E.fc.getContext('2d').drawImage(im, 0, 0, w, h); E.fk = key; return E.fc;
}
// The float (12 units across in its picture, with the edge at 5: tools/clips/pool.py) and its shadow on the water.
function floatOn(x, v, cx, cy, u, R, im = ART[v.kind]) {
  const RR = R * u, W = Math.round((RR * 12) / 5);
  x.fillStyle = '#02122a88'; x.beginPath(); x.ellipse(cx + u * 0.25, cy + u * 0.55, RR * 1.08, RR * 1.08 * SQ, 0, 0, 7); if (v.hole) x.ellipse(cx, cy, RR * HOLE, RR * HOLE * SQ, 0, 0, 7, true); x.fill('evenodd');
  if (im) { const H = Math.round((W * im.height) / im.width); x.drawImage(im, Math.round(cx - W / 2), Math.round(cy - H / 2), W, H); }
  else { x.fillStyle = '#ffd24a'; x.beginPath(); x.ellipse(cx, cy, RR, RR * SQ, 0, 0, 7); x.fill(); }
}
function poolWithFloat(v, w, h, cx, cy, u) {
  const bg = backdrop(w, h), key = `${E.bgKey}${v.kind}${v.R}`; if (E.poolKey === key) return E.pool;
  const W = Math.round((v.R * u * 12) / 5), f = sized(ART[v.kind], v.kind, W, Math.round((W * ART[v.kind].height) / ART[v.kind].width));
  const c = E.pool || document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { alpha: false }); x.drawImage(bg, 0, 0); floatOn(x, v, cx, cy, u, v.R, f);
  E.pool = c; E.poolKey = key; return c;
}
const GLINTS = Array.from({ length: 16 }, (_, i) => [((i * 61) % 100) / 100, 0.24 + ((i * 37) % 74) / 100, i * 0.9]);

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (document.body.classList.contains('lite') ? 720 : 960) / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  // Nothing but gentle bobbing outside the crash, so every other frame is plenty there and a slow TV keeps its breath.
  const calm = v.phase !== 'go' && t - E.t0 > 1200 && E.size === w + 'x' + h; if (calm && t - (E.drew || 0) < 30) return;
  E.drew = t; E.size = w + 'x' + h;
  const x = E.ctx, el = Math.max(0, (t - E.t0) / 1000), ts = t / 1000;
  // The float fills the pool at the start of a round and shrinks inside it; one swim ring is `u` pixels.
  // It sits high in the picture, so there is as much water in front of it as beside it for people to fall into.
  const u = Math.min((h * 0.305) / SQ, w * 0.37) / v.R0, cx = w * 0.51, cy = h * 0.51;
  E.R = (E.R1 || v.R) + (v.R - (E.R1 || v.R)) * ease(clamp(el / 0.9));
  const lead = TIMES.lead / 1000, G = v.go, T = v.phase === 'go' ? crashTime(G.holds, el - lead) : v.phase === 'result' ? 99 : -1, charging = v.phase === 'go' && T >= 0;
  const slow = charging && G.holds.some(q => T >= q && T <= q + SLOW.for);
  if (charging) while (E.played < G.hits.length + G.falls.length) {   // hits and splashes, each once, as the crash gets to them
    const all = E.all?.go === G ? E.all.l : (E.all = { go: G, l: [...G.hits.map(q => ({ ...q, at: q.t })), ...G.falls.map(q => ({ ...q, at: q.t + 0.5, fall: 1 }))].sort((a, b) => a.at - b.at) }).l, e = all[E.played];
    if (!e || e.at > T) break; E.played++;
    if (e.fall) { snd('ice-splash'); }
    else { if (e.p >= 22 && t - (E.thud || 0) > 70) { E.thud = t; snd(THUDS[E.played % THUDS.length]); } if (e.p >= 40) { E.fx.push({ k: e.brace ? 'block' : 'bump', x: e.x / 100, y: e.y / 100, t0: t, p: e.p }); E.shake = Math.max(E.shake, e.p / 100); } }
  }
  const air = v.phase === 'go' && G.sp.length ? (el - lead + THROW) / THROW : -1;   // the balloons' flight: 0 leaves the hand, 1 lands (on GO)
  if (air >= 0 && air < 1 && E.thrown !== G) { E.thrown = G; snd('whoosh'); }
  if (charging && G.sp.length && E.sprayed !== G) { E.sprayed = G; snd('noise-balloonpop'); snd('ice-splash'); }
  if (E.said !== G && charging && T * 1000 >= G.ms) { E.said = G; snd(G.falls.length >= 3 ? 'cheer' : G.falls.length ? 'laugh' : 'crowd-aww'); }
  if (v.phase === 'go' && !charging) { const c = 3 - Math.floor((el - 0.8) / 0.7); if (el >= 0.8 && c >= 1 && E.beep !== c + E.key) { E.beep = c + E.key; snd('pop'); } }
  E.shake *= 0.9; const sh = E.shake > 0.03 ? E.shake * h * 0.016 : 0;
  const PX = q => cx + q * u, PY = q => cy + q * u * SQ, top = h * 0.165, low = h * 0.97 - u * 1.05;   // swimmers stay in the water and in the picture
  // The pool, and the float on it. Between shrinks both are one ready-made picture, so a frame only paints the people.
  const RR = E.R * u, still = Math.abs(E.R - v.R) < 0.001 && !!ART[v.kind];
  x.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh : 0, sh ? Math.cos(t * 0.11) * sh : 0);
  x.drawImage(still ? poolWithFloat(v, w, h, cx, cy, u) : backdrop(w, h), 0, 0);
  x.fillStyle = '#ffffff'; for (const [gx, gy, ph] of GLINTS) { const q = Math.sin(ts * 1.3 + ph), X = gx * w + Math.sin(ts * 0.6 + ph) * 8, Y = gy * h; if (q > 0 && Math.hypot((X - cx) / 1.12, (Y - cy) / SQ) > RR) { x.globalAlpha = q * 0.55; x.fillRect(X, Y, w * 0.016, 2.5); } } x.globalAlpha = 1;

  // Where everyone is right now, how high off the ground, and what they are doing.
  const who = v.floor.map((f, i) => {
    const a = faceFor(f.pid), o = { f, a, X: f.x, Y: f.y, z: 0, pose: 'idle', wet: false, rot: 0, by: 0 };
    if (f.out) { o.pose = 'swim'; o.wet = true; o.sp = 9; if (!G && a.from) { const k = ease(clamp(el / 0.9)); o.X = a.from[0] + (f.x - a.from[0]) * k; o.Y = a.from[1] + (f.y - a.from[1]) * k; } }
    else if (G) {
      const tr = G.pts[f.pid], n = tr.length / 2, k = Math.max(0, Math.min(n - 1, T * 30)), j = Math.floor(k), m = Math.min(n - 1, j + 1), fr = k - j;
      o.X = (tr[j * 2] + (tr[m * 2] - tr[j * 2]) * fr) / 100; o.Y = (tr[j * 2 + 1] + (tr[m * 2 + 1] - tr[j * 2 + 1]) * fr) / 100;
      const vx = T > 0 && T < 90 ? tr[m * 2] - tr[j * 2] : 0, vy = T > 0 && T < 90 ? tr[m * 2 + 1] - tr[j * 2 + 1] : 0, sp = Math.hypot(vx, vy) * 0.3, mv = G.mv[f.pid], fall = G.falls.find(q => q.pid === f.pid), hit = [...G.hits].reverse().find(q => q.t <= T && (q.a === f.pid || q.b === f.pid));
      if (fall && T >= fall.t) {
        const q = (T - fall.t) / 0.5; o.fall = fall;
        if (q < 1) { o.pose = 'fly'; o.z = Math.sin(q * Math.PI * 0.85) * 1.1; o.rot = (o.X < 0 ? -1 : 1) * q * 1.1; }
        else { o.pose = 'swim'; o.wet = true; o.sp = T - fall.t - 0.5; }
      } else if (mv === 'brace') o.pose = 'brace';
      else if (v.phase === 'result') o.pose = v.res.find(q => q.pid === f.pid && (q.last || q.in.length)) ? 'cheer' : 'idle';
      else if (T >= 0 && sp > 0.35) { if (hit && T - hit.t < 0.9 && !(hit.brace === f.pid)) { o.pose = 'fly'; o.z = Math.sin(clamp((T - hit.t) / 0.4) * Math.PI) * 0.35 * (hit.p / 100); } else o.pose = poseTo(vx, vy, slow ? ts / SLOW.by : ts); }
      else if (T < 0 && Array.isArray(mv) && el > 2.2) o.pose = poseTo(mv[0], mv[1], ts * 1.6);   // running on the spot just before GO
    } else if (a.from) {   // a new turn: slide in as the float shrinks, or hop back out of the water
      const q = clamp((el - (a.was ? 0.25 : 0)) / (a.was ? 0.75 : 0.9)), k = ease(q); o.X = a.from[0] + (f.x - a.from[0]) * k; o.Y = a.from[1] + (f.y - a.from[1]) * k;
      if (a.was && q < 1) { o.pose = q > 0 ? 'fly' : 'swim'; o.z = Math.sin(q * Math.PI) * 2; o.wet = q <= 0; }
    }
    a.at = [o.X, o.Y]; a.wet = o.wet ? 1 : 0;
    o.by = o.pose === 'idle' ? Math.abs(Math.sin(ts * 2.2 + a.bob)) * 0.08 : o.pose === 'cheer' ? Math.abs(Math.sin(ts * 7 + a.bob)) * 0.4 : 0;
    return o;
  }).sort((p, q) => p.Y - q.Y);
  const pub = [];   // labels, drawn over everybody
  const person = o => {
    const sink = o.fall && !o.fall.hole ? (o.wet ? 1 : clamp((T - o.fall.t) / 0.5)) : o.wet ? 1 : 0, Y0 = PY(o.Y), G0 = Y0 + (Math.max(top, Math.min(low, Y0)) - Y0) * sink;
    const X0 = PX(o.X), X = X0 + (Math.max(u * 1.3, Math.min(w - u * 1.3, X0)) - X0) * sink, Y = G0 - (o.z + o.by) * u * LIFT;
    if (o.wet) {
      const Yw = G0 + u * 0.25 + Math.sin(ts * 3 + o.a.bob) * u * 0.06;
      x.strokeStyle = '#ffffff99'; x.lineWidth = 2.5; const rr = u * (1.15 + ((ts * 0.7 + o.a.bob) % 1) * 0.6); x.globalAlpha = 1 - ((ts * 0.7 + o.a.bob) % 1); x.beginPath(); x.ellipse(X, Yw - u * 0.1, rr, rr * SQ, 0, 0, 7); x.stroke(); x.globalAlpha = 1;
      const off = o.sp > 0.6 && !(v.phase === 'result' && v.res.some(q => q.pid === o.f.pid && q.last)), thr = v.phase === 'go' && G.sp.some(q => q.pid === o.f.pid);
      const up = thr && air > -0.25 && air < 0.35 ? Math.sin(clamp((air + 0.25) / 0.6) * Math.PI) * u * 0.4 : 0;   // a hop out of the water with the throw
      const hd = drawBody(x, o.a, 'swim', X, Yw + u * 0.25 - up, u, 0, off); o.off = off;
      if (off) { const m = u * 0.62; x.drawImage(cross(), hd[0] + hd[2] * 0.3, hd[1] - hd[2] * 0.48, m, m); }
      if (ART.splash && o.sp < 0.7) { const q = o.sp / 0.7, S = u * (o.fall?.hole ? 2.6 : 3.6) * (0.6 + 0.6 * ease(q)); x.globalAlpha = 1 - q * q; x.drawImage(ART.splash, X - S / 2, Yw - S * 0.68, S, S); x.globalAlpha = 1; }
      pub.push([o, X, Yw + u * 0.15, hd]); return;
    }
    if (!o.fall) { x.fillStyle = '#050a2066'; x.beginPath(); x.ellipse(X, PY(o.Y) + u * 0.02, u * 0.92, u * 0.92 * SQ, 0, 0, 7); x.fill(); }
    pub.push([o, X, PY(o.Y), drawBody(x, o.a, o.pose, X, Y + u * 0.12, u, o.rot)]);
  };
  const behind = o => (o.wet || o.fall) && !o.fall?.hole && o.Y < 0;
  who.filter(behind).forEach(person);
  if (!still) floatOn(x, v, cx, cy, u, E.R);
  else if (who.some(behind)) { const f = E.fc, H = Math.round(f.height * 0.36); x.drawImage(f, 0, 0, f.width, H, Math.round(cx - f.width / 2), Math.round(cy - f.height / 2), f.width, H); }   // its far edge again, in front of them
  // The arrows, all at once, for the 3, 2, 1.
  if (v.phase === 'go' && T < 0) { const q = ease(clamp((el - 0.35) / 0.35)); who.forEach(o => { const m = G.mv[o.f.pid]; if (Array.isArray(m)) arrow(x, PX(o.X), PY(o.Y), m[0] * u, m[1] * u * SQ, u, o.a.color || '#ffd84a', q); }); }
  if (v.phase === 'go' && T < 0) for (const w of G.sp) {   // where the water balloons will land
    const q = ease(clamp((el - 0.35) / 0.35)), a = E.A.get(w.pid), rr = SPLASH_R * u * 0.62 * q; if (rr < 1) continue;
    x.lineWidth = u * 0.34; x.strokeStyle = '#0b1030'; x.beginPath(); x.ellipse(PX(w.x), PY(w.y), rr, rr * SQ, 0, 0, 7); x.stroke(); x.lineWidth = u * 0.18; x.strokeStyle = a?.color || '#7be3ff'; x.stroke();
  }
  who.filter(o => !behind(o)).forEach(person);
  if (v.phase === 'go' && el > 0.35 && air < 1) for (const w of G.sp) {   // held up high, then thrown: a high arc with its shadow below
    const p = pub.find(q => q[0].f.pid === w.pid); if (!p) continue;
    const c = balloon(E.A.get(w.pid)?.color || '#7be3ff'), q = clamp(air), hx = p[3][0] - p[3][2] * 0.5, hy = p[3][1] - p[3][2] * 0.42, ex = PX(w.x), ey = PY(w.y) - u * 0.3, X = hx + (ex - hx) * q, S = u * 1.3 * ease(clamp((el - 0.35) / 0.3)), Y = Math.max(S * 0.6, hy + (ey - hy) * q - Math.sin(q * Math.PI) * h * 0.2);
    if (q > 0) { x.fillStyle = '#050a2055'; x.beginPath(); x.ellipse(X, p[2] + (PY(w.y) - p[2]) * q, u * 0.45, u * 0.45 * SQ, 0, 0, 7); x.fill(); }
    x.save(); x.translate(X, Y); x.rotate(q > 0 ? (ex < hx ? -1 : 1) * q * 5 : Math.sin(ts * 6 + p[0].a.bob) * 0.12); x.drawImage(c, -S / 2, -S / 2, S, S); x.restore();
  }
  if (v.phase === 'go' && air >= 1 && el - lead < 0.7) for (const w of G.sp) {   // it bursts: water, drops and scraps of balloon
    const q = (el - lead) / 0.7, k = ease(q), X = PX(w.x), Y = PY(w.y), S = u * 4.2 * (0.55 + 0.6 * k), rr = SPLASH_R * u * k; if (q < 0) continue;
    x.globalAlpha = 1 - q * q; if (ART.splash) x.drawImage(ART.splash, X - S / 2, Y - S * 0.68, S, S);
    x.lineWidth = u * 0.14 * (1 - q) + 1; x.strokeStyle = '#d6faff'; x.beginPath(); x.ellipse(X, Y, rr, rr * SQ, 0, 0, 7); x.stroke();
    x.fillStyle = E.A.get(w.pid)?.color || '#7be3ff'; x.beginPath(); for (let i = 0; i < 9; i++) { const a = i * 0.7 + w.x, d = u * (0.7 + (i % 3) * 0.6) * k * 1.5, dx = X + Math.cos(a) * d, dy = Y - u * 0.4 + Math.sin(a) * d * SQ - Math.sin(q * 2.6) * u * (0.8 + (i % 4) * 0.3), z = u * 0.17, t2 = a + q * 9; x.moveTo(dx + Math.cos(t2) * z, dy + Math.sin(t2) * z); x.lineTo(dx + Math.cos(t2 + 2) * z, dy + Math.sin(t2 + 2) * z); x.lineTo(dx + Math.cos(t2 + 3.6) * z * 1.5, dy + Math.sin(t2 + 3.6) * z * 1.5); x.closePath(); } x.fill(); x.globalAlpha = 1;
  }
  // Bangs, words and points on top.
  E.fx = E.fx.filter(e => t - e.t0 < 620);
  for (const e of E.fx) {
    // A hit throws a ring of light and a spray of water; a hit on somebody bracing glows warm.
    const q = (t - e.t0) / 620, X = PX(e.x), Y = PY(e.y) - u * 0.5, k = ease(q), r = u * (0.6 + e.p / 70) * (0.4 + k); x.strokeStyle = x.fillStyle = e.k === 'block' ? '#ffc46b' : '#d6faff';
    x.globalAlpha = (1 - q) * 0.9; x.lineWidth = u * 0.16 * (1 - q) + 1; x.beginPath(); x.ellipse(X, Y, r, r * SQ, 0, 0, 7); x.stroke();
    x.beginPath(); for (let i = 0; i < 12; i++) { const a = i * 2.4 + e.x, f = r * (0.8 + (i % 4) * 0.3), dx = X + Math.cos(a) * f, dy = Y + Math.sin(a) * f * SQ - Math.sin(q * Math.PI) * u * (0.5 + (i % 3) * 0.45), z = u * (0.05 + (i % 3) * 0.035); x.moveTo(dx + z, dy); x.arc(dx, dy, z, 0, 7); } x.fill(); x.globalAlpha = 1;
  }
  const np = Math.round(Math.max(15, h * 0.034));
  const said = [];   // where points are already written: two side by side go one above the other
  for (const [o, X, Y, hd] of pub) {
    if (!o.fall || o.wet) put(x, tag(short(o.f.name), np, o.off ? '#b4bddb' : '#fff'), X, Y + u * SQ * 0.95);
    const up = hd[1] - hd[2] * 0.62, r = v.phase === 'result' && v.res.find(q => q.pid === o.f.pid), big = Math.round(h * 0.06);
    if (r) { if (r.got) { const q = ease(clamp((el - 0.25) / 0.35)); let py = Math.max(big * 0.8, up); while (said.some(a => Math.abs(a[0] - X) < big * 2.6 && Math.abs(a[1] - py) < big * 0.95)) py += big * 0.3; said.push([X, py]); put(x, tag('+' + r.got, r.in.length || r.last ? Math.round(big * 1.25) : Math.round(big * 0.7), r.in.length || r.last ? '#ffc46b' : '#fff'), X, py - q * u * 0.25, 0.4 + 0.6 * q); } }
    else if (v.phase === 'aim' && o.f.in) put(x, tag('✓', Math.round(big * 0.9), '#7bf08a'), X, up);
    else if (v.phase === 'aim' && o.f.tired) put(x, tag('no brace', Math.round(np * 0.9), '#ffc59a'), X, up);
    else if (v.phase === 'go' && T < 0 && G.mv[o.f.pid] === 'brace' && el > 0.35) put(x, tag('BRACE', Math.round(np * 1.15), '#7be3ff'), X, up);
  }
  if (v.phase === 'go' && T < 0.45) {
    const c = 3 - Math.floor((el - 0.8) / 0.7), q = ((el - 0.8) % 0.7) / 0.7;
    if (T >= 0) put(x, tag('GO!', Math.round(h * 0.2), '#fff'), cx, h * 0.4, 0.8 + T, 1 - T / 0.45);
    else if (el >= 0.8 && c >= 1) put(x, tag(String(c), Math.round(h * 0.2), '#fff'), cx, h * 0.4, 1.25 - 0.3 * ease(q), q > 0.8 ? (1 - q) * 5 : 1);
  }
}

// ---------- the phone ----------
// A little float seen from straight above, with everyone on it. Drag anywhere: an arrow grows from you, and its tip is
// where you'd stop if you hit nobody. Up on the phone is up on the TV.
const PH = { key: '', v: null, cv: null, aim: null, send: null, faces: {}, down: null };
const FLOATC = { big: ['#4a3f86', '#f1e6d6'], donut: ['#c9c2bd', '#23263f'], cream: ['#0f5f78', '#e9f2f5'] }, TOP = {};
function topOf(kind) {   // the same float as on the TV, seen from straight above
  if (TOP[kind] === undefined) { TOP[kind] = null; const im = new Image(); im.onload = () => { TOP[kind] = im; drawPad(); }; im.src = new URL(`../../art/bumpoff/${kind}-top.webp?v=${REV}`, import.meta.url).href; }
  return TOP[kind];
}
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🏊 Watch the pool</h2><p class="say">You are watching this game.</p>'; return; }
  let h = `<p class="kidscore boscore">⭐ ${v.score}<small>${v.phase === 'over' ? 'Bump Off' : `Round ${v.rd} of ${v.of}${v.phase === 'site' ? '' : ` · ${v.left} left on the float`}${v.final ? ' · double points' : ''}`}</small></p>`;
  if (v.phase === 'site') h += `<div class="huntbig ready">${v.icon}<b>${esc(v.name)}</b></div><p class="say center">${esc(v.how)}</p>`;
  else if (v.phase === 'aim') h += `<div class="bopad" id="bopad" data-key="${esc(v.key)}"></div><p class="say center bosay" id="bosay"></p><div class="row borow" id="borow"></div>`;
  else if (v.phase === 'go') h += `<div class="huntbig">📺<b>${v.did === 'brace' ? 'Bracing!' : v.did === 'go' ? 'Charge!' : v.did === 'splash' ? 'Balloon away!' : v.out ? 'You\'re in the pool' : 'Hold tight!'}</b></div><p class="say center">${v.did || v.out ? 'Watch the TV.' : 'You didn\'t pick a move, so you\'re standing still.'}</p>`;
  else if (v.phase === 'result') h += resultCard(v);
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Good bumping!'}</h2>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">You knocked in ${v.stat?.in || 0} and won ${v.stat?.last || 0} float${v.stat?.last === 1 ? '' : 's'}.</p>`;
  el.innerHTML = h;
  if (v.phase !== 'aim') return;
  if (PH.key !== v.key) { PH.key = v.key; PH.aim = null; PH.down = null; }
  if (Array.isArray(v.mv)) PH.aim = v.mv;
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'bophcanvas'; bind(PH.cv); }
  el.querySelector('#bopad').append(PH.cv); controls(el); requestAnimationFrame(drawPad);
}
// During one turn the pad stays put, so a thumb on it is never cut off by a redraw.
export function patchPhone(v, panel, send) {
  if (v.phase !== 'aim' || panel.querySelector('#bopad')?.dataset.key !== v.key || !!v.lock !== !!PH.v?.lock || !PH.cv?.isConnected) return false;
  PH.send = send; PH.v = v; if (Array.isArray(v.mv)) PH.aim = v.mv; controls(panel); drawPad(); return true;
}
function resultCard(v) {
  const n = v.in?.length || 0, key = v.key, off = v.over ? 'Everyone is back on for the next float.' : 'You\'re off this float, but you can throw water balloons at the others.';
  const put = n ? (v.braced ? `${nameList(v.in)} bounced off you!` : `You knocked in ${nameList(v.in)}!`) : '';
  if (v.last) return payCard(key, v.wet ? 'Last one in wins the float!' : 'Last one standing!', v.got, true, put);
  if (v.wet && !n) return payCard(key, v.by ? (v.splashed ? `${v.by} got you with a water balloon!` : `${v.by} knocked you in!`) : v.hole ? 'You went down the hole!' : 'You ran off the edge!', 0, false, off);
  if (n) return payCard(key, put, v.got, true, v.wet ? `You went in too. ${off}` : v.over ? '' : 'And you\'re still standing.');
  if (v.spl?.length) return payCard(key, `Your balloon put ${nameList(v.spl)} in!`, v.got, true);
  if (v.out) return `<div class="huntbig">💦<b>${v.threw ? 'Nobody went in from your balloon' : 'You didn\'t throw'}</b></div>${v.over ? '<p class="say center">Everyone is back on for the next float.</p>' : ''}`;
  return '<div class="huntbig">🏝️<b>Still standing!</b></div>';
}
const wetAim = v => { if (v.out) return false; const me = v.floor.find(f => f.pid === v.me); if (!PH.aim || !me) return false; const r = Math.hypot(me.x + PH.aim[0], me.y + PH.aim[1]); return r > v.R || r < v.hole; };
function controls(el) {
  const v = PH.v, row = el.querySelector('#borow'), say = el.querySelector('#bosay'); if (!row) return;
  const html = v.lock ? '<button class="btn ghost" data-bo="undo">Change it</button>'
    : v.out ? `<button class="btn" data-bo="lock" ${PH.aim ? '' : 'disabled'}>Throw here</button>` : `<button class="btn ghost" data-bo="brace" ${v.tired ? 'disabled' : ''}>🛡️ ${v.tired ? 'Braced last turn' : 'Brace'}</button><button class="btn" data-bo="lock" ${PH.aim ? '' : 'disabled'}>Lock in</button>`;
  if (row.dataset.h !== html) {
    row.dataset.h = html; row.innerHTML = html;
    row.querySelectorAll('[data-bo]').forEach(b => (b.onclick = () => {
      const k = b.dataset.bo, n = PH.v.n;
      if (k === 'undo') PH.send({ type: 'undo', n });
      else if (k === 'brace') { PH.aim = null; PH.send({ type: 'move', n, k: 'brace', lock: 1 }); }
      else if (PH.aim) PH.send({ type: 'move', n, k: PH.v.out ? 'splash' : 'go', x: PH.aim[0] / PH.v.reach, y: PH.aim[1] / PH.v.reach, lock: 1 });
    }));
  }
  const t = v.out ? (v.lock ? 'Locked in!' : PH.aim ? 'It bursts there and shoves people away.' : 'No throw yet. Tap next to somebody.') : v.lock ? (v.mv === 'brace' ? 'Bracing. Whoever hits you bounces off.' : 'Locked in!') : !PH.aim ? 'No move yet. Tap where to charge, or drag to aim.' : wetAim(v) ? 'Miss everyone and you\'ll be in the pool!' : 'You\'ll stop there if you hit nobody.';
  if (say.textContent !== t) say.textContent = t; say.classList.toggle('risk', !v.lock && wetAim(v));
}
// From the water: the balloon goes under your finger, kept on the float.
function pointAt(cv, e) {
  const v = PH.v, b = cv.getBoundingClientRect(), k = padScale(v, b.width, b.height); let x = (e.clientX - b.left - b.width / 2) / k, y = (e.clientY - b.top - b.height / 2) / k; const m = Math.hypot(x, y);
  if (m > v.R) { x *= v.R / m; y *= v.R / m; } PH.aim = [x, y]; if (PH.down) PH.down.moved = 1; drawPad(); controls(cv.closest('#bopad').parentElement);
}
const padScale = (v, W, H) => Math.min(W, H) / 2 / (v.R + 1.3);
function bind(cv) {
  cv.addEventListener('pointerdown', e => { if (!PH.v || PH.v.lock || PH.v.phase !== 'aim') return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} PH.down = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', e => {
    const d = PH.down, v = PH.v; if (!d || d.id !== e.pointerId || v.lock || v.phase !== 'aim') return; if (v.out) return void pointAt(cv, e);
    const k = padScale(v, cv.clientWidth, cv.clientHeight); let x = (e.clientX - d.x) / k, y = (e.clientY - d.y) / k; const m = Math.hypot(x, y); if (m < 0.5) return;
    if (m > v.reach) { x *= v.reach / m; y *= v.reach / m; } PH.aim = [x, y]; d.moved = 1; drawPad(); controls(cv.closest('#bopad').parentElement);
  });
  const up = e => { const d = PH.down; if (!d || d.id !== e.pointerId) return; PH.down = null;
    if (!d.moved && e.type === 'pointerup') {   // a tap: charge to that spot
      if (PH.v?.out) { if (PH.v.lock || PH.v.phase !== 'aim') return; pointAt(cv, e); PH.send({ type: 'move', n: PH.v.n, k: 'splash', x: PH.aim[0] / PH.v.reach, y: PH.aim[1] / PH.v.reach }); return; }
      const v = PH.v, me = v?.floor?.find(f => f.pid === v.me); if (!me || v.lock || v.phase !== 'aim') return;
      const b = cv.getBoundingClientRect(), k = padScale(v, b.width, b.height); let x = (e.clientX - b.left - b.width / 2) / k - me.x, y = (e.clientY - b.top - b.height / 2) / k - me.y; const m = Math.hypot(x, y); if (m < 1) return;
      if (m > v.reach) { x *= v.reach / m; y *= v.reach / m; } PH.aim = [x, y]; d.moved = 1; drawPad(); controls(cv.closest('#bopad').parentElement);
    }
    if (d.moved && PH.aim && PH.v.phase === 'aim' && !PH.v.lock) PH.send({ type: 'move', n: PH.v.n, k: PH.v.out ? 'splash' : 'go', x: PH.aim[0] / PH.v.reach, y: PH.aim[1] / PH.v.reach }); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
}
function phFace(f) {
  if (!f) return null; if (PH.faces[f] !== undefined) return PH.faces[f]; PH.faces[f] = null;
  if (f[0] === '~') { const im = new Image(); im.onload = () => { PH.faces[f] = im; drawPad(); }; im.src = avatarUrl(+f.slice(1)); }
  return null;
}
// Until you've aimed, a finger slides from you toward the nearest player, leaving dots. Never an arrow: Tom took a
// waiting example arrow in Lob Squad for his own move (21 Dec) and lost the turn.
let howRaf = 0;
function showHow(x, v, me, u, cx, cy) {
  const o = v.floor.filter(f => f !== me).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))[0]; if (!o) return;
  const q = (performance.now() % 1900) / 1900, k = ease(clamp(q / 0.6)), X = cx + me.x * u, Y = cy + me.y * u, dx = (o.x - me.x) * u * k, dy = (o.y - me.y) * u * k;
  x.globalAlpha = q > 0.85 ? (1 - q) / 0.15 * 0.75 : 0.75; x.fillStyle = '#fff'; for (let i = 1; i < 6; i++) { x.beginPath(); x.arc(X + (dx * i) / 6, Y + (dy * i) / 6, u * 0.12, 0, 7); x.fill(); } x.globalAlpha = Math.min(1, x.globalAlpha * 1.3);
  x.font = `${Math.round(Math.max(30, u * 1.3))}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'top'; x.fillText('👆', X + dx, Y + dy - u * 0.1); x.globalAlpha = 1;
  if (!howRaf) howRaf = requestAnimationFrame(() => { howRaf = 0; if (!document.hidden) drawPad(); });
}
function drawPad() {
  const v = PH.v, cv = PH.cv; if (!v || v.phase !== 'aim' || !cv?.isConnected) return;
  const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2); if (!W || !H) return;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const x = cv.getContext('2d'), u = padScale(v, W, H), cx = W / 2, cy = H / 2, R = v.R * u, C = FLOATC[v.kind];
  x.setTransform(dpr, 0, 0, dpr, 0, 0); const g = x.createRadialGradient(cx, cy, R * 0.3, cx, cy, W * 0.72); g.addColorStop(0, '#22c3d8'); g.addColorStop(0.7, '#0b7599'); g.addColorStop(1, '#063a5c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const im = topOf(v.kind), S = (R * 12) / 5; x.fillStyle = '#02122a66'; x.beginPath(); x.arc(cx, cy + u * 0.35, R * 1.07, 0, 7); if (v.hole) x.arc(cx, cy, v.hole * u, 0, 7, true); x.fill('evenodd');
  if (im) x.drawImage(im, cx - S / 2, cy - S / 2, S, S);
  else { x.beginPath(); x.arc(cx, cy, R, 0, 7); if (v.hole) x.arc(cx, cy, v.hole * u, 0, 7, true); x.fillStyle = C[0]; x.fill('evenodd'); x.lineWidth = Math.max(5, u * 0.35); x.strokeStyle = C[1]; x.stroke(); }
  const me = v.floor.find(f => f.pid === v.me), cast = v._cast || {};
  const disc = (f, mine) => {
    const X = cx + f.x * u, Y = cy + f.y * u, c = cast[f.pid] || [], im = phFace(c[0]);
    if (mine) { x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, u * 1.12, 0, 7); x.fill(); }
    x.fillStyle = '#171a38'; x.beginPath(); x.arc(X, Y, u, 0, 7); x.fill(); x.lineWidth = u * 0.3; x.strokeStyle = c[1] || '#ff8a2b'; x.beginPath(); x.arc(X, Y, u * 0.85, 0, 7); x.stroke();
    x.lineWidth = u * 0.08; x.strokeStyle = '#ffffffaa'; x.beginPath(); x.arc(X, Y, u * 0.88, 3.6, 4.9); x.stroke();
    if (im) x.drawImage(im, X - u * 0.72, Y - u * 0.72, u * 1.44, u * 1.44);
    else { x.fillStyle = '#fff'; x.font = `900 ${Math.round(u * 0.85)}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText([...f.name][0].toUpperCase(), X, Y + 1); }
    x.font = `800 ${Math.max(12, Math.round(u * 0.5))}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = '#0b1030'; x.fillStyle = mine ? '#ffc46b' : '#fff';
    const nm = mine ? 'YOU' : short(f.name); x.strokeText(nm, X, Y + u * 1.12); x.fillText(nm, X, Y + u * 1.12);
  };
  v.floor.filter(f => f !== me).forEach(f => disc(f));
  if (v.out && PH.aim) {
    const X = cx + PH.aim[0] * u, Y = cy + PH.aim[1] * u; x.fillStyle = '#d6faff55'; x.strokeStyle = '#0b1030'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, SPLASH_R * u, 0, 7); x.fill(); x.setLineDash([6, 5]); x.stroke(); x.setLineDash([]);
    for (const f of v.floor) { const dx = f.x - PH.aim[0], dy = f.y - PH.aim[1], d = Math.hypot(dx, dy); if (d < SPLASH_R && d > 0.05) arrow(x, cx + f.x * u, cy + f.y * u, (dx / d) * u * 2, (dy / d) * u * 2, u * 0.5, '#fff', 1); }
    const z = u * 1.7; x.drawImage(balloon((cast[v.me] || [])[1] || '#ff8a2b'), X - z / 2, Y - z / 2, z, z);
  }
  if (me && PH.aim && v.mv !== 'brace') {
    const X = cx + me.x * u, Y = cy + me.y * u, tx = X + PH.aim[0] * u, ty = Y + PH.aim[1] * u, col = wetAim(v) ? '#ff4d3d' : '#2fbf4f';
    arrow(x, X, Y, PH.aim[0] * u, PH.aim[1] * u, u * 0.62, col, 1); x.setLineDash([6, 5]); x.lineWidth = 3; x.strokeStyle = '#0b1030'; x.beginPath(); x.arc(tx, ty, u, 0, 7); x.stroke(); x.setLineDash([]);
  }
  if (me && !PH.aim && !v.lock) showHow(x, v, me, u, cx, cy);
  if (me) { disc(me, true); if (v.mv === 'brace') { x.font = `${Math.round(u * 1.1)}px system-ui`; x.fillText('🛡️', cx + me.x * u, cy + me.y * u - u * 0.2); } }
}

// A latecomer joins from the next turn's spare spot; mid-crash they just stand and wait.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.stat[p.pid] = { in: 0, wet: 0, own: 0, wall: 0, last: 0, spl: 0 };
  // Before the first charge there is room on the float; after that they start in the water, throwing balloons, until the next one.
  if (s.phase === 'site' || (s.phase === 'aim' && !s.turn)) { s.pos[p.pid] = freeSpot(s.pos, radius(s), holeOf(s)); s.pos = settle(s.pos, radius(s), holeOf(s)); }
  else { s.out[p.pid] = 1; s.pos[p.pid] = [0, radius(s) + 2.3]; }
  if (s.end) s.end[p.pid] = s.pos[p.pid];
  if (s.go) { const q = s.pos[p.pid].map(z => Math.round(z * 100)); s.go.pts[p.pid] = q; s.go.mv[p.pid] = null; }
  if (s.res) s.res.push({ pid: p.pid, in: [], spl: [], wet: false, out: true, by: null, brace: false, moved: false, threw: false, last: false, got: 0 });
}

// The highlight reel (js/reel.js): somebody who needed no help going in, the best wall, and the most players sent swimming at once.
export function reelPicks(s) {
  const all = s.reel || [], top = k => all.filter(x => x.kind === k).sort((a, b) => (b.who || []).length - (a.who || []).length)[0];
  return [top('own'), top('wall'), top('sweep')].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'own' ? quote({ kick: 'Nobody touched them', text: x.hole ? 'Straight down the hole' : 'Straight over the edge', by: [N(x.pid)], byLine: 'All by themselves:', foot: 'Splash!' })
    : x.kind === 'wall' ? quote({ kick: 'Like hitting a wall', text: 'Held their ground', by: [N(x.pid)], byLine: 'The wall was', crowd: x.who.map(N), mood: 'sad', foot: x.who.length === 1 ? 'One player bounced right off' : `${x.who.length} players bounced right off`, end: 'cheer' })
    : quote({ kick: 'The biggest bump of the game', text: `${x.who.length} in the water at once`, by: [N(x.pid)], byLine: 'Sent swimming by', crowd: x.who.map(N), mood: 'sad', foot: 'Splash!', end: 'cheer' }));
}
