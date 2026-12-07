// Light It Up (was Spin & Solve; renamed 5 Dec, Tom): a word puzzle on the TV. Everyone plays every turn (rebuilt 30 Nov): one player spins, and the
// value is for everybody; then everyone at once calls a consonant, calls a vowel, or solves. Our own names and look.
// 5 Dec (Tom, to move it away from the TV show it resembled): no wheel, a LIGHT CHASE (a row of value tiles, a light
// runs along it, slows and stops; the spinner swipes sideways); vowels are free and pay half the tile's value.
// 6 Dec (Tom: "do the first one"): the last puzzle is LAST LIGHT. Nobody is given or picks a letter: after the bets the
// board lights itself, one letter at a time, and each player locks in an answer when they dare. The earlier, the more
// the bet pays (×3, ×2, ×1). Built to share nothing with the TV show's bonus round.
import { SLANG, SLANG_PUZZLES } from '../slang.js';
import { esc } from '../ui.js';

// Bump REV when what phones send or expect changes: phones holding another REV fetch the TV's copy (js/games/lazy.js).
export const REV = '2026-12-06-lastlight';

export const meta = {
  id: 'spin',
  name: 'Light It Up',
  min: 2,
  max: 10,
  blurb: 'One light chase, everybody plays: call letters, call vowels and solve the puzzle first.',
  busyFlag: true,   // phones are told when the TV is busy with the letters, so Solve it greys out
};

export const PUZZLES = [
  { cat: 'Phrase', a: 'BREAK A LEG' }, { cat: 'Phrase', a: 'PIECE OF CAKE' }, { cat: 'Phrase', a: 'BETTER LATE THAN NEVER' },
  { cat: 'Phrase', a: 'THE BALL IS IN YOUR COURT' }, { cat: 'Phrase', a: 'EASY AS PIE' }, { cat: 'Phrase', a: 'HOME SWEET HOME' },
  { cat: 'Phrase', a: 'PRACTICE MAKES PERFECT' }, { cat: 'Phrase', a: 'TIME FLIES WHEN YOU\'RE HAVING FUN' },
  { cat: 'Thing', a: 'BIRTHDAY CAKE' }, { cat: 'Thing', a: 'ROLLER COASTER' }, { cat: 'Thing', a: 'REMOTE CONTROL' },
  { cat: 'Thing', a: 'GARDEN HOSE' }, { cat: 'Thing', a: 'TREASURE CHEST' }, { cat: 'Thing', a: 'HOT AIR BALLOON' },
  { cat: 'Place', a: 'GRAND CANYON' }, { cat: 'Place', a: 'STATUE OF LIBERTY' }, { cat: 'Place', a: 'NIAGARA FALLS' },
  { cat: 'Place', a: 'YELLOWSTONE NATIONAL PARK' }, { cat: 'Place', a: 'MOUNT EVEREST' }, { cat: 'Place', a: 'GREAT WALL OF CHINA' },
  { cat: 'Food & Drink', a: 'PEANUT BUTTER AND JELLY' }, { cat: 'Food & Drink', a: 'CHOCOLATE CHIP COOKIES' },
  { cat: 'Food & Drink', a: 'SPAGHETTI AND MEATBALLS' }, { cat: 'Food & Drink', a: 'HOT COCOA WITH MARSHMALLOWS' },
  { cat: 'Food & Drink', a: 'PUMPKIN PIE' }, { cat: 'Food & Drink', a: 'GRILLED CHEESE SANDWICH' },
  { cat: 'Event', a: 'THANKSGIVING DINNER' }, { cat: 'Event', a: 'FAMILY GAME NIGHT' }, { cat: 'Event', a: 'SURPRISE BIRTHDAY PARTY' },
  { cat: 'Event', a: 'FOURTH OF JULY FIREWORKS' }, { cat: 'Event', a: 'SNOWBALL FIGHT' }, { cat: 'Event', a: 'BACKYARD BARBECUE' },
  { cat: 'Fun & Games', a: 'HIDE AND SEEK' }, { cat: 'Fun & Games', a: 'MUSICAL CHAIRS' }, { cat: 'Fun & Games', a: 'TIC TAC TOE' },
  { cat: 'Fun & Games', a: 'CONNECT THE DOTS' }, { cat: 'Fun & Games', a: 'SCAVENGER HUNT' },
  { cat: 'Animal', a: 'GIANT PANDA' }, { cat: 'Animal', a: 'BALD EAGLE' }, { cat: 'Animal', a: 'GOLDEN RETRIEVER' },
  { cat: 'Phrase', a: 'ONCE IN A BLUE MOON' }, { cat: 'Phrase', a: 'THE EARLY BIRD GETS THE WORM' }, { cat: 'Phrase', a: 'ACTIONS SPEAK LOUDER THAN WORDS' },
  { cat: 'Phrase', a: 'A PENNY FOR YOUR THOUGHTS' }, { cat: 'Phrase', a: 'HIT THE NAIL ON THE HEAD' }, { cat: 'Phrase', a: 'LET THE CAT OUT OF THE BAG' },
  { cat: 'Phrase', a: 'UNDER THE WEATHER' }, { cat: 'Phrase', a: 'BARKING UP THE WRONG TREE' }, { cat: 'Phrase', a: 'WHEN PIGS FLY' },
  { cat: 'Phrase', a: 'BACK TO THE DRAWING BOARD' }, { cat: 'Phrase', a: 'THE BEST OF BOTH WORLDS' }, { cat: 'Phrase', a: 'CALL IT A DAY' },
  { cat: 'Phrase', a: 'LAUGHTER IS THE BEST MEDICINE' }, { cat: 'Phrase', a: 'TWO PEAS IN A POD' }, { cat: 'Phrase', a: 'ON CLOUD NINE' },
  { cat: 'Thing', a: 'ALARM CLOCK' }, { cat: 'Thing', a: 'WASHING MACHINE' }, { cat: 'Thing', a: 'ROCKING CHAIR' },
  { cat: 'Thing', a: 'SWISS ARMY KNIFE' }, { cat: 'Thing', a: 'PARKING METER' }, { cat: 'Thing', a: 'LAVA LAMP' },
  { cat: 'Thing', a: 'SLEEPING BAG' }, { cat: 'Thing', a: 'FIRE EXTINGUISHER' }, { cat: 'Thing', a: 'BUBBLE WRAP' },
  { cat: 'Thing', a: 'SHOPPING CART' }, { cat: 'Thing', a: 'TRAFFIC LIGHT' }, { cat: 'Thing', a: 'PIGGY BANK' },
  { cat: 'Thing', a: 'VENDING MACHINE' }, { cat: 'Thing', a: 'RUBBER DUCK' }, { cat: 'Thing', a: 'SNOW GLOBE' },
  { cat: 'Place', a: 'EIFFEL TOWER' }, { cat: 'Place', a: 'GOLDEN GATE BRIDGE' }, { cat: 'Place', a: 'TIMES SQUARE' },
  { cat: 'Place', a: 'THE NORTH POLE' }, { cat: 'Place', a: 'AMAZON RAINFOREST' }, { cat: 'Place', a: 'SAHARA DESERT' },
  { cat: 'Place', a: 'GREAT BARRIER REEF' }, { cat: 'Place', a: 'LEANING TOWER OF PISA' }, { cat: 'Place', a: 'PUBLIC LIBRARY' },
  { cat: 'Place', a: 'ROLLER SKATING RINK' },
  { cat: 'Food & Drink', a: 'MACARONI AND CHEESE' }, { cat: 'Food & Drink', a: 'BANANA SPLIT' }, { cat: 'Food & Drink', a: 'STRAWBERRY MILKSHAKE' },
  { cat: 'Food & Drink', a: 'CHICKEN NOODLE SOUP' }, { cat: 'Food & Drink', a: 'BLUEBERRY PANCAKES' }, { cat: 'Food & Drink', a: 'FRENCH TOAST' },
  { cat: 'Food & Drink', a: 'CARAMEL POPCORN' }, { cat: 'Food & Drink', a: 'FISH AND CHIPS' }, { cat: 'Food & Drink', a: 'APPLE CIDER' },
  { cat: 'Food & Drink', a: 'GARLIC BREAD' },
  { cat: 'Event', a: 'FIRST DAY OF SCHOOL' }, { cat: 'Event', a: 'HALLOWEEN COSTUME PARTY' }, { cat: 'Event', a: 'ROAD TRIP' },
  { cat: 'Event', a: 'CAMPING UNDER THE STARS' }, { cat: 'Event', a: 'TALENT SHOW' }, { cat: 'Event', a: 'NEW YEAR\'S EVE COUNTDOWN' },
  { cat: 'Event', a: 'PILLOW FIGHT' }, { cat: 'Event', a: 'MOVIE MARATHON' }, { cat: 'Event', a: 'SPELLING BEE' },
  { cat: 'Event', a: 'WEDDING RECEPTION' },
  { cat: 'Fun & Games', a: 'ROCK PAPER SCISSORS' }, { cat: 'Fun & Games', a: 'DUCK DUCK GOOSE' }, { cat: 'Fun & Games', a: 'TREASURE MAP' },
  { cat: 'Fun & Games', a: 'JIGSAW PUZZLE' }, { cat: 'Fun & Games', a: 'CAPTURE THE FLAG' }, { cat: 'Fun & Games', a: 'CROSSWORD PUZZLE' },
  { cat: 'Fun & Games', a: 'PIN THE TAIL ON THE DONKEY' }, { cat: 'Fun & Games', a: 'THREE LEGGED RACE' }, { cat: 'Fun & Games', a: 'TRUTH OR DARE' },
  { cat: 'Fun & Games', a: 'SIMON SAYS' },
  { cat: 'Animal', a: 'POLAR BEAR' }, { cat: 'Animal', a: 'SNOW LEOPARD' }, { cat: 'Animal', a: 'SEA TURTLE' },
  { cat: 'Animal', a: 'HUMMINGBIRD' }, { cat: 'Animal', a: 'BOTTLENOSE DOLPHIN' }, { cat: 'Animal', a: 'RED PANDA' },
  { cat: 'Animal', a: 'EMPEROR PENGUIN' }, { cat: 'Animal', a: 'MOUNTAIN GOAT' }, { cat: 'Animal', a: 'PRAIRIE DOG' },
  { cat: 'Animal', a: 'KILLER WHALE' },
];

