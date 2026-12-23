// Word Turf: two teams, a 4x5 board of 20 words (8 Dec, Tom, C030: 7 for the team that starts, 6 for the other, 6 that
// are nobody's, 1 trap; it was 5x5). Each team's captain sees which words are their team's
// and gives a one-word clue plus a number. Teammates vote on their phones to pick words. Avoid the trap: it costs
// your team its next turn (5 Dec, Tom; it used to lose the game).
// Word association with a captain, in our own look.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { freshOrder } from './cards.js';
import { isRude } from '../names.js';
import { own, skill, linked, captainClue } from './bot-brain.js';

export const REV = '2026-12-19-marks';   // 19 Dec: the waiting team marks the words it thinks the clue means; captains rotate each turn
export const meta = {
  id: 'agents',
  teams: true,   // players choose their side on the join screen
  name: 'Word Turf',
  min: 4,
  max: 16,
  blurb: 'Captains give one-word clues. Claim your team\'s words before the other team.',
};

// The host says the clue when it is one of these common words (review pick #43, 19 Dec); any other clue stays on the
// screen only, since a recorded line can't hold whatever a player typed (it could be a name). The number is on the TV.
const CLUE_WORDS = 'animal animals pet pets farm zoo wild jungle forest ocean sea water river lake beach island desert mountain snow ice cold hot fire heat sun moon star stars space planet sky cloud rain storm wind weather night day morning summer winter spring fall autumn season food fruit vegetable vegetables breakfast lunch dinner dessert sweet sour salty spicy snack drink kitchen cook cooking bake baking cake bread cheese meat fish soup salad pizza candy chocolate sugar music song sing band instrument dance party game games sport sports ball team play toy toys movie film show stage theater art paint color colors red blue green yellow black white gold silver pink orange purple brown house home room bed bedroom bathroom garden yard tree trees flower flowers plant plants leaf wood metal glass paper plastic stone rock sand dirt school class teacher book books read write letter word words number numbers math science history computer phone machine robot tool tools car cars road travel trip vacation train plane ship boat fly flying wheel wheels engine fast slow body head hand hands foot feet eye eyes face hair heart bone teeth clothes shoe shoes hat coat dress shirt wear king queen castle crown knight magic wizard dragon monster ghost spooky scary hero money bank shop store buy job work office doctor police army war fight small big tiny huge tall long short round square sharp soft hard loud quiet light dark heavy old new young baby family friend friends love wedding birthday holiday christmas halloween gift bird birds bug bugs insect dog cat horse cow pig sheep chicken duck bear lion tiger snake nature camping hiking sleep dream time clock city town country world map noise sound smell taste touch weapon shiny sticky wet dry'.split(' ');
const SAY_CLUE = new Set(CLUE_WORDS);
export const EXTRA_LINES = CLUE_WORDS.map(w => `${w[0].toUpperCase()}${w.slice(1)}.`);
export const WORDS = [
  // Board words (8 Dec list): concrete words, many with two or more meanings, so one clue can link several.
  'Acorn', 'Alarm', 'Album', 'Anchor', 'Ant', 'Apron', 'Arrow', 'Attic', 'Badge', 'Badger', 'Bagel', 'Bamboo', 'Banana', 'Banjo',
  'Barn', 'Barrel', 'Base', 'Basket', 'Bass', 'Bay', 'Beam', 'Bean', 'Bee', 'Beetle', 'Bench', 'Bicycle', 'Bird', 'Biscuit',
  'Blanket', 'Blossom', 'Boat', 'Book', 'Bowl', 'Branch', 'Brass', 'Bread', 'Breeze', 'Brick', 'Broom', 'Bubble', 'Bucket', 'Bulb',
  'Bush', 'Butter', 'Cab', 'Cabin', 'Cabinet', 'Cage', 'Cake', 'Camel', 'Camera', 'Canal', 'Candle', 'Candy', 'Cane', 'Canoe',
  'Canvas', 'Canyon', 'Cape', 'Capsule', 'Carpet', 'Castle', 'Cave', 'Cello', 'Chain', 'Chalk', 'Charm', 'Cheese', 'Cherry', 'Chess',
  'Chip', 'Chord', 'Circus', 'Clay', 'Clip', 'Clock', 'Cloud', 'Clover', 'Clutch', 'Coach', 'Coat', 'Cocoa', 'Coin', 'Comb',
  'Comet', 'Compass', 'Cone', 'Cookie', 'Coral', 'Cord', 'Cork', 'Corn', 'Couch', 'Cow', 'Crab', 'Cradle', 'Crate', 'Crayon',
  'Creek', 'Crow', 'Crumb', 'Crust', 'Crystal', 'Cube', 'Cue', 'Cup', 'Current', 'Curtain', 'Cushion', 'Daisy', 'Dart', 'Deer',
  'Desert', 'Desk', 'Dish', 'Dock', 'Dolphin', 'Domino', 'Donkey', 'Door', 'Dough', 'Drawer', 'Dream', 'Drone', 'Drum', 'Dune',
  'Dust', 'Eclipse', 'Egg', 'Envelope', 'Farm', 'Feather', 'Fern', 'Fiddle', 'Flag', 'Flame', 'Flamingo', 'Flash', 'Fleece', 'Flipper',
  'Float', 'Fog', 'Fountain', 'Fox', 'Frame', 'Frog', 'Frost', 'Fudge', 'Fuse', 'Garage', 'Garden', 'Garlic', 'Gate', 'Gear',
  'Gem', 'Gift', 'Glacier', 'Glider', 'Glitter', 'Glue', 'Goal', 'Goat', 'Goose', 'Grape', 'Gravy', 'Grill', 'Grip', 'Guitar',
  'Hail', 'Hammer', 'Hammock', 'Hamster', 'Hanger', 'Harp', 'Hat', 'Hatch', 'Hedge', 'Helmet', 'Hen', 'Hill', 'Hippo', 'Hive',
  'Hoop', 'Hose', 'Hut', 'Igloo', 'Ink', 'Island', 'Ivy', 'Jacket', 'Jar', 'Jelly', 'Jersey', 'Jewel', 'Joker', 'Jumper',
  'Kayak', 'Kettle', 'Kitchen', 'Kite', 'Knot', 'Koala', 'Lace', 'Ladder', 'Ladle', 'Lake', 'Lamb', 'Lamp', 'Lantern', 'Lava',
  'Leaf', 'Lens', 'Lever', 'Lid', 'Lily', 'Lime', 'Lizard', 'Llama', 'Lobster', 'Locket', 'Magic', 'Magnet', 'Mallet', 'Mango',
  'Map', 'Market', 'Mask', 'Meadow', 'Medal', 'Melon', 'Meteor', 'Mill', 'Mirror', 'Mitten', 'Mop', 'Moss', 'Moth', 'Muffin',
  'Mule', 'Museum', 'Napkin', 'Nest', 'Noodle', 'Oak', 'Oar', 'Ocean', 'Onion', 'Orbit', 'Otter', 'Oven', 'Owl', 'Paddle',
  'Paint', 'Palace', 'Palette', 'Pancake', 'Panda', 'Parrot', 'Pasta', 'Patch', 'Peach', 'Peacock', 'Peanut', 'Pear', 'Pearl', 'Pebble',
  'Pedal', 'Peel', 'Pen', 'Penny', 'Pepper', 'Petal', 'Pickle', 'Pier', 'Pig', 'Pillow', 'Pine', 'Pizza', 'Planet', 'Plank',
  'Plug', 'Plum', 'Pocket', 'Pod', 'Pond', 'Pony', 'Pop', 'Popcorn', 'Potato', 'Pretzel', 'Puck', 'Puddle', 'Pump', 'Punch',
  'Puppet', 'Puzzle', 'Quill', 'Quilt', 'Radio', 'Raft', 'Rain', 'Rainbow', 'Ramp', 'Ranch', 'Range', 'Rattle', 'Raven', 'Record',
  'Reef', 'Reel', 'Remote', 'Rhino', 'Ribbon', 'Rink', 'Rocket', 'Roll', 'Rope', 'Saddle', 'Sail', 'Sauce', 'Saucer', 'Scarf',
  'Scoop', 'Shed', 'Sheep', 'Sheet', 'Shelf', 'Shell', 'Shield', 'Shovel', 'Silk', 'Skate', 'Sled', 'Sleeve', 'Slide', 'Sloth',
  'Snail', 'Snake', 'Soap', 'Sofa', 'Sole', 'Spade', 'Spark', 'Speaker', 'Sponge', 'Spoon', 'Spout', 'Squash', 'Squid', 'Stable',
  'Stage', 'Stamp', 'Statue', 'Steam', 'Stem', 'Stitch', 'Stool', 'Storm', 'Stove', 'Stripe', 'Stump', 'Sugar', 'Sun', 'Surf',
  'Swan', 'Syrup', 'Taco', 'Tank', 'Tape', 'Teapot', 'Tee', 'Tent', 'Thorn', 'Thread', 'Thunder', 'Tide', 'Tiger', 'Tile',
  'Tin', 'Toad', 'Toast', 'Token', 'Towel', 'Tray', 'Tree', 'Trophy', 'Trumpet', 'Tuba', 'Tunnel', 'Turtle', 'Umbrella', 'Valley',
  'Vase', 'Vault', 'Velvet', 'Vine', 'Violin', 'Volcano', 'Waffle', 'Wagon', 'Wallet', 'Walrus', 'Wand', 'Wax', 'Wheel', 'Whisk',
  'Whistle', 'Wig', 'Window', 'Wing', 'Wire', 'Wolf', 'Wool', 'Yolk', 'Zebra', 'Zipper',
];
export const TEAMS = ['Team Sun', 'Team Moon'];
const T = s => s.teamNames || TEAMS;   // the names the players gave their teams on the join screen, if they did
export const BOARD = 20, FIRST = 7, SECOND = 6, NOBODY = 6;
export const TIMES = { clue: 120000, guess: 150000, flash: 1500 };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t || '').toLowerCase().replace(/[^a-z]/g, '');

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const sameCrowd = prev?.teamOf && players.every(p => prev.teamOf[p.pid] !== undefined) && Math.abs(players.filter(p => prev.teamOf[p.pid] === 0).length * 2 - players.length) <= 1;
  const teamOf = {};
  // Teams the players chose on the join screen win, as long as each side has at least two people.
  const chosen = opts?.teams && players.every(p => opts.teams[p.pid] === 0 || opts.teams[p.pid] === 1) && [0, 1].every(t => players.filter(p => opts.teams[p.pid] === t).length >= 2);
  if (chosen) players.forEach(p => (teamOf[p.pid] = opts.teams[p.pid]));
  else if (sameCrowd) players.forEach(p => (teamOf[p.pid] = prev.teamOf[p.pid]));
  else shuffle(players.map(p => p.pid), rnd).forEach((pid, i) => (teamOf[pid] = i % 2));
  const team = t => players.filter(p => teamOf[p.pid] === t).map(p => p.pid);
  // Captains rotate each game.
  const k = (prev?.round || 0);
  // A real person gives the clues whenever a team has one: a bot can't think of a clue, and can't follow one either.
  const isBot = pid => String(pid).startsWith('bot-');
  const captain = [0, 1].map(t => { const real = team(t).filter(pid => !isBot(pid)), pool = real.length ? real : team(t); return pool[k % pool.length]; });
  const first = Math.floor(rnd() * 2);
  const fo = freshOrder(WORDS.length, prev, BOARD, rnd);   // a board's words don't come back until most of the list has been played on this TV
  const words = fo.order.slice(0, BOARD).map(i => WORDS[i]);
  const key = shuffle([...Array(first === 0 ? FIRST : SECOND).fill(0), ...Array(first === 1 ? FIRST : SECOND).fill(1), ...Array(NOBODY).fill('n'), 'x'], rnd);
  return {
    game: 'agents', seenIdx: fo.seenIdx,
    teamNames: Array.isArray(opts?.teamNames) && opts.teamNames.length === 2 ? opts.teamNames.map((n, i) => String(n || TEAMS[i]).slice(0, 18)) : null,
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    teamOf, captain, words, key, revealed: Array(BOARD).fill(false),
    turn: first, phase: 'clue', clue: null, guessesLeft: 0,
    calls: {}, marks: {}, bonus: [0, 0], turnHits: 0, callNote: null,
    votes: {}, winner: null, why: null, round: k + 1,
    history: [], eventId: 0, lastEvent: null, last: null,
    deadline: Date.now() + TIMES.clue,
  };
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const guessers = (s, t) => s.players.filter(p => s.teamOf[p.pid] === t && p.pid !== s.captain[t]).map(p => p.pid);
const left = (s, t) => s.key.filter((k, i) => k === t && !s.revealed[i]).length;
const event = (s, name) => { s.eventId++; s.lastEvent = name; };

