// Lob Squad (21 Dec; admin-linked TVs only; third version, 2 Jan): one against one. Everybody has a snow fort with a weapon
// in each of its four rooms, and a rival across the snow. Set your fort up on your phone, then everyone throws at once,
// turn after turn. The TV shows every battle side by side, then plays the best throw again full screen.
//   (Tom, 2 Jan: "more like ... 1v1. Can have each 1v1 battle show on tv. But could have better boards, weapons, etc. ...
//   Have to deal with odd players somehow." It was two big team forts before that, with a hidden crown; both are gone.)
//   Three battles against three rivals, each on another battlefield (BOARDS in lob-sim.js); four throws in each.
//   The last battle pairs people by points: first against second, and so on.
//   Weapons: four are dealt for each battle, the same four to both sides. You pick which room each one goes in. A weapon
//   rests for a turn after you fire it, and it is gone when its room is hit or loses its floor. Big Splat is thrown by
//   hand from the roof, so you can always throw something.
//   Rings: one hangs over the snow each turn. A snowball through it comes out as three, or much bigger.
//   Points: 10 a block, 50 for hitting your rival or burying a weapon, 200 for bringing the fort down (a new one goes up for the
//   next throw, so nobody is ever out), 300 for winning the battle.
//   Odd number: two share a fort against one, who throws two each turn. Both sides' throwing points are halved, so nobody
//   gains or loses by it, and it is somebody else's turn in the next battle.
//   The very last throw of the game is a giant snowball each.
// The TV works a whole turn out in one go (lob-sim.js) and then plays it, so phone delay never matters.
// Art: Blender stills (tools/clips/snow.py, snowfort.py, snowarms.py), drawn on one <canvas> that is kept across redraws.
import { esc, payCard, nameList } from '../ui.js';
import { quote } from '../reel.js';
import { nth } from './say.js';
import { avatarUrl } from '../avatars.js';
import { W, GROUND, CH, ROOM, RH, ROOF, P, WEAPONS, KINDS, BOARDS, PTS, groundAt, build, has, slots, add, remove, pickSlot, go as send, hit, handAt, armAt, ruined, worldX, worldY, preview, volley, copy, enc, dec, rng } from './lob-sim.js';
export const REV = '2027-01-02-duels';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=lob]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/lob.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'lob'; document.head.append(l); }

export const meta = {
  id: 'lob',
  name: 'Lob Squad',
  min: 2,
  max: 12,
  kids: true,
  blurb: 'One against one. Arm your snow fort, then knock theirs down.',
};
export const CAST = true;   // phones get everyone's character and colour

export const TURNS = 4, EXTRA = 4;     // throws in each battle; blocks each side adds
export const TIMES = { firstIntro: 7000, intro: 5500, firstBuild: 40000, build: 25000, built: 4000, firstAim: 30000, aim: 20000, allIn: 600, lead: 2000, after: 1500, best: 3600, result: 4800, last: 6500 };
export const MIN_POWER = 0.12;
export const COLORS = ['#ff8a3d', '#7d6bf2'];
export const TIMESUP_CLIP = [];       // no Time's up clip: the throws start right then

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const kindOf = s => s.plan[Math.min(s.rd, s.rounds - 1)];
const turnNo = s => s.rd * TURNS + s.turn;
const isFinal = s => s.rd === s.rounds - 1 && s.turn >= TURNS - 1;
const lastTurn = s => s.turn >= TURNS - 1;
const at = (s, pid) => { for (const b of s.bt || []) { const t = b.on.findIndex(l => l.includes(pid)); if (t >= 0) return { b, t, i: s.bt.indexOf(b) }; } return null; };
const trio = b => b.on[0].length !== b.on[1].length;
export const left = f => (f.full ? Math.round((100 * f.cells.size) / f.full) : 100);
const bot = pid => String(pid).startsWith('bot-');

// This turn's battlefield, with its ring: the same in every battle, somewhere new each turn.
export function boardOf(s) {
  const k = kindOf(s), B = BOARDS[k], r = rng(s.seed * 5 + turnNo(s) * 13 + 1), low = (B.ridge || 0) + GROUND + (B.ridge ? 7 : 10), top = B.roof ? B.roof - 7 : 38;
  return { kind: k, g: B.g, ridge: B.ridge || 0, roof: B.roof || 0, ring: isFinal(s) ? null : { x: Math.round(44 + r() * 12), y: Math.round(low + r() * (top - low)), r: 5, kind: (turnNo(s) + s.seed) % 2 ? 'big' : 'x3' } };
}
// Where the aim starts until a player has aimed in this battle: up and over, down in the middle. It throws a real
// snowball, so nobody is left out, but it pays nothing to somebody who isn't aiming.
export function startAim(s, pid) {
  const q = at(s, pid); if (!q) return { k: 'splat', from: ROOF, dx: 0.3, dy: 0.4 };
  const [hx, hy] = handAt(dec(q.b.f[q.t]), ROOF), dir = q.t ? -1 : 1, a = 0.9, g = 30 * BOARDS[kindOf(s)].g, to = BOARDS[kindOf(s)].ridge ? 46 : 50, X = q.t ? 100 - to : to; let best = null, low = Infinity;
  for (let p = 0.1; p < 0.8; p += 0.01) { const vy = Math.sin(a) * p * 56, d = (vy + Math.sqrt(vy * vy + 2 * g * (hy - groundAt(BOARDS[kindOf(s)], X)))) / g, off = Math.abs(hx + dir * Math.cos(a) * p * 56 * d - X); if (off < low) { low = off; best = { k: isFinal(s) ? 'giant' : 'splat', from: ROOF, dx: +(Math.cos(a) * p * dir).toFixed(3), dy: +(Math.sin(a) * p).toFixed(3) }; } }
  return best;
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'lob', players: players.map(p => ({ pid: p.pid, name: p.name })), rd: 0, turn: 0, round: 0, scores: {}, stat: {}, seed: Math.floor(rnd() * 100000), met: {}, three: {}, solo: {} };
  const k = Object.keys(BOARDS); for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; }
  // The flat one comes first: it teaches the game. Then two of the others, or one in a short game.
  s.plan = ['day', ...k.filter(q => q !== 'day')].slice(0, opts.short ? 2 : 3); s.rounds = s.plan.length;
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); });
  s.mv = {}; s.own = {}; s.lock = {}; s.cold = {}; s.rest = {}; s.last = {}; s.bt = []; s.res = null;
  intro(s, Date.now());
  return s;
}
const stat0 = () => ({ blocks: 0, people: 0, arms: 0, downs: 0, wins: 0, got: 0, best: 0 });

