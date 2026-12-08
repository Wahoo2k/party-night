// Memory Match, everyone at once (5 Dec, Tom: rebuilt so nobody waits a turn). The TV shows the animal cards face up
// for a few seconds, then every phone gets the same cards face down and everyone hunts for pairs on their own phone at
// the same time. The TV shows the race. Two rounds; a pair is a point, clearing the board first is two more.
// All pictures, so kids who can't read yet can play.
import { esc, resultBeat } from '../ui.js';
import { pic } from '../art.js';
import { winnerLine } from './say.js';

export const meta = {
  id: 'memory',
  name: 'Memory Match',
  min: 1,
  max: 8,
  mins: 5,
  blurb: 'Look, remember, then everyone races to find the animal pairs on their own phone. All pictures!',
  kids: true,
};
export const REV = '2026-12-05-race';

export const PICS = ['🐶', '🐱', '🐸', '🐷', '🐮', '🐵', '🦁', '🐧', '🐢', '🐙', '🦄', '🐝', '🦖', '🐰', '🦊'];
export const NAMES = { '🐶': 'dog', '🐱': 'cat', '🐸': 'frog', '🐷': 'pig', '🐮': 'cow', '🐵': 'monkey', '🦁': 'lion', '🐧': 'penguin', '🐢': 'turtle', '🐙': 'octopus', '🦄': 'unicorn', '🐝': 'bee', '🦖': 'dinosaur', '🐰': 'bunny', '🦊': 'fox' };
export const TIMES = { look: 6000, play: 75000, peek: 1100, after: 6000 };
export const ROUNDS = 2, FIRST = 2;   // a pair is 1 point; clearing your board first is 2 more
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'memory', players: players.map(p => ({ pid: p.pid, name: p.name })), scores: {}, r: 0, rounds: opts.short ? 1 : ROUNDS, round: 0, phase: 'look', deadline: 0, eventId: 0, last: null };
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
  s.firstDone = null;
  s.phase = 'look'; s.round++; s.deadline = now + TIMES.look;
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const pairsOf = (s, pid) => s.b[pid].got.length / 2;
const cleared = (s, pid) => s.b[pid].got.length === s.cards.length;
function endRound(s, now) { s.phase = 'result'; s.round++; s.deadline = now + TIMES.after; }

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
      if (cleared(s, pid)) { me.doneAt = now; if (!s.firstDone) { s.firstDone = pid; s.scores[pid] += FIRST; } }
      if (s.players.every(p => cleared(s, p.pid))) endRound(s, now);
    } else me.peekUntil = now + TIMES.peek;
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'look') { s.phase = 'play'; s.round++; s.deadline = now + TIMES.play; }
  else if (s.phase === 'play') endRound(s, now);
  else if (s.phase === 'result') { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else deal(s, now, rnd); }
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
  if (s.phase === 'look') return s.r === 0 ? "Let's play Memory Match! Find two animals that are the same." : 'Find two animals that are the same.';
  if (s.phase === 'play') return 'Go!';
  if (s.phase === 'result') return s.players.every(p => cleared(s, p.pid)) ? 'Every pair is found! What a memory!' : "Time's up!";
  if (s.phase === 'over') { const r = ranking(s); return r[1] && r[0].score === r[1].score ? "It's a tie! Great memory, everyone!" : 'What a memory!'; }
  return '';
}
export function cue(s) {
  if (s.phase === 'look') return { sound: 'join', wait: 600, title: s.r === 0 ? 'Memory Match' : 'Round 2', sub: 'Look closely!' };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'All matched!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) {
  if (!s.eventId || !s.last) return null;
  return { id: s.eventId, sound: 'pop', say: '' };
}

