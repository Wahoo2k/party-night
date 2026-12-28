// Trivia Board: index cards pinned to a cork board. Pick a card, race to buzz in on your phone, type your answer.
// 5 Dec (Tom): our own point steps (150 to 600). 7 Dec (Tom's picks): the cork pinboard look; a hidden Everybody card
// that everyone answers at once (no bet); and the final, the Last Card, where everyone answers first and then bets on
// how sure they are.
import { seat } from './seat.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { shatter } from '../knock.js';
import { CATEGORIES, FINALS } from './trivia-bank.js';
import { freshFirst, remember, askedLast } from './cards.js';
import { audPick, audMine, audMark, audQuiz, audQuizLine, audCount, audFav, audTally } from './aud.js';
import { LINES, nth, winnerLine, winnerSay, topNames } from './say.js';
import { own, knows, skill, reply } from './bot-brain.js';

export const meta = {
  id: 'trivia',
  name: 'Trivia Board',
  min: 2,
  max: 12,
  blurb: 'Pick a category and point value, then race to buzz in on your phone.',
};

// Lobby choice (5 Dec): how hard the board is. Standard and Hard are written for adults; Easy is the old family board.
meta.options = [{ id: 'level', name: 'Questions', choices: [['standard', 'Standard'], ['easy', 'Easy · family'], ['hard', 'Hard'], ['mixed', 'Mixed']] }];

// Easy categories written for small children ("Which pet purrs?"). They stay on Easy, Mixed and Kids boards; a Standard board takes
// its easy half from the rest (Tom, 25 Dec: the Holidays questions were far too easy, the other categories about right).
export const LITTLE = new Set(['Holidays', 'Colors', 'Pets', 'Time & Calendar', 'Math Class', 'Around the House', 'Sweet Treats', 'At the Zoo', 'Bugs & Creepy Crawlies', 'Fruits & Veggies', 'In the Kitchen', 'Money', 'Tech Time']);
export const VALUES = [150, 300, 450, 600];
const COLS = 4;
// Put on the spot (Tom, 30 Nov): once a game each player can skip the buzzers and make someone else answer.
// Right: they get the points as usual. Wrong: half the clue's value moves from them to the
// caller, or all they have if that is less: nobody goes below zero (Tom, 25 Dec: "if no money lost then what's the deal").
export const SPOTS = 1;
// Choosing who goes on the spot stops the clock and the buzzers (Tom's flag 151, 13 Dec: "the clock should stop and
// not do anything else until I finish picking"). The hold lets go by itself after HOLD_MAX so one phone can't stall.
export const HOLD_MAX = 15000;
// While held, the deadline is kept the same distance ahead, so every clock reads the same second.
const holdRem = ms => Math.max(1000, Math.ceil(ms / 1000) * 1000 - 1);
function letGo(s, now) { if (!s.hold) return; s.deadline = now + s.hold.rem; s.hold = null; }
// The shell says "Time's up" only when one of these phases runs out (not when reading ends or a reveal moves on).
export const TIMESUP = ['buzz', 'answer', 'every', 'finalAnswer', 'finalBet'];
export const REV = '2026-12-25-spotpay';   // a miss on the spot pays the caller; was '2026-12-13-spothold'   // choosing who goes on the spot stops the clock (was '2026-12-09-every2')   // category call for the others; no minus points; Last Card two rows a step past 6
// The category call (Tom, 8 Dec, C120): while one player picks, everyone else calls which category it will be.
export const CALL_PTS = 50;
export const TIMES = { pick: 25000, readMin: 2500, perChar: 70, buzz: 9000, answer: 15000, rebuzz: 6000, reveal: 5500, every: 20000, finalAnswer: 35000, finalBet: 25000, finalStep: 3000 };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- answer checking ----------
const NUM = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12' };
const norm = t => String(t || '').toLowerCase().replace(/π/g, 'pi').normalize('NFKD').replace(/\p{M}/gu, '')
  .replace(/^\s*(what|who|where)\s+(is|are|was|were)\s+/, '')
  .replace(/\b(the|a|an)\b/g, ' ').replace(/(\d),(?=\d{3})/g, '$1').replace(/[^a-z0-9 ]/g, ' ')
  .split(/\s+/).filter(Boolean).map(w => NUM[w] || w).join(' ');
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
const ear = w => w.replace(/ph/g, 'f').replace(/ck|c(?![eihy])|q/g, 'k').replace(/y/g, 'i').replace(/(.)\1+/g, '$1');
// Words that only say what kind of thing the answer is ("Lake Victoria", "the Nile River", "Mt Fuji") don't decide it.
const KIND = /\b(river|lake|mount|mt|mountain|sea|ocean|desert|island|islands|city|country|planet|moon|sir|dr|king|queen|emperor|president|general|captain|saint|st|tree|bird|fish|bone|gas|acid|god|goddess|language|ancient|modern|its|it|is|i|think|called|colou?r)\b/g;
const bare = x => x.replace(KIND, ' ').replace(/\s+/g, ' ').trim();
// Real things one or two letters from an answer: typing one of these is a wrong answer, not a slip (24 Dec: "North Dakota"
// passed for South Dakota, "Austria" for Australia, "Manet" for Monet). Every other answer in the bank counts as one too.
const OTHERS = ['North Dakota', 'North Carolina', 'Austria', 'Zambia', 'Manet', 'Meiosis', 'Slovakia', 'Slovenia', 'Niger', 'Iraq', 'Paraguay', 'Mercury', 'Magnesium', 'Manganese', 'Fluorine', 'Chlorine', 'Barium', 'Radium', 'Chloride', 'Fluoride',
  'Clarinet', 'Cornet', 'Violin', 'Viola', 'Reflection', 'Numerator', 'Synonym', 'Acronym', 'Isotherm', 'Euripides', 'Micro', 'Milli', 'Meteor', 'Mauritius', 'Mauritania', 'Dominica', 'Malawi', 'Chad', 'Suriname', 'Sweden', 'Latvia', 'Lithuania', 'Liberia', 'Libya', 'Syria', 'Algeria', 'Guinea', 'Ghana', 'Guyana', 'Prussia', 'Russia', 'Rwanda', 'Burundi', 'Bahrain', 'Vienna', 'Venice', 'Verona', 'Geneva', 'Genoa', 'Tunisia', 'Mongolia', 'Moldova', 'Jamaica', 'Armenia', 'Romania', 'Albania', 'Bolivia', 'Alligator', 'Minotaur', 'Centaur'];
let REAL = null;
const isOther = t => (REAL ||= new Set([...[...CATEGORIES.flatMap(c => c.clues), ...FINALS].flatMap(q => q.a), ...OTHERS].map(norm))).has(t);
export function isRight(text, accepted) {
  const t = norm(text);
  if (!t) return false;
  const same = accepted.map(norm), tb = bare(t);
  if (tb && same.some(x => { const b = bare(x); return b && (tb === b || tb === b + 's' || tb + 's' === b); })) return true;
  if (isOther(t) && !same.includes(t) && !same.includes(t + 's') && !same.some(x => x + 's' === t)) return false;
  return accepted.some(a => {
    const x = norm(a);
    if (t === x || t === x + 's' || t + 's' === x) return true;
    if (/^\d+$/.test(x)) return false;                                     // numbers must be exact
    const allow = x.length >= 9 ? 2 : x.length >= 5 ? 1 : 0;                // small typos are fine
    const tt = t.replace(/ /g, ''), xx = x.replace(/ /g, '');
    if (lev(tt, xx) <= allow) return true;
    // Right by ear, wrong on paper (Tom, 25 Dec: a misspelled Hanukkah was marked wrong): doubled letters and sound-alikes
    // (ph/f, ck/k, y/i, a c that sounds like k) don't count as slips, and an eight-letter word may have two others as long
    // as it starts the same ("Diffraction" is not Refraction).
    const et = ear(tt), ex = ear(xx);
    return xx.length >= 5 && lev(et, ex) <= (xx.length >= 8 && et[0] === ex[0] ? 2 : 1);
  });
}