// Who meets whom. Somebody new each time where it can be done; the last battle goes by points. With an odd number the last
// three are one battle: the first two share a fort against the third.
export function pair(s, r) {
  const ids = s.players.map(p => p.pid), n = ids.length, odd = n % 2, k2 = (a, b) => [a, b].sort().join('|'), last = s.rounds > 1 && s.rd === s.rounds - 1;
  const cost = l => { let c = 0; for (let i = 0; i + 1 < n - (odd ? 3 : 0); i += 2) c += (s.met[k2(l[i], l[i + 1])] || 0) * 20; if (odd) { const [a, b, z] = l.slice(-3); c += (s.solo[z] || 0) * 60 + ((s.met[k2(a, z)] || 0) + (s.met[k2(b, z)] || 0)) * 20; if (n > 3) c += [a, b, z].reduce((m, p) => m + (s.three[p] || 0), 0) * 5; } return c; };
  let best = null, low = Infinity; const rank = [...ids].map(p => [s.scores[p], r(), p]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(q => q[2]);
  for (let i = 0; i < 200 && low > 0; i++) {
    let l; if (last) { if (i && !odd) break; if (i > 2 && odd) break; l = [...rank]; if (odd) { const t = l.splice(-3); l.push(t[(i + 1) % 3], t[(i + 2) % 3], t[i % 3]); } }   // by points; the one alone is whoever has been alone least
    else l = ids.map(p => [r(), p]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const c = cost(l); if (c < low) { low = c; best = l; }
  }
  const out = []; let i = 0; for (; i + 1 < n - (odd ? 3 : 0); i += 2) out.push([[best[i]], [best[i + 1]]]);
  if (odd && n > 2) out.push([[best[n - 3], best[n - 2]], [best[n - 1]]]);
  for (const [a, b] of out) { for (const p of a) for (const q of b) s.met[k2(p, q)] = (s.met[k2(p, q)] || 0) + 1; if (a.length > 1) { [...a, ...b].forEach(p => { s.three[p] = (s.three[p] || 0) + 1; }); s.solo[b[0]] = (s.solo[b[0]] || 0) + 1; } }
  return out;
}
function intro(s, now) {
  s.phase = 'site'; s.round++;   // never 'intro': the shell's Ready screen has that name, and phones would show Start again
  s.turn = 0; s.deadline = now + (s.rd ? TIMES.intro : TIMES.firstIntro); s.last = {}; s.mv = {}; s.own = {}; s.lock = {}; s.cold = {}; s.rest = {}; s.res = null; s.best = null; s.blk = {}; s.mine = {}; s.ok = {};
  const r = rng(s.seed + s.rd * 7), deal = [...KINDS].map(k => [r(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]).slice(0, 4);
  s.deal = deal;
  s.bt = pair(s, r).map(on => ({ on, arms: [[...deal], [...deal]], ko: [0, 0], pts: [0, 0], f: [0, 1].map(t => { const f = build(t); on[t].forEach(p => send(f, p, ROOF)); return enc(f); }), was: null, go: null, down: [0, 0] }));
  for (const b of s.bt) b.on.forEach(l => l.forEach((p, i) => { s.blk[p] = Math.floor(EXTRA / l.length) + (i < EXTRA % l.length ? 1 : 0); s.mine[p] = []; }));
}
function building(s, now) { s.phase = 'build'; s.round++; s.deadline = now + (s.rd ? TIMES.build : TIMES.firstBuild); }
// What a player can throw now: the weapons still in their rooms that aren't resting, and always the one from the roof.
const armed = (s, pid) => { const q = at(s, pid); if (!q) return []; const f = dec(q.b.f[q.t]); return [0, 1, 2, 3].map(i => (!f.box.includes(i) ? 'gone' : s.rest[pid] === i ? 'rest' : 'ok')); };
function aim(s, now) {
  const r = rng(s.seed + s.rd * 11 + 3);
  for (const b of s.bt) b.f = b.f.map((q, t) => {
    let f = dec(q);
    if (s.phase === 'build') { for (const p of b.on[t]) while (s.blk[p] > 0) { const z = pickSlot(f, r); if (z) add(f, z[0], z[1]); s.blk[p]--; } f.full = f.cells.size; }   // blocks nobody placed go up by themselves
    else if (b.down[t]) { f = build(t); b.on[t].forEach(p => { delete s.rest[p]; }); }   // the fort went down: a new one, with its weapons
    f.crew = []; b.on[t].forEach(p => send(f, p, ROOF)); b.down[t] = 0; return enc(f);
  });
  s.phase = 'aim'; s.round++; s.lock = {}; s.best = null; for (const b of s.bt) { b.go = null; b.was = null; }
  if (isFinal(s)) s.own = {};
  s.mv = Object.fromEntries(s.players.map(p => { const m = s.mv[p.pid]; return [p.pid, s.own[p.pid] && m && (m.from === ROOF || armed(s, p.pid)[m.from] === 'ok') ? m : s.own[p.pid] && m ? { ...m, k: 'splat', from: ROOF } : startAim(s, p.pid)]; }));
  s.start = { ...s.mv };   // last throw's aim, ready to go again
  s.deadline = now + (turnNo(s) === 0 ? TIMES.firstAim : TIMES.aim);
}
// Every throw at once, worked out whole; the TV then plays them (lead: 3, 2, 1).
function go(s, now) {
  const B = boardOf(s);
  for (const b of s.bt) {
    const F = b.f.map(dec), list = [];
    b.on.forEach((l, t) => l.forEach(p => { const m = s.mv[p]; if (!m) return; send(F[t], p, m.from); for (let i = 0; i < (trio(b) && l.length < 2 ? 2 : 1); i++) list.push({ pid: p, side: t, k: m.k, from: m.from, dx: m.dx * (1 - i * 0.06), dy: m.dy * (1 - i * 0.06), at: i * 0.45 }); }));
    b.was = F.map(enc); b.go = volley(F, list, B); b.f = F.map(enc);
  }
  s.rest = Object.fromEntries(s.players.filter(p => s.mv[p.pid] && s.mv[p.pid].from !== ROOF).map(p => [p.pid, s.mv[p.pid].from]));
  s.phase = 'go'; s.round++; s.deadline = now + TIMES.lead + Math.max(400, ...s.bt.map(b => b.go.ms)) + TIMES.after;
}
function score(s, now) {
  const rows = {}; s.cold = {}; let best = null;
  s.bt.forEach((b, bi) => {
    const half = trio(b) ? 2 : 1, side = [0, 1].map(() => ({ n: 0, hit: 0, arms: 0, pts: 0 })), by = {};
    for (const q of b.go.bangs) {
      const z = b.go.shots[q.i], me = side[z.side], who = new Set([...q.bonk, ...q.fell]), got = q.n * PTS.block + who.size * PTS.person + (q.open?.length || 0) * PTS.weapon;
      me.n += q.n; me.hit += who.size; me.arms += q.open?.length || 0; me.pts += got; const m = by[z.pid] ||= { got: 0, n: 0, who: 0, arms: 0, t: 0, top: 0, k: z.k }; m.got += got; m.n += q.n; m.who += who.size; m.arms += q.open?.length || 0; if (got > m.top) { m.top = got; m.t = q.t; }
      if (z.k === 'ice' && q.side !== undefined && (q.n || who.size)) b.on[q.side].forEach(p => { s.cold[p] = 1; });
    }
    b.down = [0, 1].map(t => (ruined(dec(b.f[t])) ? 1 : 0)); [0, 1].forEach(t => { if (b.down[t]) { b.ko[1 - t]++; side[1 - t].pts += PTS.down; } });
    [0, 1].forEach(t => { b.pts[t] += side[t].pts; });
    let won = null; if (lastTurn(s)) { const L = b.f.map(q => left(dec(q))), v = [0, 1].map(t => b.ko[t] * 1000 - L[1 - t]); won = v[0] === v[1] ? 2 : v[0] > v[1] ? 0 : 1; b.won = won; }
    b.on.forEach((l, t) => l.forEach(p => {
      const me = side[t], m = by[p] || { got: 0, n: 0, who: 0, arms: 0, k: s.mv[p]?.k || '' }, win = won === null ? 0 : won === 2 ? PTS.win / 2 : won === t ? PTS.win : 0, pts = Math.round(me.pts / half);
      rows[p] = { pid: p, k: m.k, n: me.n, hit: me.hit, arms: me.arms, down: b.down[1 - t], mine: b.down[t], near: b.go.bangs.some(q => q.side === 1 - t && b.go.shots[q.i].pid === p), got: pts, win, won: won === null ? null : won === 2 ? 'tie' : won === t, hurt: side[1 - t].n, ring: b.go.rings.some(q => b.go.shots[q.i].pid === p) ? 1 : 0 };
      s.scores[p] += pts + win; const c = s.stat[p]; c.blocks += m.n; c.people += m.who; c.arms += m.arms; c.downs += b.down[1 - t]; if (won === t) c.wins++; c.best = Math.max(c.best, m.got); c.got += side[1 - t].hit ? 1 : 0;
      const zone = b.go.shots.findLast(q => q.pid === p && !q.kid); if (zone) s.last[p] = zone.pts.slice(-2);
      const v = m.got + (b.down[1 - t] ? 150 : 0); if (m.got && (!best || v > best.v)) best = { v, b: bi, pid: p, t: m.t, k: m.k, n: m.n, arms: m.arms, who: m.who, down: b.down[1 - t] };
      if (m.n > 5) (s.reel ||= []).push({ kind: 'blocks', pid: p, n: m.n, got: m.got }); if (b.down[1 - t] && m.n) (s.reel ||= []).push({ kind: 'down', pid: p, k: m.k, who: [...b.on[1 - t]], got: m.got });
    }));
  });
  if (s.reel) { const top = (k, by) => s.reel.filter(q => q.kind === k).sort(by)[0]; s.reel = [top('blocks', (a, b) => b.n - a.n), top('down', (a, b) => b.got - a.got)].filter(Boolean); }   // only the best of each is kept
  s.res = Object.values(rows); s.best = best;
  // With two battles or more, the best throw once more, as big as the TV.
  if (best && s.bt.length > 1) { s.phase = 'best'; s.round++; s.deadline = now + TIMES.best; } else result(s, now);
}
function result(s, now) { s.phase = 'result'; s.round++; s.deadline = now + (lastTurn(s) ? TIMES.last : TIMES.result); }
function nextTurn(s, now) {
  s.turn++;
  if (s.turn < TURNS) return aim(s, now);
  s.rd++; if (s.rd >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  intro(s, now);
}

export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'site') building(s, now);
  else if (s.phase === 'build') aim(s, now);
  else if (s.phase === 'aim') go(s, now);
  else if (s.phase === 'go') score(s, now);
  else if (s.phase === 'best') result(s, now);
  else if (s.phase === 'result') nextTurn(s, now);
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

// Setting up: { type: 'block', n: the battle, c, r } adds a block there, or takes back your own; 'back' takes back your last
// one; 'fill' puts the rest up for you; 'swap' with i and j changes the weapons in two rooms round; 'done' says you're ready.
function lay(s, pid, a, now) {
  const q = at(s, pid); if (s.phase !== 'build' || a.n !== s.rd || !q) return;
  const { b, t } = q, f = dec(b.f[t]), mine = s.mine[pid], find = (c, r) => mine.findIndex(z => z[0] === c && z[1] === r);
  if (a.type === 'done') { while (s.blk[pid] > 0) { const z = pickSlot(f, Math.random); s.blk[pid]--; if (z) { add(f, ...z); mine.push(z); } } s.ok[pid] = 1; }
  else if (a.type === 'swap') { const A = b.arms[t]; if (![a.i, a.j].every(i => Number.isInteger(i) && i >= 0 && i < 4)) return; [A[a.i], A[a.j]] = [A[a.j], A[a.i]]; }
  else {
    const back = i => { if (i >= 0 && remove(f, ...mine[i])) { mine.splice(i, 1); s.blk[pid]++; return true; } return false; };
    if (a.type === 'back') { for (let i = mine.length - 1; i >= 0 && !back(i); i--); }
    else if (a.type === 'fill') while (s.blk[pid] > 0) { const z = pickSlot(f, Math.random); s.blk[pid]--; if (z) { add(f, ...z); mine.push(z); } }
    else if (Number.isInteger(a.c) && Number.isInteger(a.r) && !back(find(a.c, a.r)) && s.blk[pid] > 0 && add(f, a.c, a.r)) { mine.push([a.c, a.r]); s.blk[pid]--; }
    if (s.blk[pid]) delete s.ok[pid];
  }
  b.f[t] = enc(f); if (s.players.every(p => s.ok[p.pid] || !at(s, p.pid))) s.deadline = Math.min(s.deadline, now + TIMES.allIn);
}
// A phone's throw: { type: 'move', n: the turn it is for, from: which room's weapon (ROOF: by hand), x, y (y up; length 1 is full power), lock }.
// Whatever a player's aim is when the time runs out gets thrown, locked in or not.
function setMove(s, pid, a) {
  const q = at(s, pid); if (s.phase !== 'aim' || !q || s.lock[pid] || a.n !== turnNo(s)) return false;
  const from = isFinal(s) ? ROOF : a.from; if (from !== ROOF && armed(s, pid)[from] !== 'ok') return false;
  let x = Number(a.x), y = Number(a.y); if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const m = Math.hypot(x, y); if (m < MIN_POWER) return false; if (m > 1) { x /= m; y /= m; }
  s.mv[pid] = { k: isFinal(s) ? 'giant' : from === ROOF ? 'splat' : q.b.arms[q.t][from], from, dx: x, dy: y }; s.own[pid] = 1; return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (['block', 'back', 'fill', 'swap', 'done'].includes(a?.type)) { lay(s, pid, a, now); return s; }
  if (a?.type === 'undo' && s.phase === 'aim' && a.n === turnNo(s) && s.lock[pid]) { delete s.lock[pid]; return s; }
  if (a?.type !== 'move' || !setMove(s, pid, a)) return s;
  if (a.lock) { s.lock[pid] = 1; if (s.players.every(p => s.lock[p.pid] || !at(s, p.pid))) s.deadline = Math.min(s.deadline, now + TIMES.allIn); }
  return s;
}
// Aim that isn't locked in yet changes nothing anybody can see, so it skips the full update.
export function liveAct(s, pid, a) { if (a?.type !== 'move' || a.lock) return false; setMove(s, pid, a); return true; }

export function endAwards(s) {
  if (turnNo(s) < 2) return [];
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[r[0].pid][k]; return n >= min && (!r[1] || s.stat[r[1].pid][k] < n) ? [r[0].name, n] : null; };
  let t; if ((t = top('wins', 2))) out.push(['🏰 Hold the Fort', t[0], `won ${t[1]} battles`]);
  if ((t = top('downs', 1))) out.push(['💥 Fort Flattener', t[0], `brought down ${t[1] > 1 ? `${t[1]} forts` : 'a whole fort'}`]);
  if ((t = top('blocks', 12))) out.push(['🧱 Demolition Crew', t[0], `knocked out ${t[1]} blocks`]);
  if ((t = top('arms', 3))) out.push(['🔧 Disarming', t[0], `buried ${t[1]} weapons`]);
  if ((t = top('got', 3))) out.push(['⛄ Snow Magnet', t[0], `got hit in ${t[1]} turns and kept throwing`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  day: ['One fort each. One rival each. Make it personal.'],
  dusk: ['There is a hill in the way. You will have to go over it.'],
  cave: ['Mind the roof. High throws will not make it.'],
  moon: ['Everything floats up here. Easy on the power.'],
  top: ['Last battle. Best against best, and so on down.'],
  build: ['Put your best weapon where it will be hardest to hit.'],
  aim: ['Pick a weapon. Pick a spot.', 'Hit it low and the top comes down too.', 'Something new, or the same again?', 'Line it up.', 'Aim for a weapon. They will miss it.'],
  last: ['Last throw. Giant snowballs for everybody.'],
  go: ['Three, two, one, throw!', 'Snowballs away!', 'Heads down!', 'Incoming!'],
  down: ['And the whole fort comes down!', 'That fort is mostly a memory now.', 'Somebody is going to need a bigger shovel.'],
  one: ['There goes a wall.', 'That one was holding something up.', 'It was a nice fort while it lasted.'],
  none: ['Not one block. The forts are very relieved.', 'Lovely throws. Shame about the aim.', 'The snow in the middle took all of those.'],
};
const mood = s => ((s.res || []).some(r => r.down) ? 'down' : (s.res || []).some(r => r.n) ? 'one' : 'none');
const winners = s => { const m = Math.max(...s.players.map(p => s.scores[p.pid])); return s.players.filter(p => s.scores[p.pid] === m); };
const winText = s => { const w = winners(s); return w.length > 1 ? `${nameList(w.map(p => p.name))} tie!` : `${w[0].name} wins!`; };
export function narration(s) {
  if (s.phase === 'site') return s.rd && s.rd === s.rounds - 1 && s.players.length > 3 ? SAY.top[0] : SAY[kindOf(s)][0];
  if (s.phase === 'build') return s.rd ? '' : SAY.build[0];
  if (s.phase === 'aim') return isFinal(s) ? SAY.last[0] : nth(SAY.aim, turnNo(s));
  if (s.phase === 'go') return nth(SAY.go, turnNo(s));
  if (s.phase === 'result') return nth(SAY[mood(s)], turnNo(s));
  if (s.phase === 'over') return winners(s).length > 1 ? "It's a tie!" : 'We have a snowball champion!';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') { const f = BOARDS[kindOf(s)]; return { sound: 'join', wait: 300, title: f.name, sub: `${f.icon} Battle ${s.rd + 1} of ${s.rounds}` }; }
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'result') return { sound: 'points', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Everybody inside for cocoa!', sub: winText(s), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) {
  if (v.phase !== 'result') return [];
  return v.res.flatMap(r => (r.down || r.won === true ? [[r.name, 'wow', 1]] : r.mine || r.won === false ? [[r.name, 'sad', 0]] : r.got ? [[r.name, 'happy', 0]] : []));
}

// ---------- bots ----------
// Setting up: swap a couple of weapons, a block at a time, then ready. Throwing: try some throws in the head with each
// weapon they have, keep the best, then throw it with an unsteady hand (unsteadier when frozen).
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'build') { if (v.ok) return null; if (!v.blk) return rnd() < 0.5 ? { type: 'swap', n: v.n, i: Math.floor(rnd() * 4), j: Math.floor(rnd() * 4) } : { type: 'done', n: v.n }; const q = pickSlot(dec(v.f), rnd); return q ? { type: 'block', n: v.n, c: q[0], r: q[1] } : { type: 'done', n: v.n }; }
  if (v.phase !== 'aim' || v.lock || !v.f) return null;
  const F = v.f.map(dec), dir = v.side ? -1 : 1, can = v.giant ? [ROOF] : [ROOF, ...v.has.flatMap((q, i) => (q === 'ok' ? [i, i] : []))], froms = [0, 1].map(() => can[Math.floor(rnd() * can.length)]); let best = [0.9, 0.7, froms[0]], top = 0;
  for (let i = 0; i < 24; i++) {
    const from = froms[i % 2], k = v.giant ? 'giant' : from === ROOF ? 'splat' : v.arms[from], a = 0.05 + rnd() * 1.2, p = (0.35 + rnd() * 0.65) * (v.board.g < 1 ? 0.75 : 1), g = volley(F.map(copy), [{ pid: v.me, side: v.side, k, from, dx: Math.cos(a) * p * dir, dy: Math.sin(a) * p, at: 0 }], v.board);
    const pts = g.bangs.reduce((n, b) => n + b.n * PTS.block + new Set([...b.bonk, ...b.fell]).size * PTS.person + (b.open?.length || 0) * PTS.weapon, 0) + rnd() * 30; if (pts > top) { top = pts; best = [a, p, from]; }
  }
  const shake = v.cold ? 0.4 : 0.26, a = best[0] + (rnd() + rnd() - 1) * shake, p = Math.max(0.2, Math.min(1, best[1] + (rnd() + rnd() - 1) * shake * 0.7));
  return { type: 'move', n: v.n, from: best[2], x: Math.cos(a) * p * dir, y: Math.sin(a) * p, lock: 1 };
}

// ---------- views ----------
export function tvView(s) {
  const k = kindOf(s), f = BOARDS[k], nm = p => nameOf(s, p), shown = s.phase === 'go' || s.phase === 'best';
  const v = {
    phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: turnNo(s), kind: k, name: f.name, how: f.how, final: isFinal(s), seed: s.seed, last: lastTurn(s), top: s.rd === s.rounds - 1 && s.rd > 0 && s.players.length > 3,
    board: boardOf(s),
    bt: s.phase === 'over' ? [] : s.bt.map(b => ({ on: b.on.map(l => l.map(p => ({ pid: p, name: nm(p), ...(s.cold[p] && (s.phase === 'aim' || s.phase === 'result') ? { cold: 1 } : {}), ...((s.phase === 'aim' && s.lock[p]) || (s.phase === 'build' && s.ok[p]) ? { in: 1 } : {}) }))), f: shown && b.was ? b.was : b.f, arms: b.arms, ko: b.ko, pts: b.on.map((l, t) => s.scores[l[0]]), left: (s.phase === 'site' || s.phase === 'build' ? [100, 100] : (s.phase === 'go' ? b.was : b.f).map(q => left(dec(q)))), go: shown ? b.go : null, ...(s.phase === 'result' ? { down: b.down, ...(lastTurn(s) ? { won: b.won } : {}) } : {}) })),
    floor: s.players.map(p => ({ pid: p.pid, name: p.name })),
    best: (s.phase === 'best' || s.phase === 'result') && s.best ? { ...s.best, name: nm(s.best.pid), foes: (() => { const q = at(s, s.best.pid); return q ? q.b.on[1 - q.t].map(nm) : []; })() } : null,
    res: s.phase === 'result' ? s.res.map(r => ({ ...r, name: nm(r.pid) })) : null,
  };
  if (s.phase === 'over') Object.assign(v, { win: winText(s), rows: [...s.players].map(p => ({ name: p.name, n: s.scores[p.pid] })).sort((a, b) => b.n - a.n).slice(0, 3) });
  return v;
}
export function phoneView(s, pid) {
  const q = at(s, pid); if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const f = BOARDS[kindOf(s)], v = { phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: s.phase === 'build' ? s.rd : turnNo(s), kind: kindOf(s), final: isFinal(s), score: s.scores[pid], me: pid, key: s.seed + '.' + turnNo(s) };
  if (s.phase === 'over') { const r = [...s.players].sort((a, b) => s.scores[b.pid] - s.scores[a.pid]); v.place = 1 + r.filter(p => s.scores[p.pid] > s.scores[pid]).length; v.won = v.place === 1; v.tied = winners(s).length > 1; v.winLine = winText(s); v.stat = s.stat[pid]; return v; }
  if (!q) return { ...v, phase: 'wait' };   // joined in the middle of a battle: in from the next one
  const { b, t } = q, nm = l => l.map(p => nameOf(s, p)); Object.assign(v, { side: t, foes: nm(b.on[1 - t]), mates: nm(b.on[t].filter(p => p !== pid)), two: trio(b) && b.on[t].length < 2 ? 1 : 0 });
  if (s.phase === 'site') Object.assign(v, { name: f.name, icon: f.icon, how: f.how, arms: b.arms[t] });
  if (s.phase === 'build') Object.assign(v, { f: b.f[t], arms: b.arms[t], blk: s.blk[pid], mine: s.mine[pid], ...(s.ok[pid] ? { ok: 1 } : {}) });
  if (s.phase === 'aim') { const m = s.mv[pid], z = m => [m.from, +m.dx.toFixed(3), +m.dy.toFixed(3)]; Object.assign(v, { f: b.f, arms: b.arms[t], foe: b.arms[1 - t], has: armed(s, pid), board: boardOf(s), cold: !!s.cold[pid], lock: !!s.lock[pid], ...(isFinal(s) ? { giant: 1 } : {}), ...(s.lock[pid] ? { mv: z(m) } : {}), ...(s.last[pid] && s.turn && !s.cold[pid] ? { last: s.last[pid] } : {}), start: z(s.start[pid]), ...(s.own[pid] && s.turn ? { again: 1 } : {}) }); }
  if (s.phase === 'go' || s.phase === 'best') { v.did = s.mv[pid]?.k || ''; if (!s.lock[pid]) v.auto = 1; if (s.best?.pid === pid && s.phase === 'best') v.star = 1; }
  if (s.phase === 'result') { const r = s.res.find(z => z.pid === pid); Object.assign(v, r ? { k: r.k, blocks: r.n, hit: r.hit, lost: r.arms, down: r.down, mine: r.mine, near: r.near, got: r.got, win: r.win, won: r.won, froze: !!s.cold[pid] && !lastTurn(s) } : { k: '', blocks: 0, hit: 0, lost: 0, got: 0, won: null }); v.lastThrow = isFinal(s); }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'site') return { wait: true, calm: true };
  if (v.phase === 'build') return v.ok ? { wait: true, now: 'Your fort is ready.' } : { now: 'Set up your fort.' };
  if (v.phase === 'aim') return v.lock ? { wait: true, now: 'Thrown. Waiting for the others.' } : { now: 'Pick, aim, then press Throw.' };
  if (v.phase === 'go' || v.phase === 'best' || v.phase === 'result' || v.phase === 'wait') return { wait: true, calm: true };
  return null;
}
// A latecomer waits for the next battle, where they get a rival.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.stat[p.pid] = stat0();
}