// 16 wedges, clockwise from the top. 'wipe' = a big value, but a miss this turn wipes your round cash.
// 'bonus' = a flat 1,000 per letter found.
export const WEDGES = [500, 300, 900, 'bonus', 400, 600, 350, 800, 'wipe', 450, 700, 300, 550, 250, 650, 'bonus'];
const SLICE = 360 / WEDGES.length;
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const VOWEL_COST = 250, SOLVE_BONUS = 2000, WRONG_SOLVE = 500, WIPE_VALUE = 1000, BONUS_VALUE = 1000;
const ROUNDS = 3;
// Everyone plays every turn (30 Nov rebuild): one player spins, the wheel's value is for everybody, then everyone at
// once calls a consonant, buys a vowel or solves. Nobody waits for someone else's turn.
export const TIMES = { spinWait: 7000, spinning: 3600, call: 20000, reveal: 6500, roundEnd: 7000, solve: 20000, finalBet: 25000, finalLight: 3400, finalLast: 20000, finalStep: 5000 };
// Last Light (6 Dec, Tom): one last puzzle for everyone at once. Bets first (any part of your money, or up to $1,000 of
// house money), before anyone sees the category. Then the board lights one letter (every place it appears) each
// TIMES.finalLight, in a shuffled order, leaving the last LIGHT_KEEP letters dark; TIMES.finalLast more to answer.
// One answer each, typed on the phone, whenever you dare: locked in during the first third of the lights the bet pays
// ×3, the middle third ×2, after that ×1. Right adds bet × pay; wrong (or no answer) loses the bet. Answers stay
// secret until the reveal, lowest money first.
export const HOUSE_MONEY = 1000, LIGHT_KEEP = 2;
export const payAt = (lit, n) => (lit <= Math.ceil(n / 3) ? 3 : lit <= Math.ceil((2 * n) / 3) ? 2 : 1);
const payNow = f => payAt(f.lit || 1, f.seq?.length || 1);
export const halfPay = val => (val ? Math.round(val / 2 / 25) * 25 : 125);   // a vowel pays half the tile (125 with no tile)
const isFinal = s => /^final/.test(s.phase) || (s.phase === 'over' && s.fz != null);
export const maxBet = (s, pid) => Math.max(s.total[pid], HOUSE_MONEY);
// Solve it (30 Nov, Tom): anyone can hit Solve it at any time during a turn. Everything stops, the room sees what they
// type as they type it, and they have TIMES.solve to get it. Wrong (or out of time) costs WRONG_SOLVE and the turn picks
// up where it stopped; that player can't solve again until the next turn, everyone else still can.
const SOLVE_FROM = ['spin', 'spinning', 'call'];
// Money flies from each lit tile to the players who called that letter (data-coin, js/tv.js); the shell's own
// coin burst is skipped for this game.
export const OWN_COINS = true;
// The reveal goes call by call (Tom, 1 Dec: "show what each person guesses in a larger box… one by one"): a big
// callout ("Ava calls T"), then that letter's tiles light up one by one, or a red ✕ for a miss; then the next call.
export const CALL_SHOW = 1100, CALL_MISS = 2400, CALL_GAP = 250;
export function callPlan(rows, answer) {
  const groups = [];
  for (const r of rows) {
    if ((r.type === 'letter' || r.type === 'vowel') && r.letter) { const g = groups.find(x => x.letter === r.letter); if (g) { g.names.push(r.name); if (r.gain > 0) g.earners.push(r.name); continue; } groups.push({ kind: r.type, letter: r.letter, names: [r.name], earners: r.gain > 0 ? [r.name] : [], wiped: !!r.wiped }); }
    else if (r.type === 'solve') groups.push({ kind: 'solve', names: [r.name], text: r.text, right: r.right });
  }
  let t = 300;
  for (const g of groups) {
    g.start = t; g.light = t + CALL_SHOW;
    g.n = g.letter ? answer.split('').filter(c => c === g.letter).length : 0;
    t = g.light + (g.n ? g.n * LIGHT_MS : CALL_MISS - CALL_SHOW + (g.kind === 'solve' ? 600 : 0)) + CALL_GAP;
    g.end = t;
  }
  return { groups, total: t };
}
export const LIGHT_MS = 950, TURN_PAUSE = 900, TURN_MS = 650;   // the letter reveal's pace (tiles light up, then turn)
// Typing a long phrase on a phone takes a while (Tom, 30 Nov): the solve clock grows with the puzzle, about two thirds
// of a second per letter on top of the base, up to a minute.
export const solveTime = (a, base = TIMES.solve) => Math.min(60000, base + Math.round(String(a).replace(/[^A-Z]/g, '').length * 650 / 1000) * 1000);
const cleanTyped = t => String(t || '').toUpperCase().replace(/[^A-Z '&-]/g, '').replace(/\s+/g, ' ').slice(0, 60);

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const letters = a => [...new Set(a.replace(/[^A-Z]/g, '').split(''))];
const cleanSolve = t => String(t || '').toUpperCase().replace(/[^A-Z]/g, '');
const valueOf = w => (w === 'wipe' ? WIPE_VALUE : w === 'bonus' ? BONUS_VALUE : w);

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const recent = new Set(prev?.usedPuzzles || []);
  let pool = PUZZLES.map((p, i) => i).filter(i => !recent.has(i));
  const nP = opts.long ? 5 : opts.short ? 2 : ROUNDS;   // Long (5 Dec): five puzzles before the final; Short (6 Dec): two
  if (pool.length < nP) pool = PUZZLES.map((p, i) => i);
  const picks = shuffle(pool, rnd).slice(0, nP);
  const cash = {}, total = {};
  players.forEach(p => { cash[p.pid] = 0; total[p.pid] = 0; });
  const s = {
    game: 'spin',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    order: shuffle(players.map(p => p.pid), rnd),
    puzzles: picks, r: 0, turn: 0, round: 0,
    guessed: [], wedge: null, angle: 0, spinId: 0,
    picks: {}, result: null,
    cash, total,
    eventId: 0, lastEvent: null,
    usedPuzzles: [...recent, ...picks].slice(-30),
    solvedBy: [],
    solver: null, solveText: '', solveSid: 0, resume: null, noSolve: {}, missed: null, flipped: [],
  };
  startTurn(s, Date.now());
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const spinner = s => s.order[(s.turn + s.r) % s.order.length];
const puzzle = s => PUZZLES[isFinal(s) ? s.fz : s.puzzles[s.r]];
const remaining = s => letters(puzzle(s).a).filter(l => !s.guessed.includes(l));
const consonantsLeft = s => remaining(s).some(l => !VOWELS.includes(l));
const event = (s, name) => { s.eventId++; s.lastEvent = name; };
const count = (s, L) => puzzle(s).a.split('').filter(c => c === L).length;

function startTurn(s, now) {
  s.picks = {}; s.result = null; s.round++; s.noSolve = {}; s.missed = null;
  if (consonantsLeft(s)) { s.phase = 'spin'; s.wedge = null; s.deadline = now + TIMES.spinWait; }
  else { s.phase = 'call'; s.wedge = null; s.deadline = now + TIMES.call; }   // only vowels and solving are left
}
function spin(s, now, rnd, power = 0.5) {
  const i = Math.floor(rnd() * WEDGES.length);
  // The light starts where it stopped last time and runs two to three times along the row (a harder swipe, further).
  s.lightFrom = s.stop ?? 0; s.laps = 2 + Math.round(Math.max(0, Math.min(1, +power || 0)));
  s.stop = i; s.angle = (s.angle || 0) + 1;
  s.wedge = WEDGES[i]; s.spinId++; event(s, 'spin');
  s.phase = 'spinning'; s.round++; s.deadline = now + TIMES.spinning;
}
function toCall(s, now) { s.phase = 'call'; s.round++; s.deadline = now + TIMES.call; }

// Everyone's choices land at once. Exported for tests.
export function settle(s, now = Date.now()) {
  const pz = puzzle(s), rows = [], before = { ...s.cash };
  const val = s.wedge === null ? 0 : valueOf(s.wedge);
  const solvers = [];
  for (const p of s.players) {
    const c = s.picks[p.pid] || { type: 'pass' }, row = { pid: p.pid, type: c.type, letter: c.letter || '', n: 0, gain: 0 };
    if (c.type === 'letter') { row.n = count(s, c.letter); row.gain = row.n * val; if (!row.n && s.wedge === 'wipe') { row.wiped = s.cash[p.pid]; s.cash[p.pid] = 0; } }
    else if (c.type === 'vowel') { row.n = count(s, c.letter); row.gain = row.n * halfPay(val); }
    else if (c.type === 'solve') { row.right = cleanSolve(c.text) === cleanSolve(pz.a); row.text = String(c.text || '').slice(0, 40); if (row.right) solvers.push(p.pid); else row.gain = -WRONG_SOLVE; }
    s.cash[p.pid] = Math.max(0, s.cash[p.pid] + row.gain);
    rows.push(row);
  }
  for (const r of rows) if ((r.type === 'letter' || r.type === 'vowel') && r.letter && !s.guessed.includes(r.letter)) s.guessed.push(r.letter);
  s.result = { rows, solved: solvers.length > 0, before }; s.missed = null;
  if (solvers.length) { solvers.forEach(pid => (s.cash[pid] += SOLVE_BONUS)); s.solvedBy = solvers; event(s, 'solved'); }
  else event(s, rows.some(r => r.n > 0) ? 'hit' : 'miss');
  // Long enough for every new tile to light up and then turn over, before the next turn.
  const tiles = puzzle(s).a.split('').filter(c => s.result.rows.some(r => r.letter === c)).length;
  const plan = callPlan(rows.map(r => ({ ...r, name: '' })), puzzle(s).a);
  s.phase = 'reveal'; s.round++; s.revAt = now; s.deadline = now + Math.max(TIMES.reveal, plan.total + tiles * TURN_MS + TURN_PAUSE + 3000);
  return s.result;
}
function endRound(s, now) {
  s.flipped = remaining(s);   // the letters still hidden turn over on the board
  s.players.forEach(p => { s.total[p.pid] += s.cash[p.pid]; });   // everyone banks what they won this puzzle
  s.guessed = letters(puzzle(s).a);
  s.phase = 'roundEnd'; s.round++; s.deadline = now + TIMES.roundEnd;
}
function startFinal(s, now, rnd = Math.random) {
  const used = new Set([...s.puzzles, ...(s.usedPuzzles || [])]);
  let pool = PUZZLES.map((p, i) => i).filter(i => !used.has(i) && letters(PUZZLES[i].a).length >= 6);   // enough different letters for the lights to mean something
  if (!pool.length) pool = PUZZLES.map((p, i) => i).filter(i => !s.puzzles.includes(i));
  s.fz = pool[Math.floor(rnd() * pool.length)];
  s.usedPuzzles = [...(s.usedPuzzles || []), s.fz].slice(-30);
  s.players.forEach(p => (s.cash[p.pid] = 0));
  s.solvedBy = []; s.solver = null; s.missed = null; s.picks = {}; s.result = null; s.noSolve = {};
  s.final = { bet: {}, draft: {}, ans: {}, mult: {}, seq: [], lit: 0, next: 0, order: [], i: -1, done: {} };
  // The bet comes first, before anyone sees the category or the board (Tom, 1 Dec).
  s.phase = 'finalBet'; s.round++; s.deadline = now + TIMES.finalBet;
  s.guessed = [];
}
function toFinalSolve(s, now, rnd = Math.random) {
  const f = s.final; for (const p of s.players) if (f.bet[p.pid] == null && f.draft?.[p.pid] != null) f.bet[p.pid] = f.draft[p.pid];   // a bet still in the box counts
  const all = shuffle(letters(puzzle(s).a), rnd);
  f.seq = all.slice(0, Math.max(1, all.length - LIGHT_KEEP)); f.lit = 1; f.next = now + TIMES.finalLight; f.mult = {};
  s.guessed = f.seq.slice(0, 1);
  s.phase = 'finalSolve'; s.round++; s.deadline = now + f.seq.length * TIMES.finalLight + TIMES.finalLast;
}
// The next letter lights. Not a new step of the game (the host doesn't speak again): an event, for the ding.
function lightOne(s, now) {
  const f = s.final; f.lit++; f.next = now + TIMES.finalLight; s.guessed = f.seq.slice(0, f.lit); event(s, 'light');
}
function toFinalReveal(s, now) {
  const f = s.final, pz = puzzle(s);
  // Lowest money first, so the leader's bet comes last.
  f.order = [...s.players].sort((a, b) => s.total[a.pid] - s.total[b.pid]).map(p => p.pid);
  for (const pid of f.order) {
    const bet = Math.max(0, Math.min(maxBet(s, pid), Math.floor(+f.bet[pid] || 0)));
    const right = !!f.ans[pid] && cleanSolve(f.ans[pid]) === cleanSolve(pz.a);
    const mult = f.ans[pid] != null ? f.mult[pid] || 1 : 1;
    f.done[pid] = { right, bet, mult, nobet: f.bet[pid] == null, delta: right ? bet * mult : -Math.min(bet, s.total[pid]) };
  }
  f.i = 0; f.applied = 0; applyFinal(s);
  s.phase = 'finalReveal'; s.round++; s.deadline = now + TIMES.finalStep;
}
function applyFinal(s) {
  const f = s.final, pid = f.order[f.i];
  if (pid == null || f.applied > f.i) return;
  s.total[pid] = Math.max(0, s.total[pid] + f.done[pid].delta); f.applied = f.i + 1;
  if (f.done[pid].right || f.i === f.order.length - 1) { s.flipped = remaining(s); s.guessed = letters(puzzle(s).a); }
}
function finalStep(s, now) {
  const f = s.final;
  if (f.i + 1 >= f.order.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  f.i++; s.flipped = []; applyFinal(s); s.round++; s.deadline = now + TIMES.finalStep;
}
function nextRound(s, now) {
  if (s.r + 1 >= s.puzzles.length) return startFinal(s, now);
  s.r++; s.turn = 0; s.guessed = []; s.solvedBy = [];
  s.players.forEach(p => (s.cash[p.pid] = 0));
  startTurn(s, now);
}
function afterReveal(s, now) {
  if (s.result?.solved || !remaining(s).length) return endRound(s, now);
  s.turn++; startTurn(s, now);
}

function startSolve(s, pid, now) {
  if (!SOLVE_FROM.includes(s.phase) || s.noSolve[pid] || s.solver) return false;
  s.resume = { phase: s.phase, ms: Math.max(0, s.deadline - now) };
  s.solver = pid; s.solveText = ''; s.solveSid++; s.missed = null;
  s.phase = 'solving'; s.round++; s.deadline = now + solveTime(puzzle(s).a);
  return true;
}
// The solver's answer (or whatever they had typed when the clock ran out).
function finishSolve(s, text, now, timeUp = false) {
  const pid = s.solver, pz = puzzle(s), t = cleanTyped(text);
  s.solver = null;
  if (t && cleanSolve(t) === cleanSolve(pz.a)) {
    const before = { ...s.cash };
    s.cash[pid] += SOLVE_BONUS; s.solvedBy = [pid];
    s.result = { rows: [{ pid, type: 'solve', right: true, text: t, n: 0, gain: SOLVE_BONUS, letter: '' }], solved: true, before };
    s.picks = {}; s.resume = null; event(s, 'solved');
    return endRound(s, now);
  }
  s.cash[pid] = Math.max(0, s.cash[pid] - WRONG_SOLVE);
  s.noSolve[pid] = true;
  s.missed = { pid, text: t, out: timeUp || !t };
  event(s, 'solvemiss');
  // Back to where the turn stopped, with at least a few seconds on the clock.
  const r = s.resume || { phase: 'call', ms: TIMES.call }; s.resume = null;
  s.round++;
  if (r.phase === 'spinning') { s.phase = 'call'; s.deadline = now + TIMES.call; }
  else if (r.phase === 'spin') { s.phase = 'spin'; s.deadline = now + Math.max(r.ms, 5000); }
  else { s.phase = 'call'; s.deadline = now + Math.max(r.ms, 7000); if (s.players.every(p => s.picks[p.pid])) settle(s, now); }
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !P(s, pid)) return s;
  if (s.phase === 'finalBet') {
    const f = s.final;
    if (a.type === 'finalBetDraft' && f.bet[pid] == null) { (f.draft ||= {})[pid] = Math.max(0, Math.min(maxBet(s, pid), Math.floor(+a.amount || 0))); return s; }
    if (a.type === 'finalBet' && f.bet[pid] == null) f.bet[pid] = Math.max(0, Math.min(maxBet(s, pid), Math.floor(+a.amount || 0))); else return s;
    if (s.players.every(p => f.bet[p.pid] != null)) toFinalSolve(s, now, rnd);
    return s;
  }
  if (s.phase === 'finalSolve') {
    if (a.type !== 'finalAnswer' || s.final.ans[pid] != null) return s;
    s.final.ans[pid] = cleanTyped(a.text); s.final.mult[pid] = payNow(s.final);   // what the bet pays is fixed at the moment of locking in
    if (s.players.every(p => s.final.ans[p.pid] != null)) toFinalReveal(s, now);
    return s;
  }
  if (isFinal(s)) return s;
  if (a.type === 'solveStart') { startSolve(s, pid, now); return s; }
  if (s.phase === 'solving') {
    if (pid !== s.solver) return s;
    if (a.type === 'solveType') s.solveText = cleanTyped(a.text);
    else if (a.type === 'solveSubmit') finishSolve(s, a.text ?? s.solveText, now);
    return s;
  }
  // An answer sent in one go (older phones): start and finish the solve at once.
  if (a.type === 'solve') { if (cleanSolve(a.text) && startSolve(s, pid, now)) finishSolve(s, a.text, now); return s; }
  if (s.phase === 'spin' && a.type === 'spin' && pid === spinner(s)) { spin(s, now, rnd, a.power); return s; }
  if (s.phase !== 'call' || s.picks[pid]) return s;
  const L = String(a.letter || '').toUpperCase();
  if (a.type === 'letter') { if (s.wedge === null || !/^[A-Z]$/.test(L) || VOWELS.includes(L) || s.guessed.includes(L)) return s; s.picks[pid] = { type: 'letter', letter: L }; }
  else if (a.type === 'vowel') { if (!VOWELS.includes(L) || s.guessed.includes(L)) return s; s.picks[pid] = { type: 'vowel', letter: L }; }
  else if (a.type === 'pass') s.picks[pid] = { type: 'pass' };
  else return s;
  if (s.players.every(p => s.picks[p.pid])) settle(s, now);
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'spin') spin(s, now, rnd);
  else if (s.phase === 'spinning') toCall(s, now);
  else if (s.phase === 'call') settle(s, now);
  else if (s.phase === 'reveal') afterReveal(s, now);
  else if (s.phase === 'roundEnd') nextRound(s, now);
  else if (s.phase === 'solving') finishSolve(s, s.solveText, now, true);   // time's up: whatever they typed is their answer
  else if (s.phase === 'finalBet') toFinalSolve(s, now, rnd);   // a bet still in the box counts; no bet means nothing at stake
  else if (s.phase === 'finalSolve') toFinalReveal(s, now);
  else if (s.phase === 'finalReveal') finalStep(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'finalSolve' && s.final?.seq?.length && s.final.lit < s.final.seq.length && now >= s.final.next && !(s.deadline && now >= s.deadline)) { lightOne(s, now); return s; }
  return s.deadline && now >= s.deadline && s.phase !== 'over' ? hostAct(s, 'next', now, rnd) : s;
}

const wedgeWords = w => (w === 'wipe' ? 'Wipeout: 1,000 a letter, but a miss loses your round cash' : w === 'bonus' ? 'Bonus: 1,000 a letter' : `${w} a letter`);
const SOLVING_LINES = ['Hands off, everybody. We have a solver!', 'Somebody thinks they know it! Everybody else, hands off.', 'Ooh, a challenger! Let them type.', 'Brave move. Everyone, hands off.'];
// A steady scramble of the round number, so picks look random but every screen agrees.
const roll = (s, salt) => { let h = ((s.round || 0) * 0x9e3779b1 + salt * 0x85ebca6b + (s.r || 0) * 0xc2b2ae35) | 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
const pick = (pool, s) => pool[roll(s, pool.length) % pool.length];
const CALL_LINES = ['Call a letter on your phone.', 'Everybody, pick a letter.', 'Letters, please.', 'Pick a consonant. Any consonant.', 'What letter are we feeling?', 'Phones up. Pick your letter.', 'Go on, call one.'];
const HIT_LINES = ['There they are.', 'Some hits on the board.', 'Nice letters.', 'Look at that board fill up.', "Now we're getting somewhere.", 'Oh, that helps.', 'The puzzle is starting to talk.', 'Good calls, everybody.'];
const MISS_LINES = ['Ooh. Nothing. Tough turn.', 'Not a single one.', 'The board says no.', 'Nope. Nothing there.', 'Swing and a miss.'];
const WIPE_LINES = ['Wipeout! A thousand a letter. Miss, and you lose your round cash.'];
const BONUS_LINES = ['Bonus tile! A thousand a letter.', 'Bonus! Every letter is worth a thousand.'];
const RIGHT_LINES = ['Got it!', 'Nailed it!', 'That is right!', 'Yes! Right on.'], WRONG_LINES = ['Not this time.', 'Ooh. No.', 'So close.', 'Afraid not.'];
export function narration(s) {
  if (s.phase === 'solving') return pick(SOLVING_LINES, s);
  if (s.phase === 'finalBet') return 'Time for Last Light! First, make your bet, before you see the puzzle.';   // was "The final round!" (6 Dec, Tom: match the name on screen)
  if (s.phase === 'finalSolve') return 'Here is the puzzle. The board lights itself, one letter at a time. Lock in your answer when you dare. The sooner you do, the more your bet pays.';
  if (s.phase === 'finalReveal') { const f = s.final, d = f.done[f.order[f.i]]; const verdict = pick(d.right ? RIGHT_LINES : WRONG_LINES, s); return f.i === 0 ? `Let's see how you did. ${verdict}` : verdict; }
  if ((s.phase === 'call' || s.phase === 'spin') && s.missed) return s.missed.out ? "Time's up! It's still anyone's puzzle." : "Not quite! It's still anyone's puzzle.";
  if (s.phase === 'spin' && s.turn === 0) return s.r === 0 ? `Welcome to Light It Up! Everyone plays every turn. The category is ${puzzle(s).cat}.` : `Puzzle ${s.r + 1}. The category is ${puzzle(s).cat}.`;
  // The host talks less and mixes it up (Tom, 30 Nov: lines came too close together and repeated): the letter prompt
  // on a puzzle's first turn and about one turn in four, reveal lines for a miss or a big turn and now and then
  // otherwise, each picked from a bigger pool.
  if (s.phase === 'call') {
    if (s.wedge === 'wipe') return pick(WIPE_LINES, s); if (s.wedge === 'bonus') return pick(BONUS_LINES, s);
    if (s.wedge === null) return 'Every consonant is up.';
    return s.turn === 0 || roll(s, 1) % 4 === 0 ? pick(CALL_LINES, s) : '';
  }
  if (s.phase === 'reveal') {
    if (s.result.solved) return `${s.solvedBy.map(p => nameOf(s, p)).join(' and ')} solved it!`;
    const hits = s.result.rows.filter(r => r.type === 'letter' || r.type === 'vowel').reduce((n, r) => Math.max(n, r.n || 0), 0);
    if (!hits) return roll(s, 2) % 10 < 7 ? pick(MISS_LINES, s) : '';
    return hits >= 3 || roll(s, 3) % 10 < 4 ? pick(HIT_LINES, s) : '';
  }
  if (s.phase === 'roundEnd') return s.solvedBy.length ? pick(['Everybody banks what they won.', 'Cash it in, everybody.', 'And that money is yours to keep.'], s) : 'The board is full. Everybody banks.';
  if (s.phase === 'over') return `${nameOf(s, winner(s))} wins Light It Up!`;
  return '';
}
const winner = s => [...s.players].sort((a, b) => s.total[b.pid] - s.total[a.pid])[0].pid;

export function cue(s) {
  if (s.phase === 'finalBet') return { sound: 'fanfare', wait: 1400, title: 'Last Light', sub: 'Bet first. Then the board lights itself.', tone: 'dawn' };
  if (s.phase === 'finalSolve') return { sound: 'drumroll', wait: 900 };
  if (s.phase === 'finalReveal') { const f = s.final, d = f.done[f.order[f.i]]; return { sound: d.right ? 'win' : 'lose', wait: 1200, ...(d.right ? { flash: 'gold', flashAt: 900 } : {}) }; }
  if (s.phase === 'solving') return { sound: 'buzzer', wait: 700, flash: 'gold' };
  if ((s.phase === 'call' || s.phase === 'spin') && s.missed) return { sound: 'lose', wait: 500 };
  // The letter prompt can come while the host is still reading the category (a quick spin): it waits for him.
  if (s.phase === 'call') return { waitTurn: true };
  if (s.phase === 'spin' && s.turn === 0) return { sound: 'join', wait: 800, title: s.r === 0 ? 'Light It Up' : `Puzzle ${s.r + 1}`, sub: puzzle(s).cat };
  if (s.phase === 'reveal') return { sound: s.result.solved ? 'win' : s.result.rows.some(r => r.n > 0) ? 'safe' : 'lose', wait: 600, waitTurn: !s.result.solved };
  if (s.phase === 'roundEnd') return { sound: 'win', wait: 1200, fx: 'confetti' };
  if (s.phase === 'over') return { sound: 'win', wait: 1600, title: 'Game Over', sub: `${nameOf(s, winner(s))} wins!`, tone: 'dawn', fx: 'confetti' };
  return null;
}
// While someone solves, the TV switches to the tense music and the clock ticks every second.
// The standings come up after every puzzle (Tom, 30 Nov), not only now and then.
export const standingsNow = s => s?.phase === 'roundEnd';
export const tense = s => s?.phase === 'solving' || s?.phase === 'finalSolve';
export function cueEvent(s) {
  if (s.lastEvent === 'spin' && s.phase === 'spinning') return { id: s.eventId, sound: 'whoosh', say: '', delay: 0 };   // the peg clicks carry the spin
  if (s.lastEvent === 'light' && s.phase === 'finalSolve') return { id: s.eventId, sound: 'ding', say: '', delay: 0 };   // each letter that lights
  return null;
}

// Bots call common letters, buy a vowel now and then, and solve once most of the board is showing.
const FREQ = 'TNSRHLDCMGPBFYWKVXJQZ';
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'finalBet') return v.myBet == null ? { type: 'finalBet', amount: Math.floor(v.maxBet * [0, 0.25, 0.5, 1][Math.floor(rnd() * 4)]) } : null;
  // Bots are asked about once a second: now and then one dares early, most wait for more of the board.
  if (v.phase === 'finalSolve') return v.myAnswer == null && (v.allLit || rnd() < (v.shown > 0.5 ? 0.3 : 0.05)) ? { type: 'finalAnswer', text: rnd() < 0.15 + v.shown ? v._a : 'NO IDEA' } : null;
  if (v.phase === 'spin' && v.mySpin) return { type: 'spin' };
  if (v.phase === 'solving') {
    if (!v.mySolve) return null;
    // Bots type a few letters a second, so the room watches it appear; now and then they get it wrong.
    const want = v._wrong ? v._a.split(' ').reverse().join(' ') + (v._a.includes(' ') ? '' : 'S') : v._a;
    return v._typed.length < want.length ? { type: 'solveType', text: want.slice(0, v._typed.length + 4), _now: true } : { type: 'solveSubmit', text: want, _now: true };
  }
  if (SOLVE_FROM.includes(v.phase) && !v.noSolve && !v.missed && v.shown >= 0.6 && rnd() < 0.2 + v.shown / 3) return { type: 'solveStart' };
  if (v.phase !== 'call' || v.picked) return null;
  const vowel = 'EAOIU'.split('').find(l => !v.guessed.includes(l));
  if (vowel && (rnd() < 0.2 || v.wedge === null)) return { type: 'vowel', letter: vowel };
  if (v.wedge !== null) { const open = FREQ.split('').filter(l => !v.guessed.includes(l)); if (open.length) return { type: 'letter', letter: open[Math.min(open.length - 1, Math.floor(rnd() * 4))] }; }
  return v.shown >= 0.4 && !v.noSolve && !v.missed ? { type: 'solveStart' } : { type: 'pass' };
}