// ---------- setup ----------
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const recent = new Set(prev?.usedCats || []);
  const cols = opts.long ? 6 : opts.short ? 3 : COLS;   // Long (5 Dec): a six-category board; Short (6 Dec): three
  // Level (5 Dec): opts.level 'easy' | 'standard' | 'hard' | 'mixed'. Kids mode plays easy; otherwise standard unless set.
  // opts.noUS (the US-content filter) leaves out categories with a U.S.-only clue.
  const level = opts.level || (opts.kidsMode ? 'easy' : 'standard');
  const fits = c => (!opts.noUS || !c.us) && (level === 'mixed' || c.lv === level || (level === 'hard' && c.lv === 'standard'));
  let all = CATEGORIES.map((c, i) => i).filter(i => fits(CATEGORIES[i]));
  if (all.length < cols) all = CATEGORIES.map((c, i) => i).filter(i => !opts.noUS || !CATEGORIES[i].us);
  if (level === 'hard') { const hard = all.filter(i => CATEGORIES[i].lv === 'hard' && !recent.has(i)); if (hard.length >= cols) all = hard; }
  let pool = all.filter(i => !recent.has(i));
  const old = [...recent].filter(i => all.includes(i));   // played before, oldest first: only used when fresh ones run short
  // Already asked tonight by one of the games that share these questions (Nugget Hunt, Haunted Quiz, Closest Wins):
  // a category holding one of them goes to the back, so a family doesn't meet the same question twice in a night.
  // A board deals whole categories, so this works by category, not by single clue.
  const back = ids => askedLast(ids, i => CATEGORIES[i].clues.map(c => c.q), opts.asked);
  let cats = [...back(shuffle(pool, rnd)), ...old].slice(0, cols);
  // Standard is half family categories (Tom, 10 Dec: "these questions are pretty hard, even the lower point values…
  // we need more easy questions"): the board's first half comes from the easy shelf, the rest from the standard one.
  if (level === 'standard') {
    const easyAll = CATEGORIES.map((c, i) => i).filter(i => CATEGORIES[i].lv === 'easy' && !LITTLE.has(CATEGORIES[i].name) && (!opts.noUS || !CATEGORIES[i].us));
    const easyPick = [...back(shuffle(easyAll.filter(i => !recent.has(i)), rnd)), ...[...recent].filter(i => easyAll.includes(i))].slice(0, Math.floor(cols / 2));
    cats = shuffle([...easyPick, ...cats.slice(0, cols - easyPick.length)], rnd);
  }
  const tiles = cats.map(() => VALUES.map(() => true));                   // true = still on the board
  // The Everybody cards hide somewhere outside the cheapest row: everyone answers them at once. Two a board, in
  // different categories (Tom, 9 Dec: fast buzzers took most clues, so the slower players sat).
  const every = { c: Math.floor(rnd() * cols), r: 1 + Math.floor(rnd() * (VALUES.length - 1)) };
  let every2 = every; while (every2.c === every.c && (cols > 1 || every2.r === every.r)) every2 = { c: Math.floor(rnd() * cols), r: 1 + Math.floor(rnd() * (VALUES.length - 1)) };
  // Twist: one more hidden card pays double for a right answer (a miss costs nothing, as everywhere: C017).
  const taken = t => (t.c === every.c && t.r === every.r) || (t.c === every2.c && t.r === every2.r);
  let bonus = every; while (taken(bonus)) bonus = { c: Math.floor(rnd() * cols), r: Math.floor(rnd() * VALUES.length) };
  // The Last Card matches the board's level (C122: 45 cards across the levels; it was 15, all easy).
  const finalFits = i => (!opts.noUS || !FINALS[i].us) && (level === 'mixed' || FINALS[i].lv === level || (level === 'standard' && FINALS[i].lv === 'easy'));
  let finalsLeft = FINALS.map((f, i) => i).filter(i => i !== prev?.finalIdx && finalFits(i));
  if (!finalsLeft.length) finalsLeft = FINALS.map((f, i) => i).filter(i => i !== prev?.finalIdx && (!opts.noUS || !FINALS[i].us));
  // The Last Card this TV showed longest ago (14 Dec: it only skipped the one before, so with about 15 a level they came back)
  const finalOrder = askedLast(freshFirst(finalsLeft, prev?.usedFinals || (prev?.finalIdx !== undefined ? [prev.finalIdx] : []), rnd), i => FINALS[i].q, opts.asked);
  const finalIdx = finalOrder[0];
  const scores = {};
  players.forEach(p => (scores[p.pid] = 0));
  return {
    game: 'trivia',
    phase: 'pick',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    cats, tiles, every, every2, bonus,
    finalIdx,
    picker: players[Math.floor(rnd() * players.length)].pid,
    cur: null,              // {c, r}
    buzzer: null,
    locked: [],             // pids who already missed this clue
    lastAnswer: null,       // {pid, text, right}
    everyAns: {}, everyRes: null, calls: {}, called: [],
    finalBets: {}, finalAnswers: {}, finalOrder: [], finalStep: 0,
    scores,
    usedCats: [...[...recent].filter(i => !cats.includes(i)), ...cats].slice(-190),
    usedFinals: remember(prev?.usedFinals || (prev?.finalIdx !== undefined ? [prev.finalIdx] : []), [finalIdx], FINALS.length),
    deadline: Date.now() + TIMES.pick,
    kids: Array.isArray(opts?.kids) ? opts.kids.slice(0, 20) : [],
    eventId: 0, lastEvent: null,
  };
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const clue = s => s.cur && CATEGORIES[s.cats[s.cur.c]].clues[s.cur.r];
// A number answer opens the phone's number pad (Tom, 1 Dec).
const isNum = a => (Array.isArray(a) ? a : [a]).some(x => /^\d[\d,.]*$/.test(String(x).trim()));
const value = s => (s.cur ? VALUES[s.cur.r] : 0);
const isEvery = (s, c, r) => [s.every, s.every2, ...(s.everyMore || [])].some(e => !!e && e.c === c && e.r === r);
export const BIG_ROOM = 9;   // 19 Dec review pick: with 9 or more players every third card is an Everybody card, so fewer people wait on one buzzer
const isBonus = s => !!s.cur && !!s.bonus && s.bonus.c === s.cur.c && s.bonus.r === s.cur.r;
const left = s => s.tiles.flat().filter(Boolean).length;
const final = s => FINALS[s.finalIdx];
const readTime = text => Math.max(TIMES.readMin, 800 + text.length * TIMES.perChar);   // +0.8 s: the line starts after the cue's sound (19 Dec re-check: short questions still ran 0.5–1 s past the buzzers)   // 19 Dec review: 70 ms a letter matches the recorded host (median 67); at 45 the buzzers opened mid-question
const event = (s, name) => { s.eventId++; s.lastEvent = name; };

// What the board is asking right now, for the TV's shared "already asked" memory (js/tv.js noteAsked). Null between cards.
export const askedNow = s => (s.cur ? clue(s)?.q : String(s.phase || '').startsWith('final') ? final(s)?.q : null) || null;

function toPick(s, now) {
  s.cur = null; s.buzzer = null; s.locked = []; s.everyRes = null;
  if (!left(s)) return startFinal(s, now);
  s.calls = {};
  s.phase = 'pick';
  s.deadline = now + TIMES.pick;
}

function choose(s, c, r, now) {
  if (!s.tiles[c]?.[r]) return;
  s.tiles[c][r] = false;
  s.cur = { c, r };
  s.nPicked = (s.nPicked || 0) + 1;
  if (s.players.length >= BIG_ROOM && s.nPicked % 3 === 0 && !isBonus(s) && !isEvery(s, c, r)) (s.everyMore ||= []).push({ c, r });
  // Right calls score as the card comes up.
  s.called = Object.entries(s.calls || {}).filter(([pid, k]) => k === c && pid !== s.picker && P(s, pid)).map(([pid]) => pid);
  s.called.forEach(pid => (s.scores[pid] += CALL_PTS));
  s.calls = {};
  s.locked = []; s.buzzer = null; s.lastAnswer = null; s.attempts = [];
  if (isEvery(s, c, r)) { s.phase = 'every'; s.everyAns = {}; s.deadline = now + readTime(clue(s).q) + TIMES.every; event(s, 'everyCard'); }
  else { s.phase = 'read'; s.deadline = now + readTime(clue(s).q) + (isBonus(s) ? 1800 : 0); if (isBonus(s)) event(s, 'bonusTile'); }
}