// ---------- the TV ----------
// One canvas for every battle: each has its own tile, with the names, bars and points over it in HTML. R: the scenes, one a
// battle (two forts, what is flying off them, puffs and words). X1: the scene that plays the best throw again, full size.
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, done: new Set(), R: [], X1: null };
const TOP = 66, VW = 1500, VH = 800, GAP = 6;
// Where each battle goes on the 1500 by 800 stage: one alone, two side by side, then two rows.
export function tiles(n) {
  const rows = n < 3 ? 1 : 2, cols = Math.ceil(n / rows), tw = (VW - GAP * (cols - 1)) / cols, th = (VH - TOP - GAP * (rows - 1)) / rows;
  return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), k = Math.min(cols, n - r * cols); return { x: (i % cols) * (tw + GAP) + ((cols - k) * (tw + GAP)) / 2, y: TOP + r * (th + GAP), w: tw, h: th }; });
}
const WHOLE = { x: 0, y: TOP, w: VW, h: VH - TOP }, both = l => nameList(l.map(p => p.name));
const KNAME = k => WEAPONS[k]?.name || '';
// The story of the turn in one line: the best thing that happened.
export function headline(v) {
  if (v.phase === 'site') return v.top ? 'Last battle: best against best!' : v.how;
  if (v.phase === 'build') return 'Arm your fort on your phone!';
  if (v.phase === 'aim') return v.final ? 'Last throw: a giant snowball each!' : v.n === 0 ? 'Aim on your phone!' : 'Pick a weapon and aim!';
  if (v.phase === 'go') return 'Everybody throw!';
  const b = v.best; if (!b) return 'Everybody missed!';
  const own = /s$/i.test(b.name) ? `${b.name}'` : `${b.name}'s`; if (v.phase === 'best') return `Best throw: ${own} ${KNAME(b.k)}`;
  if (b.down) return `${b.name} brought the whole fort down!`;
  if (b.arms > 1) return `${b.name} buried ${b.arms} weapons!`;
  if (b.n > 4) return `${b.name} knocked out ${b.n} blocks!`;
  if (b.who) return `${b.name} hit ${nameList(b.foes)}!`;
  return b.arms ? `${b.name} buried a weapon!` : `${b.name} knocked out ${b.n} block${b.n === 1 ? '' : 's'}!`;
}
const sideHtml = (v, b, t) => `<div class="lqside t${t}"><b>${esc(both(b.on[t]))}${b.ko[t] ? `<i class="lqdown">${'💥'.repeat(Math.min(3, b.ko[t]))}</i>` : ''}</b><strong>${b.on[t].length > 1 ? '' : b.pts[t]}</strong><span class="lqbar"><i style="width:${b.left[t]}%"></i></span></div>`;
const box = q => `left:${(q.x / VW) * 100}%;top:${q.y}px;width:${(q.w / VW) * 100}%;height:${q.h}px`;
function headHtml(v) {
  const L = v.phase === 'best' ? [[v.bt[v.best.b], WHOLE]] : tiles(v.bt.length).map((q, i) => [v.bt[i], q]);
  return `<div class="lqtop"><p class="lqchip">Battle ${v.rd} of ${v.of}${v.phase === 'site' || v.phase === 'build' ? '' : v.final ? ' · <em>last throw</em>' : ` · throw ${v.turn} of ${v.turns}`}</p><h2 class="lqcall">${esc(headline(v))}</h2><p class="lqchip r">${esc(v.name)}</p></div>${L.map(([b, q]) => `<div class="lqtile${q.w < 600 ? ' s' : q.w > 900 ? ' l' : ''}" style="${box(q)}">${sideHtml(v, b, 0)}${sideHtml(v, b, 1)}</div>`).join('')}${v.phase === 'site' ? `<div class="lqdeal"><b>This battle's weapons</b>${v.bt[0]?.arms[0].map(k => `<span><i class="lqarm" style="--i:${ARMN[k]}"></i>${KNAME(k)}</span>`).join('') || ''}</div>` : ''}`;
}
const ARMN = { splat: 0, bounce: 1, drill: 2, triple: 3, pop: 4, roll: 5, hook: 6, ice: 7, giant: 0 }, ARMS = 9, STAND = 8;
const panelKey = v => `${v.seed}.${v.floor.length}`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stop();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(v.win)}</h2><p class="lede">${v.rows.map(p => `${esc(p.name)} ${p.n}`).join(' · ')}</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div></div>`;
    return;
  }
  const h = headHtml(v);
  el.innerHTML = `<div class="stage lqstage ${v.fresh ? 'enter' : ''}"><div class="panel lqpanel" data-lq="${panelKey(v)}"><div class="lqhill" id="lqhill"></div><div class="lqhead">${h}</div><div class="lqfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div></div>`;
  E.head = h; const host = el.querySelector('#lqhill');
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'lqcanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); E.R = []; }
  host.append(E.cv); setView(v); loadArt(); if (!E.raf) E.raf = requestAnimationFrame(frame);
}
// One game keeps one canvas: only the words over it change.
export function keepTV(v, el) {
  const p = el.querySelector('.lqpanel');
  if (v.fresh || v.phase === 'over' || !p || !E.cv?.isConnected || p.dataset.lq !== panelKey(v)) return false;
  const h = headHtml(v); if (E.head !== h) { E.head = h; p.querySelector('.lqhead').innerHTML = h; }
  setView(v); return true;
}
function setView(v) {
  const key = `${v.seed}.${v.n}.${v.phase}`, turned = key !== E.key;
  if (turned) { E.done.clear(); E.key = key; E.t0 = performance.now(); }
  E.v = v; if (v.phase === 'best') { if (turned || !E.X1) again(v); return; }
  E.X1 = null; if (v.phase !== 'go' || turned || E.R.length !== v.bt.length) sync(v, turned);
}
function stop() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; E.R = []; E.X1 = null; }
const show = (str, tagged) => ({ ...dec(str), tagged, bits: [], heap: {}, men: new Map(), dirty: true, pop: new Map() });
// The forts being drawn follow the game's own: a turn that has just been played is already right (its rubble stays), and
// anything else (a new battle, a new block, a fort that went down, a TV that was reloaded) is put right here.
const blocksOf = f => [...f.cells.keys()].sort((a, b) => a - b).join();
function sync(v, turned) {
  E.R.length = Math.min(E.R.length, v.bt.length);
  v.bt.forEach((b, i) => {
    const id = `${v.rd}.${b.on.flat().map(p => p.pid)}`; let S = E.R[i]; if (!S || S.id !== id) S = E.R[i] = { id, F: [], fx: [], b: 0, shake: 0 };
    if (turned && v.phase === 'go') { S.b = 0; S.fx = []; S.last = 0; } else if (turned && v.phase !== 'result') S.fx = [];
    b.f.forEach((str, t) => {
      const f = dec(str), was = S.F[t], tagged = b.arms[t].join(), fresh = !was || (was.flat && v.phase !== 'result') || (!was.flat && v.phase !== 'build' && f.cells.size > was.cells.size);
      if (fresh) { S.F[t] = show(str, tagged); if (was) for (const k of f.cells.keys()) S.F[t].pop.set(k, performance.now() + (k % 64) * 45); }
      else if (!was.flat) {
        if (blocksOf(was) !== blocksOf(f)) { if (v.phase === 'build') for (const k of f.cells.keys()) if (!was.cells.has(k)) was.pop.set(k, performance.now()); was.cells = f.cells; was.dirty = true; }
        if (was.box.join() !== f.box.join() || was.tagged !== tagged) { was.box = f.box; was.tagged = tagged; was.dirty = true; } was.full = f.full; was.crew = f.crew;
      }
      if (!S.F[t].flat) men(S.F[t], fresh, v.phase === 'aim' || v.phase === 'go'); S.F[t].arms = b.arms[t];
    });
  });
}
// The best throw, again: the forts as they were, run forward to a moment before it lands.
function again(v) {
  const b = v.bt[v.best.b], S = E.X1 = { id: 'x', F: b.f.map((str, t) => Object.assign(show(str, ''), { arms: b.arms[t] })), fx: [], b: 0, shake: 0 }; S.F.forEach(f => men(f, true));
  S.from = Math.max(0, v.best.t - 1.5); while (S.b < b.go.bangs.length && b.go.bangs[S.b].t < S.from) { const z = b.go.bangs[S.b++], f = S.F[z.side]; if (f) { smash(f, z); f.bits = []; men(f, true); } }
}
// Where each person is drawn: they fall to their row and slide to their spot there.
function men(f, now, run) { for (const m of f.crew) { let q = f.men.get(m.pid); if (!q) f.men.set(m.pid, q = { c: m.c, y: m.r * CH, vy: 0, fell: 0 }); if (run && (Math.abs(q.c - m.c) > 0.1 || Math.abs(q.y - m.r * CH) > 0.1)) q.hop = { c: q.c, y: q.y, q: -0.02 * (m.c % 5) }; q.to = m; if (now) { q.c = m.c; q.y = m.r * CH; } } for (const k of f.men.keys()) if (!f.crew.some(m => m.pid === k)) f.men.delete(k); }
// A landing on the fort being drawn: the same sum the game did, and the blocks it took out fly or drop.
const fly = (f, q, i, b) => {
  const y = (q.r + 0.5) * CH, a = Math.atan2(y - b.h, q.c + 0.5 - b.c), p = q.b ? 5 + (i % 4) : 0;
  f.bits.push({ t: q.t, k: (q.c * 2 + q.r) % 3, c: q.c + 0.5, y, vx: Math.cos(a) * p * 0.7 - (q.b ? 3 : 0) + (((i * 7) % 5) - 2) * 0.25, vy: Math.sin(a) * p + (q.b ? 4 : 0), a: 0, va: (((i * 13) % 7) - 3) * (q.b ? 1.6 : 0.5), wait: q.b ? 0 : 0.05 + q.r * 0.015, s: q.b && i % 3 ? 0.62 : 1 });
};
function smash(f, b) { const r = hit(f, b.k, b.c, b.h, b.s); r.gone.forEach((q, i) => fly(f, q, i, b)); men(f); f.dirty = true; return r; }
// A fort that is finished comes down whatever is left of it.
function flatten(f) { [...f.cells.values()].forEach((q, i) => fly(f, q, i, { c: 4, h: 0 })); f.cells.clear(); f.box = []; f.flat = true; for (const m of f.crew) m.r = 0; men(f); f.dirty = true; }
function fall(f, dt) {
  for (const b of f.bits) {
    if (b.done) continue; if (b.wait > 0) { b.wait -= dt; continue; }
    b.vy -= 24 * dt; b.c += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; const k = Math.round(b.c * 1.5), top = Math.min(1.5, f.heap[k] || 0) + 0.3 * b.s;
    if (b.y < top && b.vy < 0) { if (b.vy < -7) { b.vy *= -0.24; b.vx *= 0.5; b.va *= 0.5; b.y = top; } else { b.y = top; b.done = 1; f.heap[k] = (f.heap[k] || 0) + 0.24 * b.s; (f.lie ||= []).push(b); } }
  }
  for (const m of f.men.values()) { const y = m.to.r * CH, o = m.hop;
    if (o) { o.q += dt / 0.6; const q = ease(clamp(o.q)); m.c = o.c + (m.to.c - o.c) * q; m.y = o.y + (y - o.y) * q + Math.sin(q * Math.PI) * 1.2; m.vy = 0; if (o.q >= 1) m.hop = null; continue; }   // running to the weapon they picked
    if (m.y > y + 0.02) { m.vy -= 24 * dt; m.y = Math.max(y, m.y + m.vy * dt); m.fell = 1.1; } else { m.y = y; m.vy = 0; m.fell = Math.max(0, m.fell - dt); } m.c += (m.to.c - m.c) * Math.min(1, dt * 7); }
}

