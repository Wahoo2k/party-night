// Lob Squad (21 Dec; admin-linked TVs only; rebuilt 30 Dec): two teams, two big snow forts, everybody inside. First you
// all add ice blocks to your fort on your phones, then everyone throws at once and the TV shows both forts come down.
// Knock out the bottom and the top falls. Two matches of four throws. Nobody is ever out: lose your floor and you drop to
// the next one and keep throwing.
//   31 Dec (Tom said yes to these three): a hidden crown, avalanches, and one giant snowball each at the end.
//   Crown: every room has a chest, one of them holds the team's crown, and anybody on the team can move it while building.
//   People change rooms between throws but chests never move, so a chest that opens empty is a clue, and piling blocks round
//   the wrong room is a bluff. Whoever opens the right one gets 300. A crown nobody found is shown at the end of the match.
//   Avalanche: two teammates landing on the same spot in the same turn. The second one brings a lot more down and both score it.
//   Giant snowball: the very last throw. Fresh forts, no chests; each team aims one ball together (the average of its
//   players' aims, bots only if no person aimed) and shares out what it knocks down. It took the place of double points.
//   (Tom, 29 Dec: "more of the style I was thinking" about forts you build with a crew inside; then picked two big team
//   forts. The wind went with it: "I didn't even notice wind being displayed or a factor", 22 Dec.)
//   10 a block you knock loose, falling ones too; 50 for each person hit or dropped; an Ice Ball pays 100 a person.
//   A team's score is what its players scored, so both sides always get the same number of throws and blocks: a team that
//   is one short shares out the spare blocks, and one of them throws two.
//   Between throws everybody runs to another room, so the same aim again seldom works twice (that was the wind's job).
//   Your aim carries over from throw to throw, and if you don't press Throw it goes by itself when the time is up, so
//   nobody ever loses a turn (Tom, 22 Dec: a leftover arrow looked ready to go and nothing was thrown).
//   Frozen: you still throw next time, but without the dotted line that shows the first half of the shot.
// The TV works a whole turn out in one go (lob-sim.js) and then plays it, so phone delay never matters.
// Art: Blender stills (tools/clips/snow.py, tools/clips/snowfort.py), drawn on one <canvas> that is kept across redraws.
import { esc, payCard, nameList } from '../ui.js';
import { quote } from '../reel.js';
import { nth } from './say.js';
import { avatarUrl } from '../avatars.js';
import { W, GROUND, CH, ROOM, RH, THROWS, KINDS, PTS, plan, build, has, slots, add, remove, pickSlot, crew, swap, hit, handOf, giantHand, chestAt, GIANT, worldX, worldY, preview, volley, copy, enc, dec, rng } from './lob-sim.js';
export const REV = '2026-12-31-crown';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=lob]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/lob.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'lob'; document.head.append(l); }

export const meta = {
  id: 'lob',
  teams: true,   // players choose their side on the join screen
  name: 'Lob Squad',
  min: 3,
  max: 12,
  kids: true,
  blurb: 'Two teams, two snow forts. Hide your crown, then knock theirs down.',
};
export const CAST = true;   // phones get everyone's character and colour

export const TURNS = 4;     // throws in each match
export const HILLS = {
  day: { name: 'Sunny Side', icon: '⛄', how: 'Hide your crown, build your fort, then knock theirs down!' },
  dusk: { name: 'After Dark', icon: '🌙', how: 'New forts, new hiding place. Same grudge.' },
};
export const PLAN = ['day', 'dusk'], SHORT_PLAN = ['day'];
export const TIMES = { firstIntro: 7000, intro: 5000, firstBuild: 38000, build: 25000, built: 4000, firstAim: 30000, aim: 18000, giant: 25000, allIn: 700, lead: 2300, after: 2300, result: 4800 };
export const MIN_POWER = 0.12;
export const TEAMS = ['Team Sun', 'Team Moon'], COLORS = ['#ff8a3d', '#7d6bf2'];
export const TIMESUP_CLIP = [];       // no Time's up clip: the throws start right then

const T = s => s.teamNames || TEAMS;
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const kindOf = s => s.plan[Math.min(s.rd, s.rounds - 1)];
const turnNo = s => s.rd * TURNS + s.turn;
const isFinal = s => s.rd === s.rounds - 1 && s.turn >= TURNS - 1;
const side = (s, t) => s.players.filter(p => s.teamOf[p.pid] === t);
const big = s => Math.max(side(s, 0).length, side(s, 1).length);
const teamScore = (s, t) => side(s, t).reduce((n, p) => n + s.scores[p.pid], 0);
const forts = s => s.f.map(dec), keep = (s, F) => { s.f = F.map(enc); };
const crownTurn = s => !isFinal(s);   // no crown on the giant snowball's fresh forts
export const left = f => (f.full ? Math.round((100 * f.cells.size) / f.full) : 100);

