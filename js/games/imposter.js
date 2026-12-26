// Category Crasher: everyone gets the same secret word except one player, who only knows the category.
// Players take turns typing a one-word clue (from 5 players everyone types at once), then vote on who the imposter is.
// If the imposter is caught, they pick the word from six for points. A game is several rounds with a new imposter
// each time, and ends on the podium (C046, C130; 8 Dec).
import { esc, peekChip } from '../ui.js';
import { isRude } from '../names.js';
import { winnerLine, winnerSay, topNames } from './say.js';
import { quote } from '../reel.js';
import { MORE } from './imposter-more.js';

export const meta = {
  id: 'imposter',
  name: 'Category Crasher',
  min: 4,
  max: 12,
  mins: 15,
  blurb: 'Everyone knows the secret word except one faker. Give clues, find the imposter, and score over several rounds.',
};

// Each secret word, with a few good one-word hints (bots use these as clues).
export const WORDS = {
  "Animals": {
    "Penguin": ["ice", "tuxedo", "waddle"],
    "Giraffe": ["neck", "tall", "spots"],
    "Kangaroo": ["pouch", "hop", "Australia"],
    "Octopus": ["tentacles", "ink", "eight"],
    "Elephant": ["trunk", "ivory", "memory"],
    "Squirrel": ["acorn", "bushy", "tree"],
    "Shark": ["fin", "teeth", "jaws"],
    "Owl": ["hoot", "night", "wise"],
    "Zebra": ["stripes", "Africa", "safari"],
    "Turtle": ["shell", "slow", "pond"],
    "Flamingo": ["pink", "leg", "lawn"],
    "Hedgehog": ["spiky", "roll", "quills"],
    "Camel": ["hump", "desert", "thirst"],
    "Dolphin": ["flipper", "clicks", "smart"],
    "Spider": ["web", "legs", "creepy"],
  },
  "Food": {
    "Pizza": ["slice", "cheese", "delivery"],
    "Pancakes": ["syrup", "stack", "flip"],
    "Tacos": ["shell", "Tuesday", "salsa"],
    "Sushi": ["rice", "raw", "chopsticks"],
    "Popcorn": ["movie", "butter", "kernel"],
    "Spaghetti": ["noodles", "meatballs", "twirl"],
    "Burrito": ["wrap", "beans", "tortilla"],
    "Waffles": ["squares", "syrup", "iron"],
    "Pretzel": ["twist", "salty", "mall"],
    "Nachos": ["chips", "melted", "stadium"],
    "Lasagna": ["layers", "oven", "baked"],
    "Cupcake": ["frosting", "sprinkles", "party"],
    "Hot dog": ["bun", "mustard", "ballpark"],
    "Pickle": ["dill", "sour", "jar"],
    "Watermelon": ["seeds", "summer", "juicy"],
  },
  "Places": {
    "Beach": ["sand", "waves", "towel"],
    "Airport": ["gate", "luggage", "security"],
    "Library": ["books", "quiet", "shush"],
    "Hospital": ["nurse", "doctor", "emergency"],
    "Zoo": ["cages", "animals", "exhibits"],
    "Movie theater": ["screen", "popcorn", "seats"],
    "Castle": ["king", "moat", "tower"],
    "Desert": ["sand", "cactus", "dry"],
    "Volcano": ["lava", "eruption", "ash"],
    "Museum": ["exhibit", "statue", "history"],
    "Space station": ["orbit", "astronaut", "gravity"],
    "Farm": ["barn", "tractor", "cows"],
    "Gym": ["weights", "sweat", "treadmill"],
    "Bowling alley": ["pins", "strike", "shoes"],
    "Ski lodge": ["fireplace", "slopes", "cocoa"],
  },
  "Jobs": {
    "Firefighter": ["hose", "ladder", "siren"],
    "Astronaut": ["rocket", "moon", "helmet"],
    "Chef": ["kitchen", "recipe", "apron"],
    "Dentist": ["teeth", "floss", "drill"],
    "Pilot": ["cockpit", "wings", "runway"],
    "Teacher": ["classroom", "homework", "chalk"],
    "Plumber": ["pipes", "wrench", "leak"],
    "Magician": ["wand", "rabbit", "tricks"],
    "Lifeguard": ["whistle", "pool", "rescue"],
    "Detective": ["clues", "magnifying", "mystery"],
    "Farmer": ["crops", "tractor", "overalls"],
    "Mail carrier": ["letters", "stamps", "mailbox"],
    "Barber": ["haircut", "clippers", "pole"],
    "Referee": ["whistle", "stripes", "foul"],
    "Zookeeper": ["feeding", "animals", "cages"],
  },
  "Sports": {
    "Soccer": ["goal", "kick", "cleats"],
    "Basketball": ["hoop", "dribble", "court"],
    "Tennis": ["racket", "serve", "love"],
    "Golf": ["club", "hole", "tee"],
    "Hockey": ["puck", "ice", "stick"],
    "Baseball": ["bat", "diamond", "inning"],
    "Bowling": ["pins", "strike", "lane"],
    "Surfing": ["wave", "board", "wipeout"],
    "Skiing": ["slopes", "poles", "lift"],
    "Boxing": ["gloves", "ring", "punch"],
    "Volleyball": ["spike", "net", "sand"],
    "Swimming": ["laps", "goggles", "pool"],
    "Karate": ["belt", "chop", "dojo"],
    "Skateboarding": ["ramp", "wheels", "ollie"],
    "Archery": ["arrow", "bow", "target"],
  },
  "Around the house": {
    "Toaster": ["bread", "crumbs", "pop"],
    "Vacuum": ["suction", "carpet", "dust"],
    "Bathtub": ["bubbles", "soak", "faucet"],
    "Couch": ["cushions", "sit", "nap"],
    "Fridge": ["cold", "magnets", "leftovers"],
    "Lamp": ["bulb", "shade", "light"],
    "Toothbrush": ["bristles", "paste", "brush"],
    "Pillow": ["fluffy", "sleep", "case"],
    "Microwave": ["beep", "reheat", "zap"],
    "Doorbell": ["ring", "visitor", "ding"],
    "Ceiling fan": ["spin", "blades", "breeze"],
    "Laundry basket": ["clothes", "hamper", "dirty"],
    "Remote control": ["buttons", "channel", "clicker"],
    "Mirror": ["reflection", "glass", "selfie"],
    "Staircase": ["steps", "railing", "climb"],
  },
  "Things": {
    "Umbrella": ["rain", "open", "handle"],
    "Backpack": ["straps", "school", "zipper"],
    "Bicycle": ["pedals", "wheels", "helmet"],
    "Guitar": ["strings", "strum", "chords"],
    "Camera": ["photo", "lens", "flash"],
    "Balloon": ["helium", "float", "pop"],
    "Candle": ["wax", "flame", "wick"],
    "Scissors": ["cut", "blades", "paper"],
    "Trampoline": ["bounce", "jump", "springs"],
    "Telescope": ["stars", "lens", "planets"],
    "Skateboard": ["wheels", "deck", "ramp"],
    "Snow globe": ["shake", "glass", "flakes"],
    "Kite": ["string", "wind", "tail"],
    "Compass": ["north", "needle", "directions"],
    "Headphones": ["music", "ears", "wireless"],
  },
  "Holidays": {
    "Thanksgiving": ["turkey", "pie", "gratitude"],
    "Halloween": ["costume", "candy", "pumpkin"],
    "Christmas": ["tree", "Santa", "presents"],
    "Birthday": ["cake", "candles", "party"],
    "New Year": ["midnight", "countdown", "resolution"],
    "Fourth of July": ["fireworks", "flag", "cookout"],
    "Valentine's Day": ["hearts", "roses", "love"],
    "Easter": ["eggs", "bunny", "basket"],
    "Graduation": ["cap", "gown", "diploma"],
    "Wedding": ["bride", "rings", "vows"],
    "Hanukkah": ["menorah", "candles", "dreidel"],
    "St. Patrick's Day": ["green", "shamrock", "luck"],
    "Mother's Day": ["flowers", "mom", "brunch"],
    "April Fools": ["prank", "joke", "gotcha"],
    "Snow day": ["sledding", "cancelled", "shovel"],
  },
  "Weather": {
    "Tornado": ["funnel", "Kansas", "twister"],
    "Rainbow": ["colors", "arc", "gold"],
    "Blizzard": ["whiteout", "snow", "cold"],
    "Thunderstorm": ["rumble", "lightning", "rain"],
    "Heat wave": ["hot", "sweat", "sun"],
    "Fog": ["mist", "gray", "hazy"],
    "Hail": ["ice", "balls", "dents"],
    "Hurricane": ["eye", "coast", "evacuate"],
    "Drizzle": ["light", "sprinkle", "damp"],
    "Sunset": ["orange", "evening", "horizon"],
    "Snowflake": ["unique", "crystal", "frozen"],
    "Lightning": ["bolt", "flash", "strike"],
    "Breeze": ["gentle", "wind", "cool"],
    "Icicle": ["drip", "frozen", "pointy"],
    "Puddle": ["splash", "boots", "rain"],
  },
  "Movies": {
    "Superhero": ["cape", "powers", "villain"],
    "Cartoon": ["animated", "drawn", "Saturday"],
    "Horror": ["scary", "scream", "ghost"],
    "Musical": ["songs", "dance", "Broadway"],
    "Western": ["cowboy", "horse", "saloon"],
    "Pirates": ["treasure", "ship", "parrot"],
    "Dinosaurs": ["fossil", "roar", "extinct"],
    "Robots": ["metal", "beep", "machine"],
    "Aliens": ["UFO", "space", "green"],
    "Zombies": ["undead", "brains", "shuffle"],
    "Spies": ["secret", "gadget", "agent"],
    "Princess": ["crown", "castle", "tiara"],
    "Wizard": ["wand", "spell", "robe"],
    "Ninja": ["stealth", "stars", "black"],
    "Car chase": ["speed", "police", "crash"],
  },
};
for (const [cat, words] of Object.entries(MORE)) Object.assign(WORDS[cat], words);   // Slip of the Tongue's cards (18 Dec)

