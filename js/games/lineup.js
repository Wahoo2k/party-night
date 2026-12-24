// Sort It Out (was Line Up; renamed 11 Dec): the TV shows five things and a rule ("oldest to newest"). Everyone puts them in order on their phone.
// Each thing in exactly the right spot scores 200; a perfect line adds 500 (Tom, 5 Dec: the old 100-a-pair scoring left
// everyone on nearly the same points).
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames, nth, LINES } from './say.js';
import { LONG, MORE } from './lineup-bank.js';
import { twDone, twInit, twRound, twAct, twFrozen, twSettle, twSayAsk, twSayReveal, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, twFrozenLeft, JAM_ONLY } from '../twists.js';
import { STAR_MS, starHtml, starBind } from './star.js';

export const meta = {
  id: 'lineup',
  name: 'Sort It Out',
  min: 2,
  max: 20,
  blurb: 'Five things, one rule. Put them in the right order before time runs out.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

// [rule, [[thing, what the reveal shows next to it], ...in the correct order]]
export const SETS = [
  ['Invented first to invented last', [['Printing press', 'about 1440'], ['Telephone', '1876'], ['Light bulb', '1879'], ['Airplane', '1903'], ['Television', '1927']]],
  ['Smallest planet to largest', [['Mercury', '3,000 miles wide'], ['Mars', '4,200 miles'], ['Earth', '7,900 miles'], ['Neptune', '30,600 miles'], ['Jupiter', '86,900 miles']]],
  ['Closest to the Sun to farthest', [['Mercury', '1st'], ['Venus', '2nd'], ['Earth', '3rd'], ['Jupiter', '5th'], ['Neptune', '8th']]],
  ['Shortest to tallest', [['Statue of Liberty', '305 feet'], ['Great Pyramid of Giza', '455 feet'], ['Eiffel Tower', '1,083 feet'], ['Empire State Building', '1,454 feet'], ['Burj Khalifa', '2,717 feet']]],
  ['Slowest to fastest', [['Snail', 'about 0.03 mph'], ['Giant tortoise', 'about 0.2 mph'], ['Elephant', 'about 25 mph'], ['Lion', 'about 50 mph'], ['Cheetah', 'about 65 mph']]],
  ['First president to latest', [['George Washington', '1789'], ['Thomas Jefferson', '1801'], ['Abraham Lincoln', '1861'], ['Theodore Roosevelt', '1901'], ['John F. Kennedy', '1961']]],
  ['Oldest movie to newest', [['Snow White and the Seven Dwarfs', '1937'], ['The Wizard of Oz', '1939'], ['Star Wars', '1977'], ['Jurassic Park', '1993'], ['Frozen', '2013']]],
  ['Smallest state to largest', [['Rhode Island', '1,500 sq miles'], ['New Jersey', '8,700'], ['Florida', '65,800'], ['California', '163,700'], ['Alaska', '665,400']]],
  ['Lightest to heaviest', [['Mouse', 'under an ounce'], ['House cat', 'about 10 pounds'], ['Labrador dog', 'about 70 pounds'], ['Horse', 'about 1,000 pounds'], ['Elephant', 'about 6 tons']]],
  ['Coldest to hottest', [['Ice', '32°F'], ['A comfy room', '70°F'], ['Your body', '98.6°F'], ['Boiling water', '212°F'], ['The surface of the Sun', '10,000°F']]],
  ['Shortest river to longest', [['Thames', '215 miles'], ['Rhine', '760 miles'], ['Danube', '1,770 miles'], ['Mississippi', '2,340 miles'], ['Nile', '4,130 miles']]],
  ['Earliest to latest in history', [['The pyramids are built', 'about 2500 BC'], ['Rome falls', '476'], ['Columbus sails', '1492'], ['American independence', '1776'], ['Moon landing', '1969']]],
  ['Fewest legs to most', [['Snake', '0'], ['Chicken', '2'], ['Dog', '4'], ['Ant', '6'], ['Spider', '8']]],
  ['Fewest people to most', [['Iceland', 'under half a million'], ['Canada', 'about 40 million'], ['Japan', 'about 124 million'], ['United States', 'about 340 million'], ['India', 'about 1.4 billion']]],
  ['Lowest mountain to highest', [['Mount Fuji', '12,389 feet'], ['Mont Blanc', 'about 15,770 feet'], ['Kilimanjaro', '19,341 feet'], ['Denali', '20,310 feet'], ['Mount Everest', '29,032 feet']]],
  ['Smallest ocean to largest', [['Arctic', 'smallest'], ['Southern', '4th'], ['Indian', '3rd'], ['Atlantic', '2nd'], ['Pacific', 'largest']]],
  ['Worth the least to worth the most', [['Penny', '1¢'], ['Nickel', '5¢'], ['Dime', '10¢'], ['Quarter', '25¢'], ['Half dollar', '50¢']]],
  ['Nearest to Earth to farthest', [['The Space Station', '250 miles'], ['The Moon', '239,000 miles'], ['The Sun', '93 million miles'], ['Jupiter', 'about 400 million miles'], ['The next nearest star', '25 trillion miles']]],
  ['Invented first to invented last', [['The wheel', 'over 5,000 years ago'], ['Steam engine', '1712'], ['Car', '1886'], ['World Wide Web', '1989'], ['iPhone', '2007']]],
  ['Slowest to fastest', [['Walking', '3 mph'], ['Riding a bike', '15 mph'], ['Highway driving', '65 mph'], ['Bullet train', '200 mph'], ['Jet airliner', '550 mph']]],
  ['Smallest ball to biggest', [['Marble', 'half an inch'], ['Golf ball', '1.7 inches'], ['Baseball', '2.9 inches'], ['Soccer ball', '8.7 inches'], ['Basketball', '9.5 inches']]],
  ['Shortest life to longest', [['Mayfly', 'about a day'], ['Mouse', 'about 2 years'], ['Dog', 'about 12 years'], ['Human', 'about 79 years'], ['Giant tortoise', 'over 150 years']]],
  ['Oldest game console to newest', [['Atari 2600', '1977'], ['Nintendo Entertainment System', '1985'], ['PlayStation', '1995'], ['Wii', '2006'], ['Nintendo Switch', '2017']]],
  ['Earliest in the year to latest', [['Valentine\'s Day', 'February 14'], ['St. Patrick\'s Day', 'March 17'], ['Fourth of July', 'July 4'], ['Halloween', 'October 31'], ['Christmas', 'December 25']]],
  ['Smallest cat to biggest', [['House cat', '10 pounds'], ['Bobcat', '20 pounds'], ['Leopard', '130 pounds'], ['Lion', '400 pounds'], ['Tiger', '500 pounds']]],
  ['Lightest element to heaviest', [['Hydrogen', 'number 1'], ['Helium', 'number 2'], ['Carbon', 'number 6'], ['Oxygen', 'number 8'], ['Gold', 'number 79']]],
  ['Earliest in U.S. history to latest', [['Declaration of Independence', '1776'], ['Louisiana Purchase', '1803'], ['Civil War begins', '1861'], ['First airplane flight', '1903'], ['Moon landing', '1969']]],
  ['Smallest instrument to biggest', [['Piccolo', 'a foot long'], ['Violin', '2 feet'], ['Guitar', '3 feet'], ['Cello', '4 feet'], ['Double bass', '6 feet']]],
  ['Fewest players on the field to most', [['Tennis doubles', '2 a side'], ['Basketball', '5'], ['Baseball', '9'], ['Soccer', '11'], ['Rugby union', '15']]],
  ['Shortest animal to tallest', [['Mouse', 'an inch'], ['Dog', '2 feet'], ['Horse', '5 feet'], ['Elephant', '10 feet'], ['Giraffe', '18 feet']]],
  ['Smallest bill to biggest, by the face on it', [['George Washington', '$1'], ['Abraham Lincoln', '$5'], ['Alexander Hamilton', '$10'], ['Andrew Jackson', '$20'], ['Benjamin Franklin', '$100']]],
  ['Oldest animated movie to newest', [['Snow White and the Seven Dwarfs', '1937'], ['Cinderella', '1950'], ['The Lion King', '1994'], ['Toy Story', '1995'], ['Frozen', '2013']]],
  ['Shallowest to deepest', [['Kiddie pool', '1 foot'], ['Diving pool', '16 feet'], ['Scuba diver', '130 feet'], ['Wreck of the Titanic', '12,500 feet'], ['Mariana Trench', '36,000 feet']]],
  ['Smallest number to biggest', [['Thousand', '3 zeros'], ['Million', '6 zeros'], ['Billion', '9 zeros'], ['Trillion', '12 zeros'], ['Googol', '100 zeros']]],
  ['West to east', [['Honolulu', 'Hawaii'], ['Los Angeles', 'California'], ['Denver', 'Colorado'], ['Chicago', 'Illinois'], ['New York', 'New York']]],
  ['North to south', [['Oslo', 'Norway'], ['London', 'England'], ['Rome', 'Italy'], ['Cairo', 'Egypt'], ['Cape Town', 'South Africa']]],
  ['Shortest time to longest', [['Blink of an eye', 'a third of a second'], ['Microwave popcorn', '3 minutes'], ['A soccer game', '90 minutes'], ['A flight from New York to London', '7 hours'], ['A trip to the Moon', '3 days']]],
  ['Fewest in a group to most', [['Pair', '2'], ['Dozen', '12'], ['Baker\'s dozen', '13'], ['Score', '20'], ['Gross', '144']]],
  ['Smallest to biggest', [['Atom', ''], ['Grain of sand', ''], ['Marble', ''], ['The Moon', ''], ['The Sun', '']]],
  ['Youngest to oldest', [['Toddler', '2'], ['Kindergartner', '5'], ['Teenager', '15'], ['Grandparent', '65'], ['Giant sequoia tree', '2,000 years']]],
  ['Smallest country to largest', [['Vatican City', '0.2 square miles'], ['Singapore', 'about 280'], ['Ireland', 'about 27,000'], ['France', 'about 213,000'], ['Canada', '3.9 million']]],
  ['Fewest sides to most', [['Triangle', '3'], ['Square', '4'], ['Pentagon', '5'], ['Hexagon', '6'], ['Octagon', '8']]],
  ['Oldest building to newest', [['The Great Pyramid', 'about 2560 BC'], ['The Colosseum', 'AD 80'], ['The Taj Mahal', '1653'], ['The Eiffel Tower', '1889'], ['The Burj Khalifa', '2010']]],
  ['Lightest ball to heaviest', [['Ping pong ball', 'under a tenth of an ounce'], ['Golf ball', '1.6 ounces'], ['Tennis ball', '2 ounces'], ['Baseball', '5 ounces'], ['Basketball', '22 ounces']]],
  // 5 Dec, content depth run
  ['Fewest strings to most', [['Ukulele', '4'], ['Banjo', '5'], ['Guitar', '6'], ['Mandolin', '8'], ['Concert harp', '47']]],
  ['Born first to born last', [['Bach', '1685'], ['Mozart', '1756'], ['Beethoven', '1770'], ['Chopin', '1810'], ['Tchaikovsky', '1840']]],
  ['Softest to hardest', [['Talc', '1 on the hardness scale'], ['A fingernail', 'about 2.5'], ['Window glass', 'about 5.5'], ['Quartz', '7'], ['Diamond', '10']]],
  ['Smallest continent to largest', [['Australia', 'about 3 million square miles'], ['Europe', 'about 4 million'], ['Antarctica', 'about 5.5 million'], ['South America', 'about 6.9 million'], ['Africa', 'about 11.7 million']]],
  ['Oldest book to newest', [['Don Quixote', '1605'], ['Robinson Crusoe', '1719'], ['Pride and Prejudice', '1813'], ['Dracula', '1897'], ['The Hobbit', '1937']]],
  ['Shortest pregnancy to longest', [['Rabbit', 'about 1 month'], ['Dog', 'about 2 months'], ['Human', '9 months'], ['Horse', 'about 11 months'], ['Elephant', 'about 22 months']]],
  ['Earliest in space history to latest', [['Sputnik, the first satellite', '1957'], ['First person in space', '1961'], ['First steps on the Moon', '1969'], ['First space shuttle flight', '1981'], ['First crew moves into the Space Station', '2000']]],
  ['Lowest singing voice to highest', [['Bass', 'lowest'], ['Baritone', '2nd'], ['Tenor', '3rd'], ['Alto', '4th'], ['Soprano', 'highest']]],
  ['Smallest amount of data to largest', [['Bit', 'a single 0 or 1'], ['Byte', '8 bits'], ['Kilobyte', 'about a thousand bytes'], ['Megabyte', 'about a million'], ['Gigabyte', 'about a billion']]],
  ['Oldest painting to newest', [['Mona Lisa', 'about 1503'], ['The Night Watch', '1642'], ['The Starry Night', '1889'], ['The Scream', '1893'], ['Guernica', '1937']]],
  ['Least valuable chess piece to most', [['Pawn', '1 point'], ['Knight', '3'], ['Rook', '5'], ['Queen', '9'], ['King', 'lose it and you lose']]],
  ['South to north', [['Wellington', 'New Zealand'], ['Cape Town', 'South Africa'], ['Nairobi', 'Kenya'], ['Cairo', 'Egypt'], ['Oslo', 'Norway']]],
  ['Earliest Summer Olympics to latest', [['Athens', '1896'], ['Paris', '1924'], ['Tokyo', '1964'], ['Sydney', '2000'], ['Rio de Janeiro', '2016']]],
  ...MORE,
];

export const REV = '2026-12-24-star';   // 24 Dec (Tom's yes): star the one thing you are surest of, in place of Double down
//   // phones holding an older copy fetch this one (22 Dec: the final round)
export const TIMES = { order: 40000, star: STAR_MS, after: 7000, first: 26000, place: 18000, land: 1900, settle: 3000, afterPlace: 3200, afterLast: 6500 };
export const TIMESUP = ['order', 'star', 'finalPlace'], TIMESUP_CLIP = ['order'];   // the ringing clock would play up to six times in the final
// The Long Line, the final round (Tom, 22 Dec: "maybe we need a final round, it is kind of short"): two things are in
// order, a new one turns up, and everyone secretly picks the gap it belongs in. The TV drops it into place and the
// next one comes. The line grows, so the gaps get tighter and each one pays more. Nobody is knocked out.
const FINAL_ADDS = 6, START = 2;
export const NEAR_GAP = 100;
export const worth = k => 300 + k * 200;   // 300, 500 … 1,300: with even players whoever leads after the rounds wins about 56% of the time at five players (72% at 200 to 700)
const ROUNDS = 5, N = 5;
export const US_SETS = new Set(['First president to latest', 'Smallest state to largest', 'Worth the least to worth the most', 'Earliest in the year to latest', 'Earliest in U.S. history to latest', 'Smallest bill to biggest, by the face on it', 'West to east']);
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const set = s => SETS[s.order[s.i]];
// How many of the ten pairs are the right way round in a player's line (line = item numbers, 0 is first in truth).
export const pairsRight = line => { let n = 0; for (let a = 0; a < line.length; a++) for (let b = a + 1; b < line.length; b++) if (line[a] < line[b]) n++; return n; };
export const spotsRight = line => line.filter((x, i) => x === i).length;
// One place off scores a little (review pick #28, 19 Dec: at 12 players scores bunched within 9%, so the winner felt random).
export const SPOT = 200, NEAR = 50, PERFECT = 500;
export const nearRight = line => line.filter((x, i) => Math.abs(x - i) === 1).length;
// star: the item the player starred. It pays SPOT again if it is in its right spot.
export const pointsFor = (line, star) => { const k = spotsRight(line); return k * SPOT + nearRight(line) * NEAR + (k === N ? PERFECT : 0) + (star !== undefined && line[star] === star ? SPOT : 0); };

// Kids on (review 19 Dec): sets a kid can order from everyday knowledge are dealt first.
export const KID_SETS = new Set(['Smallest planet to largest', 'Closest to the Sun to farthest', 'Slowest to fastest', 'Lightest to heaviest', 'Coldest to hottest', 'Fewest legs to most', 'Smallest ball to biggest', 'Earliest in the year to latest', 'Smallest cat to biggest', 'Smallest instrument to biggest', 'Fewest players on the field to most', 'Shortest animal to tallest', 'Smallest number to biggest', 'Shortest time to longest', 'Smallest to biggest', 'Fewest sides to most', 'Lightest ball to heaviest', 'Fewest strings to most', 'Smallest continent to largest', 'Least valuable chess piece to most']);
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const used = new Set(prev?.usedSets || []);
  const usOk = i => !opts.noUS || !US_SETS.has(SETS[i][0]);   // sets only Americans would know are left out with Settings → U.S. questions off
  let pool = SETS.map((_, i) => i).filter(i => !used.has(i) && usOk(i));
  const n = opts.short ? 3 : ROUNDS;
  if (pool.length < n) { used.clear(); pool = SETS.map((_, i) => i).filter(usOk); }
  const seen = new Set(), fresh = [], again = [];   // two sets can share a rule ("Invented first to invented last"): not in one game, if there is another
  for (const i of shuffle(pool, rnd)) { if (seen.has(SETS[i][0])) again.push(i); else { seen.add(SETS[i][0]); fresh.push(i); } }
  const order = (o => (opts.kidsOn ? [...o.filter(i => KID_SETS.has(SETS[i][0])), ...o.filter(i => !KID_SETS.has(SETS[i][0]))] : o))([...fresh, ...again]).slice(0, n);
  const s = {
    game: 'lineup', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    order, i: 0, usedSets: [...used, ...order], usedLong: [...(prev?.usedLong || [])], flags: { noUS: !!opts.noUS, kids: !!opts.kidsOn, short: !!opts.short }, fin: null, shown: [], lines: {}, stars: {}, result: null, settled: false, settleAt: 0,
    phase: 'order', deadline: Date.now() + TIMES.order,
  };
  deal(s, rnd);
  twInit(s, opts, rnd, n, 150, { ...JAM_ONLY, bar: 'put at least 3 of the 5 in the right spot', jam: { name: 'Shuffle', icon: '🔀', verb: 'shuffled', look: 'shuffle', what: 'Their list gets scrambled, and they wait a few seconds to fix it.' } }); twRound(s, 1, Date.now());
  return s;
}
// The order the five things are shown in (never already correct).
function deal(s, rnd) { let o; do { o = shuffle([0, 1, 2, 3, 4], rnd); } while (o.every((x, i) => x === i)); s.shown = o; }