// ---------- views ----------
function rows(text, max = 13) {
  const out = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && (line + ' ' + w).length > max) { out.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}

export function tvView(s, now = Date.now()) {
  const pz = puzzle(s), fresh = s.phase === 'reveal' ? s.result.rows.map(r => r.letter).filter(Boolean) : s.phase === 'roundEnd' ? s.flipped || [] : s.phase === 'finalSolve' && s.final?.seq ? s.final.seq.slice(s.final.lit - 1, s.final.lit) : [];
  const show = c => !/[A-Z]/.test(c) || (s.guessed.includes(c) && s.phase !== 'finalBet');   // the board stays dark while the final bets go in
  const v = {
    phase: s.phase, round: s.r + 1, rounds: s.puzzles.length, cat: s.phase === 'finalBet' ? 'Last Light' : pz.cat, turn: s.turn,
    rows: rows(pz.a).map(line => line.split('').map(c => ({ c: show(c) ? c : '', blank: c === ' ', hidden: !show(c), fresh: fresh.includes(c) }))),
    guessed: s.guessed, spinner: nameOf(s, spinner(s)), wedge: s.wedge, angle: s.angle, spinId: s.spinId, stop: s.stop ?? null, lightFrom: s.lightFrom ?? 0, laps: s.laps || 2,
    spinning: s.phase === 'spinning', left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    board: (() => { const banked = s.phase === 'roundEnd' || s.phase === 'over', was = s.phase === 'reveal' && s.result?.before ? s.result.before : s.cash, ord = pid => s.total[pid] + (banked ? 0 : was[pid] ?? 0);   // in a reveal the row keeps its order and shows what each had, until the letters are done
      return [...s.players].sort((a, b) => ord(b.pid) - ord(a.pid)).map(p => ({ name: p.name, cash: banked ? 0 : s.cash[p.pid], was: banked ? 0 : was[p.pid] ?? 0, total: s.total[p.pid] + (banked ? 0 : s.cash[p.pid]) })); })(),   // total = banked + this puzzle, so a score never seems to drop to zero between puzzles
    locked: s.players.map(p => ({ name: p.name, done: !!s.picks[p.pid] })),
    solvedBy: s.solvedBy.map(p => nameOf(s, p)),
    answer: s.phase === 'roundEnd' || s.phase === 'over' ? pz.a : null,
    winner: s.phase === 'over' ? nameOf(s, winner(s)) : null,
    final: s.final && isFinal(s) ? {
      pays: s.phase === 'finalSolve' ? payNow(s.final) : 0, lit: s.final.lit || 0, of: s.final.seq?.length || 0,
      locked: s.players.map(p => ({ name: p.name, done: s.phase === 'finalBet' ? s.final.bet[p.pid] != null : s.final.ans[p.pid] != null, mult: s.phase === 'finalSolve' && s.final.ans[p.pid] != null ? s.final.mult[p.pid] || 1 : 0 })),
      shown: s.phase === 'finalReveal' || s.phase === 'over' ? s.final.order.slice(0, s.final.i + 1).map(pid => ({ name: nameOf(s, pid), ans: s.final.ans[pid] || '', ...s.final.done[pid], total: s.total[pid] })) : [],
    } : null,
    // Money so far (banked plus this puzzle's), for the shared standings screen and the podium.
    scores: s.players.map(p => { const n = s.total[p.pid] + (s.phase === 'roundEnd' || s.phase === 'over' ? 0 : s.cash[p.pid]); return { name: p.name, score: n, label: money(n) }; }).sort((a, b) => b.score - a.score),
    solver: s.solver ? nameOf(s, s.solver) : null, solveText: s.phase === 'solving' ? s.solveText : '',
    missed: s.missed ? { name: nameOf(s, s.missed.pid), text: s.missed.text, out: s.missed.out } : null,
  };
  if (s.phase === 'reveal') v.revAt = s.revAt || 0;
  if (s.phase === 'reveal') v.rows2 = s.result.rows.map(r => ({ name: nameOf(s, r.pid), type: r.type, letter: r.letter, n: r.n, gain: r.gain, right: r.right, text: r.text, wiped: r.wiped }));
  return v;
}

