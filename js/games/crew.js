// Hint Squad (5 Dec, Tom: One Word and the old Hint Squad merged into one game, named Hint Squad; this is One Word's
// engine with both games' word lists). Everyone is on the same side. One player has to guess a secret word. Everyone else sees the word and
// types a single one-word clue. Matching clues merge into one echo card (×2) and cost the room a point (8 Dec, Tom:
// a rule of our own in place of clues that cancel). While the clues are typed the guesser picks a hint card; while
// the guesser thinks, everyone else predicts whether they will get it. The whole room shares one score.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { isRude } from '../names.js';
import { nth } from './say.js';   // only wordings with a recording are said
import { WORDS as TURF_WORDS } from './agents.js';
import { WORDS as CARD_WORDS } from './imposter.js';
import { CATEGORY } from './crew-cats.js';
import { pick2 } from '../pick2.js';
import { apart, own, any, skill, hintsFor, kindOf, nearWord } from './bot-brain.js';
// Both old games' secret words, each once.
const WORDS = [...new Set([...TURF_WORDS, ...Object.values(CARD_WORDS).flatMap(c => Object.keys(c))].map(w => String(w).trim()).filter(w => /^[A-Za-z' -]{3,16}$/.test(w)).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()))];

export const REV = 3;   // 8 Dec: echoes, hint cards and predictions (phones send new moves)
// Each word's category for the hint card: the Category Crasher list it is on, else Hint Squad's own list.
const CARD_CAT = Object.fromEntries(Object.entries(CARD_WORDS).flatMap(([c, ws]) => Object.keys(ws).map(w => [w.toLowerCase(), c === 'Movies' ? 'Kinds of movie' : c])));
export const categoryOf = w => CARD_CAT[String(w).toLowerCase()] || CATEGORY[w] || 'Things';
// The three hint cards the guesser chooses from, face down.
export const HINTS = { cat: 'Category', first: 'First letter', len: 'Length' };
export function hintFor(k, w) {
  if (k === 'cat') return categoryOf(w);
  if (k === 'first') return `Starts with ${w[0].toUpperCase()}`;
  const parts = w.split(/[\s-]+/).filter(Boolean);
  return parts.length > 1 ? `${parts.length} words: ${parts.map(x => x.replace(/[^A-Za-z]/g, '').length).join(' + ')} letters` : `${w.replace(/[^A-Za-z]/g, '').length} letters`;
}
// A right guess is worth this much to the room, less a point for every echo (never below one).
export const WORD_PTS = 3;
export const meta = {
  id: 'crew',
  name: 'Hint Squad',
  min: 4,
  max: 12,
  blurb: 'All on one team. One-word clues for a secret word, but great minds cost a point.',
  ownEnd: true,      // the crew wins or loses together: no podium, no places (6 Dec)
  ownReveal: true,   // this game holds its result back itself until its reveal has played
};

export const TIMES = { clue: 40000, guess: 40000, after: 7000 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
// Two clues are "the same" if they match once case, spaces, punctuation and a plural ending are ignored.
export const stem = t => String(t || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z]/g, '').replace(/(es|s)$/, '');
export function cleanClue(t, word) {
  const x = String(t || '').trim();
  if (x.length < 2) return { ok: false, why: 'Type one word.' };
  if (/\s/.test(x) || x.length > 18) return { ok: false, why: 'One word only.' };
  if (/\d/.test(x)) return { ok: false, why: 'A word, not a number.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  const a = stem(x), w = stem(word);
  if (a === w || (a.length > 2 && (w.includes(a) || a.includes(w)))) return { ok: false, why: 'Too close to the secret word.' };
  return { ok: true, text: x[0].toUpperCase() + x.slice(1).toLowerCase() };
}
export const rightGuess = (g, word) => stem(g) === stem(word);

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const order = shuffle(players.map(p => p.pid), rnd);
  // Everyone guesses at least once: 11 or 12 players get 11 or 12 words, not 10 (8 Dec: two players never guessed).
  const rounds = opts.short ? Math.max(4, Math.min(6, players.length)) : Math.max(players.length, 6, Math.min(10, players.length * 2));
  const used = new Set(prev?.usedWords || []);
  let pool = WORDS.filter(w => !used.has(w));
  if (pool.length < rounds) { used.clear(); pool = [...WORDS]; }
  const words = shuffle(pool, rnd).slice(0, rounds);
  return {
    game: 'crew', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),   // a soft tally of who helped; the room's score is `hits`
    order, words, usedWords: [...used, ...words], i: 0, hits: 0, pts: 0,
    clues: {}, groups: null, echoes: 0, hint: null, predict: {}, guess: null, result: null, settled: false, settleAt: 0,
    phase: 'clue', deadline: Date.now() + TIMES.clue,
  };
}
const guesser = s => s.order[s.i % s.order.length];
const givers = s => s.players.map(p => p.pid).filter(p => p !== guesser(s));
// Clues that match (once case, spaces, punctuation and a plural ending are ignored) merge into one card. Groups in the
// order their first clue came in; `pids` are everyone who typed it.
export function groupClues(clues) {
  const by = new Map();
  for (const [pid, c] of Object.entries(clues)) { const k = stem(c); if (!by.has(k)) by.set(k, { text: c, pids: [] }); by.get(k).pids.push(pid); }
  return [...by.values()];
}
// Every clue past the first of its kind is an echo, and each echo costs the room a point.
export const echoCount = groups => groups.reduce((a, g) => a + g.pids.length - 1, 0);
export const wordPts = echoes => Math.max(1, WORD_PTS - echoes);

// A guess that lands while the host is still reading the clues (or the echo line) waits for the line to end (19 Dec review).
export const GUESS_HOLD = 2600;
function toGuess(s, now) { s.groups = groupClues(s.clues); s.echoes = echoCount(s.groups); s.phase = 'guess'; s.round++; s.deadline = now + TIMES.guess; s.guessAt = now + GUESS_HOLD; s.held = null; }
function finish(s, now, text) {
  const word = s.words[s.i], right = !!text && rightGuess(text, word);
  const before = { ...s.scores }, gain = right ? wordPts(s.echoes) : 0;
  // Helped most: the guesser 2 and every clue-giver 1 for a word guessed; a right prediction 1 either way.
  if (right) { s.hits++; s.pts += gain; s.scores[guesser(s)] += 2; Object.keys(s.clues).forEach(pid => (s.scores[pid] += 1)); }
  const called = Object.entries(s.predict).filter(([, yes]) => yes === right).map(([pid]) => pid);
  called.forEach(pid => (s.scores[pid] += 1));
  s.result = { guess: text || null, right, gain, called, before };
  (s.reel ||= []).push({ w: s.words[s.i], guess: text || '', right, by: guesser(s), groups: (s.groups || []).map(g => ({ text: g.text, pids: [...g.pids] })) });   // for the highlight reel
  s.settled = false; s.settleAt = now + 900 + s.groups.length * 420 + 2300;
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
function next(s, now) {
  if (s.i + 1 >= s.words.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  s.i++; s.clues = {}; s.groups = null; s.echoes = 0; s.hint = null; s.predict = {}; s.guess = null; s.result = null; s.settled = false; s.phase = 'clue'; s.round++; s.deadline = now + TIMES.clue;
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'clue' && a.type === 'clue' && pid !== guesser(s) && !s.clues[pid]) {
    const r = cleanClue(a.text, s.words[s.i]);
    if (!r.ok) return s;
    s.clues[pid] = r.text;
    if (givers(s).every(g => s.clues[g])) toGuess(s, now);
  } else if (s.phase === 'clue' && a.type === 'hint' && pid === guesser(s) && !s.hint && HINTS[a.k]) {
    s.hint = { k: a.k, text: hintFor(a.k, s.words[s.i]) };
  } else if (s.phase === 'guess' && a.type === 'predict' && pid !== guesser(s) && s.predict[pid] === undefined) {
    s.predict[pid] = !!a.yes;
  } else if (s.phase === 'guess' && pid === guesser(s) && (a.type === 'guess' || a.type === 'pass')) {
    const t = a.type === 'pass' ? '' : String(a.text || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    if (a.type === 'guess' && (t.length < 2 || isRude(t))) return s;
    if (now < (s.guessAt || 0)) { if (s.held === null || s.held === undefined) { s.held = t; s.deadline = s.guessAt; } return s; }
    finish(s, now, t);
  }
  return s;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'clue') toGuess(s, now);
  else if (s.phase === 'guess') finish(s, now, s.held ?? '');
  else if (s.phase === 'result') next(s, now);
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }   // the reveal has played: phones catch up
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export const verdict = (hits, of) => { const f = hits / of; return f >= 0.9 ? 'Mind readers!' : f >= 0.7 ? 'Great teamwork!' : f >= 0.5 ? 'Not bad at all.' : f >= 0.3 ? 'A bit rusty.' : 'Well… you had fun.'; };
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'clue') return s.i === 0 ? 'Welcome to Hint Squad! Everyone is on the same team. Give one-word clues, but matching clues cost a point.' : say(['Next word.', 'New word, same team.', 'Clues, please.', 'One word each. Make it count.'], s.i);
  if (s.phase === 'guess') return s.echoes ? `${nth(['Great minds think alike.', 'An echo!'], s.i)} That costs a point.` : nth(['The clues are in. What is it?', 'Here are your clues. What is the word?', 'Your team has spoken. One guess.', 'What is it?', 'Moment of truth.'], s.i);
  // No "The word was …" (8 Dec, C147): most words have no clip, and the TV shows the word.
  if (s.phase === 'result') { const r = s.result; return r.right ? say(['Got it!', 'Yes! Nice work, team.', 'Correct!'], s.i) : r.guess ? say(['Not quite.', 'So close.', 'Not this time.'], s.i) : nth(['A pass.', 'Good try.', 'Not this time.'], s.i); }
  if (s.phase === 'over') return 'That\'s the game. Nice work, team!';
  return '';
}
export function cue(s) {
  if (s.phase === 'clue') return { sound: 'join', wait: 700, title: s.i === 0 ? 'Hint Squad' : `Word ${s.i + 1}`, sub: s.i === 0 ? 'All on one team' : `of ${s.words.length}` };
  if (s.phase === 'guess') return { sound: 'vote', wait: 300 };
  if (s.phase === 'result') return s.settled ? null : { sound: 'drumroll', wait: Math.max(0, s.settleAt - Date.now() - 400) };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: `${s.pts} point${s.pts === 1 ? '' : 's'}`, sub: `${s.hits} of ${s.words.length} words · ${verdict(s.hits, s.words.length)}`, tone: 'dawn', fx: s.hits / s.words.length >= 0.5 ? 'confetti' : null };
  return null;
}

const BOT_CLUES = ['Thing', 'Stuff', 'Object', 'Item', 'Whatsit'];
// A bot's clue is one a person would give for that word. A bot guesser is likelier to get it with more clues to go on, and
// when it misses, it says another word that fits one of them (22 Dec).
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'clue' && !v.guesser && !v.sent) return { type: 'clue', text: own(v, 'clue|' + v.word, () => (rnd() < 0.8 && apart(v, 'crew|' + v.word, hintsFor(v.word), rnd, 0)) || any(hintsFor(v.word), rnd) || kindOf(v.word) || any(BOT_CLUES, rnd)) };
  if (v.phase === 'clue' && v.guesser && !v.hint) return { type: 'hint', k: Object.keys(HINTS)[Math.floor(rnd() * 3)] };
  if (v.phase === 'guess' && !v.guesser && v.predict === undefined) return { type: 'predict', yes: rnd() < 0.3 + 0.15 * (v.clues?.length || 0) };
  if (v.phase === 'guess' && v.guesser && v._w) {
    const clues = (v.clues || []).map(c => c.text);
    return { type: 'guess', text: own(v, 'guess|' + v._w, () => (rnd() < Math.min(0.85, 0.2 + 0.2 * clues.length) + skill(v) ? v._w : nearWord(clues, v._w, rnd) || v._w)) };
  }
  return null;
}