// 18 Dec (Tom: "do the other suggested work"): the team that waits is never just watching. Once the clue is in, each of
// them calls whether the guessers will find all the words the clue promised. If most of them call it right, their team
// gets one bonus guess on its next turn.
// 19 Dec (review pick 41): in place of the call, the waiting team marks the words they think the clue means. Their
// read is the clue's number of most-marked words; if more of those are the guessers' words than the guessers found,
// they read it better and get the bonus guess.
export function teamRead(s) {
  if (!s.clue) return [];
  const count = {};
  Object.values(s.marks || {}).forEach(list => (list || []).forEach(i => (count[i] = (count[i] || 0) + 1)));
  return Object.keys(count).map(Number).sort((a, b) => count[b] - count[a] || a - b).slice(0, s.clue.n);
}
function settleCall(s) {
  s.callNote = null;
  if (s.phase !== 'guess' || !s.clue) return;
  const read = teamRead(s); if (!read.length) return;
  const t = 1 - s.turn, good = read.filter(i => s.key[i] === s.turn).length, right = good > s.turnHits;
  if (!s.bonus) s.bonus = [0, 0];
  if (right) s.bonus[t] = 1;
  s.callNote = { team: t, right, read: good, got: s.turnHits, n: s.clue.n, words: read.map(i => s.words[i]) };
}
// 19 Dec (review pick 42): a new captain every turn: when a team's turn ends, the next person on it gives the next clue.
function nextCaptain(s, t) {
  const team = s.players.filter(p => s.teamOf[p.pid] === t).map(p => p.pid), real = team.filter(pid => !String(pid).startsWith('bot-')), pool = real.length ? real : team;
  const i = pool.indexOf(s.captain[t]); s.captain[t] = pool[(i + 1) % pool.length];
}

