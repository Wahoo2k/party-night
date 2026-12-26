// Tucked Away (17 Dec; first called Hide in Plain Sight, renamed: too close to another party game's name): one big busy picture. Everyone tucks their critter into it at the same time, and it
// takes on the colours of the spot it sits on. Then everyone hunts for everyone else's on their own phone, all at
// once. Finding scores (faster scores more); a critter scores for its owner for every player who missed it.
// The TV shows the picture, then zooms to each critter in turn, easiest first.
import { esc, payCard } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames, nth, LINES } from './say.js';
import { SCENES, W, H, tintAt, sceneOf, sceneImg } from './hide-scenes.js';
import { KINDS, KIND_IDS, critterSvg } from './hide-art.js';

// The game's own stylesheet (css/hide.css), loaded with the game so the shared one is left alone.
if (typeof document !== 'undefined' && !document.getElementById('css-hide')) { const l = document.createElement('link'); l.id = 'css-hide'; l.rel = 'stylesheet'; l.href = new URL('../../css/hide.css', import.meta.url).href; document.head.append(l); }

export const REV = '2026-12-26';
export const meta = {
  id: 'hide',
  name: 'Tucked Away',
  min: 2,
  max: 12,
  blurb: 'Hide your critter in one big busy picture, then find everyone else\'s.',
  ownReveal: true,   // scores wait for the last critter to be shown
};
export const TIMES = { hide: 40000, search: 120000, intro: 1400, step: 5600, stepFast: 4400, last: 6600,   // each critter's turn in the reveal (longer since Tom's flag 19 Dec: it went by too quickly)
  scores: 10000, grid: 6500 };