// Four more categories (review 19 Dec: Animals came back in the second game of ten in a row).
const NEWCATS = {
  "Music": { "Guitar": ["strings", "strum", "rock"], "Drums": ["beat", "sticks", "loud"], "Piano": ["keys", "black", "white"], "Violin": ["bow", "orchestra", "strings"], "Trumpet": ["brass", "blow", "jazz"], "Microphone": ["sing", "stage", "loud"], "Choir": ["voices", "church", "sing"], "Headphones": ["ears", "listen", "music"], "Karaoke": ["sing", "screen", "lyrics"], "Harmonica": ["mouth", "blues", "blow"], "Tambourine": ["shake", "jingle", "hand"], "Lullaby": ["baby", "sleep", "soft"], "Concert": ["crowd", "tickets", "stage"], "Banjo": ["country", "pluck", "strings"], "Xylophone": ["mallet", "bars", "notes"] },
  "School": { "Backpack": ["straps", "books", "carry"], "Recess": ["playground", "break", "outside"], "Homework": ["evening", "worksheet", "due"], "Cafeteria": ["lunch", "trays", "line"], "Principal": ["office", "boss", "trouble"], "Spelling bee": ["letters", "contest", "words"], "Field trip": ["bus", "museum", "permission"], "Chalkboard": ["chalk", "write", "eraser"], "Report card": ["grades", "parents", "term"], "Locker": ["hallway", "combination", "metal"], "School bus": ["yellow", "stop", "driver"], "Science fair": ["volcano", "poster", "project"], "Pop quiz": ["surprise", "test", "pencil"], "Gym class": ["sneakers", "dodgeball", "whistle"], "Yearbook": ["photos", "sign", "class"] },
  "Vehicles": { "Bicycle": ["pedal", "wheels", "helmet"], "Submarine": ["underwater", "periscope", "navy"], "Helicopter": ["blades", "hover", "rescue"], "Tractor": ["farm", "field", "slow"], "Fire truck": ["ladder", "siren", "red"], "Skateboard": ["tricks", "wheels", "ramp"], "Hot air balloon": ["basket", "float", "flame"], "Canoe": ["paddle", "lake", "narrow"], "Ice cream truck": ["jingle", "summer", "cone"], "Rocket": ["launch", "space", "countdown"], "Scooter": ["kick", "handlebars", "sidewalk"], "Taxi": ["fare", "yellow", "meter"], "Sailboat": ["wind", "mast", "sea"], "Tow truck": ["hook", "breakdown", "pull"], "Golf cart": ["course", "slow", "electric"] },
  "Clothes": { "Pajamas": ["bed", "comfy", "night"], "Raincoat": ["wet", "hood", "puddle"], "Tuxedo": ["formal", "bow tie", "wedding"], "Flip-flops": ["beach", "toes", "summer"], "Scarf": ["neck", "winter", "wrap"], "Mittens": ["hands", "snow", "wool"], "Bathrobe": ["fluffy", "towel", "morning"], "Sweater": ["knit", "warm", "itchy"], "Baseball cap": ["brim", "sun", "team"], "Overalls": ["straps", "denim", "farmer"], "Swimsuit": ["pool", "wet", "beach"], "Apron": ["kitchen", "tie", "cook"], "Rain boots": ["rubber", "mud", "puddle"], "Bow tie": ["neck", "fancy", "knot"], "Onesie": ["baby", "snaps", "cozy"] },
};
Object.assign(WORDS, NEWCATS);