// Six turns in a row without a single guess: nobody is left to play it (one person gone from each team of two, 23 Dec).
// The team that has found more words wins, instead of the clocks running for ever.
const QUIET = 6;
function endTurn(s, now) {
  settleCall(s);
  s.quiet = s.history.length === (s.seen || 0) ? (s.quiet || 0) + 1 : 0; s.seen = s.history.length;
  if (s.quiet >= QUIET) { const got = [0, 1].map(t => s.key.filter((k, i) => k === t && s.revealed[i]).length); return win(s, got[0] === got[1] ? (left(s, 0) < left(s, 1) ? 0 : 1) : got[0] > got[1] ? 0 : 1, 'quiet'); }
  nextCaptain(s, s.turn);   // also when no clue came (23 Dec): a captain who had left kept the job, and that team never got another turn
  s.marks = {};
  s.turn = 1 - s.turn;
  if (s.skip === s.turn && s.turnSkipped !== s.history.length) { s.turnSkipped = s.history.length; s.skip = null; s.turn = 1 - s.turn; s.skipped = true; } else s.skipped = false;   // the team that hit the trap sits out one turn
  s.clue = null;
  s.votes = {};
  s.phase = 'clue';
  s.deadline = now + TIMES.clue;
}

function win(s, t, why) { s.winner = t; s.why = why; s.phase = 'over'; event(s, 'over'); }

