// Tile Trail: a 5x4 (or 6x5) board of raindrop letters on the TV and on every phone. Trace words through touching letters
// (sideways, up and down, and diagonally), using each tile once per word. Every letter past the second scores 100, and a
// word nobody else found scores double. Playing alone, beat the grid's par and your own best. The word list (about 44,000 everyday words) is loaded only when this game starts.
import { seat } from './seat.js';
import { esc, payCard } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, winnerSay } from './say.js';
import { skill } from './bot-brain.js';
import { starHtml, starBind } from './star.js';

export const meta = {
  id: 'grid',
  name: 'Tile Trail',
  min: 1,
  max: 12,
  blurb: 'Find words in a grid of letters. Longer is better, and words nobody else spots count double.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};
export const REV = '2026-12-24-star';   // 24 Dec (Tom's yes): when time is up, star one of your words; if nobody else found it, it pays triple
// Before that:   // 5x4 / 6x5 boards, per-letter points, par, your words on the phone during the wall
// Difficulty (Tom, 5 Dec): one simple choice before the game. Our own boards (Tom, 8 Dec, C013): 5x4 and 6x5.
export const LEVELS = { classic: { c: 5, r: 4, min: 3, play: 75000 }, quick: { c: 5, r: 4, min: 3, play: 60000 }, big: { c: 6, r: 5, min: 4, play: 90000 } };
meta.options = [{ id: 'level', name: 'Grid', choices: [['classic', 'Classic · 5×4'], ['quick', 'Quick · 5×4, 60 s'], ['big', 'Big · 6×5, 4+ letters']] }];

export const TIMES = { ready: 6000, play: 75000, pick: 9000, settle: 3000, after: 9000 };
export const TIMESUP = ['pick'], TIMESUP_CLIP = [];   // the phones show the time; no ringing clock
export const PICKS = 10;   // the words a phone offers to star: the longest ones
export const BEST_MS = 1100;   // each best word's beat in the final spotlight
export const SIZE = 5;   // the classic board's width; a board's shape comes from its length (dims)
// How often each letter turns up (roughly as in English, with Q left out and a few extra vowels).
const BAG = 'eeeeeeeeeeeeaaaaaaaaaiiiiiiiioooooooouuuunnnnnnrrrrrrttttttllllssssssddddgggbbccmmppffhhhvwwyykjxz';
export const pointsFor = len => 100 * Math.max(1, len - 2);   // 100 for each letter past the second (C013)
let DICT = null, loading = null;
// The word list arrives a moment after the game starts; everything that needs it waits for this.
export const warm = () => ready().catch(() => {});   // load-ahead: the dictionary, fetched in the lobby
let LIST = null;   // the same words as an array, in the list's (alphabetical) order
export function ready() { return (loading = loading || import('./grid-dict.js').then(m => { LIST = m.default.split(' '); DICT = new Set(LIST); return DICT; })); }

// Board shapes by tile count: 20 is 5 wide by 4 tall, 30 is 6 by 5; any square still works (older saved games).
export const dims = len => ({ 20: [5, 4], 30: [6, 5] })[len] || [Math.round(Math.sqrt(len)) || 4, Math.round(Math.sqrt(len)) || 4];
const sideOf = grid => dims(grid.length)[0];
const near = (a, b, n = SIZE) => a !== b && Math.abs((a % n) - (b % n)) <= 1 && Math.abs(Math.floor(a / n) - Math.floor(b / n)) <= 1;
// Can this word be traced through the grid, each tile used once? Returns the path of tiles, or null.
export function trace(grid, word) {
  const n = sideOf(grid), go = (i, k, used) => { if (grid[i] !== word[k]) return null; if (k === word.length - 1) return [i]; used[i] = true; for (let j = 0; j < grid.length; j++) { if (!used[j] && near(i, j, n)) { const r = go(j, k + 1, used); if (r) { used[i] = false; return [i, ...r]; } } } used[i] = false; return null; };
  for (let i = 0; i < grid.length; i++) { const r = go(i, 0, []); if (r) return r; }
  return null;
}
// Every word in the grid, in the list's order. 16 Dec (onn: a stall as play began): walks the grid's paths and stops
// as soon as no word starts with the letters so far (a binary search in the sorted list), instead of trying all
// 42,000 words; about 4x faster, the same answer.
const firstAtOrAfter = s => { let lo = 0, hi = LIST.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (LIST[mid] < s) lo = mid + 1; else hi = mid; } return lo; };
export function allWords(grid, min = 3) {
  if (!DICT) return [];
  const n = sideOf(grid), out = new Set(), used = [];
  const go = (i, s) => {
    s += grid[i];
    const k = firstAtOrAfter(s); if (k >= LIST.length || !LIST[k].startsWith(s)) return;   // no word starts like this
    if (LIST[k] === s && s.length >= min) out.add(s);
    used[i] = true;
    for (let j = 0; j < grid.length; j++) if (!used[j] && near(i, j, n)) go(j, s);
    used[i] = false;
  };
  for (let i = 0; i < grid.length; i++) go(i, '');
  return [...out].sort();
}
// A fair board (Tom's flag 125: a row of four E's): no letter more than twice on a small board (three times on a big
// one), never three of the same letter side by side in a row or column, and at most one of the hard letters
// (j k v w x y z) on a small board, two on a big one.
export function fair(g) {
  const [w, h] = dims(g.length), big = g.length >= 25, count = {}; for (const ch of g) count[ch] = (count[ch] || 0) + 1;
  if (Object.values(count).some(c => c > (big ? 3 : 2))) return false;
  if (g.filter(ch => 'jkvwxyz'.includes(ch)).length > (big ? 2 : 1)) return false;
  for (let r = 0; r < h; r++) for (let c = 0; c + 2 < w; c++) { const a = g[r * w + c]; if (a === g[r * w + c + 1] && a === g[r * w + c + 2]) return false; }
  for (let c = 0; c < w; c++) for (let r = 0; r + 2 < h; r++) { const b = g[r * w + c]; if (b === g[(r + 1) * w + c] && b === g[(r + 2) * w + c]) return false; }
  return true;
}
export function makeGrid(rnd, w = SIZE, h = w === 6 ? 5 : w === 5 ? 4 : w) {
  const n = w * h, lo = Math.round(n * 0.31), hi = Math.round(n * 0.5);   // 6 to 10 vowels on a 5x4, 9 to 15 on a 6x5
  for (let tries = 0; tries < 2000; tries++) {
    const g = Array.from({ length: n }, () => BAG[Math.floor(rnd() * BAG.length)]), vowels = g.filter(ch => 'aeiou'.includes(ch)).length;
    if (vowels >= lo && vowels <= hi && fair(g)) return g;
  }
  return n === 30 ? [...'tapeslornigeducmhatrsialebonuk'] : [...'tapeslornigeducmhatr'];
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  ready().catch(() => {});
  const level = LEVELS[opts.level] ? opts.level : 'classic', L = LEVELS[level];
  return {
    level, side: L.c, rows: L.r, min: L.min, playMs: L.play,
    game: 'grid', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    max: opts.short ? 1 : opts.long ? 3 : 2, n: 1, grid: makeGrid(rnd, L.c, L.r), checked: false, all: [], words: {}, last: {}, result: null, settled: false, settleAt: 0,
    phase: 'ready', deadline: Date.now() + TIMES.ready,
  };
}
// Once the word list is in, make sure the grid is a generous one (at least 40 words to find).
function check(s, rnd) {
  if (s.checked || !DICT) return;
  const min = s.min || 3, [w, h] = dims(s.grid.length);
  for (let k = 0; k < 12; k++) { s.all = allWords(s.grid, min); if (s.all.length >= 40) break; s.grid = makeGrid(rnd, w, h); }
  if (s.all.length < 40) s.all = allWords(s.grid, min);   // the last grid tried was made after the last check
  s.checked = true;   // no new round: that announced the step again (Tom, 10 Dec: "Welcome to Tile Trail" twice)
  s.par = parFor(s.all);
}
// Par (C109): a goal for a player on their own, a quarter of every point the grid holds, to the nearest 100.
export const parFor = all => Math.max(300, Math.round(all.reduce((a, w) => a + pointsFor(w.length), 0) / 4 / 100) * 100);
function toPlay(s, now) { s.words = Object.fromEntries(s.players.map(p => [p.pid, []])); s.last = {}; s.stars = {}; s.phase = 'play'; s.round++; s.deadline = now + (s.playMs || TIMES.play); }
// Time is up: with two or more playing, everyone who found a word stars one.
const owesStar = (s, pid) => s.players.length > 1 && (s.words[pid] || []).length > 0 && !s.stars?.[pid];
function endPlay(s, now) { if (!s.players.some(p => owesStar(s, p.pid))) return result(s, now); s.phase = 'pick'; s.round++; s.deadline = now + TIMES.pick; }
function result(s, now) {
  const before = { ...s.scores }, count = {};
  Object.values(s.words).forEach(list => list.forEach(w => (count[w] = (count[w] || 0) + 1)));
  const solo = s.players.length > 1;
  const times = (w, pid) => !(solo && count[w] === 1) ? 1 : s.stars?.[pid] === w ? 3 : 2;   // yours alone: double, or triple if you starred it
  const rows = s.players.map(({ pid }) => {
    const list = (s.words[pid] || []).map(w => ({ w, only: solo && count[w] === 1, pts: pointsFor(w.length) * times(w, pid) })).sort((a, b) => b.pts - a.pts || b.w.length - a.w.length);
    const pts = list.reduce((a, x) => a + x.pts, 0); s.scores[pid] += pts;
    const star = s.stars?.[pid] || null;
    return { pid, pts, star, starOk: !!star && times(star, pid) === 3, n: list.length, only: list.filter(x => x.only).length, onlyW: list.filter(x => x.only && x.pts < 3 * pointsFor(x.w.length)).slice(0, 3).map(x => x.w), best: list.slice(0, 4) };
  }).sort((a, b) => b.pts - a.pts);
  const found = new Set(Object.keys(count)), gone = s.all.filter(w => !found.has(w)).sort((a, b) => b.length - a.length || (a < b ? -1 : 1)), missed = gone[0] || null;
  // The Word Wall (Tom's flag 121): every word the room found, with who found it, longest first; then the longest few nobody found.
  const who = {}; s.players.forEach(({ pid }) => (s.words[pid] || []).forEach(w => (who[w] = who[w] || []).push(pid)));
  const wall = Object.entries(who).map(([w, ps]) => ({ w, ps, only: solo && ps.length === 1, star: times(w, ps[0]) === 3, pts: pointsFor(w.length) * times(w, ps[0]) }))
    .sort((a, b) => b.w.length - a.w.length || b.pts - a.pts || (a.w < b.w ? -1 : 1));
  const gone6 = gone.filter(w => w.length >= Math.max(5, (s.min || 3) + 1)).slice(0, 6);
  s.result = { before, rows, missed, total: s.all.length, found: found.size, wall, gone: gone6 };
  for (const x of wall.slice(0, 12)) (s.reel ||= []).push({ w: x.w, ps: x.ps, pts: x.pts });   // for the highlight reel
  // Each player's longest word of the game, for the final spotlight (review 19 Dec, Tom's pick).
  s.bestW = s.bestW || {};
  s.players.forEach(({ pid }) => (s.words[pid] || []).forEach(w => { if (!s.bestW[pid] || w.length > s.bestW[pid].length) s.bestW[pid] = w; }));
  const spot = s.n >= s.max && s.players.length > 1 ? s.players.filter(p => s.bestW[p.pid]).length : 0;
  s.settled = false; s.settleAt = now + wallMs(wall, gone6);
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + TIMES.after + spot * BEST_MS;
}