export const revealMs = () => 900 + N * 850 + 1300;
function reveal(s, now) {
  const before = { ...s.scores };
  const rows = s.players.map(p => { const line = s.lines[p.pid] || null; return { pid: p.pid, line, pairs: line ? pairsRight(line) : 0, spots: line ? spotsRight(line) : 0, pts: line ? pointsFor(line, s.stars[p.pid]) : 0, star: s.stars[p.pid] ?? null }; });
  rows.forEach(r => (s.scores[r.pid] += r.pts));
  const extra = twSettle(s, Object.fromEntries(rows.map(r => [r.pid, { right: r.spots >= 3, pts: r.pts }])));   // three of five in place counts as right for the twists
  rows.forEach(r => (r.pts += extra[r.pid]));
  { const all5 = rows.filter(r => r.spots === N).map(r => r.pid), none = rows.filter(r => r.line && r.spots === 0).sort((a, b) => a.pairs - b.pairs)[0];   // for the highlight reel
    if ((all5.length && all5.length < s.players.length) || none) (s.reel ||= []).push({ set: s.order[s.i], all5, none: none ? { pid: none.pid, line: none.line.slice(), pairs: none.pairs } : null, of: s.players.length }); }
  s.result = { rows, before };
  s.settled = false; s.settleAt = now + revealMs();
  s.phase = 'reveal'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
function next(s, now, rnd) {
  if (s.i + 1 >= s.order.length) return startFinal(s, now, rnd);
  s.i++; s.lines = {}; s.stars = {}; s.result = null; s.settled = false; deal(s, rnd); s.phase = 'order'; s.round++; s.deadline = now + TIMES.order; twRound(s, s.i + 1, now);
}

function startFinal(s, now, rnd) {
  const f = s.flags || {}, used = s.usedLong || [], ok = LONG.map((_, i) => i).filter(i => !(f.noUS && LONG[i][2]?.us));
  let pool = ok.filter(i => !used.includes(i));
  if (!pool.length) pool = ok.filter(i => !used.slice(-Math.floor(ok.length / 2)).includes(i));   // every list has been seen: the ones longest ago
  shuffle(pool, rnd);
  if (f.kids) pool.sort((a, b) => (LONG[b][2]?.kid || 0) - (LONG[a][2]?.kid || 0));
  // Not a rule this game has already asked, if there is another; and things already on screen tonight are dealt last.
  const rules = new Set(s.order.map(i => SETS[i][0])), had = new Set(s.order.flatMap(i => SETS[i][1].map(x => x[0])));
  const li = pool.find(i => !rules.has(LONG[i][0]) && (!f.kids || LONG[i][2]?.kid)) ?? pool[0], all = LONG[li][1].map((_, i) => i);
  const n = START + (f.short ? 4 : FINAL_ADDS), mix = shuffle([...all], rnd);
  const items = [...mix.filter(i => !had.has(LONG[li][1][i][0])), ...mix.filter(i => had.has(LONG[li][1][i][0]))].slice(0, n).sort((a, b) => a - b);
  // Numbers from here on are places in the dealt eight (0 is first). The line starts with room on both sides and in
  // the middle, and the last thing never belongs at an end, where it would be the easiest of all.
  const line = [Math.floor(n / 4), Math.floor((n * 3) / 4) - 1], rest = [...Array(n).keys()].filter(x => !line.includes(x));
  do { shuffle(rest, rnd); } while (rest[rest.length - 1] === 0 || rest[rest.length - 1] === n - 1);
  s.usedLong = [...used.filter(x => x !== li), li];
  s.fin = { li, items, line, queue: rest, k: 0, picks: {} };
  s.result = null; s.settled = false; s.phase = 'finalPlace'; s.round++; s.deadline = now + TIMES.first;
}
export const gapFor = f => f.line.filter(x => x < f.queue[f.k]).length;   // the gap the new thing belongs in: 0 is above everything
function land(s, now) {
  const f = s.fin, gap = gapFor(f), before = { ...s.scores };
  const rows = s.players.map(({ pid }) => { const g = f.picks[pid], off = g === undefined ? null : Math.abs(g - gap); return { pid, g: g ?? null, off, pts: off === 0 ? worth(f.k) : off === 1 ? NEAR_GAP : 0 }; });
  rows.forEach(r => (s.scores[r.pid] += r.pts));
  s.result = { gap, rows, before }; s.settled = false; s.settleAt = now + TIMES.settle;
  s.phase = 'finalReveal'; s.round++; s.deadline = s.settleAt + (f.k === f.queue.length - 1 ? TIMES.afterLast : TIMES.afterPlace);
}
function nextFinal(s, now) {
  const f = s.fin; f.line.splice(s.result.gap, 0, f.queue[f.k]); s.result = null; s.settled = false; f.picks = {}; s.round++;
  if (++f.k >= f.queue.length) { s.phase = 'over'; s.deadline = 0; return; }
  s.phase = 'finalPlace'; s.deadline = now + TIMES.place;
}

const owesStar = (s, pid) => !!s.lines[pid] && s.stars[pid] === undefined;
// Every line is in (or the clock is out): whoever has not starred anything gets a few seconds for it.
function endOrder(s, now) { if (!s.players.some(p => owesStar(s, p.pid))) return reveal(s, now); s.phase = 'star'; s.round++; s.deadline = now + TIMES.star; }

export function act(s, pid, a, now = Date.now()) {
  if (s.phase === 'finalPlace') {
    const f = s.fin;
    // k says which thing the phone was looking at: a late tap for the last one must not land on this one.
    if (a?.type !== 'gap' || a.k !== f.k || f.picks[pid] !== undefined || !s.players.some(p => p.pid === pid) || !Number.isInteger(a.g) || a.g < 0 || a.g > f.line.length) return s;
    f.picks[pid] = a.g;
    if (s.players.every(p => f.picks[p.pid] !== undefined)) land(s, now);
    return s;
  }
  if (a?.type === 'star' && (s.phase === 'order' || s.phase === 'star') && owesStar(s, pid)) {
    if (!Number.isInteger(a.k) || a.k < 0 || a.k >= N) return s;
    s.stars[pid] = s.shown[a.k];   // by its seat on the phone, like the line
    if ((s.phase === 'star' || s.players.every(p => s.lines[p.pid])) && !s.players.some(p => owesStar(s, p.pid))) reveal(s, now);
    return s;
  }
  if (s.phase === 'order' && twAct(s, pid, a, !!s.lines[pid], now)) return s;
  if (!a || a.type !== 'line' || s.phase !== 'order' || s.lines[pid] || !s.players.some(p => p.pid === pid) || twFrozen(s, pid, now)) return s;
  // The phone sends the cards by where they sat on its screen (0 to 4); only here are they turned into true places.
  const seats = Array.isArray(a.line) ? a.line.map(Number) : [];
  if (seats.length !== N || [...seats].sort().join() !== '0,1,2,3,4') return s;
  twDone(s, pid); s.lines[pid] = seats.map(k => s.shown[k]);
  if (s.players.every(p => s.lines[p.pid])) endOrder(s, now);
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'order') endOrder(s, now);
  else if (s.phase === 'star') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now, rnd);
  else if (s.phase === 'finalPlace') land(s, now);
  else if (s.phase === 'finalReveal') nextFinal(s, now);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if ((s.phase === 'reveal' || s.phase === 'finalReveal') && !s.settled && now >= s.settleAt) { s.settled = true; return s; }   // the reveal has played: scores and phones catch up
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'order') return `${s.i === 0 ? 'Welcome to Sort It Out! Put the five things in order on your phone.' : twSayAsk(s) || say(['Next line-up.', 'Five more to sort.', 'Line them up.', 'Another one.'], s.i)} ${set(s)[0]}.`;
  if (s.phase === 'star') return 'Star the one you are surest of.';
  if (s.phase === 'reveal') { const rows = s.result.rows.filter(r => r.line), perfect = rows.filter(r => r.spots === N).length; return !rows.length ? "Time's up!" : perfect ? say(['A perfect line-up!', 'Somebody got every one right.'], s.i) : say(['Nobody got it perfect.', 'Here is how it should look.', 'So close, and yet.'], s.i); }
  if (s.phase === 'finalPlace') return s.fin.k === 0 ? 'Final round. One long line. Tap the gap where each new thing belongs.' : s.fin.k === s.fin.queue.length - 1 ? 'Last one. Make it count.' : nth(LINES.next, s.round);
  if (s.phase === 'finalReveal') { const n = s.result.rows.filter(r => r.off === 0).length; return n === s.players.length ? 'Everybody got it!' : n ? '' : 'Nobody got it.'; }
  if (s.phase === 'over') return 'Everything is in its place. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'order') return { sound: 'join', wait: 700, title: s.i === 0 ? 'Sort It Out' : `Round ${s.i + 1}`, sub: s.i === 0 ? 'Put them in order' : `of ${s.order.length}` };
  if (s.phase === 'star') return { sound: 'vote', wait: 300 };
  if (s.phase === 'reveal') return s.settled ? null : { sound: 'drumroll', wait: Math.max(0, s.settleAt - Date.now() - 400) };
  if (s.phase === 'finalPlace') return s.fin.k === 0 ? { sound: 'fanfare', wait: 900, title: 'The Long Line', sub: 'Final round', clip: 'showcard' } : { sound: 'join', wait: 300 };
  if (s.phase === 'finalReveal') return s.settled ? null : { wait: TIMES.land + 700 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} has it all lined up`), tone: 'dawn', fx: 'confetti' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'finalPlace' && !v.sent && v._gap !== undefined) { const x = rnd(), g = v._gap + (x < 0.55 ? 0 : x < 0.75 ? 1 : x < 0.95 ? -1 : 2); return { type: 'gap', k: v.k, g: Math.max(0, Math.min(v.line.length, g)) }; }
  // Bots star something they put in its right spot most of the time.
  if (v.toStar && v._truth) { const ok = v.toStar.filter((x, i) => v._truth[x.id] === i), from = ok.length && rnd() < 0.7 ? ok : v.toStar; return { type: 'star', k: from[Math.floor(rnd() * from.length)].id }; }
  if (v.phase !== 'order' || v.sent || !v._truth) return null;
  const tw = twBot(v.tw, rnd); if (tw) return tw;
  if (v.tw?.frozenMs > 0) return null;
  // Bots know the answer (they are for testing) and usually swap a neighbour or two.
  const line = [0, 1, 2, 3, 4].sort((a, b) => v._truth[a] - v._truth[b]);
  for (let k = 0; k < 2; k++) if (rnd() < 0.6) { const i = Math.floor(rnd() * 4); [line[i], line[i + 1]] = [line[i + 1], line[i]]; }
  return { type: 'line', line };
}

// c is the row's colour, by when the thing arrived: a colour by place would skip one where the next thing belongs.
const finItem = (f, x) => { const [t, note] = LONG[f.li][1][f.items[x]], q = f.queue.indexOf(x); return { t, note, c: q < 0 ? (x === Math.min(...f.line.filter(y => !f.queue.includes(y))) ? 0 : 1) : q + 2 }; };
function finTv(s, now) {
  const f = s.fin, rev = s.phase === 'finalReveal';
  const v = { phase: s.phase, fin: true, k: f.k, n: f.k + 1, of: f.queue.length, room: f.items.length, rule: LONG[f.li][0], worth: worth(f.k), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), line: f.line.map(x => finItem(f, x)), item: finItem(f, f.queue[f.k]).t, scores: ranking(s) };
  if (!rev) { v.players = s.players.map(p => ({ name: p.name, done: f.picks[p.pid] !== undefined })); return v; }
  v.settled = !!s.settled; v.gap = s.result.gap; v.note = finItem(f, f.queue[f.k]).note;
  v.picks = f.line.concat(0).map((_, g) => s.result.rows.filter(r => r.g === g).map(r => nameOf(s, r.pid)));
  v.got = s.result.rows.filter(r => r.off === 0).map(r => nameOf(s, r.pid)); v.near = s.result.rows.filter(r => r.off === 1).map(r => nameOf(s, r.pid)); v.missed = s.result.rows.filter(r => r.off === null).length;
  if (!s.settled) v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.result.before[p.pid] })).sort((a, b) => b.score - a.score);
  return v;
}
function finPhone(s, pid) {
  const f = s.fin, v = { phase: s.phase, fin: true, k: f.k, n: f.k + 1, of: f.queue.length, rule: LONG[f.li][0], worth: worth(f.k), score: s.scores[pid], item: finItem(f, f.queue[f.k]).t };
  if (s.phase === 'finalPlace') { v.line = f.line.map(x => finItem(f, x)); v.sent = f.picks[pid] !== undefined; if (v.sent) v.g = f.picks[pid]; if (String(pid).startsWith('bot-')) v._gap = gapFor(f); return v; }
  v.settled = !!s.settled;
  if (!s.settled) { v.score = s.result.before[pid]; return v; }
  const r = s.result.rows.find(x => x.pid === pid), g = s.result.gap;
  v.off = r.off; v.pts = r.pts; v.note = finItem(f, f.queue[f.k]).note; v.above = g > 0 ? finItem(f, f.line[g - 1]).t : ''; v.below = g < f.line.length ? finItem(f, f.line[g]).t : '';
  return v;
}

export function tvView(s, now = Date.now()) {
  if (/^final/.test(s.phase)) return finTv(s, now);
  const [rule, items] = set(s);
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, rule, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  v.tw = twTv(s, now);
  if (s.phase === 'order' || s.phase === 'star') { v.items = s.shown.map(i => items[i][0]); v.players = s.players.map(p => ({ name: p.name, done: s.phase === 'order' ? !!s.lines[p.pid] : !owesStar(s, p.pid) })); }
  if (s.phase === 'reveal') {
    v.settled = !!s.settled; v.items = items.map(([t, note]) => ({ t, note }));
    v.rows = s.result.rows.filter(r => r.line).sort((a, b) => b.pts - a.pts).map(r => ({ name: nameOf(s, r.pid), spots: r.spots, pts: r.pts, perfect: r.spots === N, star: r.star === null ? null : r.line[r.star] === r.star }));
    v.missed = s.result.rows.filter(r => !r.line).map(r => nameOf(s, r.pid));
    if (!s.settled) v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.result.before[p.pid] })).sort((a, b) => b.score - a.score);
  }
  return v;
}
export function phoneView(s, pid, now = Date.now()) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  if (/^final/.test(s.phase)) return finPhone(s, pid);
  const [rule, items] = set(s);
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, rule, score: s.scores[pid] };
  // Each thing is numbered by where it sits in the shuffled deal, which says nothing about where it belongs.
  if (s.phase === 'order' || (s.phase === 'reveal' && s.settled)) v.tw = twPhone(s, pid, now, !!s.lines[pid] || s.phase === 'reveal');
  if ((s.phase === 'order' || s.phase === 'star') && owesStar(s, pid)) v.toStar = s.lines[pid].map(i => ({ id: s.shown.indexOf(i), t: items[i][0] }));
  if (s.stars[pid] !== undefined) v.star = items[s.stars[pid]][0];
  if (s.phase === 'order' || s.phase === 'star') { v.sent = !!s.lines[pid] || s.phase === 'star'; v.items = s.shown.map((i, k) => ({ id: k, t: items[i][0] })); if (String(pid).startsWith('bot-')) v._truth = [...s.shown]; }
  if (s.phase === 'reveal') { v.settled = !!s.settled; if (s.settled) { const r = s.result.rows.find(x => x.pid === pid); v.spots = r?.spots || 0; v.pts = r?.pts || 0; v.answered = !!r?.line; v.starOk = v.star ? r.line[r.star] === r.star : null; v.truth = items.map(x => x[0]); v.mine = r?.line ? r.line.map(i => items[i][0]) : null; } }
  if (s.phase === 'over') { const r = ranking(s); v.place = r.filter(x => x.score > s.scores[pid]).length + 1; v.winner = r[0].name; v.tied = v.place === 1 && topNames(r).length > 1; v.winLine = winnerLine(r); }
  return v;
}

// ---------- renderers ----------
const SLOT = ['#ff4d6d', '#ff9f1c', '#ffd60a', '#06d6a0', '#4cc9f0'];
let revealKey = '', revealAt = 0, revealTimers = [];
// The Long Line on the TV: the line on the left with its full height kept from the start, the new thing on the right.
// At the reveal everyone's characters pop up at the gap they picked, then the new thing drops into the right one.
const names = list => list.slice(0, 5).map(esc).join(', ') + (list.length > 5 ? ` and ${list.length - 5} more` : '');
function finalTV(v) {
  const rev = v.phase === 'finalReveal'; let el0 = 0;
  if (rev) {
    const key = 'f' + v.k, first = key !== revealKey;
    if (first) {
      revealKey = key; revealAt = Date.now(); revealTimers.forEach(clearTimeout); revealTimers = [];
      import('../sfx.js').then(m => {
        const later = (ms, fn) => revealTimers.push(setTimeout(fn, ms));
        later(250, () => m.play('pop')); later(TIMES.land + 150, () => m.play('stamp')); later(TIMES.settle, () => m.play(v.got.length ? 'safe' : 'groan'));
      }).catch(() => {});
    }
    el0 = Date.now() - revealAt;   // a redraw part-way through carries on from where the reveal is
  }
  const d = ms => `${ms - el0}ms`;
  const who = g => { const p = rev ? v.picks[g] : []; return p.length ? `<span class="llwho ${g === v.gap ? 'ok' : Math.abs(g - v.gap) === 1 ? 'near' : 'no'}" style="--p:${d(250 + g * 90)};--d:${d(TIMES.land + 400)}">${p.slice(0, 5).map(n => `<i data-face="${esc(n)}"></i>`).join('')}${p.length > 5 ? `<b>+${p.length - 5}</b>` : ''}</span>` : ''; };
  const row = it => `<div class="llrow" style="--c:${SLOT[it.c % 5]}"><b>${esc(it.t)}</b><em>${esc(it.note)}</em></div>`;
  let list = '';
  for (let g = 0; g <= v.line.length; g++) {
    list += rev && g === v.gap ? `<div class="llnew" style="--d:${d(TIMES.land)}"><div class="llrow" style="--c:#fff"><b>${esc(v.item)}</b><em>${esc(v.note)}</em></div>${who(g)}</div>` : `<div class="llgap">${who(g)}</div>`;
    if (g < v.line.length) list += row(v.line[g]);
  }
  const right = !rev ? `<div class="llcard"><small>Where does this go?</small><b>${esc(v.item)}</b><span>Right gap <u>+${v.worth.toLocaleString()}</u></span><span>One gap off <u>+${NEAR_GAP}</u></span></div>
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>${v.k === 0 ? '<p class="llsay">Tap the gap on your phone. Every new thing pays more.</p>' : ''}<button class="btn ghost" data-host="next">Show where it goes</button>`
    : `<div class="llcard"><small>Where does this go?</small><b>${esc(v.item)}</b><span class="llnote" style="--d:${d(TIMES.land + 400)}">${esc(v.note)}</span></div>
      <div class="llres" style="--d:${d(TIMES.land + 900)}">${v.got.length ? `<p class="ok"><em>+${v.worth.toLocaleString()}</em><b>Right gap</b><span>${names(v.got)}</span></p>` : '<p class="no"><b>Nobody got it</b></p>'}${v.near.length ? `<p class="near"><em>+${NEAR_GAP}</em><b>One gap off</b><span>${names(v.near)}</span></p>` : ''}</div><button class="btn" data-host="next">Next</button>`;
  return `<p class="cat">The Long Line · ${v.n} of ${v.of}</p><div class="tshead llhead"><span class="tsmode">Final round</span><b>${esc(v.rule)}</b>${rev ? '' : `<em class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</em>`}</div>
    <div class="llwrap"><div class="lllist" style="--n:${v.room}">${list}</div><div class="llside">${right}</div></div>`;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const head = `<div class="tshead"><span class="tsmode">Line up</span><b>${esc(v.rule)}</b>${v.phase === 'order' || v.phase === 'star' ? `<em class="clock ${v.left <= 8 ? 'hurry' : ''}">${v.left}</em>` : ''}</div>`;
  let h = '';
  if (v.phase === 'order' || v.phase === 'star') {
    h = `<p class="cat">Round ${v.n} of ${v.of}</p>${head}<div class="lupile">${v.items.map((t, i) => `<div class="lucard" style="--r:${[-3, 2, -1, 3, -2][i]}deg;animation-delay:${i * 0.1}s"><b>${esc(t)}</b></div>`).join('')}</div>
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>${v.phase === 'star' ? `<p class="tsrule"><b>Star the one you're surest of.</b><span>On your phone. It pays double if it's in the right spot.</span></p>` : `<p class="tsrule"><b>Put them in order on your phone, then star the one you're surest of.</b><span>200 for each one in the right spot, double for your star, 50 if it's one off, +500 for a perfect line.</span></p>`}<button class="btn ghost" data-host="next">Show the order</button>`;
  }
  if (v.phase === 'reveal') {
    const key = 'r' + v.n, first = key !== revealKey;
    if (first) { revealKey = key; revealAt = Date.now(); revealTimers.forEach(clearTimeout); revealTimers = []; }
    const el0 = Date.now() - revealAt, at = i => 900 + i * 850, end = 900 + N * 850;   // a redraw part-way through carries on from where the reveal is
    h = `<p class="cat">Round ${v.n} of ${v.of}</p>${head}<div class="lureveal"><div class="luline">${v.items.map((it, i) => `<div class="tstile flip" style="--c:${SLOT[i]};--d:${at(i) - el0}ms"><i>${i + 1}</i><b>${esc(it.t)}</b><em>${esc(it.note)}</em></div>`).join('')}</div>
      <div class="pdboard">${v.rows.slice(0, 6).map((r, k) => `<div class="pdrow ${r.perfect ? 'best' : ''}" style="animation-delay:${end + 300 + k * 150 - el0}ms"><b>${esc(r.name)}</b><span>${r.perfect ? 'Perfect line!' : `${r.spots} of 5 right`}${r.star === null ? '' : r.star ? ' · ★ double' : ' · ★ missed'}</span><em>+${r.pts.toLocaleString()}</em></div>`).join('')}${v.missed.length ? `<p class="pdmiss" style="animation-delay:${end + 900 - el0}ms">No answer: ${v.missed.map(esc).join(', ')}</p>` : ''}</div></div><button class="btn" data-host="next">Next</button>`;
    if (first) import('../sfx.js').then(m => {
      const later = (ms, fn) => revealTimers.push(setTimeout(fn, ms));
      v.items.forEach((_, i) => later(at(i), () => m.play(['pop', 'stamp', 'lockin', 'pop', 'stamp'][i])));
      later(end + 300, () => m.play(v.rows.some(r => r.perfect) ? 'win' : v.rows.some(r => r.spots >= 3) ? 'safe' : 'groan'));
      if (v.rows.some(r => r.perfect)) later(end + 750, () => m.play('cheer'));
    }).catch(() => {});
  }
  if (v.fin) h = finalTV(v);
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} has it all lined up!`))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;   // the shared end screen draws the podium
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ts">${h}</div>${scores}</div>`;
}