function reveal(s, now, right) {
  s.phase = 'reveal';
  s.deadline = now + TIMES.reveal;
  s.revealRight = right;
  if (s.cur) { const at = { c: s.cats[s.cur.c], r: s.cur.r, v: value(s) }, wrong = (s.attempts || []).filter(x => !x.right && x.text.trim());   // for the highlight reel
    if (right && s.lastAnswer?.right) (s.reel ||= []).push({ kind: 'right', ...at, pid: s.lastAnswer.pid, text: s.lastAnswer.text, amt: s.lastAnswer.amt, after: wrong.map(x => x.pid) });
    for (const x of wrong) (s.reel ||= []).push({ kind: 'wrong', ...at, pid: x.pid, text: x.text }); }
}

const spotPay = s => Math.round(value(s) / 2);
// What a miss on the spot did, for the TV and the phones.
const paid = m => (m.half ? `pays ${m.byName} ${pts(m.half)}` : 'has nothing to pay');

function judge(s, pid, text, now) {
  const ak = s.cur ? `t${s.cur.c}.${s.cur.r}.${pid}` : '';
  const right = isRight(text, clue(s).a);
  const amt = value(s) * (right && isBonus(s) ? 2 : 1);
  const spot = s.spot && s.spot.target === pid ? s.spot : null;
  s.spot = null;
  if (spot && !right) { const half = Math.max(0, Math.min(spotPay(s), s.scores[pid])); s.scores[spot.by] += half; s.scores[pid] -= half; s.lastAnswer = { pid, text: String(text || '').slice(0, 40), right, amt: 0, spotBy: spot.by, half }; }
  else { s.scores[pid] += right ? amt : 0; s.lastAnswer = { pid, text: String(text || '').slice(0, 40), right, amt: right ? amt : 0, spotBy: spot?.by }; }   // no minus points for a wrong answer (Tom, 8 Dec, C017)
  if (ak) audMark(s, ak, right ? 'y' : 'n');
  s.attempts = [...(s.attempts || []), s.lastAnswer];
  event(s, right ? 'right' : 'wrong');
  if (right) { s.picker = pid; return reveal(s, now, true); }
  s.locked.push(pid);
  s.buzzer = null;
  if (s.players.every(p => s.locked.includes(p.pid))) return reveal(s, now, false);
  s.phase = 'buzz';
  s.deadline = now + TIMES.rebuzz;
}

// The Everybody card: every answer counts at once. Right scores the card's value; wrong costs nothing. The fastest
// right answer picks next.
function everyReveal(s, now) {
  const res = s.players.filter(p => s.everyAns[p.pid]).map(p => ({ pid: p.pid, ...s.everyAns[p.pid], right: isRight(s.everyAns[p.pid].text, clue(s).a) }));
  res.forEach(r => { if (r.right) s.scores[r.pid] += value(s); });
  res.sort((a, b) => (b.right - a.right) || (a.at - b.at));
  s.everyRes = res;
  s.attempts = []; s.lastAnswer = null;
  if (res[0]?.right) s.picker = res[0].pid;
  event(s, res.some(r => r.right) ? 'right' : 'wrong');
  reveal(s, now, res.some(r => r.right));
  s.deadline = now + TIMES.reveal + 1000;   // the answer cards add their own time (js/tv.js runCallouts)
}

// The Last Card: everyone answers first, then bets on how sure they are (up to their score, or up to 600 for anyone
// with less, so nobody plays for nothing). No answer, no bet.
function startFinal(s, now) {
  s.cur = null;
  s.phase = 'finalAnswer';
  s.finalBets = {}; s.finalAnswers = {};
  s.deadline = now + TIMES.finalAnswer;
}
const finalists = s => s.players;
export const maxBet = (s, pid) => Math.max(s.scores[pid], VALUES[VALUES.length - 1]);

function startFinalBet(s, now) {
  finalists(s).forEach(p => { if (s.finalAnswers[p.pid] === undefined) s.finalBets[p.pid] = 0; });
  s.phase = 'finalBet';
  s.deadline = now + TIMES.finalBet;
  if (finalists(s).every(p => s.finalBets[p.pid] !== undefined)) startFinalReveal(s, now);
}

function startFinalReveal(s, now) {
  finalists(s).forEach(p => { if (s.finalBets[p.pid] === undefined) s.finalBets[p.pid] = 0; });
  // Reveal from lowest score to highest, for suspense.
  s.finalOrder = finalists(s).map(p => p.pid).sort((a, b) => s.scores[a] - s.scores[b]);
  s.finalStep = -1;
  s.phase = 'finalReveal';
  s.deadline = now + 1500;
}

// Past six players two rows turn over each step (Tom, 8 Dec, C121: twelve rows one at a time took about 70 s).
export const finalPer = n => (n > 6 ? 2 : 1);
function finalNext(s, now) {
  if (s.finalStep + 1 >= s.finalOrder.length) { s.phase = 'over'; return; }
  s.step = (s.step || 0) + 1;   // each step is its own moment (answer cards, then held points)
  let any = false; s.finalNew = 0;
  for (let k = 0; k < finalPer(s.finalOrder.length) && s.finalStep + 1 < s.finalOrder.length; k++) {
    s.finalStep++; s.finalNew++;
    const pid = s.finalOrder[s.finalStep];
    const right = isRight(s.finalAnswers[pid], final(s).a);
    s.scores[pid] += right ? s.finalBets[pid] : -s.finalBets[pid];
    s.finalRight = { ...(s.finalRight || {}), [pid]: right };
    any ||= right;
  }
  event(s, any ? 'right' : 'wrong');
  s.deadline = now + TIMES.finalStep;
}