// Where the aim starts until a player has aimed in this match: up and over, into the dip between the forts. It throws a
// real snowball, so nobody is left out, but it pays nothing to somebody who isn't aiming.
export function startAim(s, pid) {
  const F = forts(s), t = s.teamOf[pid], [hx, hy] = isFinal(s) ? giantHand(F[t]) : handOf(F[t], pid), dir = t ? -1 : 1, a = 0.9; let best = null, low = Infinity;
  for (let p = 0.25; p < 0.8; p += 0.01) { const vy = Math.sin(a) * p * 56, d = (vy + Math.sqrt(vy * vy + 60 * (hy - GROUND))) / 30, off = Math.abs(hx + dir * Math.cos(a) * p * 56 * d - 50); if (off < low) { low = off; best = { k: isFinal(s) ? 'giant' : 'splat', dx: +(Math.cos(a) * p * dir).toFixed(3), dy: +(Math.sin(a) * p).toFixed(3) }; } }
  return best;
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'lob', players: players.map(p => ({ pid: p.pid, name: p.name })), rd: 0, turn: 0, round: 0, scores: {}, stat: {}, seed: Math.floor(rnd() * 100000) };
  s.plan = opts.short ? [...SHORT_PLAN] : [...PLAN]; s.rounds = s.plan.length;
  s.teamNames = Array.isArray(opts?.teamNames) && opts.teamNames.length === 2 ? opts.teamNames.map((n, i) => String(n || TEAMS[i]).slice(0, 18)) : null;
  // The sides picked on the phones, evened out to within one: the last to sit down (bots first) cross over.
  const pick = pid => opts?.teams?.[pid]; s.teamOf = {};
  if (players.every(p => pick(p.pid) === 0 || pick(p.pid) === 1)) players.forEach(p => { s.teamOf[p.pid] = pick(p.pid); });
  else { const l = players.map(p => p.pid); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } l.forEach((pid, i) => { s.teamOf[pid] = i % 2; }); }
  for (;;) { const n = [0, 1].map(t => side(s, t)), t = n[0].length > n[1].length ? 0 : 1; if (n[t].length - n[1 - t].length < 2) break; const l = [...n[t]].reverse(); s.teamOf[(l.find(p => String(p.pid).startsWith('bot-')) || l[0]).pid] = 1 - t; }
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); });
  s.mv = {}; s.own = {}; s.lock = {}; s.cold = {}; s.last = {}; s.go = null; s.res = null;
  intro(s, Date.now());
  return s;
}
const stat0 = () => ({ blocks: 0, people: 0, froze: 0, got: 0, best: 0, crown: 0, slide: 0 });
function intro(s, now) {
  s.phase = 'site'; s.round++;   // never 'intro': the shell's Ready screen has that name, and phones would show Start again
  s.turn = 0; s.deadline = now + (s.rd ? TIMES.intro : TIMES.firstIntro);
  s.last = {}; s.mv = {}; s.own = {}; s.lock = {}; s.cold = {}; s.go = null; s.was = null; s.res = null; s.blk = {}; s.mine = {}; s.gone = [0, 0];
  const r = rng(s.seed + s.rd * 7), n = big(s);
  keep(s, [0, 1].map(t => { const f = build(n, t); crew(f, side(s, t).map(p => p.pid).sort((a, b) => (a < b ? -1 : 1)).map(pid => [r(), pid]).sort((a, b) => a[0] - b[0]).map(q => q[1])); return f; }));
  s.crown = [0, 1].map(() => Math.floor(r() * n)); s.base = null;   // it starts somewhere, so a team that forgets still has one hidden
  // Both forts get the same number of extra blocks, however many there are to place them.
  for (const t of [0, 1]) { const l = side(s, t), all = plan(n).per * n; l.forEach((p, i) => { s.blk[p.pid] = Math.floor(all / l.length) + (i < all % l.length ? 1 : 0); s.mine[p.pid] = []; }); }
}
function building(s, now) { s.phase = 'build'; s.round++; s.deadline = now + (s.rd ? TIMES.build : TIMES.firstBuild); }
function aim(s, now) {
  if (s.phase === 'build') {   // blocks nobody placed go up by themselves
    const F = forts(s), r = rng(s.seed + s.rd * 11 + 3); s.players.forEach(p => { while (s.blk[p.pid] > 0) { const f = F[s.teamOf[p.pid]], q = pickSlot(f, r); if (q) add(f, q[0], q[1]); s.blk[p.pid]--; } });
    F.forEach(f => { f.full = f.cells.size; }); keep(s, F); s.base = [...s.f];
  }
  if (isFinal(s)) {   // the giant snowball: both forts as they were built, everybody back in a room, no chests
    keep(s, s.base.map((q, t) => { const f = dec(q); f.crew = []; f.box = []; crew(f, side(s, t).map(p => p.pid)); return f; })); s.own = {}; s.cold = {}; s.last = {};
  } else if (s.phase !== 'build') { const F = forts(s), r = rng(s.seed * 3 + turnNo(s)); F.forEach(f => swap(f, r)); keep(s, F); }
  s.phase = 'aim'; s.round++; s.lock = {};
  // A side with fewer people throws just as many snowballs: somebody different throws two each turn.
  s.two = {}; const n = big(s); if (!isFinal(s)) for (const t of [0, 1]) { const l = side(s, t); for (let i = l.length; l.length && i < n; i++) { const p = l[(turnNo(s) + i) % l.length].pid; s.two[p] = Math.min(2, (s.two[p] || 0) + 1); } }
  s.mv = Object.fromEntries(s.players.map(p => [p.pid, s.own[p.pid] ? s.mv[p.pid] : startAim(s, p.pid)])); s.start = { ...s.mv };   // last throw's aim, ready to go again
  s.deadline = now + (isFinal(s) ? TIMES.giant : turnNo(s) === 0 ? TIMES.firstAim : TIMES.aim);
}
// Where a team's giant snowball is pointed: the average of everybody who has aimed it. Bots count only if no person has.
const bot = pid => String(pid).startsWith('bot-');
export function teamAim(s, t) {
  const l = side(s, t).map(p => p.pid), own = l.filter(p => s.own[p]), who = own.some(p => !bot(p)) ? own.filter(p => !bot(p)) : own, use = who.length ? who : l.slice(0, 1);
  return { dx: use.reduce((n, p) => n + s.mv[p].dx, 0) / use.length, dy: use.reduce((n, p) => n + s.mv[p].dy, 0) / use.length, n: who.length };
}
// Every throw at once, worked out whole; the TV then plays them (lead: 3, 2, 1).
function go(s, now) {
  const F = forts(s), list = []; s.was = [...s.f];
  if (isFinal(s)) { for (const t of [0, 1]) if (side(s, t).length) { const a = teamAim(s, t); list.push({ pid: '', side: t, k: 'giant', dx: a.dx, dy: a.dy, at: 0 }); } }
  else s.players.forEach(p => { const m = s.mv[p.pid]; if (m) for (let i = 0; i <= (s.two[p.pid] || 0); i++) list.push({ pid: p.pid, side: s.teamOf[p.pid], k: m.k, dx: m.dx * (1 - i * 0.06), dy: m.dy * (1 - i * 0.06), at: i * 0.4 }); });
  if (crownTurn(s)) F.forEach((f, t) => { if (!s.gone[t]) f.crown = s.crown[t]; });
  s.go = volley(F, list); keep(s, F);
  s.phase = 'go'; s.round++; s.deadline = now + TIMES.lead + s.go.ms + TIMES.after;
}
function score(s, now) {
  const rows = {}, G = isFinal(s) ? [0, 1].map(() => ({ n: 0, who: [], got: 0 })) : null; s.cold = {}; s.giants = G;
  s.players.forEach(p => { rows[p.pid] = { pid: p.pid, k: s.mv[p.pid]?.k || '', n: 0, who: [], ice: [], by: [], down: false, near: false, got: 0 }; });
  for (const b of s.go.bangs) {
    const q = s.go.shots[b.i];
    if (G) {   // the team's own: counted whole here, shared out below
      const g = G[q.side], hit = new Set([...b.bonk, ...b.fell]); g.n += b.n; g.got += b.n * PTS.block + hit.size * PTS.person; if (b.side !== undefined) g.near = 1;
      for (const v of hit) { if (!g.who.includes(v)) g.who.push(v); if (rows[v]) { rows[v].giant = 1; if (b.fell.includes(v)) rows[v].down = true; } } continue;
    }
    if (b.crown !== undefined) { s.gone[b.side] = 1; if (rows[q.pid]) { rows[q.pid].crown = 1; rows[q.pid].got += PTS.crown; s.stat[q.pid].crown++; } }
    const pal = b.pal === undefined ? '' : s.go.shots[b.pal].pid;
    for (const pid of pal && pal !== q.pid ? [q.pid, pal] : [q.pid]) {   // both halves of an avalanche score all of it
      const me = rows[pid]; if (!me) continue; me.n += b.n; me.got += b.n * PTS.block; s.stat[pid].blocks += b.n; if (b.side !== undefined) me.near = true;
      if (pal) { me.pal = pid === pal ? q.pid : pal; s.stat[pid].slide++; }
      for (const v of new Set([...b.bonk, ...b.fell])) {
        const cold = q.k === 'ice' && b.bonk.includes(v); me.got += cold ? PTS.ice : PTS.person; if (!me.who.includes(v)) me.who.push(v); s.stat[pid].people++;
        if (b.fell.includes(v) && rows[v]) rows[v].down = true; if (!rows[v]) continue; if (!rows[v].by.includes(pid)) { rows[v].by.push(pid); s.stat[v].got++; }
        if (cold) { if (!rows[v].ice.includes(pid)) rows[v].ice.push(pid); s.cold[v] = 1; s.stat[pid].froze++; }
      }
    }
  }
  if (G) G.forEach((g, t) => { const l = side(s, t), each = l.length ? Math.round(g.got / l.length / 5) * 5 : 0; l.forEach(p => { Object.assign(rows[p.pid], { k: 'giant', n: g.n, who: [...g.who], near: !!g.near, got: each }); }); });
  for (const q of s.go.shots) s.last[q.pid] ||= null; for (const q of [...s.go.shots].reverse()) s.last[q.pid] = q.pts.slice(-2);
  for (const r of Object.values(rows)) { s.scores[r.pid] += r.got; s.stat[r.pid].best = Math.max(s.stat[r.pid].best, r.got); if (!G && r.n > 5) (s.reel ||= []).push({ kind: 'blocks', pid: r.pid, n: r.n, got: r.got }); if (!G && r.who.length > 1) (s.reel ||= []).push({ kind: 'people', pid: r.pid, who: r.who, got: r.got }); }
  if (s.reel) { const best = (k, by) => s.reel.filter(q => q.kind === k).sort(by)[0]; s.reel = [best('people', (a, b) => b.who.length - a.who.length || b.got - a.got), best('blocks', (a, b) => b.n - a.n)].filter(Boolean); }   // only the best of each is kept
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
  if (s.phase === 'site') building(s, now);
  else if (s.phase === 'build') aim(s, now);
  else if (s.phase === 'aim') go(s, now);
  else if (s.phase === 'go') score(s, now);
  else if (s.phase === 'result') nextTurn(s, now);
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

// Building: { type: 'block', n: the match, c, r } adds a block there, or takes back your own; 'back' takes back your last
// one; 'fill' puts the rest up for you; 'crown' with i hides
// your team's crown in room i's chest.
function lay(s, pid, a, now) {
  if (s.phase !== 'build' || a.n !== s.rd || s.blk[pid] === undefined) return;
  if (a.type === 'crown') { const f = dec(s.f[s.teamOf[pid]]); if (f.box.includes(a.i)) { s.crown[s.teamOf[pid]] = a.i; if (Object.values(s.blk).every(n => !n)) s.deadline = Math.max(s.deadline, now + TIMES.built); } return; }
  const t = s.teamOf[pid], f = dec(s.f[t]), mine = s.mine[pid], at = (c, r) => mine.findIndex(q => q[0] === c && q[1] === r);
  const back = i => { if (i >= 0 && remove(f, ...mine[i])) { mine.splice(i, 1); s.blk[pid]++; return true; } return false; };
  if (a.type === 'back') { for (let i = mine.length - 1; i >= 0 && !back(i); i--); }
  else if (a.type === 'fill') while (s.blk[pid] > 0) { const q = pickSlot(f, Math.random); s.blk[pid]--; if (q) { add(f, ...q); mine.push(q); } }
  else if (Number.isInteger(a.c) && Number.isInteger(a.r) && !back(at(a.c, a.r)) && s.blk[pid] > 0 && add(f, a.c, a.r)) { mine.push([a.c, a.r]); s.blk[pid]--; }
  s.f[t] = enc(f); if (Object.values(s.blk).every(n => !n)) s.deadline = Math.min(s.deadline, now + TIMES.built);
}
// A phone's throw: { type: 'move', n: the turn it is for, k: which snowball, x, y (y up; length 1 is full power), lock }.
// Whatever a player's aim is when the time runs out gets thrown, locked in or not.
function setMove(s, pid, a) {
  if (s.phase !== 'aim' || s.scores[pid] === undefined || s.lock[pid] || a.n !== turnNo(s) || (!isFinal(s) && !KINDS.includes(a.k))) return false;
  let x = Number(a.x), y = Number(a.y); if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const m = Math.hypot(x, y); if (m < MIN_POWER) return false; if (m > 1) { x /= m; y /= m; }
  s.mv[pid] = { k: isFinal(s) ? 'giant' : a.k, dx: x, dy: y }; s.own[pid] = 1; return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'block' || a?.type === 'back' || a?.type === 'fill' || a?.type === 'crown') { lay(s, pid, a, now); return s; }
  if (a?.type === 'undo' && s.phase === 'aim' && a.n === turnNo(s) && s.lock[pid]) { delete s.lock[pid]; return s; }
  if (a?.type !== 'move' || !setMove(s, pid, a)) return s;
  if (a.lock) { s.lock[pid] = 1; if (s.players.every(p => s.lock[p.pid])) s.deadline = Math.min(s.deadline, now + TIMES.allIn); }
  return s;
}
// Aim that isn't locked in yet changes nothing anybody can see, so it skips the full update. (The giant snowball is the
// team's: they all see it turn.)
export function liveAct(s, pid, a) { if (a?.type !== 'move' || a.lock || isFinal(s)) return false; setMove(s, pid, a); return true; }