const wordsIn = c => Object.keys(WORDS[c] || {});

export const TIMES = { clue: 45000, discuss: 60000, guess: 30000, reveal: 4000 };
export const PTS = { escaped: 3, guessed: 2, crew: 1, vote: 1 };   // the imposter getting away; guessing the word when caught; each of the crew on a catch; a vote that named them
export const FAST_FROM = 5;   // from 5 players everyone types their clue at once (C130)
const CLUE_ROUNDS = 2;

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = w => String(w || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]/g, '');
const sameWord = (a, b) => { const x = norm(a), y = norm(b); return !!x && (x === y || x === y + 's' || x + 's' === y || x === y + 'es' || x + 'es' === y); };

// The caught imposter's typed guess (Tom, 26 Dec: they have to know it, not pick it out of six). A slip of the finger still
// counts: one wrong letter from five letters up, two from nine, unless that spells another word of the category.
const slips = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);   // two letters swapped
  }
  return d[a.length][b.length];
};
export function rightGuess(text, word, category) {
  const bare = t => String(t || '').trim().replace(/^(a|an|the)\s+/i, ''), t = bare(text), a = norm(t), b = norm(bare(word));
  if (!a) return false;
  if (sameWord(t, bare(word))) return true;
  if (wordsIn(category).some(w => w !== word && sameWord(t, bare(w)))) return false;
  return slips(a, b) <= (b.length >= 9 ? 2 : b.length >= 5 ? 1 : 0);
}
// Tidy the guess: it goes up on the TV.
export function cleanGuess(text) {
  const t = String(text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (!norm(t)) return { ok: false, why: 'Type your guess first.' };
  return isRude(t) ? { ok: false, why: 'Keep it family-friendly.' } : { ok: true, text: t };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const scores = {};
  players.forEach(p => (scores[p.pid] = 0));
  const s = {
    game: 'imposter', round: (prev?.round || 0) + 1, rnd: 0, rounds: opts.short ? 2 : opts.long ? 5 : 3,
    cats: opts.category && WORDS[opts.category] ? [opts.category] : Object.keys(WORDS),
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    fast: players.length >= FAST_FROM,   // everyone types their clue at the same time each lap
    scores, been: [], usedWords: [...(prev?.usedWords || [])].slice(-300), usedCats: [...(prev?.usedCats || [])].slice(-8), last: prev?.imposter || null,
  };
  newRound(s, Date.now(), rnd);
  return s;
}
// A new round: a new word, and an imposter who hasn't been one yet this game (never the last one twice running).
function newRound(s, now, rnd = Math.random) {
  const used = new Set(s.usedWords);
  let category, word;
  for (let i = 0; i < 50; i++) {
    // Categories the last few rounds (this game and the games before) used are skipped while others are left.
    const fresh = s.cats.filter(c => !(s.usedCats || []).includes(c)), pool = fresh.length && i < 40 ? fresh : s.cats;
    category = pool[Math.floor(rnd() * pool.length)];
    const list = wordsIn(category);
    word = list[Math.floor(rnd() * list.length)];
    if (!used.has(word)) break;
  }
  s.usedWords = [...s.usedWords, word].slice(-300); s.usedCats = [...(s.usedCats || []), category].slice(-8);
  let pool = s.players.filter(p => !s.been.includes(p.pid) && p.pid !== s.last);
  if (!pool.length) { s.been = []; pool = s.players.filter(p => p.pid !== s.last); }
  if (!pool.length) pool = s.players;
  const imposter = pool[Math.floor(rnd() * pool.length)].pid;
  s.been.push(imposter); s.last = imposter;
  Object.assign(s, {
    phase: 'roles', category, word, imposter, order: shuffle(s.players.map(p => p.pid), rnd), turn: 0,
    clues: [], pending: {}, ready: {}, votes: {}, readyVote: {}, guess: null, caught: false, result: null,
    tally: null, accused: null, gained: {}, deadline: 0,
  });
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const current = s => s.order[s.turn % s.order.length];
const lap = s => Math.floor(s.turn / s.order.length) + 1;

function startClues(s, now) { s.phase = 'clues'; s.turn = 0; s.deadline = now + TIMES.clue; }

function addClue(s, pid, text, now) {
  s.clues.push({ pid, text, lap: lap(s) });
  s.turn++;
  if (s.turn >= s.order.length * CLUE_ROUNDS) { s.phase = 'discuss'; s.readyVote = {}; s.deadline = now + TIMES.discuss; }
  else s.deadline = now + TIMES.clue;
}

// Fast mode: when everyone's clue is in (or time is up), reveal the whole lap in seating order.
function flushLap(s, now) {
  const l = lap(s);
  s.order.forEach(pid => s.clues.push({ pid, text: s.pending[pid] || '(no clue)', lap: l }));
  s.pending = {};
  s.turn += s.order.length;
  if (s.turn >= s.order.length * CLUE_ROUNDS) { s.phase = 'discuss'; s.readyVote = {}; s.deadline = now + TIMES.discuss; }
  else s.deadline = now + TIMES.clue;
}

// Tidy a clue: one word (or a short phrase up to 2 words), not the secret word, nothing rude.
export function cleanClue(text, word) {
  let t = String(text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim();
  t = t.split(' ').slice(0, 2).join(' ').slice(0, 20);
  if (!t) return { ok: false, why: 'Type a clue first.' };
  if (word && (norm(t).includes(norm(word)) || norm(word).split('').length > 3 && t.split(' ').some(x => sameWord(x, word)))) return { ok: false, why: 'You can\'t use the secret word itself!' };
  if (isRude(t)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: t };
}

function score(s) {
  const g = {};
  s.players.forEach(p => (g[p.pid] = 0));
  if (s.result === 'caught' || s.result === 'guessed') {
    // The crew keeps its catch even when the imposter guesses the word (C046: the guess is for points, not a steal).
    s.players.forEach(p => { if (p.pid !== s.imposter) g[p.pid] += PTS.crew; });
    if (s.result === 'guessed') g[s.imposter] += PTS.guessed;
  } else {
    g[s.imposter] += PTS.escaped;
  }
  // A vote for the imposter scores even when the room picked someone else (review pick #1, 19 Dec: most games ended
  // in a tie for first, because the whole crew scored the same).
  Object.entries(s.votes).forEach(([pid, t]) => { if (t === s.imposter && pid !== s.imposter) g[pid] += PTS.vote; });
  Object.entries(g).forEach(([pid, n]) => (s.scores[pid] = (s.scores[pid] || 0) + n));
  s.gained = g;
}

function resolveVote(s, now) {
  const count = {};
  Object.values(s.votes).forEach(t => (count[t] = (count[t] || 0) + 1));
  const ranked = Object.entries(count).sort((a, b) => b[1] - a[1]);
  const top = ranked[0];
  const tie = ranked[1] && ranked[1][1] === top[1];
  s.tally = ranked.map(([pid, c]) => ({ name: nameOf(s, pid), count: c }));
  s.accused = !top || tie ? null : top[0];
  s.caught = s.accused === s.imposter;
  if (s.caught) {
    s.phase = 'guess'; s.deadline = now + TIMES.guess;
  } else { s.result = 'escaped'; endRound(s); }
}

function resolveGuess(s, text) {
  s.guess = text || '';
  s.result = rightGuess(s.guess, s.word, s.category) ? 'guessed' : 'caught';
  endRound(s);
}
// The round's result: the reveal card, then the next round, or the podium after the last one.
function endRound(s) {
  if (Object.keys(s.votes).length > 1) (s.reel ||= []).push({ who: s.imposter, word: s.word, cat: s.category, how: s.result, guess: s.guess || '', clues: s.clues.filter(c => c.pid === s.imposter && c.text !== '(no clue)').map(c => c.text), right: Object.keys(s.votes).filter(p => p !== s.imposter && s.votes[p] === s.imposter), wrong: Object.keys(s.votes).filter(p => p !== s.imposter && s.votes[p] !== s.imposter) });   // for the highlight reel
  score(s); s.phase = 'result'; s.deadline = 0; }
function afterResult(s, now, rnd) {
  s.rnd++; s.round++;
  if (s.rnd >= s.rounds) { s.phase = 'over'; s.deadline = 0; return; }
  newRound(s, now, rnd);
}

export function act(s, pid, a, now = Date.now()) {
  if (!P(s, pid) || !a) return s;
  if (s.phase === 'roles' && a.type === 'ready') {
    s.ready[pid] = true;
    if (s.players.every(p => s.ready[p.pid])) startClues(s, now);
  } else if (s.phase === 'clues' && a.type === 'clue' && s.fast) {
    const c = cleanClue(a.text, pid === s.imposter ? null : s.word);
    if (c.ok && !s.pending[pid]) { s.pending[pid] = c.text; if (s.order.every(p => s.pending[p])) flushLap(s, now); }
  } else if (s.phase === 'clues' && a.type === 'clue' && current(s) === pid) {
    const c = cleanClue(a.text, pid === s.imposter ? null : s.word);
    // The imposter doesn't know the word, so they can't be blocked for "using" it; a lucky hit still counts.
    if (c.ok) addClue(s, pid, c.text, now);
  } else if (s.phase === 'discuss' && a.type === 'readyVote') {
    // Ready to vote from the phones (Tom, 3 Dec): once everyone has tapped it, voting starts without the remote.
    (s.readyVote ||= {})[pid] = true;
    if (s.players.every(p => s.readyVote[p.pid])) { s.phase = 'vote'; s.votes = {}; }
  } else if (s.phase === 'vote' && a.type === 'vote' && a.target !== pid && P(s, a.target)) {
    s.votes[pid] = a.target;
    if (s.players.every(p => s.votes[p.pid])) resolveVote(s, now);
  } else if (s.phase === 'guess' && a.type === 'guess' && pid === s.imposter) {
    const g = cleanGuess(a.text); if (g.ok) resolveGuess(s, g.text);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'result') { afterResult(s, now, rnd); return s; }
  if (s.phase === 'roles') startClues(s, now);
  else if (s.phase === 'clues') { if (s.fast) flushLap(s, now); else addClue(s, current(s), '(skipped)', now); }
  else if (s.phase === 'discuss') { s.phase = 'vote'; s.votes = {}; }
  else if (s.phase === 'vote') { if (Object.keys(s.votes).length) resolveVote(s, now); else { s.result = 'escaped'; endRound(s); } }
  else if (s.phase === 'guess') resolveGuess(s, '');
  return s;
}

export function tick(s, now = Date.now()) {
  if (s.phase === 'clues' && now >= s.deadline) { if (s.fast) flushLap(s, now); else addClue(s, current(s), '(no clue)', now); }
  else if (s.phase === 'discuss' && now >= s.deadline) { s.phase = 'vote'; s.votes = {}; }
  else if (s.phase === 'guess' && now >= s.deadline) resolveGuess(s, '');
  return s;
}

export function narration(s) {
  switch (s.phase) {
    case 'roles': return 'Check your phone for the secret word. One of you didn\'t get it. That\'s the imposter.';
    case 'clues': return s.turn === 0 ? `The category is ${s.category}. ${s.fast ? 'Everyone types a one word clue at once.' : 'Take turns giving one word clues.'} Not too obvious, or the imposter will catch on.` : '';
    case 'discuss': return 'All the clues are in. Who doesn\'t know the word? Talk it over.';
    case 'vote': return 'Time to vote. Who is the imposter?';
    case 'guess': return 'You caught the imposter! But wait. One guess. If they can guess the secret word, they still score.';
    case 'result': return s.result === 'caught' ? `The imposter is caught! The word was ${s.word}.` : s.result === 'guessed' ? `They guessed it! The word was ${s.word}. Two points for the imposter.` : `The imposter got away! The word was ${s.word}.`;
    case 'over': return winnerSay(ranking(s), undefined, 'We have a winner.');
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'roles': return { sound: 'join', wait: 600, title: s.rnd === 0 ? 'Category Crasher' : `Round ${s.rnd + 1} of ${s.rounds}`, sub: s.rnd === 0 ? 'One of you only knows the category' : 'A new word. A new imposter.' };
    case 'clues': return s.turn === 0 ? { sound: 'vote', wait: 600, title: s.category, sub: 'Give a one-word clue' } : null;
    case 'discuss': return { sound: 'dawn', wait: 1800, title: 'Discuss', sub: 'Who doesn\'t know the word?', tone: 'dawn' };
    case 'vote': return { sound: 'vote', wait: 500, title: 'The Vote', sub: 'Choose on your phone' };
    case 'guess': return { sound: 'drumroll', after: 'death', wait: 2300, react: 'gasp', flash: 'buzz', flashAt: 1800 };
    // The full-screen card (renderTV's .ipstage) is the moment: no title card, win or lose sound, or line before its
    // stamp lands (8 Dec: they gave the result away while the card was still face down). A held card keeps the line
    // until it turns (js/tv.js).
    case 'result': return { wait: 3000, sayAt: 3000, waitTurn: true };   // the guess line ('But wait...') finishes first
    case 'over': return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

const VAGUE = ['classic', 'popular', 'everyday', 'famous', 'fun', 'loud', 'colorful', 'old-school', 'modern', 'childhood', 'weekend', 'family', 'iconic', 'common', 'big', 'small', 'noisy', 'cozy', 'messy', 'fancy', 'cheap', 'expensive', 'seasonal', 'nostalgic', 'trendy', 'simple', 'tricky', 'relaxing', 'exciting', 'familiar'];
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'discuss' && v.readyVote === false && rnd() < 0.2) return { type: 'readyVote' };
  const words = WORDS[v.category] || {};
  const any = a => a[Math.floor(rnd() * a.length)];
  const used = new Set((v.allClues || []).map(c => norm(c)));
  if (v.phase === 'roles' && !v.ready) return { type: 'ready' };
  if (v.phase === 'clues' && v.myTurn) {
    // Crew: a real hint for the word. Imposter: guess the word from the clues so far and hint at that.
    const target = v.isImposter ? (rnd() < 0.6 ? bestGuess(v.category, v.allClues || [], rnd) : any(Object.keys(words))) : v.word;
    const pool = (words[target] || []).filter(h => !used.has(norm(h)) && !sameWord(h, v.word || ''));
    const mine = new Set((v.myClues || []).map(norm));
    const fallback = (words[target] || ['Hmm']).filter(h => !sameWord(h, v.word || '') && !mine.has(norm(h)));
    // Each word only has a few real hints, so bots also reach for vaguer clues the way people do. That keeps a table of bots from all typing the same thing.
    const vague = VAGUE.filter(h => !used.has(norm(h)) && !mine.has(norm(h)));
    const pick = pool.length && rnd() < (pool.length >= 3 ? 0.65 : 0.4) ? pool : vague.length ? vague : fallback.length ? fallback : ['Hmm'];
    return { type: 'clue', text: any(pick) };
  }
  if (v.phase === 'vote' && !v.voted && v.options?.length) {
    if (v.isImposter || !v.board) return { type: 'vote', target: any(v.options).pid };
    // Crew: vote for whoever's clues fit the word worst.
    const hints = new Set((words[v.word] || []).map(norm));
    const fit = o => (v.board.find(b => b.pid === o.pid)?.clues || []).filter(c => hints.has(norm(c))).length;
    const worst = Math.min(...v.options.map(fit));
    return { type: 'vote', target: any(v.options.filter(o => fit(o) === worst)).pid };
  }
  if (v.phase === 'guess' && v.isImposter) {
    // Bots aren't perfect: about half the time they take the word the clues point to, else any word of the category.
    return { type: 'guess', text: rnd() < 0.5 ? bestGuess(v.category, v.allClues || [], rnd) : any(Object.keys(words)) };
  }
  return null;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] || 0 })).sort((a, b) => b.score - a.score);