// How long the Word Wall takes on the TV, so the phones show their own results as it ends. The same numbers drive the TV.
// Readable pace (Tom, 5 Dec: "goes really fast so can barely see the words"): every word of 5+ letters and every gold
// word lands on its own beat; short words that several players found land in small batches when the haul is big,
// so the cards take about 30 s at most.
// Slower, one word at a time (Tom's flag 127, 5 Dec afternoon: "goes too quickly… word by word a bit slower"): every
// word gets its own beat of about a second, longer for long words. Only a very big haul (over 75 s of cards) lands
// its short shared words a few at a time.
const DELAY = c => (c.w.length >= 8 ? 1900 : c.w.length === 7 ? 1600 : c.w.length === 6 ? 1300 : c.w.length === 5 ? 1100 : c.only ? 1000 : 850);
const CAP = 75000;
export function wallPlan(wall) {
  const t = wall.reduce((a, c) => a + DELAY(c), 0), size = t <= CAP ? 1 : Math.ceil(wall.length / 70), steps = [];
  for (let i = 0; i < wall.length;) {
    const c = wall[i], g = [c]; i++;
    while (g.length < size && i < wall.length && !!wall[i].only === !!c.only && wall[i].w.length === c.w.length) g.push(wall[i++]);
    steps.push({ cards: g, d: g.length > 1 ? 1100 : DELAY(c) });
  }
  return steps;
}
export function wallMs(wall, gone = []) { return 1400 + wallPlan(wall).reduce((a, x) => a + x.d, 0) + 600 + gone.length * 170 + (gone.length ? 2800 : 0) + 400; }