function reveal(s, i, now) {
  s.revealed[i] = true;
  s.votes = {};
  const k = s.key[i];
  s.last = { i, word: s.words[i], key: k };
  s.history.push({ team: s.turn, word: s.words[i], key: k }); { const r = s.reel?.at(-1); if (r) { if (k === s.turn) r.hits.push(s.words[i]); if (k === 'x') r.trap = s.words[i]; } }
  if (k === s.turn) s.turnHits = (s.turnHits || 0) + 1;
  event(s, k === s.turn ? 'hit' : k === 'x' ? 'trap' : 'miss');
  if (k === 'x') { s.skip = s.turn; return endTurn(s, now); }   // 5 Dec (Tom): the trap costs a turn, not the game
  if (left(s, 0) === 0) return win(s, 0, 'found');
  if (left(s, 1) === 0) return win(s, 1, 'found');
  if (k !== s.turn) return endTurn(s, now);
  s.guessesLeft--;
  if (s.guessesLeft <= 0) endTurn(s, now);
}

// A choice goes through once at least half of the team's guessers agree on it.
function tally(s, now) {
  const g = guessers(s, s.turn);
  const need = Math.ceil(g.length / 2);
  const count = {};
  g.forEach(pid => { const v = s.votes[pid]; if (v !== undefined) count[v] = (count[v] || 0) + 1; });
  const pick = Object.entries(count).find(([, n]) => n >= need);
  if (!pick) return;
  if (pick[0] === 'end') endTurn(s, now);
  else reveal(s, Number(pick[0]), now);
}

