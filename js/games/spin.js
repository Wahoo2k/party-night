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
  if (s.lastEvent === 'spin' && s.phase === 'spinning') return { id: s.eventId, sound: 'drumroll', say: '', delay: 0 };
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
const COLORS = ['#e2483d', '#ffcf6b', '#7fc8a9', '#a9b8ff', '#ff8a1f', '#c77dff', '#4cc9f0', '#f4e9c1'];
function wheelSvg(size = 300) {
  const r = 140;
  const wedge = (i) => {
    const a0 = (i * SLICE - 90) * Math.PI / 180, a1 = ((i + 1) * SLICE - 90) * Math.PI / 180;
    const x0 = r * Math.cos(a0), y0 = r * Math.sin(a0), x1 = r * Math.cos(a1), y1 = r * Math.sin(a1);
    const w = WEDGES[i];
    const fill = w === 'wipe' ? '#111' : w === 'bonus' ? '#fff' : COLORS[i % COLORS.length];
    const label = w === 'wipe' ? 'WIPEOUT' : w === 'bonus' ? 'BONUS' : String(w);
    const mid = (i + 0.5) * SLICE;
    const ink = w === 'wipe' ? '#fff' : '#1b1b2f';
    return `<path d="M0 0L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${fill}" stroke="#0e1230" stroke-width="2"/>
      <text transform="rotate(${mid}) translate(0 -${r - 10}) rotate(90)" text-anchor="start" dominant-baseline="middle" font-size="${typeof w === 'number' ? 17 : 12}" font-weight="800" fill="${ink}" font-family="Outfit,sans-serif" style="paint-order:normal;stroke:none">${label}</text>`;
  };
  return `<svg viewBox="-150 -150 300 300" width="${size}" height="${size}"><circle r="148" fill="#0e1230"/>${WEDGES.map((_, i) => wedge(i)).join('')}<circle r="22" fill="#f4e9c1" stroke="#0e1230" stroke-width="3"/></svg>`;
}

// ---------- renderers ----------
const money = n => (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString();
const wedgeLabel = w => (w === 'wipe' ? 'WIPEOUT · $1,000' : w === 'bonus' ? 'BONUS · $1,000' : money(w));

export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const boardHtml = `<div class="pboard">${v.rows.map(r => `<div class="prow">${r.map(t => `<div class="ptile ${t.blank ? 'sp' : ''} ${t.hidden ? 'hid' : 'on'} ${t.fresh && !t.hidden ? 'flip' : ''}">${esc(t.c)}</div>`).join('')}</div>`).join('')}</div>`;
  const used = `<div class="used">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<span class="${v.guessed.includes(l) ? 'x' : ''} ${'AEIOU'.includes(l) ? 'vw' : ''}">${l}</span>`).join('')}</div>`;
  const scores = `<div class="scores"><h3>Puzzle ${v.round} of ${v.rounds}</h3>${v.board.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${money(p.cash)}<small class="muted"> · ${money(p.total)}</small></b></div>`).join('')}<p class="muted small">This puzzle · banked</p></div>`;
  const wheel = `<div class="wheelwrap"><div class="pointer"></div><div class="wheel ${v.spinning ? 'spinning' : ''}" style="--to:${v.angle}deg;--from:${v.angle - 1800}deg">${wheelSvg()}</div></div>`;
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
  else if (v.phase === 'spin') h = v.mySpin ? `<p class="muted">${esc(v.cat)}</p>${pat}<h2>You spin!</h2><p class="say">Whatever it lands on, everyone plays for it.</p><div class="spinpad" id="spinpad"><div class="miniwheel">${wheelSvg(140)}</div><b>Swipe to spin</b><small>or tap</small></div>` : `<p class="muted">${esc(v.cat)}</p>${pat}<h2>${esc(v.spinner)} is spinning</h2><p class="say">Get a letter ready. You'll all pick at once.</p>${money2}`;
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