export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'star' && s.phase === 'pick') {
    if (owesStar(s, pid) && s.words[pid].includes(a.w)) { s.stars[pid] = a.w; if (!s.players.some(p => owesStar(s, p.pid))) result(s, now); }
    return s;
  }
  if (!a || s.phase !== 'play' || a.type !== 'word' || !s.players.some(p => p.pid === pid)) return s;
  const w = String(a.w || '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 16), mine = s.words[pid];
  const min = s.min || 3, why = w.length < min ? (min === 3 ? 'Three letters or more' : 'Four letters or more') : mine.includes(w) ? 'You already have that' : !trace(s.grid, w) ? 'Not in the grid' : DICT && !DICT.has(w) ? 'Not in our word list' : '';
  if (!why) mine.push(w);
  s.last[pid] = { w, ok: !why, why, k: (s.last[pid]?.k || 0) + 1 };
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') { check(s, rnd); toPlay(s, now); }
  else if (s.phase === 'play') endPlay(s, now);
  else if (s.phase === 'pick') result(s, now);
  else if (s.phase === 'result') { if (s.n >= s.max) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.n++; s.grid = makeGrid(rnd, ...dims(s.grid.length)); s.checked = false; s.all = []; s.result = null; s.phase = 'ready'; s.round++; s.deadline = now + TIMES.ready; check(s, rnd); } }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'ready') { check(s, rnd); if (now >= s.deadline && (s.checked || now >= s.deadline + 8000)) hostAct(s, 'next', now, rnd); return s; }   // waits a little for the word list
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'ready') return s.n === 1 ? 'Welcome to Tile Trail!' : say(['A new grid. Same rules.', 'Fresh letters.', 'One more storm.'], s.n);
  if (s.phase === 'play') return say(['Go!', 'Find them!', 'Start tracing!'], s.n);
  if (s.phase === 'pick') return `${say(['Time!', 'Pencils down.', 'And stop.'], s.n)} Star the word you think nobody else found.`;
  if (s.phase === 'result') return s.players.length > 1 && s.result?.found ? '' : say(['Time!', 'Pencils down.', 'And stop.'], s.n);
  if (s.phase === 'over') return `${winnerSay(ranking(s))} And that is the game. Thanks for playing!`.trim();
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') return s.n === 1 ? { sound: 'fanfare', wait: 1500, title: 'Tile Trail', sub: 'Find words in the grid' } : { sound: 'join', wait: 900, title: 'New Grid', sub: `Round ${s.n} of ${s.max}` };
  if (s.phase === 'play') return { sound: 'whoosh', wait: 0 };
  if (s.phase === 'pick') return { sound: 'vote', wait: 0 };
  if (s.phase === 'result') return s.settled ? null : { sound: 'drumroll', wait: 0 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Host lines on the round's haul (check 4), by what happened; none has a name or a found word in it (silent until
// recorded, except the first three, which are on file).
const HAUL = {
  none: ['Nobody found a single word!'],
  long: ['A seven-letter word! Somebody was paying attention.', 'Now that is a long word.', 'Big words on the wall tonight.'],
  only: ['Lots of words only one of you found. Double points for those.', 'Some sharp eyes out there. Nobody else spotted those.'],
  few: ['Plenty of words got away.', 'The grid kept most of its secrets.', 'So many words left on the board.'],
  good: ['A good haul.', 'That wall is full!', 'Busy fingers tonight.', 'Nice work, word hunters.'],
  close: ['Just a few points in it at the top.', 'Neck and neck on the scoreboard.'],
};
const pickIn = (a, n) => a[Math.abs(n) % a.length];
function haulLine(s) {
  const r = s.result, n = s.n, longest = Math.max(0, ...(r.wall || []).map(c => c.w.length)), only = (r.wall || []).filter(c => c.only).length;
  const pts = r.rows.map(x => x.pts).sort((a, b) => b - a), close = pts.length > 1 && pts[0] > 0 && pts[0] - pts[1] <= 200;
  if (!r.found) return s.players.length === 1 ? HAUL.few[0] : HAUL.none[0];
  const main = longest >= 7 ? pickIn(HAUL.long, n) : only >= 4 && s.players.length > 1 ? pickIn(HAUL.only, n) : r.found * 3 < r.total ? pickIn(HAUL.few, n) : pickIn(HAUL.good, n);
  return main + (close && s.players.length > 2 ? ' ' + pickIn(HAUL.close, n) : '');
}
export const REACTIONS = Object.values(HAUL).flat();
// Music by step (gap review, check 2): the last grid plays the tense part; the Word Wall keeps it low (renderTV).
export const tense = s => s.phase === 'play' && s.n >= s.max;
// The verdict on the haul comes once the Word Wall has finished (review 7 Dec, rule 2: it was said as the wall began).
export function cueEvent(s) {
  if (s.phase !== 'result' || !s.settled || !s.result) return null;
  const r = s.result;
  return { id: 'haul' + s.n, say: haulLine(s) };
}
// Mostly the short words a person spots first (22 Dec).
export function botAct(v, rnd = Math.random) {
  if (v.toStar) return rnd() < 0.5 ? { type: 'star', w: v.toStar[Math.floor(rnd() * Math.min(3, v.toStar.length))] } : null;   // one of its longest
  if (v.phase !== 'play' || !v._words?.length || rnd() > 0.6 + skill(v)) return null;
  const easy = [...v._words].sort((a, b) => a.length - b.length);
  return { type: 'word', w: easy[Math.floor(rnd() * rnd() * easy.length)] };
}

export function tvView(s, now = Date.now()) {
  const held = s.phase === 'result' && !s.settled;
  const v = { phase: s.phase, n: s.n, max: s.max, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s, held ? s.result.before : s.scores) };
  if (s.phase === 'over') return v;
  v.grid = s.grid; v.side = sideOf(s.grid); v.min = s.min || 3; v.solo = s.players.length < 2; v.level = s.level || 'classic';
  if (v.solo && s.par) v.par = s.par;
  if (s.phase === 'ready') { v.total = s.checked ? s.all.length : 0; }
  if (s.phase === 'play') { v.total = s.all.length; v.players = s.players.map(p => ({ name: p.name, n: s.words[p.pid].length })).sort((a, b) => b.n - a.n); }
  if (s.phase === 'pick') v.players = s.players.map(p => ({ name: p.name, n: s.words[p.pid].length, done: !owesStar(s, p.pid) }));
  if (s.phase === 'result') { const r = s.result; v.settled = !!s.settled;
    if (s.settled && s.n >= s.max && s.players.length > 1) v.bestWords = s.players.filter(p => s.bestW?.[p.pid]).map(p => ({ name: p.name, w: s.bestW[p.pid] })).sort((a, b) => a.w.length - b.w.length || (a.w < b.w ? -1 : 1)); v.rows = r.rows.map(x => ({ name: nameOf(s, x.pid), pts: x.pts, n: x.n, only: x.only, best: x.best })); v.missed = r.missed; v.total = r.total; v.found = r.found; v.path = r.rows[0]?.best[0] ? trace(s.grid, r.rows[0].best[0].w) : null;
    v.wall = (r.wall || []).map(c => ({ w: c.w, who: c.ps.map(pid => nameOf(s, pid)), only: c.only, star: !!c.star, pts: c.pts, path: trace(s.grid, c.w) }));
    v.gone = (r.gone || []).map(w => ({ w, path: trace(s.grid, w) }));
    v.people = s.players.map(p => ({ name: p.name, before: r.before[p.pid], pts: (r.rows.find(x => x.pid === p.pid) || {}).pts || 0 })); }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const held = s.phase === 'result' && !s.settled;
  const v = { phase: s.phase, n: s.n, max: s.max, score: held ? s.result.before[pid] : s.scores[pid] };
  if (s.phase === 'ready') v.grid = null;   // no head start: the letters appear for everyone at once
  if (s.phase === 'play') { v.grid = s.grid; v.side = sideOf(s.grid); v.min = s.min || 3; v.words = s.words[pid]; v.last = s.last[pid] || null; if (String(pid).startsWith('bot-')) v._words = s.all.filter(w => !s.words[pid].includes(w)).slice(0, 30); }
  if (s.phase === 'pick') { v.count = s.words[pid].length; v.star = s.stars[pid] || null; if (owesStar(s, pid)) v.toStar = [...s.words[pid]].sort((a, b) => b.length - a.length).slice(0, PICKS); }
  if (s.phase === 'result' && s.settled) { const r = s.result.rows.find(x => x.pid === pid); v.pts = r.pts; v.count = r.n; v.only = r.only; v.onlyW = r.onlyW || []; v.best = r.best; v.star = r.star; v.starOk = r.starOk; if (s.players.length < 2 && s.par) v.par = s.par; }
  // While the Word Wall plays, your own words tick in on the phone as the TV lands them (C109: phones sat idle).
  if (s.phase === 'result' && !s.settled) { let t = 1400; const mine = new Set(s.words[pid] || []); v.tick = []; for (const st of wallPlan(s.result.wall || [])) { for (const c of st.cards) if (mine.has(c.w)) v.tick.push({ w: c.w, pts: c.pts, only: c.only, star: !!c.star, at: t }); t += st.d; } }
  if (s.phase === 'result') v.settled = !!s.settled;
  if (s.phase === 'over') { const r = ranking(s), me = r.find(x => x.pid === pid); v.place = r.filter(x => x.score > me.score).length + 1; v.tied = r.filter(x => x.score === me.score).length > 1; v.winner = winnerLine(r); v.solo = r.length < 2; }
  return v;
}

