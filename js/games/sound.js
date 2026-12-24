// Noise Complaint, the guessing version (5 Dec, Tom chose it: voting for the funniest pair fell flat). Everyone gets a
// secret situation on their phone ("Dad trying to sneak a snack at 2 am") and answers it with two sounds from their hand,
// all at the same time. Then the TV plays each player's sounds in turn, and everyone else picks which of four
// situations it was. A right guess scores; the noise-maker scores for everyone who got it. The last round is the
// Mash-up: three sounds, double points.
import { seat } from './seat.js';
import { acted, away, awayRound } from './away.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, winnerSay } from './say.js';
import { rec } from '../recorded.js';
import { voterFaces } from '../reveal.js';
import { CARDS, PROMPTS } from './sound-bank.js';
import { fitsOf, telling } from './sound-fit.js';
import { freshFirst, remember } from './cards.js';

export const meta = {
  id: 'sound',
  name: 'Noise Complaint',
  min: 3,
  max: 10,
  kids: true,
  blurb: 'Make a secret situation out of silly sounds. Everyone guesses what it was.',
};

export const REV = '2026-12-05-guess';
export const TIMES = { pick: 40000, intro: 2500, second: 3200, guess: 12000, show: 6800, replay: 3900, again: 1800 };   // show: the reveal's beats (about 3.6 s), then the noise once more, now that everyone knows (24 Dec)
export const showMs = s => Math.max(TIMES.show, TIMES.replay + (need(s) - 1) * TIMES.again + 3000);
export const HAND = 6, GUESS_PTS = 100, MAKER_PTS = 100, OPTIONS = 4;
export const need = s => (s.n >= s.max && s.max > 1 ? 3 : 2);
const mult = s => (s.n >= s.max && s.max > 1 ? 2 : 1);
const L = 'ABCD';
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const available = () => { const ok = CARDS.map((_, i) => i).filter(i => rec.sfx.has(CARDS[i][0])); return ok.length >= 30 ? ok : CARDS.map((_, i) => i); };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
export const listenMs = s => TIMES.intro + need(s) * TIMES.second;

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const ps = players.map(p => ({ pid: p.pid, name: p.name }));
  const s = {
    game: 'sound', players: ps, round: 0, scores: Object.fromEntries(ps.map(p => [p.pid, 0])),
    // Situations not used in recent games on this TV come first (the TV keeps usedPrompts).
    max: (opts.short ? 1 : opts.long ? 4 : 3) + (!opts.short && ps.length <= 4 ? 1 : 0), n: 0,   // 9 Dec (Tom): 3 rounds (Long 4); a bot game ran under 2 minutes. 19 Dec (review pick): one more round at 3–4 players, whose games ended in about two minutes
    usedPrompts: remember((prev?.usedPrompts || []).filter(i => i < PROMPTS.length), [], PROMPTS.length),
    pool: freshFirst(PROMPTS.map((_, i) => i), (prev?.usedPrompts || []).filter(i => i < PROMPTS.length), rnd).reverse(), deck: [],   // pool is drawn from the end: the least recently shown first
    hands: Object.fromEntries(ps.map(p => [p.pid, []])),
    secret: {}, picks: {}, order: [], at: 0, options: [], guesses: {}, result: null, phase: 'pick', deadline: 0, swapped: {},
  };
  ask(s, Date.now() + 3000, rnd);
  return s;
}
function draw(s, rnd) { if (!s.deck.length) { const held = new Set(Object.values(s.hands).flat()); s.deck = shuffle(available().filter(i => !held.has(i)), rnd); } return s.deck.pop(); }
function prompt(s, rnd) { if (!s.pool.length) s.pool = freshFirst(PROMPTS.map((_, i) => i), s.usedPrompts, rnd).reverse(); const k = s.pool.pop(); if (s.usedPrompts) s.usedPrompts = remember(s.usedPrompts, [k], PROMPTS.length); return k; }
// Every hand can say something about its secret: at least as many telling sounds as the round asks for (24 Dec: of six
// random sounds out of 130, three hands in four held none). The rest stay random. `not`: sounds just handed back.
function suit(s, pid, rnd, not = [], trade = false) {
  const h = s.hands[pid], fits = fitsOf(s.secret[pid]), ok = new Set(available()), taken = new Set(Object.values(s.hands).flat());
  const want = telling(s.secret[pid], rnd).filter(c => ok.has(c) && !taken.has(c)).sort((a, b) => not.includes(a) - not.includes(b));   // handed-back ones only when nothing else fits
  while (h.filter(c => fits.includes(c)).length < need(s) && want.length) {
    const out = h.findIndex(c => !fits.includes(c)), c = want.shift(), at = s.deck.indexOf(c); if (out < 0) break;
    if (at >= 0) s.deck.splice(at, 1); s.deck.unshift(h[out]); h[out] = c;
  }
  // Still short: trade for one that is only filler in somebody else's hand (while dealing, before anyone has looked).
  if (trade) for (const c of telling(s.secret[pid], rnd)) {
    if (h.filter(x => fits.includes(x)).length >= need(s)) break;
    const q = s.players.map(p => p.pid).find(x => x !== pid && s.hands[x].includes(c) && !fitsOf(s.secret[x]).includes(c)), out = h.findIndex(x => !fits.includes(x));
    if (q !== undefined && out >= 0) { s.hands[q][s.hands[q].indexOf(c)] = h[out]; h[out] = c; }
  }
  shuffle(h, rnd);
}
function ask(s, now, rnd) {
  awayRound(s); s.n++; s.picks = {}; s.secret = {}; s.order = []; s.at = 0; s.result = null;
  s.players.forEach(({ pid }) => { s.secret[pid] = prompt(s, rnd); const h = s.hands[pid]; while (h.length < HAND) { const c = draw(s, rnd); if (c === undefined) break; h.push(c); } });
  s.players.forEach(({ pid }) => suit(s, pid, rnd, [], true));
  s.phase = 'pick'; s.round++; s.deadline = now + TIMES.pick;
}
function toGuess(s, now, rnd) {
  const made = s.players.map(p => p.pid).filter(pid => s.picks[pid] || !away(s, pid));   // nobody guesses a noise from somebody who walked away
  s.players.forEach(({ pid }) => { if (!s.picks[pid]) { const f = fitsOf(s.secret[pid]); s.picks[pid] = [...s.hands[pid]].sort((a, b) => f.includes(b) - f.includes(a)).slice(0, need(s)); } });
  s.order = shuffle(made, rnd); s.at = 0;
  startGuess(s, now, rnd);
}
function startGuess(s, now, rnd) {
  const pid = s.order[s.at], used = new Set(Object.values(s.secret)), decoys = [];
  // three other situations (C116): one other player's secret (so nobody can rule the room's secrets out), then two
  // from the pool, so a small room doesn't see the same decoys on every turn
  for (const p of shuffle(s.order.filter(x => x !== pid), rnd)) if (decoys.length < 1 && s.secret[p] !== s.secret[pid]) decoys.push(s.secret[p]);
  // the other two come off the same fresh pile as the secrets and count as shown (14 Dec, Tom: repeats; random picks
  // from the whole list showed about 36 situations a game that the TV never remembered)
  while (decoys.length < OPTIONS - 1) {
    let j = s.pool.length - 1; while (j >= 0 && (s.pool[j] === s.secret[pid] || decoys.includes(s.pool[j]) || used.has(s.pool[j]))) j--;
    let k; if (j >= 0) k = s.pool.splice(j, 1)[0]; else { k = Math.floor(rnd() * PROMPTS.length); if (k === s.secret[pid] || decoys.includes(k) || used.has(k)) continue; }
    decoys.push(k); if (s.usedPrompts) s.usedPrompts = remember(s.usedPrompts, [k], PROMPTS.length);
  }
  s.options = shuffle([s.secret[pid], ...decoys], rnd);
  s.guesses = {}; s.result = null;
  s.phase = 'guess'; s.round++; s.listenAt = now; s.deadline = now + listenMs(s) + TIMES.guess;
}
function show(s, now) {
  const pid = s.order[s.at], right = s.options.indexOf(s.secret[pid]);
  const got = Object.fromEntries(s.players.map(p => [p.pid, 0])), hits = s.players.filter(p => p.pid !== pid && s.guesses[p.pid] === right).map(p => p.pid);
  hits.forEach(h => (got[h] += GUESS_PTS * mult(s)));
  got[pid] += hits.length * MAKER_PTS * mult(s);
  const before = { ...s.scores }; s.players.forEach(p => (s.scores[p.pid] += got[p.pid]));
  s.result = { pid, right, hits, got, before };
  (s.reel ||= []).push({ by: pid, q: s.secret[pid], cards: s.picks[pid].slice(), hits, of: s.players.length - 1 });   // for the highlight reel
  s.phase = 'show'; s.round++; s.deadline = now + showMs(s);
}
function after(s, now, rnd) {
  if (s.at + 1 < s.order.length) { s.at++; return startGuess(s, now, rnd); }
  s.players.forEach(({ pid }) => { s.hands[pid] = s.hands[pid].filter(c => !s.picks[pid].includes(c)); });
  if (s.n >= s.max) { s.phase = 'over'; s.round++; s.deadline = 0; } else ask(s, now, rnd);
}
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  acted(s, pid);
  if (s.phase === 'pick' && a.type === 'pick' && !s.picks[pid]) {
    const c = (a.cards || []).map(Number);
    if (c.length !== need(s) || new Set(c).size !== c.length || !c.every(x => s.hands[pid].includes(x))) return s;
    s.picks[pid] = c;
    if (s.players.every(p => s.picks[p.pid])) toGuess(s, now, rnd);
  } else if (s.phase === 'pick' && a.type === 'swap' && !s.picks[pid] && s.swapped[pid] !== s.n) {
    s.swapped[pid] = s.n; const old = s.hands[pid]; s.hands[pid] = [];
    while (s.hands[pid].length < HAND) { const c = draw(s, rnd); if (c === undefined) break; s.hands[pid].push(c); }
    suit(s, pid, rnd, old); s.deck.unshift(...old.filter(c => !s.hands[pid].includes(c)));
  } else if (s.phase === 'guess' && a.type === 'guess' && s.guesses[pid] === undefined && pid !== s.order[s.at]) {
    const i = Number(a.i); if (!Number.isInteger(i) || i < 0 || i >= s.options.length) return s;
    s.guesses[pid] = i;
    // A quick room had the answer up before the second sound was heard: the noise always plays to its end (24 Dec).
    if (s.players.every(p => p.pid === s.order[s.at] || s.guesses[p.pid] !== undefined)) { const heardAt = (s.listenAt || 0) + listenMs(s); if (now >= heardAt) show(s, now); else s.deadline = heardAt; }
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'pick') toGuess(s, now, rnd);
  else if (s.phase === 'guess') show(s, now);
  else if (s.phase === 'show') after(s, now, rnd);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const rot = (list, n) => list[((n % list.length) + list.length) % list.length];