export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'play' || v.done || v.peeking || rnd() < 0.55) return null;   // bots take their time
  const free = v.cards.filter(c => !c.got && !c.up);
  const up = v.cards.find(c => c.up && !c.got);
  if (up && rnd() < 0.5) { const twin = free.find(c => v._seen[c.i] === up.pic); if (twin) return { type: 'flip', i: twin.i }; }
  const c = free[Math.floor(rnd() * free.length)];
  return c ? { type: 'flip', i: c.i } : null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, rounds: s.rounds, cols: s.cols, n: s.cards.length, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'look' || s.phase === 'result') v.cards = s.cards.map((p, i) => ({ i, up: true, pic: p }));
  if (s.phase === 'play' || s.phase === 'result') v.race = s.players.map(p => ({ name: p.name, pairs: pairsOf(s, p.pid), done: cleared(s, p.pid), first: s.firstDone === p.pid }));
  return v;
}
export function phoneView(s, pid) {
  if (!s.b?.[pid]) return { phase: 'spectate' };
  const me = s.b[pid];
  const v = { phase: s.phase, r: s.r + 1, cols: s.cols, mine: s.scores[pid], pairs: pairsOf(s, pid), of: s.cards.length / 2, done: cleared(s, pid), peeking: !!me.peekUntil };
  if (s.phase === 'play') v.cards = s.cards.map((p, i) => { const got = me.got.includes(i), up = got || me.open.includes(i); return { i, got, up, pic: up ? p : null }; });
  if (s.phase === 'look') v._nocheer = 1;   // memorising: a calm screen, no cheer pad pulling eyes off the TV
  if (String(pid).startsWith('bot-')) v._seen = me.seen;
  if (s.phase === 'over') v.place = ranking(s).findIndex(x => x.pid === pid) + 1;
  return v;
}

const grid = (v, tap) => `<div class="mmgrid" style="--cols:${v.cols};--rows:${Math.ceil(v.cards.length / v.cols)}">${v.cards.map(c => `<button class="mmcard ${c.up ? 'up' : ''} ${c.got ? 'got' : ''}" ${tap && !c.up ? `data-i="${c.i}"` : 'disabled'}><span>${c.up ? pic(c.pic) : '⭐'}</span></button>`).join('')}</div>`;
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Pairs</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  const race = () => `<div class="mmrace">${v.race.map(p => `<div class="mmrow ${p.done ? 'done' : ''}"><i class="mmface" data-face="${esc(p.name)}"></i><b>${esc(p.name)}</b><span class="mmbar"><span style="width:${(200 * p.pairs) / v.n}%"></span></span><em>${p.first ? '🏆' : p.done ? '✓' : `${p.pairs}/${v.n / 2}`}</em></div>`).join('')}</div>`;
  let h;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else if (v.phase === 'look') h = `<p class="cat">Round ${v.r} of ${v.rounds}</p><h2>Look closely! <span class="clock small">${v.left}</span></h2>${grid(v)}`;
  else if (v.phase === 'play') h = `<p class="cat">Round ${v.r} of ${v.rounds} · find the pairs on your phone</p><h2>Go! <span class="clock small ${v.left <= 10 ? 'hurry' : ''}">${v.left}</span></h2>${race()}<button class="btn ghost" data-host="next">Stop the round</button>`;
  else {
    // The round's result in beats (js/ui.js resultBeat): who cleared first (or found the most) large, then the line.
    const first = v.race.find(p => p.first), most = Math.max(0, ...v.race.map(p => p.pairs)), tops = most ? v.race.filter(p => p.pairs === most).map(p => p.name) : [];
    const rb = first ? resultBeat({ kick: `Round ${v.r} of ${v.rounds}`, who: first.name, line: 'Found them all first!' }) : tops.length ? resultBeat({ kick: `Round ${v.r} of ${v.rounds} · time's up`, who: tops, line: tops.length > 1 ? 'Most pairs, together!' : 'Most pairs!' }) : `<p class="cat">Round ${v.r} of ${v.rounds}</p>`;
    h = `${rb}${race()}<button class="btn" data-host="next">${v.r < v.rounds ? 'Next round' : 'Finish'}</button>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (v.phase === 'look') { el.innerHTML = '<h2 class="kidturn">👀 Look at the TV!</h2><p class="say">Remember where the animals are.</p>'; return; }
  if (v.phase === 'result') { el.innerHTML = `<h2>${v.done ? '🎉 You found them all!' : '⏰ Time!'}</h2><p class="kidscore">${'⭐'.repeat(v.pairs) || '—'}</p>`; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? '🏆 You won!' : '🎉 Great job!'}</h2><p class="kidscore">${v.mine} ⭐</p>`; return; }
  if (v.done) { el.innerHTML = '<h2 class="win">🎉 All pairs found!</h2><p class="say">Watch the others on the TV.</p>'; return; }
  el.innerHTML = `<h2 class="kidturn">👉 Find the pairs!</h2><p class="kidscore">${'⭐'.repeat(v.pairs) || '—'}</p>${grid(v, true)}`;
  el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => { b.classList.add('up'); send({ type: 'flip', i: Number(b.dataset.i) }); }));
}