// ---------- actions ----------
export function act(s, pid, a, now = Date.now()) {
  if (!P(s, pid) || !a) return s;
  if (s.phase === 'pick' && a.type === 'pick' && pid === s.picker) choose(s, a.c, a.r, now);
  else if (s.phase === 'pick' && a.type === 'call' && pid !== s.picker && s.tiles[a.c]?.some(Boolean)) s.calls = { ...(s.calls || {}), [pid]: a.c };   // can change it until the pick
  else if ((s.phase === 'buzz' || s.phase === 'read') && a.type === 'spotHold') {
    if (s.hold || s.buzzer || (s.spotsUsed?.[pid] || 0) >= SPOTS || s.locked.includes(pid)) return s;
    s.hold = { by: pid, at: now, rem: holdRem(s.deadline - now) };
  } else if (a.type === 'spotDrop' && s.hold?.by === pid) letGo(s, now);
  else if ((s.phase === 'buzz' || s.phase === 'read') && a.type === 'buzz') {
    if (s.hold) return s;   // someone is choosing who goes on the spot: everything waits
    if (s.phase === 'read') { s.early = { ...(s.early || {}), [pid]: now }; return s; }    // too early: ignored
    if (s.locked.includes(pid) || s.buzzer) return s;
    s.buzzer = pid;
    s.phase = 'answer';
    s.deadline = now + TIMES.answer;
    event(s, 'buzz');
  } else if ((s.phase === 'buzz' || s.phase === 'read') && a.type === 'spot') {
    s.spotsUsed ??= {};
    const t = a.target;
    if (s.hold && s.hold.by !== pid) return s;
    if ((s.spotsUsed[pid] || 0) >= SPOTS || s.buzzer || t === pid || !P(s, t) || s.locked.includes(t) || s.locked.includes(pid)) return s;
    letGo(s, now);
    s.spotsUsed[pid] = (s.spotsUsed[pid] || 0) + 1;
    s.spot = { by: pid, target: t };
    s.buzzer = t;
    s.deadline = now + (s.phase === 'read' ? readTime(clue(s).q) : 0) + TIMES.answer + 3000;   // still reading: they get the rest of it
    s.phase = 'answer';
    event(s, 'spot');
  } else if (s.phase === 'answer' && a.type === 'answer' && pid === s.buzzer) judge(s, pid, a.text, now);
  else if (s.phase === 'every' && a.type === 'answer' && !s.everyAns[pid]) {
    const text = String(a.text || '').trim().slice(0, 40);
    if (!text) return s;
    s.everyAns[pid] = { text, at: now };
    if (s.players.every(p => s.everyAns[p.pid])) everyReveal(s, now);
  } else if (s.phase === 'finalAnswer' && a.type === 'answer' && s.finalAnswers[pid] === undefined) {
    s.finalAnswers[pid] = String(a.text || '').slice(0, 40);
    if (finalists(s).every(p => s.finalAnswers[p.pid] !== undefined)) startFinalBet(s, now);
  } else if (s.phase === 'finalBet' && a.type === 'bet' && s.finalAnswers[pid] !== undefined && s.finalBets[pid] === undefined) {
    s.finalBets[pid] = Math.max(0, Math.min(maxBet(s, pid), Math.round(Number(a.amount) || 0)));
    if (finalists(s).every(p => s.finalBets[p.pid] !== undefined)) startFinalReveal(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now()) {
  if (a === 'overrule' && s.phase === 'reveal' && s.lastAnswer && !s.lastAnswer.right) {
    // The room says the answer should count: award it (only a miss on the spot moved points: they go back).
    const { pid, half, spotBy } = s.lastAnswer, amt = value(s) * (isBonus(s) ? 2 : 1);
    if (half) { s.scores[spotBy] -= half; s.scores[pid] += half; s.lastAnswer.half = 0; }
    s.scores[pid] += amt; s.lastAnswer.amt = amt;
    s.lastAnswer.right = true; s.lastAnswer.overruled = true;
    s.picker = pid;
    s.revealRight = true;
    event(s, 'right');
    return s;
  }
  if (a !== 'next') return s;
  letGo(s, now);
  if (s.phase === 'pick') { const open = []; s.tiles.forEach((col, c) => col.forEach((on, r) => on && open.push([c, r]))); if (open.length) choose(s, ...open[0], now); }
  else if (s.phase === 'read') { s.phase = 'buzz'; s.deadline = now + TIMES.buzz; }
  else if (s.phase === 'buzz') reveal(s, now, false);
  else if (s.phase === 'answer') judge(s, s.buzzer, '', now);
  else if (s.phase === 'every') everyReveal(s, now);
  else if (s.phase === 'reveal') toPick(s, now);
  else if (s.phase === 'finalAnswer') startFinalBet(s, now);
  else if (s.phase === 'finalBet') startFinalReveal(s, now);
  else if (s.phase === 'finalReveal') finalNext(s, now);
  return s;
}

export function tick(s, now = Date.now()) {
  if (s.hold) {
    if (now - s.hold.at >= HOLD_MAX || (s.phase !== 'read' && s.phase !== 'buzz')) letGo(s, now);
    else { if (s.deadline - now < s.hold.rem - 500) s.deadline = now + s.hold.rem; return s; }
  }
  if (now < s.deadline) return s;
  if (s.phase === 'pick') hostAct(s, 'next', now);
  else if (s.phase === 'read') { s.phase = 'buzz'; s.deadline = now + TIMES.buzz; }
  else if (s.phase === 'buzz') reveal(s, now, false);
  else if (s.phase === 'answer') judge(s, s.buzzer, '', now);
  else if (s.phase === 'every') everyReveal(s, now);
  else if (s.phase === 'reveal') toPick(s, now);
  else if (s.phase === 'finalAnswer') startFinalBet(s, now);
  else if (s.phase === 'finalBet') startFinalReveal(s, now);
  else if (s.phase === 'finalReveal') finalNext(s, now);
  return s;
}

// ---------- narration & sound ----------
const PICK_LINES = ['pick the next one.', 'where to next?', 'your board. Choose a clue.', 'what will it be?', 'pick a category and a value.', 'the board is yours.', 'choose wisely.'];
export function narration(s) {
  switch (s.phase) {
    case 'pick': return left(s) === s.cats.length * VALUES.length ? `Welcome to Trivia Board! ${nameOf(s, s.picker)}, pick a category on your phone.` : (left(s) % 3 === 1 ? '' : `${nameOf(s, s.picker)}, ${PICK_LINES[left(s) % PICK_LINES.length]}`);   // varied, and not every time (Tom's flag, 1 Dec)
    case 'read': return clue(s).q;
    case 'every': return `The Everybody card! Everyone answers this one. ${clue(s).q}`;
    case 'buzz': return s.locked.length ? '' : nth(LINES.go, s.eventId + left(s));   // the buzzers open (review 7 Dec: they opened in silence)
    case 'reveal': return s.revealRight ? '' : `The answer was ${clue(s).a[0]}.`;
    case 'finalAnswer': return `Time for the Last Card. The category is ${final(s).cat}. ${final(s).q}`;
    case 'finalBet': return 'How sure are you? Everyone, place your bet on your phone.';
    case 'over': { const b = board(s); return winnerSay(b, undefined, 'We have a winner.'); }   // a line with a name is never recorded
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'pick': return left(s) === s.cats.length * VALUES.length ? { sound: 'join', wait: 800, title: 'Trivia Board', sub: 'Buzz in on your phone' } : null;
    case 'read': return { sound: 'vote', wait: 300 };
    case 'buzz': return s.locked.length ? null : { sound: 'rise', wait: 0, waitTurn: true };   // after the host has read the clue
    // The answer is said with its own beat, after the answer card (rule 2).
    case 'reveal': return { sayAt: s.everyRes ? 0 : s.lastAnswer ? 3700 : 2000 };
    case 'every': return { sound: 'win', wait: 1200, title: 'Everybody card!', sub: 'Everyone answers this one', tone: 'dawn' };
    case 'finalAnswer': return { sound: 'drumroll', wait: 2000, title: 'Last Card', sub: final(s).cat, tone: 'night' };
    case 'finalBet': return { sound: 'vote', wait: 400, waitTurn: true };   // waits for the Last Card question when answers come in fast
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: topNames(board(s)).length > 1 ? winnerLine(board(s)) : 'Trivia champion', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

export function cueEvent(s) {
  if (!s.eventId) return null;
  const nm = pid => nameOf(s, pid);
  if (s.lastEvent === 'buzz') return { id: s.eventId, sound: 'lockin', say: nameOf(s, s.buzzer) };
  // On the spot (rule 25): the target flies from the caller's character to theirs.
  if (s.lastEvent === 'spot') return { id: s.eventId, sound: '', say: '', shot: { from: nm(s.spot?.by), to: nm(s.buzzer), icon: '🎯', text: `${nm(s.spot?.by)} puts ${nm(s.buzzer)} on the spot!`, land: 'stamp' } };
  if (s.lastEvent === 'bonusTile') return { id: s.eventId, sound: 'twist', say: 'Double value!' };
  // In a reveal the answer card plays the ding or buzzer itself; the host's word lands with its verdict (rule 2).
  if (s.phase === 'finalReveal' || (s.phase === 'reveal' && s.everyRes)) return null;
  // A right or wrong belongs to the clue it judged: once the board is back (or the Last Card is up) it is old news
  // (Tom, 10 Dec: after the standings the host said "Correct!" out of nowhere; an Everybody card's result, which says
  // nothing itself, was still the last event when the next pick came up).
  if (!['buzz', 'answer', 'reveal'].includes(s.phase)) return null;
  if (s.lastEvent === 'right') return s.phase === 'reveal' ? { id: s.eventId, sound: '', say: nth(LINES.right, s.eventId), delay: 1450 } : { id: s.eventId, sound: 'safe', say: nth(LINES.right, s.eventId) };
  // A miss mid-clue is its own moment (review 7 Dec: misses were invisible): the stamp and a word, then the buzzers reopen.
  if (s.lastEvent === 'wrong') return s.phase === 'reveal' ? null : { id: s.eventId, sound: 'noise-glass', say: nth(LINES.wrong, s.eventId) };
  return null;
}

// Answer cards (js/callouts.js): the guess that ends a clue, every Everybody-card answer, and each Last Card row
// land one at a time (six at a time past six), each with its verdict and points; the chips wait for them.
export function callouts(v) {
  if (v.phase === 'reveal' && v.everyRes) return v.everyRes.map(r => ({ who: r.name, text: r.text, ok: r.right, smash: true, res: r.right ? `+${pts(v.value)}` : 'No points', pts: r.right ? v.value : 0 }));
  if (v.phase === 'reveal' && v.last) { const l = v.last; return [{ who: l.name, text: l.text || '…', ok: l.right, smash: true, res: l.right ? `+${pts(l.amt)}` : l.spotBy ? `On the spot · ${paid(l)}` : 'No points lost', pts: l.right ? l.amt : 0 }]; }
  // The Last Card has no cards: its finale board shows each answer big in its own row (the cards faded the board out and
  // left the game's backdrop showing behind them).
  return null;
}

// Bots: buzz sometimes, answer right more often on cheap clues.
// Bots buzz when they know it, and now and then when they only think they do (22 Dec).
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'pick' && v.isPicker) { const open = v.open || []; const t = open[Math.floor(rnd() * open.length)]; return t ? { type: 'pick', c: t.c, r: t.r } : null; }
  if (v.phase === 'pick' && v.callCats && v.myCall == null && rnd() < 0.5) { const ok = v.callCats.filter(x => x.open); const t = ok[Math.floor(rnd() * ok.length)]; return t ? { type: 'call', c: t.c } : null; }
  const say = chance => reply(v, 'TRIVIA', v.q, v._a, chance, rnd), odds = 0.72 - (v.row || 0) * 0.1;
  if (v.phase === 'buzz' && !v.locked && rnd() < 0.5) return knows(v, v.q, odds, rnd) || own(v, 'bold|' + v.q, () => rnd() < 0.15) ? { type: 'buzz' } : null;
  if (v.phase === 'answer' && v.isBuzzer) return { type: 'answer', text: say(odds) };
  if (v.phase === 'every' && v.canAnswer && rnd() < 0.4) return { type: 'answer', text: say(odds) };
  if (v.phase === 'finalAnswer' && v.answered === undefined) return { type: 'answer', text: say(0.5) };
  if (v.phase === 'finalBet' && v.canBet) return { type: 'bet', amount: Math.floor(v.maxBet * own(v, 'bet|' + v.q, () => (v.answered === v._a ? 0.5 + rnd() / 2 : rnd() / 2))) };
  return null;
}

// ---------- views ----------
const board = s => s.players.map(p => ({ name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);

export function tvView(s, now = Date.now()) {
  const v = {
    phase: s.phase,
    cats: s.cats.map(i => CATEGORIES[i].name),
    tiles: s.tiles,
    values: VALUES,
    picker: nameOf(s, s.picker),
    scores: board(s),
    left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
  };
  if (s.cur) Object.assign(v, { cur: s.cur, cat: CATEGORIES[s.cats[s.cur.c]].name, value: value(s), q: clue(s).q, everyCard: isEvery(s, s.cur.c, s.cur.r), bonus: isBonus(s) });
  if (s.phase === 'every') { v.answersIn = Object.keys(s.everyAns).length; v.total = s.players.length; }
  if (s.phase === 'pick') { v.callsIn = Object.keys(s.calls || {}).length; v.callers = s.players.length - 1; v.cardsLeft = left(s); v.pointsLeft = s.tiles.flatMap((col, c) => col.map((on, r) => (on ? VALUES[r] : 0))).reduce((a, b) => a + b, 0); }
  if (s.phase === 'read' || s.phase === 'every') v.called = (s.called || []).map(p => nameOf(s, p));
  if (s.hold) v.holdBy = nameOf(s, s.hold.by);
  if (s.phase === 'buzz' || s.phase === 'answer') v.lockedNames = s.locked.map(p => nameOf(s, p));
  if (s.phase === 'buzz' && s.lastAnswer && !s.lastAnswer.right) { const m = s.lastAnswer; v.miss = { id: s.eventId, name: nameOf(s, m.pid), text: m.text, amt: m.amt, half: m.half || 0, spotBy: m.spotBy || '', byName: m.spotBy ? nameOf(s, m.spotBy) : '' }; }
  if (s.phase === 'answer') { v.buzzer = nameOf(s, s.buzzer); if (s.spot) { v.spotBy = nameOf(s, s.spot.by); v.stake = Math.min(spotPay(s), s.scores[s.buzzer]); } }
  if (s.phase === 'reveal' && s.everyRes) v.everyRes = s.everyRes.map(r => ({ name: nameOf(s, r.pid), text: r.text, right: r.right }));
  if (s.phase === 'reveal') Object.assign(v, { attempts: (s.attempts || []).slice(0, -1).map(a => ({ ...a, name: nameOf(s, a.pid), byName: a.spotBy ? nameOf(s, a.spotBy) : '' })), answer: clue(s).a[0], last: s.lastAnswer ? { ...s.lastAnswer, name: nameOf(s, s.lastAnswer.pid), byName: s.lastAnswer.spotBy ? nameOf(s, s.lastAnswer.spotBy) : '' } : null, right: s.revealRight });
  if (s.phase.startsWith('final') || s.phase === 'over') {
    const f = final(s);
    v.final = { cat: f.cat, q: f.q, answer: s.phase === 'finalReveal' || s.phase === 'over' ? f.a[0] : null };
    v.betsIn = Object.keys(s.finalBets).length; v.answersIn = Object.keys(s.finalAnswers).length; v.total = s.players.length;
    if (s.phase === 'finalReveal' || s.phase === 'over') {
      const upto = s.phase === 'over' ? s.finalOrder.length : s.finalStep + 1;
      v.finalShown = s.finalOrder.slice(0, upto).map(pid => ({ name: nameOf(s, pid), text: s.finalAnswers[pid] || '(no answer)', bet: s.finalBets[pid] || 0, right: !!s.finalRight?.[pid] }));
      v.finalSlots = s.finalOrder.length; v.finalNew = s.phase === 'finalReveal' ? s.finalNew || 1 : 0;
      // The finale board (Tom, 10 Dec: "shows a random board behind the scoring. The scoring itself doesn't look good"):
      // everyone in reveal order, with their score as it stands now.
      v.finalRows = s.finalOrder.map((pid, i) => ({ name: nameOf(s, pid), score: s.scores[pid], shown: i < upto, text: i < upto ? s.finalAnswers[pid] || '(no answer)' : '', bet: i < upto ? s.finalBets[pid] || 0 : 0, right: i < upto && !!s.finalRight?.[pid] }));
    }
  }
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, score: s.scores[pid], picker: nameOf(s, s.picker), isPicker: s.picker === pid };
  if (s.phase === 'pick' && v.isPicker) {
    v.cats = s.cats.map(i => CATEGORIES[i].name);
    v.tiles = s.tiles; v.values = VALUES;
    v.open = []; s.tiles.forEach((col, c) => col.forEach((on, r) => on && v.open.push({ c, r })));
  }
  if (s.phase === 'pick' && !v.isPicker) { v.callCats = s.cats.map((i, c) => ({ c, name: CATEGORIES[i].name, open: s.tiles[c].some(Boolean) })); v.myCall = s.calls?.[pid] ?? null; }
  if ((s.phase === 'read' || s.phase === 'every') && (s.called || []).includes(pid)) v.calledIt = true;
  if (s.cur) { v.cat = CATEGORIES[s.cats[s.cur.c]].name; v.value = value(s); v.row = s.cur.r; v.bonus = isBonus(s); v.q = clue(s).q; v.num = isNum(clue(s).a); }
  if (s.phase === 'every') { v.mine = s.everyAns[pid]?.text; v.canAnswer = !v.mine; }
  if (s.hold) { v.holdBy = nameOf(s, s.hold.by); v.myHold = s.hold.by === pid; }
  if (s.phase === 'buzz' || s.phase === 'read') { v.locked = s.locked.includes(pid); v.spots = Math.max(0, SPOTS - (s.spotsUsed?.[pid] || 0)); if (v.spots > 0 && !v.locked) v.targets = s.players.filter(p => p.pid !== pid && !s.locked.includes(p.pid)).map(p => ({ pid: p.pid, name: p.name, pays: Math.min(spotPay(s), s.scores[p.pid]) })); }
  if (s.phase === 'answer') { v.isBuzzer = s.buzzer === pid; v.buzzer = nameOf(s, s.buzzer); if (s.spot) { v.spotBy = nameOf(s, s.spot.by); v.mySpot = s.spot.by === pid; v.stake = Math.min(spotPay(s), s.scores[s.buzzer]); } }
  if (s.phase === 'reveal') { v.answer = clue(s).a[0]; v.last = s.lastAnswer && s.lastAnswer.pid === pid ? s.lastAnswer : null; const e = s.everyRes?.find(r => r.pid === pid); if (e) v.last = { right: e.right, amt: e.right ? value(s) : 0, every: true }; else if (s.everyRes) v.every = true; }
  if (s.phase === 'buzz' || s.phase === 'reveal') {   // points that moved on the spot, told to the two it moved between
    const m = (s.attempts || []).find(x => x.half && (x.pid === pid || x.spotBy === pid));
    if (m) v.spotLine = m.pid === pid ? `You paid ${nameOf(s, m.spotBy)} ${pts(m.half)}` : `${nameOf(s, m.pid)} paid you ${pts(m.half)}`;
  }
  if (s.phase.startsWith('final')) {
    v.fcat = final(s).cat;
    v.maxBet = maxBet(s, pid);
    v.bet = s.finalBets[pid];
    v.answered = s.finalAnswers[pid];
    v.q = final(s).q; v.num = isNum(final(s).a);
    v.canBet = s.phase === 'finalBet' && v.answered !== undefined && v.bet === undefined;
  }
  if (s.phase === 'over') { const r = board(s); v.rank = r.filter(x => x.score > s.scores[pid]).length + 1; v.of = r.length; v.tied = r.filter(x => x.score === s.scores[pid]).length > 1; }   // equal scores share a place
  // Bots only (the TV strips nothing here, but phones never show it): the answer, so bots can sometimes be right.
  if (P(s, pid) && String(pid).startsWith('bot-')) v._a = s.phase.startsWith('final') ? final(s).a[0] : s.cur ? clue(s).a[0] : '';
  return v;
}

// ---------- renderers ----------
const pts = n => (n < 0 ? '−' : '') + Math.abs(n).toLocaleString();
const mmss = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;

function boardHtml(v, small) {
  return `<div class="tboard ${small ? 'small' : ''}" style="--cols:${v.cats.length}">${v.cats.map(c => `<div class="tcat">${esc(c)}</div>`).join('')}${v.values.map((val, r) => v.cats.map((_, c) => {
    const on = v.tiles[c][r];
    const sel = v.cur && v.cur.c === c && v.cur.r === r, tilt = `style="--tilt:${(((c * 7 + r * 3) % 5) - 2) * 0.7}deg"`;   // pinned by hand
    return small ? `<button class="tile ${on ? '' : 'gone'}" ${tilt} ${on ? `data-tile="${c},${r}"` : 'disabled'}>${on ? val : ''}</button>` : `<div class="tile ${on ? '' : 'gone'} ${sel ? 'sel' : ''}" ${tilt}>${on ? val : ''}</div>`;
  }).join('')).join('')}</div>`;
}

// Where the game stands (review 19 Dec): the leader's lead and what is left on the board, so a trailing player knows
// when to gamble.
const standHtml = v => { const [a, b] = v.scores; if (!a || v.cardsLeft == null) return ''; const lead = b ? a.score - b.score : 0;
  return `<p class="tstand">${lead > 0 ? `<b>${esc(a.name)}</b> leads by <b>${pts(lead)}</b> · ` : b ? 'All square at the top · ' : ''}<b>${v.cardsLeft}</b> card${v.cardsLeft === 1 ? '' : 's'} left (${pts(v.pointsLeft)} points), then the Last Card</p>`; };
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b class="${p.score < 0 ? 'lose' : ''}">${pts(p.score)}</b></div>`).join('')}</div>`;
  let h = '';
  const card = (inner, cls = '') => `<div class="tclue ${cls}"><p class="tcl-cat">${esc(v.cat || '')} · ${pts(v.value)}${v.everyCard ? ' <span class="tevery">Everybody card</span>' : ''}${v.bonus ? ' <span class="gtwist dbl">✨ Double if right</span>' : ''}</p>${inner}</div>`;
  const meter = (n, of) => `<div class="meter"><span style="width:${(100 * n) / Math.max(1, of)}%"></span></div><p class="muted">${n} of ${of} in</p>`;
  if (v.phase === 'pick') h = `<h2>${esc(v.picker)}, pick a clue</h2><p class="muted">Choose on your phone. Everyone else: call the category on yours for +${CALL_PTS}${v.callsIn ? ` (${v.callsIn} of ${v.callers} in)` : ''}.</p>${boardHtml(v)}${standHtml(v)}`;
  const calledLine = v.called?.length ? `<p class="tcalled">🎯 Called it: ${v.called.length > 4 ? `${v.called.length} players` : v.called.map(esc).join(', ')} <b>+${CALL_PTS}${v.called.length > 1 ? ' each' : ''}</b></p>` : '';
  const holdLine = v.holdBy ? `<p class="say spothold">⏸ 🎯 ${esc(v.holdBy)} is choosing who goes on the spot…</p>` : '';
  if (v.phase === 'read') h = card(`<div class="tq">${esc(v.q)}</div>${calledLine}${holdLine || '<p class="muted">Get ready to buzz…</p>'}`, 'zoom');
  // A miss gets its own moment on the card (review 7 Dec): who, what they said, the stamp and the points, while the
  // buzzers reopen for everyone else.
  const missHtml = m => `<div class="tmiss" data-k="m${m.id}"><i class="tface" data-face="${esc(m.name)}"></i><span class="tmwho">${esc(m.name)}</span><span class="tmsm">${shatter(`<b>“${esc(m.text || '…')}”</b>`, true)}<s>“${esc(m.text || '…')}”</s></span><em>${m.spotBy ? `on the spot · ${esc(paid(m))}` : 'no points lost'}</em></div>`;
  if (v.phase === 'buzz') h = card(`<div class="tq">${esc(v.q)}</div>${v.miss ? missHtml(v.miss) : ''}${v.holdBy ? holdLine.replace('</p>', ` <span class="clock">${v.left}</span></p>`) : `<p class="say buzzopen">${v.miss ? 'Still open! Buzz in now!' : 'Buzz in now!'} <span class="clock ${v.left <= 3 ? 'hurry' : ''}">${v.left}</span></p>`}${v.lockedNames.length ? `<p class="muted">Out on this one: ${v.lockedNames.map(esc).join(', ')}</p>` : ''}`);
  if (v.phase === 'answer') h = card(`<div class="tq">${esc(v.q)}</div>${v.spotBy ? `<p class="spotby">🎯 ${esc(v.spotBy)} put</p>` : ''}<div class="buzzed"><i class="tface" data-face="${esc(v.buzzer)}"></i>${esc(v.buzzer)}</div><p class="say">${v.spotBy ? 'on the spot! ' + (v.stake ? `A miss pays ${esc(v.spotBy)} ${pts(v.stake)}.` : 'Nothing to lose on this one.') : 'is answering…'} <span class="clock">${v.left}</span></p>`);
  if (v.phase === 'every') h = card(`<div class="tq">${esc(v.q)}</div>${calledLine}<p class="say">Everyone answers on their phone. Right scores ${pts(v.value)}; wrong costs nothing. <span class="clock">${v.left}</span></p>${meter(v.answersIn, v.total)}`, 'zoom');
  // Reveals in beats (rule 1): the answer cards first (js/tv.js), then the list and, last and biggest, the answer.
  if (v.phase === 'reveal' && v.everyRes) h = card(`<div class="tq small">${esc(v.q)}</div><div class="everyres" data-beat="1">${v.everyRes.map(r => `<div class="judge small ${r.right ? 'win' : 'lose'}">${esc(r.name)}: “${esc(r.text)}” ${r.right ? `✓ +${pts(v.value)}` : '✗'}</div>`).join('') || '<div class="judge">Nobody answered.</div>'}</div><div class="tanswer big" data-beat="2">Answer: <b>${esc(v.answer)}</b></div><button class="btn" data-host="next">Continue</button>`);
  else if (v.phase === 'reveal') h = card(`<div class="tq small">${esc(v.q)}</div>${v.attempts.map(a => `<div class="judge lose small">${esc(a.name)}: “${esc(a.text || '…')}” ${a.spotBy ? `✗ on the spot · ${esc(paid(a))}` : '✗'}</div>`).join('')}${v.last ? `<div class="judge ${v.last.right ? 'win' : 'lose'}" data-beat="1">${esc(v.last.name)}: “${esc(v.last.text || '…')}” ${v.last.right ? `✓ +${pts(v.last.amt)}${v.last.overruled ? ' (counted by the room)' : ''}` : v.last.spotBy ? `✗ on the spot · ${esc(paid(v.last))}` : '✗ no points lost'}</div>` : '<div class="judge tnobody" data-beat="1">Nobody got it.</div>'}<div class="tanswer big" data-beat="${v.last ? 1 : 2}">Answer: <b>${esc(v.answer)}</b></div>${v.last && !v.last.right ? '<button class="btn ghost" data-host="overrule">That should count</button>' : ''}<button class="btn" data-host="next">Continue</button>`);
  if (v.phase === 'finalAnswer') h = `<div class="tclue zoom"><p class="tcl-cat">Last Card · ${esc(v.final.cat)}</p><div class="tq">${esc(v.final.q)}</div><p class="say">Type your answer on your phone. Then you bet. <span class="clock">${mmss(v.left)}</span></p>${meter(v.answersIn, v.total)}</div>`;
  if (v.phase === 'finalBet') h = `<div class="tclue"><p class="tcl-cat">Last Card · ${esc(v.final.cat)}</p><div class="tq small">${esc(v.final.q)}</div><p class="say">Answers are in. How sure are you? Bet on your phone: up to your score, or up to 600. <span class="clock">${mmss(v.left)}</span></p>${meter(v.betsIn, v.total)}</div>`;
  if (v.phase === 'finalReveal' || v.phase === 'over') {
    const rows = v.finalRows || [], shown = rows.filter(r => r.shown).length, done = v.phase === 'over' || shown >= rows.length, fresh = v.phase === 'finalReveal' ? v.finalNew || 1 : 0;
    // Lowest score first, as they turn over. The newest row is big: the answer lands, then RIGHT or WRONG and the bet.
    const row = (r, i) => { const now = r.shown && i >= shown - fresh, d = r.bet ? `${r.right ? '+' : '−'}${pts(r.bet)}` : 'no bet';
      return `<div class="tfrow ${r.shown && !now ? (r.right ? 'right' : 'wrong') : r.shown ? '' : 'wait'} ${now ? 'now' : ''}" ${now ? `data-beat="2" data-beat-class="${r.right ? 'right' : 'wrong'}" ${r.right ? '' : 'data-beat-snd="noise-glass"'}` : ''}><i class="tfface" data-face="${esc(r.name)}"></i><b class="tfname">${esc(r.name)}</b>${r.shown ? `<span class="tfans" ${now ? 'data-beat="1"' : ''}>${now && !r.right ? `<span class="tfsm">${shatter(`“${esc(r.text)}”`, true)}<s>“${esc(r.text)}”</s></span>` : `“${esc(r.text)}”`}</span><span class="tfres" ${now ? `data-beat="2" ${r.bet ? `data-gain="${d}" data-gain-key="tf${i}"` : ''}` : ''}><em>${r.right ? '✓' : '✗'}</em>${d}</span>` : '<span class="tfans tfq">?</span><span class="tfres"></span>'}<span class="tfscore" ${now ? 'data-beat="2"' : ''}>${pts(r.score)}</span></div>`; };
    h = `<div class="tclue tfin"><p class="tcl-cat">Last Card · ${esc(v.final.cat)}</p><div class="tq small">${esc(v.final.q)}</div><div class="tfrows ${rows.length > 6 ? 'many' : ''}">${rows.map(row).join('')}</div>${done ? `<div class="tanswer big" ${v.phase === 'over' ? '' : 'data-beat="3"'}>Answer: <b>${esc(v.final.answer)}</b></div>` : ''}${v.phase === 'finalReveal' ? '<button class="btn" data-host="next">Next</button>' : ''}</div>`;
    if (v.phase === 'over') h += `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

let spotOpen = false, heldMine = false;   // the on-the-spot list stays open across redraws while the clue is up
export function renderPhone(v, el, send) {
  let h = '';
  const top = v.cat ? `<p class="muted">${esc(v.cat)} · ${pts(v.value)}</p>` : '';
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>';
  else if (v.phase === 'pick' && v.isPicker) h = `<h2>Your pick: tap a value</h2>${boardHtml(v, true)}`;   // Tom, 10 Dec: why do I sometimes pick the category and sometimes the points?
  else if (v.phase === 'pick') h = `<h2>${esc(v.picker)} picks this one</h2><p class="say">Guess which category they'll choose: +${CALL_PTS} if you're right.</p><div class="opts tcall">${(v.callCats || []).filter(x => x.open).map(x => `<button class="opt ${v.myCall === x.c ? 'on' : ''}" data-call="${x.c}">${esc(x.name)}</button>`).join('')}</div>`;
  else if (v.phase === 'read' || v.phase === 'buzz') {
    if (heldMine && !v.myHold) spotOpen = false;   // the hold ran out (or was used): the list closes with it
    heldMine = !!v.myHold;
    const other = v.holdBy && !v.myHold, ready = v.phase === 'buzz' && !v.locked && !v.holdBy;
    h = `${top}<p class="tq small">${esc(v.q)}</p>${v.calledIt ? `<p class="win small">🎯 You called it! +${CALL_PTS}</p>` : ''}${v.spotLine ? `<p class="small">🎯 ${esc(v.spotLine)}</p>` : ''}${other ? `<p class="say spothold">⏸ ${esc(v.holdBy)} is choosing who goes on the spot…</p>` : ''}<button class="buzz ${ready ? 'live' : ''}" data-buzz ${ready ? '' : 'disabled'}>${v.locked ? 'Out on this one' : ready ? 'BUZZ' : 'Wait…'}</button>${v.targets?.length && !other ? `<details class="spotpick" ${spotOpen || v.myHold ? 'open' : ''}><summary>🎯 Put someone on the spot <span class="muted">(${v.spots} left this game)</span></summary><p class="muted small">${v.myHold ? 'The clock is stopped. ' : ''}They must answer. Right: they score. Wrong: they pay you.</p><div class="row wrap">${v.targets.map(t => `<button class="btn ghost" data-spot="${esc(t.pid)}">${esc(t.name)} <small>pays ${pts(t.pays)}</small></button>`).join('')}</div></details>` : v.spots === 0 && !v.locked ? '<p class="muted small spotused">🎯 On the spot: used this game</p>' : ''}`;
  } else if (v.phase === 'answer' && v.isBuzzer) h = `${top}<p class="tq small">${esc(v.q)}</p><form id="tf"><label for="ans">${v.spotBy ? `🎯 ${esc(v.spotBy)} put you on the spot! ${v.stake ? `A miss costs you ${pts(v.stake)}.` : 'Your answer'}` : 'You buzzed! Your answer'}</label><input id="ans" maxlength="40" autocomplete="off" autocapitalize="off" ${v.num ? 'inputmode="decimal"' : ''} required><button class="btn" type="submit">Answer</button></form>`;
  else if (v.phase === 'answer' && v.spotBy) h = `${top}<h2>🎯 ${esc(v.buzzer)} is on the spot</h2><p class="say">${v.mySpot ? v.stake ? `Your call! They pay you ${pts(v.stake)} if they miss.` : 'Your call! They have no points to pay you.' : `${esc(v.spotBy)} picked them.`}</p>`;
  else if (v.phase === 'answer') h = `${top}<h2>${esc(v.buzzer)} buzzed in</h2><p class="say">Fingers crossed they're wrong…</p>`;
  else if (v.phase === 'every' && v.canAnswer) h = `${top}<p class="tq small">${esc(v.q)}</p><form id="tf"><label for="ans">Everybody card! Your answer</label><input id="ans" maxlength="40" autocomplete="off" autocapitalize="off" ${v.num ? 'inputmode="decimal"' : ''} required><button class="btn" type="submit">Lock it in</button></form>`;
  else if (v.phase === 'every') h = `${top}<h2>Answer locked</h2><p class="say">“${esc(v.mine)}”</p><p class="muted">Waiting for everyone…</p>`;
  else if (v.phase === 'reveal') h = `${top}<h2>${v.last ? (v.last.right ? '<span class="win">Correct!</span>' : '<span class="lose">Not quite</span>') : v.every ? 'You sat this one out' : 'Answer'}</h2><p class="say">${esc(v.answer)}</p>${v.spotLine ? `<p class="small">🎯 ${esc(v.spotLine)}</p>` : ''}<p class="muted">Your score: ${pts(v.score)}</p>`;
  else if (v.phase === 'finalAnswer' && v.answered === undefined) h = `<p class="muted">Last Card · ${esc(v.fcat)}</p><p class="tq small">${esc(v.q)}</p><form id="tf"><label for="ans">Your answer (you bet after)</label><input id="ans" maxlength="40" autocomplete="off" ${v.num ? 'inputmode="decimal"' : ''} required><button class="btn" type="submit">Lock it in</button></form>`;
  else if (v.phase === 'finalAnswer') h = `<h2>Answer locked</h2><p class="say">“${esc(v.answered)}”</p><p class="muted">Next: how sure are you?</p>`;
  else if (v.phase === 'finalBet' && v.canBet) h = `<p class="muted">Last Card · your answer: “${esc(v.answered)}”</p><h2>How sure are you?</h2><form id="fw"><label for="bet">Bet 0 to ${pts(v.maxBet)}</label><input id="bet" type="number" inputmode="numeric" min="0" max="${v.maxBet}" step="5" value="${Math.floor(v.maxBet / 2)}" required><div class="row tbets"><button type="button" class="btn ghost" data-betset="0">None</button><button type="button" class="btn ghost" data-betset="${Math.floor(v.maxBet / 2)}">Half</button><button type="button" class="btn ghost" data-betset="${v.maxBet}">All</button></div><button class="btn" type="submit">Lock in bet</button></form>`;
  else if (v.phase === 'finalBet') h = v.answered === undefined ? '<h2>No answer, no bet</h2><p class="say">Watch the TV!</p>' : `<h2>Bet locked: ${pts(v.bet)}</h2><p class="say">Waiting for everyone…</p>`;
  else if (v.phase === 'finalReveal') h = '<h2>Watch the TV!</h2>';
  else if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won!') : `You came ${v.rank} of ${v.of}`}</h2><p class="say">${pts(v.score)} points</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-call]').forEach(b => (b.onclick = () => send({ type: 'call', c: Number(b.dataset.call) })));
  el.querySelectorAll('[data-tile]').forEach(b => (b.onclick = () => { const [c, r] = b.dataset.tile.split(',').map(Number); send({ type: 'pick', c, r }); }));
  const bz = el.querySelector('[data-buzz]');
  if (bz) bz.addEventListener('pointerdown', e => { e.preventDefault(); if (bz.disabled) return; bz.classList.add('hit'); try { navigator.vibrate?.(60); } catch {} send({ type: 'buzz' }); });
  // Opening the list stops the clock for everyone; closing it without a pick starts it again.
  const sp = el.querySelector('.spotpick'); if (sp) sp.ontoggle = () => { if (sp.open === spotOpen) return; spotOpen = sp.open; send({ type: spotOpen ? 'spotHold' : 'spotDrop' }); }; else if (v.phase !== 'read' && v.phase !== 'buzz') spotOpen = false;
  el.querySelectorAll('[data-spot]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-spot]').forEach(x => (x.disabled = true)); send({ type: 'spot', target: b.dataset.spot }); }));
  const tf = el.querySelector('#tf');
  if (tf) { tf.querySelector('input').focus(); tf.onsubmit = e => { e.preventDefault(); tf.querySelector('button').disabled = true; send({ type: 'answer', text: tf.querySelector('input').value.trim() }); }; }
  el.querySelectorAll('[data-betset]').forEach(b => (b.onclick = () => { const i = el.querySelector('#bet'); if (i) i.value = b.dataset.betset; }));
  const wf = el.querySelector('#fw');
  if (wf) wf.onsubmit = e => { e.preventDefault(); wf.querySelector('button').disabled = true; send({ type: 'bet', amount: Number(wf.querySelector('input').value) }); };
}