// Above six players the easiest half shows at once in a quick grid, then the best hidden one by one (review pick 51:
// twelve players took over ten minutes).
export const QUICK_AT = 6;
const quickN = n => (n > QUICK_AT ? Math.floor(n / 2) : 0);
export const PTS = { find: 100, fast: 100, fool: 300, vanish: 100 };   // fool: what a critter nobody found pays its hider; shared out by how many missed it, so a big room pays the same as a small one
export const SIZE = 46;        // a hidden critter's width, in picture units (the picture is 1600 wide)
export const HIT = 30;         // how close a tap has to be, at the least
export const MISS_MS = 1300;   // a wrong tap locks the phone for this long
export const TIMESUP = ['hide', 'search'];
export const HOLD = ['reveal'];

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const clampX = x => Math.round(Math.max(SIZE * 0.6, Math.min(W - SIZE * 0.6, Number(x) || 0)));
const clampY = y => Math.round(Math.max(SIZE * 0.6, Math.min(H - SIZE * 0.6, Number(y) || 0)));
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const want = opts.short ? 2 : opts.long ? 6 : 3, rounds = Math.max(1, Math.min(want, SCENES.length));
  // Pictures the room saw last game go to the back of the pile.
  const seen = prev?.game === 'hide' ? prev.scenes || [] : [], ids = shuffle(SCENES.map(x => x.id), rnd);
  const scenes = [...ids.filter(id => !seen.includes(id)), ...ids.filter(id => seen.includes(id))].slice(0, rounds);
  const kinds = shuffle([...KIND_IDS], rnd);
  const s = { game: 'hide', players: players.map(p => ({ pid: p.pid, name: p.name })), rounds, r: 0, round: 0, scenes,
    each: players.length <= 4 ? 2 : 1,   // a small room hides two each, so there is enough to hunt for
    kind: Object.fromEntries(players.map((p, i) => [p.pid, kinds[i % kinds.length]])), scores: Object.fromEntries(players.map(p => [p.pid, 0])) };
  begin(s, Date.now());
  return s;
}
function begin(s, now) {
  s.spots = {}; s.locked = {}; s.crit = []; s.found = {}; s.missAt = {}; s.missN = {}; s.result = null; s.settled = false;
  s.phase = 'hide'; s.round++; s.deadline = now + TIMES.hide;
}
// Hiding is over: every critter gets its place (a random one for anyone who never picked), is moved off any other it
// sits on top of, and takes its colours from the picture.
function toSearch(s, now, rnd = Math.random) {
  const sc = s.scenes[s.r], list = [];
  for (const p of s.players) for (let i = 0; i < s.each; i++) {
    const sp = s.spots[p.pid]?.[i], auto = !sp;
    let x = auto ? clampX(SIZE + rnd() * (W - SIZE * 2)) : sp.x, y = auto ? clampY(SIZE + rnd() * (H - SIZE * 2)) : sp.y;
    for (let t = 0; t < 40 && list.some(c => Math.hypot(c.x - x, c.y - y) < SIZE * 0.95); t++) { const a = rnd() * Math.PI * 2, d = SIZE * (1 + t * 0.12); x = clampX(x + Math.cos(a) * d); y = clampY(y + Math.sin(a) * d); }
    list.push({ pid: p.pid, x, y, auto, flip: rnd() < 0.5, rot: Math.round(rnd() * 50 - 25) });
  }
  shuffle(list, rnd);
  s.crit = list.map((c, k) => { const [c1, c2] = tintAt(sc, c.x, c.y); return { k, ...c, c1, c2 }; });
  s.found = Object.fromEntries(s.players.map(p => [p.pid, {}]));
  s.phase = 'search'; s.round++; s.searchAt = now; s.deadline = now + TIMES.search;
}
const targets = (s, pid) => s.crit.filter(c => c.pid !== pid);
const finished = (s, pid) => targets(s, pid).every(c => s.found[pid]?.[c.k] !== undefined);
const stepMs = (n, i) => (i < quickN(n) ? 0 : i === n - 1 ? TIMES.last : n > 6 ? TIMES.stepFast : TIMES.step);
function toReveal(s, now) {
  const before = { ...s.scores }, gain = Object.fromEntries(s.players.map(p => [p.pid, 0])), others = s.players.length - 1;
  const steps = s.crit.map(c => {
    const finders = s.players.filter(p => p.pid !== c.pid && s.found[p.pid]?.[c.k] !== undefined).map(p => ({ pid: p.pid, frac: s.found[p.pid][c.k] })).sort((a, b) => b.frac - a.frac)
      .map(f => ({ pid: f.pid, pts: PTS.find + Math.round(PTS.fast * f.frac / 5) * 5 }));
    const missed = others - finders.length, vanish = !c.auto && others >= 2 && finders.length === 0;
    const hidePts = c.auto ? 0 : Math.round(PTS.fool * missed / Math.max(1, others) / 5) * 5 + (vanish ? PTS.vanish : 0);
    for (const f of finders) gain[f.pid] += f.pts;
    gain[c.pid] += hidePts;
    return { k: c.k, finders, missed, hidePts, vanish };
  }).sort((a, b) => b.finders.length - a.finders.length || a.k - b.k);   // the easiest first, the best hidden last
  for (const p of s.players) s.scores[p.pid] += gain[p.pid];
  const fooled = Object.fromEntries(s.players.map(p => [p.pid, steps.filter(t => s.crit[t.k].pid === p.pid && !s.crit[t.k].auto).reduce((n, t) => n + t.missed, 0)]));
  s.result = { before, gain, steps, fooled };
  for (const t of steps) if (others > 1 && !s.crit[t.k].auto) (s.reel ||= []).push({ pid: s.crit[t.k].pid, got: t.finders.map(f => f.pid), of: others });   // for the highlight reel
  s.phase = 'reveal'; s.round++; s.settled = false; s.revealAt = now; s.spotI = -1;
  s.settleAt = now + TIMES.intro + (quickN(steps.length) ? TIMES.grid : 0) + steps.reduce((t, _, i) => t + stepMs(steps.length, i), 0);
  s.deadline = s.settleAt + TIMES.scores;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !P(s, pid)) return s;
  if (s.phase === 'hide' && !s.locked[pid]) {
    if (a.type === 'spot') { const i = Math.round(Number(a.i)) || 0; if (i < 0 || i >= s.each || !Number.isFinite(Number(a.x)) || !Number.isFinite(Number(a.y))) return s; (s.spots[pid] ||= [])[i] = { x: clampX(a.x), y: clampY(a.y) }; }
    else if (a.type === 'lock') {
      if (!Array.from({ length: s.each }, (_, i) => s.spots[pid]?.[i]).every(Boolean)) return s;
      s.locked[pid] = true;
      if (s.players.every(p => s.locked[p.pid])) toSearch(s, now, rnd);
    }
  } else if (s.phase === 'search' && a.type === 'tap') {
    if (finished(s, pid) || (s.missAt[pid] !== undefined && now - s.missAt[pid] < MISS_MS - 300)) return s;
    const x = Number(a.x), y = Number(a.y), z = Number(a.z) > 0 ? Number(a.z) : 1; if (!Number.isFinite(x) || !Number.isFinite(y)) return s;
    const reach = Math.max(HIT, Math.min(64, 24 / z));   // a tap on a zoomed-out phone covers more of the picture
    const hit = targets(s, pid).filter(c => s.found[pid][c.k] === undefined).map(c => ({ c, d: Math.hypot(c.x - x, c.y - y) })).filter(o => o.d <= reach).sort((p, q) => p.d - q.d)[0];
    if (!hit) { s.missAt[pid] = now; s.missN[pid] = (s.missN[pid] || 0) + 1; return s; }
    const span = Math.max(1, s.deadline - s.searchAt);
    s.found[pid][hit.c.k] = Math.max(0, Math.min(1, (s.deadline - now) / span));   // how much of the clock was left
    s.lastFind = { id: `${s.round}.${pid}.${hit.c.k}`, pid };
    if (s.players.every(p => finished(s, p.pid))) toReveal(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'hide') toSearch(s, now, rnd);
  else if (s.phase === 'search') toReveal(s, now);
  else if (s.phase === 'reveal' && !s.settled) { s.settled = true; s.skipped = true; s.round++; s.deadline = now + TIMES.scores; }
  else if (s.phase === 'reveal') { if (s.r + 1 < s.rounds) { s.r++; begin(s, now); } else { s.phase = 'over'; s.round++; s.deadline = 0; } }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'reveal' && !s.settled && now >= s.settleAt) { s.settled = true; s.skipped = false; s.round++; s.deadline = now + TIMES.scores; return s; }
  if (s.phase === 'reveal' && !s.settled) s.spotI = spotNow(s, now);   // the phones follow the TV from spot to spot
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}
// Which critter the TV has zoomed to (-1: none yet, or the quick grid is up).
function spotNow(s, now) {
  const n = s.result.steps.length, q = quickN(n); let at = s.revealAt + TIMES.intro + (q ? TIMES.grid : 0), i = -1;
  for (let k = q; k < n && now >= at; k++) { i = k; at += stepMs(n, k); }
  return i;
}

