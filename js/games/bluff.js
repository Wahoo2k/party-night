// Nice Try (was Spin a Yarn, Tall Tales before that, Bluff first; the id is still `bluff`): a strange-but-true fact appears with a blank. Everyone writes a believable lie,
// then everyone tries to pick the truth from the lies. Points for finding the truth and for fooling others.
import { seat } from './seat.js';
import { esc, payCard } from '../ui.js';
import { knock } from '../knock.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { isRude } from '../names.js';
import { FACTS } from './bluff-facts.js';
const IN_PLAY = FACTS.map((f, i) => i).filter(i => !FACTS[i].off);   // the facts a game may deal
import { freshFirst, remember } from './cards.js';
import { matchCase, askSpelling } from '../tidy.js';
import { line, deal, nth, LINES, winnerLine } from './say.js';
import { twInit, twRound, twAct, twClose, twSettleOne, twTv, twPhone, twTvHtml, DOWN_ONLY } from '../twists.js';
import { pick2 } from '../pick2.js';
import { at, face, kicker } from '../reel.js';

export const meta = {
  // No "Next fact · 14" count on the scores (Tom, 20 Dec, flag 199): the scores' own 8 s clock moves on first, so the count
  // only flashed. Next still works by hand.
  hold: ['scores'],
  how: ['The TV shows a strange fact with a word missing.', 'Make up a fake answer on your phone that sounds real.', 'All the fakes are shown with the truth mixed in. Pick the one you think is real.', 'Finding the truth scores 300, and every player your lie fools scores you 200. In the last tale, bet up to 3 chips on your pick. The last tale scores double.', 'Last Call ends the game: three quick facts nobody has seen yet, some true, some fakes. Call Truth or Nice Try. A right call scores 200.'],
  id: 'bluff',
  name: 'Nice Try',
  min: 3,
  max: 12,
  blurb: 'Write a fake answer to a strange true fact, then sniff out the real one.',
};

// After the clock runs out on these screens the TV waits for the remote to tap Next (js/tv.js HOLD), up to 20 s.
// Time's up plays only when the writing clock runs out (Tom, 20 Dec, flag 202 and "showed everyone's answers then did a
// quick transition and then back to the answers"): after Pick, the same answers come straight back for the reveal, and
// in Last Call a 2.8 s clip between 9 s calls made no sense.
export const TIMESUP_CLIP = ['write'];
// Steps that open a new round, where the curtain may close between rounds (roundWipe in js/tv.js). Never into the scores or
// a Last Call answer: the same cards stay on screen (Tom, 20 Dec night).
export const WIPE_TO = ['write'];
export const HOLD = [];   // Tom, 5 Dec: Spin a Yarn moves on to the next fact by itself (was: waits for the remote's Next)
export const REV = '2026-12-25-note';   // the background line under the answer; was '2026-12-14-truthhit'   // typing the truth answers at once (flag 153); was '2026-12-13-lcfresh'   // Last Call deals fresh facts (was '2026-12-12-lastcall')   // Last Call, the lightning final   // the phone's own payoff during the reveal
// was '2026-12-08-down';   // the double down on your own lie (C102)
// was '2026-12-08-bet':   // Bet the Tale (a bet with the last pick); hearts for lies the timed reveal has stamped
// Typing the truth gives a low clock back up to this much (flag 153).
export const TRUTH_LOW = 15000;
export const TIMES = { write: 60000, pick: 30000, settle: 1600, scores: 8000 };   // scores was 10 s: the standings now follow
const PROMPTS = 6, SHORT = 4;      // facts per game (Tom, 30 Nov: was 4); the last is Bet the Tale
// Our own numbers (Tom, 8 Dec, C008): truth 300, each player your lie fools 200, each heart 50. The last fact is
// Bet the Tale: with your pick you bet 0-3 chips on it; each chip wins CHIP if you found the truth and costs CHIP if not.
export const TRUTH_PTS = 300, FOOL_PTS = 200, LIKE_PTS = 50, CHIP = 200, MAX_CHIPS = 3;
// Bet the Tale is the final (Tom, 10 Dec, "a real final round"): its truth and its lies score double.
export const FINAL_X = 2;
const mult = s => (isFinal(s) ? FINAL_X : 1);

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = w => String(w || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/^(a|an|the)\s+/, '').replace(/[^a-z0-9]/g, '');
const isTruth = (fact, text) => { const n = norm(text); return [fact.a, ...(fact.alt || [])].some(x => norm(x) === n || norm(x) + 's' === n || norm(x) === n + 's'); };