// Which word in the category do these clues point to?
export function bestGuess(category, clues, rnd = Math.random) {
  const words = WORDS[category] || {};
  const said = new Set(clues.map(norm));
  let best = [], top = -1;
  for (const [w, hints] of Object.entries(words)) {
    const n = hints.filter(h => said.has(norm(h))).length;
    if (n > top) { top = n; best = [w]; } else if (n === top) best.push(w);
  }
  return best[Math.floor(rnd() * best.length)] || 'Hmm';
}

// ---------- views ----------
export function tvView(s, now = Date.now()) {
  const v = {
    phase: s.phase, round: s.round, category: s.category, rnd: s.rnd + 1, rounds: s.rounds,
    left: Math.max(0, Math.ceil(((s.deadline || 0) - now) / 1000)),
    order: s.order.map(pid => ({ name: nameOf(s, pid), clues: s.clues.filter(c => c.pid === pid).map(c => c.text) })),
    turnName: s.phase === 'clues' ? (s.fast ? 'Everyone' : nameOf(s, current(s))) : null,
    turnIndex: s.phase === 'clues' && !s.fast ? s.turn % s.order.length : -1,
    fast: !!s.fast, waiting: s.fast && s.phase === 'clues' ? s.order.filter(p => !s.pending[p]).map(p => nameOf(s, p)) : [],
    lap: lap(s),
    scores: s.players.map(p => ({ name: p.name, score: s.scores[p.pid] || 0, gained: s.gained[p.pid] || 0 })).sort((a, b) => b.score - a.score),
  };
  if (s.phase === 'roles') { v.done = Object.keys(s.ready).length; v.total = s.players.length; }
  if (s.phase === 'vote') { v.done = Object.keys(s.votes).length; v.total = s.players.length; }
  if (s.phase === 'guess') { v.imposterName = nameOf(s, s.imposter); v.tally = s.tally; }
  if (s.phase === 'result') Object.assign(v, { word: s.word, imposterName: nameOf(s, s.imposter), result: s.result, guess: s.guess, tally: s.tally || [], accusedName: s.accused ? nameOf(s, s.accused) : null });
  if (s.phase === 'over') v.final = true;
  if (s.phase === 'result' || s.phase === 'guess') v.ballots = s.order.filter(pid => s.votes?.[pid]).map(pid => ({ name: nameOf(s, pid), vote: nameOf(s, s.votes[pid]), right: s.votes[pid] === s.imposter }));
  return v;
}