export function endAwards(s) {
  if (turnNo(s) < 2) return [];
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[r[0].pid][k]; return n >= min && s.stat[r[1].pid][k] < n ? [r[0].name, n] : null; };
  const pts = [...s.players].sort((a, b) => s.scores[b.pid] - s.scores[a.pid]); if (s.scores[pts[0].pid] > s.scores[pts[1].pid]) out.push(['🎯 Best Arm', pts[0].name, `scored ${s.scores[pts[0].pid]} on their own`]);
  let t; if ((t = top('blocks', 12))) out.push(['🧱 Demolition Crew', t[0], `knocked out ${t[1]} blocks`]);
  if ((t = top('crown', 1))) out.push(['👑 Crown Hunter', t[0], `found ${t[1] > 1 ? `${t[1]} hidden crowns` : 'a hidden crown'}`]);
  if ((t = top('froze', 2))) out.push(['🧊 Ice Cold', t[0], `froze people ${t[1]} times`]);
  if ((t = top('got', 4))) out.push(['⛄ Snow Magnet', t[0], `got hit ${t[1]} times and kept throwing`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  day: ['Two teams, two snow forts, two hidden crowns. Hide yours well.'],
  dusk: ['New forts, new hiding place. Same grudge.'],
  build: ['Build it like somebody is about to knock it down. Somebody is.'],
  aim: ['Pick your spot.', 'Hit it low and the top comes down too.', 'Same aim, or something braver?', 'Line it up.', 'Aim for a wall. Or a person. I am not your coach.'],
  last: ['Fresh forts. One giant snowball each. Aim it together.'],
  crown: ['They found the crown!', 'So that is where it was.', 'Crown down! Somebody hid that very badly.'],
  slide: ['Avalanche!', 'Two on one spot, and down it all comes.'],
  giant: ['That was a very large snowball.'],
  go: ['Three, two, one, throw!', 'Snowballs away!', 'Heads down!', 'Incoming!'],
  many: ['That fort is mostly a memory now.', 'Somebody is going to need a bigger shovel.', 'I hope nobody left their lunch in there.'],
  one: ['There goes a wall.', 'That one was holding something up.', 'It was a nice fort while it lasted.'],
  none: ['Not one block. The forts are very relieved.', 'Lovely throws. Shame about the aim.', 'The snow between the forts took all of those.'],
};
const mood = s => { const n = (s.res || []).reduce((q, r) => q + r.n, 0); return n >= s.players.length * 5 ? 'many' : n ? 'one' : 'none'; };
const winners = s => { const a = teamScore(s, 0), b = teamScore(s, 1); return a === b ? [0, 1] : a > b ? [0] : [1]; };
const winText = s => { const w = winners(s); return w.length > 1 ? `${T(s)[0]} and ${T(s)[1]} tie!` : `${T(s)[w[0]]} wins!`; };
export function narration(s) {
  if (s.phase === 'site') return SAY[kindOf(s)][0];
  if (s.phase === 'build') return s.rd ? '' : SAY.build[0];
  if (s.phase === 'aim') return isFinal(s) ? SAY.last[0] : nth(SAY.aim, turnNo(s));
  if (s.phase === 'go') return nth(SAY.go, turnNo(s));
  if (s.phase === 'result') return s.giants?.some(g => g.n) ? SAY.giant[0] : nth(SAY[(s.res || []).some(r => r.crown) ? 'crown' : (s.res || []).some(r => r.pal) ? 'slide' : mood(s)], turnNo(s));
  if (s.phase === 'over') return winners(s).length > 1 ? "It's a tie!" : 'We have a snowball champion!';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') { const f = HILLS[kindOf(s)]; return { sound: 'join', wait: 300, title: f.name, sub: s.rounds > 1 ? `${f.icon} Match ${s.rd + 1} of ${s.rounds}` : f.icon }; }
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'result') return { sound: 'points', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Everybody inside for cocoa!', sub: winText(s), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) {
  if (v.phase !== 'result') return [];
  return v.res.flatMap(r => (r.who.length > 1 || r.n > 9 || r.crown ? [[r.name, 'wow', 1]] : r.got ? [[r.name, 'happy', 0]] : r.by.length ? [[r.name, 'sad', 0]] : []));
}

// ---------- bots ----------
// Building: a block at a time. Throwing: try some throws in the head, keep the best, then throw it with an unsteady hand
// (unsteadier when frozen).
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'build') { const q = v.blk ? pickSlot(dec(v.f), rnd) : null; return q ? { type: 'block', n: v.n, c: q[0], r: q[1] } : null; }
  if (v.phase !== 'aim' || v.lock) return null;
  if (v.giant) {   // one snowball for the whole team: bots agree on a middling arc, so their average is still a throw
    const F = v.f.map(dec), dir = v.side ? -1 : 1; let best = [0.5, 0.7], top = 0;
    for (let i = 0; i < 16; i++) { const a = 0.35 + rnd() * 0.3, p = 0.4 + rnd() * 0.6, g = volley(F.map(copy), [{ pid: '', side: v.side, k: 'giant', dx: Math.cos(a) * p * dir, dy: Math.sin(a) * p, at: 0 }]), pts = g.bangs.reduce((n, b) => n + b.n + b.bonk.length * 5, 0) + rnd() * 25; if (pts > top) { top = pts; best = [a, p]; } }
    return { type: 'move', n: v.n, k: 'splat', x: Math.cos(best[0]) * best[1] * dir, y: Math.sin(best[0]) * best[1], lock: 1 };
  }
  const F = v.f.map(dec), dir = v.side ? -1 : 1, k = KINDS[Math.floor(rnd() * KINDS.length)]; let best = [0.9, 0.7], top = 0;
  for (let i = 0; i < 24; i++) {
    const a = 0.15 + rnd() * 1.15, p = 0.45 + rnd() * 0.55, g = volley(F.map(copy), [{ pid: v.me, side: v.side, k, dx: Math.cos(a) * p * dir, dy: Math.sin(a) * p, at: 0 }]);
    const pts = g.bangs.reduce((n, b) => n + b.n * PTS.block + new Set([...b.bonk, ...b.fell]).size * PTS.person + (b.open?.length || 0) * (PTS.crown / Math.max(1, F[1 - v.side].box.length)), 0) + rnd() * 30; if (pts > top) { top = pts; best = [a, p]; }
  }
  const shake = v.cold ? 0.34 : 0.2, a = best[0] + (rnd() + rnd() - 1) * shake, p = Math.max(0.25, Math.min(1, best[1] + (rnd() + rnd() - 1) * shake * 0.7));
  return { type: 'move', n: v.n, k, x: Math.cos(a) * p * dir, y: Math.sin(a) * p, lock: 1 };
}

// ---------- views ----------
export function tvView(s) {
  const f = HILLS[kindOf(s)], F = s.phase === 'over' ? null : forts(s);
  return {
    phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: turnNo(s), kind: kindOf(s), name: f.name, how: f.how, final: isFinal(s), seed: s.seed,
    teams: [0, 1].map(t => ({ name: T(s)[t], members: side(s, t).map(p => p.name), score: teamScore(s, t) })),
    f: s.phase === 'go' ? s.was : s.f, left: s.phase === 'site' || s.phase === 'build' ? [100, 100] : F ? (s.phase === 'go' ? s.was.map(dec) : F).map(left) : [0, 0],
    floor: s.players.map(p => ({ pid: p.pid, name: p.name, t: s.teamOf[p.pid], ...((s.phase === 'aim' || s.phase === 'result') && s.cold[p.pid] ? { cold: 1 } : {}), ...((s.phase === 'aim' && s.lock[p.pid]) || (s.phase === 'build' && !s.blk[p.pid]) ? { in: 1 } : {}) })),
    crowns: s.gone.map(n => (s.rd >= s.rounds || isFinal(s) ? -1 : n ? 0 : 1)), ...(isFinal(s) ? { giant: 1, ...(s.phase === 'result' ? { giants: s.giants.map(g => ({ ...g, who: g.who.map(q => nameOf(s, q)) })) } : {}) } : {}),
    ...(s.phase === 'result' && !isFinal(s) && s.turn === TURNS - (s.rd === s.rounds - 1 ? 2 : 1) ? { safe: s.gone.map((n, t) => (n ? -1 : s.crown[t])) } : {}),
    go: s.phase === 'go' ? s.go : null,
    res: s.phase === 'result' ? s.res.map(r => ({ ...r, name: nameOf(s, r.pid), who: r.who.map(q => nameOf(s, q)), by: r.by.map(q => nameOf(s, q)), ...(r.pal ? { pal: nameOf(s, r.pal) } : {}) })) : null,
    ...(s.phase === 'over' ? { win: winText(s), top: [...s.players].map(p => ({ name: p.name, n: s.scores[p.pid] })).sort((a, b) => b.n - a.n).slice(0, 3) } : {}),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const f = HILLS[kindOf(s)], t = s.teamOf[pid], v = { phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: s.phase === 'build' ? s.rd : turnNo(s), kind: kindOf(s), final: isFinal(s), score: s.scores[pid], me: pid, side: t, team: T(s)[t], key: s.seed + '.' + turnNo(s) };
  if (s.phase === 'site') Object.assign(v, { name: f.name, icon: f.icon, how: f.how, mates: side(s, t).filter(p => p.pid !== pid).map(p => p.name) });
  if (s.phase === 'build') Object.assign(v, { f: s.f[t], crown: s.crown[t], blk: s.blk[pid], mine: s.mine[pid], ...(s.blk[pid] ? {} : { wait: Object.values(s.blk).filter(Boolean).length }) });
  if (s.phase === 'aim') { const m = s.mv[pid]; Object.assign(v, { f: s.f, ...(isFinal(s) ? { giant: 1, tug: (a => [+a.dx.toFixed(3), +a.dy.toFixed(3), a.n])(teamAim(s, t)), of1: side(s, t).length } : { ...(s.gone[t] ? {} : { crown: s.crown[t] }), mates: side(s, t).filter(p => p.pid !== pid && s.lock[p.pid]).map(p => [p.pid, +s.mv[p.pid].dx.toFixed(2), +s.mv[p.pid].dy.toFixed(2)]) }), two: s.two[pid] || 0, cold: !!s.cold[pid], lock: !!s.lock[pid], ...(s.lock[pid] ? { mv: [m.k, +m.dx.toFixed(3), +m.dy.toFixed(3)] } : {}), ...(s.last[pid] && !s.cold[pid] ? { last: s.last[pid] } : {}), start: [s.start[pid].k, +s.start[pid].dx.toFixed(3), +s.start[pid].dy.toFixed(3)], ...(s.own[pid] && s.turn ? { again: 1 } : {}) }); }
  if (s.phase === 'go') { if (isFinal(s)) v.giant = 1; v.did = isFinal(s) || s.go.shots.some(q => q.pid === pid) ? s.mv[pid].k : ''; if (!s.lock[pid]) v.auto = 1; }
  if (s.phase === 'result') { const r = s.res.find(q => q.pid === pid), nm = l => l.map(q => nameOf(s, q)); Object.assign(v, r ? { k: r.k, blocks: r.n, who: nm(r.who), by: nm(r.by), ice: nm(r.ice), down: r.down, near: r.near, got: r.got, ...(r.crown ? { crown: 1 } : {}), ...(r.pal ? { pal: nameOf(s, r.pal) } : {}), ...(r.giant ? { giant: 1 } : {}), ...(s.go.bangs.some(b => b.crown !== undefined && b.side === t) ? { lost: 1 } : {}) } : { k: '', blocks: 0, who: [], by: [], ice: [], got: 0 }); v.lastThrow = isFinal(s); }
  if (s.phase === 'over') { const w = winners(s); v.won = w.includes(t); v.place = v.won ? 1 : 2; v.tied = w.length > 1; v.winLine = winText(s); v.stat = s.stat[pid]; }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'site') return { wait: true, calm: true };
  if (v.phase === 'build') return v.blk ? { now: 'Hide the crown and add blocks.' } : { wait: true, now: 'All your blocks are up.' };
  if (v.phase === 'aim') return v.lock ? { wait: true, now: 'Thrown. Waiting for the others.' } : { now: v.giant ? 'Aim the giant snowball together.' : 'Aim, then press Throw.' };
  if (v.phase === 'go' || v.phase === 'result') return { wait: true, calm: true };
  return null;
}