export function narration(s) {
  if (s.phase === 'pick') return s.n === 1 ? 'Welcome to Noise Complaint! Everyone has a secret situation on their phone. Make it out of two sounds.' : s.n >= s.max ? 'The Mash-up! A new secret, three sounds, double points.' : `${s.n === 2 ? 'Round two.' : 'New round.'} Everyone has a secret situation on their phone. Make it out of two sounds.`;
  if (s.phase === 'guess' && s.at === 0) return rot(['Ears open. What is going on here?', 'Listen closely. What is this?', 'What are we hearing?'], s.n);
  // More from the host (review #41: nine lines a game was too quiet). No names, so every line can be recorded.
  if (s.phase === 'show' && s.result) { const h = s.result.hits.length, all = h && h >= s.players.length - 1;
    return all ? rot(['Everybody heard it!', 'Crystal clear.', 'Too easy.', 'A full house of ears!', 'That sound spoke for itself.', 'Loud and clear.'], s.n + s.at) : h ? rot(['Some of you have good ears.', 'A few of you got it.', 'Good ears over there.', 'Half the room is listening.', 'A few sharp ears tonight.', 'Some of you were paying attention.'], s.n + s.at) : rot(['Nobody got it. Strange noises.', 'Not one of you!', 'That one fooled the room.', 'Complete mystery.', 'What on earth was that?', 'The room is stumped.'], s.n + s.at); }
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'And that is the game. Thanks for playing!');
  return '';
}
export function cue(s) {
  if (s.phase === 'pick') return s.n === 1 ? { sound: 'fanfare', wait: 2600, title: 'Noise Complaint', sub: 'Make a secret out of sounds' } : s.n >= s.max ? { sound: 'fanfare', wait: 1800, title: 'The Mash-up', sub: 'Three sounds · double points' } : { sound: 'vote', wait: 1200, title: `Round ${s.n}`, sub: 'A new secret · two sounds' };
  // The reveal comes in beats (renderTV): the guesses' faces first, then the right one lights up with its own sound, then
  // whose noise it was and the points. The line waits for the right answer (review 8 Dec: the ding or groan and the
  // line gave it away as the screen came up).
  // A quick room picks before the round's line ends: "What are we hearing?" waits for it instead of cutting it (19 Dec review).
  if (s.phase === 'guess' && s.at === 0) return { waitTurn: true };
  if (s.phase === 'show') return { sound: 'drumroll', wait: 300, sayAt: 1700 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'pick' && !v.picked && v.hand) { const h = shuffle(v.hand.map(c => c.id), rnd); if (v._fit && rnd() < 0.8) h.sort((a, b) => v._fit.includes(b) - v._fit.includes(a)); return { type: 'pick', cards: h.slice(0, v.need || 2) }; }
  if (v.phase === 'guess' && !v.mine && v.guess === null && v.options) return { type: 'guess', i: v._right !== undefined && rnd() < 0.45 ? v._right : Math.floor(rnd() * v.options.length) };
  return null;
}