// ---- art ----
const ART = {}; let BODY = null;
export function loadArt() {
  if (BODY !== null || typeof Image === 'undefined') return; BODY = 0;
  const at = n => new URL(`../../art/lob/${n}?v=${REV}`, import.meta.url).href;
  for (const n of ['day', 'dusk', 'cave', 'moon', 'blocks', 'arms', 'burst', 'body', 'tint']) { const im = new Image(); im.onload = () => { ART[n] = im; E.R.forEach(S => S.F.forEach(f => { f.dirty = true; })); if (PH.cv?.isConnected) { PH.bgKey = ''; drawPad(); } }; im.src = at(n + '.webp'); }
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

// The blocks: one strip of seven pictures, each a block with a little room round it (1.5 blocks a frame).
const CELL = { w0: 0, w1: 1, w2: 2, wcap: 3, i: 4, icap: 5, l: 6 }, BLOCKS = 7;
function block(x, n, px, X, Y) {
  const im = ART.blocks; if (im) return void x.drawImage(fit('blocks', im, BLOCKS, px), n * px, 0, px, px, Math.round(X - px / 2), Math.round(Y - px / 2), px, px);
  const s = px / 1.5; x.fillStyle = n === 6 ? '#8a5a34' : n > 3 ? '#7fd6f7' : '#eef6ff'; x.fillRect(X - s / 2, Y - s * 0.4, s, s * 0.8);
}
const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[16, 8, 0].map(q => Math.round(((n >> q) & 255) * k)).join()})`; };
// A weapon or a snowball (n: its picture), S pixels across.
const pic = (x, n, S, X, Y) => { if (ART.arms) x.drawImage(fit('arms', ART.arms, ARMS, S), n * S, 0, S, S, Math.round(X - S / 2), Math.round(Y - S / 2), S, S); };
// Everything of a fort that stands still. px, py turn a place in the fort into a place in the picture; cu is one block.
function paintFort(x, f, cu, px, py, arms) {
  const S = Math.round(cu * 1.5), color = COLORS[f.side], flip = f.side ? -1 : 1;
  // Back walls of the rooms, seen through the open side, wherever something still stands near them.
  const near = (c, r) => { for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) if (Math.abs(a) + Math.abs(b) <= 2 && has(f, c + a, r + b)) return true; return false; };
  for (const m of P.rooms) for (let j = -1; j <= ROOM; j++) for (let r = m.r; r <= m.r + RH; r++) {
    const c = m.c + j; if (!near(c, r)) continue; const X = Math.min(px(c), px(c + 1)), Y = py((r + 1) * CH);
    x.fillStyle = shade(color, 0.72 - 0.09 * (r - m.r)); x.fillRect(Math.floor(X), Math.floor(Y), Math.ceil(cu) + 1, Math.ceil(CH * cu) + 1);
    x.fillStyle = '#ffffff16'; x.fillRect(X + ((r % 2) * 0.3 + 0.06) * cu, Y + 0.08 * cu, 0.62 * cu, (CH - 0.16) * cu);
  }
  const t = P.towers[1];   // a flag on the front tower, until its roof goes
  if (has(f, t.c + 2, t.h - 1)) {
    const X = px(t.c + 2.5), Y = py(t.h * CH), Q = 2.5 * cu, d = flip * cu;
    x.fillStyle = '#7a4826'; x.fillRect(X - 0.06 * cu, Y - Q, 0.13 * cu, Q); x.fillStyle = color; x.strokeStyle = INK; x.lineWidth = Math.max(1, cu * 0.07);
    x.beginPath(); x.moveTo(X, Y - Q); x.quadraticCurveTo(X + 0.8 * d, Y - Q - 0.25 * cu, X + 1.6 * d, Y - Q + 0.2 * cu); x.lineTo(X + 1.15 * d, Y - Q + 0.55 * cu); x.lineTo(X + 1.6 * d, Y - Q + cu); x.quadraticCurveTo(X + 0.8 * d, Y - Q + 0.75 * cu, X, Y - Q + 1.05 * cu); x.closePath(); x.fill(); x.stroke();
  }
  // Each room's weapon waits on its cart, out of the way of whoever comes to fire it.
  if (arms) for (const i of f.box) { const q = P.rooms[i], X = px(q.c + ROOM / 2), Y = py(q.r * CH), c = Math.round(cu * 1.9), w = Math.round(cu * 1.75); pic(x, STAND, c, X, Y - cu * 0.72); x.save(); if (f.side) { x.translate(X * 2, 0); x.scale(-1, 1); } pic(x, ARMN[arms[i]], w, X, Y - cu * 1.42); x.restore(); }
  for (const q of [...f.cells.values()].sort((a, b) => a.r - b.r)) block(x, picOf(f, q), S, px(q.c + 0.5), py((q.r + 0.5) * CH));
}
const picOf = (f, q) => { const cap = !has(f, q.c, q.r + 1); return q.t === 'l' ? CELL.l : q.t === 'i' ? (cap ? CELL.icap : CELL.i) : cap ? CELL.wcap : CELL['w' + ((q.c * 2 + q.r) % 3)]; };
const lump = (x, b, S, X, Y, dir) => { x.save(); x.translate(X, Y); x.rotate(b.a * dir); x.scale(b.s, b.s); block(x, b.t === 'l' ? CELL.l : b.t === 'i' ? CELL.i : CELL['w' + b.k], S, 0, 0); x.restore(); };

// Mountains and snow are one ready-made picture, so a frame only paints what moves.
const SNOW = { day: ['#ffffff', '#dcebfa', '#a9c8ea'], dusk: ['#e6dcff', '#a99ee0', '#6a62b4'], cave: ['#d8f6ff', '#8ccdf0', '#3b7fb5'], moon: ['#dedaff', '#a8a0e0', '#5d549f'] }, SKY = { day: ['#3f9fe8', '#cdeaff'], dusk: ['#1d2360', '#a5669a'], cave: ['#0d2f52', '#2f86b8'], moon: ['#070a22', '#3a2f78'] };
// The ground (and the cave's ceiling): px, py turn field lengths into pixels.
function field(x, px, py, h, kind, B) {
  const C = SNOW[kind], g = x.createLinearGradient(0, py(B.ridge ? GROUND + B.ridge : GROUND), 0, h); g.addColorStop(0, C[0]); g.addColorStop(0.45, C[1]); g.addColorStop(1, C[2]);
  x.beginPath(); x.moveTo(px(0), h); for (let i = 0; i <= 200; i++) { const q = i / 2; x.lineTo(px(q), py(groundAt(B, q) - 0.2 - (!B.ridge && q > 38 && q < 62 ? 2.6 * Math.sin(((q - 38) / 24) * Math.PI) : 0))); } x.lineTo(px(W), h); x.closePath(); x.fillStyle = g; x.fill();
  if (kind === 'moon') { const u = px(1) - px(0); for (const [q, d, r] of [[8, 3.4, 3], [27, 6, 2], [46, 3.6, 2.4], [63, 6.4, 3.4], [84, 3.2, 2.2], [94, 6, 1.8]]) { x.fillStyle = '#7d74bd'; x.beginPath(); x.ellipse(px(q), py(GROUND - d), r * u, r * u * 0.3, 0, 0, 7); x.fill(); x.fillStyle = '#948bd0'; x.beginPath(); x.ellipse(px(q), py(GROUND - d - 0.25), r * u * 0.86, r * u * 0.2, 0, 0, 7); x.fill(); } }   // craters
  if (B.roof) {
    const Y = py(B.roof), u = px(1) - px(0); x.beginPath(); x.moveTo(px(0), 0); x.lineTo(px(0), Y); for (let i = 0; i < 25; i++) { const d = ((i * 37) % 11) / 11; x.lineTo(px(i * 4 + 1.2), Y - u * (1 + d)); x.lineTo(px(i * 4 + 2.4), Y + u * (0.2 + d * 1.6)); x.lineTo(px(i * 4 + 4), Y - u * d); } x.lineTo(px(W), 0); x.closePath();
    const r = x.createLinearGradient(0, 0, 0, Y); r.addColorStop(0, '#071a30'); r.addColorStop(1, '#1d5a87'); x.fillStyle = r; x.fill(); x.lineWidth = Math.max(1.5, u * 0.35); x.lineJoin = 'round'; x.strokeStyle = '#a9e6ff'; x.stroke();
  }
}
// How a tile turns field lengths into pixels: 100 across its width, the ground near the bottom, a bit higher in a tall one.
const lens = (w, h) => { const U = w / W, up = Math.max(0, h / U - 62) * 0.3; return { U, X: q => q * U, Y: q => h - (q + up) * U }; };
function still(v, w, h) {
  const key = `${v.kind}.${w}x${h}.${ART[v.kind] ? 1 : 0}`, was = BGS.get(key); if (was) return was;
  const c = document.createElement('canvas'), L = lens(w, h), im = ART[v.kind]; c.width = w; c.height = h; const x = c.getContext('2d', { alpha: false }), g = x.createLinearGradient(0, 0, 0, h); SKY[v.kind].forEach((q, i) => g.addColorStop(i, q)); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (im) { const own = v.kind === 'day' || v.kind === 'dusk', k = Math.max(w / im.width, h / im.height) * (own ? 1.42 : 1.1); x.drawImage(im, own ? -w * 0.02 : (w - im.width * k) / 2, own ? -h * 0.32 : L.Y(GROUND - 6) - im.height * k, im.width * k, im.height * k); }
  field(x, L.X, L.Y, h, v.kind, v.board); if (BGS.size > 3) BGS.clear(); BGS.set(key, c); return c;
}
const BGS = new Map(), FLAKES = Array.from({ length: 40 }, (_, i) => [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, 0.6 + ((i * 13) % 10) / 12, i]);
function ballOn(x, k, X, Y, r, rot = 0, flip = 1) {
  const S = Math.max(4, Math.round((r * 2.3) / 0.92)); if (!ART.arms) { x.fillStyle = '#fff'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); return; }
  x.save(); x.translate(X, Y); x.rotate(rot); if (flip < 0) x.scale(-1, 1); x.drawImage(fit('arms', ART.arms, ARMS, S), ARMN[k] * S, 0, S, S, -S / 2, -S / 2, S, S); x.restore();
}
// The ring a snowball can fly through this turn.
function ringOn(x, q, U, X, Y, t) {
  const R = q.r * U, k = 1 + Math.sin(t * 3) * 0.04, c = q.kind === 'big' ? '#7bf08a' : '#ff7ad9'; for (const [lw, s] of [[R * 0.4, INK], [R * 0.24, c]]) { x.lineWidth = lw; x.strokeStyle = s; x.beginPath(); x.ellipse(X, Y, R * 0.62 * k, R * k, 0, 0, 7); x.stroke(); }
  put(x, tag(q.kind === 'big' ? 'BIG' : '×3', Math.max(15, Math.round(R * 0.62)), c), X, Y);
}
// A place along a throw, `t` seconds after it left (30 points a second, tenths of a unit).
const along = (pts, t) => { const n = pts.length / 2, k = Math.max(0, Math.min(n - 1, t * 30)), j = Math.floor(k), m = Math.min(n - 1, j + 1), q = k - j; return [(pts[j * 2] + (pts[m * 2] - pts[j * 2]) * q) / 10, (pts[j * 2 + 1] + (pts[m * 2 + 1] - pts[j * 2 + 1]) * q) / 10]; };
// A tile's bars go down as the blocks do.
function bars(i, S) { const b = E.cv.closest('.lqpanel')?.querySelectorAll('.lqtile')[i]; if (b) S.F.forEach((f, t) => { const q = b.querySelector(`.t${t} .lqbar i`), n = (f.flat ? 0 : left(f)) + '%'; if (q && q.style.width !== n) { q.style.width = n; E.head = ''; } }); }

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const lite = document.body.classList.contains('lite'), cv = E.cv, host = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (lite ? 960 : 1400) / Math.max(1, host.clientWidth)), w = Math.round(host.clientWidth * dpr), h = Math.round(host.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = host.clientWidth + 'px'; cv.style.height = host.clientHeight + 'px'; for (const S of E.R) S.F.forEach(f => { f.dirty = true; }); }
  // Only snowflakes and gentle bobbing outside the throws, so every other frame is plenty there.
  const el = Math.max(0, (t - E.t0) / 1000), L = E.X1 ? [E.X1] : E.R, size = w + 'x' + h, busy = v.phase === 'go' || v.phase === 'best' || el < 1.5 || L.some(S => S.F.some(f => f.bits.some(b => !b.done))); if (!busy && E.size === size && t - (E.drew || 0) < 30) return;
  const dt = Math.min(0.05, Math.max(0, (t - (E.drew || t)) / 1000)); E.drew = t; E.size = size;
  const x = E.ctx, at = E.X1 ? [WHOLE] : tiles(v.bt.length), kx = w / VW, ky = h / VH, go = v.phase === 'go', T0 = go ? el - TIMES.lead / 1000 : E.X1 ? E.X1.from + el : -9;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#0a1f3d'; x.fillRect(0, 0, w, h);
  L.forEach((S, i) => { const q = at[i]; if (q) battle(x, v, S, v.bt[E.X1 ? v.best.b : i], i, { x: Math.round(q.x * kx), y: Math.round(q.y * ky), w: Math.round(q.w * kx), h: Math.round(q.h * ky) }, { t, dt, el, T0, lite, big: h }); });
  if (go) {
    const ms = Math.max(...v.bt.map(b => b.go.ms)); if (T0 >= 0 && !E.done.has('away')) { E.done.add('away'); snd('noise-whip'); }
    if (T0 * 1000 >= ms + 300 && !E.done.has('end')) { E.done.add('end'); const n = v.bt.reduce((m, b) => m + b.go.bangs.reduce((q, z) => q + z.n, 0), 0); snd(n >= v.floor.length * 4 ? 'cheer' : n ? 'laugh' : 'crowd-aww'); }
    const c = 3 - Math.floor((el - 0.3) / 0.6), q = ((el - 0.3) % 0.6) / 0.6; if (T0 < 0 && el >= 0.3 && c >= 1 && !E.done.has('b' + c)) { E.done.add('b' + c); snd('pop'); }
    if (T0 >= 0 && T0 < 0.45) put(x, tag('THROW!', Math.round(h * 0.17), '#ffe14d'), w / 2, h * 0.5, 0.8 + T0, 1 - T0 / 0.45);
    else if (T0 < 0 && el >= 0.3 && c >= 1) put(x, tag(String(c), Math.round(h * 0.2)), w / 2, h * 0.5, 1.25 - 0.3 * ease(q), q > 0.8 ? (1 - q) * 5 : 1);
  }
}
// One battle in its tile.
function battle(x, v, S, b, bi, Q, { t, dt, el, T0, lite, big }) {
  const G = (v.phase === 'go' || v.phase === 'best') && b.go, { w, h } = Q, { U, X: FX, Y: FY } = lens(w, h), cu = P.u * U, ts = t / 1000, type = Math.max(Math.round(big * 0.034), Math.round(h * 0.07));
  if (G) {
    while (S.b < G.bangs.length && G.bangs[S.b].t <= T0) {
      const z = G.bangs[S.b++], hitIt = z.n || z.bonk.length, f = S.F[z.side], r = f && !f.flat ? smash(f, z) : null; S.last = z.t;
      for (const i of r?.open || []) { const q = P.rooms[i]; S.fx.push({ gone: ARMN[f.arms[i]], x: worldX(f, q.c + ROOM / 2), y: worldY(f, q.r * CH + 1.2), t0: t, ms: 1100 }); }
      const word = z.bonk.length ? (z.k === 'ice' ? 'FROZEN!' : 'SPLAT!') : z.n > 7 && !S.fx.some(e => e.word && t - e.t0 < 500) ? 'CRASH!' : ''; S.fx.push({ k: z.k, x: z.x, y: z.y, hit: hitIt, word, t0: t, big: Math.max(0.7, WEAPONS[z.k].r * z.s * 0.72) });
      if (hitIt) S.shake = Math.min(1, S.shake + (z.k === 'giant' ? 1 : z.n > 7 ? 0.8 : 0.35));
      if (t - (E.thud || 0) > 70) { E.thud = t; snd(z.n > 9 || (z.k === 'giant' && hitIt) ? 'noise-crash' : z.bonk.length && z.k === 'ice' ? 'ice-crack' : hitIt ? SMACK[S.b % SMACK.length] : 'pop'); }
      bars(bi, S);
    }
    for (const r of G.rings) if (T0 >= r.t && !(S.rung ||= new Set()).has(r)) { S.rung.add(r); const q = v.board.ring; S.fx.push({ word: q.kind === 'big' ? 'BIG!' : '×3!', x: q.x, y: q.y + 3, t0: t, puff: 0 }); snd('pop'); }
    if (S.b >= G.bangs.length && T0 > (S.last || 0) + 0.35) for (const f of S.F) if (!f.flat && ruined(f)) { flatten(f); S.shake = 1; S.fx.push({ word: 'FORT DOWN!', huge: 1, x: worldX(f, P.w / 2), y: 30, t0: t, ms: 1900 }); snd('noise-crash'); bars(bi, S); }
  }
  S.F.forEach(f => fall(f, dt)); S.shake *= 0.86; const sh = S.shake > 0.03 ? S.shake * h * 0.009 : 0;
  // The replay leans in on whoever is about to get it.
  let Z = 1, zx = 0, zy = 0; if (v.phase === 'best') { Z = 1 + 0.25 * ease(clamp((T0 - v.best.t + 0.9) / 0.9)); const on = b.on[0].some(p => p.pid === v.best.pid) ? 1 : 0; zx = on ? w : 0; zy = h; }
  x.save(); x.beginPath(); x.rect(Q.x, Q.y, w, h); x.clip();
  x.translate(Q.x + (sh ? Math.sin(t * 0.09) * sh : 0), Q.y + (sh ? Math.cos(t * 0.11) * sh : 0)); if (Z > 1) { x.translate(zx, zy); x.scale(Z, Z); x.translate(-zx, -zy); }
  x.drawImage(still(v, w, h), 0, 0);
  if (v.board.ring && (v.phase === 'aim' || G)) { const q = v.board.ring; ringOn(x, q, U, FX(q.x), FY(q.y), ts); }

  const over = [], pics = [];
  S.F.forEach((f, side) => {
    const pad = 7, B = Math.round(cu * 1.5), X = c => FX(worldX(f, c)), Y = q => FY(worldY(f, q)), dir = f.side ? -1 : 1;
    // The standing fort is one picture, painted again only when it is hit; rubble that comes to rest is added to it.
    const pw = Math.ceil((P.w + pad * 2) * cu), ph = Math.ceil(16 * CH * cu), ox = X(f.side ? P.w : 0) - pad * cu, oy = Y(0) + 2 * cu - ph;
    if (f.dirty || !f.pic || f.cu !== cu) {
      const c = f.pic || (f.pic = document.createElement('canvas')); if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; } const y = c.getContext('2d'); y.clearRect(0, 0, pw, ph); f.cu = cu;
      paintFort(y, f, cu, q => X(q) - ox, q => Y(q) - oy, f.arms); for (const z of f.bits) if (z.done) lump(y, z, B, X(z.c) - ox, Y(z.y) - oy, dir); f.lie = null; f.dirty = false;
    } else if (f.lie) { const y = f.pic.getContext('2d'); for (const z of f.lie) lump(y, z, B, X(z.c) - ox, Y(z.y) - oy, dir); f.lie = null; }
    x.drawImage(f.pic, Math.round(ox), Math.round(oy));
    for (const [k, s] of f.pop) { const q = (t - s) / 260, z = f.cells.get(k); if (q >= 1 || !z) { f.pop.delete(k); continue; } if (q < 0) continue; x.globalAlpha = 1 - q; x.strokeStyle = '#ffe14d'; x.lineWidth = Math.max(2, cu * 0.12); const s2 = cu * (1 + q * 0.7); x.strokeRect(X(z.c + 0.5) - s2 / 2, Y((z.r + 0.5) * CH) - s2 * 0.4, s2, s2 * 0.8); x.globalAlpha = 1; }

    const F = Math.round(cu * 3.05), pair = f.crew.length > 1;
    for (const m of f.crew) {
      const q = f.men.get(m.pid), a = faceFor(m.pid), i = b.on[side].find(z => z.pid === m.pid), r = v.res?.find(z => z.pid === m.pid); if (!q || !i) continue;
      const mine = G ? G.shots.filter(z => z.pid === m.pid && !z.kid) : [], since = G ? Math.min(...G.bangs.filter((z, j) => j < S.b && z.bonk.includes(m.pid)).map(z => T0 - z.t), 9) : 9;
      const iced = i.cold || (G && G.bangs.some((z, j) => j < S.b && z.k === 'ice' && z.bonk.includes(m.pid)));
      let pose = 'idle'; if (q.fell > 0 || since < 0.9 || iced) pose = 'hit'; else if (mine.length) pose = T0 < 0 ? (T0 > -0.75 ? 'wind' : 'idle') : mine.some(z => T0 >= z.at && T0 < z.at + 0.35) ? 'throw' : 'idle'; else if (r?.got || r?.won === true) pose = 'cheer';
      const by = iced ? 0 : pose === 'cheer' ? Math.abs(Math.sin(ts * 7 + a.bob)) * 0.22 : pose === 'idle' ? Math.abs(Math.sin(ts * 2.2 + a.bob)) * 0.05 : 0, X0 = X(q.c), Y0 = Y(q.y + by + 0.04), Sh = sheet(COLORS[f.side], F); let hx = X0, hy = Y0 - cu * 1.5;
      if (Sh) { const pi = Math.max(0, BODY.poses.indexOf(pose)), k = F / BODY.frame, hd = BODY.head[pi], top = Y0 - BODY.ground * k; hx = X0 + (hd[0] - BODY.frame / 2) * k * dir; hy = Y0 + (hd[1] - BODY.ground) * k; if (dir < 0) { x.save(); x.translate(X0, 0); x.scale(-1, 1); x.drawImage(Sh, pi * F, 0, F, F, -F / 2, Math.round(top), F, F); x.restore(); } else x.drawImage(Sh, pi * F, 0, F, F, Math.round(X0 - F / 2), Math.round(top), F, F); }
      const hs = Math.round(F * 0.5); if (a.face) x.drawImage(fit(a.pid + a.html.length + a.color, a.face, 1, hs), Math.round(hx - hs / 2), Math.round(hy - hs / 2));
      if (iced) { x.globalAlpha = 0.5; x.fillStyle = '#9be8ff'; x.beginPath(); x.roundRect(X0 - cu * 0.75, Y0 - cu * 2.15, cu * 1.5, cu * 2.15, cu * 0.25); x.fill(); x.globalAlpha = 0.95; x.strokeStyle = '#e6fbff'; x.lineWidth = Math.max(1.5, cu * 0.07); x.stroke(); x.globalAlpha = 1; }
      if (v.final && (v.phase === 'aim' || (G && T0 < 0))) { const k = v.phase === 'aim' ? 0.25 + 0.75 * ease(clamp(el / 1.4)) : 1; ballOn(x, 'giant', X0, Y0 - cu * (2.3 + 1.2 * k), WEAPONS.giant.ball * (pair ? 0.75 : 1) * k * U, Math.sin(ts * 2 + f.side * 2) * 0.06); }
      over.push({ i, r, side, X: X0, up: hy - hs * 0.7 });
    }
    for (const z of f.bits) if (!z.done) lump(x, z, B, X(z.c), Y(z.y), dir);
  });

  // The throws in the air, each trailing its own side's colour.
  if (G && T0 >= 0) for (const q of G.shots) {
    const s = T0 - q.at; if (s < 0 || T0 > q.end) continue;
    const [bx, by] = along(q.pts, s), [b2x, b2y] = along(q.pts, s + 0.03), X = FX(bx), Y = FY(by), br = Math.max(U * 1.1, WEAPONS[q.k].ball * U * (q.kid ? 0.9 : 1) * (q.s > 1.2 ? 1.4 : 1));
    x.strokeStyle = COLORS[q.side]; x.lineCap = 'round'; for (let i = 5; i > 0; i--) { const A = along(q.pts, Math.max(0, s - i * 0.045)), C = along(q.pts, Math.max(0, s - (i - 1) * 0.045)); x.globalAlpha = 0.95 - i * 0.14; x.lineWidth = br * (1.5 - i * 0.2); x.beginPath(); x.moveTo(FX(A[0]), FY(A[1])); x.lineTo(FX(C[0]), FY(C[1])); x.stroke(); } x.globalAlpha = 1;
    if (Y < -br) { x.fillStyle = COLORS[q.side]; x.strokeStyle = INK; x.lineWidth = U * 0.25; x.beginPath(); x.moveTo(X, U * 0.6); x.lineTo(X - U * 1.3, U * 2.8); x.lineTo(X + U * 1.3, U * 2.8); x.closePath(); x.stroke(); x.fill(); }   // too high to see: a pointer along the top
    else ballOn(x, q.k === 'triple' ? 'splat' : q.k, X, Y, br * 1.2, q.k === 'drill' ? Math.atan2(by - b2y, b2x - bx) : ts * (q.k === 'hook' ? 14 : 5) * (q.side ? -1 : 1));
  }
  // Puffs of snow, buried weapons and the words over them.
  S.fx = S.fx.filter(e => t - e.t0 < (e.ms || 760));
  for (const e of S.fx) {
    const q = (t - e.t0) / (e.ms || 760), X = FX(e.x), Y = FY(e.y);
    if (e.gone !== undefined) { const z = Math.round(cu * 2), k = Y - h * 0.16 * Math.sin(clamp(q) * Math.PI * 0.6); x.globalAlpha = clamp((1 - q) * 4); x.save(); x.translate(X, k); x.rotate(q * 5); pic(x, e.gone, z, 0, 0); x.restore(); x.globalAlpha = 1; put(x, tag('Buried!', type), X, k - z * 0.7, 1, clamp((1 - q) * 4)); continue; }
    if (e.k && ART.burst) { const z = U * (e.hit ? 9.5 : 6) * e.big * (0.45 + 0.75 * ease(q)); x.globalAlpha = 0.9 * (1 - q ** 2); x.drawImage(ART.burst, X - z / 2, Y - z * 0.62, z, z); x.globalAlpha = 1; }
    if (e.word) { const c = tag(e.word, e.huge ? Math.round(type * 1.7) : Math.round(type * 1.15), e.word === 'FROZEN!' ? '#7be3ff' : '#ffe14d'); put(x, c, Math.max(c.width / 2, Math.min(w - c.width / 2, X)), Math.max(h * (e.huge ? 0.42 : 0.3), Y - U * (4 + 3 * q)), 0.6 + 0.4 * ease(clamp(q * 4)), 1 - q ** 3); }
  }
  if (!lite) { x.fillStyle = '#ffffff'; x.globalAlpha = 0.75; for (const [fx, fy, z, i] of FLAKES) { if (i % 2 && w < big) continue; const X = (fx + Math.sin(ts * 0.5 + i) * 0.012 + 1) % 1, Y = (fy + ts * 0.045 * z) % 1, s = Math.max(2, U * 0.32 * z); x.fillRect(X * w, Y * h, s, s); } x.globalAlpha = 1; }

  for (const p of over) {
    const pals = over.filter(z => z.side === p.side), two = pals.length > 1;
    if (p.r && v.phase === 'result' && p.r.got) { if (two && p !== pals[0]) continue; const q = ease(clamp((el - 0.25) / 0.35)), c = tag(`+${p.r.got}${two ? ' each' : ''}`, Math.round(type * 1.2), '#ffe14d'), X = pals.reduce((n, z) => n + z.X, 0) / pals.length; put(x, c, Math.max(c.width / 2, Math.min(w - c.width / 2, X)), Math.max(h * (b.won === undefined ? 0.24 : 0.52), Math.min(...pals.map(z => z.up))), 0.4 + 0.6 * q); }
    else if (p.i.in && (v.phase === 'aim' || v.phase === 'build')) put(x, tag('✓', type, '#7bf08a'), p.X, Math.max(h * 0.22, p.up - (v.final && v.phase === 'aim' ? cu * 2.4 : 0)));
  }
  if (v.phase === 'site') put(x, tag('VS', Math.round(type * 2.4), '#ffe14d'), w / 2, h * 0.44, 0.5 + 0.5 * ease(clamp(el / 0.4)));
  if (b.won !== undefined) { const q = ease(clamp((el - 1) / 0.4)); if (q > 0) { const s = b.won === 2 ? 'A tie!' : `${short(both(b.on[b.won]), 18)} win${b.on[b.won].length > 1 ? '' : 's'}!`, c = tag(s, Math.round(type * 1.5), '#ffe14d'), k = Math.min(1, (w * 0.94) / c.width); put(x, c, w / 2, h * 0.3, (0.5 + 0.5 * q) * k); put(x, tag(b.won === 2 ? '+150 each' : '+300', Math.round(type * 1.1), '#7bf08a'), w / 2, h * 0.3 + type * 1.7, 0.5 + 0.5 * q); } }
  x.restore();
}

// ---------- the phone ----------
// Setting up: your own fort, big, with a dashed square everywhere a block can go; tap two weapons to change them round.
// Aiming: both forts, small. Drag anywhere: which way and how far you drag is the throw. The dotted line shows the first half
// of it; the rest is up to you. An X marks where your last throw in this battle came down.
const PH = { key: '', v: null, cv: null, aim: null, from: ROOF, sel: -1, send: null, faces: {}, down: null };
const kindAt = (v, from) => (v.giant ? 'giant' : from === ROOF ? 'splat' : v.arms[from]);
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>⛄ Watch the forts</h2><p class="say">You are watching this game.</p>'; return; }
  const foe = v.foes ? esc(nameList(v.foes)) : '';
  let h = `<p class="kidscore lqscore">⭐ ${v.score}<small>${v.phase === 'over' || !v.foes ? 'Lob Squad' : `<i class="lqdot t${v.side}"></i>You against ${foe}${v.phase === 'aim' ? (v.final ? ' · last throw' : ` · throw ${v.turn} of ${v.turns}`) : ''}`}</small></p>`;
  if (v.phase === 'wait') h += '<div class="huntbig ready">⛄<b>You\'re in next</b></div><p class="say center">You get a rival when the next battle starts.</p>';
  else if (v.phase === 'site') h += `<div class="huntbig ready">${v.icon}<b>You against ${foe}</b></div><p class="say center">${v.mates.length ? `You share a fort with ${esc(nameList(v.mates))}.` : v.two ? 'Two against one, so you throw two each time.' : ''} ${esc(v.how)}</p><div class="lqdealt">${v.arms.map(k => `<span><i class="lqarm" style="--i:${ARMN[k]}"></i><b>${KNAME(k)}</b><small>${WEAPONS[k].how}</small></span>`).join('')}</div>`;
  else if (v.phase === 'build') h += `<div class="lqpad lqbuild" id="lqpad" data-grow data-key="${esc('b' + v.key)}"></div><p class="say center lqsay" id="lqsay"></p><div class="row lqrow" id="lqrow"></div>`;
  else if (v.phase === 'aim') h += `<div class="lqpad" id="lqpad" data-grow data-key="${esc(v.key)}"></div><p class="say center lqsay" id="lqsay"></p>${v.giant ? '' : '<div class="lqkinds" id="lqkinds" role="group" aria-label="Pick a weapon"></div>'}<div class="row lqrow" id="lqrow"></div>`;
  else if (v.phase === 'go' || v.phase === 'best') h += `<div class="huntbig">📺<b>${v.star ? 'Best throw: yours!' : v.phase === 'best' ? 'Best throw' : `${KNAME(v.did)} away!`}</b></div><p class="say center">${v.auto && v.phase === 'go' ? 'Time was up, so yours went as it was aimed.' : 'Watch the TV.'}</p>`;
  else if (v.phase === 'result') h += resultCard(v);
  else if (v.phase === 'over') h += `<h2 class="${v.won ? 'win' : ''}">${v.won ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '⛄ Good throwing!'}</h2>${v.won && !v.tied ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">You won ${v.stat?.wins || 0} of ${v.of} battles and knocked out ${v.stat?.blocks || 0} block${v.stat?.blocks === 1 ? '' : 's'}.</p>`;
  el.innerHTML = h;
  if (v.phase !== 'aim' && v.phase !== 'build') return;
  loadArt();
  if (v.phase === 'build' && PH.key !== 'b' + v.key) { PH.key = 'b' + v.key; PH.sel = -1; }
  if (v.phase === 'aim' && PH.key !== v.key) { PH.key = v.key; PH.from = v.start[0]; PH.aim = [v.start[1], v.start[2]]; PH.down = null; PH.touched = false; }
  if (v.mv) { PH.from = v.mv[0]; PH.aim = [v.mv[1], v.mv[2]]; }
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'lqphcanvas'; bind(PH.cv); if ('ResizeObserver' in window) new ResizeObserver(() => drawPad()).observe(PH.cv); }
  el.querySelector('#lqpad').append(PH.cv); controls(el); requestAnimationFrame(drawPad);
}
// During one turn the pad stays put, so a thumb on it is never cut off by a redraw.
export function patchPhone(v, panel, send) {
  const key = panel.querySelector('#lqpad')?.dataset.key; if (!PH.cv?.isConnected || (v.phase === 'build' ? key !== 'b' + v.key : v.phase !== 'aim' || key !== v.key || !!v.lock !== !!PH.v?.lock) || !!v.ok !== !!PH.v?.ok) return false;
  PH.send = send; PH.v = v; if (v.mv) { PH.from = v.mv[0]; PH.aim = [v.mv[1], v.mv[2]]; } controls(panel); drawPad(); return true;
}
function resultCard(v) {
  const n = v.blocks, foe = nameList(v.foes), did = [n ? `knocked out ${n} block${n === 1 ? '' : 's'}` : '', v.hit ? `hit ${foe}` : ''].filter(Boolean).join(' and '), you = v.mates.length ? 'You two' : 'You';
  const more = [v.won === true ? `You won the battle: ${v.win} more!` : v.won === 'tie' ? 'The battle is a tie: 150 each.' : v.won === false ? `${foe} won this battle.` : '', v.lost && !v.down ? `${v.lost} weapon${v.lost > 1 ? 's' : ''} buried.` : '', v.mine && v.won === null ? 'Your fort went down. A new one is going up!' : '', v.froze ? 'You are frozen: no dotted line next throw.' : ''].filter(Boolean).slice(0, 2).join(' '), pts = v.got + (v.win || 0);
  if (v.down) return payCard(v.key, `${you} brought their fort down!`, pts, true, more);
  if (did) return payCard(v.key, `${you} ${did}!`, pts, true, more);
  return payCard(v.key, !v.k ? 'No throw this turn' : v.near ? 'So close!' : 'Missed!', pts, v.won === true, more || 'Next one.');
}
const move = lock => { const [x, y] = PH.aim; PH.send({ type: 'move', n: PH.v.n, from: PH.from, x: +x.toFixed(3), y: +y.toFixed(3), ...(lock ? { lock: 1 } : {}) }); };
function controls(el) {
  const v = PH.v, row = el.querySelector('#lqrow'), kinds = el.querySelector('#lqkinds'), say = el.querySelector('#lqsay'); if (!row) return;
  const set = (box, html, on) => { if (box.dataset.h === html) return; box.dataset.h = html; box.innerHTML = html; box.querySelectorAll('button').forEach(b => (b.onclick = () => on(b))); };
  const words = (stat, on, t) => { const html = `<b class="lqstat${on ? ' in' : ''}">${stat}</b><span>${t}</span>`; if (say.dataset.h !== html) { say.dataset.h = html; say.innerHTML = html; } };
  if (v.phase === 'build') {
    set(row, `${v.mine.length && !v.ok ? '<button class="btn ghost" data-lq="back">Undo</button>' : ''}<button class="btn" data-lq="done" ${v.ok ? 'disabled' : ''}>${v.ok ? 'Ready!' : v.blk ? (v.mine.length ? 'Finish it' : 'Finish it for me') : 'Ready'}</button>`, b => PH.send({ type: b.dataset.lq, n: v.n }));
    return words(v.ok ? '✓ Your fort is ready' : v.blk ? `${v.blk} block${v.blk === 1 ? '' : 's'} left` : 'All blocks up', !v.blk, PH.sel >= 0 ? `Tap another room to swap the ${KNAME(v.arms[PH.sel])}.` : v.blk ? 'Tap a dashed square to add a block. Tap a weapon to move it.' : v.ok ? 'Tap a weapon if you still want to move it.' : 'Tap a weapon to move it, or press Ready.');
  }
  const k = kindAt(v, PH.from);
  if (kinds) set(kinds, [ROOF, ...[0, 1, 2, 3].sort((a, b) => KNAME(v.arms[b]).length - KNAME(v.arms[a]).length)].map(i => { const q = kindAt(v, i), st = i === ROOF ? 'ok' : v.has[i]; return `<button class="btn ghost lqkind${PH.from === i ? ' on' : ''} ${st}" data-lqk="${i}" aria-pressed="${PH.from === i}" ${st !== 'ok' || (v.lock && PH.from !== i) ? 'disabled' : ''}><i class="lqarm" style="--i:${ARMN[q]}"></i><span>${KNAME(q)}${st === 'ok' ? '' : `<small>${st === 'rest' ? 'reloading' : 'buried'}</small>`}</span></button>`; }).join(''), b => { if (PH.v.lock) return; PH.from = +b.dataset.lqk; PH.touched = true; controls(el); drawPad(); move(); });
  set(row, v.lock ? '<button class="btn ghost" data-lq="undo">Take it back</button>' : `<button class="btn" data-lq="lock" data-autolock>Throw${v.two ? ' two' : ''}!</button>`, b => { if (b.dataset.lq === 'undo') PH.send({ type: 'undo', n: PH.v.n }); else move(true); });
  words(v.lock ? '✓ Thrown' : 'Not thrown yet', v.lock, v.lock ? 'Waiting for the others.' : v.cold ? 'Brrr! No dotted line this time.' : PH.touched || v.giant ? WEAPONS[k].how : !v.again ? 'Drag or tap to aim, then press Throw.' : PH.from === ROOF ? 'Your last aim is still loaded. Try a weapon?' : WEAPONS[k].how);
}
const phHand = v => handAt(dec(v.f[v.side]), v.giant ? ROOF : PH.from);
const full = cv => Math.min(150, cv.clientWidth * 0.4);   // this long a drag is full power
// Where things are on the setting-up pad: your fort as big as it fits, with room for two more columns and rows.
function buildBox(v, W0, H0) { const f = dec(v.f), rows = P.h + 4, cu = Math.min((W0 - 16) / (P.w + 2.6), (H0 - 20) / (rows * CH)), x0 = (W0 - (P.w + 2) * cu) / 2; return { f, cu, X: c => (f.side ? W0 - x0 - c * cu : x0 + c * cu), Y: y => H0 - 14 - y * cu }; }
function tapBuild(e, cv) {
  const v = PH.v, b = cv.getBoundingClientRect(), B = buildBox(v, b.width, b.height), all = [...(v.blk ? slots(B.f) : []), ...v.mine], ex = e.clientX - b.left, ey = e.clientY - b.top; let best = null, low = Math.max(30, B.cu * 0.95);
  const room = P.rooms.findIndex(q => Math.abs(B.X(q.c + ROOM / 2) - ex) < B.cu * 1.6 && ey < B.Y(q.r * CH) + 3 && ey > B.Y((q.r + RH) * CH));
  if (room >= 0) { if (PH.sel >= 0 && PH.sel !== room) { PH.send({ type: 'swap', n: v.n, i: PH.sel, j: room }); PH.sel = -1; } else PH.sel = PH.sel === room ? -1 : room; PH.bgKey = ''; controls(cv.closest('#lqpad').parentElement); return drawPad(); }
  for (const [c, r] of all) { const d = Math.hypot(B.X(c + 0.5) - ex, B.Y((r + 0.5) * CH) - ey); if (d < low) { low = d; best = [c, r]; } }
  if (best) PH.send({ type: 'block', n: v.n, c: best[0], r: best[1] });
}
function bind(cv) {
  cv.addEventListener('pointerdown', e => { const v = PH.v; if (!v || (v.phase !== 'build' && (v.lock || v.phase !== 'aim'))) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} PH.down = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', e => {
    const d = PH.down, v = PH.v; if (!d || d.id !== e.pointerId || v.lock || v.phase !== 'aim') return;
    let x = (e.clientX - d.x) / full(cv), y = (d.y - e.clientY) / full(cv); const m = Math.hypot(x, y); if (m < MIN_POWER) return; if (m > 1) { x /= m; y /= m; }
    const first = !PH.touched; PH.touched = true; PH.aim = [x, y]; d.moved = 1; drawPad(); if (first) controls(cv.closest('#lqpad').parentElement);
  });
  const up = e => { const d = PH.down, v = PH.v; if (!d || d.id !== e.pointerId) return; PH.down = null;
    if (v.phase === 'build') { if (e.type === 'pointerup') tapBuild(e, cv); return; }
    if (!d.moved && e.type === 'pointerup') {   // a tap: throw toward that spot, harder the further it is from you
      if (v.lock || v.phase !== 'aim') return;
      const b = cv.getBoundingClientRect(), U = b.width / W, [hx, hy] = phHand(v); let x = (e.clientX - b.left - hx * U) / full(cv), y = (b.bottom - hy * U - e.clientY) / full(cv); const m = Math.hypot(x, y); if (m < MIN_POWER) return; if (m > 1) { x /= m; y /= m; }
      PH.touched = true; PH.aim = [x, y]; d.moved = 1; drawPad(); controls(cv.closest('#lqpad').parentElement);
    }
    if (d.moved && PH.aim && PH.v.phase === 'aim' && !PH.v.lock) move(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
}
function phFace(f) {
  if (!f) return null; if (PH.faces[f] !== undefined) return PH.faces[f]; PH.faces[f] = null;
  if (f[0] === '~') { const im = new Image(); im.onload = () => { PH.faces[f] = im; PH.bgKey = ''; drawPad(); }; im.src = avatarUrl(+f.slice(1)); }
  return null;
}
const write = (x, s, X, Y, px, fill) => { x.font = `800 ${px}px system-ui`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 3.5; x.strokeStyle = INK; x.fillStyle = fill; x.strokeText(s, X, Y); x.fillText(s, X, Y); };
// One person as a round picture in their room.
function head(x, v, m, X, Y, rr, sd) {
  const mine = m.pid === v.me, c = v._cast?.[m.pid] || [], im = phFace(c[0]); x.fillStyle = mine ? '#ffe14d' : '#fff'; x.beginPath(); x.arc(X, Y, rr, 0, 7); x.fill(); x.lineWidth = mine ? 3 : 2; x.strokeStyle = mine ? INK : COLORS[sd]; x.stroke();
  if (im) x.drawImage(im, X - rr * 0.88, Y - rr * 0.88, rr * 1.76, rr * 1.76);
}
// Sky, snow, forts and faces: painted once, and again only when something on them changes.
function padBack(v, W0, H0, dpr) {
  const key = `${v.phase}.${v.kind}.${v.f}.${v.arms}.${v.has}.${W0}x${H0}.${ART.blocks ? 1 : 0}${ART.arms ? 1 : 0}`; if (PH.bgKey === key) return PH.bg;
  const c = PH.bg || document.createElement('canvas'); c.width = Math.round(W0 * dpr); c.height = Math.round(H0 * dpr); const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingQuality = 'high';
  const g = x.createLinearGradient(0, 0, 0, H0); SKY[v.kind].forEach((q, i) => g.addColorStop(i, q)); x.fillStyle = g; x.fillRect(0, 0, W0, H0);
  if (v.phase === 'build') {
    const B = buildBox(v, W0, H0); x.fillStyle = SNOW[v.kind][1]; x.fillRect(0, B.Y(0), W0, H0); paintFort(x, B.f, B.cu, B.X, B.Y, v.arms);
    P.rooms.forEach((q, i) => { const s = KNAME(v.arms[i]); write(x, s, B.X(q.c + ROOM / 2), B.Y((q.r + RH - 0.45) * CH), 13, '#fff'); });
    for (const m of B.f.crew) head(x, v, m, B.X(m.c), B.Y(m.r * CH + 0.75), Math.min(15, B.cu * 0.62), B.f.side);
  } else {
    const U = W0 / W, Y = q => H0 - q * U; field(x, q => q * U, Y, H0, v.kind, v.board);
    for (const f of v.f.map(dec)) { const own = f.side === v.side, arms = own ? v.arms : v.foe; paintFort(x, f, P.u * U, q => worldX(f, q) * U, q => Y(worldY(f, q)), v.giant ? null : arms); for (const m of f.crew) if (!own || m.pid !== v.me) head(x, v, m, worldX(f, m.c) * U, Y(worldY(f, m.r * CH + 1)), 9, f.side); }
  }
  PH.bg = c; PH.bgKey = key; return c;
}
// On the first throw of a match, a finger slides out along your own arrow until you've aimed. Never a second arrow: one that
// is only an example looks like a throw that is ready to go.
function showHow(x, X, Y, dx, dy) {
  const q = (performance.now() % 1900) / 1900, k = ease(clamp(q / 0.6)); x.globalAlpha = q > 0.85 ? (1 - q) / 0.15 : 1;
  x.font = '30px system-ui'; x.textAlign = 'center'; x.textBaseline = 'top'; x.fillText('👆', X + dx * k, Y + dy * k - 2); x.globalAlpha = 1;
}
let padRaf = 0, padAt = 0;   // only the finger moves by itself, 30 pictures a second at most
function padLoop() { if (!padRaf) padRaf = requestAnimationFrame(t => { padRaf = 0; if (document.hidden || t - padAt < 30) return padLoop(); padAt = t; drawPad(); }); }
function padArrow(x, X, Y, l, an, fill) {
  if (l < 8) return; const q = Math.min(l, 13); x.save(); x.translate(X, Y); x.rotate(an); x.beginPath(); x.moveTo(0, -2.5); x.lineTo(l - q, -3.5); x.lineTo(l - q, -9); x.lineTo(l, 0); x.lineTo(l - q, 9); x.lineTo(l - q, 3.5); x.lineTo(0, 2.5); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.fillStyle = fill; x.fill(); x.restore();
}
function drawPad() {
  const v = PH.v, cv = PH.cv; if (!v || (v.phase !== 'aim' && v.phase !== 'build') || !cv?.isConnected) return;
  const W0 = cv.clientWidth, H0 = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2); if (!W0 || !H0) return;
  if (cv.width !== Math.round(W0 * dpr) || cv.height !== Math.round(H0 * dpr)) { cv.width = Math.round(W0 * dpr); cv.height = Math.round(H0 * dpr); }
  const x = cv.getContext('2d'), light = v.kind === 'day'; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(padBack(v, W0, H0, dpr), 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (v.phase === 'build') {
    const B = buildBox(v, W0, H0), sq = (c, r, fill, line, dash) => { const s = B.cu - 5, X = Math.min(B.X(c), B.X(c + 1)) + 2.5, Y = B.Y((r + 1) * CH) + 2; x.beginPath(); x.roundRect(X, Y, s, B.cu * CH - 4, 5); if (fill) { x.fillStyle = fill; x.fill(); } x.setLineDash(dash ? [5, 4] : []); x.lineWidth = 2.5; x.strokeStyle = line; x.stroke(); x.setLineDash([]); };
    if (v.blk) for (const [c, r] of slots(B.f)) { sq(c, r, '#ffe14d3d', light ? '#a85b00' : '#ffe14d', true); const X = B.X(c + 0.5), Y = B.Y((r + 0.5) * CH), k = Math.min(6, B.cu * 0.2); x.fillStyle = light ? '#7a3f00' : '#ffe14d'; x.fillRect(X - k, Y - 1.5, k * 2, 3); x.fillRect(X - 1.5, Y - k, 3, k * 2); }
    for (const [c, r] of v.mine) sq(c, r, '', '#ffe14d');
    if (PH.sel >= 0) { const q = P.rooms[PH.sel], X = Math.min(B.X(q.c), B.X(q.c + ROOM)), Y = B.Y((q.r + RH) * CH); x.lineWidth = 4; x.strokeStyle = '#ffe14d'; x.beginPath(); x.roundRect(X, Y, ROOM * B.cu, RH * CH * B.cu, 6); x.stroke(); } return;
  }
  const U = W0 / W, [hx, hy] = phHand(v), X = hx * U, PY = q => H0 - q * U, Y = PY(hy), k = kindAt(v, PH.from);
  if (v.board.ring) { const q = v.board.ring; ringOn(x, q, U, q.x * U, PY(q.y), 0); }
  if (v.last && !v.lock) { const lx = Math.max(18, Math.min(W0 - 18, (v.last[0] / 10) * U)), ly = Math.max(24, Math.min(H0 - 10, PY(v.last[1] / 10))); for (const [lw, c] of [[7, INK], [3.5, '#ffb27a']]) { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(lx - 5, ly - 5); x.lineTo(lx + 5, ly + 5); x.moveTo(lx + 5, ly - 5); x.lineTo(lx - 5, ly + 5); x.stroke(); } write(x, 'last', lx, ly - 15, 12, '#ffb27a'); }
  if (PH.aim) {
    const [dx, dy] = PH.aim, L = 24 + Math.hypot(dx, dy) * 46, an = Math.atan2(-dy, dx);
    if (!v.cold) for (const [px, py] of preview([hx, hy], dx, dy, k, v.board)) { x.beginPath(); x.arc(px * U, PY(py), 3.4, 0, 7); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(px * U, PY(py), 2.2, 0, 7); x.fillStyle = '#ffe14d'; x.fill(); }
    head(x, v, { pid: v.me }, X, Y + 9, 9, v.side); padArrow(x, X, Y, L, an, v.cold ? '#9be8ff' : '#ff5f57'); ballOn(x, k, X, Y, v.giant ? 13 : 7.5, k === 'drill' ? an : 0); write(x, `Power ${Math.round(Math.hypot(dx, dy) * 100)}%`, W0 / 2, H0 - 12, 14, '#ffe14d');
    if (!PH.touched && !v.lock && !v.again) { showHow(x, X, Y, Math.cos(an) * L, Math.sin(an) * L); padLoop(); }
  }
  if (v.cold) { const g = x.createRadialGradient(W0 / 2, H0 / 2, H0 * 0.35, W0 / 2, H0 / 2, W0 * 0.62); g.addColorStop(0, '#c8f3ff00'); g.addColorStop(1, '#c8f3ffee'); x.fillStyle = g; x.fillRect(0, 0, W0, H0); }
}

// The highlight reel (js/reel.js): the throw that brought the most down, and a fort that went in one.
export function reelPicks(s) { return (s.reel || []).filter(Boolean); }
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'down' ? quote({ kick: 'And down it came', text: `${KNAME(x.k)} brought the whole fort down`, by: [N(x.pid)], byLine: 'Thrown by', crowd: x.who.map(N), mood: 'sad', foot: `${x.got} points` })
    : quote({ kick: 'The biggest crash of the game', text: `${x.n} blocks in one throw`, by: [N(x.pid)], byLine: 'Thrown by', foot: `${x.got} points`, end: 'cheer' }));
}