export function cleanClue(word, board) {
  const w = String(word || '').trim().split(/\s+/)[0] || '';
  if (!/^[A-Za-z'-]{2,20}$/.test(w)) return { ok: false, why: 'One word, letters only.' };
  if (isRude(w)) return { ok: false, why: 'Keep it family-friendly.' };
  const n = norm(w);
  // Too close: the same word, part of a board word ("star" for Starfish), or a clue with the board word inside it
  // ("moonlight"). A short board word (Ant, Ink) only blocks itself and its plural, so "giant" or "pink" still work.
  const hit = board.find(b => { const x = norm(b); return x === n || (n.length >= 3 && x.includes(n)) || (x.length >= 4 ? n.includes(x) : [x + 's', x + 'es', x + 'y'].includes(n)); });
  if (hit) return { ok: false, why: `Too close to "${hit}" on the board.` };
  return { ok: true, word: w.toUpperCase() };
}

export function act(s, pid, a, now = Date.now()) {
  if (!P(s, pid) || !a || s.phase === 'over') return s;
  if (s.phase === 'clue' && a.type === 'clue' && pid === s.captain[s.turn]) {
    const c = cleanClue(a.word, s.words.filter((_, i) => !s.revealed[i]));
    const n = Math.max(1, Math.min(9, Math.round(Number(a.n) || 1)));
    if (!c.ok) return s;
    s.clue = { word: c.word, n }; (s.reel ||= []).push({ pid, clue: c.word, n, hits: [], trap: '' });   // for the highlight reel
    const extra = s.bonus?.[s.turn] || 0;
    s.guessesLeft = n + 1 + extra; s.bonusNow = extra;
    if (s.bonus) s.bonus[s.turn] = 0;
    s.calls = {}; s.marks = {}; s.turnHits = 0; s.callNote = null;
    s.phase = 'guess';
    s.deadline = now + TIMES.guess;
    event(s, 'clue');
  } else if (s.phase === 'guess' && a.type === 'mark' && s.teamOf[pid] !== s.turn) {
    const i = Number(a.i); if (!(i >= 0 && i < BOARD) || s.revealed[i]) return s;
    if (!s.marks) s.marks = {};
    const list = s.marks[pid] || (s.marks[pid] = []), j = list.indexOf(i);
    if (j >= 0) list.splice(j, 1); else if (list.length < s.clue.n) list.push(i); else { list.shift(); list.push(i); }
  } else if (s.phase === 'guess' && a.type === 'vote' && s.teamOf[pid] === s.turn && pid !== s.captain[s.turn]) {
    const v = a.i === 'end' ? 'end' : Number(a.i);
    if (v !== 'end' && (!(v >= 0 && v < BOARD) || s.revealed[v])) return s;
    s.votes[pid] = s.votes[pid] === v ? undefined : v;
    tally(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now()) {
  if (a === 'next' && (s.phase === 'clue' || s.phase === 'guess')) endTurn(s, now);
  return s;
}

export function tick(s, now = Date.now()) {
  if (s.phase !== 'over' && now >= s.deadline) endTurn(s, now);
  return s;
}

const rot = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every time
export function narration(s) {
  if (s.phase === 'clue') return s.history.length === 0 && !s.clue ? `Welcome to Word Turf! ${T(s)[s.turn]} goes first. Captains, check your phones for the secret key.` : `${s.lastEvent === 'trap' ? 'Oh no, the trap! ' : ''}${T(s)[s.turn]}, your captain is thinking.`;
  if (s.phase === 'guess' && s.lastEvent === 'clue') { const w = String(s.clue.word || '').trim().toLowerCase(); return SAY_CLUE.has(w) ? `${w[0].toUpperCase()}${w.slice(1)}.` : ''; }
  if (s.phase === 'over') return s.why === 'trap' ? `Oh no, the trap! ${T(s)[s.winner]} wins!` : s.why === 'quiet' ? `${T(s)[s.winner]} found the most words and wins!` : `${T(s)[s.winner]} found all their words and wins!`;
  return '';
}

export function cue(s) {
  if (s.phase === 'clue') return { sound: 'join', wait: 700, title: T(s)[s.turn], sub: 'Captain, give a clue' };
  if (s.phase === 'guess') return { sound: 'vote', wait: 300 };
  if (s.phase === 'over') return { sound: s.why === 'trap' ? 'lose' : 'win', wait: 1500, title: `${T(s)[s.winner]} Wins!`, sub: s.why === 'trap' ? 'The other team hit the trap' : s.why === 'quiet' ? 'Most words found' : 'All words found', tone: s.why === 'trap' ? 'blood' : 'dawn', fx: s.why === 'trap' ? 'claws' : 'confetti' };
  return null;
}

export function cueEvent(s) {
  if (!s.eventId || !s.last) return null;
  if (s.lastEvent === 'hit') return { id: s.eventId, sound: 'safe', low: true, say: rot(['One of yours!', 'Good find.', 'That is one of yours.', 'Another one claimed.'], s.eventId) };
  if (s.lastEvent === 'miss') return { id: s.eventId, sound: 'death', low: true, say: s.last.key === 'n' ? 'Nobody\'s word.' : 'That one belongs to the other team!' };
  return null;
}

// Bots know the key (they're for testing), and get it wrong sometimes.
// Bots read the clue: they go for the words it fits, right or wrong. A person's own clue word is often one they have no
// link for; then they lean on the key, as a teammate who gets it most of the time (22 Dec).
function read(v, open, mine, sure, rnd) {
  const fits = open.filter(b => linked(b.w, v.clue.word)), team = open.filter(b => b.k === mine), one = l => l[Math.floor(rnd() * l.length)];
  if (fits.length && rnd() < 0.85) return one(fits);
  return rnd() < sure + skill(v) && team.length ? one(team) : one(open.filter(b => b.k !== 'x').length && rnd() < 0.8 ? open.filter(b => b.k !== 'x') : open);
}
export function botAct(v, rnd = Math.random) {
  if (v.canCall && v.clue && v.myMarks.length < v.clue.n && rnd() < 0.5) { const b = read(v, v.board.filter(b => !b.revealed && !v.myMarks.includes(b.i)), 1 - v.team, 0.5, rnd); if (b) return { type: 'mark', i: b.i }; }
  if (v.phase === 'clue' && v.isCaptain && v.myTurn) {
    const open = v.board.filter(b => !b.revealed), words = open.map(b => b.w), said = own(v, 'said', () => new Set());
    const clue = own(v, 'clue|' + words.join(), () => {
      const c = captainClue(open.filter(b => b.k === v.team).map(b => b.w), open.filter(b => b.k !== v.team).flatMap(b => (b.k === 'x' ? [b.w, b.w, b.w] : [b.w])), w => !said.has(w) && cleanClue(w, words).ok, rnd);
      if (c) said.add(c.word);
      return c;
    });
    if (clue) return { type: 'clue', ...clue };
    const word = ['Kitchen', 'Outdoors', 'Travel', 'Music', 'Weather', 'Party', 'Animal', 'Sports', 'Summer', 'Money'].sort(() => rnd() - 0.5).find(w => cleanClue(w, words).ok) || 'Thing';   // before the clue list has loaded
    return { type: 'clue', word, n: 1 };
  }
  if (v.phase === 'guess' && v.myTurn && !v.isCaptain) {
    if (v.humans) return v.humanLead !== null && v.myVote !== v.humanLead ? { type: 'vote', i: v.humanLead } : null;
    const open = v.board.filter(b => !b.revealed);
    // Go along with the card teammates already picked.
    const lead = [...open].sort((a, b) => b.votes.length - a.votes.length)[0];
    if (lead && lead.votes.length && v.myVote !== lead.i) return { type: 'vote', i: lead.i };
    if (v.myVote !== null) return null;
    if (rnd() < (v.guessesLeft <= 1 ? 0.7 : 0.04)) return { type: 'vote', i: 'end' };   // found them all: the spare guess is a gamble
    const pick = read(v, open, v.team, 0.7, rnd);
    return pick ? { type: 'vote', i: pick.i } : null;
  }
  return null;
}

// ---------- views ----------
function boardFor(s, showKey, withVotes) {
  return s.words.map((w, i) => ({
    i, w, revealed: s.revealed[i],
    k: s.revealed[i] || showKey ? s.key[i] : null,
    votes: withVotes ? Object.entries(s.votes).filter(([, v]) => v === i).map(([pid]) => nameOf(s, pid)) : [],
  }));
}

export function tvView(s, now = Date.now()) {
  return {
    phase: s.phase, turn: s.turn, clue: s.clue, guessesLeft: s.guessesLeft,
    board: boardFor(s, s.phase === 'over', true),
    teams: T(s).map((name, t) => ({ name, left: left(s, t), captain: nameOf(s, s.captain[t]), members: s.players.filter(p => s.teamOf[p.pid] === t && p.pid !== s.captain[t]).map(p => p.name) })),
    endVotes: Object.values(s.votes).filter(v => v === 'end').length,
    marked: s.phase === 'guess' ? Object.values(s.marks || {}).filter(l => l && l.length).length : 0,
    callNote: s.callNote, bonusNow: s.phase === 'guess' ? s.bonusNow || 0 : 0,
    left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    winner: s.winner, why: s.why, last: s.last, skipped: !!s.skipped && s.lastEvent === 'trap' ? T(s)[1 - s.turn] : null,
  };
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const t = s.teamOf[pid];
  const isCaptain = s.captain[t] === pid;
  const bot = String(pid).startsWith('bot-');
  return {
    phase: s.phase, team: t, teamName: T(s)[t], isCaptain, myTurn: s.turn === t, turnName: T(s)[s.turn],
    clue: s.clue, guessesLeft: s.guessesLeft, myVote: s.votes[pid] ?? null,
    board: boardFor(s, isCaptain || bot || s.phase === 'over', true),
    need: Math.ceil(guessers(s, s.turn).length / 2), captainName: nameOf(s, s.captain[s.turn]),
    // Bots on a team with real guessers never choose for them: they wait and then back whatever a person picked.
    humans: guessers(s, t).filter(g => !String(g).startsWith('bot-')).length,
    humanLead: (() => { const g = guessers(s, t).find(g => !String(g).startsWith('bot-') && s.votes[g] !== undefined); return g ? s.votes[g] : null; })(),
    left: [left(s, 0), left(s, 1)], winner: s.winner, names: T(s),
    canCall: s.phase === 'guess' && s.turn !== t, myMarks: s.marks?.[pid] || [], bonus: s.bonus?.[t] || 0,
  };
}

// ---------- renderers ----------
const KEY_CLASS = k => (k === 0 ? 'k0' : k === 1 ? 'k1' : k === 'x' ? 'kx' : k === 'n' ? 'kn' : '');
export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase !== 'over' || v.why !== 'trap');
  const side = `<div class="side">${v.teams.map((t, i) => `<div class="scores team t${i} ${v.turn === i && v.phase !== 'over' ? 'ctl' : ''}"><h3>${esc(t.name)}</h3><div class="tscore">${t.left}</div><p class="muted small">words left</p><div class="tmfaces">${[t.captain, ...(t.members || [])].map((n, k) => `<i class="lchip tmf ${k === 0 ? 'captain' : ''}" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('')}</div><p class="small">Captain: <b>${esc(t.captain)}</b></p><p class="muted small">${t.members.map(esc).join(', ')}</p></div>`).join('')}</div>`;
  const grid = `<div class="agrid">${v.board.map(b => `<div class="acard ${b.revealed ? 'rev ' + KEY_CLASS(b.k) : ''} ${v.phase === 'over' && !b.revealed ? 'peek ' + KEY_CLASS(b.k) : ''} ${v.last && v.last.i === b.i ? 'flipnow' : ''}"><span>${esc(b.w)}</span>${b.votes.length ? `<small>${b.votes.map(esc).join(', ')}</small>` : ''}</div>`).join('')}</div>`;
  let status = '';
  if (v.phase === 'clue' && v.skipped) status = `<p class="say trapnote">🕳️ The trap! <b>${esc(v.skipped)}</b> loses a turn.</p>`;
  if (v.phase === 'clue' && v.callNote) status += `<p class="say callnote">🎯 <b class="tc${v.callNote.team}">${esc(v.teams[v.callNote.team].name)}</b> ${v.callNote.right ? 'read the clue better: a bonus guess on their next turn' : 'didn\'t read it better'} (their marks hit ${v.callNote.read}, the guessers found ${v.callNote.got}).</p>`;
  if (v.phase === 'clue') status += `<p class="say"><b class="tc${v.turn}">${esc(v.teams[v.turn].name)}</b>: ${esc(v.teams[v.turn].captain)} is thinking of a clue…</p><p class="muted center">The captain sees which words belong to the team and types one word that links some of them.</p>`;
  if (v.phase === 'guess') status = `<div class="clueline"><span class="tc${v.turn}">${esc(v.teams[v.turn].name)}</span><b>${esc(v.clue.word)}</b><i>${v.clue.n}</i><small>${v.guessesLeft} guess${v.guessesLeft === 1 ? '' : 'es'} left${v.bonusNow ? ' (bonus +1)' : ''}${v.endVotes ? ` · ${v.endVotes} want to stop` : ''}${v.marked ? ` · ${esc(v.teams[1 - v.turn].name)}: ${v.marked} marked their guesses` : ''}</small></div><p class="muted center">${esc(v.teams[v.turn].name)}: on your phones, tap the ${v.clue.n} word${v.clue.n === 1 ? '' : 's'} you think go${v.clue.n === 1 ? 'es' : ''} with “${esc(v.clue.word)}”.</p>`;
  if (v.phase === 'over') status = `<h2 class="${v.why === 'trap' ? 'lose' : 'win'}">${v.why === 'trap' ? 'The trap!' : v.why === 'quiet' ? 'Most words found!' : 'All words found!'} <span class="tc${v.winner}">${esc(v.teams[v.winner].name)}</span> wins</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  const ctl = v.phase === 'over' ? '' : `<button class="btn ghost" data-host="next">End ${esc(v.teams[v.turn].name)}'s turn</button>`;
  // The card just turned shows big for a moment (3 Dec, like Salad Bowl's guessed name)
  const lk = v.last ? `${v.last.i}` : ''; if (lk && lk !== bigSeen.k) bigSeen = { k: lk, at: Date.now() };
  const lastBig = v.last && v.phase !== 'over' && Date.now() - bigSeen.at < 2600 ? `<div class="gotfly ${KEY_CLASS(v.last.key)}" data-k="${v.last.i}"><small>${v.last.key === 'x' ? 'The trap!' : v.last.key === 'n' ? 'Nobody\'s' : 'A team card'}</small><b>${esc(v.last.word)}</b></div>` : '';
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${status}${grid}${ctl}</div>${side}</div>${lastBig}`;
}

export function renderPhone(v, el, send) {
  let h = '';
  // The captain sees the colours while giving the clue; the rest of the game they sit under a hold button, like a role
  // card (8 Dec: the whole key was on the captain's phone while teammates guessed beside them).
  const keyOn = v.phase === 'over' || (v.isCaptain && v.phase === 'clue' && v.myTurn), keyHeld = v.isCaptain && !keyOn;
  const grid = (clickable, mark) => `<div class="agrid small">${v.board.map(b => `<button class="acard ${b.revealed ? 'rev ' + KEY_CLASS(b.k) : keyOn ? 'peek ' + KEY_CLASS(b.k) : ''} ${(mark ? (v.myMarks || []).includes(b.i) : v.myVote === b.i) ? 'mine' : ''}${b.w.length >= 8 ? ' w8' : b.w.length >= 7 ? ' w7' : ''}" ${clickable && !b.revealed ? `${mark ? 'data-m' : 'data-v'}="${b.i}"` : 'disabled'}${keyHeld && !b.revealed && KEY_CLASS(b.k) ? ` data-k="${KEY_CLASS(b.k)}"` : ''}><span>${esc(b.w)}</span>${b.votes.length ? `<small>${b.votes.length}</small>` : ''}</button>`).join('')}</div>`;
  const head = `<p class="muted"><b class="tc${v.team}">${esc(v.teamName || '')}</b>${v.isCaptain ? ' · <b>Captain</b>' : ''} · words left: ${esc(v.names?.[0] || 'Sun')} ${v.left?.[0]} · ${esc(v.names?.[1] || 'Moon')} ${v.left?.[1]}</p>`;
  // The waiting team marks the words it thinks the clue means (review pick 41).
  const marking = v.canCall && v.clue && !v.isCaptain;
  const call = marking ? `<div class="acall"><p class="small">Tap the <b>${v.clue.n}</b> word${v.clue.n === 1 ? '' : 's'} you think “<b>${esc(v.clue.word)}</b>” means (${v.myMarks.length} of ${v.clue.n}). Read it better than them and your team gets a bonus guess.</p></div>` : '';
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2>';
  else if (v.phase === 'over') h = `${head}<h2 class="${v.winner === v.team ? 'win' : 'lose'}">${v.winner === v.team ? 'Your team won!' : 'Your team lost'}</h2>${grid(false)}`;
  else if (v.isCaptain && v.phase === 'clue' && v.myTurn) h = `${head}<h2>You give the clue</h2><div class="ahelp"><p>Only you can see the colors. Your team must find the words in <b class="tc${v.team}">your color</b>.</p><p>Type <b>one word</b> that links some of them, and <b>how many</b> it links. Example: <i>ocean 2</i> for CORAL and SHELL.</p><p>Don't lead them to the <b>black trap</b>: picking it costs your team its next turn.</p></div>${grid(false)}<form id="af2"><div class="row"><input id="cw" maxlength="20" placeholder="One word" autocomplete="off" required><input id="cn" type="number" inputmode="numeric" min="1" max="9" value="2" class="num" required></div><p class="lose" id="err"></p><button class="btn" type="submit">Send clue</button></form>`;
  else if (v.isCaptain) h = `${head}<h2>${v.myTurn ? 'Your team is guessing' : `${esc(v.turnName)}'s turn`}</h2>${v.clue ? `<p class="say">Clue: <b>${esc(v.clue.word)} ${v.clue.n}</b></p>` : ''}<p class="muted">No hints, no faces!</p>${grid(false)}<button class="btn ghost" id="holdkey" data-opt>👁 Hold to see the colors</button>${call}`;
  else if (v.phase === 'guess' && v.myTurn) h = `${head}<div class="clueline small"><b>${esc(v.clue.word)}</b><i>${v.clue.n}</i></div><div class="ahelp"><p>${esc(v.captainName)} says <b>${v.clue.n}</b> word${v.clue.n === 1 ? '' : 's'} on the board go${v.clue.n === 1 ? 'es' : ''} with “<b>${esc(v.clue.word)}</b>”. <b>Tap the one you think it is.</b></p><p>${v.need > 1 ? `It is picked when ${v.need} teammates tap the same word.` : 'Your tap picks it.'} Right: keep going (${v.guessesLeft} guess${v.guessesLeft === 1 ? '' : 'es'} left). Wrong: your turn ends.</p></div>${grid(true)}<button class="btn ghost ${v.myVote === 'end' ? 'on' : ''}" data-v="end">Stop guessing</button>`;
  else h = `${head}<h2>${v.myTurn ? `${esc(v.captainName)} is thinking of a clue…` : `${esc(v.turnName)}'s turn`}</h2><p class="muted">${v.myTurn ? 'Next you will get a one-word clue and tap the words that match it.' : (marking ? 'Mark your guesses below, then watch them.' : 'You mark your guesses once they have a clue.')}</p>${v.clue && !v.myTurn ? `<p class="say">Their clue: <b>${esc(v.clue.word)} ${v.clue.n}</b></p>` : ''}${call}${grid(marking, true)}`;
  el.innerHTML = h;
  el.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => send({ type: 'mark', i: Number(b.dataset.m) })));
  el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => send({ type: 'vote', i: b.dataset.v === 'end' ? 'end' : Number(b.dataset.v) })));
  const hk = el.querySelector('#holdkey');
  if (hk) {
    const show = on => e => { e?.preventDefault?.(); el.querySelectorAll('[data-k]').forEach(c => { c.classList.toggle('peek', on); c.classList.toggle(c.dataset.k, on); }); };
    hk.addEventListener('pointerdown', show(true));
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => hk.addEventListener(t, show(false)));
    hk.addEventListener('keydown', e => (e.key === ' ' || e.key === 'Enter') && show(true)(e));
    hk.addEventListener('keyup', show(false));
    hk.addEventListener('contextmenu', e => e.preventDefault());
  }
  const f = el.querySelector('#af2');
  if (f) f.onsubmit = e => {
    e.preventDefault();
    const r = cleanClue(f.querySelector('#cw').value, v.board.filter(b => !b.revealed).map(b => b.w));
    if (!r.ok) { f.querySelector('#err').textContent = r.why; return; }
    f.querySelector('button').disabled = true;
    send({ type: 'clue', word: r.word, n: Number(f.querySelector('#cn').value) });
  };
}