// The Long Line on the phone: the line as it stands, with a button in every gap. A tap puts the new thing there; a second
// tap on it (or the clock running out) locks it in, so the screen needs no extra button and fits a small phone.
let gapPad = { k: -1, g: null };
function finalPhone(v, el, send) {
  const top = `<p class="muted">The Long Line · ${v.n} of ${v.of}</p><p class="tq small">${esc(v.rule)}</p>`;
  if (v.phase === 'finalReveal') {
    const where = !v.above ? `It goes first, before ${v.below}.` : !v.below ? `It goes last, after ${v.above}.` : `It goes between ${v.above} and ${v.below}.`;
    el.innerHTML = !v.settled ? `${top}<h2>Watch the TV…</h2>` : `${top}<h2 class="${v.off === 0 ? 'win' : ''}">${v.off === null ? 'No answer' : v.off === 0 ? `Right! +${v.pts.toLocaleString()}` : v.off === 1 ? `One gap off. +${v.pts}` : 'Not this time'}</h2><p class="say"><b>${esc(v.item)}</b> (${esc(v.note)})</p><p class="say">${esc(where)}</p><p class="muted">${v.score.toLocaleString()} points</p>`;
    return;
  }
  if (v.sent) { el.innerHTML = `${top}<h2>Locked in 🔒</h2><p class="say">${esc(v.item)} ${v.g === 0 ? `before ${esc(v.line[0].t)}` : v.g === v.line.length ? `after ${esc(v.line[v.g - 1].t)}` : `between ${esc(v.line[v.g - 1].t)} and ${esc(v.line[v.g].t)}`}.</p><p class="say">Waiting for everyone else…</p>`; return; }
  if (gapPad.k !== v.k + v.rule) gapPad = { k: v.k + v.rule, g: null };
  const draw = () => {
    const gap = g => { const on = gapPad.g === g; return `<button type="button" class="llbtn ${on ? 'on' : ''}" data-gap="${g}" ${on ? 'data-autolock' : ''} aria-label="${on ? 'Lock in' : 'Put it'} ${g === 0 ? 'first' : `after ${esc(v.line[g - 1].t)}`}">${on ? `<b>${esc(v.item)}</b><span>Lock it in</span>` : gapPad.g === null ? 'Here' : ''}</button>`; };
    el.innerHTML = `${top}<h2 class="llitem">${esc(v.item)}</h2><p class="muted llhow">${gapPad.g === null ? `Tap the gap where it goes. Worth ${v.worth.toLocaleString()}.` : 'Tap it again to lock it in.'}</p>
      <div class="llphone">${v.line.map((it, i) => `${gap(i)}<div class="llthing"><b>${esc(it.t)}</b><em>${esc(it.note)}</em></div>`).join('')}${gap(v.line.length)}</div>`;
    el.querySelectorAll('[data-gap]').forEach(b => (b.onclick = () => {
      const g = +b.dataset.gap;
      if (gapPad.g === g) { el.querySelectorAll('[data-gap]').forEach(x => (x.disabled = true)); send({ type: 'gap', k: v.k, g }); return; }
      gapPad.g = g; try { navigator.vibrate?.(8); } catch {} draw();
    }));
  };
  draw();
}
// The phone keeps the line you are building across redraws.
let pad = { key: '', line: [] };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You lined it all up!') : esc(v.winLine || `${v.winner} wins`)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.fin) return finalPhone(v, el, send);
  const top = `<p class="muted">Round ${v.n} of ${v.of}</p><p class="tq small">${esc(v.rule)}</p>`;
  if (v.phase === 'reveal') {
    el.innerHTML = !v.settled ? `${top}<h2>Watch the TV…</h2><p class="say">Here comes the right order.</p>`
      : `${top}<h2 class="${v.spots === 5 ? 'win' : ''}">${!v.answered ? 'No answer' : v.spots === 5 ? 'Perfect line! +' + v.pts.toLocaleString() : (v.pts >= 0 ? '+' : '') + v.pts.toLocaleString()}</h2>${v.answered ? `<p class="say">${v.spots} of 5 in the right spot.${v.star ? ` Your star, ${esc(v.star)}, ${v.starOk ? 'was right: double!' : 'was not.'}` : ''}</p>` : ''}<ol class="lutruth">${v.truth.map(t => `<li>${esc(t)}</li>`).join('')}</ol>${(v.tw?.mine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<p class="muted">${v.score.toLocaleString()} point${v.score === 1 ? '' : 's'}</p>`;
    return;
  }
  if (v.toStar) { el.innerHTML = starHtml('Which are you surest of?', 'Star it: 400 instead of 200 if it is in the right spot.', v.toStar.map((x, i) => ({ ...x, t: `${i + 1}. ${x.t}` }))); starBind(el, k => send({ type: 'star', k: +k })); return; }
  if (v.sent) { el.innerHTML = `${top}<h2>Locked in 🔒</h2>${v.star ? `<p class="say">Your star: <b>★ ${esc(v.star)}</b></p>` : ''}${v.phase === 'star' ? '' : twPhoneHtml(v.tw)}<p class="say">Waiting for everyone else…</p>`; twBind(el, send, () => renderPhone(v, el, send)); return; }
  const key = 'o' + v.n + v.items.map(x => x.id).join('');
  if (pad.key !== key) pad = { key, line: v.items.map(x => x.id) };
  // Shuffle, this game's jam (19 Dec): the jammed player's list is scrambled once, then locked for a few seconds.
  if (v.tw?.jamLook === 'shuffle' && v.tw.frozenKey && pad.jam !== v.tw.frozenKey && twFrozenLeft(v.tw) > 0) { pad.jam = v.tw.frozenKey; for (let i = pad.line.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pad.line[i], pad.line[j]] = [pad.line[j], pad.line[i]]; } }
  const draw = () => {
    const name = id => v.items.find(x => x.id === id).t;
    const iced = twFrozenLeft(v.tw) > 0;
    el.innerHTML = `${top}${twPhoneHtml(v.tw)}<div class="ahelp"><p><b>Put these in order, top to bottom.</b> Drag one by its name, or use the arrows.</p></div>
      <div class="lulist">${pad.line.map((id, i) => `<div class="luitem" data-row="${i}"><i>${i + 1}</i><b class="ludrag">${esc(name(id))}</b><span><button type="button" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move up">▲</button><button type="button" data-down="${i}" ${i === pad.line.length - 1 ? 'disabled' : ''} aria-label="Move down">▼</button></span></div>`).join('')}</div>
      <button class="btn" id="lulock" data-autolock ${iced ? 'disabled' : ''}>${iced ? 'Frozen…' : 'Lock it in'}</button>`;
    const swap = (a, b) => { [pad.line[a], pad.line[b]] = [pad.line[b], pad.line[a]]; draw(); };
    el.querySelectorAll('[data-up]').forEach(b => (b.onclick = () => swap(+b.dataset.up, +b.dataset.up - 1)));
    el.querySelectorAll('[data-down]').forEach(b => (b.onclick = () => swap(+b.dataset.down, +b.dataset.down + 1)));
    // Drag to reorder (Tom, 3 Dec): press a name and slide it up or down; it trades places as it passes a neighbour.
    el.querySelectorAll('.luitem').forEach(row => {
      const grip = row.querySelector('.ludrag'); if (!grip) return;
      grip.onpointerdown = e => {
        e.preventDefault(); grip.setPointerCapture?.(e.pointerId);
        let at = +row.dataset.row, startY = e.clientY, cur = row; const h = row.getBoundingClientRect().height + 6;
        row.classList.add('dragging');
        const move = ev => {
          const dy = ev.clientY - startY; cur.style.transform = `translateY(${dy}px)`;
          const step = dy > h / 2 ? 1 : dy < -h / 2 ? -1 : 0, to = at + step;
          if (step && to >= 0 && to < pad.line.length) { [pad.line[at], pad.line[to]] = [pad.line[to], pad.line[at]]; at = to; startY += step * h; try { navigator.vibrate?.(8); } catch {} draw(); const nr = el.querySelector(`.luitem[data-row="${at}"]`); if (nr) { cur = nr; nr.classList.add('dragging'); nr.style.transform = `translateY(${ev.clientY - startY}px)`; } }
        };
        const up = () => { grip.onpointermove = null; grip.onpointerup = grip.onpointercancel = null; document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); el.querySelectorAll('.luitem').forEach(r => { r.classList.remove('dragging'); r.style.transform = ''; }); };
        document.addEventListener('pointermove', move); document.addEventListener('pointerup', up, { once: true });
      };
    });
    el.querySelector('#lulock').onclick = () => { el.querySelector('#lulock').disabled = true; send({ type: 'line', line: pad.line }); };
    twBind(el, send, draw);
  };
  draw();
}

// Answers one at a time on the TV (js/callouts.js): how many of each player's pairs were in the right order.
// No answer cards for Line Up (Tom, 3 Dec): its own reveal already turns the right order over one place at a time,
// then each player's score, so the cards before it only got in the way.
function callouts_unused(v) {
  if (v.phase !== 'reveal' || !v.rows) return null;
  return [...v.rows].reverse().map(r => ({ who: r.name, text: r.perfect ? 'Perfect line!' : `${r.spots} of 5 in place`, ok: r.perfect ? true : r.spots >= 3 ? null : false, res: r.pts ? `+${r.pts}` : '✕ No points', pts: r.pts }))
    .concat((v.missed || []).map(n => ({ who: n, text: 'No line-up', ok: false, res: '✕ Out of time' })));
}

// The bar at the top of the phone (DESIGN rule 7). The ordering screen says how in its own help line.
export function phoneHelp(v) {
  if (v.toStar) return {};
  if (v.phase === 'order' || v.phase === 'star' || v.phase === 'finalPlace') return v.sent ? { wait: true } : {};
  return v.phase === 'reveal' || v.phase === 'finalReveal' ? { wait: true } : null;
}

// The highlight reel (js/reel.js): the list somebody had furthest from the truth, then the one the fewest people got perfect.
export function reelPicks(s) {
  const all = s.reel || [], ace = all.filter(x => x.all5.length).sort((a, b) => a.all5.length - b.all5.length)[0], off = all.filter(x => x.none && x !== ace).sort((a, b) => a.none.pairs - b.none.pairs)[0];
  return [off && { kind: 'off', set: off.set, pid: off.none.pid, line: off.none.line }, ace && { kind: 'ace', set: ace.set, who: ace.all5, of: ace.of }].filter(Boolean);
}
export function reel(s) {
  const name = (set, i) => SETS[set][1][i][0];
  return reelPicks(s).map(x => x.kind === 'off'
    ? quote({ kick: `According to ${nameOf(s, x.pid)}`, ask: SETS[x.set][0], text: `${name(x.set, x.line[0])} first, ${name(x.set, x.line[N - 1])} last`, by: [nameOf(s, x.pid)], byLine: 'Sorted by', foot: 'Nothing in the right place' })
    : quote({ kick: x.who.length === 1 ? `Only ${nameOf(s, x.who[0])} got it perfect` : 'A perfect list', ask: SETS[x.set][0], text: `${name(x.set, 0)} first, ${name(x.set, N - 1)} last`, mid: 'All five in order', crowd: x.who.map(p => nameOf(s, p)), foot: `${x.who.length} of ${x.of} got it perfect`, end: 'cheer' }));
}