export function phoneView(s, pid, now = Date.now()) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const pz = puzzle(s), all = pz.a.replace(/[^A-Z]/g, '');
  const v = {
    phase: s.phase, cat: pz.cat, mySpin: spinner(s) === pid, spinner: nameOf(s, spinner(s)), wedge: s.wedge,
    guessed: s.guessed, cash: s.cash[pid], total: s.total[pid], picked: s.picks[pid] || null,
    pattern: pz.a.split('').map(c => (/[A-Z]/.test(c) && !s.guessed.includes(c) ? '_' : c)).join(''),
    shown: all.length ? all.split('').filter(c => s.guessed.includes(c)).length / all.length : 0,
    canCall: s.wedge !== null && consonantsLeft(s), vowelsLeft: VOWELS.some(l => !s.guessed.includes(l)),
    noSolve: !!s.noSolve?.[pid], ends: ['spin', 'call', 'solving', 'finalBet', 'finalSolve'].includes(s.phase) ? s.deadline : 0,
    missed: s.missed ? { name: nameOf(s, s.missed.pid), text: s.missed.text, out: s.missed.out, mine: s.missed.pid === pid } : null,
  };
  // While someone solves, the solver's own view stays still (so their typing box isn't redrawn under them); everyone
  // else's view carries the letters as they're typed.
  if (isFinal(s) && s.final) {
    const f = s.final;
    v.myBet = f.bet[pid] ?? null; v.maxBet = maxBet(s, pid); v.myAnswer = f.ans[pid] ?? null;
    v.topOther = Math.max(0, ...s.players.filter(p => p.pid !== pid).map(p => s.total[p.pid]));   // for the cover / pass bet buttons
    if (s.phase === 'finalSolve') { v.pays = payNow(f); v.myMult = f.ans[pid] != null ? f.mult[pid] || 1 : 0; v.allLit = f.lit >= f.seq.length; }
    if (s.phase === 'finalBet') { v.pattern = ''; v.shown = 0; v.cat = 'Last Light'; }   // nothing of the puzzle before the bets are in
    if (s.phase === 'finalReveal' || s.phase === 'over') { const at = f.order.indexOf(pid); if (at >= 0 && at <= f.i) v.myResult = f.done[pid]; }
    v.r = s.r;
  }
  if (s.phase === 'solving') { v.sid = s.solveSid; v.mySolve = s.solver === pid; v.solver = nameOf(s, s.solver); if (!v.mySolve) v.text = s.solveText; }
  if (String(pid).startsWith('bot-')) { v._a = pz.a; if (s.phase === 'solving' && v.mySolve) { v._typed = s.solveText; v._wrong = (s.solveSid * 7 + s.puzzles[s.r] * 3) % 5 === 0; } }
  if (s.phase === 'reveal') { const r = s.result.rows.find(x => x.pid === pid); v.mine = r; v.solvedBy = s.solvedBy.map(p => nameOf(s, p)); }
  if (s.phase === 'roundEnd') { v.answer = pz.a; v.solvedBy = s.solvedBy.map(p => nameOf(s, p)); }
  if (s.phase === 'over') { v.won = winner(s) === pid; v.winner = nameOf(s, winner(s)); }
  return v;
}