const sceneName = s => sceneOf(s.scenes[s.r])?.name || 'The picture';
export function narration(s) {
  if (s.phase === 'hide') return s.r === 0 ? 'Welcome to Tucked Away! Hide your critter somewhere in the picture. Busy places hide best.' : nth(['New picture. Hide again.', 'A fresh picture. Find a better spot this time.', 'Next picture. Hide somewhere sneaky.', 'Last picture. Make it your best hiding place.'], s.r === s.rounds - 1 ? 3 : s.r - 1);
  if (s.phase === 'search') return `${s.r === 0 ? 'Now find everyone else\'s. Tap one when you spot it.' : nth(['Now go and find them.', 'Everybody hunt.', 'Find them all.'], s.r)} ${nth(LINES.go, s.round)}`;
  if (s.phase === 'reveal' && !s.settled) return nth(['Let\'s see where everyone was hiding.', 'Here is where they all were.', 'Come out, come out.'], s.r);
  if (s.phase === 'over') return 'That\'s Tucked Away. You can all come out now.';
  return '';
}
export function cue(s) {
  if (s.phase === 'hide') return { sound: s.r === 0 ? 'fanfare' : 'join', wait: 1100, title: s.r === 0 ? 'Tucked Away' : `Picture ${s.r + 1}`, sub: sceneName(s) };
  if (s.phase === 'search') return { sound: 'twist', wait: 500, title: 'Find them!', sub: 'Tap every critter you can spot' };
  if (s.phase === 'reveal') return s.settled ? { sound: 'applause', wait: 200 } : { sound: 'drumroll', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
// A find rings out on the TV as it happens (never who or where).
export function cueEvent(s) { return s.phase === 'search' && s.lastFind ? { id: s.lastFind.id, sound: 'ding' } : null; }
export const tense = s => s.phase === 'search';
// Characters react when the round's results land: the best hider and the sharpest eyes beam.
export const moments = v => v.phase === 'reveal' && v.settled && [...(v.best?.names || []).map(n => [n, 'wow', 1]), ...(v.eyes?.names || []).map(n => [n, 'happy', 0])];

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'hide' && !v.locked) {
    const i = (v.spots || []).findIndex(x => !x), next = i < 0 && (v.spots || []).length < v.each ? (v.spots || []).length : i;
    if (next >= 0 && next < v.each) return rnd() < 0.5 ? { type: 'spot', i: next, x: SIZE + rnd() * (W - SIZE * 2), y: SIZE + rnd() * (H - SIZE * 2) } : null;
    return rnd() < 0.5 ? { type: 'lock' } : null;
  }
  if (v.phase === 'search' && !v.done) {
    const left = v.crit.filter(c => !v.found[c.k]);
    if (left.length && rnd() < 0.09) { const c = left[Math.floor(rnd() * left.length)]; return { type: 'tap', x: c.x, y: c.y, z: 1 }; }
    if (rnd() < 0.02) return { type: 'tap', x: rnd() * W, y: -500, z: 1 };   // now and then a bot taps nothing at all
  }
  return null;
}

const critView = c => ({ k: c.k, x: c.x, y: c.y, c1: c.c1, c2: c.c2, flip: c.flip, rot: c.rot });
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, of: s.rounds, scene: s.scenes[s.r], sceneName: sceneName(s), each: s.each, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'hide') v.players = s.players.map(p => ({ name: p.name, done: !!s.locked[p.pid] }));
  if (s.phase === 'search') {
    v.crit = s.crit.map(c => ({ ...critView(c), kind: s.kind[c.pid] }));
    v.counts = s.players.map(p => ({ name: p.name, kind: s.kind[p.pid], n: Object.keys(s.found[p.pid] || {}).length, of: targets(s, p.pid).length }));
  }
  if (s.phase === 'reveal') {
    const R = s.result;
    v.settled = !!s.settled; v.skipped = !!s.skipped; v.at = s.revealAt; v.intro = TIMES.intro; v.quick = quickN(R.steps.length); v.grid = TIMES.grid;
    v.steps = R.steps.map((t, i) => { const c = s.crit[t.k]; return { ...critView(c), kind: s.kind[c.pid], owner: nameOf(s, c.pid), auto: !!c.auto, ms: stepMs(R.steps.length, i),
      finders: t.finders.map(f => ({ name: nameOf(s, f.pid), pts: f.pts })), missed: t.missed, others: s.players.length - 1, hidePts: t.hidePts, vanish: t.vanish }; });
    if (!s.settled) v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: R.before[p.pid] })).sort((a, b) => b.score - a.score);
    else { const best = Math.max(0, ...Object.values(R.fooled)); v.best = best > 0 ? { names: s.players.filter(p => R.fooled[p.pid] === best).map(p => p.name), n: best } : null;
      const most = Math.max(0, ...s.players.map(p => Object.keys(s.found[p.pid] || {}).length)); v.eyes = most > 0 ? { names: s.players.filter(p => Object.keys(s.found[p.pid] || {}).length === most).map(p => p.name), n: most } : null; }
  }
  return v;
}
export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, r: s.r + 1, of: s.rounds, scene: s.scenes[s.r], sceneName: sceneName(s), kind: s.kind[pid], each: s.each, score: s.scores[pid] };
  if (s.phase === 'hide') { v.locked = !!s.locked[pid]; v.spots = Array.from({ length: s.each }, (_, i) => s.spots[pid]?.[i] || null); }
  if (s.phase === 'search') {
    v.crit = targets(s, pid).map(c => ({ ...critView(c), kind: s.kind[c.pid] }));
    v.own = s.crit.filter(c => c.pid === pid).map(critView);
    v.found = Object.fromEntries(Object.keys(s.found[pid] || {}).map(k => [k, nameOf(s, s.crit[k].pid)]));
    v.done = finished(s, pid); v.missN = s.missN[pid] || 0;
  }
  if (s.phase === 'reveal') {
    v.settled = !!s.settled;
    // The same spot the TV is on, close up, with the critter still hidden (Tom, 26 Dec).
    const c = !s.settled && s.crit[s.result.steps[s.spotI]?.k];
    if (c) { v.spot = { ...critView(c), kind: s.kind[c.pid], mine: c.pid === pid }; v.saw = c.pid !== pid && s.found[pid]?.[c.k] !== undefined; }
    if (s.settled) { v.n = Object.keys(s.found[pid] || {}).length; v.total = targets(s, pid).length; v.fooled = s.result.fooled[pid] || 0; v.gain = s.result.gain[pid] || 0; v.others = s.players.length - 1; v.last = s.r + 1 >= s.rounds; }
  }
  if (s.phase === 'over') { const r = ranking(s); v.rank = r.filter(x => x.score > s.scores[pid]).length + 1; v.tied = r.filter(x => x.score === s.scores[pid]).length > 1; v.winLine = winnerLine(r); }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'hide') return v.locked ? { wait: true } : {};
  if (v.phase === 'search') return v.done ? { wait: true } : {};
  return v.phase === 'reveal' ? { wait: true } : null;
}