export function tvView(s, now = Date.now()) {
  const g = guesser(s);
  const v = { phase: s.phase, n: s.i + 1, of: s.words.length, hits: s.hits, pts: s.pts, hint: s.hint, guesser: nameOf(s, g), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), helped: ranking(s) };   // not `scores`: the crew wins or loses together, so the shell crowns nobody (6 Dec)
  // The TV never shows the secret word until the result: the guesser is sitting in front of it.
  if (s.phase === 'clue') v.players = givers(s).map(p => ({ name: nameOf(s, p), done: !!s.clues[p] }));
  const cards = () => s.groups.map(gr => ({ text: gr.text, n: gr.pids.length, names: gr.pids.map(pid => nameOf(s, pid)) }));
  if (s.phase === 'guess') { v.clues = cards(); v.echoes = s.echoes; v.worth = wordPts(s.echoes); v.predicted = Object.keys(s.predict).length; v.givers = givers(s).length; }
  if (s.phase === 'result') {
    v.settled = !!s.settled; v.word = s.words[s.i]; v.guess = s.result.guess; v.right = s.result.right; v.gain = s.result.gain; v.echoes = s.echoes;
    v.clues = cards(); v.called = s.result.called.map(pid => nameOf(s, pid)); v.predicted = Object.keys(s.predict).length;
    if (!s.settled) { v.helped = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.result.before[p.pid] })).sort((a, b) => b.score - a.score); v.hits = s.hits - (s.result.right ? 1 : 0); v.pts = s.pts - s.result.gain; }
  }
  if (s.phase === 'over') v.verdict = verdict(s.hits, s.words.length);
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const g = guesser(s), me = pid === g, bot = String(pid).startsWith('bot-');
  const v = { phase: s.phase, n: s.i + 1, of: s.words.length, hits: s.hits, pts: s.pts, guesser: me, guesserName: nameOf(s, g), hint: s.hint };
  if (s.phase === 'clue') { if (!me) { v.word = s.words[s.i]; v.sent = !!s.clues[pid]; v.mine = s.clues[pid] || null; } }
  if (s.phase === 'guess') {
    v.clues = s.groups.map(gr => ({ text: gr.text, n: gr.pids.length })); v.echoes = s.echoes;
    if (!me) { v.word = s.words[s.i]; v.mine = s.clues[pid] || null; v.mineEcho = (s.groups.find(gr => gr.pids.includes(pid))?.pids.length || 0) > 1; v.predict = s.predict[pid]; } else { if (bot) v._w = s.words[s.i]; if (s.held !== null && s.held !== undefined) v.held = s.held; }
  }
  if (s.phase === 'result') {
    v.settled = !!s.settled; if (!me || s.settled) v.word = s.words[s.i];
    if (s.settled) { v.right = s.result.right; v.guess = s.result.guess; v.gain = s.result.gain; if (!me && s.predict[pid] !== undefined) v.called = s.result.called.includes(pid); }
    else { v.hits = s.hits - (s.result.right ? 1 : 0); v.pts = s.pts - s.result.gain; }
  }
  if (s.phase === 'over') v.verdict = verdict(s.hits, s.words.length);
  return v;
}