// A number fact's answers all look alike (Tom, 20 Dec, flag 201: "Answer is in numbers but they are spelled out"): the
// truth and the ideas are written in digits, and a lie typed as digits or a small number word is shown the same way.
const NUM_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const TENS = { thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, 'a hundred': 100, 'one hundred': 100 };
export const isNumFact = fact => /^\d[\d,]*$/.test(String(fact?.a ?? '').trim());
export function numStyle(t) {
  const w = t.toLowerCase().trim();
  if (/^\d[\d,]*$/.test(w)) { const n = Number(w.replace(/,/g, '')); return Number.isSafeInteger(n) ? n.toLocaleString('en-US') : t; }
  const k = NUM_WORDS.indexOf(w); if (k >= 0) return String(k);
  return TENS[w] ? String(TENS[w]) : t;
}
export function cleanLie(text, fact) {
  const t0 = String(text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  const t = fact && isNumFact(fact) ? numStyle(t0) : t0;
  if (!t) return { ok: false, why: 'Type a fake answer first.' };
  if (isRude(t)) return { ok: false, why: 'Keep it family-friendly.' };
  if (fact && isTruth(fact, t)) return { ok: false, truth: true, why: 'That\'s actually the truth! Write a lie instead.' };
  return { ok: true, text: t };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const recent = prev?.usedFacts || [];
  const want = opts.short ? SHORT : PROMPTS;
  const picks = freshFirst(IN_PLAY, recent, rnd).slice(0, want);
  const scores = {};
  players.forEach(p => (scores[p.pid] = 0));
  const s = {
    game: 'bluff',
    phase: 'write',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    facts: picks,
    n: 0,                 // which prompt we're on
    lies: {},             // pid -> text
    options: [],          // {id, text, truth, authors:[pid], house}
    picks: {},            // pid -> option id
    reveal: [],           // option ids in reveal order
    step: 0,
    scores,
    gained: {},
    usedFacts: remember(recent, opts.walk ? picks.slice(0, 1) : picks, FACTS.length),   // the sample round shows only its first fact (Tom, 20 Dec, flag 200: it used up six a game); nothing comes back until the whole list has been used, the oldest first
    deadline: Date.now() + TIMES.write,
    started: false,
  };
  // Double down (Tom, 8 Dec, C102) was taken out on 20 Dec (Tom picked "Take it out": players thought it was about
  // finding the truth, a second bet beside Bet the Tale, and some never saw the button). s.tw is no longer made, so
  // the twist code below does nothing; it stays for now in case it comes back.
  twRound(s, 1, Date.now());
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const fact = s => FACTS[s.facts[s.n]];
const isFinal = s => s.n === s.facts.length - 1;
const picksOf = (s, pid) => s.picks[pid] || [];
const need = s => 1;   // one pick every round (Tom, 1 Dec: no more two picks)
// Lies already stamped on the TV (only these can get a heart).
const shownLies = s => (s.phase === 'reveal' ? s.reveal.slice(0, s.step + 1) : s.phase === 'scores' ? s.reveal : []).filter(id => id !== 'T');
// Bet the Tale: a pick in the last fact also needs a bet (0-3 chips); the clock running out bets nothing.
const betOf = (s, pid) => (s.bets || {})[pid];
// Three ideas to tap on the writing screen (DESIGN rule 10), different for each player where the list allows.
const ideasFor = (s, pid) => { const d = fact(s).decoys || [], i = Math.max(0, s.players.findIndex(p => p.pid === pid)); return d.length ? [0, 1, 2].map(k => d[(i * 3 + k + s.n) % d.length]).filter((x, k, a) => a.indexOf(x) === k) : []; };
const doneFor = (s, pid, opts = s.options) => picksOf(s, pid).length >= Math.min(need(s), opts.filter(o => !o.authors.includes(pid)).length) && (!isFinal(s) || betOf(s, pid) != null);

function startWrite(s, now) { s.phase = 'write'; s.truthHits = 0; s.tooTrue = {}; s.bestLie = null; s.lies = {}; s.picks = {}; s.likes = {}; s.bets = {}; s.betWon = {}; s.options = []; s.gained = {}; s.deadline = now + TIMES.write; twRound(s, s.n + 1, now); if (isFinal(s)) twClose(s); }

function buildOptions(s, rnd) {
  const f = fact(s);
  const byText = new Map();
  for (const [pid, text] of Object.entries(s.lies)) {
    const k = norm(text);
    if (!byText.has(k)) byText.set(k, { text, authors: [] });
    byText.get(k).authors.push(pid);
  }
  // Every lie in the same capitalization style as the truth, so none stands out (Tom, 30 Nov).
  const opts = [...byText.values()].map((o, i) => ({ id: 'L' + i, text: matchCase(o.text, f.a), authors: o.authors, truth: false, house: false }));
  // Pad with house lies so there are always at least 4 choices.
  const spare = shuffle((f.decoys || []).filter(d => !byText.has(norm(d))), rnd);
  while (opts.length < Math.max(3, Math.min(5, s.players.length)) && spare.length) opts.push({ id: 'H' + opts.length, text: spare.shift(), authors: [], truth: false, house: true });
  opts.push({ id: 'T', text: f.a, authors: [], truth: true, house: false });
  s.options = shuffle(opts, rnd);
}

function startPick(s, now, rnd) { buildOptions(s, rnd); s.phase = 'pick'; s.deadline = now + TIMES.pick; }

// The reveal, Doodle Bluff's way (Tom, 8 Dec, C008/C101): every answer is on the TV at once, dimmed; one at a time
// each comes forward, the people who picked it slam onto it, then the stamp says lie or truth with what it paid.
// The lies that fooled people (fewest first), then the truth; answers nobody picked get a quick stamp after it (flag 154).
// More than PAGE answers turn over a page at a time, so each stays big enough to read from the couch.
// Times are ms from the start of the reveal; the TV and the game (hearts, the phones' "here comes the truth") share them.
export const PAGE = 6;
// How long an answer's spotlight stays up after its stamp lands (Tom, 10 Dec: the reveal was "very uneventful, just small
// avatars"; each answer now takes the middle of the screen with big faces and names, then settles back into the grid).
export const SPOT_AFTER = 3600, TRUTH_AFTER = 7800;   // was 4600; 25 Dec: long enough to read the background line under the truth
//    // Tom, 10 Dec morning: "keep the reveals on the screen a little longer" (was 1900)
export const SLAM_AT = 600;   // when the first picker lands after the card comes up
// Suspense (Tom, 10 Dec, "headliner-level reveals"): the reveal opens on its own beat ("Who got fooled?" with a drumroll)
// before the first card, and the truth gets a held drumroll, the music out, before its stamp.
export const LEAD = 2600, TRUTH_HOLD = 1500;
export function beats(options) {
  const order = options.map((o, i) => i).filter(i => options[i].truth || options[i].pickers.length).sort((a, b) => options[a].truth - options[b].truth || options[a].pickers.length - options[b].pickers.length);
  // Answers nobody picked are stamped last, after the truth (Tom's flag 154, 14 Dec): stamped first, on a bright board,
  // they named their writers and crossed answers off before the first spotlight, which spoiled the surprise.
  const seq = [...order, ...options.map((o, i) => i).filter(i => !order.includes(i))];
  const per = Math.ceil(seq.length / Math.ceil(seq.length / PAGE)), pages = [];
  for (let k = 0; k < seq.length; k += per) pages.push(seq.slice(k, k + per));
  let t = LEAD; const at = {}, pin = [];
  pages.forEach((pg, p) => {
    if (p) t += 600;   // the page turns
    pin.push(p ? t - 500 : 0);
    for (const i of pg) {
      const n = options[i].pickers.length;
      if (!n && !options[i].truth) { at[i] = { start: t, gap: 0, stamp: t + 450, after: 0 }; t += 900; continue; }
      const gap = Math.min(550, 2600 / Math.max(1, n)), after = options[i].truth ? TRUTH_AFTER : SPOT_AFTER;
      at[i] = { start: t, gap, after, stamp: t + SLAM_AT + n * gap + 1100 + (options[i].truth ? TRUTH_HOLD : 0) }; t = at[i].stamp + after + 300;
    }
  });
  return { at, seq, total: t + 400, pages: pages.length > 1 ? pages : null, pin };
}
const pickersOf = (s, id) => Object.entries(s.picks).filter(([, x]) => x.includes(id)).map(([pid]) => pid);
const revealPlan = s => beats(s.options.map(o => ({ truth: o.truth, pickers: pickersOf(s, o.id) })));

function startReveal(s, now) {
  const g = {};
  s.players.forEach(p => (g[p.pid] = 0));
  const fin = isFinal(s);
  s.betWon = {};
  for (const p of s.players) { const ids = picksOf(s, p.pid);
    for (const id of ids) {
      const o = s.options.find(x => x.id === id);
      if (!o) continue;
      s.aw = s.aw || {};   // for the end awards (review 19 Dec): truths found and players fooled, by pid
      if (o.truth) { g[p.pid] += TRUTH_PTS * mult(s); s.aw[p.pid] = s.aw[p.pid] || { found: 0, fooled: 0 }; s.aw[p.pid].found++; }
      else o.authors.forEach(a => { if (a !== p.pid) { g[a] += FOOL_PTS * mult(s); s.aw[a] = s.aw[a] || { found: 0, fooled: 0 }; s.aw[a].fooled++; } });
    }
    // Bet the Tale: chips on the pick win or lose CHIP each (a loss never takes a score below zero).
    const chips = fin && ids.length ? betOf(s, p.pid) || 0 : 0;
    if (chips) { const right = ids.includes('T'); s.betWon[p.pid] = right ? chips * CHIP : -chips * CHIP; }
  }
  for (const [pid, n] of Object.entries(s.betWon)) g[pid] += n;
  Object.entries(g).forEach(([pid, n]) => { const before = s.scores[pid] || 0; s.scores[pid] = Math.max(0, before + n); g[pid] = s.scores[pid] - before; });
  // Double downs settle with the points: a lie that fooled anyone pays its fooled points again; one that fooled nobody costs 200.
  twClose(s);
  for (const p of s.players) if (s.tw?.use[p.pid]?.kind === 'down') { const o = s.options.find(x => x.authors.includes(p.pid)); const n = o ? pickersOf(s, o.id).filter(x => x !== p.pid).length : 0; g[p.pid] += twSettleOne(s, p.pid, { right: n > 0, pts: n * FOOL_PTS }); }
  s.gained = g;
  audMark(s, 'b' + s.n, s.options.findIndex(o => o.truth));
  const plan = revealPlan(s);
  s.reveal = plan.seq.map(i => s.options[i].id);   // the order the stamps land in
  s.revealAt = now; s.step = -1;
  s.settled = false;   // the TV announces double downs once the reveal is over (they flew over the first cards and gave lies away)
  s.phase = 'reveal';
  s.deadline = now + plan.total + TIMES.settle;
}

// Tonight's highlights (Tom, 30 Nov): the game's best moment so far, for the end-of-night recap (js/tv.js countNight).
const topMoment = (s, text, by, n, label) => { if (text && n > 0 && (!s.top || n > s.top.n)) s.top = { text: String(text).slice(0, 90), by, n, label }; };
// Best lie: hearts given during the reveal pay each lie's writer, when the game moves on.
function payLikes(s) {
  const count = {};
  for (const id of Object.values(s.likes || {})) count[id] = (count[id] || 0) + 1;
  let best = null;
  for (const [id, n] of Object.entries(count)) { const o = s.options.find(x => x.id === id); if (!o || o.truth || o.house) continue; o.authors.forEach(a => (s.scores[a] = (s.scores[a] || 0) + n * LIKE_PTS)); if (!best || n > best.n) best = { text: o.text, by: o.authors.map(a => nameOf(s, a)), n, pts: n * LIKE_PTS }; }
  s.bestLie = best;
  if (best) topMoment(s, best.text, best.by.join(' & '), best.n, 'Best lie');
}
// The reveal is over: hearts close and pay, and the scores show it as their own beat (review 7 Dec: they paid silently
// between facts, on lies nobody had seen yet).
function startScores(s, now) {
  s.phase = 'scores'; s.deadline = now + TIMES.scores;
  s.settled = true;
  const before = { ...s.scores };
  payLikes(s);
  for (const p of s.players) s.gained[p.pid] = (s.gained[p.pid] || 0) + (s.scores[p.pid] || 0) - (before[p.pid] || 0);
  noteReel(s);
  // For Last Call: this fact, and the player lie that fooled the most people (if any did).
  const lie = s.options.filter(o => !o.truth && !o.house && o.authors.length).map(o => ({ text: o.text, authors: o.authors, n: pickersOf(s, o.id).length })).sort((a, b) => b.n - a.n)[0];
  if (!(s.hist ||= []).some(h => h.fi === s.facts[s.n])) s.hist.push({ fi: s.facts[s.n], lie: lie && lie.n ? { text: lie.text, authors: lie.authors } : null });
}
// For the highlight reel: this fact's lies that fooled someone, who found the truth, and the final's bets.
function noteReel(s) {
  if ((s.reel ||= []).some(x => x.fi === s.facts[s.n])) return;
  const right = pickersOf(s, 'T');
  s.reel.push({ fi: s.facts[s.n], found: right.length, picked: Object.values(s.picks).filter(x => x.length).length,
    lies: s.options.filter(o => !o.truth && !o.house && o.authors.length).map(o => ({ text: o.text, authors: o.authors, fooled: pickersOf(s, o.id) })).filter(l => l.fooled.length),
    bets: isFinal(s) ? s.players.filter(p => betOf(s, p.pid) && picksOf(s, p.pid).length).map(p => ({ pid: p.pid, n: betOf(s, p.pid), right: right.includes(p.pid), text: s.options.find(o => o.id === picksOf(s, p.pid)[0])?.text || '' })) : [] });
}
function nextPrompt(s, now, rnd = Math.random) {
  if (s.n + 1 >= s.facts.length) { if (lcReady(s)) startLastCall(s, now, rnd); else s.phase = 'over'; return; }
  s.n++;
  startWrite(s, now);
}

// Last Call (12 Dec, gap review check 7: a final of a different shape; Tom picked "a different-shaped final" from the
// list): after Bet the Tale, a lightning round. Everyone calls Truth or Nice Try at once; a right call scores LC_PTS.
// 13 Dec (Tom's flag 150: "most of them are really easy to remember from what was answered a few minutes before"; he
// picked "new facts nobody saw tonight"): each statement is a fact nobody played tonight, its blank filled with the
// truth or one of its believable fakes. Judging, not remembering. No writing, nobody sits out.
export const LC = { ask: 9000, show: 8000, n: 3 }, LC_PTS = 200, LC_FOOL = 100;   // LC_FOOL: only for a player's own lie (none since 13 Dec)
const lcReady = s => (s.hist || []).length >= 3 && s.players.length >= 3;
function startLastCall(s, now, rnd) {
  const played = new Set(s.facts);
  const picks = freshFirst(IN_PLAY.filter(i => !played.has(i) && FACTS[i].decoys?.length), s.usedFacts, rnd).slice(0, LC.n);
  // About half lies, at least one of each.
  const k = picks.length, nLies = Math.max(1, Math.min(k - 1, Math.floor(k / 2) + (k % 2 && rnd() < 0.5 ? 1 : 0)));
  const lies = new Set(shuffle(picks.map((x, i) => i), rnd).slice(0, nLies));
  const items = picks.map((fi, i) => { const f = FACTS[fi];
    if (!lies.has(i)) return { q: f.q, fill: f.a, truth: true, authors: [], answer: f.a, note: f.note };
    const fakes = f.decoys.filter(d => !isTruth(f, d)); return { q: f.q, fill: fakes[Math.floor(rnd() * fakes.length)] || f.decoys[0], truth: false, authors: [], answer: f.a, note: f.note }; });
  s.usedFacts = remember(s.usedFacts, picks, FACTS.length);   // next game won't deal them as its own facts
  s.lc = { items, i: 0, calls: {}, res: null, openAt: now + 8300 };   // openAt: the first reveal waits for the host's Last Call line (19 Dec review: fast callers cut it every game)
  s.gained = {};
  s.phase = 'lastCall'; s.deadline = now + LC.ask;
}
const lcItem = s => s.lc.items[s.lc.i];
const lcCallers = s => s.players.filter(p => !lcItem(s).authors.includes(p.pid));
function lcReveal(s, now) {
  const it = lcItem(s), g = {}, right = [], wrong = [];
  for (const p of lcCallers(s)) { const c = s.lc.calls[p.pid]; if (c === undefined) continue; if (c === it.truth) { right.push(p.pid); g[p.pid] = LC_PTS; } else { wrong.push(p.pid); if (!it.truth) it.authors.forEach(a => (g[a] = (g[a] || 0) + LC_FOOL)); } }
  for (const [pid, n] of Object.entries(g)) s.scores[pid] = (s.scores[pid] || 0) + n;
  s.gained = g; s.lc.res = { right, wrong };
  s.phase = 'lastCallReveal'; s.deadline = now + LC.show;
}
function lcNext(s, now) {
  if (s.lc.i + 1 >= s.lc.items.length) { s.phase = 'over'; return; }
  s.lc.i++; s.lc.calls = {}; s.lc.res = null; s.gained = {};
  s.phase = 'lastCall'; s.deadline = now + LC.ask;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a) return s;
  if (s.phase === 'lastCall' && a.type === 'lcall') {
    if (lcItem(s).authors.includes(pid) || s.lc.calls[pid] !== undefined) return s;
    s.lc.calls[pid] = !!a.truth;
    if (lcCallers(s).every(p => s.lc.calls[p.pid] !== undefined)) { if (s.lc.i === 0 && now < s.lc.openAt) s.deadline = Math.min(s.deadline, s.lc.openAt); else lcReveal(s, now); }
    return s;
  }
  if (s.phase === 'write' && a.type === 'safety' && !s.lies[pid]) {
    // "Help me": a stock lie nobody else has used yet.
    const taken = new Set(Object.values(s.lies).map(x => x.toLowerCase()));
    const pool = (fact(s).decoys || []).filter(d => !taken.has(d.toLowerCase()));
    // When every stock lie is taken (a full room of bots), share one rather than a lie that fits no fact.
    const all = fact(s).decoys || [];
    s.lies[pid] = pool.length ? pool[Math.floor(rnd() * pool.length)] : all.length ? all[Math.floor(rnd() * all.length)] : 'a very confused goose';
    if (s.players.every(p => s.lies[p.pid])) startPick(s, now, rnd);
  } else if (s.phase === 'write' && a.type === 'lie') {
    const c = cleanLie(a.text, fact(s));
    // Someone typed the real answer (Tom's flag 153, 14 Dec): the phone says so at once, the TV plays a sound for the
    // room, and a low clock gets time back so they can write a lie. Once per player per fact for the time.
    if (!c.ok && c.truth) {
      const first = !(s.tooTrue ||= {})[pid];
      s.tooTrue[pid] = (s.tooTrue[pid] || 0) + 1; s.truthHits = (s.truthHits || 0) + 1;
      if (first && s.deadline - now < TRUTH_LOW) s.deadline = now + TRUTH_LOW;
      return s;
    }
    if (!c.ok) return s;
    s.lies[pid] = c.text;
    if (s.players.every(p => s.lies[p.pid])) startPick(s, now, rnd);
  } else if (s.phase === 'pick' && a.type === 'pick') {
    const o = s.options.find(x => x.id === a.id);
    if (!o || o.authors.includes(pid)) return s;
    const mine = picksOf(s, pid);
    if (need(s) === 1) s.picks[pid] = [o.id];
    else if (mine.includes(o.id)) s.picks[pid] = mine.filter(x => x !== o.id);   // tap again to take it back
    else if (mine.length < 2) s.picks[pid] = [...mine, o.id];
    if (s.players.every(p => doneFor(s, p.pid))) startReveal(s, now);
  } else if (s.phase === 'pick' && a.type === 'bet' && isFinal(s)) {
    const n = Math.round(Number(a.n));
    if (!(n >= 0 && n <= MAX_CHIPS) || !picksOf(s, pid).length) return s;   // bet on a pick: pick first
    (s.bets ||= {})[pid] = n;
    if (s.players.every(p => doneFor(s, p.pid))) startReveal(s, now);
  } else if (a.type === 'twist') {
    if ((s.phase === 'write' || s.phase === 'pick') && s.lies[pid] && !isFinal(s)) twAct(s, pid, a, false);   // your own lie, once it is in
  } else if (s.phase === 'reveal' && a.type === 'like') {
    const o = s.options.find(x => x.id === a.id);
    if (!o || o.truth || o.house || o.authors.includes(pid) || !shownLies(s).includes(o.id)) return s;
    (s.likes ||= {})[pid] = s.likes[pid] === o.id ? undefined : o.id;   // one heart each; tap again to take it back
    if (!s.likes[pid]) delete s.likes[pid];
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') startPick(s, now, rnd);
  else if (s.phase === 'pick') startReveal(s, now);
  else if (s.phase === 'reveal') startScores(s, now);
  else if (s.phase === 'scores') nextPrompt(s, now, rnd);
  else if (s.phase === 'lastCall') lcReveal(s, now);
  else if (s.phase === 'lastCallReveal') lcNext(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  // The reveal's stamps land on their own clock; the game follows them so hearts open lie by lie.
  if (s.phase === 'reveal' && s.revealAt != null) { const plan = revealPlan(s); while (s.step + 1 < s.reveal.length && now >= s.revealAt + plan.at[plan.seq[s.step + 1]].stamp) s.step++; }
  if (now < s.deadline) return s;
  if (s.phase === 'write') startPick(s, now, rnd);
  else if (s.phase === 'pick') startReveal(s, now);
  else if (s.phase === 'reveal') startScores(s, now);
  else if (s.phase === 'scores') nextPrompt(s, now, rnd);
  else if (s.phase === 'lastCall') lcReveal(s, now);
  else if (s.phase === 'lastCallReveal') lcNext(s, now);
  return s;
}

export function narration(s) {
  const f = fact(s);
  const spoken = f.q.replace('____', 'blank');
  switch (s.phase) {
    case 'write': return s.n === 0
      ? `Here's a strange but true fact. ${spoken} Write a fake answer so convincing that everyone else picks it.`
      : isFinal(s) ? `Last one. Double points on this one! This time you bet on it. ${spoken}` : `${line('next')} ${spoken}`;
    case 'pick': return isFinal(s) ? 'Pick the truth, then bet on it.' : s.n === 0 ? 'Now find the truth. One of these is real.' : deal('bluff:pick', ['Now find the truth.', 'One of these is real.', 'Find the truth.', 'Do not get fooled.', 'Which one is real?', 'Spot the real one.', 'Only one of these is true.']);
    case 'reveal': return nth(REVEAL_IN, s.n);
    case 'scores': return '';
    case 'lastCall': return s.lc.i === 0 ? 'Last call! A lightning round of brand new facts. Truth, or nice try?' : nth(LC_ASK, s.lc.i);
    case 'lastCallReveal': return lcItem(s).truth ? nth(LC_TRUE, s.lc.i) : nth(LC_LIE, s.lc.i);
    case 'over': return 'That\'s the game! The master of lies is on the board.';
  }
  return '';
}

// The host reacts as each answer is stamped (Tom, 10 Dec: "maybe the announcer makes some other comments"). Only lines
// that are already recorded for other games, picked by how the answer did; timed to land just after its stamp.
// Spin a Yarn's own lines (10 Dec, the full pass) join each pool; until they are recorded only the recorded ones play.
const REVEAL_IN = ["Let's see who got fooled.", 'Who fell for a fake?', 'Time to unravel these.', "Let's pull some threads.", "Let's sort fact from fiction.", ...LINES.in];
const SAY_ROOM = ['That one fooled the room.', 'What a whopper.', 'Hook, line and sinker.', 'Convincing. A little too convincing.', 'Somebody here is a professional.'],
  SAY_SOME = ['Ouch.', 'Oh no.', 'Got one!', 'One fell for it.'],
  SAY_HOUSE = ['Ha! That one was ours.', 'You fell for one of ours.'],
  SAY_NONE = ['Nobody got that one!', 'Nobody got it.', 'Not one of you!', 'Not one of you believed it.', 'The truth was too strange.'],
  SAY_ALL = ['Everybody got it!', 'Too easy.', "You can't fool this room."],
  // Said as the truth's card comes up, over the drumroll.
  TEASE = ['And the truth is…', 'Now, the real answer.', "Here's what actually happened.", 'And the one true fact…'];
// Last Call's lines (silent until recorded).
const LC_ASK = ['Truth, or nice try?', 'Real, or a fake?', 'Call it. True or not?', 'Next one. Believe it?'],
  LC_TRUE = ['That one is true!', 'Believe it. It is real.', 'True! Strange, but true.'],
  LC_LIE = ['Nice try! That was a lie.', 'Nope. A fake!', 'A fake! Did it get you?'];
// Every wording, so the recording list has them all (test/narration-script.mjs), not only the ones bots happen to reach.
export const EXTRA_LINES = ['Last call! A lightning round of brand new facts. Truth, or nice try?', ...LC_ASK, ...LC_TRUE, ...LC_LIE, ...REVEAL_IN.slice(0, 5), ...SAY_ROOM, ...SAY_SOME, ...SAY_HOUSE, ...SAY_NONE, ...SAY_ALL, ...TEASE];
export function cueEvent(s, now = Date.now()) {
  if (s.phase !== 'reveal' || s.step < 0 || s.revealAt == null) return null;
  const id = s.reveal[s.step], o = s.options.find(x => x.id === id); if (!o) return null;
  const n = pickersOf(s, id).length, others = s.players.length - (o.truth ? 0 : o.authors.length);
  let pool = null;
  if (o.truth) pool = !n ? SAY_NONE : n === others && n >= 3 ? SAY_ALL : null;
  else if (n && o.house) pool = SAY_HOUSE;
  else if (n) pool = n >= 2 && n * 2 >= others ? SAY_ROOM : n === 1 ? SAY_SOME : null;
  const plan = revealPlan(s), at = plan.at[plan.seq[s.step]];
  // The card before the truth also carries the tease, so it lands as the truth's card comes up.
  const tease = s.reveal[s.step + 1] === 'T' ? nth(TEASE, s.n) : '';
  // A lie that fooled someone: the crowd calls it as its stamp lands (on trial, admin TVs), and the host comes in after.
  const shout = !o.truth && n > 0 ? 'crowd-lie' : '';
  if (!pool && !tease && !shout) return null;
  const said = [pool ? nth(pool, s.n + s.step) : '', tease].filter(Boolean).join(' ');
  const stampIn = Math.max(0, s.revealAt + at.stamp - now);
  return { id: `yarn${s.n}.${s.step}`, sound: '', say: said, delay: Math.max(0, s.revealAt + at.stamp + (pool ? (shout ? 1000 : 700) : at.after - 300) - now), ...(shout ? { shout, shoutAt: stampIn + 60 } : {}) };
}

// The standings after every fact (Tom, 10 Dec: "standings that move"): the shared screen where the rows slide into
// their new order and a new leader gets the lead sting (js/tv.js standings). Not after the last: the podium is next.
export const standingsNow = s => s?.phase === 'scores' && (!isFinal(s) || lcReady(s));   // Last Call follows the last fact

// Music per step (10 Dec): writing on the theme's calm part, picking on its tense part, the reveal on the calm part kept
// low (renderTV), the truth's drumroll with no music at all.
export const tense = s => s.phase === 'pick' || s.phase === 'lastCall';

export function cue(s) {
  switch (s.phase) {
    // A card only for the first fact and Bet the Tale (Tom, 20 Dec, flag 199: "Fact 3, Write a convincing lie" told
    // nobody anything new, and the phones had already moved on).
    case 'write': return isFinal(s) ? { sound: 'fanfare', wait: 1400, tone: 'yfinal', title: 'Bet the Tale', sub: 'The final fact: double points, and you bet on your pick' }
      : s.n === 0 ? { sound: 'join', wait: 700, title: 'Fact 1', sub: 'Write a convincing lie' } : { sound: 'join', wait: 300 };
    case 'pick': return { sound: 'vote', wait: 500, waitTurn: true, title: isFinal(s) ? 'Bet the Tale' : 'Find the Truth', sub: isFinal(s) ? `Pick the truth, then bet up to ${MAX_CHIPS} chips` : 'One answer is real' };
    case 'reveal': return null;   // the reveal plays its own sounds, card by card
    case 'lastCall': return s.lc.i === 0 ? { sound: 'fanfare', wait: 1400, title: 'Last Call', sub: 'Truth, or nice try?' } : { sound: 'vote', wait: 300 };
    case 'lastCallReveal': return { sound: lcItem(s).truth ? 'reveal|win' : 'reveal|stamp', wait: 200 };
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'The master of lies', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

export function botAct(v, rnd = Math.random) {
  const any = a => a[Math.floor(rnd() * a.length)];
  if (v.phase === 'lastCall') return v.lc && v.lc.called == null && !v.lc.mine ? { type: 'lcall', truth: rnd() < 0.5 } : null;
  if (v.phase === 'write' && !v.myLie) return { type: 'safety' };   // a stock lie nobody else has used (they merged into one card)
  if (v.phase === 'pick' && (v.picked || []).length < (v.need || 1) && v.options?.length) { const left = v.options.filter(o => !(v.picked || []).includes(o.id)); return left.length ? { type: 'pick', id: any(left).id } : null; }
  if (v.phase === 'pick' && v.betting && v.bet == null && (v.picked || []).length) return { type: 'bet', n: Math.floor(rnd() * (MAX_CHIPS + 1)) };
  if ((v.phase === 'write' || v.phase === 'pick') && v.tw?.open && !v.tw.used && v.tw.down > 0 && v.myLie && rnd() < 0.05) return { type: 'twist', kind: 'down' };
  if (v.phase === 'reveal' && !v.liked && v.lies?.length && rnd() < 0.3) return { type: 'like', id: any(v.lies).id };
  return null;
}

// ---------- views ----------
const board = s => s.players.map(p => ({ name: p.name, score: s.scores[p.pid] || 0, gained: s.gained[p.pid] || 0 })).sort((a, b) => b.score - a.score);

export function tvView(s, now = Date.now()) {
  if (s.phase === 'lastCall' || s.phase === 'lastCallReveal') {
    const it = lcItem(s), shown = s.phase === 'lastCallReveal';
    return { phase: s.phase, n: s.n, total: s.facts.length, final: false, left: Math.max(0, Math.ceil(((s.deadline || 0) - now) / 1000)),
      scores: shown ? board(s) : board(s).map(p => ({ ...p, gained: 0 })),
      lc: { i: s.lc.i, of: s.lc.items.length, q: it.q, fill: it.fill, mine: it.authors.map(a => nameOf(s, a)), done: lcCallers(s).filter(p => s.lc.calls[p.pid] !== undefined).length, need: lcCallers(s).length,
        callers: lcCallers(s).map(p => ({ name: p.name, done: s.lc.calls[p.pid] !== undefined })),
        ...(shown ? { truth: it.truth, answer: it.answer, note: it.note || '', right: s.lc.res.right.map(x => nameOf(s, x)), wrong: s.lc.res.wrong.map(x => nameOf(s, x)) } : {}) } };
  }
  const f = fact(s);
  const v = {
    phase: s.phase, n: s.n, total: s.facts.length, final: isFinal(s), q: f.q, best: s.phase === 'scores' && s.bestLie ? s.bestLie : null,
    bets: s.phase === 'scores' && isFinal(s) ? s.players.filter(p => s.betWon?.[p.pid]).map(p => ({ name: p.name, n: s.betWon[p.pid] })).sort((a, b) => b.n - a.n) : null,
    left: Math.max(0, Math.ceil(((s.deadline || 0) - now) / 1000)),
    scores: board(s),
  };
  if (s.tw && s.phase !== 'over') v.tw = twTv(s, now);
  // While the cards are still being turned over, the score list shows what everyone had before this fact.
  if (s.phase === 'reveal') v.scores = v.scores.map(p => ({ ...p, score: p.score - p.gained, gained: 0 })).sort((a, b) => b.score - a.score);
  if (s.phase === 'write') { v.truthHits = s.truthHits || 0; v.done = Object.keys(s.lies).length; v.need = s.players.length; v.writers = s.players.map(p => ({ name: p.name, done: !!s.lies[p.pid] })); }
  if (s.phase === 'pick') { v.options = s.options.map(o => ({ text: o.text })); v.done = s.players.filter(p => doneFor(s, p.pid)).length; v.need = s.players.length; v.pickers = s.players.map(p => ({ name: p.name, done: doneFor(s, p.pid) })); }
  if (s.phase === 'reveal' || s.phase === 'scores') {
    // Every answer, in the order it sits on the TV; the stamps follow the timed plan (beats).
    v.items = s.options.map(o => ({
      text: o.text, truth: o.truth, note: o.truth ? f.note || '' : '', house: o.house, dd: o.authors.some(a => s.tw?.use[a]?.kind === 'down'),
      authors: o.authors.map(a => nameOf(s, a)),
      fooled: pickersOf(s, o.id).map(pid => nameOf(s, pid)),
      chips: isFinal(s) ? pickersOf(s, o.id).map(pid => betOf(s, pid) || 0) : null,
      hearts: Object.values(s.likes || {}).filter(x => x === o.id).length,
      // What this card paid: the truth pays each finder; a lie pays its writer for everyone else it fooled.
      pts: o.truth ? TRUTH_PTS * mult(s) : o.house ? 0 : FOOL_PTS * mult(s) * Math.max(...o.authors.map(a => pickersOf(s, o.id).filter(pid => pid !== a).length), 0),
    }));
    v.revealAt = s.phase === 'reveal' ? s.revealAt : 0;   // the TV works out how far in it is (a reload picks up there)
    v.current = s.phase === 'reveal' && s.step >= 0 ? s.options.findIndex(o => o.id === s.reveal[s.step]) : -1;
    v.shown = s.phase !== 'reveal';   // the phone never gets ahead of the TV's reveal
    v.answer = v.shown ? f.a : null;
  }
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  if (s.phase === 'lastCall' || s.phase === 'lastCallReveal') {
    const it = lcItem(s), mine = it.authors.includes(pid), v = { phase: s.phase, n: s.n, total: s.facts.length, score: s.scores[pid] || 0, lc: { i: s.lc.i, of: s.lc.items.length, q: it.q, fill: it.fill, mine, called: s.lc.calls[pid] ?? null } };
    if (s.phase === 'lastCallReveal') {
      const g = s.gained[pid] || 0, fooled = s.lc.res.wrong.length, key = 'lc' + s.lc.i;
      v.pay = mine ? { key, head: fooled ? `Your lie fooled ${fooled} again!` : 'Nobody fell for it twice', pts: g, good: fooled > 0, sub: '' }
        : s.lc.calls[pid] === undefined ? { key, head: `It was ${it.truth ? 'true' : 'a lie'}. No call from you`, pts: 0, good: false, sub: '' }
        : s.lc.calls[pid] === it.truth ? { key, head: 'Right call!', pts: g, good: true, sub: it.truth ? 'It really is true' : 'You spotted the lie' }
        : { key, head: it.truth ? 'It was true!' : 'Fooled!', pts: 0, good: false, sub: it.truth ? `The answer: ${it.answer}` : `The truth: ${it.answer}` };
    }
    return v;
  }
  const f = fact(s);
  const v = { phase: s.phase, n: s.n, total: s.facts.length, final: isFinal(s), q: f.q, myLie: s.lies[pid] || null, score: s.scores[pid] || 0 };
  if (s.phase === 'write' && !v.myLie) { v.tooTrue = s.tooTrue?.[pid] || 0; v.ideas = ideasFor(s, pid); if (isNumFact(f)) v.num = true; }   // a number fact gets the number keypad (Tom's flag 148, 10 Dec)
  if (s.tw && (s.phase === 'write' || s.phase === 'pick' || s.phase === 'scores') && !isFinal(s)) v.tw = twPhone(s, pid, Date.now(), false);
  if (s.phase === 'pick') {
    v.options = s.options.filter(o => !o.authors.includes(pid)).map(o => ({ id: o.id, text: o.text }));
    v.picked = picksOf(s, pid); v.need = Math.min(need(s), v.options.length);
    if (isFinal(s)) { v.betting = true; v.bet = betOf(s, pid) ?? null; v.chips = MAX_CHIPS; v.chip = CHIP; }
  }
  // While the cards are turned over the phone says nothing about how you did (review 7 Dec: "You found the truth!" on
  // the first lie card); it offers a heart for each lie the TV has shown, and the result comes with the scores.
  if (s.phase === 'reveal') {
    v.truthNext = s.reveal[s.step + 1] === 'T' || s.reveal[s.step] === 'T';
    v.lies = shownLies(s).map(id => s.options.find(o => o.id === id)).filter(o => o && !o.house && !o.authors.includes(pid)).map(o => ({ id: o.id, text: o.text }));
    v.liked = s.likes?.[pid] || null;
    // Your own moment, as the TV stamps it (Tom, 10 Dec: "a payoff on your own phone"): who your lie fooled and what
    // it paid, then whether you found the truth. Nothing before the TV's stamp lands.
    const stamped = s.reveal.slice(0, s.step + 1), mine = s.options.find(o => o.authors.includes(pid));
    if (mine && stamped.includes(mine.id)) { const f = pickersOf(s, mine.id).filter(x => x !== pid); v.mine = { text: mine.text, fooled: f.map(x => nameOf(s, x)), pts: f.length * FOOL_PTS * mult(s) }; }
    if (stamped.includes('T') && picksOf(s, pid).length) v.truthIn = { found: picksOf(s, pid).includes('T'), pts: TRUTH_PTS * mult(s) };
    if (stamped.includes('T')) v.note = f.note || '';
  }
  if (s.phase === 'scores' || s.phase === 'over') {
    const mine = s.options.find(o => o.authors.includes(pid));
    v.fooled = mine ? Object.entries(s.picks).filter(([, x]) => x.includes(mine.id)).map(([p]) => nameOf(s, p)) : [];
    v.foundTruth = picksOf(s, pid).includes('T');
    if (s.phase === 'scores') { const l = s.options.find(o => o.id === s.likes?.[pid]); v.liked = l ? l.text : null; v.hearts = mine ? Object.values(s.likes || {}).filter(x => x === mine.id).length : 0; }
    v.gained = s.gained[pid] || 0;
    v.answer = f.a;
    if (s.phase === 'scores') v.note = f.note || '';
    if (isFinal(s) && s.phase === 'scores') { v.bet = betOf(s, pid) || 0; v.betWon = s.betWon?.[pid] || 0; }
    if (s.phase === 'over') {
      const ranked = board(s);
      v.rank = ranked.findIndex(r => r.name === nameOf(s, pid)) + 1;
      v.of = ranked.length;
    }
  }
  return v;
}

// ---------- renderers ----------
const blank = q => esc(q).replace(/____([.,!?]*)/, '<span style="white-space:nowrap"><span class="blank">_____</span>$1</span>');   // the full stop stays with the blank
const mmss = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const pts = n => n.toLocaleString();
const byNames = a => (a.length > 2 ? `${a.length} players` : a.map(esc).join(' & '));   // a full room's names ran off the card (review 7 Dec)

let truthSeen = '', revealKey = '', revealTimers = [], fooledTurn = 0, warmed = -1;
// The reveal's sounds, decoded before the first reveal so none is dropped for loading late on a slow TV box.
const REVEAL_BED = 'bed-reveal-bluff';
const REVEAL_SOUNDS = ['drumroll', 'stamp', 'thud', 'whoosh', 'page', 'win', 'cheer', 'groan', 'crowd-ooh', 'points', 'laugh', 'gasp'];
export function warm() { import('../sfx.js').then(m => m.preload(REVEAL_SOUNDS)).catch(() => {}); }
const FOOLED_SOUNDS = ['laugh', 'gasp', 'laugh', 'groan'];   // no slide-whistle sting (Tom, 3 Dec: he liked the laugh, not the whistle)   // a different reaction each time someone is fooled
// Last Call on the TV: the statement with its filled-in blank, then a stamp and who called it.
const lcFact = lc => esc(lc.q).replace('____', `<b class="lcfill">${esc(lc.fill)}</b>`);
function renderLastCall(v, el) {
  document.body.classList.toggle('day', v.phase === 'lastCallReveal'); document.body.classList.remove('yfinal');
  import('../sfx.js').then(m => { m.stopLoop(REVEAL_BED); if (v.phase === 'lastCallReveal') m.holdMusic(0.45, 0.6); }).catch(() => {});
  const lc = v.lc, scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${pts(p.score)}${p.gained ? `<small> +${pts(p.gained)}</small>` : ''}</b></div>`).join('')}</div>`;
  const head = `<p class="cat">Last Call · ${lc.i + 1} of ${lc.of}</p><div class="fact lcfact">${lcFact(lc)}</div>`;
  let h;
  if (v.phase === 'lastCall') h = `${head}<p class="say">Truth, or nice try? Call it on your phone.${lc.mine.length ? ` <span class="muted">(${lc.mine.map(esc).join(' & ')} sits this one out)</span>` : ''}</p><p class="clock ${v.left <= 3 ? 'hurry' : ''}">${v.left}</p><div class="roster">${lc.callers.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>`;
  else {
    const col = (title, names, cls, beat) => `<div class="lccol ${cls}" data-beat="${beat}"><h3>${title}</h3>${names.length ? names.map(n => `<span><i class="sfmini" data-face="${esc(n)}"></i>${esc(n)}</span>`).join('') : '<span class="muted">Nobody</span>'}</div>`;
    h = `${head}<div class="lcstamp ${lc.truth ? 'true' : 'lie'}" data-beat="1"${lc.truth ? '' : ' data-shout="crowd-nicetry"'}>${lc.truth ? 'TRUE!' : 'NICE TRY!'}</div><p class="say" data-beat="1">${lc.truth ? 'Really true.' : `A lie${lc.mine.length ? ` by ${lc.mine.map(esc).join(' & ')}` : ''}. The truth: <b>${esc(lc.answer)}</b>`}</p>${lc.note ? `<p class="lcnote" data-beat="2">${esc(lc.note)}</p>` : ''}
      <div class="lccols">${col(`Called it · +${pts(LC_PTS)}`, lc.right, 'right', 2)}${col(lc.truth ? 'Thought it was a lie' : lc.mine.length ? `Fooled again · +${LC_FOOL} each to the liar` : 'Fooled', lc.wrong, 'wrong', 2)}</div>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel lastcall">${h}</div>${scores}</div>`;
}
// Mid-reveal the view still changes (each stamp moves `current` for the characters' faces, and phones send hearts),
// but the board is one timed piece built when the reveal starts. The TV asks here first: patch the heart counts in place
// and keep the board, instead of rebuilding it (16 Dec: the onn 4K Pro froze at every stamp; Tom: "buttery smooth").
export function keepTV(v, el) {
  if (v.phase !== 'reveal' || v.fresh) return false;
  const wrap = el.querySelector(`.ybwrap.playing[data-rk="${v.n}.${v.revealAt}"]`);
  if (!wrap || `${v.n}.${v.revealAt}` !== revealKey) return false;
  wrap.querySelectorAll('.yb').forEach((c, i) => {
    const n = v.items[i]?.hearts || 0, tag = c.querySelector('.ybtag'); if (!tag) return;
    let hs = tag.querySelector('.hearts');
    if (!n) { hs?.remove(); return; }
    if (!hs) { hs = document.createElement('span'); hs.className = 'hearts'; tag.querySelector('span')?.after(' ', hs); }
    if (hs.textContent !== `❤ ${n}`) hs.textContent = `❤ ${n}`;
  });
  return true;
}
export function renderTV(v, el) {
  if (v.phase === 'lastCall' || v.phase === 'lastCallReveal') return renderLastCall(v, el);
  document.body.classList.toggle('day', ['reveal', 'scores', 'over'].includes(v.phase));
  if (v.phase !== 'reveal') import('../sfx.js').then(m => m.stopLoop(REVEAL_BED)).catch(() => {});
  document.body.classList.toggle('yfinal', !!v.final && v.phase !== 'over');   // Bet the Tale's own lighting (css)
  if (warmed !== v.n && (v.phase === 'write' || v.phase === 'pick')) { warmed = v.n; warm(); knock('flap'); }   // each fact: sound may only have come on since
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${pts(p.score)}${p.gained && ['scores', 'over'].includes(v.phase) ? `<small> +${pts(p.gained)}</small>` : ''}</b></div>`).join('')}</div>`;
  const head = `<p class="cat">Fact ${v.n + 1} of ${v.total}${v.final ? ' · <b>Bet the Tale</b>' : ''}</p><div class="fact">${blank(v.q)}${v.final ? '<span class="yfstamp" aria-hidden="true">Final case · ×2</span>' : ''}</div>`;
  const progress = v.need ? `<div class="meter"><span style="width:${(100 * v.done) / v.need}%"></span></div>` : '';
  let h = '';
  // Someone typed the real answer (flag 153): a sound for the room and a note on the TV, once per hit.
  if (v.phase === 'write') { const k = `${v.n}:${v.truthHits || 0}`; if (truthSeen.startsWith(v.n + ':') && k !== truthSeen && v.truthHits) { import('../sfx.js').then(m => m.play('crowd-ooh', { loud: true })).catch(() => {}); const t = document.createElement('div'); t.className = 'sidetoast'; t.textContent = '🎯 Someone wrote the real answer! Nice try. Write a lie.'; document.body.append(t); setTimeout(() => t.remove(), 4200); } truthSeen = k; }
  if (v.phase === 'write') h = `${head}<div class="wrline"><p class="say">Write a fake answer on your phone. Make it believable!</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p></div>${progress}<div class="roster">${v.writers.map(w => `<div class="chip ${w.done ? '' : 'waiting'}">${esc(w.name)}${w.done ? ' ✓' : ''}</div>`).join('')}</div>${twTvHtml(v.tw, false)}<button class="btn ghost" data-host="next">Stop writing</button>`;
  if (v.phase === 'pick') h = `${head}<p class="say">${v.final ? `Double points! Pick the truth on your phone, then bet up to 3 chips on it.` : 'Which one is the truth? Pick on your phone.'}</p><div class="answers">${v.options.map((o, i) => `<div class="ans" style="animation-delay:${i * 0.08}s">${esc(o.text)}</div>`).join('')}</div><div class="wrline"><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p></div>${progress}<div class="pickrow">${(v.pickers || []).map(w => `<div class="chip ${w.done ? 'locked' : 'waiting'}">${w.done ? '🔒 ' : ''}${esc(w.name)}</div>`).join('')}</div>${twTvHtml(v.tw, false)}<button class="btn ghost" data-host="next">Close picks</button>`;
  if (v.phase === 'reveal' || v.phase === 'scores') {
    // Doodle Bluff's reveal (C008/C101): every answer on the TV at once, dimmed; one at a time each comes forward, its
    // pickers' characters slam on, then the stamp. The scores step shows them all finished, with the best-lie beat.
    const playing = v.phase === 'reveal', key = `${v.n}.${v.revealAt}`;
    // Smooth mode (Tom, 16 Dec: the onn 4K Pro froze as each face dropped in): an answer's pickers land together.
    const lite = typeof document !== 'undefined' && document.body.classList.contains('lite');
    const first = playing && key !== revealKey;
    if (first) { revealKey = key; revealTimers.forEach(clearTimeout); revealTimers = []; }
    const el = playing ? Math.max(0, Date.now() - (v.revealAt || Date.now())) : 1e9;
    const b = beats(v.items.map(it => ({ truth: it.truth, pickers: it.fooled })));
    // The lie that fooled the most people (Tom, 10 Dec: one player is enough when no other lie fooled as many), stamped
    // "Total whopper!" (Tom, 10 Dec) in gold with an "ooh" from the room, and marked with a trophy on the board after.
    const most = Math.max(0, ...v.items.filter(it => !it.truth).map(it => it.fooled.length));
    const tops = v.items.map((it, i) => (!it.truth && most && it.fooled.length === most ? i : -1)).filter(i => i >= 0);
    const topLie = tops.length === 1 ? tops[0] : -1;   // only a clear winner: three lies that fooled one each have none
    const card = (it, i) => {
      const a = b.at[i], n = it.fooled.length;
      const tag = `${i === topLie ? '🏆 ' : ''}${it.truth ? 'THE TRUTH' : it.house ? 'Our lie' : `${it.dd ? '⚡ ' : ''}Lie by ${byNames(it.authors)}`}`;
      const each = it.truth ? (n > 1 ? ' each' : '') : it.authors.length > 1 ? ' each' : '';
      return `<div class="yb ${it.truth ? 'truth' : ''} ${i === topLie ? 'top' : ''} ${n || it.truth ? '' : 'none'}" style="--stamp:${a.stamp - el}ms;--on:${a.start - el}ms;--off:${a.stamp + a.after - 200 - el}ms">
        <div class="ybtext">${esc(it.text)}</div>
        ${n ? `<div class="ybpick">${it.fooled.map((nm, k) => { const d = `animation-delay:${a.start + SLAM_AT + k * (lite ? 0 : a.gap) - el}ms`; return `<span class="ybp"><i class="sfmini fa-slam dbslam" style="${d}" data-face="${esc(nm)}" title="${esc(nm)}"></i>${it.chips?.[k] ? `<b class="ybchip" style="${d}">×${it.chips[k]}</b>` : ''}</span>`; }).join('')}</div>` : ''}
        <small class="ybtag"><span>${tag}</span>${it.hearts ? ` <span class="hearts">❤ ${it.hearts}</span>` : ''}${it.pts && n ? `<b>+${pts(it.pts)}${each}</b>` : ''}</small>
      </div>`;
    };
    // The spotlight: each answer anyone picked (and the truth) takes the middle of the screen in turn: the answer big, the
    // pickers' characters slamming on with their names, then the stamp says whose lie it was and what it paid.
    const spot = (it, i) => {
      const a = b.at[i], n = it.fooled.length; if (!n && !it.truth) return '';
      const who = it.house ? 'Our own lie' : it.authors.length > 2 ? `${it.authors.length} players' lie` : it.authors.map(esc).join(' & ') + "'s lie";
      const faces = !it.truth && !it.house && it.authors.length <= 2 ? it.authors.map(nm => `<i class="sfmini" data-face="${esc(nm)}"></i>`).join('') : '';
      const verdict = it.truth ? (n ? `<span>${n === 1 ? esc(it.fooled[0]) : n + ' players'} found it${it.pts ? ` · <b>+${pts(it.pts)}</b>${n > 1 ? ' each' : ''}` : ''}</span>` : '<span>Nobody found it</span>')
        : `${faces}<span>${who}${it.dd ? ' ⚡ doubled down' : ''}</span><span>fooled ${n === 1 ? '1 player' : n + ' players'}${it.pts ? ` · <b>+${pts(it.pts)}</b>${it.authors.length > 1 ? ' each' : ''}` : ''}</span>`;
      // Every answer stands on a trapdoor (22 Dec, Tom, after Bracket Battle's glove): once a lie has been stamped the doors
      // open and it drops off the screen, and its place on the board stays empty (css/knock.css). Under the truth the doors
      // rattle and hold, so it is the only one left standing.
      // The dark surround is its own plain layer that only fades, instead of a screen-sized shadow on the card
      // that zooms in (16 Dec: the onn 4K Pro still froze through every spotlight). Looks the same.
      return `<div class="ybdim" aria-hidden="true" style="--on:${a.start - el}ms;--off:${a.stamp + a.after - 400 - el}ms"></div><div class="ybspot ${it.truth ? 'truth' : ''} ${i === topLie ? 'top' : ''}" aria-hidden="true" style="--on:${a.start - el}ms;--stamp:${a.stamp - el}ms;--off:${a.stamp + a.after - 400 - el}ms">
        ${it.truth ? '<p class="ysphead">And the truth is…</p>' : ''}
        <div class="ysptext">${esc(it.text)}</div>
        ${n ? `<p class="yspwho">Picked by</p><div class="ysppick">${it.fooled.map((nm, k) => { const d = `animation-delay:${a.start + SLAM_AT + k * (lite ? 0 : a.gap) - el}ms`; return `<span class="ysp" style="${d}"><i class="sfmini" data-face="${esc(nm)}"></i><em>${esc(nm)}</em>${it.chips?.[k] ? `<b class="ybchip">×${it.chips[k]}</b>` : ''}</span>`; }).join('')}</div>` : '<div class="ysppick empty">Nobody picked it</div>'}
        <div class="yspstamp">${it.truth ? 'THE TRUTH!' : i === topLie ? 'TOTAL WHOPPER!' : 'A LIE!'}</div>
        <p class="yspv">${verdict}</p>${it.note ? `
        <p class="yspnote">${esc(it.note)}</p>` : ''}
        <i class="kntrap"><i></i><i></i></i>
      </div>`;
    };
    const list = b.pages
      ? `<div class="ybpages">${b.pages.map((pg, p) => `<div class="ybopts ybpage" style="--pin:${b.pin[p] - el}ms;--pout:${p < b.pages.length - 1 ? b.pin[p + 1] - el + 'ms' : '9999s'}">${pg.map(i => card(v.items[i], i)).join('')}<p class="dbpgno">${p + 1} of ${b.pages.length}</p></div>`).join('')}</div>`
      : `<div class="ybopts">${v.items.map(card).join('')}</div>`;
    // Room for the best lie, the bets and Next is kept from the start, so the fact doesn't jump when they come (rule 4).
    const bb = v.best, bestBeat = bb ? `<p class="bestlie" data-beat="1" data-gain="+${pts(bb.pts)}" data-gain-key="best${v.n}">❤ Best lie: “${esc(bb.text)}” by ${byNames(bb.by)} · ${bb.n} ${bb.n === 1 ? 'heart' : 'hearts'} <b>+${pts(bb.pts)}</b></p>` : `<p class="bestlie slot" ${v.phase === 'scores' ? 'data-scorewait="700"' : ''}>&nbsp;</p>`;
    const betLine = v.bets?.length ? (() => { const won = v.bets.filter(x => x.n > 0), lost = v.bets.filter(x => x.n < 0).reverse(), list = (a, sign) => a.slice(0, 3).map(x => `${esc(x.name)} <b>${sign}${pts(Math.abs(x.n))}</b>`).join(' · ') + (a.length > 3 ? ` · ${a.length - 3} more` : ''); return `<p class="ybbets" data-beat="${bb ? 2 : 1}">🎲 Bets ${won.length ? `won: ${list(won, '+')}` : ''}${won.length && lost.length ? ' &nbsp;|&nbsp; ' : ''}${lost.length ? `lost: ${list(lost, '−')}` : ''}</p>`; })() : v.final ? '<p class="ybbets slot">&nbsp;</p>' : '';
    const ddLine = v.phase === 'scores' && v.tw?.events?.length ? `<div data-beat="${(bb ? 1 : 0) + (v.bets?.length ? 1 : 0) + 1}">${twTvHtml(v.tw, true)}</div>` : '';
    // The opening beat: "Who got fooled?" over the dimmed answers, with a drumroll, before the first card turns.
    const lead = playing && el < LEAD ? `<div class="yblead" aria-hidden="true" style="--off:${LEAD - 450 - el}ms"><span>Who got fooled?</span></div>` : '';
    h = `${head}<div class="ybwrap ${playing ? 'playing' : ''}" data-owntime data-rk="${key}">${list}${playing ? v.items.map(spot).join('') : ''}${lead}</div>${bestBeat}${betLine}${ddLine}${v.phase === 'scores' ? '<button class="btn" data-host="next">Next fact</button>' : '<div class="btn nextslot" aria-hidden="true">Next fact</div>'}`;
    if (first) import('../sfx.js').then(m => {
      const at = (ms, fn) => { if (ms >= el - 50) revealTimers.push(setTimeout(fn, ms - el)); };
      // Music: low under the reveal so the stamps and the host carry it, out for the truth's drumroll, back on its stamp.
      // The opening beat has no music at all, only the drumroll, so the change of step is plain to hear (Tom, 10 Dec).
      const mus = k => { if (document.querySelector('.ybwrap.playing')) m.holdMusic(k, k ? 0.4 : 0.3); };
      const loud = { loud: true };   // over the host's line, not ducked under it
      // Spin a Yarn's own reveal music (audio/SFX.md bed-reveal-bluff) takes over from the theme once it is recorded;
      // until then the theme plays on low. Either way it stops for the truth's drumroll.
      const own = m.hasSound?.(REVEAL_BED) && m.themeOn(), bed = on => { if (!own) return; if (on && document.querySelector('.ybwrap.playing')) m.startLoop(REVEAL_BED); else m.stopLoop(REVEAL_BED); };
      at(0, () => mus(0)); at(LEAD - 300, () => { if (own) bed(true); else mus(0.45); });
      if (el < LEAD - 2200) revealTimers.push(setTimeout(() => m.play('drumroll', loud), Math.max(0, 250 - el)));
      at(LEAD - 300, () => m.play('page'));
      b.seq.forEach(i => { const it = v.items[i], a = b.at[i], n = it.fooled.length;
        if (!n && !it.truth) { at(a.stamp, () => m.play('stamp')); return; }
        at(a.start, () => m.play('whoosh'));
        it.fooled.forEach((_, k) => at(a.start + SLAM_AT + 275 + k * a.gap, () => m.play('thud')));
        if (it.truth) { at(a.start, () => { mus(0); bed(false); }); at(a.stamp - 1950, () => m.play('drumroll', loud)); }   // 2 s long: it ends on the stamp
        at(a.stamp, () => m.play('stamp', it.truth || i === topLie ? loud : {}));
        if (!it.truth) { at(a.stamp + a.after - 400, () => m.play('thud')); at(a.stamp + a.after - 280, () => m.play('whoosh')); }
        if (it.truth) { at(a.stamp, () => mus(1)); at(a.stamp + 250, () => m.play(n ? (v.final ? 'fanfare' : 'win') : 'groan', v.final ? loud : {})); if (v.final && n) at(a.stamp + 900, () => m.play('applause')); if (n) at(a.stamp + 700, () => m.play('cheer')); }
        else at(a.stamp + 250, () => m.play(i === topLie ? 'crowd-ooh' : FOOLED_SOUNDS[fooledTurn++ % FOOLED_SOUNDS.length], i === topLie ? loud : {}));
        if (it.pts && n) at(a.stamp + 900, () => m.play('points'));
      });
      if (b.pages) b.pin.slice(1).forEach(t => at(t, () => m.play('whoosh')));
    }).catch(() => {});
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><p class="say">The master of lies, with ${pts(v.scores[0]?.score || 0)} points.</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
  stampClips(el);
}

// Rendered stamps (16 Dec, on trial on admin-linked TVs: body.clipson). Each verdict's stamp is a short Blender clip
// (art/clips/stamp/<lie|whopper|truth>.mp4, tools/clips/scenes.py 'stamp'): a rubber stamp presses the ink onto the
// label and lifts away. It plays on white, multiplied over the cream label, so the white disappears. The ink lands
// 0.23 s in, so it starts that much before the stamp's moment, and lets go of its video when the spotlight leaves.
const STAMP_INK = 233;
let stampT = [], stampV = [];
const letGo = v => { try { v.pause(); v.removeAttribute('src'); v.load(); } catch {} v.remove(); };   // frees its decoder now
function stampClips(el) {
  stampT.forEach(clearTimeout); stampT = []; stampV.forEach(letGo); stampV = [];
  if (!document.body.classList.contains('clipson')) return;
  el.querySelectorAll('.ybspot').forEach(sp => {
    const st = sp.querySelector('.yspstamp'); if (!st) return;
    const ms = n => parseFloat(sp.style.getPropertyValue(n)) || 0, at = ms('--stamp'), off = ms('--off');
    if (off < 0 || at - STAMP_INK < -100) return;   // already stamped (a redraw mid-spotlight): the drawn stamp shows
    const kind = sp.classList.contains('truth') ? 'truth' : sp.classList.contains('top') ? 'whopper' : 'lie';
    st.classList.add('vid');
    stampT.push(setTimeout(() => {
      if (!st.isConnected) return;
      const v = Object.assign(document.createElement('video'), { poster: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', muted: true, playsInline: true, preload: 'auto', src: `art/clips/stamp/${kind}.mp4?v=1` });
      st.append(v); stampV.push(v); v.play().catch(() => st.classList.remove('vid'));
      stampT.push(setTimeout(() => letGo(v), Math.max(1500, off - Math.max(0, at - STAMP_INK - 150) + 400)));
    }, Math.max(0, at - STAMP_INK - 150)));   // 150 ms for the video to start
  });
}

// The double down on the phone (C102): once your lie is in, while the room writes or picks. One button, then one line.
let ddOpen = false, payKey = '';
function ddHtml(v) {
  const t = v.tw; if (!t || !v.myLie) return '';
  if (t.used?.kind === 'down') return `<p class="twused">⚡ You doubled down on “${esc(v.myLie)}”.<small>Fool at least one player and its points double; fool nobody and you lose ${pts(t.unit)}.</small></p>`;
  if (!t.open || !t.down) return '';
  if (!ddOpen) return `<div class="twbar slim"><button class="twb" data-ddopen>⚡ Double down<i>${t.down}</i></button></div>`;
  return `<div class="twlist"><small>Stake your lie. Fool at least one player and its points double; fool nobody and you lose ${pts(t.unit)}. The TV shows it, and it can't be undone.</small><button class="twt go" data-dd>⚡ Yes, double down</button><button class="twt" data-ddopen>Not now</button></div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'lastCall' || v.phase === 'lastCallReveal') {
    const lc = v.lc, top = `<p class="muted">Last Call · ${lc.i + 1} of ${lc.of}</p><p class="tq">${lcFact(lc)}</p>`;
    if (v.phase === 'lastCallReveal') el.innerHTML = `${top}${v.pay ? payCard(v.pay.key, v.pay.head, v.pay.pts, v.pay.good, v.pay.sub) : ''}`;
    else if (lc.mine) el.innerHTML = `${top}<h2>That's your lie!</h2><p class="say">Sit back. Will it fool them twice?</p>`;
    else if (lc.called != null) el.innerHTML = `${top}<h2>You called: ${lc.called ? 'Truth' : 'Nice try'}</h2><p class="say">Watch the TV.</p>`;
    else el.innerHTML = `${top}${pick2([{ d: 'data-lc="1"', pic: 'tick', t: 'Truth', tone: 'good' }, { d: 'data-lc="0"', pic: 'cross', t: 'Nice try', tone: 'bad' }])}`;
    el.querySelectorAll('[data-lc]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-lc]').forEach(x => (x.disabled = true)); send({ type: 'lcall', truth: b.dataset.lc === '1' }); }));
    return;
  }
  let h = '';
  const top = `<p class="muted">Fact ${v.n + 1} of ${v.total}${v.final ? ' · <b>Bet the Tale</b>' : ''}</p><div class="fact small">${blank(v.q)}</div>`;
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>';
  else if (v.phase === 'write' && !v.myLie) h = `${top}<form id="lf"><label for="lie">Your fake answer</label><input id="lie" maxlength="30" autocomplete="off" required ${v.num ? 'inputmode="numeric" placeholder="A number"' : 'placeholder="Make it believable…"'}><p class="lose" id="err">${v.tooTrue ? '🎯 That\'s the real answer! Now write a lie.' : ''}</p><button class="btn" type="submit">Submit lie</button></form>${v.n === 0 && !v.final ? '<p class="muted small">Tip: a lie that sounds true fools more people than a joke.</p>' : ''}${v.ideas?.length ? `<div class="bideas"><p class="muted small">💡 Stuck? Tap an idea, then change it or send it</p><div>${v.ideas.map(t => `<button class="opt small" data-opt data-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>` : ''}`;
  else if (v.phase === 'write') h = `${top}<h2>Lie locked in</h2><p class="say">"${esc(v.myLie)}"</p><p class="muted">Waiting for everyone else…</p>${ddHtml(v)}`;
  else if (v.phase === 'pick') {
    // Bet the Tale (C008): in the last fact the pick comes with a bet of 0-3 chips on it.
    const betRow = v.betting && v.picked.length ? `<div class="ybet"><p class="muted small">🎲 Bet on your pick: each chip wins ${pts(v.chip)} if it's the truth and loses ${pts(v.chip)} if not</p><div class="row">${Array.from({ length: v.chips + 1 }, (_, n) => `<button class="btn ${v.bet === n ? '' : 'ghost'}" data-bet="${n}">${n ? '●'.repeat(n) : 'No bet'}</button>`).join('')}</div></div>` : '';
    const done = v.picked.length >= v.need && (!v.betting || v.bet != null);
    h = `${top}<h2 class="bpickh">${v.betting ? (v.picked.length ? 'Now bet on it' : 'Find the truth, then bet') : 'Find the truth'}</h2><div class="opts bpick ${v.options.length > 3 && v.options.every(o => o.text.length <= 14) ? 'two' : ''}">${v.options.map(o => `<button class="opt ${v.picked.includes(o.id) ? 'on' : ''}" data-pick="${esc(o.id)}">${esc(o.text)}</button>`).join('')}</div>${betRow}${done ? `<p class="muted">Locked in${v.betting ? `: ${v.bet ? `${v.bet} ${v.bet === 1 ? 'chip' : 'chips'}` : 'no bet'}` : ''}. Waiting for everyone…</p>${ddHtml(v)}` : ''}`;
  }
  else if (v.phase === 'reveal') {
    const names = a => (a.length > 3 ? `${a.slice(0, 2).map(esc).join(', ')} and ${a.length - 2} more` : a.length > 1 ? `${a.slice(0, -1).map(esc).join(', ')} and ${esc(a[a.length - 1])}` : esc(a[0]));
    const mine = v.mine ? (v.mine.fooled.length ? `<div class="ypay win"><b>🎣 You fooled ${names(v.mine.fooled)}!</b><span>+${pts(v.mine.pts)}</span></div>` : `<div class="ypay"><b>Your lie fooled nobody.</b></div>`) : '';
    const truth = v.truthIn ? (v.truthIn.found ? `<div class="ypay win"><b>🔍 You found the truth!</b><span>+${pts(v.truthIn.pts)}</span></div>` : `<div class="ypay"><b>The truth got away.</b></div>`) : '';
    h = `${top}${truth || mine ? '' : `<h2>${v.truthNext ? 'Here comes the truth…' : 'The lies come out first…'}</h2>`}${truth}${mine}`;
    // A buzz for each new moment of your own (once each).
    const k = `${v.n}|${v.mine ? 'm' + v.mine.fooled.length : ''}|${v.truthIn ? 't' + v.truthIn.found : ''}`;
    if (k !== payKey) { const fresh = (v.mine && !payKey.includes('|m')) || (v.truthIn && !payKey.includes('|t')); const good = (v.truthIn?.found && !payKey.includes('|t')) || (v.mine?.fooled.length && !payKey.includes('|m')); payKey = k; if (fresh) import('../sfx.js').then(m => m.buzz(good ? [30, 30, 30, 30, 140] : [120])).catch(() => {}); }
  }
  else if (v.phase === 'scores') h = `${top}<h2>${v.foundTruth ? '<span class="win">You found the truth!</span>' : 'The truth got away'}</h2><p class="say">The answer: <b>${esc(v.answer)}</b></p>${v.note ? `<p class="fnote">${esc(v.note)}</p>` : ''}${v.myLie ? `<p>Your lie "${esc(v.myLie)}" fooled ${v.fooled.length ? `<b>${v.fooled.map(esc).join(', ')}</b>` : 'nobody'}.${v.hearts ? ` ❤ ${v.hearts}` : ''}</p>` : ''}${v.bet ? `<p>🎲 Your ${v.bet} ${v.bet === 1 ? 'chip' : 'chips'}: <b>${v.betWon > 0 ? '+' : '−'}${pts(Math.abs(v.betWon))}</b></p>` : ''}<p class="say">+${pts(v.gained)} · ${pts(v.score)} total</p>`;
  if (v.phase === 'scores' && v.tw?.mine?.length) h += `<p class="say">${v.tw.mine.map(esc).join('<br>')}</p>`;
  if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? 'You won!' : `You came ${v.rank} of ${v.of}`}</h2><p class="say">${pts(v.score)} points</p>`;
  // Best lie: a heart for the lie you liked most (not your own), from the lies the TV has shown. It pays its writer
  // when the cards are all turned over, as the first beat of the scores.
  if (v.phase === 'reveal' && v.lies?.length) h += `<div class="likes"><p class="muted small">❤ Give a heart to the best lie</p><div class="likegrid ${v.lies.length > 4 ? 'two' : ''}">${v.lies.map(o => `<button class="opt small ${v.liked === o.id ? 'on' : ''}" data-opt data-like="${esc(o.id)}">${v.liked === o.id ? '❤' : '♡'} ${esc(o.text)}</button>`).join('')}</div></div>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-like]').forEach(b => (b.onclick = () => send({ type: 'like', id: b.dataset.like })));
  el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => send({ type: 'pick', id: b.dataset.pick })));
  el.querySelectorAll('[data-bet]').forEach(b => (b.onclick = () => send({ type: 'bet', n: +b.dataset.bet })));
  el.querySelectorAll('[data-ddopen]').forEach(b => (b.onclick = () => { ddOpen = !ddOpen; renderPhone(v, el, send); }));
  el.querySelectorAll('[data-dd]').forEach(b => (b.onclick = () => { ddOpen = false; b.disabled = true; send({ type: 'twist', kind: 'down' }); }));
  const lf = el.querySelector('#lf');
  if (lf) {
    lf.querySelector('#lie').focus();
    lf.onsubmit = e => {
      e.preventDefault();
      // The phone doesn't know the answer, so the TV does the truth check; this only catches the obvious.
      const r = cleanLie(lf.querySelector('#lie').value, null);
      if (!r.ok) { lf.querySelector('#err').textContent = r.why; return; }
      lf.querySelector('#err').textContent = '';
      // If the TV finds it is the truth, the phone's view comes back with tooTrue and the form says so at once (flag 153).
      const go = text => { lf.querySelector('button').disabled = true; send({ type: 'lie', text }); };
      // A word that looks misspelled gets a suggestion the player can take or leave (nothing changes without a tap).
      askSpelling(lf, r.text, go);
      return;
    };
  }
  el.querySelectorAll('[data-idea]').forEach(b => (b.onclick = () => { const i = el.querySelector('#lie'); if (i) { i.value = b.dataset.idea; i.focus(); } }));
}

// The line at the top of the phone (DESIGN rule 7): what to do now, in one sentence.
export function phoneHelp(v) {
  if (v.phase === 'write') return v.myLie ? { wait: true } : { now: 'Write a fake answer that sounds true.' };
  if (v.phase === 'pick') return (v.picked || []).length < (v.need || 1) ? { now: 'Tap the one you think is true.' } : v.betting && v.bet == null ? { now: 'Bet 0 to 3 chips on your pick.' } : { wait: true };
  if (v.phase === 'reveal') return { wait: true, ...(v.lies?.length ? { now: 'Heart the lie you liked best.', calm: v.lies.length > 3 } : {}) };
  if (v.phase === 'scores') return { wait: true };
  if (v.phase === 'lastCall') return v.lc?.mine || v.lc?.called != null ? { wait: true } : { now: 'True, or a fake? Tap one.' };
  if (v.phase === 'lastCallReveal') return { wait: true };
  return null;
}

// The audience (5 Dec): people beyond the player limit hunt for the real answer too and keep their own count.
export function audienceView(s, pid) { return s.phase === 'pick' || s.phase === 'reveal' ? audQuiz(s, 'b' + s.n, pid, fact(s).q, s.options.map(o => o.text), s.phase === 'pick') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'pick' && a?.type === 'aud' && s.options[Number(a.pick)]) audPick(s, 'b' + s.n, pid, a.pick); }
export function audienceTv(s) { return s.phase === 'reveal' ? audQuizLine(s, 'b' + s.n) : s.phase === 'pick' ? `Audience: find the real answer on your phones${audCount(s, 'b' + s.n) ? ` (${audCount(s, 'b' + s.n)} in)` : ''}` : ''; }