// ---------- wheel drawing ----------
// The wheel is the game's centerpiece (30 Nov redraw): shaded wedges, a gold rim with chasing bulbs, pegs between the
// wedges, and big values. The pointer flap and the hub sit outside the turning part, so they stay upright; the hub
// shows the value the wheel landed on.
const SHADES = [['#ff6b5e', '#b8261c'], ['#ffe08a', '#d99a1e'], ['#9be8c6', '#3f9e78'], ['#c3ceff', '#6b7fe0'],
  ['#ffa95c', '#d0600a'], ['#dca6ff', '#8f3fd1'], ['#7fdcff', '#1b8fbf'], ['#fff4d6', '#d9c38c']];
function wheelSvg(size = 300, id = 'w', hi = null) {
  const R = 138, wedges = WEDGES.map((w, i) => {
    const a0 = (i * SLICE - 90) * Math.PI / 180, a1 = ((i + 1) * SLICE - 90) * Math.PI / 180;
    const d = `M0 0L${(R * Math.cos(a0)).toFixed(1)} ${(R * Math.sin(a0)).toFixed(1)}A${R} ${R} 0 0 1 ${(R * Math.cos(a1)).toFixed(1)} ${(R * Math.sin(a1)).toFixed(1)}Z`;
    const fill = w === 'wipe' ? `url(#${id}wipe)` : w === 'bonus' ? `url(#${id}gold)` : `url(#${id}c${i % SHADES.length})`;
    const mid = (i + 0.5) * SLICE, dark = w === 'wipe';
    const label = w === 'wipe' ? `<tspan font-size="13" letter-spacing="1">WIPEOUT</tspan>` : w === 'bonus' ? `<tspan font-size="14">★ BONUS</tspan>` : `<tspan font-size="12" dy="-1">$</tspan><tspan font-size="22" dy="1">${w}</tspan>`;
    return `<path d="${d}" fill="${fill}" stroke="#f6d27a" stroke-width="1.6"${i === hi ? ' class="hiw"' : ''}/>
      <text transform="rotate(${mid}) translate(0 -${R - 12}) rotate(90)" text-anchor="start" dominant-baseline="middle" font-weight="900" fill="${dark ? '#fff' : '#1b1b2f'}" font-family="Rubik,Outfit,sans-serif" stroke="${dark ? '#000' : '#ffffffaa'}" stroke-width="${dark ? 0 : 0.6}" paint-order="stroke">${label}</text>`;
  }).join('');
  const pegs = WEDGES.map((_, i) => { const a = (i * SLICE - 90) * Math.PI / 180; return `<circle cx="${(R * Math.cos(a)).toFixed(1)}" cy="${(R * Math.sin(a)).toFixed(1)}" r="3.6" fill="url(#${id}peg)" stroke="#6b4a0e" stroke-width=".8"/>`; }).join('');
  const bulbs = Array.from({ length: 32 }, (_, i) => { const a = (i * 360 / 32 - 90) * Math.PI / 180; return `<circle class="bulb b${i % 2}" cx="${(149 * Math.cos(a)).toFixed(1)}" cy="${(149 * Math.sin(a)).toFixed(1)}" r="3.2"/>`; }).join('');
  const grads = SHADES.map(([lt, dk], i) => `<radialGradient id="${id}c${i}" cx="0" cy="0" r="${R}" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="${dk}"/><stop offset=".75" stop-color="${lt}"/><stop offset="1" stop-color="${dk}"/></radialGradient>`).join('');
  return `<svg viewBox="-160 -160 320 320" width="${size}" height="${size}" aria-hidden="true"><defs>${grads}
    <radialGradient id="${id}wipe" cx="0" cy="0" r="${R}" gradientUnits="userSpaceOnUse"><stop offset=".2" stop-color="#000"/><stop offset=".8" stop-color="#3a3a46"/><stop offset="1" stop-color="#0b0b10"/></radialGradient>
    <radialGradient id="${id}gold" cx="0" cy="0" r="${R}" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="#b07a12"/><stop offset=".7" stop-color="#ffe9a3"/><stop offset=".85" stop-color="#ffd35a"/><stop offset="1" stop-color="#a86f0c"/></radialGradient>
    <linearGradient id="${id}rim" x1="0" y1="-160" x2="0" y2="160" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe8a0"/><stop offset=".45" stop-color="#c98a1a"/><stop offset=".55" stop-color="#e9b44c"/><stop offset="1" stop-color="#7a4f08"/></linearGradient>
    <radialGradient id="${id}peg" cx="-.3" cy="-.3" r="1"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#c08a20"/></radialGradient></defs>
    <circle r="158" fill="url(#${id}rim)"/><circle r="141" fill="#2a1a05"/>${wedges}${pegs}${bulbs}</svg>`;
}
const hubText = w => (w === null || w === undefined ? '<b>SPIN</b>' : w === 'wipe' ? '<b>WIPE</b><small>OUT</small>' : w === 'bonus' ? '<small>BONUS</small><b>$1,000</b>' : `<b>$${w}</b>`);
const underPointer = angle => { const r = ((angle % 360) + 360) % 360; return Math.floor(((360 - r) % 360) / SLICE) % WEDGES.length; };
// A click each time a peg passes the pointer, following the wheel's own slow-down (the CSS curve
// cubic-bezier(.12,.7,.18,1) over 3.4 s). Clicks closer than 40 ms are dropped, so the start is a fast rattle rather
// than a buzz, and the last few are slow and loud, like a real wheel. Scheduled once per spin.
let tickedSpin = -1;
const bez = (u, a, b) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
export function pegTimes(from, to, ms = 3400) {
  const out = []; let last = Math.floor(from / SLICE), lastT = -1;
  for (let k = 1; k <= 2000; k++) {
    const u = k / 2000, t = bez(u, 0.12, 0.18) * ms, ang = from + (to - from) * bez(u, 0.7, 1), peg = Math.floor(ang / SLICE);
    if (peg !== last) { last = peg; if (t - lastT >= 40) { out.push(t); lastT = t; } }
  }
  return out;
}
function tickPegs(v) {
  if (!v.spinning || v.spinId === tickedSpin) return;
  tickedSpin = v.spinId;
  const times = pegTimes(v.angle - 1800, v.angle), n = times.length;
  import('../sfx.js').then(m => times.forEach((t, i) => { const late = i / n; m.note(1900 - late * 500, 0.025, t / 1000, 'square', 0.05 + late * 0.09); m.note(180, 0.04, t / 1000, 'triangle', 0.06 + late * 0.12); })).catch(() => {});
}
// The whole wheel, as the TV and the spinner's phone show it.
function wheelHtml(v, mini = false) {
  const landed = !v.spinning && v.wedge !== null && v.wedge !== undefined && v.angle;
  return `<div class="wheelwrap ${mini ? 'mini' : ''} ${v.spinning ? 'spinning' : ''} ${landed ? 'landed' : ''} ${v.wedge === 'wipe' && landed ? 'wiped' : ''}">
    <div class="wheel ${v.spinning ? 'spinning' : ''}" style="--to:${v.angle || 0}deg;--from:${(v.angle || 0) - 1800}deg">${wheelSvg(300, mini ? 'm' : 'w', landed ? underPointer(v.angle) : null)}</div>
    <div class="wgloss"></div><div class="whub" data-k="${landed ? v.spinId : 'idle'}">${landed ? hubText(v.wedge) : hubText(null)}</div>
    <svg class="pointer" viewBox="0 0 40 52" aria-hidden="true"><path d="M20 50 L5 14 A16 16 0 1 1 35 14 Z" fill="#e2483d" stroke="#fff4e0" stroke-width="3"/><circle cx="20" cy="16" r="6" fill="#fff4e0"/></svg></div>`;
}