const card = i => ({ id: i, file: CARDS[i][0], label: CARDS[i][1], icon: CARDS[i][2] });
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, n: s.n, max: s.max, final: s.n >= s.max && s.max > 1, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'over') return v;
  if (s.phase === 'pick') v.players = s.players.map(p => ({ name: p.name, done: !!s.picks[p.pid] }));
  if (s.phase === 'guess' || s.phase === 'show') {
    const pid = s.order[s.at];
    v.at = s.at; v.count = s.order.length; v.listenAt = s.listenAt; v.combo = { cards: s.picks[pid].map(card) };
    v.options = s.options.map(k => PROMPTS[k]);
    if (s.phase === 'guess') v.players = s.players.filter(p => p.pid !== pid).map(p => ({ name: p.name, done: s.guesses[p.pid] !== undefined }));
    if (s.phase === 'show') { const r = s.result; v.maker = nameOf(s, pid); v.right = r.right; v.byOpt = s.options.map((_, i) => s.players.filter(p => s.guesses[p.pid] === i).map(p => p.name)); v.makerGot = r.got[pid]; v.hits = r.hits.length; v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score); }
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, n: s.n, max: s.max, final: s.n >= s.max && s.max > 1, need: need(s), score: s.scores[pid] };
  if (s.phase === 'over') { { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.of = r.length; v.winner = winnerLine(r); } return v; }
  if (s.phase === 'pick') { v.secret = PROMPTS[s.secret[pid]]; v.canSwap = s.swapped[pid] !== s.n; v.hand = s.hands[pid].map(card).map(({ file, ...c }) => c); v.picked = s.picks[pid] ? s.picks[pid].map(i => CARDS[i][1]) : null; if (String(pid).startsWith('bot-')) v._fit = fitsOf(s.secret[pid]); }
  if (s.phase === 'guess' || s.phase === 'show') {
    const maker = s.order[s.at]; v.mine = maker === pid; v.at = s.at; v.count = s.order.length; v.options = s.options.map(k => PROMPTS[k]);
    if (s.phase === 'guess') { v.guess = s.guesses[pid] ?? null; if (String(pid).startsWith('bot-')) v._right = s.options.indexOf(s.secret[maker]); }
    if (s.phase === 'show') { v.right = s.result.right; v.guess = s.guesses[pid] ?? null; v.got = s.result.got[pid]; v.hits = s.result.hits.length; v.maker = nameOf(s, maker); }
  }
  return v;
}

