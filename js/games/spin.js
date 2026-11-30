// Spin & Solve: a word puzzle on the TV. Everyone plays every turn (rebuilt 30 Nov): one player spins, and the
// wheel's value is for everybody; then everyone at once calls a consonant, buys a vowel, or solves. Our own wheel, names and look (inspired by classic TV word-puzzle shows).
import { esc } from '../ui.js';

export const meta = {
  id: 'spin',
  name: 'Spin & Solve',
  min: 2,
  max: 8,
  blurb: 'One spin, everybody plays: call letters, buy vowels and solve the puzzle first.',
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
export const TIMES = { spinWait: 7000, spinning: 3600, call: 20000, reveal: 5000, roundEnd: 7000 };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const letters = a => [...new Set(a.replace(/[^A-Z]/g, '').split(''))];
const cleanSolve = t => String(t || '').toUpperCase().replace(/[^A-Z]/g, '');
const valueOf = w => (w === 'wipe' ? WIPE_VALUE : w === 'bonus' ? BONUS_VALUE : w);

export function setup(players, rnd = Math.random, prev = null) {
  const recent = new Set(prev?.usedPuzzles || []);
  let pool = PUZZLES.map((p, i) => i).filter(i => !recent.has(i));
  if (pool.length < ROUNDS) pool = PUZZLES.map((p, i) => i);
  const picks = shuffle(pool, rnd).slice(0, ROUNDS);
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
  };
  startTurn(s, Date.now());
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const spinner = s => s.order[(s.turn + s.r) % s.order.length];
const puzzle = s => PUZZLES[s.puzzles[s.r]];
const remaining = s => letters(puzzle(s).a).filter(l => !s.guessed.includes(l));
const consonantsLeft = s => remaining(s).some(l => !VOWELS.includes(l));
const event = (s, name) => { s.eventId++; s.lastEvent = name; };
const count = (s, L) => puzzle(s).a.split('').filter(c => c === L).length;

function startTurn(s, now) {
  s.picks = {}; s.result = null; s.round++;
  if (consonantsLeft(s)) { s.phase = 'spin'; s.wedge = null; s.deadline = now + TIMES.spinWait; }
  else { s.phase = 'call'; s.wedge = null; s.deadline = now + TIMES.call; }   // only vowels and solving are left
}
function spin(s, now, rnd) {
  const i = Math.floor(rnd() * WEDGES.length);
  const offset = SLICE * (0.15 + rnd() * 0.7);
  s.angle = s.angle - (s.angle % 360) + 360 * 5 + (360 - (i * SLICE + offset));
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
    else if (c.type === 'vowel') { row.n = count(s, c.letter); row.gain = -VOWEL_COST; }
    else if (c.type === 'solve') { row.right = cleanSolve(c.text) === cleanSolve(pz.a); row.text = String(c.text || '').slice(0, 40); if (row.right) solvers.push(p.pid); else row.gain = -WRONG_SOLVE; }
    s.cash[p.pid] = Math.max(0, s.cash[p.pid] + row.gain);
    rows.push(row);
  }
  for (const r of rows) if ((r.type === 'letter' || r.type === 'vowel') && r.letter && !s.guessed.includes(r.letter)) s.guessed.push(r.letter);
  s.result = { rows, solved: solvers.length > 0, before };
  if (solvers.length) { solvers.forEach(pid => (s.cash[pid] += SOLVE_BONUS)); s.solvedBy = solvers; event(s, 'solved'); }
  else event(s, rows.some(r => r.n > 0) ? 'hit' : 'miss');
  s.phase = 'reveal'; s.round++; s.deadline = now + TIMES.reveal;
  return s.result;
}
function endRound(s, now) {
  s.players.forEach(p => { s.total[p.pid] += s.cash[p.pid]; });   // everyone banks what they won this puzzle
  s.guessed = letters(puzzle(s).a);
  s.phase = 'roundEnd'; s.round++; s.deadline = now + TIMES.roundEnd;
}
function nextRound(s, now) {
  if (s.r + 1 >= s.puzzles.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  s.r++; s.turn = 0; s.guessed = []; s.solvedBy = [];
  s.players.forEach(p => (s.cash[p.pid] = 0));
  startTurn(s, now);
}
function afterReveal(s, now) {
  if (s.result?.solved || !remaining(s).length) return endRound(s, now);
  s.turn++; startTurn(s, now);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !P(s, pid)) return s;
  if (s.phase === 'spin' && a.type === 'spin' && pid === spinner(s)) { spin(s, now, rnd); return s; }
  if (s.phase !== 'call' || s.picks[pid]) return s;
  const L = String(a.letter || '').toUpperCase();
  if (a.type === 'letter') { if (s.wedge === null || !/^[A-Z]$/.test(L) || VOWELS.includes(L) || s.guessed.includes(L)) return s; s.picks[pid] = { type: 'letter', letter: L }; }
  else if (a.type === 'vowel') { if (!VOWELS.includes(L) || s.guessed.includes(L) || s.cash[pid] < VOWEL_COST) return s; s.picks[pid] = { type: 'vowel', letter: L }; }
  else if (a.type === 'solve') { if (!cleanSolve(a.text)) return s; s.picks[pid] = { type: 'solve', text: String(a.text).slice(0, 80) }; }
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
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  return s.deadline && now >= s.deadline && s.phase !== 'over' ? hostAct(s, 'next', now, rnd) : s;
}