export const REV = '2026-12-26-guess';   // the caught imposter types the word; was '2026-12-08-rounds'
export function phoneView(s, pid) {
  const me = P(s, pid);
  if (!me) return { phase: 'spectate' };
  const isImposter = pid === s.imposter;
  const v = { phase: s.phase, round: s.round, category: s.category, isImposter, word: isImposter ? null : s.word };
  if (s.phase === 'roles') v.ready = !!s.ready[pid];
  if (s.phase === 'clues') {
    v.myTurn = s.fast ? !s.pending[pid] : current(s) === pid;
    v.turnName = nameOf(s, current(s));
    v.fast = !!s.fast;
    v.myClues = s.clues.filter(c => c.pid === pid).map(c => c.text);
    if (s.fast && s.pending[pid]) v.myClues = [...v.myClues, s.pending[pid]];   // big groups: the clue just sent shows at once (8 Dec: "Clue sent!" sat above "Get your clue ready")
    v.lap = lap(s);
    v.recent = s.clues.slice(-4).map(c => ({ name: nameOf(s, c.pid), text: c.text }));
    v.allClues = s.clues.map(c => c.text);
  }
  if (s.phase === 'discuss') { v.readyVote = !!(s.readyVote || {})[pid]; v.readyN = Object.keys(s.readyVote || {}).length; v.of = s.players.length; }
  if (s.phase === 'discuss') v.all = s.order.map(p => ({ name: nameOf(s, p), clues: s.clues.filter(c => c.pid === p).map(c => c.text) }));
  if (s.phase === 'vote') {
    v.options = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name }));
    v.voted = s.votes[pid] || null;
    v.board = s.players.map(p => ({ pid: p.pid, clues: s.clues.filter(c => c.pid === p.pid).map(c => c.text) }));
  }
  if (s.phase === 'guess') { v.imposterName = nameOf(s, s.imposter); if (isImposter) { v.allClues = s.clues.map(c => c.text); } }
  if (s.phase === 'result') {
    v.word = s.word; v.result = s.result;
    v.votedRight = !isImposter && s.votes?.[pid] === s.imposter; v.who = nameOf(s, s.imposter);
    v.won = isImposter ? s.result !== 'caught' : s.result !== 'escaped';
    v.gained = s.gained[pid] || 0; v.score = s.scores[pid] || 0; v.rnd = s.rnd + 1; v.rounds = s.rounds;
  }
  if (s.phase === 'over') { const r = ranking(s); v.score = s.scores[pid] || 0; v.winLine = winnerLine(r); v.first = r[0].score === v.score; v.tied = v.first && topNames(r).length > 1; }
  return v;
}