// ---------- renderers ----------
let revealKey = '', revealAt = 0, revealTimers = [];
// The team goal (review pick 44): beat this TV's best score for the same number of words. Kept on the TV only.
let bestNow = null;
const bestKey = of => 'cc-crew-best-' + of;
function teamBest(v) {
  let best = 0; try { best = +localStorage.getItem(bestKey(v.of)) || 0; } catch {}
  if (v.phase !== 'over') { bestNow = null; return { best }; }
  if (!bestNow) { bestNow = { before: best, beat: v.pts > best }; if (bestNow.beat) try { localStorage.setItem(bestKey(v.of), String(v.pts)); } catch {} }
  return bestNow;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const goal = teamBest(v);
  const scores = `<div class="scores"><h3>Helped most</h3>${v.helped.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  const tally = `<div class="owtally"><b>${v.pts}</b><span>point${v.pts === 1 ? '' : 's'} · ${v.hits} of ${v.of} guessed${goal.best ? ` · 🎯 team best ${goal.best}` : ''}</span></div>`;
  const hint = v.hint ? `<p class="owhint"><span>🃏 ${esc(HINTS[v.hint.k])}</span><b>${esc(v.hint.text)}</b></p>` : '';
  const card = (c, i, cls = '', delay = '') => `<div class="owclue ${c.n > 1 ? 'echo' : ''} ${cls}" style="--r:${[-3, 2, -1, 3, -2, 1][i % 6]}deg;${delay}"><b>${esc(c.text)}</b><small>${esc(c.names.length > 2 ? `${c.names[0]} +${c.names.length - 1}` : c.names.join(' & '))}</small>${c.n > 1 ? `<i>×${c.n}</i>` : ''}</div>`;
  let h = '';
  if (v.phase === 'clue') {
    h = `<p class="cat">Word ${v.n} of ${v.of} · everyone is on the same team</p><div class="tshead"><span class="tsmode">Guesser</span><b>${esc(v.guesser)}, no peeking at phones!</b><em class="clock ${v.left <= 8 ? 'hurry' : ''}">${v.left}</em></div>
      <div class="owbig"><b>Everyone else: type ONE word to help ${esc(v.guesser)} guess the secret word.</b><span>If two of you type the same word, they merge into one echo, and every echo costs a point.</span></div>${hint || `<p class="owhint wait"><span>🃏 ${esc(v.guesser)} is picking a hint card…</span></p>`}${tally}
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Show the clues</button>`;
  }
  if (v.phase === 'guess') {
    h = `<p class="cat">Word ${v.n} of ${v.of}</p><div class="tshead"><span class="tsmode">Guesser</span><b>${esc(v.guesser)}: what is the word?</b><em class="clock ${v.left <= 8 ? 'hurry' : ''}">${v.left}</em></div>
      <div class="owclues">${v.clues.length ? v.clues.map((c, i) => card(c, i, '', `animation-delay:${i * 0.25}s`)).join('') : '<div class="owclue none"><b>No clues came in</b></div>'}</div>
      ${v.echoes ? `<p class="tsrule"><b>🔁 ${v.echoes} echo${v.echoes === 1 ? '' : 'es'}: this word is now worth ${v.worth}</b><span>Great minds think alike.</span></p>` : ''}${hint}${tally}<p class="muted center">🔮 ${v.predicted} of ${v.givers} have called it: will ${esc(v.guesser)} get it?</p><button class="btn ghost" data-host="next">Skip this word</button>`;
  }
  if (v.phase === 'result') {
    const key = 'r' + v.n, first = key !== revealKey;
    if (first) { revealKey = key; revealAt = Date.now(); revealTimers.forEach(clearTimeout); revealTimers = []; }
    const el0 = Date.now() - revealAt, n = v.clues.length, tGuess = 900 + n * 420, tWord = tGuess + 1300;   // a redraw part-way through carries on
    h = `<p class="cat">Word ${v.n} of ${v.of}</p>
      <div class="owclues small">${v.clues.map((c, i) => card(c, i, '', `animation-delay:${900 + i * 420 - el0}ms`)).join('')}</div>
      <div class="owresult"><div class="owguess" style="animation-delay:${tGuess - el0}ms"><small>${esc(v.guesser)} said</small><b>${v.guess ? esc(v.guess) : '(passed)'}</b></div>
      <div class="owword ${v.right ? 'right' : 'wrong'}" style="animation-delay:${tWord - el0}ms"><small>The word was</small><b>${esc(v.word)}</b><em>${v.right ? `✓ Got it! +${v.gain}${v.echoes ? ` (${v.echoes} echo${v.echoes === 1 ? '' : 'es'})` : ''}` : '✗ Not this time'}</em></div></div>${v.predicted ? `<p class="owcalled" style="animation-delay:${tWord + 500 - el0}ms">🔮 ${v.called.length ? `Called it: <b>${esc(v.called.join(', '))}</b>` : 'Nobody called it'}</p>` : ''}${tally}<button class="btn" data-host="next">Next word</button>`;
    if (first) import('../sfx.js').then(m => {
      const later = (ms, fn) => revealTimers.push(setTimeout(fn, ms));
      v.clues.forEach((c, i) => later(900 + i * 420, () => m.play(c.n > 1 ? 'stamp' : 'pop')));
      later(tGuess, () => m.play('lockin'));
      later(tWord, () => m.play(v.right ? ['win', 'points', 'safe'][v.n % 3] : ['groan', 'lose', 'sting-comic'][v.n % 3]));
      if (v.right) later(tWord + 450, () => m.play('cheer'));
    }).catch(() => {});
  }
  if (v.phase === 'over') h = `<h2 class="win">${v.pts} point${v.pts === 1 ? '' : 's'}</h2>${goal.beat ? `<p class="crewbest">🎯 New team best!${goal.before ? ` Beat ${goal.before}` : ''}</p>` : goal.before ? `<p class="say">🎯 Team best on this TV: ${goal.before}. ${goal.before === v.pts ? 'Tied it!' : `${goal.before - v.pts} short.`}</p>` : ''}<p class="say">${v.hits} of ${v.of} words guessed</p><p class="say">${esc(v.verdict)}</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ts ow-${v.phase}">${h}</div>${scores}</div>`;
}