// ---------- the TV ----------
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, fx: [], done: new Set(), shake: 0, F: [], b: 0 };
// The story of the turn in one line: the best thing that happened.
export function headline(v) {
  if (v.phase === 'site') return v.how;
  if (v.phase === 'build') return 'Hide your crown and add blocks!';
  if (v.phase === 'aim') return v.final ? 'One giant snowball each. Aim it together!' : v.n === 0 ? 'Aim on your phone!' : 'Take aim!';
  if (v.phase === 'go') return v.giant ? 'Here they come!' : 'Everybody throw!';
  if (v.giants) { const t = v.giants[0].got >= v.giants[1].got ? 0 : 1, g = v.giants[t]; return g.got ? `${v.teams[t].name} knocked out ${g.n} blocks${g.who.length ? ` and got ${g.who.length} ${g.who.length > 1 ? 'people' : 'person'}` : ''}!` : 'Both giants missed!'; }
  const r = v.res || [], a = [...r].sort((p, q) => q.got - p.got)[0];
  const c = r.find(q => q.crown); if (c) return `${c.name} found the crown!`;
  if (!a?.got) return 'Everybody missed!';
  if (a.pal) return `Avalanche! ${a.name} and ${a.pal} hit the same spot!`;
  if (a.who.length > 2) return `${a.name} got ${a.who.length} people!`;
  if (a.n > 7) return `${a.name} knocked out ${a.n} blocks!`;
  if (a.who.length) return a.ice?.length || a.k !== 'ice' ? `${a.name} got ${nameList(a.who)}!` : `${a.name} froze ${nameList(a.who)}!`;
  return `${a.name} knocked out ${a.n} block${a.n === 1 ? '' : 's'}!`;
}
const teamHtml = (v, t) => `<div class="lqteam t${t}"><b>${v.crowns[t] < 0 ? '' : `<i class="lqcrown${v.crowns[t] ? '' : ' lost'}"></i>`}${esc(v.teams[t].name)}</b><span class="lqbar"><i style="width:${v.left[t]}%"></i><em>${v.left[t]}%</em></span><strong>${v.teams[t].score}<small> points</small></strong></div>`;
const headHtml = v => `${teamHtml(v, 0)}<div class="lqmid"><p class="lqchip">${v.phase === 'site' || v.phase === 'build' ? (v.of > 1 ? `Match ${v.rd} of ${v.of}` : esc(v.name)) : `Throw ${v.turn} of ${v.turns}${v.final ? ' · <em>giant snowball</em>' : ''}`}</p><h2 class="lqcall">${esc(headline(v))}</h2></div>${teamHtml(v, 1)}`;
const panelKey = v => `${v.seed}.${v.floor.length}`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopHill();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(v.win)}</h2><p class="lede">${v.teams.map(t => `${esc(t.name)} ${t.score}`).join(' · ')}</p><p class="muted">Best arms: ${v.top.map(p => `${esc(p.name)} ${p.n}`).join(', ')}</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div></div>`;
    return;
  }
  const h = headHtml(v);
  el.innerHTML = `<div class="stage lqstage ${v.fresh ? 'enter' : ''}"><div class="panel lqpanel" data-lq="${panelKey(v)}"><div class="lqhill" id="lqhill"></div><div class="lqhead">${h}</div><div class="lqfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div></div>`;
  E.head = h; const host = el.querySelector('#lqhill');
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'lqcanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); E.fx = []; E.F = []; }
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
  const key = `${v.seed}.${v.n}.${v.phase}`;
  if (key !== E.key) {
    if (v.phase === 'go') { E.done.clear(); E.fx = []; E.b = 0; }
    if (v.phase === 'aim' || v.phase === 'site') E.fx = [];
    E.key = key; E.t0 = performance.now(); E.step = 0;
  }
  E.v = v; if (v.phase !== 'go' || !E.F[0]) sync(v);
}
function stopHill() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; E.F = []; }
// The forts being drawn follow the game's own: a turn that has just been played is already right (its rubble stays), and
// anything else (a new match, a new block, a TV that was reloaded) is put right here.
const blocksOf = f => [...f.cells.keys()].sort((a, b) => a - b).join();
function sync(v) {
  v.f.forEach((str, t) => {
    const f = dec(str), was = E.F[t], fresh = !was || was.n !== f.n || v.phase === 'site' || was.rd !== v.rd || was.giant !== !!v.giant;
    if (fresh) { E.F[t] = { ...f, rd: v.rd, giant: !!v.giant, bits: [], heap: {}, men: new Map(), dirty: true, pop: new Map() }; }
    else {
      if (blocksOf(was) !== blocksOf(f)) { if (v.phase === 'build') for (const k of f.cells.keys()) if (!was.cells.has(k)) was.pop.set(k, performance.now()); was.cells = f.cells; was.dirty = true; }
      if (was.box.join() !== f.box.join()) { was.box = f.box; was.dirty = true; } was.full = f.full; was.crew = f.crew;
    }
    men(E.F[t], fresh, v.phase === 'aim');
  });
}
// Where each person is drawn: they fall to their row and slide to their spot there.
function men(f, now, run) { for (const m of f.crew) { let q = f.men.get(m.pid); if (!q) f.men.set(m.pid, q = { c: m.c, y: m.r * CH, vy: 0, fell: 0 }); if (run && (Math.abs(q.c - m.c) > 0.1 || Math.abs(q.y - m.r * CH) > 0.1)) q.hop = { c: q.c, y: q.y, q: -0.02 * (m.c % 5) }; q.to = m; if (now) { q.c = m.c; q.y = m.r * CH; } } for (const k of f.men.keys()) if (!f.crew.some(m => m.pid === k)) f.men.delete(k); }

// A landing on the fort being drawn: the same sum the game did, and the blocks it took out fly or drop.
function smash(f, b) {
  const slide = b.pal !== undefined, r = hit(f, b.k, b.c, b.h, slide ? 1 : 0); if (b.crown !== undefined) f.box = [];
  if (slide) for (let i = 0; i < 12; i++) f.bits.push({ t: 'w', k: i % 3, c: b.c + (((i * 7) % 9) - 4) * 0.42, y: b.h + 3 + i * 0.4, vx: (i % 3) - 1, vy: -7, a: i, va: (i % 5) - 2, wait: i * 0.02, s: 0.55 });
  r.gone.forEach((q, i) => {
    const y = (q.r + 0.5) * CH, a = Math.atan2(y - b.h, q.c + 0.5 - b.c), p = q.b ? 5 + (i % 4) : 0;
    f.bits.push({ t: q.t, k: (q.c * 2 + q.r) % 3, c: q.c + 0.5, y, vx: Math.cos(a) * p * 0.7 - (q.b ? 3 : 0) + (((i * 7) % 5) - 2) * 0.25, vy: Math.sin(a) * p + (q.b ? 4 : 0), a: 0, va: (((i * 13) % 7) - 3) * (q.b ? 1.6 : 0.5), wait: q.b ? 0 : 0.05 + q.r * 0.015, s: q.b && i % 3 ? 0.62 : 1 });
  });
  men(f); f.dirty = true; return r;
}
function fall(f, dt) {
  for (const b of f.bits) {
    if (b.done) continue; if (b.wait > 0) { b.wait -= dt; continue; }
    b.vy -= 24 * dt; b.c += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; const k = Math.round(b.c * 1.5), top = Math.min(1.5, f.heap[k] || 0) + 0.3 * b.s;
    if (b.y < top && b.vy < 0) { if (b.vy < -7) { b.vy *= -0.24; b.vx *= 0.5; b.va *= 0.5; b.y = top; } else { b.y = top; b.done = 1; f.heap[k] = (f.heap[k] || 0) + 0.24 * b.s; (f.lie ||= []).push(b); } }
  }
  for (const m of f.men.values()) { const y = m.to.r * CH, o = m.hop;
    if (o) { o.q += dt / 0.6; const q = ease(clamp(o.q)); m.c = o.c + (m.to.c - o.c) * q; m.y = o.y + (y - o.y) * q + Math.sin(q * Math.PI) * 1.2; m.vy = 0; if (o.q >= 1) m.hop = null; continue; }   // running to another room between throws
    if (m.y > y + 0.02) { m.vy -= 24 * dt; m.y = Math.max(y, m.y + m.vy * dt); m.fell = 1.1; } else { m.y = y; m.vy = 0; m.fell = Math.max(0, m.fell - dt); } m.c += (m.to.c - m.c) * Math.min(1, dt * 7); }
}