// ---------- drawing ----------
const pct = (n, of) => +(n / of * 100).toFixed(3);
// One critter on the picture. Hidden it wears the colours of its spot; `own` shows it in its own colours.
const critAt = (c, kind, cls = '', own = false) => `<i class="hpc ${cls}" data-k="${c.k ?? ''}" style="left:${pct(c.x, W)}%;top:${pct(c.y, H)}%"><b style="transform:rotate(${c.rot || 0}deg) scaleX(${c.flip ? -1 : 1})">${own ? critterSvg(kind) : critterSvg(kind, c.c1, c.c2)}</b></i>`;
const pic = id => `<img class="hpsimg" data-keep="hps" src="${sceneImg(id)}" alt="" draggable="false">`;
const ord = n => ['1st', '2nd', '3rd'][n - 1] || n + 'th';
const names = a => (a.length > 2 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(' and '));

// The TV's reveal runs on its own clock from when it started (v.at): each critter in turn gets a zoom, a ring, its
// owner and who found it. A redraw part-way through carries on from where it is.
let rvKey = '', rvTimers = [];
const zoomTo = (c, z = 2.6) => { const x = Math.max(0, Math.min(W - W / z, c.x - W / z / 2)), y = Math.max(0, Math.min(H - H / z, c.y - H / z / 2)); return `translate(${-pct(x, W) * z}%, ${-pct(y, H) * z}%) scale(${z})`; };
function runReveal(v, el) {
  const key = `${v.scene}.${v.r}.${v.at}`, frame = el.querySelector('.hpsframe'), world = el.querySelector('.hpsworld'); if (!frame || !world) return;
  rvTimers.forEach(clearTimeout); rvTimers = [];
  const first = key !== rvKey; rvKey = key;
  const sfx = fn => import('../sfx.js').then(m => fn(m)).catch(() => {});
  const show = (i, quiet) => {
    const t = v.steps[i]; if (!t || !el.isConnected) return;
    world.style.transform = zoomTo(t);
    el.querySelectorAll('.hpc.now').forEach(x => x.classList.remove('now'));
    el.querySelectorAll('.hpscard.on').forEach(x => x.classList.remove('on'));
    const land = () => { if (!el.isConnected) return; el.querySelector(`.hpc[data-k="${t.k}"]`)?.classList.add('out', 'now'); el.querySelector(`.hpscard[data-i="${i}"]`)?.classList.add('on');
      if (!quiet) sfx(m => { m.play('reveal|stamp'); setTimeout(() => m.play(t.finders.length === 0 ? 'gasp|groan' : t.missed === 0 ? 'pop' : 'safe'), 500); }); };
    quiet ? land() : rvTimers.push(setTimeout(land, 1150));
    if (!quiet) sfx(m => m.play('whoosh|pop'));
  };
  let at = v.intro; const el0 = Date.now() - v.at;
  if (v.quick) {   // the easy half, all at once: the whole picture, each one popped out, one card listing them
    const start = at, end = at + v.grid; at = end;
    const showQuick = quiet => { if (!el.isConnected) return; world.style.transform = 'none'; el.querySelectorAll('.hpscard.on').forEach(x => x.classList.remove('on'));
      v.steps.slice(0, v.quick).forEach(t => el.querySelector(`.hpc[data-k="${t.k}"]`)?.classList.add('out')); el.querySelector('.hpscard[data-i="q"]')?.classList.add('on');
      if (!quiet) sfx(m => m.play('pop|safe')); };
    if (el0 >= end) v.steps.slice(0, v.quick).forEach(t => el.querySelector(`.hpc[data-k="${t.k}"]`)?.classList.add('out'));
    else if (el0 >= start) showQuick(true); else rvTimers.push(setTimeout(() => showQuick(false), start - el0));
  }
  v.steps.forEach((t, i) => {
    if (i < v.quick) return;
    const start = at, end = at + t.ms; at = end;
    if (el0 >= end) { el.querySelector(`.hpc[data-k="${t.k}"]`)?.classList.add('out'); return; }   // already shown
    if (el0 >= start) show(i, el0 - start > 1150); else rvTimers.push(setTimeout(() => show(i, false), start - el0));
  });
  if (first) sfx(m => m.holdMusic?.(0.45, 0.6));
}
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const cat = `<p class="cat">Picture ${v.r} of ${v.of}</p><p class="hpsname">${esc(v.sceneName)}</p>`, clock = `<em class="clock ${v.left <= 8 ? 'hurry' : ''}">${v.left}</em>`;
  // The picture fills the left of the screen; a rail on the right says what is going on.
  const lay = (frame, rail, foot, cls = '') => `<div class="hpsmain"><div class="hpsframe ${cls}"><div class="hpsworld">${pic(v.scene)}${frame}</div></div><div class="hpsrail">${rail}</div></div>${foot}`;
  let h = '';
  if (v.phase === 'hide') {
    h = lay('', `${cat}<h2>Hide your critter${v.each > 1 ? 's' : ''}</h2>${clock}<p class="hpstip">Tap a spot in the picture on your phone. Your critter takes on the colors around it.</p>
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>`, '<button class="btn ghost" data-host="next">Start the hunt</button>');
  }
  if (v.phase === 'search') {
    h = lay(`<div class="hpslayer">${v.crit.map(c => critAt(c, c.kind)).join('')}</div>`, `${cat}<h2>Find everyone else's!</h2>${clock}
      <div class="hpscounts ${v.counts.length > 6 ? 'two' : ''}">${v.counts.map(c => `<div class="hpsct ${c.n >= c.of ? 'all' : ''}"><span data-face="${esc(c.name)}"></span><b>${c.n}</b><small>of ${c.of}</small></div>`).join('')}</div>
      <p class="hpstip">On your phone: drag to look around, pinch to zoom, tap a critter.</p>`, '<button class="btn ghost" data-host="next">Show them all</button>');
  }
  if (v.phase === 'reveal') {
    const done = v.settled;
    const foundLine = t => (t.finders.length === 0 ? 'Nobody found it' : t.missed === 0 ? 'Everybody found it' : `Found by ${t.finders.length} of ${t.others}`);
    const grid = v.quick ? `<div class="hpscard hpsquick" data-i="q"><small>${v.steps[v.quick - 1].finders.length ? 'Easy finds' : v.steps[0].finders.length ? 'Not easy to find' : 'Too well hidden'}</small><div class="hpsqgrid">${v.steps.slice(0, v.quick).map(t => `<div><span>${critterSvg(t.kind)}</span><b>${esc(t.owner)}</b><small>${foundLine(t)}</small></div>`).join('')}</div></div>` : '';
    const cards = grid + v.steps.map((t, i) => {
      if (i < v.quick) return '';
      const line = t.finders.length === 0 ? (t.others > 1 ? 'Nobody found it!' : 'Never found!') : t.missed === 0 ? (t.others > 1 ? 'Everybody found it' : 'Found!') : `Found by ${t.finders.length} of ${t.others}`;
      return `<div class="hpscard ${t.finders.length === 0 ? 'none' : ''}" data-i="${i}"><span class="hpsbig">${critterSvg(t.kind)}</span><small>${t.auto ? 'Never hidden. Dropped in for' : 'Hidden by'}</small><b class="hpswho">${esc(t.owner)}</b>${t.hidePts ? `<em class="hpspts">+${t.hidePts}</em>` : ''}
        <b class="hpsline">${line}</b><div class="hpsfaces ${t.finders.length > 6 ? 'many' : ''}">${t.finders.slice(0, 11).map((f, j) => `<span class="hpsf" style="--j:${j}"><i data-face="${esc(f.name)}"></i><b>${esc(f.name)}</b><small>+${f.pts}</small></span>`).join('')}</div></div>`;
    }).join('');
    const end = done ? `<div class="hpscard on sum"><small>Best hidden</small><b class="hpswho">${v.best ? esc(names(v.best.names)) : 'Nobody'}</b><em class="hpsnote">${v.best ? `missed ${v.best.n} time${v.best.n === 1 ? '' : 's'}` : 'Everything was found'}</em>
      <small>Sharpest eyes</small><b class="hpswho">${v.eyes ? esc(names(v.eyes.names)) : 'Nobody'}</b><em class="hpsnote">${v.eyes ? `found ${v.eyes.n}` : 'Nothing was found'}</em></div>` : '';
    h = lay(`<div class="hpslayer">${v.steps.map(t => critAt(t, t.kind, 'own' + (done ? ' out' : ''), true) + critAt(t, t.kind, 'hid')).join('')}${done ? v.steps.map(t => `<u class="hpstag" style="left:${pct(t.x, W)}%;top:${pct(t.y, H)}%">${esc(t.owner)}</u>`).join('') : ''}</div>`,
      `${cat}<h2>${done ? 'There they all were' : 'Where was everyone hiding?'}</h2><div class="hpscards">${done ? end : cards}</div>`, `<button class="btn" data-host="next">${done ? (v.r < v.of ? 'Next picture' : 'Finish') : 'Skip'}</button>`, 'reveal');
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel hps" data-hps="${v.phase}.${v.r}">${h}</div>${scores}</div>`;
  if (v.phase === 'reveal' && !v.settled) runReveal(v, el); else { rvTimers.forEach(clearTimeout); rvTimers = []; }
}
// While the room hunts, only the found counts change: they are updated in place, so the picture never redraws.
export function keepTV(v, el) {
  if (v.phase === 'reveal' && !v.settled && !v.fresh && el.querySelector(`.hps[data-hps="reveal.${v.r}"]`)) return true;   // the reveal runs itself; the steps are for the phones
  if (v.phase !== 'search' || v.fresh) return false;
  const panel = el.querySelector(`.hps[data-hps="search.${v.r}"]`); if (!panel) return false;
  const cts = [...panel.querySelectorAll('.hpsct')]; if (cts.length !== v.counts.length) return false;
  v.counts.forEach((c, i) => { const b = cts[i].querySelector('b'); if (b && b.textContent !== String(c.n)) { b.textContent = c.n; cts[i].classList.remove('bump'); void cts[i].offsetWidth; cts[i].classList.add('bump'); } cts[i].classList.toggle('all', c.n >= c.of); });
  const ck = panel.querySelector('.clock'); if (ck) { if (ck.textContent !== String(v.left)) ck.textContent = v.left; ck.classList.toggle('hurry', v.left <= 8); }
  return true;
}