const wedgeWords = w => (w === 'wipe' ? 'Wipeout: 1,000 a letter, but a miss loses your round cash' : w === 'bonus' ? 'Bonus: 1,000 a letter' : `${w} a letter`);
export function narration(s) {
  if (s.phase === 'spin' && s.turn === 0) return s.r === 0 ? `Welcome to Spin and Solve! Everyone plays every turn. The category is ${puzzle(s).cat}. One of you spins, and the wheel pays everybody.` : `Puzzle ${s.r + 1}. The category is ${puzzle(s).cat}.`;
  if (s.phase === 'call') return s.wedge === 'wipe' ? 'Wipeout! A thousand a letter. Miss, and you lose your round cash.' : s.wedge === 'bonus' ? 'Bonus wedge! A thousand a letter.' : s.wedge === null ? 'Every consonant is up. Buy a vowel, or solve it.' : ['Call a letter on your phone.', 'Everybody, pick a letter.', 'Letters, please.'][s.turn % 3];
  if (s.phase === 'reveal') return s.result.solved ? `${s.solvedBy.map(p => nameOf(s, p)).join(' and ')} solved it!` : s.result.rows.some(r => r.n > 0) ? ['There they are.', 'Some hits on the board.', 'Nice letters.'][s.turn % 3] : 'Ooh. Nothing. Tough turn.';
  if (s.phase === 'roundEnd') return s.solvedBy.length ? 'Everybody banks what they won.' : 'The board is full. Everybody banks.';
  if (s.phase === 'over') return `${nameOf(s, winner(s))} wins Spin and Solve!`;
  return '';
}
const winner = s => [...s.players].sort((a, b) => s.total[b.pid] - s.total[a.pid])[0].pid;