// ---- art ----
const ART = {}; let BODY = null;
export function loadArt() {
  if (BODY !== null || typeof Image === 'undefined') return; BODY = 0;
  const at = n => new URL(`../../art/lob/${n}?v=${REV}`, import.meta.url).href;
  for (const n of ['day', 'dusk', 'blocks', 'crown', 'balls', 'burst', 'body', 'tint']) { const im = new Image(); im.onload = () => { ART[n] = im; E.F.forEach(f => { f.dirty = true; }); if (PH.cv?.isConnected) { PH.bgKey = ''; drawPad(); } }; im.src = at(n + '.webp'); }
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
// A chest (0 shut, 1 open) or the crown (2), standing at X with its foot at Y.
const chestOn = (x, n, px, X, Y) => { if (ART.crown) x.drawImage(fit('crown', ART.crown, 3, px), n * px, 0, px, px, Math.round(X - px / 2), Math.round(Y - px * 0.79), px, px); };
const shade = (h, k) => { const n = parseInt(h.slice(1), 16); return `rgb(${[16, 8, 0].map(q => Math.round(((n >> q) & 255) * k)).join()})`; };
// Everything of a fort that stands still. px, py turn a place in the fort into a place in the picture; cu is one block.
function paintFort(x, f, cu, px, py) {
  const p = plan(f.n), S = Math.round(cu * 1.5), color = COLORS[f.side], flip = f.side ? -1 : 1;
  // Back walls of the rooms, seen through the open side, wherever something still stands near them.
  const near = (c, r) => { for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) if (Math.abs(a) + Math.abs(b) <= 2 && has(f, c + a, r + b)) return true; return false; };
  for (const m of p.rooms) for (let j = -1; j <= ROOM; j++) for (let r = m.r; r <= m.r + RH; r++) {
    const c = m.c + j; if (!near(c, r)) continue; const X = Math.min(px(c), px(c + 1)), Y = py((r + 1) * CH);
    x.fillStyle = shade(color, 0.72 - 0.09 * (r - m.r)); x.fillRect(Math.floor(X), Math.floor(Y), Math.ceil(cu) + 1, Math.ceil(CH * cu) + 1);
    x.fillStyle = '#ffffff16'; x.fillRect(X + ((r % 2) * 0.3 + 0.06) * cu, Y + 0.08 * cu, 0.62 * cu, (CH - 0.16) * cu);
  }
  for (const t of p.towers) {   // a flag on each tower, until its roof goes
    if (!has(f, t.c + 2, t.h - 1)) continue; const X = px(t.c + 2.5), Y = py(t.h * CH), P = (f.n > 4 ? 1.9 : 2.5) * cu, d = flip * cu;
    x.fillStyle = '#7a4826'; x.fillRect(X - 0.06 * cu, Y - P, 0.13 * cu, P); x.fillStyle = color; x.strokeStyle = INK; x.lineWidth = Math.max(1, cu * 0.07);
    x.beginPath(); x.moveTo(X, Y - P); x.quadraticCurveTo(X + 0.8 * d, Y - P - 0.25 * cu, X + 1.6 * d, Y - P + 0.2 * cu); x.lineTo(X + 1.15 * d, Y - P + 0.55 * cu); x.lineTo(X + 1.6 * d, Y - P + cu); x.quadraticCurveTo(X + 0.8 * d, Y - P + 0.75 * cu, X, Y - P + 1.05 * cu); x.closePath(); x.fill(); x.stroke();
  }
  const cs = Math.round(cu * 1.35); if (ART.crown) for (const i of f.box) { const q = chestAt(f, i); chestOn(x, 0, cs, px(q.c), py(q.r * CH)); }
  for (const q of [...f.cells.values()].sort((a, b) => a.r - b.r)) block(x, picOf(f, q), S, px(q.c + 0.5), py((q.r + 0.5) * CH));
}
const picOf = (f, q) => { const cap = !has(f, q.c, q.r + 1); return q.t === 'l' ? CELL.l : q.t === 'i' ? (cap ? CELL.icap : CELL.i) : cap ? CELL.wcap : CELL['w' + ((q.c * 2 + q.r) % 3)]; };
const lump = (x, b, S, X, Y, dir) => { x.save(); x.translate(X, Y); x.rotate(b.a * dir); x.scale(b.s, b.s); block(x, b.t === 'l' ? CELL.l : b.t === 'i' ? CELL.i : CELL['w' + b.k], S, 0, 0); x.restore(); };