// The TV dims to a spotlight on whoever is on the spot (5 Dec): the player put on the spot, while they answer.
export const spotlight = s => (s.phase === 'answer' && s.spot && s.buzzer ? nameOf(s, s.buzzer) : null);

// The audience (5 Dec): will the player who buzzed get it right? Their own count of good calls.
const audKey = s => (s.cur && s.buzzer ? `t${s.cur.c}.${s.cur.r}.${s.buzzer}` : '');
export function audienceView(s, pid) { if (s.phase !== 'answer' || !audKey(s)) return s.aud?.done && s.audLast ? audQuiz(s, s.aud.key, pid, 'Did they get it?', ['Right', 'Wrong'], false) : null; const v = audQuiz(s, audKey(s), pid, `Will ${nameOf(s, s.buzzer)} get it right?`, ['Right', 'Wrong'], true); v.options = [{ v: 'y', label: 'Right' }, { v: 'n', label: 'Wrong' }]; return v; }
export function audienceAct(s, pid, a) { if (s.phase === 'answer' && audKey(s) && a?.type === 'aud' && (a.pick === 'y' || a.pick === 'n')) audPick(s, audKey(s), pid, a.pick); }
export function audienceTv(s) { return s.phase === 'answer' && audKey(s) ? `Audience: right or wrong? Call it on your phones${audCount(s, audKey(s)) ? ` (${audCount(s, audKey(s))} in)` : ''}` : ''; }

// The highlight reel (js/reel.js): a wrong answer to the easiest question, then the most valuable right one.
export function reelPicks(s) {
  const all = s.reel || [], best = all.filter(x => x.kind === 'right').sort((a, b) => b.amt - a.amt || b.after.length - a.after.length)[0], bad = all.filter(x => x.kind === 'wrong' && !(best && x.c === best.c && x.r === best.r)).sort((a, b) => a.v - b.v)[0];
  return [bad, best].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => { const ask = CATEGORIES[x.c].clues[x.r].q; return x.kind === 'wrong'
    ? quote({ kick: 'A very confident answer', ask, text: x.text, by: [N(x.pid)], byLine: 'Answered by', foot: 'It was not', ms: 5400 })
    : quote({ kick: 'The biggest answer of the game', ask, text: x.text, by: [N(x.pid)], byLine: 'Answered by', crowd: x.after.map(N), mood: 'sad', foot: `${x.amt.toLocaleString()} points${x.after.length ? `, after ${x.after.length} wrong` : ''}`, end: 'cheer', ms: 5400 }); });
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'pick';
export function addPlayer(s, p) { seat(s, p); }