// ---------- the light chase (5 Dec, replaces the wheel) ----------
// Sixteen value tiles in a loop (down the left column, up the right). The light starts where it last stopped, runs
// round `laps` times and slows to a stop. Only one tile is lit at a time (smooth on a slow TV).
const CHASE_MS = 3300;
export function chaseSteps(from, stop, laps, n = WEDGES.length, ms = CHASE_MS) {
  const total = laps * n + ((stop - from + n) % n), out = [];
  for (let k = 1; k <= total; k++) out.push({ i: (from + k) % n, t: Math.round(ms * (1 - Math.pow(1 - k / total, 1 / 2.6))) });
  return out;
}
let chasedSpin = -1, chaseAt = null, chaseTimers = [];
const tileLabel = w => (w === 'wipe' ? 'WIPEOUT' : w === 'bonus' ? 'BONUS' : `$${w}`);
function chaseHtml(v, mini = false) {
  const lit = v.spinning ? chaseAt : v.stop, landed = !v.spinning && v.stop !== null && v.stop !== undefined && v.wedge !== null;
  return `<div class="chase ${mini ? 'mini' : ''} ${landed ? 'landed' : ''}">${WEDGES.map((w, i) => `<div class="ct ${w === 'wipe' ? 'wipe' : w === 'bonus' ? 'bonus' : ''} ${i === lit ? 'lit' : ''}" data-i="${i}" style="grid-column:${i < 8 ? 1 : 2};grid-row:${i < 8 ? i + 1 : 16 - i}"><span>${tileLabel(w)}</span></div>`).join('')}<div class="chub" data-k="${landed ? v.spinId : 'idle'}">${landed ? hubText(v.wedge) : '<b>READY</b>'}</div></div>`;
}
function runChase(v) {
  if (!v.spinning) { if (chaseTimers.length) { chaseTimers.forEach(clearTimeout); chaseTimers = []; chasedSpin = -1; } chaseAt = null; return; }
  if (v.spinId === chasedSpin || v.stop === null) return;
  chasedSpin = v.spinId; chaseTimers.forEach(clearTimeout); chaseTimers = [];
  const steps = chaseSteps(v.lightFrom || 0, v.stop, v.laps || 2), n = steps.length;
  const light = i => { chaseAt = i; document.querySelectorAll('.chase .ct.lit').forEach(t => t.classList.remove('lit')); document.querySelector(`.chase .ct[data-i="${i}"]`)?.classList.add('lit'); };
  // One frame loop instead of a timer per step (Tom, 6 Dec: the light was glitchy now and then on the onn box): timers
  // that fire late on a busy TV bunch up and the light stutters or jumps back; the loop always shows where the light
  // should be by now, so a slow frame only skips a tile.
  const t0 = performance.now(), id = v.spinId; let at = -1;
  const frame = () => { if (chasedSpin !== id) return; const el = performance.now() - t0; let k = at; while (k + 1 < n && steps[k + 1].t <= el) k++; if (k !== at) { at = k; light(steps[k].i); } if (k + 1 < n) requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  chaseTimers.push(setTimeout(() => {}, 0));   // marks a chase as running, for the clean-up above
  import('../sfx.js').then(m => { if (!m.sfx?.on && m.sfx) return; let lastT = -99; steps.forEach((st, k) => { if (st.t - lastT < 45) return; lastT = st.t; const late = k / n; m.note(1500 - late * 400, 0.03, st.t / 1000, 'square', 0.04 + late * 0.08); }); }).catch(() => {});
}

// ---------- renderers ----------
const money = n => (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString();
const clockTxt = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const tvClock = v => `<span class="clock spclock">${clockTxt(v.left)}</span>`;   // the TV shell ticks it and runs the bar
const missLine = (m, mine) => !m ? '' : `<p class="solvemiss">${m.out ? `⏱ ${mine ? 'You ran' : `${esc(m.name)} ran`} out of time` : `✗ “${esc(m.text)}” is not it`}${mine ? ' (−$500)' : ''}. Still anyone's puzzle!</p>`;
const wedgeLabel = w => (w === 'wipe' ? 'WIPEOUT · $1,000' : w === 'bonus' ? 'BONUS · $1,000' : money(w));

export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  // New letters turn over like the TV show: each matching tile lights up blue in reading order with a ding, then
  // turns to show its letter (Tom, 30 Nov). A full board at the end of a puzzle turns over quickly, without dings.
  // Like the show (Tom: it was far too fast): every matching tile lights up blue with a ding, about a second apart,
  // they all stay lit, then after a beat they turn over one by one.
  // Every delay counts from the moment the reveal began (flags 128/129, 5 Dec): a redraw part-way through (someone
  // reacts, a phone drops) carries on from where it was instead of hiding the call cards or replaying the letters.
  const gone = v.phase === 'reveal' && !v.fresh && v.revAt ? Math.max(0, Math.min(120000, Date.now() - v.revAt)) : 0;
  const quick = v.phase !== 'reveal', n = v.rows.flat().filter(t => t.fresh && !t.hidden).length;
  const plan = !quick && v.rows2 ? callPlan(v.rows2, v.rows.flat().map(t => t.c || '?').join('')) : null, seen = {};
  let k = 0;
  const tile = t => { const lit = t.fresh && !t.hidden, i = lit ? k++ : 0;
    const g = plan && lit ? plan.groups.find(x => x.letter === t.c) : null, j = g ? (seen[t.c] = (seen[t.c] ?? -1) + 1) : 0;
    const d = quick ? i * 90 : g ? g.light + j * LIGHT_MS : i * LIGHT_MS, f = (plan ? plan.total : n * LIGHT_MS) + TURN_PAUSE + i * TURN_MS;
    const earners = g ? g.earners : [];   // money flies from the tile to them (js/tv.js)
    return `<div class="ptile ${t.blank ? 'sp' : ''} ${t.hidden ? 'hid' : 'on'} ${lit ? (quick ? 'flip' : 'lite') : ''}" ${lit ? `style="--d:${d - gone}ms;--f:${f - gone}ms" ${quick ? '' : `data-ding="${d + 100}"`}` : ''}${earners.length ? ` data-coin="${esc(earners.join('|'))}" data-coinat="${f + 450}"` : ''}>${esc(t.c)}</div>`; };
  // Money moves after the letters are seen (Tom, 6 Dec: the coins flew and the totals still said $0 while the tiles
  // were blue, then the tiles turned and only then the money went up). Each tile turns over, then its money flies;
  // the chips change once the last coin has landed.
  const doneAt = plan ? plan.total + TURN_PAUSE + Math.max(0, n - 1) * TURN_MS + 600 + 900 : 0;
  const boardHtml = `<div class="pboard" data-owntime data-dingkey="${v.phase}-${v.round}-${v.turn ?? ''}"${doneAt ? ` data-scorewait="${doneAt}"` : ''}>${v.rows.map(r => `<div class="prow">${r.map(tile).join('')}</div>`).join('')}</div>`;
  const used = `<div class="used">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<span class="${v.guessed.includes(l) ? 'x' : ''} ${'AEIOU'.includes(l) ? 'vw' : ''}">${l}</span>`).join('')}</div>`;
  // Each chip: total money (banked plus this puzzle) and, under it, this puzzle's money on its own (flag 130). In a
  // reveal the puzzle line shows what the player had and swaps to the new amount when the letters are done.
  const live = !v.final && !['roundEnd', 'over'].includes(v.phase);
  const pz = p => !live ? '' : p.was !== p.cash && doneAt ? `<i class="spz swap" data-owntime style="--sw:${doneAt - gone}ms"><u>${money(p.was)}</u><u>${money(p.cash)}</u></i>` : `<i class="spz"><u>${money(p.cash)}</u></i>`;
  const scores = `<div class="scores${live ? ' two' : ''}"><h3>${v.final ? 'Last Light' : `Puzzle ${v.round} of ${v.rounds}`}</h3>${v.board.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${money(p.total)}</b>${pz(p)}</div>`).join('')}<p class="muted small">${live ? 'Big: total money<br>Small: this puzzle' : 'Total money'}</p></div>`;
  const wheel = chaseHtml(v); runChase(v);
  const chips = `<div class="roster">${v.locked.map(p => `<div class="chip ${p.done ? '' : 'waiting'}" ${p.done ? `data-pop="s${v.round}-${v.turn}-${esc(p.name)}"` : ''}>${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>`;
  let side = '';
  const miss = v.missed ? missLine(v.missed).replace('is not it', `is not it. ${esc(v.missed.name)} pays $500`) : '';
  if (v.phase === 'spin') side = `${miss}<h2>${esc(v.spinner)} spins ${tvClock(v)}</h2><p class="say">Swipe sideways on your phone to send the light. Wherever it stops, everybody plays for it. Know it already? Hit Solve it!</p><button class="btn ghost" data-host="next">Send it for them</button>`;
  if (v.phase === 'spinning') side = `<h2>${esc(v.spinner)} spins…</h2>`;
  if (v.phase === 'call') side = `${v.wedge !== null ? `<p class="spinval">${wedgeLabel(v.wedge)}${v.wedge === 'wipe' ? '<small>a miss loses your round cash</small>' : '<small>per letter</small>'}</p>` : '<p class="spinval">Vowels or solve</p>'}${miss}<p class="say">Everyone: call a consonant or a vowel (free, half pay), or hit Solve it, on your phone. ${tvClock(v)}</p>${chips}<button class="btn ghost" data-host="next">Reveal now</button>`;
  // Each player's line under the board appears as their own call is settled, not all at the start (flag 128).
  const shownAt = r => { const g = plan?.groups.find(x => (r.type === 'solve' ? x.kind === 'solve' && x.names.includes(r.name) : x.letter && x.letter === r.letter)); return g ? g.light + (g.n ? g.n * LIGHT_MS : 500) : 0; };
  // One big card per player under the board (Tom, 6 Dec: the list of rows was weak and small; he picked cards): the
  // letter they called in a tile, how many were found, and the money in gold. A miss or a wipeout is red.
  const callCard = r => { const good = r.gain > 0 || r.right, bad = r.gain < 0 || r.wiped || ((r.type === 'letter' || r.type === 'vowel') && !r.n) || (r.type === 'solve' && !r.right);
    const big = r.type === 'letter' || r.type === 'vowel' ? `<i class="sprl">${esc(r.letter)}</i>` : r.type === 'solve' ? `<i class="sprl sprs">💡</i>` : '<i class="sprl sprp">–</i>';
    const what = r.type === 'letter' || r.type === 'vowel' ? (r.n ? `${r.n} found` : `No ${esc(r.letter)}`) : r.type === 'solve' ? (r.right ? 'Solved it!' : `“${esc(r.text)}”`) : 'Passed';
    const pay = r.right ? '+$2,000' : r.wiped ? 'Wiped out' : r.gain ? (r.gain > 0 ? '+' : '') + money(r.gain) : r.type === 'solve' || r.type === 'pass' ? '' : '$0';
    return `<div style="--rv:${shownAt(r) - gone}ms" class="spr late ${good ? 'good' : bad ? 'bad' : ''}"><b>${esc(r.name)}</b>${big}<span>${what}</span><em>${pay}</em></div>`; };
  if (v.phase === 'reveal') side = `<div class="spinres n${Math.min(8, v.rows2.length)}" data-owntime>${v.rows2.map(callCard).join('')}</div><button class="btn ghost" data-host="next">Next</button>`;
  if (v.phase === 'roundEnd') side = `<h2 class="win">${v.solvedBy.length ? `${esc(v.solvedBy.join(' & '))} solved it!` : 'Board complete!'}</h2><p class="say">Everybody banks what they won.</p><button class="btn" data-host="next">Next puzzle</button>`;
  let h = `<p class="cat">${esc(v.cat)}</p>${boardHtml}`;
  if (plan) h += `<div class="scalls" data-owntime data-dingkey2="${v.round}">${plan.groups.map(g => `<div class="scall ${g.kind === 'solve' ? (g.right ? 'hit' : 'miss') : g.n ? 'hit' : 'miss'}" style="--t:${g.start - gone}ms;--e:${g.end - gone}ms;--x:${g.light - gone}ms" ${g.kind === 'solve' || !g.n ? `data-sfx="buzzer" data-sfxat="${g.light}"` : ''} data-sfx2="whoosh" data-sfxat2="${g.start}"><small>${esc(g.names.join(' & '))}</small><b>${g.kind === 'solve' ? `“${esc(g.text || '…')}”` : `calls <em>${g.letter}</em>`}</b><span class="scres">${g.kind === 'solve' ? (g.right ? 'SOLVED!' : '✕') : g.n ? `${g.n} found!` : `✕ No ${g.letter}`}</span></div>`).join('')}</div>`;
  // Someone hit Solve it: everything stops and the room watches them type.
  const fchips = v.final ? `<div class="roster">${v.final.locked.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? (p.mult ? ` <b class="xmult">×${p.mult}</b>` : ' ✓') : ''}</div>`).join('')}</div>` : '';
  // What a bet pays right now: three steps, the live one lit. It only changes when a letter lights, so the screen is not redrawn for it.
  const payBar = n => `<div class="paybar" data-k="pay${n}">${[3, 2, 1].map(m => `<span class="${m === n ? 'on' : m > n ? 'gone' : ''}">×${m}</span>`).join('')}</div>`;
  if (v.phase === 'finalBet') h = `<div class="finalbox"><h2>Last Light</h2><p class="say">Bet first, before you see the puzzle. On your phone: any part of your money, or up to $1,000 of house money. Then the board lights itself: the sooner you answer, the more a right answer pays. Wrong loses the bet. ${tvClock(v)}</p>${fchips}<button class="btn ghost" data-host="next">Start now</button></div>`;
  else if (v.phase === 'finalSolve') h += `<div class="finalbox"><h2>Answer when you dare</h2>${payBar(v.final.pays)}<p class="say">The board lights one letter at a time. A right answer pays your bet <b>×${v.final.pays}</b> right now. One try each, on your phone. ${tvClock(v)}</p><button class="btn ghost" data-host="next">Time's up</button></div><div class="finfo">${fchips}</div>`;
  else if (v.phase === 'finalReveal') {
    const cur = v.final.shown[v.final.shown.length - 1], past = v.final.shown.slice(0, -1);
    h += `<div class="finalbox"><div class="frev ${cur.right ? 'good' : 'bad'}" data-k="${esc(cur.name)}"><p class="fwho">${esc(cur.name)}${cur.ans && cur.mult > 1 ? ` <b class="xmult">×${cur.mult}</b>` : ''}</p><p class="fans">${cur.ans ? `“${esc(cur.ans)}”` : '<span class="muted">no answer</span>'}</p><p class="fverdict">${cur.right ? `✓ Right!${cur.nobet ? ' (no bet locked in)' : cur.bet ? ` +${money(cur.delta)}${cur.mult > 1 ? ` (${money(cur.bet)} ×${cur.mult})` : ''}` : ' (bet $0)'}` : `✗ ${cur.bet && cur.delta ? `−${money(-cur.delta)}` : cur.nobet ? 'No bet locked in' : 'Nothing lost'}`}</p></div>${past.length ? `<div class="fpast">${past.map(p => `<span class="${p.right ? 'good' : 'bad'}">${esc(p.name)} ${p.right ? '✓' : '✗'} ${p.delta ? (p.delta > 0 ? '+' : '−') + money(Math.abs(p.delta)) : ''}</span>`).join('')}</div>` : ''}<button class="btn ghost" data-host="next">Next</button></div>`;
  }
  else if (v.phase === 'solving') h += `<div class="solvebox ${v.fresh ? 'pop' : ''}"><p class="solvewho"><span>💡</span> <b>${esc(v.solver)}</b> is solving!</p><div class="solvetext">${esc(v.solveText)}<i class="caret"></i></div><p class="say">Everybody else: hands off. ${tvClock(v)}</p><button class="btn ghost" data-host="next">Time's up</button></div>`;
  else if (v.phase !== 'over') h += `<div class="spinrow">${wheel}<div>${side}${v.phase === 'call' || v.phase === 'spin' ? used : ''}</div></div>`;
  else h += `<h2 class="win">${esc(v.winner)} wins!</h2><div class="podium">${[...v.board].sort((a, b) => b.total - a.total).slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${money(p.total)}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

// The smart bet (Tom, 30 Nov): the leader can cover second place's all-in by a dollar; anyone behind can bet just
// enough to pass the leader by a dollar if they're right.
function smartBet(v) {
  const me = v.total || 0, top = v.topOther || 0;
  if (me > top) { const need = Math.max(0, 2 * top - me + 1); if (!need) return `<button type="button" class="btn small smartbet" data-b="0">🔒 Play it safe: $0<small>Even if 2nd place doubles up, they can't catch you.</small></button>`; return need <= v.maxBet ? `<button type="button" class="btn small smartbet" data-b="${need}">🛡 Cover 2nd place: ${money(need)}<small>If they bet it all and get it right, you still win by $1 when you're right.</small></button>` : ''; }
  const need = top - me + 1; return need > 0 && need <= v.maxBet ? `<button type="button" class="btn small smartbet" data-b="${need}">🚀 Pass the leader: ${money(need)}<small>Right, and you finish $1 ahead of their total now.</small></button>` : '';
}
// The Solve it button is on every screen of a turn (30 Nov), big and in the same place, so it can be hit at any moment.
let typed = { sid: -1, text: '' }, typeTimer = 0, clockTimer = 0;
const solveBtn = v => v.noSolve ? '<p class="solvedone">You had your solve this turn.</p>' : v._tvBusy ? '<button class="btn solvebig" disabled>💡 Solve it</button><p class="muted center solvewait">Solve after the letters</p>' : '<button class="btn solvebig" data-solve>💡 Solve it</button>';
const phClock = v => (v.ends ? `<span class="pclock" data-ends="${v.ends}"></span>` : '');
function runClocks(el) {
  clearInterval(clockTimer);
  const tickIt = () => { const cs = el.querySelectorAll('[data-ends]'); if (!el.isConnected) return clearInterval(clockTimer); cs.forEach(c => { const n = Math.max(0, Math.ceil((+c.dataset.ends - Date.now()) / 1000)); c.textContent = clockTxt(n); c.classList.toggle('hurry', n <= 5); }); };
  tickIt(); clockTimer = setInterval(tickIt, 250);
}
// The solver's phone keeps its typing box between updates instead of being redrawn (play.js asks before redrawing).
export function patchPhone(v, el) {
  // Last Light: the board changes every few seconds while the player types. Only the pattern and the pay are updated.
  const ff = el.querySelector('#ff');
  if (ff && v.phase === 'finalSolve' && v.myAnswer == null && +ff.dataset.r === v.r) {
    const p = el.querySelector('.pattern'); if (p && p.textContent !== v.pattern) p.textContent = v.pattern || '';
    const b = ff.querySelector('[data-pays]'); if (b && b.textContent !== '×' + v.pays) { b.textContent = '×' + v.pays; b.classList.remove('drop'); void b.offsetWidth; b.classList.add('drop'); }
    const c = ff.querySelector('[data-ends]'); if (c) c.dataset.ends = v.ends;
    return true;
  }
  const f = el.querySelector('#sf');
  if (!f || v.phase !== 'solving' || !v.mySolve || +f.dataset.sid !== v.sid) return false;
  const c = f.querySelector('[data-ends]'); if (c) c.dataset.ends = v.ends;
  return true;
}
export function phoneHelp(v) {
  if (v.phase === 'finalBet') return v.myBet != null ? { wait: true, now: 'Bet locked. Waiting for everyone.' } : { now: 'Make your bet, before the puzzle.' };
  if (v.phase === 'finalSolve') return v.myAnswer != null ? { wait: true, now: 'Answer locked. Watch the TV.' } : { now: 'Answer when you dare. Sooner pays more.' };
  if (v.phase === 'finalReveal') return { wait: true, now: 'Watch the TV.' };
  if (v.phase === 'solving') return v.mySolve ? { now: 'Type the answer before time runs out.' } : { wait: true, now: `${v.solver} is solving. Watch the TV.` };
  if (v._tvBusy) return { wait: true, now: 'Watch the board.' };
  if (v.phase === 'spin' && !v.mySpin) return { wait: true, now: `${v.spinner} is spinning. Know it? Hit Solve it.` };
  if (v.phase === 'spinning' || (v.phase === 'call' && v.picked)) return { wait: true, now: 'Watch the board. Know it? Hit Solve it.' };
  return null;
}
export function renderPhone(v, el, send) {
  const pat = `<p class="pattern">${esc(v.pattern || '')}</p>`;
  const money2 = `<p class="muted">Your total: <b>${money((v.total ?? 0) + (v.cash ?? 0))}</b>${v.cash ? ` (+${money(v.cash)} this puzzle)` : ''}</p>`;
  const top = `<p class="muted">${esc(v.cat)} ${phClock(v)}</p>${missLine(v.missed, v.missed?.mine)}${pat}`;
  let h = '';
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>';
  else if (v.phase === 'over') h = `<h2 class="${v.won ? 'win' : ''}">${v.won ? 'You won!' : `${esc(v.winner)} wins!`}</h2><p class="say">You banked ${money(v.total)}.</p>`;
  else if (v.phase === 'roundEnd') h = `<h2>${v.solvedBy.length ? `${esc(v.solvedBy.join(' & '))} solved it!` : 'Board complete!'}</h2><p class="pattern">${esc(v.answer)}</p><p class="muted">You banked it. Total: ${money(v.total)}</p>`;
  else if (v.phase === 'finalBet' && v.myBet == null) {
    const house = v.total < v.maxBet;
    h = `<p class="muted">Last Light ${phClock(v)}</p><h2>Make your bet</h2><p class="say">${house ? `You have ${money(v.total)}, so you can bet up to ${money(v.maxBet)} of house money.` : `You have ${money(v.total)}. Bet any part of it.`} Right wins it, up to ×3 for an early answer. Wrong loses it.</p>
      <form id="bf" class="betform"><input id="bet" type="number" inputmode="numeric" min="0" max="${v.maxBet}" step="1" value="" placeholder="Your bet"><div class="row"><button type="button" class="btn ghost small" data-b="0">Nothing</button><button type="button" class="btn ghost small" data-b="${Math.floor(v.maxBet / 2)}">Half</button><button type="button" class="btn ghost small" data-b="${v.maxBet}">All in</button></div>${smartBet(v)}<button class="btn solvebig" type="submit" disabled>Lock in my bet</button></form>`;
  }
  else if (v.phase === 'finalBet') h = `<h2>Bet locked: ${money(v.myBet)}</h2><p class="say">The puzzle comes next. Watch the TV.</p><p class="muted">Waiting for everyone… ${phClock(v)}</p>`;
  else if (v.phase === 'finalSolve' && v.myAnswer == null) {
    if (typed.sid !== 'f' + v.r) typed = { sid: 'f' + v.r, text: '' };
    h = `<p class="muted">${esc(v.cat)}</p>${pat}<form id="ff" class="solveform" data-r="${v.r}"><label for="fsol">Your answer <span class="pclock big" data-ends="${v.ends}"></span></label><p class="paynow">A right answer pays <b data-pays>×${v.pays}</b> now</p><input id="fsol" value="${esc(typed.text)}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" maxlength="60" placeholder="Type the answer"><button class="btn solvebig" type="submit" ${typed.text.replace(/[^a-z]/gi, '').length >= 2 ? '' : 'disabled'}>Lock in my answer</button><p class="muted small">${v.myBet == null ? 'No bet locked in.' : `Your bet: ${money(v.myBet)}.`} One try. Nobody else sees what you type.</p></form>`;
  }
  else if (v.phase === 'finalSolve') h = `<h2>Answer locked${v.myMult > 1 ? ` at ×${v.myMult}` : ''}</h2><p class="pattern">${esc(v.myAnswer || '—')}</p><p class="say">Right, and your ${money(v.myBet ?? 0)} bet pays ${money((v.myBet ?? 0) * (v.myMult || 1))}. Watch the TV.</p>`;
  else if (v.phase === 'finalReveal') h = v.myResult ? `<h2 class="${v.myResult.right ? 'win' : 'lose'}">${v.myResult.right ? (v.myResult.nobet ? 'You got it! (no bet was locked in)' : `You got it! +${money(v.myResult.delta)}`) : `Not this time${v.myResult.delta ? ` (−${money(-v.myResult.delta)})` : ''}`}</h2><p class="say">Total: ${money(v.total)}</p>` : '<h2>Watch the TV…</h2><p class="say">Here come the answers.</p>';
  else if (v.phase === 'solving' && v.mySolve) {
    if (typed.sid !== v.sid) typed = { sid: v.sid, text: '' };
    h = `<p class="muted">${esc(v.cat)}</p>${pat}<form id="sf" class="solveform" data-sid="${v.sid}"><label for="sol">Solve it! <span class="pclock big" data-ends="${v.ends}"></span></label><input id="sol" value="${esc(typed.text)}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" maxlength="60" placeholder="Type the answer"><button class="btn solvebig" type="submit" ${typed.text.replace(/[^a-z]/gi, '').length >= 2 ? '' : 'disabled'}>Lock in my answer</button><p class="muted small">Everyone can see what you type. Right: +$2,000. Wrong: −$500.</p></form>`;
  }
  else if (v.phase === 'solving') h = `<p class="muted">${esc(v.cat)}</p><h2>💡 ${esc(v.solver)} is solving!</h2><div class="solvetext ph">${esc(v.text || '')}<i class="caret"></i></div><p class="say">Hands off. <span class="pclock" data-ends="${v.ends}"></span></p>${pat}`;
  else if (v.phase === 'spin') h = v.mySpin ? `${top}<h2>Your turn to send the light!</h2><div class="spinpad chasepad" id="spinpad" data-pad><div class="minichase">${WEDGES.slice(0, 9).map((w, i) => `<i class="${i === 4 ? 'lit' : ''}"></i>`).join('')}</div><b>Swipe sideways to send the light</b><small>harder goes further · or tap</small></div>${solveBtn(v)}` : `${top}${solveBtn(v)}<h2>${esc(v.spinner)} sends the light</h2><p class="say">Get a letter ready. You'll all pick at once.</p>${money2}`;
  else if (v.phase === 'spinning') h = `<p class="muted">${esc(v.cat)}</p>${pat}${solveBtn(v)}<h2>The light is running…</h2><p class="say">Watch the TV!</p>`;
  else if (v.phase === 'call' && v.picked) h = `${top}${solveBtn(v)}<h2>${v.picked.type === 'letter' ? `You called ${v.picked.letter}` : v.picked.type === 'vowel' ? `You called ${v.picked.letter}` : 'You passed'}</h2><p class="say">Watch the board.</p>${money2}`;
  else if (v.phase === 'call') h = `${top}${solveBtn(v)}${v.canCall ? `<h2>${wedgeLabel(v.wedge)} a letter</h2>${v.wedge === 'wipe' ? '<p class="say">Careful: a miss loses this puzzle\'s cash.</p>' : ''}<div class="keys">${'BCDFGHJKLMNPQRSTVWXYZ'.split('').map(l => `<button class="key" data-l="${l}" ${v.guessed.includes(l) ? 'disabled' : ''}>${l}</button>`).join('')}</div>` : '<h2>Call a vowel, or solve it</h2>'}
      ${v.vowelsLeft ? `<p class="muted">Or call a vowel: free, pays ${money(halfPay(typeof v.wedge === 'number' ? v.wedge : v.wedge ? 1000 : 0))} a letter</p><div class="keys vowels">${VOWELS.map(l => `<button class="key" data-v="${l}" ${v.guessed.includes(l) ? 'disabled' : ''}>${l}</button>`).join('')}</div>` : ''}
      <div class="row"><button class="btn ghost" data-pass>Pass</button></div>${money2}`;
  else if (v.phase === 'reveal') { const r = v.mine || {}; h = `<h2 class="${r.right || r.gain > 0 ? 'win' : r.gain < 0 || r.wiped || (r.type === 'letter' && !r.n) ? 'lose' : ''}">${r.right ? 'You solved it! +$2,000' : r.type === 'letter' ? (r.n ? `${r.n} ${r.letter}${r.n > 1 ? "'s" : ''}! +${money(r.gain)}` : r.wiped ? `No ${r.letter}. Wiped out!` : `No ${r.letter}`) : r.type === 'vowel' ? (r.n ? `${r.n} ${r.letter}${r.n === 1 ? '' : "'s"}! +${money(r.gain)}` : `No ${r.letter}`) : r.type === 'solve' ? 'Not quite (−$500)' : 'Passed'}</h2>${v.solvedBy?.length && !r.right ? `<p class="say">${esc(v.solvedBy.join(' & '))} solved it.</p>` : ''}${pat}${v.solvedBy?.length || r.right ? '' : '<button class="btn solvebig" disabled>💡 Solve it</button><p class="muted center solvewait">Solve after the letters</p>'}${money2}`; }   // the button stays in its place, greyed, while the letters are shown (Tom, 7 Dec)
  el.innerHTML = h;
  runClocks(el);
  const go = a => { el.querySelectorAll('button').forEach(b => (b.disabled = true)); send(a); };
  el.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => go({ type: 'letter', letter: b.dataset.l })));
  el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => go({ type: 'vowel', letter: b.dataset.v })));
  el.querySelector('[data-pass]')?.addEventListener('click', () => go({ type: 'pass' }));
  el.querySelector('[data-solve]')?.addEventListener('click', e => { e.currentTarget.disabled = true; e.currentTarget.textContent = '💡 Solving…'; try { navigator.vibrate?.(60); } catch {} send({ type: 'solveStart' }); });
  const sf = el.querySelector('#sf');
  if (sf) {
    const inp = sf.querySelector('input');
    // Letters go to the TV as they're typed (a few times a second at most), so the room watches the answer appear.
    const push = () => { clearTimeout(typeTimer); typeTimer = 0; send({ type: 'solveType', text: inp.value }); };
    const sub = sf.querySelector('button');
    inp.oninput = () => { typed.text = inp.value; sub.disabled = inp.value.replace(/[^a-z]/gi, '').length < 2; if (!typeTimer) typeTimer = setTimeout(push, 150); };
    if (document.activeElement !== inp) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch {} }
    sf.onsubmit = e => { e.preventDefault(); if (inp.value.replace(/[^a-z]/gi, '').length < 2) return; clearTimeout(typeTimer); typeTimer = 0; sub.disabled = true; send({ type: 'solveSubmit', text: inp.value }); };
  }
  const bf = el.querySelector('#bf');
  if (bf) {
    const inp = bf.querySelector('input');
    // The button wakes up only once there's an amount (Tom hit submit by mistake, 30 Nov).
    const sub = bf.querySelector('[type=submit]'), ok = () => { sub.disabled = inp.value.trim() === '' || !(+inp.value >= 0); if (!sub.disabled) send({ type: 'finalBetDraft', amount: Math.max(0, Math.min(v.maxBet, Math.floor(+inp.value || 0))) }); };
    inp.oninput = ok;
    bf.querySelectorAll('[data-b]').forEach(b => (b.onclick = () => { inp.value = b.dataset.b; ok(); }));
    bf.onsubmit = e => { e.preventDefault(); if (sub.disabled) return; sub.disabled = true; send({ type: 'finalBet', amount: Math.max(0, Math.min(v.maxBet, Math.floor(+inp.value || 0))) }); };
  }
  const ff = el.querySelector('#ff');
  if (ff) {
    const inp = ff.querySelector('input');
    const sub = ff.querySelector('button'), ok = () => (sub.disabled = inp.value.replace(/[^a-z]/gi, '').length < 2);   // nothing to lock in until there's an answer
    inp.oninput = () => { typed.text = inp.value; ok(); };
    if (document.activeElement !== inp) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch {} }
    ff.onsubmit = e => { e.preventDefault(); if (inp.value.replace(/[^a-z]/gi, '').length < 2) return; sub.disabled = true; send({ type: 'finalAnswer', text: inp.value }); };
  }
  const pad = el.querySelector('#spinpad');
  if (pad) {
    let x0 = null, y0 = null, fired = false;
    let t0 = 0; const fire = (power = 0.4) => { if (fired) return; fired = true; pad.classList.add('go'); try { navigator.vibrate?.(40); } catch {} send({ type: 'spin', power }); };
    pad.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); pad.setPointerCapture?.(e.pointerId); });
    pad.addEventListener('pointermove', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) fire(Math.min(1, Math.abs(e.clientX - x0) / Math.max(40, performance.now() - t0) / 3)); });   // a faster swipe, more laps
    pad.addEventListener('pointerup', () => { if (x0 !== null) fire(); x0 = null; });
  }
}
if (SLANG) PUZZLES.push(...SLANG_PUZZLES);   // added at the end, so saved games keep their puzzle numbers

// The TV dims to a spotlight on whoever is on the spot (5 Dec): the player solving.
export const spotlight = s => (s.phase === 'solving' && s.solver ? nameOf(s, s.solver) : null);