// Mountains and snow are one ready-made picture, so a frame only paints what moves.
const SNOW = { day: ['#ffffff', '#dcebfa', '#a9c8ea', '#ffffff'], dusk: ['#e6dcff', '#a99ee0', '#6a62b4', '#fff3f6'] };
const lie = q => GROUND - 0.2 - (q > 38 && q < 62 ? 2.6 * Math.sin(((q - 38) / 24) * Math.PI) : 0);   // the dip between the forts (only for show: snowballs land at GROUND)
function field(x, U, w, h, kind) {
  const C = SNOW[kind], y0 = h - GROUND * U, g = x.createLinearGradient(0, y0, 0, h); g.addColorStop(0, C[0]); g.addColorStop(0.45, C[1]); g.addColorStop(1, C[2]);
  x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 100; i++) x.lineTo(i * U, h - lie(i) * U); x.lineTo(w, h); x.closePath(); x.fillStyle = g; x.fill();
}
function still(v, w, h, U) {
  const key = `${v.kind}.${w}x${h}.${ART[v.kind] ? 1 : 0}`; if (E.bgKey === key) return E.bg;
  const c = E.bg || document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { alpha: false }), im = ART[v.kind];
  x.fillStyle = v.kind === 'day' ? '#7cc3f3' : '#3a3478'; x.fillRect(0, 0, w, h);
  if (im) { const k = Math.max(w / im.width, h / im.height) * 1.42; x.drawImage(im, -w * 0.02, -h * 0.32, im.width * k, im.height * k); }
  field(x, U, w, h, v.kind); E.bg = c; E.bgKey = key; return c;
}
const FLAKES = Array.from({ length: 40 }, (_, i) => [((i * 61) % 97) / 97, ((i * 37) % 89) / 89, 0.6 + ((i * 13) % 10) / 12, i]);
const BALLN = { splat: 0, bounce: 1, ice: 2, giant: 0 };
function ballOn(x, k, X, Y, r, rot = 0) {
  const im = ART.balls, S = Math.max(4, Math.round((r * 2.3) / 0.92)); if (!im) { x.fillStyle = k === 'ice' ? '#7be3ff' : k === 'bounce' ? '#ff9b3d' : '#fff'; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); return; }
  x.save(); x.translate(X, Y); x.rotate(rot); x.drawImage(fit('balls', im, 3, S), BALLN[k] * S, 0, S, S, -S / 2, -S / 2, S, S); x.restore();
}
// A place along a throw, `t` seconds after it left (30 points a second, tenths of a unit).
const along = (pts, t) => { const n = pts.length / 2, k = Math.max(0, Math.min(n - 1, t * 30)), j = Math.floor(k), m = Math.min(n - 1, j + 1), q = k - j; return [(pts[j * 2] + (pts[m * 2] - pts[j * 2]) * q) / 10, (pts[j * 2 + 1] + (pts[m * 2 + 1] - pts[j * 2 + 1]) * q) / 10]; };
// The bars at the top go down as the blocks do.
function bars() { E.F.forEach((f, t) => { const box = E.cv.closest('.lqpanel')?.querySelector(`.lqteam.t${t} .lqbar`); if (!box) return; const n = left(f) + '%'; if (box.lastElementChild.textContent !== n) { box.lastElementChild.textContent = n; box.firstElementChild.style.width = n; E.head = ''; } }); }

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const lite = document.body.classList.contains('lite'), cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (lite ? 800 : 1100) / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; E.F.forEach(f => { f.dirty = true; }); }
  // Only snowflakes and gentle bobbing outside the throws, so every other frame is plenty there.
  const el = Math.max(0, (t - E.t0) / 1000), size = w + 'x' + h, busy = v.phase === 'go' || (v.phase === 'aim' && el < 1.5) || E.F.some(f => f.bits.some(b => !b.done)); if (!busy && el > 1.2 && E.size === size && t - (E.drew || 0) < 30) return;
  const dt = Math.min(0.05, Math.max(0, (t - (E.drew || t)) / 1000)); E.drew = t; E.size = size;
  const x = E.ctx, ts = t / 1000, U = w / W, G = v.phase === 'go' ? v.go : null, T0 = G ? el - TIMES.lead / 1000 : -9;

  if (G) {
    while (E.b < G.bangs.length && G.bangs[E.b].t <= T0) {
      const b = G.bangs[E.b++], hitIt = b.n || b.bonk.length; const f = E.F[b.side];
      if (f) { const open = smash(f, b).open; for (const i of open) { const z = chestAt(f, i), win = i === b.crown; E.fx.push({ chest: 1, win, by: win ? v.floor.find(p => p.pid === G.shots[b.i].pid)?.name : '', x: worldX(f, z.c), y: worldY(f, z.r * CH), u: plan(f.n).u, t0: t, ms: win ? 2600 : 1100 }); } }
      if (b.crown !== undefined) { snd('fanfare'); const c = E.cv.closest('.lqpanel')?.querySelector(`.lqteam.t${b.side} .lqcrown`); c?.classList.add('lost'); E.head = ''; }
      const word = b.pal !== undefined ? 'AVALANCHE!' : b.k === 'giant' && hitIt ? (b.n > 7 ? 'BOOM!' : '') : b.bonk.length ? (b.k === 'ice' ? 'FROZEN!' : 'SPLAT!') : b.n > 7 ? 'CRASH!' : ''; E.fx.push({ k: b.k, x: b.x, y: b.y, hit: hitIt, word, t0: t, big: b.pal !== undefined || b.k === 'giant' ? 2.3 : b.k === 'splat' ? 1.45 : 1 });
      if (hitIt) E.shake = Math.min(1, E.shake + (b.pal !== undefined || b.k === 'giant' ? 1 : b.n > 7 ? 0.8 : 0.35));
      if (t - (E.thud || 0) > 70) { E.thud = t; snd(b.n > 9 || b.pal !== undefined || (b.k === 'giant' && hitIt) ? 'noise-crash' : b.bonk.length && b.k === 'ice' ? 'ice-crack' : hitIt ? SMACK[E.b % SMACK.length] : 'pop'); }
      bars();
    }
    if (T0 >= 0 && !E.done.has('away')) { E.done.add('away'); snd('noise-whip'); }
    if (T0 * 1000 >= G.ms + 300 && !E.done.has('end')) { E.done.add('end'); const n = G.bangs.reduce((q, b) => q + b.n, 0); snd(n >= v.floor.length * 4 ? 'cheer' : n ? 'laugh' : 'crowd-aww'); }
    const c = 3 - Math.floor((el - 0.3) / 0.6); if (T0 < 0 && el >= 0.3 && c >= 1 && !E.done.has('b' + c)) { E.done.add('b' + c); snd('pop'); }
  }
  E.F.forEach(f => fall(f, dt));
  E.shake *= 0.86; const sh = E.shake > 0.03 ? E.shake * h * 0.009 : 0;
  x.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh : 0, sh ? Math.cos(t * 0.11) * sh : 0);
  x.drawImage(still(v, w, h, U), 0, 0);

  const tags = [], over = [];
  E.F.forEach(f => {
    const p = plan(f.n), cu = p.u * U, pad = 7, S = Math.round(cu * 1.5), X = c => worldX(f, c) * U, Y = q => h - worldY(f, q) * U, dir = f.side ? -1 : 1;
    // The standing fort is one picture, painted again only when it is hit; rubble that comes to rest is added to it.
    const pw = Math.ceil((p.w + pad * 2) * cu), ph = Math.ceil(20 * CH * cu), ox = X(f.side ? p.w : 0) - pad * cu, oy = Y(0) + 2 * cu - ph;
    if (f.dirty || !f.pic) {
      const c = f.pic || (f.pic = document.createElement('canvas')); if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; } const y = c.getContext('2d'); y.clearRect(0, 0, pw, ph);
      paintFort(y, f, cu, q => X(q) - ox, q => Y(q) - oy); for (const b of f.bits) if (b.done) lump(y, b, S, X(b.c) - ox, Y(b.y) - oy, dir); f.lie = null; f.dirty = false;
    } else if (f.lie) { const y = f.pic.getContext('2d'); for (const b of f.lie) lump(y, b, S, X(b.c) - ox, Y(b.y) - oy, dir); f.lie = null; }
    x.drawImage(f.pic, Math.round(ox), Math.round(oy));
    for (const [k, at] of f.pop) { const q = (t - at) / 260, z = f.cells.get(k); if (q >= 1 || !z) { f.pop.delete(k); continue; } x.globalAlpha = 1 - q; x.strokeStyle = '#ffe14d'; x.lineWidth = Math.max(2, cu * 0.12); const s = cu * (1 + q * 0.7); x.strokeRect(X(z.c + 0.5) - s / 2, Y((z.r + 0.5) * CH) - s * 0.4, s, s * 0.8); x.globalAlpha = 1; }

    const F = Math.round(cu * 3.05), np = Math.round(Math.max(h * 0.026, cu * 0.6));
    for (const m of f.crew) {
      const q = f.men.get(m.pid), a = faceFor(m.pid), i = v.floor.find(z => z.pid === m.pid), r = v.res?.find(z => z.pid === m.pid); if (!q || !i) continue;
      const mine = G?.shots.filter(z => z.pid === m.pid || (z.k === 'giant' && z.side === f.side)) || [], since = G ? Math.min(...G.bangs.filter((z, j) => j < E.b && z.bonk.includes(m.pid)).map(z => T0 - z.t), 9) : 9;
      const iced = i.cold || (G && G.bangs.some((z, j) => j < E.b && z.k === 'ice' && z.bonk.includes(m.pid)));
      let pose = 'idle'; if (q.fell > 0 || since < 0.9 || iced) pose = 'hit'; else if (mine.length) pose = T0 < 0 ? (T0 > -0.75 ? 'wind' : 'idle') : mine.some(z => T0 >= z.at && T0 < z.at + 0.35) ? 'throw' : 'idle'; else if (r?.got) pose = 'cheer';
      const by = iced ? 0 : pose === 'cheer' ? Math.abs(Math.sin(ts * 7 + a.bob)) * 0.22 : pose === 'idle' ? Math.abs(Math.sin(ts * 2.2 + a.bob)) * 0.05 : 0, X0 = X(q.c), Y0 = Y(q.y + by + 0.04), Sh = sheet(COLORS[f.side], F); let hx = X0, hy = Y0 - cu * 1.5;
      if (Sh) { const pi = Math.max(0, BODY.poses.indexOf(pose)), k = F / BODY.frame, hd = BODY.head[pi], top = Y0 - BODY.ground * k; hx = X0 + (hd[0] - BODY.frame / 2) * k * dir; hy = Y0 + (hd[1] - BODY.ground) * k; if (dir < 0) { x.save(); x.translate(X0, 0); x.scale(-1, 1); x.drawImage(Sh, pi * F, 0, F, F, -F / 2, Math.round(top), F, F); x.restore(); } else x.drawImage(Sh, pi * F, 0, F, F, Math.round(X0 - F / 2), Math.round(top), F, F); }
      const hs = Math.round(F * 0.5); if (a.face) x.drawImage(fit(a.pid + a.html.length + a.color, a.face, 1, hs), Math.round(hx - hs / 2), Math.round(hy - hs / 2));
      if (iced) { x.globalAlpha = 0.5; x.fillStyle = '#9be8ff'; x.beginPath(); x.roundRect(X0 - cu * 0.75, Y0 - cu * 2.15, cu * 1.5, cu * 2.15, cu * 0.25); x.fill(); x.globalAlpha = 0.95; x.strokeStyle = '#e6fbff'; x.lineWidth = Math.max(1.5, cu * 0.07); x.stroke(); x.globalAlpha = 1; }
      tags.push([short(i.name, f.crew.length > 4 ? 8 : 9), X0, Y(q.y) + cu * 0.42, np]); over.push({ i, r, X: X0, up: hy - hs * 0.7 });
    }
    for (const b of f.bits) if (!b.done) lump(x, b, S, X(b.c), Y(b.y), dir);
  });
  const spots = []; for (const [s, X, Y, np] of tags) { let y = Y; while (spots.some(q => Math.abs(q[0] - X) < np * 2.6 && Math.abs(q[1] - y) < np * 0.95)) y += np * 0.95; spots.push([X, y]); put(x, tag(s, np), X, y); }

  // Each team's giant snowball sits on top of its fort until it goes.
  if (v.giant && (v.phase === 'aim' || (G && T0 < 0))) for (const f of E.F) { const [gx, gy] = giantHand(f), k = v.phase === 'aim' ? 0.25 + 0.75 * ease(clamp(el / 1.4)) : 1, sway = Math.sin(ts * 2 + f.side * 2) * (G ? 0.12 : 0.05); ballOn(x, 'giant', (gx + sway * 6) * U, h - (gy - GIANT.ball * (1 - k)) * U, GIANT.ball * 1.15 * k * U, sway); }
  // The throws in the air, each trailing its team's colour.
  if (G && T0 >= 0) for (const q of G.shots) {
    const at = T0 - q.at; if (at < 0 || T0 > q.end) continue;
    const [bx, by] = along(q.pts, at), X = bx * U, Y = h - by * U, br = (q.k === 'giant' ? GIANT : THROWS[q.k]).ball * U;
    x.strokeStyle = COLORS[q.side]; x.lineCap = 'round'; for (let i = 5; i > 0; i--) { const A = along(q.pts, Math.max(0, at - i * 0.045)), B = along(q.pts, Math.max(0, at - (i - 1) * 0.045)); x.globalAlpha = 0.95 - i * 0.14; x.lineWidth = br * (1.5 - i * 0.2); x.beginPath(); x.moveTo(A[0] * U, h - A[1] * U); x.lineTo(B[0] * U, h - B[1] * U); x.stroke(); } x.globalAlpha = 1;
    if (Y < -br) { x.fillStyle = COLORS[q.side]; x.strokeStyle = INK; x.lineWidth = U * 0.25; x.beginPath(); x.moveTo(X, U * 0.6); x.lineTo(X - U * 1.3, U * 2.8); x.lineTo(X + U * 1.3, U * 2.8); x.closePath(); x.stroke(); x.fill(); }   // too high to see: a pointer along the top
    else ballOn(x, q.k, X, Y, br * 1.2, ts * 5 * Math.sign(q.dx || 1));
  }
  // Puffs of snow and the words over them.
  E.fx = E.fx.filter(e => t - e.t0 < (e.ms || 760));
  for (const e of E.fx) {
    if (e.chest) continue; const q = (t - e.t0) / 760, X = e.x * U, Y = h - e.y * U, S = U * (e.hit ? 9.5 : 6) * e.big * (0.45 + 0.75 * ease(q));
    if (ART.burst) { x.globalAlpha = 0.9 * (1 - q ** 2); x.drawImage(ART.burst, X - S / 2, Y - S * 0.62, S, S); }
    x.fillStyle = e.k === 'ice' ? '#7be3ff' : '#fff'; x.globalAlpha = 1 - q; for (let i = 0; i < (lite ? 4 : 8); i++) { const an = 0.3 + i * 0.36, d = U * (2.4 + (i % 3) * 1.6) * e.big * ease(q) * 1.5; x.fillRect(X + Math.cos(an) * d, Y - Math.sin(an) * d + q * q * U * 5, U * 0.5, U * 0.5); } x.globalAlpha = 1;
    if (e.word) put(x, tag(e.word, Math.round(h * 0.05), e.word === 'FROZEN!' ? '#7be3ff' : '#ffe14d'), X, Y - U * (4 + 3 * q), 0.6 + 0.4 * ease(clamp(q * 4)), 1 - q ** 3);
  }
  // Chests that open: empty ones just say so; the crown comes up out of its chest for everybody to see.
  for (const e of E.fx) {
    if (!e.chest) continue; const q = (t - e.t0) / e.ms, X = e.x * U, Y = h - e.y * U, S = Math.round(e.u * U * 1.35); x.globalAlpha = clamp((1 - q) * 4); chestOn(x, 1, S, X, Y); x.globalAlpha = 1;
    if (!e.win) { put(x, tag('Empty!', Math.round(h * 0.032)), X, Y - S * (0.9 + 0.4 * q), 0.7 + 0.3 * ease(clamp(q * 5)), clamp((1 - q) * 4)); continue; }
    const k = ease(clamp(q * 3)), C = Math.round(h * 0.15), cy = Y - S * 0.4 - k * h * 0.12, cx = Math.max(w * 0.12, Math.min(w * 0.88, X)); x.globalAlpha = clamp((1 - q) * 5); if (ART.crown) { const z = C * (0.35 + 0.65 * k); x.drawImage(fit('crown', ART.crown, 3, C), 2 * C, 0, C, C, cx - z / 2, cy - z / 2, z, z); } x.globalAlpha = 1;
    put(x, tag('CROWN FOUND!', Math.round(h * 0.06), '#ffe14d'), cx, cy - C * 0.72, 0.5 + 0.5 * k, clamp((1 - q) * 5)); if (e.by) put(x, tag(e.by, Math.round(h * 0.042)), cx, cy + C * 0.62, k, clamp((1 - q) * 5));
  }
  if (v.safe) E.F.forEach((f, t) => { if (v.safe[t] < 0 || !f.box.includes(v.safe[t])) return; const q = chestAt(f, v.safe[t]), S = Math.round(plan(f.n).u * U * 1.9), X = worldX(f, q.c) * U, Y = h - worldY(f, q.r * CH + 0.9) * U, k = ease(clamp((el - 0.5) / 0.4)); if (k <= 0) return; const z = S * k; if (ART.crown) x.drawImage(fit('crown', ART.crown, 3, S), 2 * S, 0, S, S, X - z / 2, Y - z * 0.8, z, z); put(x, tag('Safe!', Math.round(h * 0.036), '#7bf08a'), X, Y - S * 0.85, k); });
  if (!lite) { x.fillStyle = '#ffffff'; x.globalAlpha = 0.75; for (const [fx, fy, z, i] of FLAKES) { const X = (fx + Math.sin(ts * 0.5 + i) * 0.012 + 1) % 1, Y = (fy + ts * 0.045 * z) % 1, s = U * 0.32 * z; x.fillRect(X * w, Y * h, s, s); } x.globalAlpha = 1; }

  const said = [], bg = Math.round(h * 0.056);
  for (const p of over) {
    if (p.r?.got) { const q = ease(clamp((el - 0.25) / 0.35)); let py = p.up - bg * 0.3; while (said.some(a => Math.abs(a[0] - p.X) < bg * 2.1 && Math.abs(a[1] - py) < bg * 0.85)) py -= bg * 0.3; said.push([p.X, py]); const tg = tag('+' + p.r.got, bg, '#ffe14d'); put(x, tg, Math.max(tg.width / 2, Math.min(w - tg.width / 2, p.X)), py, 0.4 + 0.6 * q); }
    else if (p.i.in && (v.phase === 'aim' || v.phase === 'build')) put(x, tag('✓', bg, '#7bf08a'), p.X, p.up);
  }
  if (G && T0 < 0.45) {
    const c = 3 - Math.floor((el - 0.3) / 0.6), q = ((el - 0.3) % 0.6) / 0.6;
    if (T0 >= 0) put(x, tag('THROW!', Math.round(h * 0.17), '#ffe14d'), w / 2, h * 0.42, 0.8 + T0, 1 - T0 / 0.45);
    else if (el >= 0.3 && c >= 1) put(x, tag(String(c), Math.round(h * 0.2)), w / 2, h * 0.42, 1.25 - 0.3 * ease(q), q > 0.8 ? (1 - q) * 5 : 1);
  }
}

