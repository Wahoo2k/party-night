// Match Mates, everyone at once (5 Dec, Tom: rebuilt so nobody waits a turn). The TV shows the animal cards face up
// for a few seconds, then every phone gets the same cards face down and everyone hunts for pairs on their own phone at
// the same time. The TV shows the race. Two rounds; a pair is a point, clearing the board first is two more.
// All pictures, so kids who can't read yet can play.
// 8 Dec decisions: a card-table look with our own flat animals drawn in code (C100; the storybook paintings and the
// picnic backdrop are gone); 15 seconds to finish once someone clears their board (C098); a kid's board starts with a
// few pairs already found (C099), so the little ones aren't always last.
import { esc, resultBeat } from '../ui.js';
import { quote } from '../reel.js';
import { critter, CRITTER_IDS } from './critters.js';
import { winnerLine, topNames, LINES, nth } from './say.js';

export const meta = {
  id: 'memory',
  name: 'Match Mates',
  min: 1,
  max: 8,
  mins: 5,
  blurb: 'Look, remember, then everyone races to find the animal pairs on their own phone. All pictures!',
  kids: true,
};
export const REV = '2026-12-08-critters';   // cards are animal ids drawn in code; hurry-up; kids' head start

export const PICS = CRITTER_IDS;
export const TIMES = { look: 6000, play: 75000, peek: 1100, after: 6000, hurry: 15000 };
export const HEAD_START = [2, 3];   // pairs already found on a kid's board, round 1 and round 2
export const ROUNDS = 2, FIRST = 2;   // a pair is 1 point; clearing your board first is 2 more
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'memory', players: players.map(p => ({ pid: p.pid, name: p.name })), kids: (opts.kids || []).filter(k => players.some(p => p.pid === k)), scores: {}, r: 0, rounds: opts.short ? 1 : ROUNDS, round: 0, phase: 'look', deadline: 0, eventId: 0, last: null };
  s.players.forEach(p => (s.scores[p.pid] = 0));
  deal(s, Date.now(), rnd);
  return s;
}
function deal(s, now, rnd) {
  const pairs = s.r === 0 ? 6 : 8;   // the second board is bigger
  const pics = shuffle([...PICS], rnd).slice(0, pairs);
  s.cards = shuffle([...pics, ...pics], rnd);
  s.cols = 4;
  s.b = {}; s.players.forEach(p => (s.b[p.pid] = { got: [], open: [], peekUntil: 0, seen: {}, doneAt: 0 }));
  // A kid's head start: the same pairs on every kid's board, already turned up and counted.
  const head = s.kids?.length ? shuffle([...pics], rnd).slice(0, HEAD_START[Math.min(s.r, HEAD_START.length - 1)]) : [];
  for (const k of s.kids || []) {
    const me = s.b[k]; if (!me) continue;
    head.forEach(p => s.cards.forEach((c, i) => { if (c === p) me.got.push(i); }));
    me.head = head.length; s.scores[k] += head.length;
  }
  s.firstDone = null; s.hurry = false;
  s.phase = 'look'; s.round++; s.deadline = now + TIMES.look + (pairs - 6) * 1000;   // the bigger board gets longer to look
}
// Tied for most pairs: the one who cleared their boards faster gets 1 more and the win.
function breakTie(s) {
  const top = Math.max(...s.players.map(p => s.scores[p.pid])), tied = s.players.filter(p => s.scores[p.pid] === top);
  if (tied.length < 2 || !s.time) return;
  const best = [...tied].sort((a, b) => (s.time[a.pid] ?? 1e12) - (s.time[b.pid] ?? 1e12));
  if ((s.time[best[0].pid] ?? 1e12) === (s.time[best[1].pid] ?? 1e12)) return;
  s.scores[best[0].pid] += 1; s.tieBreak = best[0].pid;
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const pairsOf = (s, pid) => s.b[pid].got.length / 2;
const cleared = (s, pid) => s.b[pid].got.length === s.cards.length;
function endRound(s, now) {
  // Time to clear each board, kept for a tie at the top (Tom, 19 Dec: review pick, fewer shared wins).
  s.time = s.time || {}; for (const p of s.players) { const d = s.b[p.pid]?.doneAt; s.time[p.pid] = (s.time[p.pid] || 0) + Math.max(0, (d || now) - (s.playAt || now)) + (d ? 0 : 1000); }
  for (const p of s.players) { const b = s.b[p.pid]; if (b) (s.reel ||= []).push({ pid: p.pid, ms: b.doneAt && !b.head ? b.doneAt - (s.playAt || now) : 0, miss: b.misses || 0, pairs: s.cards.length / 2 }); }   // for the highlight reel
  s.allClear = s.players.every(p => cleared(s, p.pid)); s.phase = 'result'; s.round++; s.deadline = now + TIMES.after; }

export function act(s, pid, a, now = Date.now()) {
  if (!a || s.phase !== 'play' || !s.b[pid] || a.type !== 'flip') return s;
  const me = s.b[pid], i = Number(a.i);
  if (me.peekUntil) { if (now < me.peekUntil) return s; me.open = []; me.peekUntil = 0; }   // a fast tap closes the miss
  if (!(i >= 0 && i < s.cards.length) || me.got.includes(i) || me.open.includes(i)) return s;
  me.open.push(i); me.seen[i] = s.cards[i];
  if (me.open.length === 2) {
    const [x, y] = me.open;
    if (s.cards[x] === s.cards[y]) {
      me.got.push(x, y); me.open = []; s.scores[pid]++; s.eventId++; s.last = { pid, pic: s.cards[x] };
      if (cleared(s, pid)) { me.doneAt = now; s.last.clear = true; if (!s.firstDone) { s.firstDone = pid; s.scores[pid] += FIRST; s.last.first = true; if (s.players.length > 1 && s.deadline > now + TIMES.hurry) { s.deadline = now + TIMES.hurry; s.hurry = true; } } }
      if (s.players.every(p => cleared(s, p.pid))) endRound(s, now);
    } else { me.peekUntil = now + TIMES.peek; me.misses = (me.misses || 0) + 1; }
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'look') { s.phase = 'play'; s.round++; s.deadline = now + TIMES.play; s.playAt = now; }
  else if (s.phase === 'play') endRound(s, now);
  else if (s.phase === 'result') { s.r++; if (s.r >= s.rounds) { breakTie(s); s.phase = 'over'; s.round++; s.deadline = 0; } else deal(s, now, rnd); }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'play') for (const me of Object.values(s.b)) if (me.peekUntil && now >= me.peekUntil) { me.open = []; me.peekUntil = 0; }
  if (s.phase !== 'over' && now >= s.deadline) hostAct(s, 'next', now, rnd);
  return s;
}
// A latecomer joins with a fresh board.
export function addPlayer(s, p) { if (s.b[p.pid]) return; s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.b[p.pid] = { got: [], open: [], peekUntil: 0, seen: {}, doneAt: 0 }; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  if (s.phase === 'look') return s.r === 0 ? "Let's play Match Mates! Find two animals that are the same." : 'Find two animals that are the same.';
  if (s.phase === 'play') return 'Go!';
  if (s.phase === 'result') return s.allClear ? 'What a memory!' : "Time's up!";   // "Every pair is found!" had no clip
  if (s.phase === 'over') { const r = ranking(s); return r[1] && r[0].score === r[1].score ? "It's a tie! Great memory, everyone!" : 'Great memory, everyone!'; }
  return '';
}
export function cue(s) {
  if (s.phase === 'look') return { sound: 'join', wait: 600, title: s.r === 0 ? 'Match Mates' : 'Round 2', sub: 'Look closely!' };
  // "All matched!" only when every board was cleared (review 7 Dec: it said so when time ran out too).
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: s.allClear ? 'All matched!' : 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) {
  // A pair pops; a cleared board dings; the first to clear gets a fanfare and a line (review 7 Dec: the TV was dead).
  if (!s.eventId || !s.last) return null;
  return { id: s.eventId, sound: s.last.first ? 'fanfare' : s.last.clear ? 'ding' : 'pop', say: s.last.first && s.players.length > 1 ? nth(LINES.found, s.eventId) : '' };
}