let typed = { key: '', text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="win">${v.pts} point${v.pts === 1 ? '' : 's'}</h2><p class="say">${v.hits} of ${v.of} words · ${esc(v.verdict)}</p>`; return; }
  const top = `<p class="muted">Word ${v.n} of ${v.of} · team score ${v.pts}</p>`;
  const hintCard = v.hint ? `<p class="owhint"><span>🃏 ${esc(HINTS[v.hint.k])}</span><b>${esc(v.hint.text)}</b></p>` : '';
  const key = v.phase + v.n; if (typed.key !== key) typed = { key, text: '' };
  const form = (ph, btn) => `<form id="owf"><input id="owi" maxlength="24" autocomplete="off" autocapitalize="off" placeholder="${ph}" value="${esc(typed.text)}"><p class="lose" id="err"></p><button class="btn" type="submit">${btn}</button></form>`;
  if (v.phase === 'result') {
    el.innerHTML = !v.settled ? `${top}<h2>Watch the TV…</h2>${v.word ? `<p class="say">The word was <b>${esc(v.word)}</b>.</p>` : '<p class="say">Did you get it?</p>'}`
      : `${top}<h2 class="${v.right ? 'win' : 'lose'}">${v.right ? `✓ Got it! +${v.gain}` : '✗ Not this time'}</h2><p class="say">The word was <b>${esc(v.word)}</b>${v.guess ? `. The guess was “${esc(v.guess)}”.` : '.'}</p>${v.called === undefined ? '' : `<p class="${v.called ? 'win' : 'muted'}">🔮 ${v.called ? 'You called it! +1' : 'You did not call it.'}</p>`}`;
    return;
  }
  if (v.phase === 'clue' && v.guesser) {
    if (v.hint) { el.innerHTML = `${top}<h2>You are the guesser</h2>${hintCard}<p class="say">The others are typing one-word clues. <b>Don't look at their phones.</b> Your guess comes next.</p>`; return; }
    el.innerHTML = `${top}<h2>You are the guesser</h2><p class="say">The others are typing one-word clues. <b>Don't look at their phones.</b></p><p class="muted">While you wait, pick one hint card:</p><div class="owpick">${Object.entries(HINTS).map(([k, t]) => `<button class="btn ghost" data-k="${k}">🃏 ${esc(t)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-k]').forEach(x => (x.disabled = true)); send({ type: 'hint', k: b.dataset.k }); }));
    return;
  }
  if (v.phase === 'clue' && v.sent) { el.innerHTML = `${top}<p class="tq small">Secret word: <b>${esc(v.word)}</b></p><h2>Clue sent 🤞</h2><p class="say">You said “${esc(v.mine)}”. If someone else said the same, they merge into one, and that costs a point.</p>`; return; }
  if (v.phase === 'clue') {
    el.innerHTML = `${top}<p class="muted">The secret word is</p><h2 class="owsecret">${esc(v.word)}</h2><div class="ahelp"><p>Type <b>ONE word</b> to help <b>${esc(v.guesserName)}</b> guess it. Keep your phone hidden from them.</p><p>If anyone else types the same word, the two <b>merge into one and cost the team a point</b>. The obvious clue is risky.</p></div>${form('One word', 'Send clue')}`;
    const f = el.querySelector('#owf'), inp = f.querySelector('#owi'); inp.oninput = () => { typed.text = inp.value; };
    f.onsubmit = e => { e.preventDefault(); const r = cleanClue(inp.value, v.word); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } f.querySelector('button').disabled = true; send({ type: 'clue', text: r.text }); };
    return;
  }
  // guess
  const list = v.clues.length ? `<div class="owlist">${v.clues.map(c => `<span>${esc(c.text)}${c.n > 1 ? ` <i>×${c.n}</i>` : ''}</span>`).join('')}</div>` : '<p class="say">No clues came in. Take a wild guess!</p>';
  if (!v.guesser) {
    const mine = v.mineEcho ? `Your clue “${esc(v.mine)}” was an echo: someone else said it too.` : v.mine ? `Your clue “${esc(v.mine)}” is up.` : 'You did not send a clue.';
    if (v.predict !== undefined) { el.innerHTML = `${top}<p class="tq small">Secret word: <b>${esc(v.word)}</b></p><h2>${esc(v.guesserName)} is guessing…</h2><p class="say">${mine}</p><p class="muted">🔮 You said ${v.predict ? 'they will get it' : 'they will miss'}. No hints out loud!</p>`; return; }
    el.innerHTML = `${top}<p class="tq small">Secret word: <b>${esc(v.word)}</b></p><p class="say">${mine}</p><h2>🔮 Will ${esc(v.guesserName)} get it?</h2><p class="muted">Call it right for a point. No hints out loud!</p>${pick2([{ d: 'data-yes="1"', pic: 'torch-on', t: 'They\'ll get it', tone: 'warm' }, { d: 'data-yes="0"', pic: 'torch-off', t: 'They\'ll miss', tone: 'cool' }])}`;
    el.querySelectorAll('[data-yes]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-yes]').forEach(x => (x.disabled = true)); send({ type: 'predict', yes: b.dataset.yes === '1' }); }));
    return;
  }
  if (v.held !== undefined) { el.innerHTML = `${top}<h2>${v.held ? `“${esc(v.held)}”` : 'Passed'}</h2><p class="say">Locked in. Watch the TV…</p>`; return; }
  el.innerHTML = `${top}<h2>What is the word?</h2>${hintCard}<p class="muted">Your team's clues${v.echoes ? ` (×2 means two of you said it)` : ''}:</p>${list}${form('Your guess', 'Guess')}<button class="btn ghost" id="owpass" type="button">Pass</button>`;
  const f = el.querySelector('#owf'), inp = f.querySelector('#owi'); inp.oninput = () => { typed.text = inp.value; };
  f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t.length < 2) { f.querySelector('#err').textContent = 'Type a guess.'; return; } f.querySelector('button').disabled = true; send({ type: 'guess', text: t }); };
  el.querySelector('#owpass').onclick = () => send({ type: 'pass' });
}