// The TV is the speaker: each pair plays first sound, then second. After the answer it plays once more, closer together: now
// everyone knows what it was, which is when it is funny.
let heard = { key: '', timers: [] };
function playPair(key, files, startIn, gap = TIMES.second) {
  if (heard.key === key) return;
  heard.timers.forEach(clearTimeout); heard = { key, timers: [] };
  if (!key) return;
  import('../sfx.js').then(m => files.forEach((f, i) => heard.timers.push(setTimeout(() => { if (heard.key === key) { m.play(f); const c = document.querySelector(`.nccard[data-i="${i}"]`); if (c?.classList.contains('on')) { c.classList.remove('on'); void c.offsetWidth; } c?.classList.add('on'); } }, Math.max(0, startIn) + i * gap)))).catch(() => {});
}
// The right answer's own sound lands with its beat (js/tv.js shows data-beat 1 at 0.9 s), once per noise.
let sndKey = '';
function revealSound(key, hits) {
  if (sndKey === key) return; sndKey = key;
  import('../sfx.js').then(m => { setTimeout(() => { if (sndKey === key && m.sfx.on) m.play(hits ? 'ding' : 'groan'); }, 1000); if (hits) setTimeout(() => { if (sndKey === key && m.sfx.on) m.play('cheer'); }, 1500); }).catch(() => {});
}
const pairHtml = (c, big, from = 0) => `<div class="ncpair ${big ? 'ncbig' : ''}">${c.cards.map((x, i) => `<div class="nccard ${big && Date.now() < from + i * TIMES.second ? '' : 'on'}" data-i="${i}"><i>${x.icon}</i><span>${esc(x.label)}</span></div>`).join('<b class="ncplus">+</b>')}</div>`;
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const head = v.phase === 'over' ? '' : `<p class="cat">${v.final ? '🎛️ The Mash-up · three sounds · double points' : `Round ${v.n} of ${v.max}`}${v.at !== undefined ? ` · noise ${v.at + 1} of ${v.count}` : ''} ${v.phase === 'pick' ? `<span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>` : ''}</p>`;
  const roster = v.players ? `<div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>` : '';
  let h = '';
  if (v.phase === 'over') { playPair('', []); h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`; }
  if (v.phase === 'pick') { playPair('', []); h = `${head}<h2 class="ncprompt">Everyone has a secret situation</h2><p class="say center">📱 Make yours out of ${v.final ? 'three' : 'two'} sounds, in the order they should play. Nobody else knows what yours is.</p>${roster}<button class="btn ghost" data-host="next">Time's up</button>`; }
  if (v.phase === 'guess' || v.phase === 'show') {
    const start = v.listenAt + TIMES.intro, guessing = v.phase === 'guess';
    if (guessing) setTimeout(() => playPair(`g${v.n}.${v.at}`, v.combo.cards.map(c => c.file), start - Date.now()), 0);
    // The reveal in beats (review 8 Dec: one frame with the answer, the noise-maker and the points all at once):
    // the guesses' faces slam onto the options, then the right one lights up (beat 1), whose noise it was (beat 2) and
    // the points (beat 3). The panel keeps the guessing screen's size.
    const opts = `<div class="ncopts" ${!guessing ? 'data-beat="1" data-beat-class="lit"' : ''}>${v.options.map((o, i) => `<div class="ncoption ${!guessing && i === v.right ? 'isright' : ''}"><em>${L[i]}</em><span>${esc(o)}</span>${!guessing ? voterFaces(v.byOpt[i], '0.3s') : ''}</div>`).join('')}</div>`;
    if (!guessing) { revealSound(`s${v.n}.${v.at}`, v.hits); setTimeout(() => playPair(`s${v.n}.${v.at}`, v.combo.cards.map(c => c.file), TIMES.replay, TIMES.again), 0); }
    const res = guessing ? '' : `<div class="ncres"><span class="ncby" data-beat="2"><i class="ncface" data-face="${esc(v.maker)}"></i><span>It was <b>${esc(v.maker)}</b>'s noise</span></span><b class="ncpts ${v.hits ? '' : 'none'}" data-beat="3">${v.hits ? `${v.hits} got it · +${v.makerGot}` : 'Nobody got it'}</b></div>`;
    h = `${head}<p class="ncwho">${guessing ? 'What is going on here?' : 'What was going on?'}</p>${pairHtml(v.combo, true, guessing ? start : 0)}${opts}${guessing ? `<p class="muted center">Guess on your phone <span class="clock small">${v.left}</span></p>${roster}<button class="btn ghost" data-host="next">Show the answer</button>` : `${res}<button class="btn ghost" data-host="next">Next</button>`}`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel nc">${h}</div>${scores}</div>`;
}

const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
let chosen = { key: '', cards: [] };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${ord(v.place)}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'pick') {
    if (v.picked) { el.innerHTML = `<p class="muted">Your secret</p><h2 class="ncpq">${esc(v.secret)}</h2><h2>Locked in</h2><p class="say">${v.picked.map(esc).join(' <b>+</b> ')}</p><p class="muted">Keep it secret. Everyone will guess what it was.</p>`; return; }
    const key = 'n' + v.n; if (chosen.key !== key) chosen = { key, cards: [] };
    chosen.cards = chosen.cards.filter(c => v.hand.some(h => h.id === c));
    el.innerHTML = `<p class="muted">${v.final ? '🎛️ Mash-up · three sounds · double points' : 'Your secret situation · two sounds, in order'}</p><h2 class="ncpq">🤫 ${esc(v.secret)}</h2><div class="nchand">${v.hand.map(c => { const at = chosen.cards.indexOf(c.id); return `<button class="nch ${at >= 0 ? 'on' : ''}" data-c="${c.id}"><i>${c.icon}</i><span>${esc(c.label)}</span>${at >= 0 ? `<em>${at + 1}</em>` : ''}</button>`; }).join('')}</div><button class="btn" id="ncgo" ${chosen.cards.length === v.need ? '' : 'disabled'}>${chosen.cards.length === v.need ? 'Use these' : `Pick ${v.need - chosen.cards.length} more`}</button>${v.canSwap ? '<button class="btn ghost small" id="ncswap">🔄 New sounds (once a round)</button>' : ''}<p class="muted small nchint">Some of these fit your secret. You score for everyone who gets it.</p>`;
    el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => { const c = +b.dataset.c, i = chosen.cards.indexOf(c); if (i >= 0) chosen.cards.splice(i, 1); else if (chosen.cards.length < v.need) chosen.cards.push(c); else chosen.cards[v.need - 1] = c; renderPhone(v, el, send); }));
    el.querySelector('#ncgo').onclick = () => { if (chosen.cards.length === v.need) send({ type: 'pick', cards: chosen.cards.slice() }); };
    el.querySelector('#ncswap')?.addEventListener('click', e => { e.currentTarget.disabled = true; chosen.cards = []; send({ type: 'swap' }); });
    return;
  }
  if (v.phase === 'guess') {
    if (v.mine) { el.innerHTML = '<h2>🔊 This one is yours</h2><p class="say">Poker face. Don\'t give it away.</p>'; return; }
    el.innerHTML = `<p class="muted">Noise ${v.at + 1} of ${v.count} · listen to the TV</p><h2>${v.guess === null ? 'What is it?' : 'Guess in ✓'}</h2><div class="opts">${v.options.map((o, i) => `<button class="opt ncopt ${v.guess === i ? 'on' : ''}" data-g="${i}" ${v.guess !== null ? 'disabled' : ''}><b>${L[i]}</b> ${esc(o)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-g]').forEach(x => (x.disabled = true)); b.classList.add('on'); send({ type: 'guess', i: +b.dataset.g }); }));
    return;
  }
  if (v.phase === 'show') {
    const ok = !v.mine && v.guess === v.right;
    el.innerHTML = `<h2 class="${v.got > 0 ? 'win' : ''}">${v.mine ? (v.hits ? `${v.hits} got yours! +${v.got}` : 'Nobody got yours') : ok ? `You got it! +${v.got}` : 'Not this time'}</h2><p class="say">It was ${v.mine ? 'yours' : `${esc(v.maker)}'s`}: <b>${esc(v.options[v.right])}</b></p><p class="muted">${v.score.toLocaleString()} points</p>`;
  }
}