// ---------- renderers ----------
const mmss = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;


// The imposter (Tom's flag, 1 Dec): our own drawing of a hooded figure in a mask, for the rules, the reveal card and
// the walkthrough.
export const IMPOSTER_ART = `<svg class="impart" viewBox="0 0 200 220" aria-hidden="true"><defs><radialGradient id="ipg" cx="50%" cy="35%" r="65%"><stop offset="0" stop-color="#3b2f5e"/><stop offset="1" stop-color="#120d24"/></radialGradient></defs><ellipse cx="100" cy="210" rx="70" ry="8" fill="#0006"/><path d="M28 206 C30 150 46 112 64 92 C52 72 54 34 100 22 C146 34 148 72 136 92 C154 112 170 150 172 206 Z" fill="url(#ipg)" stroke="#0b0816" stroke-width="5"/><path d="M64 92 C72 60 128 60 136 92 C128 122 72 122 64 92 Z" fill="#07050f"/><path d="M70 86 C84 74 116 74 130 86 L126 100 C114 94 86 94 74 100 Z" fill="#f2efe6" stroke="#0b0816" stroke-width="3"/><ellipse cx="88" cy="90" rx="8" ry="4.5" fill="#07050f"/><ellipse cx="112" cy="90" rx="8" ry="4.5" fill="#07050f"/><circle cx="89" cy="90" r="2" fill="#ff4d6d"/><circle cx="113" cy="90" r="2" fill="#ff4d6d"/><text x="100" y="178" text-anchor="middle" font-family="Outfit,sans-serif" font-weight="900" font-size="58" fill="#ffd166" stroke="#0b0816" stroke-width="3">?</text></svg>`;
export function renderTV(v, el) {
  document.body.classList.toggle('day', ['discuss', 'vote', 'guess', 'result'].includes(v.phase));
  // The round's points rise off each player's row (8 Dec: phones said +3 and the TV never showed it; the score list is hidden on the TV).
  // From the face, not the middle of the row: there the number covered the clues (23 Dec).
  const gotOf = Object.fromEntries((v.phase === 'result' ? v.scores : []).filter(x => x.gained).map(x => [x.name, x.gained]));
  const board = `<div class="clueboard">${v.order.map((p, i) => `<div class="cluerow ${i === v.turnIndex ? 'now' : ''}"><i class="lchip ipface" data-face="${esc(p.name)}"${gotOf[p.name] ? ` data-gain="+${gotOf[p.name]}" data-gain-key="ip${v.round}-${esc(p.name)}"` : ''}></i><b>${esc(p.name)}</b>${[0, 1].map(k => `<span class="clue ${p.clues[k] ? 'in' : ''}" ${p.clues[k] ? `data-pop="c${k}-${esc(p.name)}-${esc(p.clues[k])}" data-snd="stamp"` : ''}>${p.clues[k] ? esc(p.clues[k]) : ''}</span>`).join('')}</div>`).join('')}</div>`;
  const progress = v.total ? `<div class="meter"><span style="width:${(100 * v.done) / v.total}%"></span></div><p class="muted">${v.done} of ${v.total}</p>` : '';
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}${p.gained && v.phase === 'result' ? `<small> +${p.gained}</small>` : ''}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'roles') h = `<div class="iproles">${IMPOSTER_ART}<div><h2>Check your phone</h2><p class="say">Hold your card to see the secret word. One player only sees the category. They're the <b class="lose">Imposter</b>.</p>${progress}</div></div>
    <div class="how"><h3>How to play</h3><ol>
      <li><b>Clues:</b> ${v.fast ? 'everyone types' : 'take turns typing'} one word that hints at the secret word. Too obvious and the imposter figures it out. Too vague and you look like the imposter.</li>
      <li><b>Imposter:</b> you don't know the word. Bluff! Give a clue that fits the category and listen closely.</li>
      <li><b>Vote:</b> after two rounds of clues, discuss and vote for the imposter.</li>
      <li><b>Last chance:</b> a caught imposter gets one guess at the secret word for ${PTS.guessed} points. ${v.rounds} rounds, a new imposter each time.</li>
    </ol></div><button class="btn" data-host="next">Everyone's ready, start clues</button>`;
  if (v.phase === 'roles' && v.rnd > 1) h = `<div class="iproles">${IMPOSTER_ART}<div><p class="cat">Round ${v.rnd} of ${v.rounds}</p><h2>A new word, a new imposter</h2><p class="say">Hold your card to see the secret word. One player only sees the category.</p>${progress}</div></div><button class="btn" data-host="next">Everyone's ready, start clues</button>`;
  if (v.phase === 'clues') h = `<p class="cat">Category: <b>${esc(v.category)}</b></p><h2>${v.fast ? 'Everyone, type your clue!' : `${esc(v.turnName)}'s turn`}</h2><p class="say">${v.fast ? `All clues appear together. Round ${v.lap} of 2.${v.waiting.length && v.waiting.length <= 4 ? ` Waiting for ${v.waiting.map(esc).join(', ')}.` : ''}` : `Type one clue on your phone. Round ${v.lap} of 2.`}</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p>${board}<button class="btn ghost" data-host="next">${v.fast ? 'Show the clues' : 'Skip this player'}</button>`;
  if (v.phase === 'discuss') h = `<p class="cat">Category: <b>${esc(v.category)}</b></p><h2>Who's the imposter?</h2><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p>${board}<p class="muted">Whose clues don't quite fit? Voting starts when the clock runs out, or when everyone taps Ready on their phone.</p><button class="btn" data-host="next">Start the vote now</button>`;
  if (v.phase === 'vote') h = `<h2>Vote</h2><p class="say">Vote on your phone for the imposter. A tie means the imposter escapes!</p>${progress}${board}<button class="btn ghost" data-host="next">Close the vote</button>`;
  // The caught imposter's character, so the spotlight has someone to fall on (8 Dec: it found nobody and stayed off).
  // The vote result in steps (8 Dec: it all landed in one frame): the votes, then who was caught (with the sting), then the last chance.
  if (v.phase === 'guess') h = `<i class="ipguessface" data-face="${esc(v.imposterName)}" data-beat="2"></i><h2 data-beat="2">Caught: ${esc(v.imposterName)}!</h2><p class="say" data-beat="3">But it's not over. They get one guess at the secret word. Right, and they still score ${PTS.guessed}.</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}" data-beat="3">${mmss(v.left)}</p><div class="tally" data-beat="1">${v.tally.map(t => `<div><b>${t.count}</b> ${esc(t.name)}</div>`).join('')}</div>`;
  if (v.phase === 'result') {
    const head = v.result === 'caught' ? `<h2 class="win">Imposter caught!</h2><p class="say">${esc(v.imposterName)} was the imposter${v.guess ? ` and guessed “${esc(v.guess)}”` : ''}.</p>`
      : v.result === 'guessed' ? `<h2 class="win">Caught, but…</h2><p class="say">${esc(v.imposterName)} guessed the word: +${PTS.guessed}.</p>`
      : `<h2 class="lose">The imposter got away!</h2><p class="say">It was ${esc(v.imposterName)}. ${v.accusedName ? `You voted out ${esc(v.accusedName)} instead.` : 'The vote was tied.'}</p>`;
    // The votes, on every result (8 Dec: when the imposter escaped, the tally was never shown; the TV hides the ballot list).
    const tallyLine = v.tally?.length ? `<div class="tally small"><span>Votes</span>${v.tally.map(t => `<div><b>${t.count}</b> ${esc(t.name)}</div>`).join('')}</div>` : '';
    // The reveal card: the imposter's mask comes off to show who it was, stamped CAUGHT or ESCAPED.
    const stamp = v.result === 'escaped' ? 'Escaped' : 'Caught';
    const card = `<div class="ipreveal ${v.result === 'escaped' ? 'escaped' : 'caught'}"><div class="ipcard"><div class="ipfront">${IMPOSTER_ART}</div><div class="ipback"><i class="ipbig" data-face="${esc(v.imposterName)}"></i><b>${esc(v.imposterName)}</b><small>was the imposter</small></div></div><div class="ipstamp">${stamp}</div></div>`;
    const stage = `<div class="ipstage"><p class="ipq">Who was the imposter?</p>${card.replace('class="ipreveal', 'class="ipreveal big')}</div>`;   // plays big first (Tom, 3 Dec)
    h = `${stage}<div class="ipover">${card}<div>${head}<div class="secret">The word was <b>${esc(v.word)}</b></div>${tallyLine}</div></div>${board}<button class="btn" data-host="next">${v.rnd >= v.rounds ? 'Final scores' : `Round ${v.rnd + 1} of ${v.rounds}`}</button>`;
  }
  // The shared end screen draws the podium over this.
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  const votes = v.phase === 'result' && v.ballots?.length ? `<div class="scores"><h3>Who voted for whom</h3>${v.ballots.map(b => `<div class="srow ${b.right ? 'win' : ''}"><span>${esc(b.name)}</span><b>→ ${esc(b.vote)} ${b.right ? '✓' : ''}</b></div>`).join('')}</div>` : '';
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ip-${v.phase}">${h}</div><div class="side">${scores}${votes}</div></div>`;
}