// Best liar and best truth-finder go to the shared ceremony (review 19 Dec, Tom's pick): both skills get credit, not
// only the total. A tie at the top gives no award.
export function endAwards(s) {
  const rows = s.players.map(p => ({ name: p.name, ...(s.aw?.[p.pid] || { found: 0, fooled: 0 }) })), out = [];
  const top = k => { const m = Math.max(0, ...rows.map(r => r[k])); const w = rows.filter(r => r[k] === m); return m >= 2 && w.length === 1 ? w[0] : null; };
  const liar = top('fooled'), finder = top('found');
  if (liar) out.push(['🤥 Best liar', liar.name, `fooled ${liar.fooled} players`]);
  if (finder && finder !== liar) out.push(['🔎 Truth finder', finder.name, `found the truth ${finder.found} times`]);
  return out;
}

// The highlight reel (js/reel.js): the truth nobody believed (or the boldest bet), then the two best lies, the best last.
export function reelPicks(s) {
  const log = s.reel || [], lies = log.flatMap(x => x.lies.map(l => ({ ...l, fi: x.fi }))).sort((a, b) => b.fooled.length - a.fooled.length), out = [];
  const best = lies[0], second = best && (lies.find(l => l.fi !== best.fi && !l.authors.some(a => best.authors.includes(a))) || lies.find(l => l.fi !== best.fi));
  const missed = log.filter(x => !x.found && x.picked >= 2 && x.fi !== best?.fi && x.fi !== second?.fi).sort((a, b) => b.picked - a.picked)[0];
  const bet = log.flatMap(x => x.bets.map(b => ({ ...b, fi: x.fi }))).filter(b => b.n === MAX_CHIPS).sort((a, b) => a.right - b.right)[0];
  if (missed) out.push({ kind: 'truth', fi: missed.fi, n: missed.picked }); else if (bet) out.push({ kind: 'bet', ...bet });
  if (second) out.push({ kind: 'lie', ...second, top: false });
  if (best) out.push({ kind: 'lie', ...best, top: true, alone: !lies[1] || lies[1].fooled.length < best.fooled.length });
  return out;
}
export function reel(s) {
  const big = (t, cls = '') => `<div class="rcard rslam ${cls} ${t.length > 20 ? 'long' : ''}" style="${at(700)}">${esc(t)}</div>`, q = fi => `<div class="rfact rin" style="${at(250)}"><span>${blank(FACTS[fi].q)}</span></div>`;
  return reelPicks(s).map(m => {
    if (m.kind === 'truth') return { kind: 'lie', ms: 4300, beats: [[700, 'stamp'], [1900, 'gasp']], html: `${kicker('The truth nobody believed')}${q(m.fi)}${big(FACTS[m.fi].a, 'true')}<div class="rfoot rslam" style="${at(1800)}">Really true. Nobody picked it.</div>` };
    if (m.kind === 'bet') return { kind: 'lie', ms: 4300, beats: [[700, 'stamp'], [2100, m.right ? 'cheer' : 'groan']], html: `${kicker('The boldest bet')}${q(m.fi)}${big(m.text)}<div class="rwho rin" style="${at(1300)}">${face(nameOf(s, m.pid), m.right ? 'happy' : 'sad')}<span>${esc(nameOf(s, m.pid))} bet all ${m.n} chips on it</span></div><div class="rfoot rslam" style="${at(2100)}">${m.right ? 'It was true!' : `The truth: ${esc(FACTS[m.fi].a)}`}</div>` };
    const n = m.fooled.length, who = m.authors.map(a => nameOf(s, a));
    return { kind: 'lie', ms: 4800, beats: [[700, 'stamp'], ...m.fooled.slice(0, 6).map((_, i) => [1900 + i * 160, 'pop']), [3100, m.top ? 'laugh' : 'crowd-ooh']],
      html: `${kicker(m.top && m.alone ? (n > 1 ? 'The lie that fooled the most people' : 'The only lie that worked') : `This lie fooled ${n} ${n > 1 ? 'people' : 'person'}`)}${q(m.fi)}${big(m.text)}<div class="rwho rin" style="${at(1300)}">${who.length <= 2 ? who.map(w => face(w)).join('') : ''}<span>Written by ${byNames(who)}</span></div>
        <div class="rgot ${n > 7 ? 'many' : ''}">${m.fooled.map((p, i) => `<span class="rslam" style="${at(1900 + i * 160)}">${face(nameOf(s, p), 'sad')}<b>${esc(nameOf(s, p))}</b></span>`).join('')}</div><div class="rfoot rslam" style="${at(3100)}">The truth: ${esc(FACTS[m.fi].a)}</div>` };
  });
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'write';
export function addPlayer(s, p) { seat(s, p); }
