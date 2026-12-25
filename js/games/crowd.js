// Crowd Pleaser: two teams try to name the most popular answers. Everyone opens each round at once; the team with the
// better-ranked answer takes the board and guesses in turn. Two misses and the other team gets a Scramble: 15 seconds
// to type as many of the answers left as they can, each one theirs. Our own name, look and phrasing (5 Dec: poll bars
// and the NOPE stamp, two misses; 7 Dec, Tom's picks: the new name, the everyone-at-once opener, the Scramble instead
// of a one-guess steal, our own sounds and colours, prompts as open sentences).
import { esc, payCard } from '../ui.js';
import { quote } from '../reel.js';
import { QUESTIONS } from './crowd-bank.js';
import { freshFirst, remember } from './cards.js';
import { audPick, audMine, audMark, audQuiz, audQuizLine, audCount, audFav, audTally } from './aud.js';
import { bank, own, fresh, any, skill } from './bot-brain.js';

export const meta = {
  id: 'crowd',
  name: 'Crowd Pleaser',
  teams: true,   // players choose their side on the join screen (Tom's flag 232, 25 Dec)
  min: 2,
  max: 16,
  blurb: 'Two teams guess the most popular answers. Two misses and the other team scrambles for the rest.',
};

const ROUNDS = 4;            // last round is worth double
export const TIMES = { open: 20000, guess: 25000, scramble: 15000, sweep: 40000, roundEnd: 10500, flash: 1800 };   // roundEnd: the missed answers turn over, then the points land (8 Dec); 10.5 s so the result line finishes (19 Dec review)
export const TEAMS = ['Team Sun', 'Team Moon'];
export const MISSES = 2;   // misses before the other team scrambles
const SCRAMBLE_CARD = 3000;   // the "Scramble!" title card covers the board for about 3 s: the 15 s start after it (8 Dec)
export const REV = '2026-12-25-odds';   // riskier calls pay more (was '2026-12-24-again')   // an answer already up is another try (was '2026-12-19-silent')   // the waiting team's silent guesses (was '2026-12-18-sweep')   // the Sweep bonus round (Tom, 18 Dec: from Top Spot, a cut game)   // the phone's own result card at each round's end   // the waiting team calls the answer that stays hidden longest (C119)
export const BET_PTS = 10, BET_TOP = 20, SILENT_PTS = 5;   // SILENT_PTS: the waiting team's silent guesses, each answer the guessing team never finds (review 19 Dec)
// The waiting team's call, if right (Tom, 25 Dec: the rarest answer was always the best pick at a flat +10). The rarest answer
// still hidden pays BET_PTS, the most popular one BET_TOP, the rest in between: about 1 / the chance it stays hidden, so no slot
// is the obvious pick. After the guessing team's first miss most answers will stay hidden, so a call pays half: waiting doesn't pay.
const hiddenOf = s => question(s).a.map((_, i) => i).filter(i => !s.revealed.includes(i));
export function betPay(s, idx) {
  const h = hiddenOf(s), up = h.length - 1 - h.indexOf(idx);   // how many hidden answers are rarer than this one
  return Math.round((BET_PTS + (BET_TOP - BET_PTS) * up / Math.max(1, h.length - 1)) / (s.strikes ? 2 : 1)) * mult(s);
}
// No calls once the second miss has landed, or with one answer left: either would be free points.
const betsOpen = s => s.phase === 'play' && !s.toScramble && hiddenOf(s).length > 1;

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Small words don't count, so "it is for the bathroom" is "bathroom"; words that are nothing else stay as typed.
const SMALL = /\b(a|an|the|my|some|your|their|our|his|her|i|we|you|they|it|is|was|to|for|of)\b/g;
const tidy = t => t.replace(/\s+/g, ' ').trim();
const norm = t => { const x = tidy(String(t || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[’']/g, '').replace(/[^a-z0-9 ]/g, ' ')); return tidy(x.replace(SMALL, ' ')) || x; };
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const singular = w => w.replace(/(ies)$/, 'y').replace(/(es)$/, '').replace(/s$/, '');

// Which answer (index) does this guess match, or -1.
export function match(guess, answers) {
  const g = norm(guess);
  if (!g) return -1;
  const gw = g.split(' ').map(singular);
  const cands = answers.map(([shown, , ...alts]) => [shown, ...alts].map(norm));
  // The same words first, across every answer, so "baseball" never fuzzy-matches "basketball".
  for (let i = 0; i < cands.length; i++) if (cands[i].includes(g)) return i;
  // Then an answer said with more words around it ("a big beach towel" is "towel"). When two fit, the longer one is meant:
  // "mint chocolate" is not "chocolate".
  let at = -1, size = 0;
  for (let i = 0; i < cands.length; i++) for (const c of cands[i]) {
    const n = c.replace(/ /g, '').length;
    if (n > size && c.split(' ').map(singular).every(w => gw.includes(w))) { at = i; size = n; }
  }
  if (at >= 0) return at;
  // Then small typos.
  let best = -1, bestD = 99;
  for (let i = 0; i < cands.length; i++) for (const c of cands[i]) {
    const allow = c.length >= 8 ? 2 : c.length >= 5 ? 1 : 0;
    const d = lev(g.replace(/ /g, ''), c.replace(/ /g, ''));
    if (d <= allow && d < bestD) { best = i; bestD = d; }
  }
  return best;
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const recent = prev?.usedQs || [], had = new Set(recent);
  const nQ = opts.long ? 6 : opts.short ? 3 : ROUNDS;   // Long game (5 Dec): six rounds, the last still double
  const qorder = freshFirst(QUESTIONS.map((q, i) => i), recent, rnd);
  // Questions the room answered on their phones while waiting (js/tv.js survey) come first, if this TV hasn't asked them.
  const room = opts.room || {}, answered = qorder.filter(i => !had.has(i) && (room[i] || []).length >= 2);
  const qs = [...answered, ...qorder.filter(i => !answered.includes(i))].slice(0, nQ);
  // The Sweep (18 Dec, from Top Spot, a cut game): one more question after the last round, the longest board left.
  const sweepQ = qorder.filter(i => !qs.includes(i)).slice(0, 8).sort((a, b) => QUESTIONS[b].a.length - QUESTIONS[a].a.length)[0] ?? null;
  // Split into two teams; keep last game's teams if the same people are playing.
  const sameCrowd = prev?.teamOf && players.every(p => prev.teamOf[p.pid] !== undefined) && Math.abs(players.filter(p => prev.teamOf[p.pid] === 0).length * 2 - players.length) <= 1;
  const order = shuffle(players.map(p => p.pid), rnd);
  const teamOf = {};
  // Teams the players chose on the join screen win, as long as nobody is left without a side to play.
  const chosen = opts.teams && players.every(p => opts.teams[p.pid] === 0 || opts.teams[p.pid] === 1) && [0, 1].every(t => players.some(p => opts.teams[p.pid] === t));
  if (chosen) players.forEach(p => (teamOf[p.pid] = opts.teams[p.pid]));
  else if (sameCrowd) players.forEach(p => (teamOf[p.pid] = prev.teamOf[p.pid]));
  else order.forEach((pid, i) => (teamOf[pid] = i % 2));
  const s = {
    game: 'crowd',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    teamOf,
    teamNames: Array.isArray(opts.teamNames) && opts.teamNames.length === 2 ? opts.teamNames.map((n, i) => String(n || TEAMS[i]).slice(0, 18)) : null,
    qs, r: 0,
    teamScore: [0, 0],
    usedQs: remember(recent, sweepQ === null ? qs : [...qs, sweepQ], QUESTIONS.length),
    sweepQ, sweep: false,
    room: Object.fromEntries(qs.filter(i => room[i]?.length).map(i => [i, room[i].slice(0, 40)])),
    turnIdx: [0, 0],
    eventId: 0, lastEvent: null,
  };
  startRound(s, Date.now());
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const T = s => s.teamNames || TEAMS;   // the names the players gave their teams on the join screen, if they did
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const team = (s, t) => s.players.filter(p => s.teamOf[p.pid] === t).map(p => p.pid);
const question = s => QUESTIONS[s.sweep ? s.sweepQ : s.qs[s.r]];
const mult = s => (s.sweep ? 1 : s.r === s.qs.length - 1 ? 2 : 1);
const event = (s, name) => { s.eventId++; s.lastEvent = name; };

function startRound(s, now) {
  s.round = (s.round || 0) + 1;   // the TV shell keys cues, beats and held points on phase + round (8 Dec: the retry's line never played)
  s.phase = 'open';
  s.revealed = [];
  s.foundBy = {};            // answer index -> team that found it; each team banks its own finds
  s.silent = {}; s.silentN = {}; s.silentCall = null;   // the waiting team's silent guesses, this round
  s.strikes = 0; s.toScramble = false;
  s.control = null;
  s.openTry = 0;
  s.op = {};                 // pid -> {text, idx, at}: everyone's opening answer
  s.guessLog = [];
  s.scr = [];                // Scramble answers: {pid, text, hit}
  s.bets = {};               // pid -> {idx, at}: the waiting team's calls on the answer that stays hidden longest
  s.betCall = null;
  s.deadline = now + TIMES.open;
}

const pts = (s, i) => question(s).a[i][1] * mult(s);
const roundPts = s => [0, 1].map(t => Object.entries(s.foundBy).filter(([, k]) => k === t).reduce((n, [i]) => n + pts(s, +i), 0));
const cleared = s => s.revealed.length === question(s).a.length;

function reveal(s, idx, t) {
  if (idx < 0 || s.revealed.includes(idx)) return false;
  s.revealed.push(idx);
  s.foundBy[idx] = t;
  return true;
}

// The opener: every player types one answer at once. Each team's best-ranked answer goes up on the board (a tie on the
// same answer goes to whoever typed it first), and the team with the better one takes the board.
function resolveOpen(s, now) {
  const all = s.players.map(p => ({ pid: p.pid, t: s.teamOf[p.pid], ...(s.op[p.pid] || { idx: -1, text: '', at: Infinity }) }));
  const best = [0, 1].map(t => all.filter(e => e.t === t && e.idx >= 0).sort((x, y) => x.idx - y.idx || x.at - y.at)[0] || null);
  if (best[0] && best[1] && best[0].idx === best[1].idx) best[best[0].at <= best[1].at ? 1 : 0] = null;
  const shown = [0, 1].map(t => best[t] || all.filter(e => e.t === t && e.text).sort((x, y) => x.at - y.at)[0] || null).filter(Boolean);
  s.shout = { open: shown.map(e => ({ pid: e.pid, text: String(e.text || '').slice(0, 30), hit: best[e.t] === e, idx: best[e.t] === e ? e.idx : -1 })) };
  s.guessLog = all.filter(e => e.text).map(e => ({ pid: e.pid, text: String(e.text).slice(0, 30), hit: false, open: true }));
  const hits = best.filter(Boolean).sort((x, y) => x.idx - y.idx || x.at - y.at);
  hits.forEach(e => reveal(s, e.idx, e.t));
  if (hits.length) {
    s.control = hits[0].t;
    s.openWinner = hits[0].pid;
    event(s, 'control');
    if (cleared(s)) return endRound(s, now);
    s.phase = 'play';
    s.deadline = now + TIMES.guess;
    return;
  }
  event(s, 'strike');
  s.openTry++;
  if (s.openTry >= 2) return endRound(s, now);
  s.round++;
  s.op = {};
  s.deadline = now + TIMES.open;
}

const guesser = s => { const t = team(s, s.control); return t[s.turnIdx[s.control] % t.length]; };

function guess(s, pid, text, now) {
  const idx = match(text, question(s).a);
  // An answer that is already up is not a miss (24 Dec): the same player tries again on the same clock.
  if (idx >= 0 && s.revealed.includes(idx)) { s.dupe = { pid, text: String(text || '').slice(0, 30), n: (s.dupe?.n || 0) + 1 }; return; }
  s.dupe = null;
  const fresh = idx >= 0;
  s.guessLog.push({ pid, text: String(text || '').slice(0, 30), hit: fresh });
  if (String(text || '').trim() && (fresh || idx < 0)) (s.reel ||= []).push(fresh ? { q: s.qs[s.r], i: idx, pid } : { q: s.qs[s.r], pid, text: String(text).trim().slice(0, 30) });   // for the highlight reel
  s.shout = { pid, text: String(text || '').slice(0, 30), hit: fresh, idx: fresh ? idx : -1 };
  s.turnIdx[s.control]++;
  if (fresh) {
    reveal(s, idx, s.control);
    event(s, 'hit');
    if (cleared(s)) return endRound(s, now);
    s.deadline = now + TIMES.guess;
  } else {
    s.strikes++;
    event(s, 'strike');
    // The last miss is shown and stamped NOPE like the first before the Scramble card covers the board (Tom, 9 Dec:
    // on the second miss it went straight to the other team without saying it was wrong).
    if (s.strikes >= MISSES) { s.toScramble = true; s.deadline = now + SHOUT_MS + 1700; }
    else s.deadline = now + TIMES.guess;
  }
}

// The Scramble: the other team types as many of the answers left as they can; every one they find is theirs.
function scramble(s, pid, text, now) {
  const idx = match(text, question(s).a), t = 1 - s.control;
  const ok = idx >= 0 && !s.revealed.includes(idx);
  s.scr.push({ pid, text: String(text || '').slice(0, 30), hit: ok });
  if (!ok) return;
  reveal(s, idx, t);
  s.grab = { pid, idx };
  event(s, 'grab');
  if (cleared(s)) endRound(s, now);
}

// The waiting team's call (C119): the answer most of them picked (a tie goes to the earliest). Right if the guessing
// team never found it (their own Scramble can't spoil it), or, when that team found every answer, if it was the last one.
function settleBets(s, got) {
  const t = s.control === null ? null : 1 - s.control, picks = Object.values(s.bets || {}).sort((x, y) => x.at - y.at);
  if (t === null || !picks.length) return;
  const n = {}; picks.forEach(b => (n[b.idx] = n[b.idx] || { k: 0, at: b.at }, n[b.idx].k++, n[b.idx].at = Math.min(n[b.idx].at, b.at)));
  const idx = +Object.entries(n).sort((x, y) => y[1].k - x[1].k || x[1].at - y[1].at)[0][0];
  const right = s.foundBy[idx] !== s.control || (cleared(s) && s.revealed[s.revealed.length - 1] === idx);
  const pts = right ? picks.find(b => b.idx === idx).pts ?? BET_PTS * mult(s) : 0;   // what it paid when the team first called it
  got[t] += pts;
  s.betCall = { team: t, idx, right, pts, n: picks.length };
}

function endRound(s, now) {
  const got = roundPts(s);
  settleBets(s, got);
  // Silent guesses (review 19 Dec, Tom's pick): answers the waiting team typed during play that nobody found by the end.
  s.silentCall = null;
  if (s.control !== null && s.silent) { const t = 1 - s.control, hits = Object.keys(s.silent).map(Number).filter(i => s.foundBy[i] === undefined); if (Object.keys(s.silent).length) { const pts = hits.length * SILENT_PTS * mult(s); got[t] += pts; s.silentCall = { team: t, n: hits.length, pts, words: hits.map(i => question(s).a[i][0]) }; } }
  s.teamScore[0] += got[0]; s.teamScore[1] += got[1];
  const winner = got[0] === got[1] ? (got[0] ? 'both' : null) : got[0] > got[1] ? 0 : 1;
  audMark(s, 'c' + s.r, winner === null || winner === 'both' ? '-' : String(winner));
  s.roundWinner = winner;
  s.got = got;
  s.won = winner === null ? 0 : winner === 'both' ? got[0] : got[winner];
  s.revealedBeforeEnd = [...s.revealed];
  s.phase = 'roundEnd'; s.dupe = null;
  s.deadline = now + TIMES.roundEnd + (cleared(s) ? 2000 : 0);   // a full board has the longest host line
}

function nextRound(s, now) {
  if (s.r + 1 >= s.qs.length && s.sweepQ != null && !s.sweep) return startSweep(s, now);
  if (s.r + 1 >= s.qs.length) { s.phase = 'over'; return; }
  s.r++;
  startRound(s, now);
}

// The Sweep: both teams at once, 40 seconds, every answer goes to the team that types it first. Plain points.
function startSweep(s, now) {
  startRound(s, now);
  s.sweep = true; s.phase = 'sweep'; s.control = null;
  s.deadline = now + TIMES.sweep + SCRAMBLE_CARD;
}
function sweepGuess(s, pid, text, now) {
  const idx = match(text, question(s).a), t = s.teamOf[pid];
  const ok = idx >= 0 && !s.revealed.includes(idx);
  s.scr.push({ pid, text: String(text || '').slice(0, 30), hit: ok });
  if (!ok) return;
  reveal(s, idx, t);
  s.grab = { pid, idx };
  event(s, 'grab');
  if (cleared(s)) endSweep(s, now);
}
function endSweep(s, now) {
  const got = roundPts(s);
  s.teamScore[0] += got[0]; s.teamScore[1] += got[1];
  s.roundWinner = got[0] === got[1] ? (got[0] ? 'both' : null) : got[0] > got[1] ? 0 : 1;
  s.got = got;
  s.won = s.roundWinner === null ? 0 : s.roundWinner === 'both' ? got[0] : got[s.roundWinner];
  s.revealedBeforeEnd = [...s.revealed];
  s.betCall = null;
  s.phase = 'sweepEnd';
  s.deadline = now + TIMES.roundEnd;
}

export function act(s, pid, a, now = Date.now()) {
  if (P(s, pid) && a?.type === 'bet' && betsOpen(s) && s.teamOf[pid] === 1 - s.control && !s.bets[pid]) {
    const i = Number(a.idx);
    if (Number.isInteger(i) && i >= 0 && i < question(s).a.length && !s.revealed.includes(i)) s.bets[pid] = { idx: i, at: now, pts: betPay(s, i) };
    return s;
  }
  if (P(s, pid) && a?.type === 'silent' && s.phase === 'play' && s.control !== null && s.teamOf[pid] === 1 - s.control) {
    s.silent ||= {}; s.silentN ||= {};
    if ((s.silentN[pid] || 0) < 12) { s.silentN[pid] = (s.silentN[pid] || 0) + 1; const i = match(String(a.text || '').trim(), question(s).a); if (i >= 0 && s.silent[i] === undefined) s.silent[i] = pid; }
    return s;
  }
  if (!P(s, pid) || !a || a.type !== 'answer') return s;
  const text = String(a.text || '').trim();
  if (s.phase === 'open' && !s.op[pid] && text) {
    s.op[pid] = { text: text.slice(0, 30), idx: match(text, question(s).a), at: now };
    if (s.players.every(p => s.op[p.pid])) resolveOpen(s, now);
  } else if (s.phase === 'play' && !s.toScramble && pid === guesser(s)) guess(s, pid, text, now);
  else if (s.phase === 'scramble' && s.teamOf[pid] === 1 - s.control && text && s.scr.filter(x => x.pid === pid).length < 20) scramble(s, pid, text, now);
  else if (s.phase === 'sweep' && text && s.scr.filter(x => x.pid === pid).length < 30) sweepGuess(s, pid, text, now);
  return s;
}

export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'open') resolveOpen(s, now);
  else if (s.phase === 'play' && s.toScramble) { s.toScramble = false; s.phase = 'scramble'; s.deadline = now + TIMES.scramble + SCRAMBLE_CARD; }
  else if (s.phase === 'play') guess(s, guesser(s), '', now);
  else if (s.phase === 'scramble') endRound(s, now);
  else if (s.phase === 'roundEnd') nextRound(s, now);
  else if (s.phase === 'sweep') endSweep(s, now);
  else if (s.phase === 'sweepEnd') s.phase = 'over';
  return s;
}

export function tick(s, now = Date.now()) {
  if (now < s.deadline) return s;
  return hostAct(s, 'next', now);
}

// Music by step (gap review, check 2): calm while answering, the tense part for a Scramble and for the whole final
// round; the round's result keeps it low (renderTV).
export const tense = s => s.phase === 'scramble' || s.phase === 'sweep' || (s.r === s.qs.length - 1 && ['open', 'play'].includes(s.phase));

// Host reactions as a round's result lands (check 4), by how it went. None has a name in it; silent until recorded.
const REACT = {
  clean: ['Every answer on the board! The crowd is pleased.', 'They found them all. Impressive.', 'A clean board. Take a bow.'],
  scrambleBig: ['What a scramble!', 'They grabbed the leftovers and ran.', 'That scramble paid off big.'],
  scrambleNone: ['The scramble came up empty.', 'Not one in the scramble. Ouch.'],
  close: ['That was close!', 'Just a few points in it.'],
  bet: ['And the sideline call was right!', 'Good call from the other side.'],
  hidden: ['Some answers stayed hidden. The crowd keeps its secrets.', 'Nobody thought of those?'],
};
const pickIn = (a, n) => a[Math.abs(n) % a.length];
function roundReact(s) {
  const left = question(s).a.length - (s.revealedBeforeEnd || []).length, scr = s.scr || [], hits = scr.filter(x => x.hit).length, n = s.r + (s.eventId || 0);
  const line = !left ? pickIn(REACT.clean, n) : scr.length && hits >= 2 ? pickIn(REACT.scrambleBig, n) : scr.length && !hits ? pickIn(REACT.scrambleNone, n)
    : s.got && Math.abs(s.got[0] - s.got[1]) <= 5 && s.got[0] + s.got[1] > 0 ? pickIn(REACT.close, n) : pickIn(REACT.hidden, n);
  return line + (s.betCall?.right ? ' ' + pickIn(REACT.bet, n) : '');
}
export const REACTIONS = Object.values(REACT).flat();

// Your own result on your phone as the round's points land (check 6): what your team took, and the sideline call.
function payFor(s, pid) {
  const t = s.teamOf[pid], got = s.got || [0, 0], mine = got[t] || 0, theirs = got[1 - t] || 0, bet = s.betCall?.team === t ? s.betCall : null;
  const key = 'cr' + (s.sweep ? 'sw' : s.r), sub = bet ? (bet.right ? `Your team's call was right! +${bet.pts}` : 'Your team\'s call missed') : '';
  if (!mine && !theirs) return { key, head: 'No points this round', pts: 0, good: false, sub };
  return mine >= theirs ? { key, head: mine === theirs ? 'Even round!' : 'Your team took the round!', pts: mine, good: true, sub } : { key, head: `${T(s)[1 - t]} took this one`, pts: mine, good: false, sub };
}

export function narration(s) {
  switch (s.phase) {
    case 'open': return s.openTry === 0 ? `${s.r === 0 ? 'Welcome! ' : ''}${s.r === s.qs.length - 1 ? 'Final round, double points! ' : ''}${question(s).q} Everyone, answer on your phone.` : 'One more try.';   // recorded; the TV says nobody matched
    case 'scramble': return `${T(s)[1 - s.control]}, scramble! Grab every answer you can.`;
    case 'sweep': return `The Sweep! Everyone, find as many answers as you can. ${question(s).q}`;   // recorded (the first two lines were Top Spot's)
    case 'sweepEnd': return 'Here is what was left. ' + (s.roundWinner === null ? 'Nobody takes the points this round.' : s.roundWinner === 'both' ? 'Both teams take the same points.' : `${T(s)[s.roundWinner]} takes ${s.won} points!`);
    case 'roundEnd': return (s.roundWinner === null ? 'Nobody takes the points this round.' : s.roundWinner === 'both' ? 'Both teams take the same points.' : `${T(s)[s.roundWinner]} takes ${s.won} points!`) + ' ' + roundReact(s);
    case 'over': return s.teamScore[0] === s.teamScore[1] ? 'It\'s a tie!' : `${T(s)[s.teamScore[0] > s.teamScore[1] ? 0 : 1]} wins the game!`;
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'open': return s.openTry === 0 ? { sound: 'join', wait: 900, title: s.r === s.qs.length - 1 ? 'Final Round' : `Round ${s.r + 1}`, sub: s.r === s.qs.length - 1 ? 'Double points!' : 'Everyone answers!' } : { sound: 'vote', wait: 500 };
    case 'play': return { sound: 'safe', wait: 600 };
    case 'scramble': return { sound: 'twist', wait: 1200, listen: 3000, title: 'Scramble!', sub: `${T(s)[1 - s.control]}: grab what's left`, tone: 'blood' };
    case 'sweep': return { sound: 'fanfare', wait: 1200, title: 'The Sweep', sub: 'Bonus round: both teams, every answer you can', tone: 'blood' };
    case 'roundEnd': case 'sweepEnd': return { sound: s.roundWinner === null ? 'death' : 'win', wait: 900, sayAt: RESULT_AT };   // the line lands with the result beat (rule 2)
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: s.teamScore[0] === s.teamScore[1] ? 'It\'s a tie!' : `${T(s)[s.teamScore[0] > s.teamScore[1] ? 0 : 1]} wins!`, tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

// Our own sounds (7 Dec): a right answer fills its bar and lands with a pop; a miss is the NOPE stamp.
export function cueEvent(s) {
  if (!s.eventId) return null;
  if (s.lastEvent === 'hit') return { id: s.eventId, sound: 'reveal|pop', loud: true, say: '', delay: FLIP_MS };   // Tom, 5 Dec: louder when the answer lands
  if (s.lastEvent === 'grab') return { id: s.eventId, sound: 'pop', say: '', delay: 250 };
  if (s.lastEvent === 'strike') return { id: s.eventId, sound: 'buzzer', loud: true, react: 'crowd-aww', say: '', delay: SHOUT_MS };   // Tom's flag 207, 21 Dec: a better sound for NOPE (was a stamp and a low tone): the buzzer, then the crowd's groan
  return null;
}

// Bots: usually name a real answer (more often the popular ones), sometimes miss.
// Bots say what a person might: mostly the common answers, sometimes a fair one that is not on the board (22 Dec).
export function botAct(v, rnd = Math.random) {
  if (v.canBet && v.hidden?.length && v.myBet == null && rnd() < 0.5) return { type: 'bet', idx: v.hidden[Math.floor(rnd() * v.hidden.length)].i };
  if (!v.canAnswer) return null;
  const pool = (v._a || []).filter((a, i) => !(v.revealed || []).includes(i)).map(a => a[0]), misses = bank().CROWD?.[v.q] || [];
  const hit = () => pool[Math.floor(rnd() * rnd() * pool.length)];
  if (!pool.length) return misses.length ? { type: 'answer', text: any(misses, rnd) } : null;
  if (v.scrambling) return { type: 'answer', text: misses.length && rnd() < 0.2 - skill(v) ? any(misses, rnd) : hit() };   // typing fast: a new try each time
  const turn = [v.q, v.phase, v.strikes, (v.revealed || []).length, v.tryAgain ? 1 : 0].join('|');
  const off = own(v, 'off|' + turn, () => rnd() < 0.3 - skill(v));
  return { type: 'answer', text: off ? fresh(v, turn, misses, pool.slice(-2), rnd) : own(v, 'hit|' + turn, hit) };
}

// ---------- views ----------
function boardOf(s, all) {
  const q = question(s).a, top = Math.max(1, ...q.map(a => a[1]));
  // Every bar shows its length, the share of the top answer, even while hidden: the hint is part of the game.
  return q.map((a, i) => ({ ...(all || s.revealed.includes(i) ? { text: a[0], pts: a[1] * mult(s), shown: s.revealed.includes(i), by: s.foundBy[i] } : { hidden: true }), i, len: Math.round((100 * a[1]) / top) }));
}

// What real players typed this round, for the survey counts (see party-survey.sql). Bots are left out.
export function surveyLog(s) {
  if (s.phase !== 'roundEnd') return null;
  const q = question(s);
  return { key: 'c' + s.r, q: q.q, answers: s.guessLog.filter(g => !String(g.pid).startsWith('bot-')).map(g => ({ t: g.text, i: match(g.text, q.a) })) };
}

export function tvView(s, now = Date.now()) {
  const v = {
    phase: s.phase === 'sweepEnd' ? 'roundEnd' : s.phase, r: s.sweep ? s.qs.length + 1 : s.r + 1, rounds: s.qs.length, double: mult(s) === 2, sweep: s.sweep,
    q: question(s).q,
    board: boardOf(s, s.phase === 'roundEnd' || s.phase === 'sweepEnd' || s.phase === 'over'),
    teams: T(s).map((name, t) => ({ name, score: s.teamScore[t], members: team(s, t).map(p => nameOf(s, p)) })),
    got: roundPts(s), strikes: s.strikes, control: s.control,
    left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    eventId: s.eventId, lastEvent: s.lastEvent,
  };
  // The latest guess, shown big before the board answers it (Tom, 1 Dec: "more dramatic").
  if (s.shout && ['hit', 'strike', 'control'].includes(s.lastEvent)) { const one = g => ({ name: nameOf(s, g.pid), text: g.text, hit: g.hit, idx: g.idx }); v.shout = { id: s.eventId, list: s.shout.open ? s.shout.open.map(one) : [one(s.shout)], strikes: s.strikes }; }
  if (s.lastEvent === 'grab' && s.grab) v.grab = { id: s.eventId, idx: s.grab.idx, name: nameOf(s, s.grab.pid) };
  if (s.phase === 'open') { v.inN = Object.keys(s.op).length; v.of = s.players.length; v.tryAgain = s.openTry > 0; }
  if (s.phase === 'sweep') { v.scrN = s.scr.length; v.scrHits = s.scr.filter(x => x.hit).length; v.found = [0, 1].map(t => Object.values(s.foundBy).filter(k => k === t).length); }
  if (s.phase === 'scramble') { v.scrN = s.scr.length; v.scrHits = s.scr.filter(x => x.hit).length; const last = s.guessLog[s.guessLog.length - 1]; if (last && !last.open) v.lastMiss = { name: nameOf(s, last.pid), text: last.text }; }
  if (s.phase === 'play') { v.dupe = s.dupe?.text || null; v.guesser = nameOf(s, guesser(s)); v.betsIn = Object.keys(s.bets || {}).length; }
  if (s.phase === 'sweepEnd') Object.assign(v, { roundWinner: s.roundWinner, won: s.won, got: s.got, scrambled: false });
  if (s.phase === 'roundEnd' && s.silentCall) v.silentCall = { ...s.silentCall, teamName: T(s)[s.silentCall.team] };
  if (s.phase === 'roundEnd' && s.betCall) v.betCall = { ...s.betCall, team: T(s)[s.betCall.team], t: s.betCall.team };
  if (s.phase === 'play' || s.phase === 'roundEnd') v.log = s.guessLog.slice(-4).map(g => ({ name: nameOf(s, g.pid), text: g.text, hit: g.hit }));
  // "Your room said": how the people here answered this question in the waiting-room survey.
  if (s.phase === 'roundEnd' && s.room?.[s.qs[s.r]]) { const q = question(s), said = {}; for (const t of s.room[s.qs[s.r]]) { const k = match(t, q.a); const lab = k >= 0 ? q.a[k][0] : null; if (lab) said[lab] = (said[lab] || 0) + 1; } v.roomSaid = Object.entries(said).sort((a, b) => b[1] - a[1]).slice(0, 4); v.roomOf = s.room[s.qs[s.r]].length; }
  if (s.phase === 'roundEnd') Object.assign(v, { roundWinner: s.roundWinner, won: s.won, got: s.got, scrambled: s.scr.length > 0 });
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const t = s.teamOf[pid];
  const v = { phase: s.phase, q: question(s).q, team: T(s)[t], teamIdx: t, strikes: s.strikes, control: s.control, revealedText: s.revealed.map(i => question(s).a[i][0]), revealed: [...s.revealed], scores: s.phase === 'roundEnd' && s.got ? s.teamScore.map((x, i) => x - (s.got[i] || 0)) : [...s.teamScore] };   // the round's points reach phones with the next round, after the TV has landed them (8 Dec: phones said Sun 10 while the TV still read 0)
  if (s.phase === 'open') { v.done = !!s.op[pid]; v.mine = s.op[pid]?.text || ''; v.canAnswer = !v.done; v.tryAgain = s.openTry > 0; }
  if (s.phase === 'play') { v.myTurn = guesser(s) === pid; v.guesser = nameOf(s, guesser(s)); v.canAnswer = v.myTurn && !s.toScramble; if (v.myTurn && s.dupe) v.dupe = { text: s.dupe.text, n: s.dupe.n }; v.onControl = t === s.control;
    if (!v.onControl) { const top = Math.max(1, ...question(s).a.map(a => a[1])); v.canBet = betsOpen(s); v.myBet = s.bets?.[pid]?.idx ?? null; v.myBetPts = s.bets?.[pid]?.pts ?? BET_PTS * mult(s); v.hidden = question(s).a.map((a, i) => ({ i, len: Math.round((100 * a[1]) / top), pts: betPay(s, i) })).filter(h => !s.revealed.includes(h.i)); v.toScramble = !!s.toScramble; v.silentN = s.silentN?.[pid] || 0; v.silentPts = SILENT_PTS * mult(s); } }
  if (s.phase === 'sweep') { Object.assign(v, { phase: 'scramble', sweep: true, canAnswer: true, scrambling: true }); v.mineN = s.scr.filter(x => x.pid === pid && x.hit).length; }   // older phones draw it as a Scramble
  if (s.phase === 'sweepEnd') { v.phase = 'roundEnd'; v.pay = payFor(s, pid); }
  if (s.phase === 'scramble') { v.canAnswer = t === 1 - s.control; v.scrambling = v.canAnswer; v.mineN = s.scr.filter(x => x.pid === pid && x.hit).length; v.k = s.scr.filter(x => x.pid === pid).length; }
  if (s.phase === 'roundEnd') v.pay = payFor(s, pid);
  if (s.phase === 'over') v.won = s.teamScore[t] > s.teamScore[1 - t];
  if (String(pid).startsWith('bot-')) v._a = question(s).a;
  return v;
}

// ---------- renderers ----------
// The guess hangs on screen this long, then the board answers it: a slot flips, or a giant red X slams down.
export const SHOUT_MS = 1600;
// A round's result comes in beats (8 Dec, rules 1–3): the answers nobody found turn over first, then (beat 4) each
// team's points for the round in big type, then (beat 5) they land on the team boxes.
const RESULT_BEAT = 4, RESULT_AT = 900 + (RESULT_BEAT - 1) * 1100;
// A right guess: the card fades away first, then the slot turns over on a clear board (Tom, 1 Dec: the card sometimes
// sat over the answer as it appeared).
export const FLIP_MS = SHOUT_MS + 450;
let grabSeen = 0, flipGap = {}, shoutSeen = 0, shoutRound = 0, shoutAt = 0, shoutFlips = [], shoutBy = {};
export function renderTV(v, el) {
  if (v.phase === 'roundEnd') import('../sfx.js').then(m => m.holdMusic(0.45, 0.6)).catch(() => {});   // the result keeps the music low (check 2)
  document.body.classList.toggle('day', true);
  const half = Math.ceil(v.board.length / 2);
  // The miss that starts a Scramble shows in the status line, not as a big card: the Scramble title card is up then.
  const fresh = v.shout && v.shout.id !== shoutSeen && v.phase !== 'scramble' ? v.shout : null;
  if (v.phase === 'scramble' && v.shout) shoutSeen = v.shout.id;
  if (v.r !== shoutRound) { shoutRound = v.r; shoutFlips = []; shoutBy = {}; }
  // The opener: each team's best answer turns over one at a time, the lower one first, then the one that wins the board.
  if (fresh) { shoutAt = Date.now(); shoutFlips = fresh.list.filter(g => g.hit).map(g => g.idx).sort((a, b) => b - a); flipGap = Object.fromEntries(shoutFlips.map((i, k) => [i, k * 1300]));
    if (v.lastEvent === 'control') import('../sfx.js').then(m => shoutFlips.forEach(i => setTimeout(() => m.sfx.on && m.play('reveal|pop', { loud: true }), FLIP_MS + flipGap[i]))).catch(() => {}); shoutBy = Object.fromEntries(fresh.list.filter(g => g.hit).map(g => [g.idx, g.name])); }
  // A Scramble grab turns its bar over at once (no big card: answers come thick and fast).
  if (v.grab && v.grab.id !== grabSeen) { grabSeen = v.grab.id; shoutAt = Date.now() - FLIP_MS; shoutFlips = [v.grab.idx]; flipGap = {}; shoutBy = { [v.grab.idx]: v.grab.name }; }
  // Redraws during the wait (the clock ticks every second) keep the slot hidden until its moment. The timing is worked
  // out from when the guess came in, so a redraw afterwards never turns a slot over a second time (Tom, 5 Dec: "a
  // second animation a few seconds later"): slots turned over by earlier guesses stand still, and the leftover answers
  // at the end of a round turn over one by one after the last guess has landed.
  const since = shoutAt ? Date.now() - shoutAt : 1e7, wait = FLIP_MS - since, flips = shoutFlips;
  let missedK = 0;
  const slot = b => { const flip = !b.hidden && b.shown !== false && flips.includes(b.i), miss = b.shown === false;
    const cls = b.hidden ? 'hid' : `on ${miss ? 'missed' : flip ? 'cflipin' : 'still'}`;
    const st = flip ? `--cd:${wait + (flipGap[b.i] || 0)}ms` : miss ? `animation-delay:${wait + 700 + (missedK++) * 350}ms` : '';
    return `<div class="cslot cbar ${cls}${b.by !== undefined ? ' by' + b.by : ''}" style="${st}${st ? ';' : ''}--len:${Math.max(b.hidden ? 14 : 5, b.len || 0)}%"${flip && shoutBy[b.i] && since < FLIP_MS + 2000 ? ` data-coin="${esc(shoutBy[b.i])}" data-coinat="${Math.max(0, wait + (flipGap[b.i] || 0)) + 350}"` : ''}><span class="cnum">${b.i + 1}</span>${b.hidden ? '' : `<span class="ctext">${esc(b.text)}</span><span class="cpts">${b.pts}</span>`}</div>`; };
  const boardHtml = `<div class="cboard cbars" data-dingkey="shout-${shoutAt}"><div>${v.board.map(slot).join('')}</div></div>`;
  const strikes = `<div class="strikes nopes">${Array.from({ length: MISSES }, (_, i) => `<span class="${i < v.strikes ? 'on' : ''}">NOPE</span>`).join('')}</div>`;
  // At a round's end each team box shows its old total until the points land (beat 5), then counts the new one in.
  const tscore = (t, i) => v.phase === 'roundEnd' && v.got?.[i] ? `<div class="tscore tsswap" data-beat="${RESULT_BEAT + 1}" data-beat-class="landed" data-gain="+${v.got[i]}" data-gain-key="cr${v.r}-${i}"><u>${t.score - v.got[i]}</u><u>${t.score}</u></div>` : `<div class="tscore">${t.score}</div>`;
  // The team that is up now stands out (Tom's flag 204, 21 Dec: "highlight better what team is guessing"): a ring and glow in
  // its own colour and a tag saying what it is doing; the other team dims. In a Scramble that is the scrambling team.
  const up = v.phase === 'play' ? v.control : v.phase === 'scramble' ? 1 - v.control : null, upTag = v.phase === 'play' ? 'Guessing' : 'Scrambling';
  const teams = `<div class="side">${v.teams.map((t, i) => `<div class="scores team t${i} ${up === i ? 'ctl' : up !== null ? 'notup' : ''}">${up === i ? `<span class="uptag">${upTag}</span>` : ''}<h3>${esc(t.name)}</h3>${tscore(t, i)}<p class="muted small cmems">${t.members.map(n => `<span class="cmem"><i class="tface" data-face="${esc(n)}"></i>${esc(n)}</span>`).join(' ')}</p></div>`).join('')}</div>`;   // each player's character in their team box (8 Dec)
  let status = '';
  if (v.phase === 'open') status = `<p class="say">${v.tryAgain ? 'Nobody matched. One more try! ' : ''}Everyone, type the most popular answer on your phone.</p><p class="muted">The team with the better-ranked answer takes the board. <b>${v.inN} of ${v.of}</b> in</p>`;
  if (v.phase === 'play') status = `<p class="say"><b class="tc${v.control}">${esc(v.teams[v.control].name)}</b> · <b>${esc(v.guesser)}</b>'s guess</p>${v.dupe ? `<p class="say">“${esc(v.dupe)}” is already up. Try another!</p>` : ''}${strikes}<p class="muted">🎯 <b class="tc${1 - v.control}">${esc(v.teams[1 - v.control].name)}</b>: on your phones, call the answer that stays hidden longest. Riskier calls pay more!${v.betsIn ? ` (${v.betsIn} in)` : ''}</p>`;
  if (v.phase === 'scramble') status = `${v.lastMiss ? `<p class="muted">${esc(v.lastMiss.name)}: “${esc(v.lastMiss.text || '…')}”. Nope, that's two.</p>` : ''}<p class="say"><b class="tc${1 - v.control}">${esc(v.teams[1 - v.control].name)}</b>, scramble! Type every answer you can. Each one you find is yours.</p><p class="muted">${v.scrHits} grabbed · ${v.scrN} tried</p>`;
  if (v.phase === 'sweep') status = `<p class="say">The Sweep! Both teams at once: type every answer you can. Each answer goes to the team that finds it first.</p><p class="muted"><b class="tc0">${esc(v.teams[0].name)}</b> ${v.found[0]} · <b class="tc1">${esc(v.teams[1].name)}</b> ${v.found[1]} · ${v.scrN} tried</p>`;
  if (v.phase === 'roundEnd') status = `<p class="say crres" data-beat="${RESULT_BEAT}">${v.roundWinner === null ? 'No points this round.' : v.got.map((n, t) => `<span class="crt"><b class="tc${t}">${esc(v.teams[t].name)}</b> <em>+${n}</em></span>`).join(' ')}</p>${v.betCall ? `<p class="muted crbet" data-beat="${RESULT_BEAT}">🎯 <b class="tc${v.betCall.t}">${esc(v.betCall.team)}</b> called #${v.betCall.idx + 1} to stay hidden longest: ${v.betCall.right ? `right! <b>+${v.betCall.pts}</b>` : 'not this time.'}</p>` : ''}${v.silentCall?.n ? `<p class="muted crbet" data-beat="${RESULT_BEAT}">🤫 <b class="tc${v.silentCall.team}">${esc(v.silentCall.teamName)}</b> had ${v.silentCall.words.map(esc).join(', ')} in silent guesses: <b>+${v.silentCall.pts}</b></p>` : ''}${v.roomOf ? `<p class="roomsaid">📋 <b>Your room said:</b> ${v.roomSaid.length ? v.roomSaid.map(([a, n]) => `${esc(a)}${n > 1 ? ` ×${n}` : ''}`).join(' · ') : 'nothing on the board!'} <span class="muted">(${v.roomOf} answer${v.roomOf > 1 ? 's' : ''})</span></p>` : ''}<button class="btn" data-host="next">Next round</button>`;
  if (v.phase === 'over') status = `<h2 class="win">${v.teams[0].score === v.teams[1].score ? 'It\'s a tie!' : `${esc(v.teams[v.teams[0].score > v.teams[1].score ? 0 : 1].name)} wins!`}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  const log = v.log?.length && v.phase !== 'roundEnd' ? `<div class="history">${v.log.map(g => `<span class="${g.hit ? 'win' : 'lose'}">${esc(g.name)}: ${esc(g.text || '…')}</span>`).join('')}</div>` : '';
  const timer = ['open', 'play', 'scramble', 'sweep'].includes(v.phase) ? `<span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>` : '';
  // At the round's end the points wait for their beat (the line under the board): the running tally leaves the header (8 Dec).
  // Every room size (24 Dec; 23 Dec for two to four people): what to do stands beside the board under the two small team boxes, so the board and the words
  // are both drawn larger.
  const small = v.phase !== 'over';
  const below = `${status}${log}${['open', 'play', 'scramble', 'sweep'].includes(v.phase) ? '<button class="btn ghost" data-host="next">Time\'s up</button>' : ''}`;
  const h = `<p class="cat">${v.sweep ? 'Bonus round · <b>The Sweep</b>' : `Round ${v.r} of ${v.rounds}`}${v.double ? ' · <b>Double points</b>' : ''}${v.phase === 'roundEnd' ? '' : ` · This round: <b class="tc0">${v.got[0]}</b> · <b class="tc1">${v.got[1]}</b>`} ${timer}</p><div class="cq">${esc(v.q)}</div>${boardHtml}${small ? '' : below}`;
  const shout = fresh ? `<div class="cshout ${fresh.list.some(g => g.hit) ? 'hit' : 'miss'}" style="--cd:${SHOUT_MS}ms">${fresh.list.map(g => `<div class="cs1 ${g.hit ? 'hit' : 'miss'}"><small><i class="tface" data-face="${esc(g.name)}"></i>${esc(g.name)}</small><b>“${esc(g.text || '…')}”</b></div>`).join('')}${fresh.list.every(g => !g.hit) ? '<div class="cnope">NOPE</div>' : ''}</div>` : '';
  if (fresh) shoutSeen = fresh.id;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${small ? teams.replace(/<\/div>$/, `<div class="cwhat">${below}</div></div>`) : teams}</div>`;
  // An answer too long for its bar puts its words just past the bar, not half in and half out (Tom's flag 206, 21 Dec).
  el.querySelectorAll('.cbars .cslot.on, .cbars .cslot.missed').forEach(b => { const t = b.querySelector('.ctext'), len = parseFloat(b.style.getPropertyValue('--len')) || 100; if (t) b.classList.toggle('lout', t.offsetWidth + 30 > b.clientWidth * len / 100); });
  if (shout) { document.querySelector('.cshout')?.remove(); document.body.insertAdjacentHTML('beforeend', shout); const box = document.querySelector('.cshout'); document.dispatchEvent(new CustomEvent('cc-faces', { detail: box })); setTimeout(() => box?.remove(), box?.classList.contains('hit') ? FLIP_MS : SHOUT_MS + 1400); }
}

// The waiting team's phone during the other team's run: call the answer that stays hidden longest (C119).
function betHtml(v) {
  const head = `<h2>${esc(v.guesser)} is guessing</h2>`;
  if (v.myBet == null && v.toScramble) return `<h2>Second miss!</h2><p class="say">Get ready to scramble.</p>`;
  const open = v.myBet == null && v.canBet;
  if (!open) return `${head}<p class="say">${v.myBet == null ? 'One answer left: too late to call it.' : `You called <b>#${v.myBet + 1}</b> to stay hidden longest: <b>+${v.myBetPts}</b> for your team if right.`}</p><form id="cf3"><label for="cs">Silent guesses: +${v.silentPts} for each answer they never find</label><input id="cs" maxlength="30" autocomplete="off"><button class="btn" type="submit">Send</button></form><p class="muted small">${v.silentN ? `${v.silentN} sent. ` : ''}Keep it quiet!</p>`;
  return `${head}<p class="say">Which answer will stay hidden longest? ${v.strikes ? 'They have missed once, so calls pay half now.' : 'The easier it is to guess, the more it pays.'}</p><div class="crbets">${(v.hidden || []).map(h => `<button class="btn ghost crbetb" data-bet="${h.i}"><b>#${h.i + 1}</b><span style="--len:${Math.max(12, h.len)}%"></span><em>+${h.pts}</em></button>`).join('')}</div>`;
}
let silentDraft = "";   // a half-typed silent guess survives redraws
export function renderPhone(v, el, send) {
  let h = '';
  const head = `<p class="muted"><b class="tc${v.teamIdx}">${esc(v.team || '')}</b> · Sun ${v.scores?.[0] ?? 0} · Moon ${v.scores?.[1] ?? 0}</p><p class="tq small">${esc(v.q || '')}</p>`;
  const form = label => `<form id="cf2"><label for="cg">${label}</label><input id="cg" ${/^(how many|how much|how old|how long|what year|what age)/i.test(v.q || '') ? 'inputmode="decimal"' : ''} maxlength="30" autocomplete="off" required><button class="btn" type="submit">Send</button></form>`;
  const found = v.revealedText?.length ? `<p class="muted">On the board: ${v.revealedText.map(esc).join(', ')}</p>` : '';
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>';
  else if (v.phase === 'over') h = `<h2 class="${v.won ? 'win' : ''}">${v.won ? 'Your team won!' : v.scores[0] === v.scores[1] ? 'It\'s a tie!' : 'Your team lost'}</h2>`;
  else if (v.phase === 'open') h = head + (v.canAnswer ? form(v.tryAgain ? 'One more try: the most popular answer?' : 'Everyone answers: the most popular answer?') : `<h2>Answer locked</h2><p class="say">“${esc(v.mine)}”</p>`);
  else if (v.phase === 'play') h = head + found + (v.canAnswer ? (v.dupe ? `<p class="say">“${esc(v.dupe.text)}” is already up. Try another!</p>` : '') + form(`Your guess (${v.strikes} miss${v.strikes === 1 ? '' : 'es'} of ${MISSES})`) : v.onControl ? `<h2>${esc(v.guesser)}'s guess</h2><p class="say">Help them out! You're up soon.</p>` : betHtml(v));
  else if (v.phase === 'scramble') h = head + found + (v.canAnswer ? `${form(v.sweep ? 'The Sweep! Send every answer you can think of' : 'Scramble! Send as many answers as you can')}<p class="muted">You've grabbed ${v.mineN}</p>` : '<h2>The other team is scrambling…</h2>');
  else if (v.phase === 'roundEnd') h = `${head}<h2>Round over</h2>${v.pay ? payCard(v.pay.key, v.pay.head, v.pay.pts, v.pay.good, v.pay.sub) : ''}`;
  el.innerHTML = h;
  el.querySelectorAll('[data-bet]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-bet]').forEach(x => (x.disabled = true)); send({ type: 'bet', idx: +b.dataset.bet }); }));
  const f3 = el.querySelector('#cf3');
  if (f3) { const inp = f3.querySelector('input'); inp.value = silentDraft; inp.oninput = () => (silentDraft = inp.value); f3.onsubmit = e => { e.preventDefault(); const text = inp.value.trim(); if (!text) return; silentDraft = ''; inp.value = ''; send({ type: 'silent', text }); }; }
  const f = el.querySelector('#cf2');
  if (f) { f.querySelector('input').focus(); f.onsubmit = e => { e.preventDefault(); const inp = f.querySelector('input'), text = inp.value.trim(); if (!text) return; if (v.scrambling) inp.value = ''; else f.querySelector('button').disabled = true; send({ type: 'answer', text }); }; }
}

// The audience (5 Dec): which team takes this round? Their own count of good calls.
export function audienceView(s, pid) { return ['open', 'play', 'scramble', 'roundEnd'].includes(s.phase) ? audQuiz(s, 'c' + s.r, pid, `${question(s).q} Which team takes this round?`, T(s), s.phase !== 'roundEnd') : null; }
export function audienceAct(s, pid, a) { if (['open', 'play'].includes(s.phase) && a?.type === 'aud' && (a.pick === '0' || a.pick === '1')) audPick(s, 'c' + s.r, pid, a.pick); }
export function audienceTv(s) { return s.phase === 'roundEnd' ? audQuizLine(s, 'c' + s.r) : ['open', 'play'].includes(s.phase) ? 'Audience: pick the team that takes this round' : ''; }

// The highlight reel (js/reel.js): an answer the survey had never heard of, and the hardest answer anyone found.
export function reelPicks(s) {
  const all = (s.reel || []).filter(x => QUESTIONS[x.q]), pts = x => QUESTIONS[x.q].a[x.i][1], miss = all.filter(x => x.i === undefined).sort((a, b) => b.text.length - a.text.length)[0], rare = all.filter(x => x.i !== undefined).sort((a, b) => pts(a) - pts(b))[0];
  return [miss && { kind: 'miss', ...miss }, rare && { kind: 'rare', ...rare }].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => x.kind === 'miss' ? quote({ kick: 'Not on the board', ask: QUESTIONS[x.q].q, text: x.text, by: [nameOf(s, x.pid)], byLine: 'Guessed by', foot: 'Worth a try' })
    : quote({ kick: 'The hardest answer anyone found', ask: QUESTIONS[x.q].q, text: QUESTIONS[x.q].a[x.i][0], by: [nameOf(s, x.pid)], byLine: 'Found by', foot: `Worth just ${QUESTIONS[x.q].a[x.i][1]}, and still on the board`, end: 'cheer' }));
}