// The bar at the top of the phone when there is nothing to tap: what to do now, not "Watch the TV".
export const phoneHelp = v => v.phase === 'discuss' && v.readyVote ? { wait: true, bar: '🗣️ Talk it out' } : v.phase === 'roles' && v.ready ? { wait: true, bar: '🤫 Your secret word' } : null;
export function renderPhone(v, el, send) {
  // The word (or "you're the imposter") sits under a hold-to-peek chip all round, the same chip on every phone (C129).
  const peek = (imp) => `<p class="muted">Category: <b>${esc(v.category)}</b></p>${peekChip('Hold to see your word', v.isImposter ? `<b class="lose">${imp}</b>` : `Word: <b>${esc(v.word)}</b>`)}`;
  const wordCard = () => `<div class="card" id="card" tabindex="0" style="--rc:#7fc8a9"><div class="face"><p class="say">Hold to see the word</p></div></div>`;
  let h = '';
  if (v.phase === 'spectate') h = `<h2>Round in progress</h2><p>You'll join the next round.</p>`;
  else if (v.phase === 'roles') h = `<h2>Your secret word</h2><p class="muted">Press and hold. Keep it hidden.</p>${wordCard()}<button class="btn" data-ready ${v.ready ? 'disabled' : ''}>${v.ready ? 'Waiting for others' : "I've seen it"}</button>`;
  else if (v.phase === 'clues' && v.myTurn) h = `<h2>Your turn!</h2>${peek('You\'re the imposter. Bluff!')}
    <form id="cf"><label for="clue">One-word clue</label><input id="clue" maxlength="20" autocomplete="off" autocapitalize="off" required><p class="lose" id="err"></p><button class="btn" type="submit">Send clue</button></form>
    ${v.recent.length ? `<p class="muted">Clues so far: ${v.recent.map(c => `${esc(c.name)}: <b>${esc(c.text)}</b>`).join(' · ')}</p>` : ''}`;
  else if (v.phase === 'clues') h = `<h2>${v.fast ? 'Clue sent!' : `${esc(v.turnName)} is thinking…`}</h2>${peek('You\'re the imposter')}${v.myClues.length ? `<p>Your clue${v.myClues.length > 1 ? 's' : ''}: <b>${v.myClues.map(esc).join(', ')}</b></p>` : '<p>Get your clue ready. Not too obvious!</p>'}${v.recent.length ? `<div class="recent">${v.recent.map(c => `<div><span>${esc(c.name)}</span><b>${esc(c.text)}</b></div>`).join('')}</div>` : ''}`;
  else if (v.phase === 'discuss') h = `<h2>Discuss</h2>${peek('You\'re the imposter. Blend in and listen for the word!')}<div class="recent">${v.all.map(p => `<div><span>${esc(p.name)}</span><b>${p.clues.map(esc).join(', ')}</b></div>`).join('')}</div>${v.readyVote ? `<p class="say">✓ Ready. Waiting for the others (${v.readyN} of ${v.of}).</p>` : '<button class="btn" data-readyvote>🗳️ Ready to vote</button>'}`;
  else if (v.phase === 'vote') h = `<h2>Who's the imposter?</h2><div class="opts ipvote">${v.options.map(o => `<button class="opt ${v.voted === o.pid ? 'on' : ''}" data-vote="${esc(o.pid)}">${esc(o.name)}</button>`).join('')}</div>${v.voted ? '<p class="muted">Vote in. You can change it until everyone has voted.</p>' : ''}`;
  else if (v.phase === 'guess' && v.isImposter) h = `<h2>You've been caught!</h2><p class="say">One guess at the secret word, for +${PTS.guessed}.</p><p class="muted">Category: <b>${esc(v.category)}</b></p><div class="ipclues">${(v.allClues || []).filter(c => !/^\(/.test(c)).map(c => `<span>${esc(c)}</span>`).join('')}</div>
    <form id="gf"><label for="guess">The secret word</label><input id="guess" maxlength="30" autocomplete="off" autocapitalize="off" required><p class="lose" id="gerr"></p><button class="btn" type="submit">Lock in my guess</button></form>`;
  else if (v.phase === 'guess') h = `<h2>${esc(v.imposterName)} was caught!</h2><p class="say">They get one guess at the word. Fingers crossed…</p>`;
  else if (v.phase === 'result') h = `<p class="muted">Round ${v.rnd} of ${v.rounds}</p><h2 class="${v.won ? 'win' : 'lose'}">${v.gained ? `+${v.gained} point${v.gained === 1 ? '' : 's'}` : 'No points this round'}</h2><p class="say">${v.isImposter ? (v.result === 'escaped' ? 'You got away with it!' : v.result === 'guessed' ? 'Caught, but you guessed the word.' : 'They caught you.') : v.result === 'escaped' ? `${esc(v.who)} got away.${v.votedRight ? ' You voted for them, so you still score.' : ''}` : `The room caught ${esc(v.who)}.${v.votedRight ? ' You voted for them too: extra points.' : ''}`}</p><p>The word was <b>${esc(v.word)}</b>.</p><p class="muted">${v.score} total</p>`;
  else if (v.phase === 'over') h = `<h2 class="${v.first ? 'win' : ''}">${v.first ? (v.tied ? 'Tied for first!' : 'You won!') : esc(v.winLine || '')}</h2><p class="say">${v.score} point${v.score === 1 ? '' : 's'}</p>`;
  el.innerHTML = h;

  const c = el.querySelector('#card');
  if (c) {
    const face = c.querySelector('.face');
    const show = e => { e && e.preventDefault(); c.classList.add('on'); face.innerHTML = v.isImposter ? `<div class="rn" style="color:#e2483d">Imposter</div><p>You don't know the word. The category is</p><p class="say"><b>${esc(v.category)}</b></p><p class="muted">Blend in!</p>` : `<p class="muted">${esc(v.category)}</p><div class="rn">${esc(v.word)}</div><p class="muted">Give clues, find the faker.</p>`; };
    const hide = () => { c.classList.remove('on'); face.innerHTML = '<p class="say">Hold to see the word</p>'; };
    c.addEventListener('pointerdown', show);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => c.addEventListener(e, hide));
    c.addEventListener('keydown', e => (e.key === ' ' || e.key === 'Enter') && show(e));
    c.addEventListener('keyup', hide);
    c.addEventListener('contextmenu', e => e.preventDefault());
  }
  el.querySelectorAll('[data-ready]').forEach(b => (b.onclick = () => send({ type: 'ready' })));
  el.querySelectorAll('[data-vote]').forEach(b => (b.onclick = () => send({ type: 'vote', target: b.dataset.vote })));
  const rv = el.querySelector('[data-readyvote]'); if (rv) rv.onclick = () => { rv.disabled = true; rv.classList.add('picked'); send({ type: 'readyVote' }); };
  const cf = el.querySelector('#cf');
  if (cf) {
    cf.querySelector('#clue').focus();
    cf.onsubmit = e => {
      e.preventDefault();
      const r = cleanClue(cf.querySelector('#clue').value, v.isImposter ? null : v.word);
      if (!r.ok) { cf.querySelector('#err').textContent = r.why; return; }
      cf.querySelector('button').disabled = true;
      send({ type: 'clue', text: r.text });
    };
  }
  const gf = el.querySelector('#gf');
  if (gf) {
    gf.querySelector('#guess').focus();
    gf.onsubmit = e => {
      e.preventDefault();
      const r = cleanGuess(gf.querySelector('#guess').value);
      if (!r.ok) { gf.querySelector('#gerr').textContent = r.why; return; }
      gf.querySelector('button').disabled = true;
      send({ type: 'guess', text: r.text });
    };
  }
}