// ---------- the phone ----------
// Building: your own fort, big, with a dashed square everywhere a block can go. Aiming: both forts, small. Drag anywhere:
// which way and how far you drag is the throw. The dotted line shows the first half of it; the rest is up to you. An X
// marks where your last throw in this match came down.
const PH = { key: '', v: null, cv: null, aim: null, k: 'splat', send: null, faces: {}, down: null };
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>⛄ Watch the forts</h2><p class="say">You are watching this game.</p>'; return; }
  let h = `<p class="kidscore lqscore">⭐ ${v.score}<small>${v.phase === 'over' ? 'Lob Squad' : `<i class="lqdot t${v.side}"></i>${esc(v.team)}${v.phase === 'site' ? '' : v.phase === 'build' ? ' · build' : v.final ? ' · giant snowball' : ` · throw ${v.turn} of ${v.turns}`}`}</small></p>`;
  if (v.phase === 'site') h += `<div class="huntbig ready">${v.icon}<b>You're on ${esc(v.team)}</b></div><p class="say center">${v.mates.length ? `With ${esc(nameList(v.mates))}.` : 'All by yourself, so you throw two.'}</p><p class="say center">${esc(v.how)}</p>`;
  else if (v.phase === 'build') h += `<div class="lqpad lqbuild" id="lqpad" data-grow data-key="${esc('b' + v.key)}"></div><p class="say center lqsay" id="lqsay"></p><div class="row lqrow" id="lqrow"></div>`;
  else if (v.phase === 'aim') h += `<div class="lqpad" id="lqpad" data-grow data-key="${esc(v.key)}"></div><p class="say center lqsay" id="lqsay"></p><div class="lqkinds" id="lqkinds" role="group" aria-label="Pick a snowball"></div><div class="row lqrow" id="lqrow"></div>`;
  else if (v.phase === 'go') h += `<div class="huntbig">📺<b>${v.did ? (v.giant ? 'Here it goes!' : 'Snowballs away!') : 'Heads down!'}</b></div><p class="say center">${v.did ? (v.giant ? 'Watch the TV.' : v.auto ? 'Time was up, so yours went as it was aimed.' : 'Watch the TV.') : 'You throw from the next turn.'}</p>`;
  else if (v.phase === 'result') h += resultCard(v);
  else if (v.phase === 'over') h += `<h2 class="${v.won ? 'win' : ''}">${v.won ? (v.tied ? '🏆 Tied!' : '🏆 Your team won!') : '⛄ Good throwing!'}</h2>${v.won && !v.tied ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">You knocked out ${v.stat?.blocks || 0} block${v.stat?.blocks === 1 ? '' : 's'} and got ${v.stat?.people || 0} ${v.stat?.people === 1 ? 'person' : 'people'}.</p>`;
  el.innerHTML = h;
  if (v.phase !== 'aim' && v.phase !== 'build') return;
  loadArt();
  if (v.phase === 'aim' && PH.key !== v.key) { PH.key = v.key; PH.k = v.start[0]; PH.aim = [v.start[1], v.start[2]]; PH.down = null; PH.touched = false; }
  if (v.mv) { PH.k = v.mv[0]; PH.aim = [v.mv[1], v.mv[2]]; }
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'lqphcanvas'; bind(PH.cv); if ('ResizeObserver' in window) new ResizeObserver(() => drawPad()).observe(PH.cv); }
  el.querySelector('#lqpad').append(PH.cv); controls(el); requestAnimationFrame(drawPad);
}
// During one turn the pad stays put, so a thumb on it is never cut off by a redraw.
export function patchPhone(v, panel, send) {
  const key = panel.querySelector('#lqpad')?.dataset.key; if (!PH.cv?.isConnected || (v.phase === 'build' ? key !== 'b' + v.key : v.phase !== 'aim' || key !== v.key || !!v.lock !== !!PH.v?.lock)) return false;
  PH.send = send; PH.v = v; if (v.mv) { PH.k = v.mv[0]; PH.aim = [v.mv[1], v.mv[2]]; } controls(panel); drawPad(); return true;
}
function resultCard(v) {
  if (v.k === 'giant') { const w = v.who.length; return payCard(v.key, v.got ? `Your giant snowball knocked out ${v.blocks} block${v.blocks === 1 ? '' : 's'}${w ? ` and got ${w > 2 ? `${w} people` : nameList(v.who)}` : ''}!` : 'Your giant snowball missed!', v.got, !!v.got, v.got ? 'Your share of the points.' : v.giant ? 'Theirs got you, though.' : 'It was still very big.'); }
  const n = v.blocks, w = v.who.length, ice = v.ice, by = v.by, took = ice.length ? `${nameList(ice)} froze you${v.lastThrow ? '!' : ': no dotted line next throw.'}` : v.down ? 'Your floor went, so you dropped. Keep throwing!' : by.length ? `${by.length > 3 ? `${by.length} players` : nameList(by)} got you.` : '', more = [v.pal ? `Avalanche with ${v.pal}!` : '', v.lost ? 'They found your crown.' : '', took].filter(Boolean).slice(0, 2).join(' ');
  if (v.crown) return payCard(v.key, 'You found their crown!', v.got, true, more);
  if (v.got) return payCard(v.key, `You ${n ? `knocked out ${n} block${n === 1 ? '' : 's'}` : ''}${n && w ? ' and ' : ''}${w ? `got ${w > 2 ? `${w} people` : nameList(v.who)}` : ''}!`, v.got, true, more);
  return payCard(v.key, !v.k ? 'No throw this turn' : v.near ? 'So close!' : 'Missed!', 0, false, more || 'Nobody got you, either.');
}
const move = lock => { const [x, y] = PH.aim; PH.send({ type: 'move', n: PH.v.n, k: PH.k, x: +x.toFixed(3), y: +y.toFixed(3), ...(lock ? { lock: 1 } : {}) }); };
function controls(el) {
  const v = PH.v, row = el.querySelector('#lqrow'), kinds = el.querySelector('#lqkinds'), say = el.querySelector('#lqsay'); if (!row) return;
  const set = (box, html, on) => { if (box.dataset.h === html) return; box.dataset.h = html; box.innerHTML = html; box.querySelectorAll('button').forEach(b => (b.onclick = () => on(b))); };
  const words = (stat, on, t) => { const html = `<b class="lqstat${on ? ' in' : ''}">${stat}</b><span>${t}</span>`; if (say.dataset.h !== html) { say.dataset.h = html; say.innerHTML = html; } };
  if (v.phase === 'build') {
    set(row, v.blk ? '<button class="btn ghost" data-lq="fill">Place them for me</button>' : '<button class="btn ghost" data-lq="back">Take one back</button>', b => PH.send({ type: b.dataset.lq, n: v.n }));
    return words(v.blk ? `${v.blk} block${v.blk === 1 ? '' : 's'} left` : '✓ All your blocks are up', !v.blk, v.blk ? 'Tap a chest to hide your crown. Tap a dashed square to add a block.' : 'Tap a chest if you want to move the crown.');
  }
  if (v.giant) {
    set(row, v.lock ? '<button class="btn ghost" data-lq="undo">Aim again</button>' : '<button class="btn" data-lq="lock" data-autolock>Ready!</button>', b => { if (b.dataset.lq === 'undo') PH.send({ type: 'undo', n: PH.v.n }); else move(true); });
    return words(v.lock ? '✓ Ready' : 'One giant snowball', v.lock, v.of1 < 2 ? 'Drag to aim it, then press Ready.' : v.tug[2] > 1 ? 'The big arrow is where your team is aiming it.' : 'Your whole team aims this one. Drag to pull it your way.');
  }
  set(kinds, KINDS.map(k => `<button class="btn ghost lqkind${PH.k === k ? ' on' : ''}" data-lqk="${k}" aria-pressed="${PH.k === k}" ${v.lock && PH.k !== k ? 'disabled' : ''}><i class="lqball b${BALLN[k]}"></i>${THROWS[k].name}</button>`).join(''), b => { if (PH.v.lock) return; PH.k = b.dataset.lqk; PH.touched = true; controls(el); drawPad(); move(); });
  set(row, v.lock ? '<button class="btn ghost" data-lq="undo">Take it back</button>' : `<button class="btn" data-lq="lock" data-autolock>Throw${v.two ? (v.two > 1 ? ' three' : ' two') : ''}!</button>`, b => { if (b.dataset.lq === 'undo') PH.send({ type: 'undo', n: PH.v.n }); else move(true); });
  words(v.lock ? '✓ Thrown' : 'Not thrown yet', v.lock, v.lock ? 'Waiting for the others.' : v.cold ? 'Brrr! No dotted line this time.' : PH.touched ? THROWS[PH.k].how : !v.again ? 'Drag or tap to aim, then press Throw.' : v.two ? 'Your team is one short, so you throw two.' : 'You moved, so aim again. Hit it low!');
}
const phHand = v => { const f = dec(v.f[v.side]); return v.giant ? giantHand(f) : handOf(f, v.me); };
const full = cv => Math.min(150, cv.clientWidth * 0.4);   // this long a drag is full power
// Where things are on the build pad: your fort as big as it fits, with room for two more columns and rows.
function buildBox(v, W0, H0) { const f = dec(v.f), p = plan(f.n), rows = Math.max(...p.towers.map(t => t.h)) + 3, cu = Math.min((W0 - 16) / (p.w + 2.6), (H0 - 26) / (rows * CH)), x0 = (W0 - (p.w + 2) * cu) / 2; return { f, p, cu, X: c => (f.side ? W0 - x0 - c * cu : x0 + c * cu), Y: y => H0 - 18 - y * cu }; }
function tapBuild(e, cv) {
  const v = PH.v, b = cv.getBoundingClientRect(), B = buildBox(v, b.width, b.height), all = [...(v.blk ? slots(B.f) : []), ...v.mine]; let best = null, low = Math.max(30, B.cu * 0.95);
  for (const [c, r] of all) { const d = Math.hypot(B.X(c + 0.5) - (e.clientX - b.left), B.Y((r + 0.5) * CH) - (e.clientY - b.top)); if (d < low) { low = d; best = [c, r]; } }
  let room = -1; for (const i of B.f.box) { const q = chestAt(B.f, i), m = plan(B.f.n).rooms[i]; for (const [c, y] of [[q.c, q.r * CH + 0.5], [m.c + 1.5, m.r * CH + 1.1]]) { const d = Math.hypot(B.X(c) - (e.clientX - b.left), B.Y(y) - (e.clientY - b.top)); if (d < low) { low = d; room = i; } } }
  if (room >= 0) return PH.send({ type: 'crown', n: v.n, i: room });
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
  const key = `${v.phase}.${v.kind}.${v.f}.${v.crown}.${W0}x${H0}.${ART.blocks ? 1 : 0}${ART.crown ? 1 : 0}`; if (PH.bgKey === key) return PH.bg;
  const c = PH.bg || document.createElement('canvas'); c.width = Math.round(W0 * dpr); c.height = Math.round(H0 * dpr); const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.imageSmoothingQuality = 'high';
  const g = x.createLinearGradient(0, 0, 0, H0); (v.kind === 'day' ? ['#3f9fe8', '#cdeaff'] : ['#1d2360', '#a5669a']).forEach((q, i) => g.addColorStop(i, q)); x.fillStyle = g; x.fillRect(0, 0, W0, H0);
  if (v.phase === 'build') {
    const B = buildBox(v, W0, H0); x.fillStyle = SNOW[v.kind][1]; x.fillRect(0, B.Y(0), W0, H0); paintFort(x, B.f, B.cu, B.X, B.Y);
    for (const m of B.f.crew) head(x, v, m, B.X(m.c), B.Y(m.r * CH + 0.95), Math.min(17, B.cu * 0.72), B.f.side);
    if (B.f.box.includes(v.crown)) { const q = chestAt(B.f, v.crown), S = Math.round(B.cu * 1.5); chestOn(x, 2, S, B.X(q.c), B.Y(q.r * CH + 0.85)); }
  } else {
    const U = W0 / W; field(x, U, W0, H0, v.kind);
    for (const f of v.f.map(dec)) { paintFort(x, f, plan(f.n).u * U, q => worldX(f, q) * U, q => H0 - worldY(f, q) * U); for (const m of f.crew) head(x, v, m, worldX(f, m.c) * U, H0 - worldY(f, m.r * CH + 1) * U, 8.5, f.side);
      for (const i of f.box) { const q = chestAt(f, i), X = worldX(f, q.c) * U, Y = H0 - worldY(f, q.r * CH + 1.6) * U; if (f.side !== v.side) write(x, '?', X, Y, 12, '#ffe14d'); else if (i === v.crown) chestOn(x, 2, 15, X, Y + 5); } }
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
  const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(padBack(v, W0, H0, dpr), 0, 0); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (v.phase === 'build') {
    const B = buildBox(v, W0, H0), sq = (c, r, fill, line, dash) => { const s = B.cu - 5, X = Math.min(B.X(c), B.X(c + 1)) + 2.5, Y = B.Y((r + 1) * CH) + 2; x.beginPath(); x.roundRect(X, Y, s, B.cu * CH - 4, 5); if (fill) { x.fillStyle = fill; x.fill(); } x.setLineDash(dash ? [5, 4] : []); x.lineWidth = 2.5; x.strokeStyle = line; x.stroke(); x.setLineDash([]); };
    if (v.blk) for (const [c, r] of slots(B.f)) { sq(c, r, '#ffe14d3d', v.kind === 'day' ? '#a85b00' : '#ffe14d', true); const X = B.X(c + 0.5), Y = B.Y((r + 0.5) * CH), k = Math.min(6, B.cu * 0.2); x.fillStyle = v.kind === 'day' ? '#7a3f00' : '#ffe14d'; x.fillRect(X - k, Y - 1.5, k * 2, 3); x.fillRect(X - 1.5, Y - k, 3, k * 2); }
    for (const [c, r] of v.mine) sq(c, r, '', '#ffe14d');
    const m = B.f.crew.find(q => q.pid === v.me); if (m) write(x, 'YOU', B.X(m.c), B.Y(m.r * CH + 0.95) + Math.min(17, B.cu * 0.72) + 5, 13, '#ffe14d'); return;
  }
  const U = W0 / W, [hx, hy] = phHand(v), X = hx * U, Y = H0 - hy * U, PY = q => H0 - q * U;
  if (v.last && !v.lock) { const lx = Math.max(18, Math.min(W0 - 18, (v.last[0] / 10) * U)), ly = Math.min(H0 - 10, PY(v.last[1] / 10)); for (const [lw, c] of [[7, INK], [3.5, '#ffb27a']]) { x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); x.moveTo(lx - 5, ly - 5); x.lineTo(lx + 5, ly + 5); x.moveTo(lx + 5, ly - 5); x.lineTo(lx - 5, ly + 5); x.stroke(); } write(x, 'last', lx, ly - 15, 12, '#ffb27a'); }
  // Teammates who have already thrown: the first half of theirs, so two of you can go for the same spot.
  if (v.mates?.length) { const F = dec(v.f[v.side]); x.fillStyle = COLORS[v.side]; for (const [pid, mx, my] of v.mates) for (const [px, py] of preview(handOf(F, pid), mx, my)) { x.beginPath(); x.arc(px * U, PY(py), 1.9, 0, 7); x.fill(); } }
  if (v.giant) {   // the ball, the team's big arrow and where that one goes; your own pull is the thin line
    const [tx, ty] = v.tug[2] > 1 || v.lock || !PH.touched ? v.tug : PH.aim, R = GIANT.ball * U * 1.1; for (const [px, py] of preview([hx, hy], tx, ty)) { x.beginPath(); x.arc(px * U, PY(py), 4, 0, 7); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(px * U, PY(py), 2.7, 0, 7); x.fillStyle = '#ffe14d'; x.fill(); }
    ballOn(x, 'giant', X, Y, R); const L = 28 + Math.hypot(tx, ty) * 52, an = Math.atan2(-ty, tx);
    if (v.tug[2] > 1 && PH.touched) { const [dx, dy] = PH.aim, l = 28 + Math.hypot(dx, dy) * 52, a = Math.atan2(-dy, dx); x.lineCap = 'round'; for (const [lw, c] of [[5, INK], [2.5, '#fff']]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); } write(x, 'you', X + Math.cos(a) * (l + 12), Y + Math.sin(a) * (l + 12), 12, '#fff'); }
    padArrow(x, X, Y, L, an, '#ff5f57'); if (!PH.touched && !v.lock) { showHow(x, X, Y, Math.cos(an) * L, Math.sin(an) * L); padLoop(); }
  } else if (PH.aim) {
    const [dx, dy] = PH.aim, L = 24 + Math.hypot(dx, dy) * 46, an = Math.atan2(-dy, dx);
    if (!v.cold) for (const [px, py] of preview([hx, hy], dx, dy)) { x.beginPath(); x.arc(px * U, PY(py), 3.4, 0, 7); x.fillStyle = INK; x.fill(); x.beginPath(); x.arc(px * U, PY(py), 2.2, 0, 7); x.fillStyle = '#ffe14d'; x.fill(); }
    padArrow(x, X, Y, L, an, v.cold ? '#9be8ff' : '#ff5f57'); ballOn(x, PH.k, X, Y, 6.5); write(x, 'YOU', X, Y + 26, 12, '#ffe14d'); write(x, `Power ${Math.round(Math.hypot(dx, dy) * 100)}%`, W0 / 2, 14, 14, '#ffe14d');
    if (!PH.touched && !v.lock && !v.again) { showHow(x, X, Y, Math.cos(an) * L, Math.sin(an) * L); padLoop(); }
  }
  if (v.cold) { const g = x.createRadialGradient(W0 / 2, H0 / 2, H0 * 0.35, W0 / 2, H0 / 2, W0 * 0.62); g.addColorStop(0, '#c8f3ff00'); g.addColorStop(1, '#c8f3ffee'); x.fillStyle = g; x.fillRect(0, 0, W0, H0); }
}