export function cue(s) {
  if (s.phase === 'spin' && s.turn === 0) return { sound: 'join', wait: 800, title: s.r === 0 ? 'Spin & Solve' : `Puzzle ${s.r + 1}`, sub: puzzle(s).cat };
  if (s.phase === 'reveal') return { sound: s.result.solved ? 'win' : s.result.rows.some(r => r.n > 0) ? 'safe' : 'lose', wait: 300 };
  if (s.phase === 'roundEnd') return { sound: 'win', wait: 1200, fx: 'confetti' };
  if (s.phase === 'over') return { sound: 'win', wait: 1600, title: 'Game Over', sub: `${nameOf(s, winner(s))} wins!`, tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) {
  if (s.lastEvent === 'spin' && s.phase === 'spinning') return { id: s.eventId, sound: 'whoosh', say: '', delay: 0 };   // the peg clicks carry the spin
  return null;
}

// Bots call common letters, buy a vowel now and then, and solve once most of the board is showing.
const FREQ = 'TNSRHLDCMGPBFYWKVXJQZ';
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'spin' && v.mySpin) return { type: 'spin' };
  if (v.phase !== 'call' || v.picked) return null;
  if (v.shown >= 0.6 && rnd() < 0.6 + v.shown / 3) return { type: 'solve', text: rnd() < 0.9 ? v._a : 'no idea' };
  const vowel = 'EAOIU'.split('').find(l => !v.guessed.includes(l));
  if (vowel && v.cash >= VOWEL_COST && (rnd() < 0.2 || v.wedge === null)) return { type: 'vowel', letter: vowel };
  if (v.wedge !== null) { const open = FREQ.split('').filter(l => !v.guessed.includes(l)); if (open.length) return { type: 'letter', letter: open[Math.min(open.length - 1, Math.floor(rnd() * 4))] }; }
  return v.shown >= 0.4 ? { type: 'solve', text: v._a } : { type: 'pass' };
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
  const pz = puzzle(s), fresh = s.phase === 'reveal' ? s.result.rows.map(r => r.letter).filter(Boolean) : [];
  const show = c => !/[A-Z]/.test(c) || s.guessed.includes(c);
  const v = {
    phase: s.phase, round: s.r + 1, rounds: s.puzzles.length, cat: pz.cat, turn: s.turn,
    rows: rows(pz.a).map(line => line.split('').map(c => ({ c: show(c) ? c : '', blank: c === ' ', hidden: !show(c), fresh: fresh.includes(c) }))),
    guessed: s.guessed, spinner: nameOf(s, spinner(s)), wedge: s.wedge, angle: s.angle, spinId: s.spinId,
    spinning: s.phase === 'spinning', left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    board: [...s.players].sort((a, b) => (s.total[b.pid] + s.cash[b.pid]) - (s.total[a.pid] + s.cash[a.pid])).map(p => ({ name: p.name, cash: s.cash[p.pid], total: s.total[p.pid] })),
    locked: s.players.map(p => ({ name: p.name, done: !!s.picks[p.pid] })),
    solvedBy: s.solvedBy.map(p => nameOf(s, p)),
    answer: s.phase === 'roundEnd' || s.phase === 'over' ? pz.a : null,
    winner: s.phase === 'over' ? nameOf(s, winner(s)) : null,
  };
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
  };
  if (String(pid).startsWith('bot-')) v._a = pz.a;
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