// The guess, big, then right or wrong (js/callouts.js). Only once the game's own reveal (clues, then the guess, then
// the word) has played: as the first beat it showed the answer before a single clue had turned (8 Dec).
export function callouts(v) {
  if (v.phase !== 'result' || !v.settled) return null;
  return [{ who: v.guesser, text: v.guess || 'No guess', ok: !!v.right, res: v.right ? '✓ Got it!' : `✕ It was ${v.word}` }];
}

// Characters react (18 Dec): the guesser jumps or slumps; everyone who called it right smiles.
export function moments(v) {
  if (v.phase !== 'result' || !v.settled) return [];
  return [[v.guesser, v.right ? 'wow' : 'sad', 1], ...(v.called || []).filter(n => n !== v.guesser).map(n => [n, 'happy', 0])];
}

// The squad's own ending on the TV (js/tv.js squadCeremony): one score for everybody.
export function squadEnd(v) {
  const g = teamBest(v);
  return { title: v.verdict, score: String(v.pts), sub: `${v.pts === 1 ? 'point' : 'points'} · ${v.hits} of ${v.of} words`, note: g.beat ? (g.before ? `New team best! It was ${g.before}` : '') : g.before ? (g.before === v.pts ? 'Tied the team best!' : `Team best: ${g.before}`) : '', good: v.hits / v.of >= 0.5 };
}
// The highlight reel (js/reel.js): the clue the most people wrote at once, then the word guessed from the fewest clues.
export function reelPicks(s) {
  const all = s.reel || [], echo = all.flatMap(x => x.groups.filter(g => g.pids.length > 1).map(g => ({ w: x.w, ...g }))).sort((a, b) => b.pids.length - a.pids.length)[0];
  const best = all.filter(x => x.right && x.groups.length).sort((a, b) => a.groups.length - b.groups.length)[0], miss = !best && all.filter(x => !x.right && x.guess).at(-1);
  return [echo && { kind: 'echo', ...echo }, best && { kind: 'best', ...best }, miss && { kind: 'miss', ...miss }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p), clues = x => x.groups.map(g => g.text).slice(0, 4).join(', ');
  return reelPicks(s).map(x => x.kind === 'echo' ? quote({ kick: 'Great minds think alike', ask: `The word was ${x.w}`, text: x.text, byLine: '', crowd: x.pids.map(N), foot: `${x.pids.length} people wrote the same clue` })
    : x.kind === 'best' ? quote({ kick: 'The squad at its best', ask: `The clues: ${clues(x)}`, text: x.w, by: [N(x.by)], byLine: 'Guessed by', foot: 'Got it!', end: 'cheer' })
      : quote({ kick: 'So close', ask: `The word was ${x.w}`, text: x.guess, tone: 'false', by: [N(x.by)], byLine: 'Guessed by', mood: 'sad', foot: `The clues: ${clues(x)}` }));
}