// The highlight reel (js/reel.js): the sounds nobody understood, then the ones the whole room got.
export function reelPicks(s) {
  const all = s.reel || [], hit = [...all].filter(x => x.hits.length > 1).sort((a, b) => b.hits.length - a.hits.length || b.cards.length - a.cards.length)[0], lost = all.find(x => !x.hits.length && x !== hit);
  return [lost && { kind: 'lost', ...lost }, hit && { kind: 'hit', ...hit }].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => quote({ kick: x.kind === 'lost' ? 'Nobody got this one' : x.hits.length === x.of ? 'The whole room got it' : 'Loud and clear', ask: x.cards.map(c => CARDS[c][1]).join(' + '), text: PROMPTS[x.q], by: [nameOf(s, x.by)], byLine: 'Performed by', crowd: x.hits.map(p => nameOf(s, p)), foot: x.kind === 'lost' ? 'It made sense at the time' : `${x.hits.length} of ${x.of} guessed it`, end: x.kind === 'lost' ? 'laugh' : 'cheer' }));
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'pick';
export function addPlayer(s, p) {
  if (!seat(s, p)) return;
  s.secret[p.pid] = prompt(s, Math.random); const h = (s.hands[p.pid] = []);
  while (h.length < HAND) { const c = draw(s, Math.random); if (c === undefined) break; h.push(c); }
  suit(s, p.pid, Math.random);
}