// ---------- renderers ----------
const gridHtml = (grid, path, cls = '') => `<div class="wsgrid ${cls}" style="--n:${dims(grid.length)[0]};--r:${dims(grid.length)[1]}">${grid.map((ch, i) => `<i class="${path?.includes(i) ? 'lit' : ''}" ${path?.includes(i) ? `style="animation-delay:${1200 + path.indexOf(i) * 160}ms"` : ''}>${ch.toUpperCase()}</i>`).join('')}</div>`;

// ---------- the Word Wall (Tom's flag 121, preview approved 5 Dec) ----------
// Columns by length, cards land longest first; each card lights its path on the grid and ticks up its finders' scores.
// Gold ×2 cards: only one player found it. Then the longest few nobody found, dashed, and a spotlight on the longest.
// The wall is one element built once per grid and carried across the TV's redraws, so nothing replays.
const COLS = [['8+', l => l >= 8, '600+'], ['7', l => l === 7, '500'], ['6', l => l === 6, '400'], ['5', l => l === 5, '300'], ['4', l => l === 4, '200'], ['3', l => l === 3, '100']];
let wall = null;   // { key, el, timers }
const colOf = (w, cols) => cols.findIndex(c => c[1](w.length));
function stopWall() { if (wall) { wall.timers.forEach(clearTimeout); wall.ro?.disconnect(); globalThis.removeEventListener?.('resize', wall.fit); } wall = null; }
// How far a full column slides up: to the top of a card, so no word is left half cut off (Tom, 25 Dec).
const wide = w => [...w].reduce((n, ch) => n + ('ij'.includes(ch) ? 0.5 : 'mw'.includes(ch) ? 1.4 : 'oqgcdnhu'.includes(ch) ? 1.12 : 1), 0);   // roughly how wide a word is drawn
const slideTo = (st, over) => { if (over <= 0) return ''; const k = [...st.children].find(c => c.offsetTop - 8 >= over); return `translateY(${-(k ? k.offsetTop - 3 : over + 6)}px)`; };
function wallCard(c, miss, room = 0) {
  const d = document.createElement('div'), who = c.who || [], all = room > 1 && who.length === room;
  const faces = all ? [] : who.slice(0, who.length > 3 ? 2 : 3), named = !all && who.length === 1;   // one finder: the name; two or more: faces (two names were cut to one letter, review 7 Dec); everyone: "Everyone"
  const finders = miss ? '' : all ? '<b class="wwall-who all"><u>Everyone</u><u>All</u></b>' : faces.map(n => `<i class="sfmini" data-face="${esc(n)}" title="${esc(n)}"></i>${named ? `<b class="wwall-who">${esc(n)}</b>` : ''}`).join('') + (who.length > faces.length ? `<em>+${who.length - faces.length}</em>` : '');
  d.className = 'wwc' + (c.w.length >= 8 ? ' wwlong' : '') + (miss ? ' wwms' : c.only ? ' wwonly' + (c.star ? ' ww3' : '') : '') + (!miss && c.w.length >= 7 ? ' wwbig' : '');
  d.innerHTML = `<span class="w">${esc(c.w.toUpperCase())}</span><span class="f">${finders}<span class="p">${miss ? 'missed' : (c.star ? '★ ' : '') + '+' + c.pts.toLocaleString()}</span></span>`;
  d.addEventListener('animationend', () => d.classList.add('set'), { once: true });   // landed: stays still if the TV redraws
  return d;
}
function buildWall(v, key) {
  const min = v.min || 3, used = [...v.wall, ...v.gone].map(c => c.w.length);
  // Every length that will get a card has a column; a small haul is padded up to three columns with the nearest unused
  // lengths (review 7 Dec: the padding cut the long columns, so BRATTIER and every "missed" card had nowhere to land).
  let cols = COLS.filter(c => used.some(l => c[1](l)));
  if (cols.length < 3) {
    const lens = cols.map(c => (c[0] === '8+' ? 8 : +c[0])), near = l => (lens.length ? Math.min(...lens.map(x => Math.abs(x - l))) : l - min);
    const pad = COLS.filter(c => !cols.includes(c) && c[0] !== '8+' && +c[0] >= min).sort((a, b) => near(+a[0]) - near(+b[0]) || +a[0] - +b[0]).slice(0, 3 - cols.length);
    cols = COLS.filter(c => cols.includes(c) || pad.includes(c));
  }
  // Each column is as wide as its longest word needs, and its words are sized to fit it: never cut short with dots (Tom, 25 Dec).
  const words = [...v.wall, ...v.gone].map(c => c.w), longest = c => words.filter(w => c[1](w.length)).sort((a, b) => wide(b) - wide(a))[0] || 'word';
  const el = document.createElement('div'); el.className = 'wwall' + (v.people.length > 4 ? ' many' : '') + (cols.length > 4 ? ' slim' : ''); el.style.setProperty('--cols', cols.length);
  el.innerHTML = `<div class="wwside">${gridHtml(v.grid, null, 'wwgrid')}<div class="wwchips">${v.people.map(p => `<div class="wwchip" data-n="${esc(p.name)}"><i class="sfmini" data-face="${esc(p.name)}"></i><span>${esc(p.name)}</span><b>${(p.before || 0).toLocaleString()}</b></div>`).join('')}</div></div>
    <div class="wwcols" style="grid-template-columns:${cols.map(c => `minmax(0,${longest(c).length + 3}fr)`).join(' ')}">${cols.map(c => `<div class="wwcol"><h3>${c[0]}<small>${c[2]} each</small></h3><div class="wwvp"><div class="wwstack"></div></div></div>`).join('')}</div>
    <div class="wwspot"><div><p>${v.people.length > 1 ? 'Everyone missed…' : 'You missed…'}</p><strong></strong><em></em></div></div>`;
  const tiles = () => el.querySelectorAll('.wwgrid i'), chips = [...el.querySelectorAll('.wwchip')], score = Object.fromEntries(v.people.map(p => [p.name, p.before || 0]));
  const light = (path, cls = 'lit') => { const ts = tiles(); ts.forEach(t => t.classList.remove('lit', 'miss')); (path || []).forEach(i => ts[i]?.classList.add(cls)); };
  // Each card step changes the page, then measures it once (10 Dec, frame-rate log: on the onn box the result step froze
  // more than once a second; every card measured its column and restarted a chip's bump by measuring the page again).
  const follow = sts => { if (ro) return;  const over = sts.map(st => st.scrollHeight - st.parentElement.clientHeight); const to = sts.map((st, i) => slideTo(st, over[i])); sts.forEach((st, i) => (st.style.transform = to[i])); };
  const bump = (name, add) => { const c = chips.find(x => x.dataset.n === name); if (!c) return; score[name] += add; c.querySelector('b').textContent = score[name].toLocaleString(); if (!lite && c.animate) c.animate([{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 250, easing: 'ease' }); };
  const hit = names => chips.forEach(c => c.classList.toggle('hit', names.includes(c.dataset.n)));
  const lite = document.body.classList.contains('lite');
  let sfx = null, lastSound = 0; import('../sfx.js').then(m => (sfx = m)).catch(() => {});
  const sound = (n, force) => { const t = performance.now(); if (sfx && (force || t - lastSound > 140)) { lastSound = t; sfx.play(n); } };
  // Smooth mode (16 Dec, Tom: "buttery smooth"): a column follows its newest card when the page lays itself out anyway,
  // instead of measuring the wall again straight after each batch lands (a second full layout per batch on the onn).
  const ro = lite && typeof ResizeObserver === 'function' ? new ResizeObserver(es => es.forEach(e => { const st = e.target, over = st.offsetHeight - st.parentElement.clientHeight; st.style.transform = slideTo(st, over); })) : null;
  if (ro) el.querySelectorAll('.wwstack').forEach(st => ro.observe(st));
  // One measuring pass before the first card: a hidden card with the column's longest word says how much its text must shrink.
  const fit = () => { if (!el.isConnected) return; const vps = [...el.querySelectorAll('.wwvp')], ghosts = vps.map((vp, i) => { vp.parentElement.style.removeProperty('--fit'); const d = wallCard({ w: longest(cols[i]) }, true); d.classList.add('wwghost'); vp.append(d); return d.querySelector('.w'); });
    const k = ghosts.map(w => (w.scrollWidth > w.clientWidth ? (w.clientWidth / w.scrollWidth) * 0.96 : 1)); ghosts.forEach((w, i) => { w.parentElement.remove(); vps[i].parentElement.style.setProperty('--fit', k[i].toFixed(3)); }); };
  globalThis.addEventListener?.('resize', fit);
  const me = { key, el, n: 0, timers: [], ro, fit };
  // A wall that has left the screen (the end of "Show me a round") goes quiet (Tom, 10 Dec: popping after the demo).
  const at = (ms, fn) => me.timers.push(setTimeout(() => { if (wall !== me) return; if (me.el.isConnected) me.seen = true; else if (me.seen) return stopWall(); fn(); }, ms));
  const nf = () => document.getElementById('wsnf');
  let t = 1400;
  at(150, () => { fit(); el.classList.add('on'); });
  // Smooth mode (Tom, 16 Dec, after the onn 4K Pro froze about once a card): cards of the same column land together, a
  // batch every second or so, instead of one by one. Same total time, so the phones' own ticks still line up.
  let plan = wallPlan(v.wall);
  if (lite) { const out = []; for (const st of plan) { const p = out[out.length - 1], col = colOf(st.cards[0].w, cols); if (p && p.col === col && p.d < 3000) { p.cards.push(...st.cards); p.d += st.d; } else out.push({ cards: [...st.cards], d: st.d, col }); } plan = out; }
  for (const step of plan) {
    at(t, () => {
      const cs = step.cards, who = [...new Set(cs.flatMap(c => c.who))];
      const moved = new Set();
      cs.forEach(c => { const st = el.querySelectorAll('.wwstack')[colOf(c.w, cols)]; if (!st) return; const d = wallCard(c, false, v.people.length); st.appendChild(d); document.dispatchEvent(new CustomEvent('cc-faces', { detail: d })); moved.add(st); c.who.forEach(nm => bump(nm, c.pts)); me.n++; });
      follow([...moved]);
      light(cs.length === 1 ? cs[0].path : null); hit(who); if (nf()) nf().textContent = me.n;
      const c = cs[0]; sound(c.w.length >= 7 ? 'board-ding' : c.only ? 'coins' : 'reveal|pop', c.w.length >= 7);   // 'reveal': the game's own sound once recorded (check 3)
    });
    t += step.d;
  }
  at(t, () => { light(null); hit([]); }); t += 600;
  for (const g of v.gone.slice().reverse()) { at(t, () => { const st = el.querySelectorAll('.wwstack')[colOf(g.w, cols)]; if (!st) return; st.appendChild(wallCard({ w: g.w }, true)); follow([st]); }); t += 170; }
  if (v.gone.length) {
    const g = v.gone[0];
    at(t, () => { const sp = el.querySelector('.wwspot'); sp.querySelector('strong').textContent = g.w.toUpperCase(); sp.querySelector('em').textContent = `${g.w.length} letters · worth ${pointsFor(g.w.length).toLocaleString()}`; el.classList.add('spotting'); light(g.path, 'miss'); sound('crowd-aww', true); });
    t += 2800; at(t, () => { el.classList.remove('spotting'); light(null); });
  }
  at(t + 200, () => {
    const top = Math.max(...v.people.map(p => p.pts)); if (top > 0) { chips.forEach(c => c.classList.toggle('top', v.people.find(p => p.name === c.dataset.n)?.pts === top)); sound('cheer', true); }
    if (!lite) el.querySelectorAll('.wwstack').forEach(st => { const over = st.scrollHeight - st.parentElement.clientHeight; st.style.transform = ''; if (over > 0) { st.style.setProperty('--d', `${-over - 6}px`); st.style.setProperty('--t', `${Math.max(3, over / 18).toFixed(1)}s`); st.classList.add('roll'); } });
  });
  return me;
}
export function renderTV(v, el) {
  if (v.phase === 'result') import('../sfx.js').then(m => m.holdMusic(0.45, 0.6)).catch(() => {});   // the Word Wall keeps the music low (check 2)
  document.body.classList.toggle('day', true);
  // While the clock runs, each chip shows how many words that player has (rule 5: the list took half the panel).
  const found = v.phase === 'play' ? Object.fromEntries((v.players || []).map(p => [p.name, p.n])) : null;
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span>${found ? `<em class="wsn">${found[p.name] || 0} ${found[p.name] === 1 ? 'word' : 'words'}</em>` : ''}<b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  // Playing alone (C109): the grid's par, and your best grid on this TV at this level.
  const pb = v.solo ? bestOf(v.level) : 0, goal = v.solo && v.par ? `<span class="wsgoal">Par <b>${v.par.toLocaleString()}</b>${pb ? ` · Your best <b>${pb.toLocaleString()}</b>` : ''}</span>` : '';
  if (v.phase === 'ready') h = `<p class="cat">Grid ${v.n} of ${v.max}</p><div class="wsrow"><div class="wsgrid hide" style="--n:${v.side || 5};--r:${dims(v.grid.length)[1]}">${v.grid.map(() => '<i>?</i>').join('')}</div><div class="wsside"><h2 class="wshead">${v.left <= 3 ? v.left || 'GO' : 'Get ready'}</h2><p class="wsrule">Trace words through letters that touch, in any direction. Each tile once per word.</p><p class="wsrule">${v.min > 3 ? 'Four' : 'Three'} letters or more. Every letter past the second scores 100.${v.solo ? '' : ' A word nobody else finds scores <b>double</b>. Star one when time is up: it scores <b>triple</b>.'}</p>${goal ? `<p class="wsrule">${goal}</p>` : ''}</div></div>`;
  if (v.phase === 'play') h = `<p class="cat">Grid ${v.n} of ${v.max} · ${v.total} words hiding in here${v.min > 3 ? ' · 4+ letters' : ''}${goal ? ' · ' + goal : ''} <span class="clock small ${v.left <= 10 ? 'hurry' : ''}">${v.left}</span></p><div class="wsrow wsplay"><div class="wsrain">${gridHtml(v.grid)}<div class="wsstorm" aria-hidden="true"></div></div></div><button class="btn ghost" data-host="next">Stop the clock</button>`;
  if (v.phase === 'pick') h = `<p class="cat">Grid ${v.n} of ${v.max} · time! <span class="clock small ${v.left <= 3 ? 'hurry' : ''}">${v.left}</span></p><div class="wsrow">${gridHtml(v.grid)}<div class="wsside"><h2 class="wshead">Star one word</h2><p class="wsrule">Pick the one on your phone that you think nobody else found. If you're right, it scores <b>triple</b>.</p><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div></div></div><button class="btn ghost" data-host="next">Show the words</button>`;
  if (v.phase === 'result') {
    const key = 'w' + v.n + ':' + v.grid.join('');
    if (wall?.key !== key) { stopWall(); wall = buildWall(v, key); }
    // Alone: once the wall has finished, how the grid went against par and your best (kept on this TV).
    let solo = '';
    if (v.solo && v.par && v.settled) { const pts = v.people[0]?.pts || 0, pb = bestOf(v.level), isNew = pts > 0 && pts >= pb && saveBest(v.level, pts, key); solo = ` · <span class="wsgoal ${pts >= v.par ? 'made' : ''}">${pts >= v.par ? 'Beat par' : 'Par'} <b>${v.par.toLocaleString()}</b>${isNew ? ' · <b class="wspb">New personal best!</b>' : pb ? ` · Your best <b>${pb.toLocaleString()}</b>` : ''}</span>`; }
    h = `<p class="cat">Grid ${v.n} of ${v.max} · ${v.solo ? 'you' : 'the room'} found <b id="wsnf">${wall.n}</b> of ${v.total} words${solo}</p><div id="wwhere"></div>${v.bestWords?.length ? `<div class="wsbest"><p class="cat">Best words tonight</p><div class="wsbrow">${v.bestWords.map((b, i, a) => `<div class="wsbcard ${i === a.length - 1 && (!a[i - 1] || a[i - 1].w.length < b.w.length) ? 'top' : ''}" style="animation-delay:${(i * BEST_MS) / 1000}s"><b>${esc(b.w.toUpperCase())}</b><small>${esc(b.name)}</small>${i === a.length - 1 && (!a[i - 1] || a[i - 1].w.length < b.w.length) ? '<em>Longest!</em>' : ''}</div>`).join('')}</div></div>` : ''}<button class="btn" data-host="next">${v.n < v.max ? 'Next grid' : 'Finish'}</button>`;
    el.innerHTML = `<div class="stage solo ${v.fresh ? 'enter' : ''}"><div class="panel ws wsw">${h}</div></div>`;
    // A redraw inside the step keeps what has not changed (js/keepdom.js), the wall included: then there is no empty place to fill.
    const spot = el.querySelector('#wwhere'); if (spot) spot.replaceWith(wall.el); else if (!wall.el.isConnected) el.querySelector('.wsw .cat')?.after(wall.el);
    return;
  }
  stopWall();
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ws">${h}</div>${scores}</div>`;
}

// Personal best per level, kept on this TV (no names, nothing sent anywhere). A grid counts once: a redraw of the same
// result reads it back as the new best it already saved.
const PB = lvl => 'cc-grid-best-' + (lvl || 'classic');
function bestOf(lvl) { try { return +(JSON.parse(localStorage.getItem(PB(lvl)) || '{}').pts || 0); } catch { return 0; } }
function saveBest(lvl, pts, key) { try { const o = JSON.parse(localStorage.getItem(PB(lvl)) || '{}'); if (o.key === key) return true; if (pts > (o.pts || 0)) { localStorage.setItem(PB(lvl), JSON.stringify({ pts, key })); return true; } } catch {} return false; }

// A big pop-up for every word entered (Tom's flag 122): green with the points and a ding, or a red shake with the reason.
// It sits over the screen for a moment, outside the game's own drawing, so redraws don't cut it short.
function wordPop(last) {
  try {
    document.querySelector('.wspop')?.remove();
    const d = document.createElement('div'); d.className = 'wspop ' + (last.ok ? 'ok' : 'no');
    d.innerHTML = `<b>${esc(String(last.w || '').toUpperCase())}</b><span>${last.ok ? '+' + pointsFor(last.w.length).toLocaleString() : esc(last.why || 'Not a word')}</span>`;
    document.body.appendChild(d); setTimeout(() => d.remove(), last.ok ? 1100 : 1300);
    import('../sfx.js').then(m => { m.play(last.ok ? (last.w.length >= 6 ? 'board-ding' : 'pop') : 'thud'); m.buzz(last.ok ? 25 : [40, 40, 40]); }).catch(() => {});
  } catch {}
}
// The phone keeps the word being traced between redraws.
let cur = { key: '', path: [], lastK: 0 }, tickAt = { key: '', t: 0 };
// The bar at the top of the phone when there is nothing to tap: what to do now, not "Watch the TV".
export const phoneHelp = v => v.phase === 'pick' ? (v.toStar ? {} : { wait: true }) : v.phase === 'ready' ? { wait: true, calm: true, bar: '✋ Get ready' } : null;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = v.solo ? `<h2>Game over</h2><p class="say">You scored ${v.score.toLocaleString()} points.</p>` : `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'ready') { el.innerHTML = '<h2>Get ready…</h2><p class="say">The letters appear on GO. Drag or tap through letters that touch.</p>'; return; }
  if (v.phase === 'pick') {
    if (v.toStar) { el.innerHTML = starHtml('Star one word', 'Pick one you think nobody else found. If you are right, it pays triple.', v.toStar.map(w => ({ id: w, t: w.toUpperCase() })), v.toStar.length > 5 ? 2 : 1); starBind(el, w => send({ type: 'star', w })); }
    else el.innerHTML = v.star ? `<h2>★ ${esc(v.star.toUpperCase())}</h2><p class="say">Triple if nobody else found it.</p>` : `<h2>Time!</h2><p class="say">${v.count ? 'Watch the TV…' : 'No words this time.'}</p>`;
    return;
  }
  if (v.phase === 'result') {
    // Your words land on the phone as the TV's wall lands them (C109), timed from when this screen first came up.
    if (!v.settled) { const k = 'r' + v.n; if (tickAt.key !== k) tickAt = { key: k, t: Date.now() }; const el0 = Date.now() - tickAt.t;
      el.innerHTML = `<h2>Time! Watch the TV…</h2>${v.tick?.length ? `<p class="muted small">Your words, as they land:</p><div class="wstick">${v.tick.map(x => `<span class="${x.only ? 'gold' : ''}" style="animation-delay:${x.at - el0}ms">${x.star ? '★ ' : ''}${esc(x.w.toUpperCase())} <b>+${x.pts.toLocaleString()}</b></span>`).join('')}</div>` : '<p class="say">No words this time.</p>'}`; return; }
    // Your own result card (check 6): the haul, with one buzz (js/play.js).
    el.innerHTML = `<h2>Time!</h2>${payCard('ws' + v.n, v.count ? `${v.count} word${v.count === 1 ? '' : 's'}${v.best[0] ? ` · best: ${v.best[0].w.toUpperCase()}` : ''}` : 'No words this time', v.pts, v.pts > 0, `${v.par ? (v.pts >= v.par ? `Beat par (${v.par.toLocaleString()})! ` : `Par was ${v.par.toLocaleString()}. `) : ''}${v.star ? (v.starOk ? `★ ${v.star.toUpperCase()} was yours alone: triple! ` : `★ ${v.star.toUpperCase()}: someone else had it too. `) : ''}${v.only - (v.starOk ? 1 : 0) > 0 ? `Only you found ${(v.onlyW || []).map(w => w.toUpperCase()).join(', ')}${(k => k > 0 ? ` and ${k} more` : '')(v.only - (v.starOk ? 1 : 0) - (v.onlyW || []).length)} (×2)` : ''}`.trim())}<p class="muted">${v.score.toLocaleString()} points</p>`; return; }
  const key = 'g' + v.n; if (cur.key !== key) cur = { key, path: [], lastK: v.last?.k || 0 };
  const n = v.side || SIZE, min = v.min || 3;
  if (v.last && v.last.k > cur.lastK) { cur.lastK = v.last.k; wordPop(v.last); }
  const word = () => cur.path.map(i => v.grid[i]).join('');
  el.innerHTML = `<div class="wsword" id="wsw"></div><div class="wsgrid phone" id="wsg" style="--n:${n};--r:${dims(v.grid.length)[1]}">${v.grid.map((ch, i) => `<i data-i="${i}">${ch.toUpperCase()}</i>`).join('')}</div>
    <div class="row"><button class="btn ghost" id="wsc">Clear</button><button class="btn" id="wss">Enter word</button></div><p id="wsm" class="${v.last?.ok ? 'win' : 'lose'}">${v.last ? (v.last.ok ? `✓ ${esc(v.last.w.toUpperCase())} +${pointsFor(v.last.w.length)}` : `${esc(v.last.w.toUpperCase())}: ${esc(v.last.why)}`) : ''}</p>
    <p class="muted">${v.words.length ? `${v.words.length} found: ${v.words.slice().reverse().slice(0, 14).map(esc).join(', ')}` : 'No words yet'}</p>`;
  const g = el.querySelector('#wsg'), show = () => { el.querySelector('#wsw').textContent = word().toUpperCase() || ' '; g.querySelectorAll('i').forEach(t => t.classList.toggle('on', cur.path.includes(+t.dataset.i))); };
  const add = i => { const at = cur.path.indexOf(i); if (at === cur.path.length - 2 && at >= 0) cur.path.pop(); else if (at < 0 && (!cur.path.length || near(cur.path[cur.path.length - 1], i, n))) cur.path.push(i); show(); };
  const submit = () => { if (cur.path.length >= min) send({ type: 'word', w: word() }); else if (cur.path.length) wordPop({ w: word(), ok: false, why: min === 3 ? 'Three letters or more' : 'Four letters or more' }); cur.path = []; show(); };
  let dragging = false, moved = false;
  const tileAt = e => { const t = document.elementFromPoint(e.clientX, e.clientY); if (!t?.dataset?.i || !g.contains(t)) return -1; const r = t.getBoundingClientRect(); return Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width * 0.42 ? +t.dataset.i : -1; };   // the middle of a tile only, so diagonals are easy
  g.onpointerdown = e => { e.preventDefault(); const i = tileAt(e); if (i < 0) return; dragging = true; moved = false; add(i); };
  g.onpointermove = e => { if (!dragging) return; const i = tileAt(e); if (i >= 0 && i !== cur.path[cur.path.length - 1]) { moved = true; add(i); } };
  g.onpointerup = g.onpointercancel = () => { if (dragging && moved) submit(); dragging = false; };   // a drag enters the word when you let go; taps build it letter by letter
  el.querySelector('#wsc').onclick = () => { cur.path = []; show(); };
  el.querySelector('#wss').onclick = submit;
  show();
}

// The highlight reel (js/reel.js): the longest word most of the room found, then the longest one only one player saw.
export function reelPicks(s) {
  const all = [...(s.reel || [])].sort((a, b) => b.w.length - a.w.length || b.pts - a.pts), one = all.find(x => x.ps.length === 1), many = all.find(x => x.ps.length > 1 && x.ps.length * 2 >= s.players.length && x.w.length > 3);
  return [many && { kind: 'many', ...many }, one && { kind: 'one', ...one }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'one' ? quote({ kick: 'The word of the game', text: x.w.toUpperCase(), by: [N(x.ps[0])], byLine: 'Spotted only by', foot: `${x.w.length} letters, ${x.pts} points`, end: 'cheer' })
    : quote({ kick: 'Hiding in plain sight', text: x.w.toUpperCase(), mid: `${x.ps.length} players found it`, crowd: x.ps.map(N), foot: `${x.w.length} letters`, end: 'cheer' }));
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'ready' || s.phase === 'play';
export function addPlayer(s, p) { if (seat(s, p) && s.phase === 'play') s.words[p.pid] = []; }