// A latecomer joins the smaller team, in its emptiest room.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  const t = side(s, 0).length <= side(s, 1).length ? 0 : 1; s.players.push({ pid: p.pid, name: p.name }); s.teamOf[p.pid] = t; s.scores[p.pid] = 0; s.stat[p.pid] = stat0();
  if (s.blk) { s.blk[p.pid] = 0; s.mine[p.pid] = []; }
  if (s.f && s.phase !== 'over') { const f = dec(s.f[t]); crew(f, [p.pid]); s.f[t] = enc(f); }
  if (s.phase === 'aim') { delete s.two[p.pid]; s.mv[p.pid] = s.start[p.pid] = startAim(s, p.pid); }
  if (s.res) s.res.push({ pid: p.pid, k: '', n: 0, who: [], ice: [], by: [], down: false, near: false, got: 0 });
}

// The highlight reel (js/reel.js): the throw that got the most people, and the one that brought the most down.
export function reelPicks(s) { return (s.reel || []).filter(Boolean); }
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'people' ? quote({ kick: 'One throw, everybody ducks', text: `${x.who.length} people in one throw`, by: [N(x.pid)], byLine: 'Thrown by', crowd: x.who.map(N), mood: 'sad', foot: `${x.got} points` })
    : quote({ kick: 'The biggest crash of the game', text: `${x.n} blocks in one throw`, by: [N(x.pid)], byLine: 'Thrown by', foot: `${x.got} points`, end: 'cheer' }));
}