meta.options = [{ id: 'category', name: 'Category', choices: [['', 'Surprise me'], ...Object.keys(WORDS).map(c => [c, c])] }];
export const WALK_ART = IMPOSTER_ART;

// The TV dims to a spotlight on whoever is on the spot (5 Dec): the caught imposter's one guess.
export const spotlight = s => (s.phase === 'guess' && s.imposter ? nameOf(s, s.imposter) : null);

// The highlight reel (js/reel.js): a word guessed after being caught, and the bluff that fooled the most people, last.
export function reelPicks(s) {
  const all = (s.reel || []).filter(x => x.clues.length), got = all.find(x => x.how === 'guessed'), out = all.filter(x => x.how === 'escaped' && x.wrong.length).sort((a, b) => a.right.length - b.right.length || b.wrong.length - a.wrong.length)[0];
  return [got && { kind: 'got', ...got }, out && { kind: 'out', ...out }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => quote({ kick: x.kind === 'got' ? 'Caught, and still got the word' : x.right.length ? `${N(x.who)} got away with it` : `Nobody suspected ${N(x.who)}`, ask: `Everyone else knew the word: ${x.word}`, text: x.clues.map(c => `“${c}”`).join(', '), by: [N(x.who)], byLine: 'Bluffed by', crowd: (x.kind === 'got' ? x.right : x.wrong).map(N), mood: 'wow', foot: x.kind === 'got' ? `${x.right.length} saw it coming` : `${x.wrong.length} voted for the wrong player`, end: x.kind === 'got' ? 'cheer' : 'laugh', ms: 5400 }));
}