let bigSeen = { k: '', at: 0 };   // the last turned card shows big only right after it turns

// Characters react (18 Dec): a found word cheers the guessing team, the trap groans, a right call beams, the winners pop.
export function moments(v) {
  const team = t => v.teams[t] ? [v.teams[t].captain, ...v.teams[t].members] : [];
  if (v.phase === 'over') return v.winner === 0 || v.winner === 1 ? team(v.winner).map((n, i) => [n, 'wow', i ? 0 : 1]) : [];
  if (v.phase === 'clue' && v.callNote) return team(v.callNote.team).map((n, i) => [n, 'happy', i ? 0 : 1]);
  if (v.phase === 'guess' && v.last && v.last.key === v.turn) return team(v.turn).map(n => [n, 'happy', 0]);
  return [];
}

// The highlight reel (js/reel.js): the clue that led straight into the trap, then the clue that found the most words.
export function reelPicks(s) {
  const all = s.reel || [], trap = all.filter(x => x.trap).at(-1), best = all.filter(x => x.hits.length > 1 && x !== trap).sort((a, b) => b.hits.length - a.hits.length)[0];
  return [trap && { kind: 'trap', ...trap }, best && { kind: 'best', ...best }].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => x.kind === 'trap' ? quote({ kick: 'Straight into the trap', text: x.trap, tone: 'false', by: [nameOf(s, x.pid)], byLine: `The clue was ${x.clue}, from`, mood: 'sad', foot: 'Not that one!' })
    : quote({ kick: 'The clue of the game', text: x.clue, by: [nameOf(s, x.pid)], byLine: 'Clue by', mid: `${x.hits.length} words found`, foot: x.hits.slice(0, 4).join(', ') + (x.hits.length > 4 ? '…' : ''), end: 'cheer' }));
}