// ---------- the phone ----------
// The picture on the phone: drag to move it, pinch (or + and −) to zoom, tap to act. The view survives redraws.
let pv = { key: '', z: 0, x: 0, y: 0, sel: 0, spots: [], lockUntil: 0, hits: {} };
function viewer(el, v, send, onTap) {
  const box = el.querySelector('#hpv'), world = box.querySelector('.hpvw'), mini = box.querySelector('.hpvmini i');
  const vw = () => box.clientWidth, vh = () => box.clientHeight, zMin = () => Math.max(vh() / H, vw() / W), zMax = () => zMin() * 5;
  const apply = () => {
    pv.z = Math.max(zMin(), Math.min(zMax(), pv.z || zMin())); pv.x = Math.max(0, Math.min(W - vw() / pv.z, pv.x)); pv.y = Math.max(0, Math.min(H - vh() / pv.z, pv.y));
    world.style.transform = `translate(${-pv.x * pv.z}px, ${-pv.y * pv.z}px) scale(${pv.z})`;
    if (mini) { mini.style.left = pct(pv.x, W) + '%'; mini.style.top = pct(pv.y, H) + '%'; mini.style.width = pct(vw() / pv.z, W) + '%'; mini.style.height = pct(vh() / pv.z, H) + '%'; }
  };
  if (!pv.z) { pv.z = zMin() * 1.25; pv.x = (W - vw() / pv.z) / 2; pv.y = (H - vh() / pv.z) / 2; }
  apply();
  // The shell sizes the picture to the room left on the screen (data-grow); the view is re-clamped when it does.
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (box.isConnected) apply(); }).observe(box);
  const toScene = (cx, cy) => { const r = box.getBoundingClientRect(); return [pv.x + (cx - r.left) / pv.z, pv.y + (cy - r.top) / pv.z]; };
  const zoomAt = (k, cx, cy) => { const r = box.getBoundingClientRect(), px = cx ?? r.left + r.width / 2, py = cy ?? r.top + r.height / 2, [sx, sy] = toScene(px, py); pv.z = Math.max(zMin(), Math.min(zMax(), pv.z * k)); pv.x = sx - (px - r.left) / pv.z; pv.y = sy - (py - r.top) / pv.z; apply(); };
  const fingers = new Map(); let start = null, pinch = null, moved = false;
  const spread = () => { const [a, b] = [...fingers.values()]; return { d: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  box.onpointerdown = e => {
    if (e.target.closest('button')) return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { box.setPointerCapture(e.pointerId); } catch {}
    if (fingers.size === 1) { start = { x: e.clientX, y: e.clientY, px: pv.x, py: pv.y, t: Date.now() }; moved = false; }
    else if (fingers.size === 2) { const sp = spread(); pinch = { d: sp.d, z: pv.z }; moved = true; }
  };
  box.onpointermove = e => {
    if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (fingers.size >= 2 && pinch) { const sp = spread(), want = pinch.z * sp.d / pinch.d; zoomAt(want / pv.z, sp.x, sp.y); return; }
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y; if (Math.hypot(dx, dy) > 9) moved = true;
    if (moved) { pv.x = start.px - dx / pv.z; pv.y = start.py - dy / pv.z; apply(); }
  };
  const lift = e => {
    if (!fingers.has(e.pointerId)) return;
    const had = fingers.size; fingers.delete(e.pointerId);
    if (had >= 2) { pinch = null; if (fingers.size === 1) { const f = [...fingers.values()][0]; start = { x: f.x, y: f.y, px: pv.x, py: pv.y, t: 0 }; } return; }
    const tap = start && !moved && e.type === 'pointerup' && Date.now() - start.t < 600; start = null;
    if (tap) { const [sx, sy] = toScene(e.clientX, e.clientY); onTap(sx, sy, pv.z); }
  };
  box.onpointerup = lift; box.onpointercancel = lift;
  box.querySelector('[data-z="in"]').onclick = () => zoomAt(1.5); box.querySelector('[data-z="out"]').onclick = () => zoomAt(1 / 1.5);
  box.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
  return { apply };
}
const viewerHtml = (v, key, layer) => `<div class="hpv" id="hpv" data-grow data-key="${esc(key)}"><div class="hpvw"><img src="${sceneImg(v.scene)}" alt="" draggable="false"><div class="hpslayer" id="hpl">${layer}</div></div>
  <div class="hpvmini" aria-hidden="true"><img src="${sceneImg(v.scene)}" alt=""><i></i></div><div class="hpvzoom"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">−</button></div><div class="hpvmsg" id="hpmsg" hidden></div></div>`;
const buzz = p => { try { navigator.vibrate?.(p); } catch {} };
const blip = n => import('../sfx.js').then(m => m.play(n)).catch(() => {});
const slots = v => v.crit.map(c => `<span class="hpslot ${v.found[c.k] || pv.hits[c.k] ? 'got' : ''}" data-s="${c.k}">${v.found[c.k] || pv.hits[c.k] ? critterSvg(c.kind) : '?'}</span>`).join('');
const searchLayer = v => v.own.map(c => critAt(c, v.kind, 'mine')).join('') + v.crit.map(c => (v.found[c.k] || pv.hits[c.k] ? critAt(c, c.kind, 'own out', true) : critAt(c, c.kind, 'hid'))).join('');
const foundN = v => v.crit.filter(c => v.found[c.k] || pv.hits[c.k]).length;
function paintSearch(v, el) {
  const n = foundN(v), hd = el.querySelector('#hph'); if (hd) hd.textContent = n >= v.crit.length ? 'You found them all!' : `Found ${n} of ${v.crit.length}`;
  const sl = el.querySelector('#hpslots'); if (sl) sl.innerHTML = slots(v);
  const layer = el.querySelector('#hpl'); if (layer) layer.innerHTML = searchLayer(v);
}
// The reveal on the phone: the picture slides to each spot as the TV does.
const RZ = 2.3;
function closeUp(v, el) {
  const box = el.querySelector('#hprv'), world = box.querySelector('.hpvw'), c = v.spot;
  const put = () => { const w = box.clientWidth, h = box.clientHeight, z = Math.max(RZ, w / W, h / H); world.style.transform = `translate(${-Math.max(0, Math.min(W * z - w, c.x * z - w / 2))}px, ${-Math.max(0, Math.min(H * z - h, c.y * z - h / 2))}px) scale(${z})`; };
  el.querySelector('#hprl').innerHTML = critAt(c, c.kind, 'hid'); put(); box._ro?.disconnect();
  if (typeof ResizeObserver === 'function') { box._ro = new ResizeObserver(() => { if (box.isConnected) put(); }); box._ro.observe(box); }
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winLine)}</h2><p class="say">You finished ${ord(v.rank)}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  const kn = KINDS[v.kind]?.name || 'critter', me = `<span class="hpme">${critterSvg(v.kind)}</span>`;
  if (v.phase === 'reveal') {
    const line = !v.spot ? '' : v.spot.mine ? `This is your ${kn}` : v.saw ? 'You found this one' : 'You missed this one';
    el.innerHTML = !v.settled ? (v.spot ? `<h2 id="hprt">${esc(line)}</h2><p class="muted">Still hidden here. The TV shows where.</p><div class="hpv" id="hprv" data-grow data-key="${v.r}"><div class="hpvw"><img src="${sceneImg(v.scene)}" alt="" draggable="false"><div class="hpslayer" id="hprl"></div></div></div>` : `<h2>Watch the TV</h2><p class="say">Here is where everyone was hiding.</p>`)
      : `<p class="muted">Picture ${v.r} of ${v.of}</p>${payCard('hp' + v.r, v.total ? `You found ${v.n} of ${v.total}` : 'Nothing to find', v.gain, v.gain > 0, v.fooled ? `Your ${kn} was missed ${v.fooled} time${v.fooled === 1 ? '' : 's'}` : `Nobody missed your ${kn}`)}<p class="muted">${v.score.toLocaleString()} point${v.score === 1 ? '' : 's'}</p>`;
    if (v.spot && !v.settled) closeUp(v, el);
    return;
  }
  const key = `${v.phase}.${v.r}.${v.scene}`;
  if (pv.key !== key) pv = { key, z: 0, x: 0, y: 0, sel: 0, spots: v.phase === 'hide' ? v.spots.map(x => (x ? { ...x } : null)) : [], lockUntil: 0, hits: {} };
  if (v.phase === 'hide') {
    if (v.locked) { el.innerHTML = `<p class="muted">Picture ${v.r} of ${v.of}</p><h2>Hidden! ${me}</h2><p class="say">Waiting for everyone else…</p>`; return; }
    const layer = () => pv.spots.map((sp, i) => { if (!sp) return ''; const [c1, c2] = tintAt(v.scene, sp.x, sp.y); return critAt({ ...sp, c1, c2, k: i }, v.kind, 'mine' + (i === pv.sel ? ' sel' : '')); }).join('');
    const ready = () => pv.spots.length === v.each && pv.spots.every(Boolean);
    el.innerHTML = `<h2>Hide your ${v.each > 1 ? 'two ' + esc(KINDS[v.kind]?.many || kn + 's') : esc(kn)} ${me}</h2><p class="muted" id="hptip">Tap a spot in the picture. Busy, patterned places hide best.</p>${viewerHtml(v, key, layer())}
      <div class="hpfoot">${v.each > 1 ? `<div class="row hpwhich">${Array.from({ length: v.each }, (_, i) => `<button class="btn ghost ${i === pv.sel ? 'on' : ''}" data-w="${i}">${['First', 'Second'][i] || i + 1} ${esc(kn)}</button>`).join('')}</div>` : ''}<button class="btn" id="hplock" ${ready() ? '' : 'disabled'}>Lock it in</button></div>`;
    const redraw = () => { el.querySelector('#hpl').innerHTML = layer(); el.querySelector('#hplock').disabled = !ready(); el.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('on', +b.dataset.w === pv.sel)); };
    viewer(el, v, send, (x, y) => {
      pv.spots[pv.sel] = { x: clampX(x), y: clampY(y) }; send({ type: 'spot', i: pv.sel, x: pv.spots[pv.sel].x, y: pv.spots[pv.sel].y }); buzz(12);
      const open = Array.from({ length: v.each }, (_, i) => i).find(i => !pv.spots[i]); if (open !== undefined) pv.sel = open;
      redraw();
    });
    el.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => { pv.sel = +b.dataset.w; redraw(); }));
    el.querySelector('#hplock').onclick = e => { if (!ready()) return; e.currentTarget.disabled = true; send({ type: 'lock' }); };
    return;
  }
  // search
  if (v.done) { el.innerHTML = `<p class="muted">Picture ${v.r} of ${v.of}</p><h2>You found them all!</h2><div class="hpslots">${slots(v)}</div><p class="say">Watch the TV while the others hunt.</p>`; return; }
  el.innerHTML = `<h2 id="hph"></h2><p class="muted">Drag to look around, pinch to zoom, tap a critter.</p>${viewerHtml(v, key, '')}<div class="hpfoot"><div class="hpslots" id="hpslots"></div></div>`;
  paintSearch(v, el);
  let cur = v; el._hpv = nv => { cur = nv; };
  const msg = el.querySelector('#hpmsg');
  viewer(el, v, send, (x, y, z) => {
    if (Date.now() < pv.lockUntil) return;
    const reach = Math.max(HIT, Math.min(64, 24 / z));
    const hit = cur.crit.filter(c => !cur.found[c.k] && !pv.hits[c.k]).map(c => ({ c, d: Math.hypot(c.x - x, c.y - y) })).filter(o => o.d <= reach).sort((a, b) => a.d - b.d)[0];
    send({ type: 'tap', x: Math.round(x), y: Math.round(y), z: +z.toFixed(3) });
    if (hit) { pv.hits[hit.c.k] = true; buzz([30, 30, 90]); blip('ding'); paintSearch(cur, el); el.querySelector(`.hpc[data-k="${hit.c.k}"]`)?.classList.add('pop'); return; }
    if (cur.own.some(c => Math.hypot(c.x - x, c.y - y) <= reach)) { msg.textContent = 'That one is yours'; msg.hidden = false; msg.className = 'hpvmsg'; setTimeout(() => (msg.hidden = true), 900); return; }
    pv.lockUntil = Date.now() + MISS_MS; buzz(120); blip('wrong|groan'); msg.textContent = 'Not there'; msg.hidden = false; msg.className = 'hpvmsg miss'; setTimeout(() => (msg.hidden = true), MISS_MS);
  });
}
// The phone shell redraws a game's screen whenever its view changes. While you are hiding or hunting, the picture is
// kept as it is (a redraw would drop a drag or a pinch), and only what changed is touched.
export function patchPhone(v, el) {
  const rv = el.querySelector('#hprv');
  if (rv) { if (v.phase !== 'reveal' || v.settled || !v.spot || rv.dataset.key !== String(v.r)) return false; el.querySelector('#hprt').textContent = v.spot.mine ? `This is your ${KINDS[v.kind]?.name || 'critter'}` : v.saw ? 'You found this one' : 'You missed this one'; closeUp(v, el); return true; }
  const box = el.querySelector('#hpv'); if (!box || box.dataset.key !== `${v.phase}.${v.r}.${v.scene}`) return false;
  if (v.phase === 'hide') return !v.locked;
  if (v.phase === 'search') { if (v.done) return false; el._hpv?.(v); paintSearch(v, el); return true; }
  return false;
}

// The highlight reel (js/reel.js): the spot everybody saw at once, then the best hiding place of the game.
export function reelPicks(s) {
  const all = [...(s.reel || [])].sort((a, b) => a.got.length / a.of - b.got.length / b.of), best = all[0], worst = all.at(-1);
  return [worst && worst !== best && worst.got.length === worst.of && { kind: 'seen', ...worst }, best && best.got.length < best.of && { kind: 'hid', ...best }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'seen' ? quote({ kick: 'Not the best hiding place', text: 'Everybody found it', by: [N(x.pid)], byLine: 'Hidden by', crowd: x.got.map(N), foot: `${x.of} of ${x.of} found it` })
    : quote({ kick: 'The best hiding place of the game', text: x.got.length ? `Only ${x.got.length} of ${x.of} found it` : 'Nobody found it', by: [N(x.pid)], byLine: 'Hidden by', crowd: x.got.map(N), foot: x.got.length ? 'Sharp eyes' : 'Not a trace', end: 'cheer' }));
}