// ---------- renderers ----------
const money = n => (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString();
const wedgeLabel = w => (w === 'wipe' ? 'WIPEOUT · $1,000' : w === 'bonus' ? 'BONUS · $1,000' : money(w));

export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const boardHtml = `<div class="pboard">${v.rows.map(r => `<div class="prow">${r.map(t => `<div class="ptile ${t.blank ? 'sp' : ''} ${t.hidden ? 'hid' : 'on'} ${t.fresh && !t.hidden ? 'flip' : ''}">${esc(t.c)}</div>`).join('')}</div>`).join('')}</div>`;
  const used = `<div class="used">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<span class="${v.guessed.includes(l) ? 'x' : ''} ${'AEIOU'.includes(l) ? 'vw' : ''}">${l}</span>`).join('')}</div>`;
  const scores = `<div class="scores"><h3>Puzzle ${v.round} of ${v.rounds}</h3>${v.board.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${money(p.cash)}<small class="muted"> · ${money(p.total)}</small></b></div>`).join('')}<p class="muted small">This puzzle · banked</p></div>`;
  const wheel = wheelHtml(v); tickPegs(v);
  const chips = `<div class="roster">${v.locked.map(p => `<div class="chip ${p.done ? '' : 'waiting'}" ${p.done ? `data-pop="s${v.round}-${v.turn}-${esc(p.name)}"` : ''}>${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>`;
  let side = '';
  if (v.phase === 'spin') side = `<h2>${esc(v.spinner)} spins</h2><p class="say">Swipe the wheel on your phone. Whatever it lands on, everybody plays for it.</p><button class="btn ghost" data-host="next">Spin for them</button>`;
  if (v.phase === 'spinning') side = `<h2>${esc(v.spinner)} spins…</h2>`;
  if (v.phase === 'call') side = `${v.wedge !== null ? `<p class="spinval">${wedgeLabel(v.wedge)}${v.wedge === 'wipe' ? '<small>a miss loses your round cash</small>' : '<small>per letter</small>'}</p>` : '<p class="spinval">Vowels or solve</p>'}<p class="say">Everyone: call a consonant, buy a vowel, or solve, on your phone. <b>${v.left}</b></p>${chips}<button class="btn ghost" data-host="next">Reveal now</button>`;
  if (v.phase === 'reveal') side = `<div class="spinres">${v.rows2.map(r => `<div class="spr ${r.gain > 0 || r.right ? 'good' : r.gain < 0 || r.wiped || (r.type === 'letter' && !r.n) ? 'bad' : ''}"><b>${esc(r.name)}</b><span>${r.type === 'letter' ? `${r.letter} · ${r.n ? `${r.n} found` : 'none'}` : r.type === 'vowel' ? `bought ${r.letter} · ${r.n} found` : r.type === 'solve' ? (r.right ? 'SOLVED IT!' : `“${esc(r.text)}” · no`) : 'passed'}</span><em>${r.right ? '+$2,000' : r.wiped ? 'wiped out' : r.gain ? money(r.gain) : ''}</em></div>`).join('')}</div><button class="btn ghost" data-host="next">Next</button>`;
  if (v.phase === 'roundEnd') side = `<h2 class="win">${v.solvedBy.length ? `${esc(v.solvedBy.join(' & '))} solved it!` : 'Board complete!'}</h2><p class="say">Everybody banks what they won.</p><button class="btn" data-host="next">Next puzzle</button>`;
  let h = `<p class="cat">${esc(v.cat)}</p>${boardHtml}`;
  if (v.phase !== 'over') h += `<div class="spinrow">${wheel}<div>${side}${v.phase === 'call' || v.phase === 'spin' ? used : ''}</div></div>`;
  else h += `<h2 class="win">${esc(v.winner)} wins!</h2><div class="podium">${[...v.board].sort((a, b) => b.total - a.total).slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${money(p.total)}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

let solving = false;
export function renderPhone(v, el, send) {
  const pat = `<p class="pattern">${esc(v.pattern || '')}</p>`;
  const money2 = `<p class="muted">This puzzle: <b>${money(v.cash ?? 0)}</b> · banked ${money(v.total ?? 0)}</p>`;
  let h = '';
  if (v.phase !== 'call') solving = false;
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>';
  else if (v.phase === 'over') h = `<h2 class="${v.won ? 'win' : ''}">${v.won ? 'You won!' : `${esc(v.winner)} wins!`}</h2><p class="say">You banked ${money(v.total)}.</p>`;
  else if (v.phase === 'roundEnd') h = `<h2>${v.solvedBy.length ? `${esc(v.solvedBy.join(' & '))} solved it!` : 'Board complete!'}</h2><p class="pattern">${esc(v.answer)}</p><p class="muted">You banked it. Total: ${money(v.total)}</p>`;
  else if (v.phase === 'spin') h = v.mySpin ? `<p class="muted">${esc(v.cat)}</p>${pat}<h2>You spin!</h2><p class="say">Whatever it lands on, everyone plays for it.</p><div class="spinpad" id="spinpad" data-pad><div class="miniwheel">${wheelSvg(170, 'm')}</div><b>Swipe to spin</b><small>or tap</small></div>` : `<p class="muted">${esc(v.cat)}</p>${pat}<h2>${esc(v.spinner)} is spinning</h2><p class="say">Get a letter ready. You'll all pick at once.</p>${money2}`;
  else if (v.phase === 'spinning') h = `<p class="muted">${esc(v.cat)}</p>${pat}<h2>Spinning…</h2><p class="say">Watch the wheel!</p>`;
  else if (v.phase === 'call' && v.picked) h = `<p class="muted">${esc(v.cat)}</p>${pat}<h2>${v.picked.type === 'letter' ? `You called ${v.picked.letter}` : v.picked.type === 'vowel' ? `You bought ${v.picked.letter}` : v.picked.type === 'solve' ? 'Your answer is in' : 'You passed'}</h2><p class="say">Watch the board.</p>${money2}`;
  else if (v.phase === 'call' && solving) h = `<p class="muted">${esc(v.cat)}</p>${pat}<form id="sf"><label for="sol">Solve the puzzle (+$2,000; wrong costs $500)</label><input id="sol" autocomplete="off" autocapitalize="characters" required><button class="btn" type="submit">Solve</button><button class="btn ghost" type="button" id="nosolve">Back</button></form>`;
  else if (v.phase === 'call') h = `<p class="muted">${esc(v.cat)}</p>${pat}${v.canCall ? `<h2>${wedgeLabel(v.wedge)} a letter</h2>${v.wedge === 'wipe' ? '<p class="say">Careful: a miss loses this puzzle\'s cash.</p>' : ''}<div class="keys">${'BCDFGHJKLMNPQRSTVWXYZ'.split('').map(l => `<button class="key" data-l="${l}" ${v.guessed.includes(l) ? 'disabled' : ''}>${l}</button>`).join('')}</div>` : '<h2>Buy a vowel or solve</h2>'}
      ${v.vowelsLeft ? `<p class="muted">Or buy a vowel (${money(VOWEL_COST)})</p><div class="keys vowels">${VOWELS.map(l => `<button class="key" data-v="${l}" ${v.guessed.includes(l) || v.cash < VOWEL_COST ? 'disabled' : ''}>${l}</button>`).join('')}</div>` : ''}
      <div class="row"><button class="btn" data-solve>Solve it</button><button class="btn ghost" data-pass>Pass</button></div>${money2}`;
  else if (v.phase === 'reveal') { const r = v.mine || {}; h = `<h2 class="${r.right || r.gain > 0 ? 'win' : r.gain < 0 || r.wiped || (r.type === 'letter' && !r.n) ? 'lose' : ''}">${r.right ? 'You solved it! +$2,000' : r.type === 'letter' ? (r.n ? `${r.n} ${r.letter}${r.n > 1 ? "'s" : ''}! +${money(r.gain)}` : r.wiped ? `No ${r.letter}. Wiped out!` : `No ${r.letter}`) : r.type === 'vowel' ? `${r.n} ${r.letter}${r.n === 1 ? '' : "'s"} (−${money(VOWEL_COST)})` : r.type === 'solve' ? 'Not quite (−$500)' : 'Passed'}</h2>${v.solvedBy?.length && !r.right ? `<p class="say">${esc(v.solvedBy.join(' & '))} solved it.</p>` : ''}${pat}${money2}`; }
  el.innerHTML = h;
  const go = a => { el.querySelectorAll('button').forEach(b => (b.disabled = true)); send(a); };
  el.querySelectorAll('[data-l]').forEach(b => (b.onclick = () => go({ type: 'letter', letter: b.dataset.l })));
  el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => go({ type: 'vowel', letter: b.dataset.v })));
  el.querySelector('[data-pass]')?.addEventListener('click', () => go({ type: 'pass' }));
  el.querySelector('[data-solve]')?.addEventListener('click', () => { solving = true; renderPhone(v, el, send); });
  el.querySelector('#nosolve')?.addEventListener('click', () => { solving = false; renderPhone(v, el, send); });
  const sf = el.querySelector('#sf');
  if (sf) { sf.querySelector('input').focus(); sf.onsubmit = e => { e.preventDefault(); sf.querySelector('button').disabled = true; solving = false; send({ type: 'solve', text: sf.querySelector('input').value }); }; }
  const pad = el.querySelector('#spinpad');
  if (pad) {
    let x0 = null, y0 = null, fired = false;
    const fire = () => { if (fired) return; fired = true; pad.classList.add('go'); try { navigator.vibrate?.(40); } catch {} send({ type: 'spin' }); };
    pad.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; pad.setPointerCapture?.(e.pointerId); });
    pad.addEventListener('pointermove', e => { if (x0 !== null && Math.hypot(e.clientX - x0, e.clientY - y0) > 50) fire(); });
    pad.addEventListener('pointerup', () => { if (x0 !== null) fire(); x0 = null; });
  }
}