// Bots pace their own flips (_now skips the shared 2-8 s thinking pause, which with a coin flip on top made about one
// flip in 10 s: no bot ever found a pair, review 7 Dec). About a flip every 1.7 s, and they remember some of what they saw.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'play' || v.done || v.peeking || rnd() < 0.4) return null;
  const free = v.cards.filter(c => !c.got && !c.up), seen = v._seen || {};
  const up = v.cards.find(c => c.up && !c.got);
  if (up && rnd() < 0.6) { const twin = free.find(c => seen[c.i] === up.pic); if (twin) return { type: 'flip', i: twin.i, _now: true }; }
  if (!up && rnd() < 0.4) { const known = free.find(c => seen[c.i] && free.some(d => d.i !== c.i && seen[d.i] === seen[c.i])); if (known) return { type: 'flip', i: known.i, _now: true }; }
  const c = free[Math.floor(rnd() * free.length)];
  return c ? { type: 'flip', i: c.i, _now: true } : null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, rounds: s.rounds, cols: s.cols, n: s.cards.length, hurry: !!s.hurry && s.phase === 'play', left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'look' || s.phase === 'result') v.cards = s.cards.map((p, i) => ({ i, up: true, pic: p }));
  if (s.phase === 'play' || s.phase === 'result') v.race = s.players.map(p => { const g = s.b[p.pid].got; return { name: p.name, pairs: pairsOf(s, p.pid), done: cleared(s, p.pid), first: s.firstDone === p.pid, last: g.length ? s.cards[g[g.length - 1]] : null }; });
  return v;
}
export function phoneView(s, pid) {
  if (!s.b?.[pid]) return { phase: 'spectate' };
  const me = s.b[pid];
  const v = { phase: s.phase, r: s.r + 1, cols: s.cols, hurry: !!s.hurry && s.phase === 'play', head: me.head || 0, mine: s.scores[pid], pairs: pairsOf(s, pid), of: s.cards.length / 2, done: cleared(s, pid), peeking: !!me.peekUntil, misses: me.misses || 0 };
  if (s.phase === 'play' || s.phase === 'result') v.found = me.got.filter((_, k) => k % 2 === 0).map(i => s.cards[i]);   // the animals you've matched, in order
  if (s.phase === 'play') v.cards = s.cards.map((p, i) => { const got = me.got.includes(i), up = got || me.open.includes(i); return { i, got, up, pic: up ? p : null }; });
  if (s.phase === 'look') v._nocheer = 1;   // memorising: a calm screen, no cheer pad pulling eyes off the TV
  if (String(pid).startsWith('bot-')) v._seen = me.seen;
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
// The line at the top of the phone (DESIGN rule 13). Memorising is a calm screen (no cheer pad, see _nocheer).
export function phoneHelp(v) {
  if (v.phase === 'look') return { wait: true, calm: true, now: 'Remember where the animals are.' };
  if (v.phase === 'play') return v.done ? { wait: true } : v.hurry ? { now: 'Hurry! Someone found them all.' } : { now: 'Tap two cards to find a pair.' };
  if (v.phase === 'result') return { wait: true };
  return null;
}

// Face-down cards show a patterned back with no picture (review 7 Dec: a ⭐ back was also the pair count).
const grid = (v, tap) => `<div class="mmgrid" style="--cols:${v.cols};--rows:${Math.ceil(v.cards.length / v.cols)}">${v.cards.map(c => `<button class="mmcard ${c.up ? 'up' : ''} ${c.got ? 'got' : ''}" ${tap && !c.up ? `data-i="${c.i}"` : 'disabled'}><span>${c.up ? critter(c.pic) : ''}</span></button>`).join('')}</div>`;
// The animals a phone has matched, small, in a row that keeps its height (empty before the first pair).
const gotRow = v => `<p class="mmgot">${(v.found || []).map(p => `<span>${critter(p)}</span>`).join('')}</p>`;
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Pairs</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  // Each pair found pops the animal onto that player's row and their face bounces (review 7 Dec: the TV was dead).
  const race = () => `<div class="mmrace">${v.race.map(p => { const k = `m${v.r}-${esc(p.name)}-${p.pairs}`; return `<div class="mmrow ${p.done ? 'done' : ''}"><i class="mmface" data-face="${esc(p.name)}" ${p.pairs && v.phase === 'play' ? `data-pop="${k}f" data-snd="none"` : ''}></i><b>${esc(p.name)}</b><span class="mmbar"><span style="width:${(200 * p.pairs) / v.n}%"></span></span><span class="mmlast" ${p.last ? `data-pop="${k}" data-snd="none"` : ''}>${p.last ? critter(p.last) : ''}</span><em>${p.first ? '🏆' : p.done ? '✓' : `${p.pairs}/${v.n / 2}`}</em></div>`; }).join('')}</div>`;
  let h;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else if (v.phase === 'look') h = `<p class="cat">Round ${v.r} of ${v.rounds}</p><h2>Look closely! <span class="clock small">${v.left}</span></h2>${grid(v)}`;
  else if (v.phase === 'play') h = `<p class="cat">Round ${v.r} of ${v.rounds} · find the pairs on your phone</p><h2>${v.hurry ? '⏱ Hurry! 15 seconds' : 'Go!'} <span class="clock small ${v.hurry || v.left <= 10 ? 'hurry' : ''}">${v.left}</span></h2>${race()}<button class="btn ghost" data-host="next">Stop the round</button>`;
  else {
    // The round's result in beats (js/ui.js resultBeat): who cleared first (or found the most) large, then the line.
    const first = v.race.find(p => p.first), most = Math.max(0, ...v.race.map(p => p.pairs)), tops = most ? v.race.filter(p => p.pairs === most).map(p => p.name) : [];
    const rb = first ? resultBeat({ kick: `Round ${v.r} of ${v.rounds}`, who: first.name, line: v.race.length > 1 ? 'Found them all first!' : 'Found them all!', pts: FIRST }) : tops.length ? resultBeat({ kick: `Round ${v.r} of ${v.rounds} · time's up`, who: tops, line: v.race.length < 2 ? `Found ${most} pair${most === 1 ? '' : 's'}` : tops.length > 1 ? 'Most pairs, together!' : 'Most pairs!' }) : `<p class="cat">Round ${v.r} of ${v.rounds}</p>`;
    h = `${rb}${race()}<button class="btn" data-host="next">${v.r < v.rounds ? 'Next round' : 'Finish'}</button>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel mm-${v.phase}">${h}</div>${scores}</div>`;
}
let lastMiss = 0;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🧩 Remember along!</h2><p class="say">You are watching this game. Try to remember the animals too!</p>'; return; }
  // A miss: a short double buzz as the cards turn back (review 7 Dec: no feel on a miss).
  if (v.phase === 'play' && v.peeking && v.misses !== lastMiss) { lastMiss = v.misses; import('../sfx.js').then(m => m.buzz([90, 60, 90])).catch(() => {}); }
  if (v.phase === 'look') { el.innerHTML = '<div class="huntbig ready mmlook">👀<b>Look at the TV!</b></div>'; return; }
  if (v.phase === 'result') { el.innerHTML = `<h2>${v.done ? '🎉 You found them all!' : '⏰ Time!'}</h2>${gotRow(v)}`; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Great job!'}</h2><p class="kidscore">⭐ ${v.mine}</p>`; return; }
  if (v.done) { el.innerHTML = `<h2 class="win">🎉 All pairs found!</h2>${gotRow(v)}`; return; }
  el.innerHTML = `${gotRow(v)}${grid(v, true)}`;   // the hurry-up is the line at the top (phoneHelp), so the board doesn't move
  el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => { b.classList.add('up'); send({ type: 'flip', i: Number(b.dataset.i) }); }));
}

// The highlight reel (js/reel.js): the board that took the most tries, then the fastest one to clear.
export function reelPicks(s) {
  const all = s.reel || [], miss = [...all].sort((a, b) => b.miss - a.miss)[0], fast = all.filter(x => x.ms > 0).sort((a, b) => a.ms - b.ms)[0];
  return [miss?.miss > 3 && { kind: 'miss', ...miss }, fast && { kind: 'fast', ...fast }].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => x.kind === 'miss' ? quote({ kick: 'It was right there a second ago', text: `${x.miss} wrong pairs`, by: [nameOf(s, x.pid)], byLine: 'Turned over by', mood: 'sad', foot: 'All on one board' })
    : quote({ kick: 'The fastest board of the game', text: `${(x.ms / 1000).toFixed(1)} seconds`, by: [nameOf(s, x.pid)], byLine: 'Cleared by', foot: `All ${x.pairs} pairs found`, end: 'cheer' }));
}
