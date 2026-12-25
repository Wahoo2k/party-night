// Closest Wins (Estimate & Bet until 18 Dec; renamed so the name doesn't echo another game's): everyone secretly guesses a number. The guesses line up on the TV, and everyone bets on the guess
// they think is closest. 8 Dec (Tom, C055): closest either way wins (over or under), and the odds come from the crowd:
// the fewer people back a guess, the more it pays (from 2 up to 8). No "all too high" slot.
import { esc } from '../ui.js';

import { freshOrder, askedLast } from './cards.js';
import { line, winnerLine, winnerSay } from './say.js';
import { own, skill, guessNumber } from './bot-brain.js';
import { quote } from '../reel.js';
export const REV = '2026-12-22-points';   // 22 Dec: the phone's result says what the guess and the bet each paid
export const meta = {
  id: 'estimate',
  name: 'Closest Wins',
  min: 2,
  max: 20,
  blurb: 'Guess the number, then bet on whoever is closest.',
};

export const QUESTIONS = [
  ['How many keys are on a standard piano?', 88], ['How many bones are in an adult human body?', 206], ['In what year did the Titanic sink?', 1912],
  ['How many hearts does an octopus have?', 3], ['In what year did people first walk on the Moon?', 1969], ['How many teeth does an adult usually have, counting wisdom teeth?', 32],
  ['How many squares are on a chessboard?', 64], ['In what year was the Eiffel Tower finished?', 1889], ['How many time zones does Russia have?', 11],
  ['How tall is the Statue of Liberty, from the ground to the tip of the torch, in feet?', 305], ['At what temperature are Fahrenheit and Celsius the same?', -40], ['How many hours are in a week?', 168],
  ['How many seconds are in an hour?', 3600], ['In what year was Google founded?', 1998], ['How long is an Olympic swimming pool, in meters?', 50],
  ['In what year did the Berlin Wall fall?', 1989], ['How many bones are in one human hand?', 27], ['How many letters are in the Greek alphabet?', 24],
  ['How many feet are in a mile?', 5280], ['In what year did the Wright brothers make their first powered flight?', 1903], ['How many moons does Mars have?', 2],
  ['How many minutes are in a day?', 1440], ['What is the boiling point of water at sea level, in °F?', 212], ['How many cups are in a gallon?', 16],
  ['How many pounds are in a U.S. ton?', 2000], ['How many countries are in Africa?', 54], ['How many legs does a lobster have?', 10],
  ['How many years did the Hundred Years\' War actually last?', 116], ['How many dots are on a pair of standard dice, in total?', 42], ['How many players are on the field for one soccer team?', 11],
  ['How many strings does a standard violin have?', 4], ['How many days are in a leap year?', 366], ['In what year did the first modern Olympic Games take place?', 1896],
  ['How many sides does a stop sign have?', 8], ['How many stars were on the U.S. flag in 1960, before Hawaii\'s star was added?', 49], ['How many white keys are on a standard piano?', 52],
  ['How many eyes does a typical spider have?', 8], ['How many inches are in a yard?', 36], ['In what year was the Declaration of Independence signed?', 1776],
  ['How many weeks long is a typical human pregnancy?', 40], ['How many Great Lakes are there?', 5], ['How many cards are in a standard deck, counting two jokers?', 54],
  ['How many stripes are on the U.S. flag?', 13], ['How many elements are in the periodic table?', 118], ['In what year did World War II end?', 1945],
  ['How many players does one baseball team have on the field?', 9], ['How many ounces are in a pound?', 16], ['How many strings does a standard guitar have?', 6],
  ['In what year did Christopher Columbus first reach the Americas?', 1492], ['How many zeros are in one billion?', 9], ['How many rings are on the Olympic flag?', 5],
  ['How many Earth days long is a year on Mars?', 687], ['How many miles long is a marathon, to the nearest mile?', 26], ['How many feet off the ground is a regulation basketball hoop?', 10],
  ['How many pieces does each player start with in chess?', 16], ['How many presidents are carved into Mount Rushmore?', 4], ['How many feet tall is Mount Everest?', 29032],
  ['In what year did the U.S. Civil War end?', 1865], ['How many amendments does the U.S. Constitution have?', 27], ['How many justices sit on the U.S. Supreme Court?', 9],
  ['How many members does the U.S. House of Representatives have?', 435], ['How many degrees are in a full circle?', 360], ['How many sides does a dodecagon have?', 12],
  ['How many ribs does a typical adult have?', 24], ['How many chromosomes does a typical human cell have?', 46], ['About how many miles per hour is the speed of sound at sea level?', 767],
  ['How many pounds are in a stone?', 14], ['How many yards long is an American football field, goal line to goal line?', 100], ['How many stitches are on a regulation baseball?', 108],
  ['What is a perfect score in ten-pin bowling?', 300], ['How many points is the bullseye worth in darts?', 50], ['In what year did the first iPhone go on sale?', 2007],
  ['In what year was Sputnik, the first satellite, launched?', 1957], ['In what year was the Great Fire of London?', 1666], ['In what year was the telephone patented?', 1876],
  ['In what year was the U.S. Constitution signed?', 1787], ['How many floors does the Empire State Building have?', 102], ['How many official languages does the United Nations have?', 6],
  ['How many countries share a border with Germany?', 9], ['How many U.S. states touch the Pacific Ocean?', 5], ['How many minutes long is a regulation soccer match, without stoppage time?', 90],
  ['How many black keys are on a standard piano?', 36], ['How many tablespoons are in a cup?', 16],
  // Harder ones for grown-ups (5 Dec, review #11: too many were primary-school level).
  ['In what year did Constantinople fall to the Ottomans?', 1453], ['In what year was the Battle of Hastings?', 1066], ['How many member states does the United Nations have?', 193],
  ['What is the speed of light in kilometers per second, to the nearest thousand?', 300000], ['How many teeth does a typical adult dog have?', 42], ['How many bones are in a giraffe\'s neck?', 7],
  ['In what year was the Battle of Waterloo?', 1815], ['In what year was Magna Carta sealed?', 1215], ['How many symphonies did Beethoven complete?', 9],
  ['How many sonnets are in Shakespeare\'s collection of sonnets?', 154], ['How many squares are on a Scrabble board?', 225], ['How many dominoes are in a double-six set?', 28],
  ['In what year did the Chernobyl disaster happen?', 1986], ['How many full years did Queen Elizabeth II reign?', 70], ['What is the boiling point of water at sea level, in kelvin, to the nearest whole number?', 373],
  ['How many kilometers long is a marathon, to the nearest kilometer?', 42], ['About how many minutes does sunlight take to reach Earth?', 8], ['How many countries are in South America?', 12],
  ['How many players does a rugby union team have on the field?', 15], ['How many cards are in a tarot deck?', 78], ['In what year did the Soviet Union break up?', 1991],
  ['How many baby teeth does a child usually have?', 20], ['How tall is the Burj Khalifa in meters, to the nearest ten?', 830], ['How many seconds are in a day?', 86400],
  ['In what year did explorers first reach the South Pole?', 1911], ['How many small cubes make up the outside of a standard Rubik\'s Cube?', 26], ['In what year was Mount Everest first climbed to the top?', 1953],
  // 23 Dec
  ['How many legs does a crab have, counting its claws?', 10],
  ['How many arms does a squid have, not counting its two long tentacles?', 8],
  ['How many wings does a bee have?', 4],
  ['How many eyes does a honeybee have?', 5],
  ['How many teeth does a typical adult cat have?', 30],
  ['About how many days does a chicken egg take to hatch?', 21],
  ['How many bones are in one human foot?', 26],
  ['How many bones are in the human skull?', 22],
  ['How many hours are in the month of June?', 720],
  ['How many minutes are in a week?', 10080],
  ['How many seconds are in a week?', 604800],
  ['How many sheets of paper are in a ream?', 500],
  ['How many inches are in a mile?', 63360],
  ['How many teaspoons are in a cup?', 48],
  ['How many fluid ounces are in a U.S. gallon?', 128],
  ['How many feet are in a fathom?', 6],
  ['How many yards are in a mile?', 1760],
  ['How many acres are in a square mile?', 640],
  ['How many karats is pure gold?', 24],
  ['How many faces does a twenty-sided die and a regular die have, put together?', 26],
  ['How many edges does a cube have?', 12],
  ['What do you get if you add up every number from 1 to 100?', 5050],
  ['Start with 1 and double it ten times. What do you get?', 1024],
  ['What number is the Roman numeral XC?', 90],
  ['What do the numbers around a dartboard add up to?', 210],
  ['How many spaces are around a Monopoly board?', 40],
  ['How many tiles are in a standard English Scrabble set?', 100],
  ['What is the most you can score with a single dart?', 60],
  ['What is a perfect break in snooker?', 147],
  ['How many balls are on a pool table at the start of a game, counting the cue ball?', 16],
  ['How many checkers does each player start with in backgammon?', 15],
  ['How many yards long is a cricket pitch?', 22],
  ['How many hurdles does each runner jump in a 400-meter hurdles race?', 10],
  ['How many people are in a rowing eight, counting the one who steers?', 9],
  ['How many players does one water polo team have in the pool?', 7],
  ['How many stones does one curling team throw in each end?', 8],
  ['How many feet wide is a full-size soccer goal?', 24],
  ['How many laps of a standard track is a 10,000-meter race?', 25],
  ['In what year did the first woman go to space?', 1963],
  ['In what year was the Hubble Space Telescope launched?', 1990],
  ['How many Earth days long is a year on Mercury?', 88],
  ['How many astronauts walked on the Moon in the Apollo missions?', 12],
  ['How many times did Apollo astronauts land on the Moon?', 6],
  ['About how many years does Halley\'s Comet take to come back?', 76],
  ['How many miles is it around Earth at the equator, to the nearest thousand?', 25000],
  ['What percent of Earth\'s surface is covered by water?', 71],
  ['In what year did the Golden Gate Bridge open?', 1937],
  ['In what year did the Empire State Building open?', 1931],
  ['In what year did the Sydney Opera House open?', 1973],
  ['In what year was the first Super Bowl played?', 1967],
  ['In what year was the Mona Lisa stolen from the Louvre?', 1911],
  ['In what year was the first text message sent?', 1992],
  ['In what year did YouTube launch?', 2005],
  ['In what year was the first Harry Potter book published?', 1997],
  ['In what year was the first men\'s soccer World Cup?', 1930],
  ['In what year did Disneyland open?', 1955],
  ['In what year was the Rubik\'s Cube invented?', 1974],
  ['In what year were the first Winter Olympics held?', 1924],
  ['In what year was Tutankhamun\'s tomb found?', 1922],
  ['In what year did the first Star Wars movie come out?', 1977],
  ['In what year did the Channel Tunnel open between England and France?', 1994],
  ['In what year did people start spending euro notes and coins?', 2002],
  ['In what year was the Statue of Liberty dedicated in New York?', 1886],
  ['In what year did the Brooklyn Bridge open?', 1883],
  ['In what year did the Panama Canal open?', 1914],
  ['How many stars are on the flag of Australia?', 6],
  ['How many points does the maple leaf on Canada\'s flag have?', 11],
  ['How many stars are on the flag of the European Union?', 12],
  ['How many stars are on the flag of China?', 5],
  ['How many countries are in Central America?', 7],
  ['How many countries share a border with China?', 14],
  ['How many U.S. states share a border with Tennessee?', 8],
  ['How many letters are in the Russian alphabet?', 33],
  ['How many letters are in the Arabic alphabet?', 28],
  ['How many letters are in the traditional Italian alphabet?', 21],
  ['How many dots can one braille letter have, at most?', 6],
  ['How many syllables are in a traditional haiku?', 17],
  ['How many lines are in a sonnet?', 14],
  ['How many pedals does a concert harp have?', 7],
  ['How many strings does a concert harp usually have?', 47],
  ['How many gifts are given in all in "The Twelve Days of Christmas"?', 364],
  ['How many ghosts visit Scrooge in "A Christmas Carol," counting Marley?', 4],
  ['How many reindeer pull Santa\'s sleigh, counting Rudolph?', 9],
  ['What percent of the air is oxygen, to the nearest whole number?', 21],
  ['What is gold\'s number on the periodic table?', 79],
  ['What is the freezing point of water in kelvin, to the nearest whole number?', 273],
  ['How many legs does a ladybug have?', 6],
  ['How many legs did the leggiest millipede ever found have?', 1306],
  ['How many full years did King Louis XIV of France reign?', 72],
  ['How old was the oldest person on record?', 122],
  ['How many inches tall was the tallest man on record, to the nearest inch?', 107],
  ['How many feet tall was the Great Pyramid when it was new?', 481],
  ['About how many miles long is the Panama Canal?', 50],
  ['How many miles long is the Great Wall of China, counting every branch?', 13171],
];
// Questions mainly people who grew up in the U.S. would know: left out when Settings → U.S. questions is "Left out".
export const US_ONLY = new Set(['How many fluid ounces are in a U.S. gallon?', 'In what year was the first Super Bowl played?', 'How many U.S. states share a border with Tennessee?', 'How many pounds are in a U.S. ton?', 'How many stars were on the U.S. flag in 1960, before Hawaii\'s star was added?', 'In what year was the Declaration of Independence signed?',
  'How many stripes are on the U.S. flag?', 'In what year did the U.S. Civil War end?', 'How many amendments does the U.S. Constitution have?', 'How many justices sit on the U.S. Supreme Court?',
  'How many members does the U.S. House of Representatives have?', 'How many U.S. states touch the Pacific Ocean?', 'How many yards long is an American football field, goal line to goal line?',
  'How many stitches are on a regulation baseball?', 'How many presidents are carved into Mount Rushmore?', 'In what year was the U.S. Constitution signed?', 'What is the boiling point of water at sea level, in °F?',
  'How tall is the Statue of Liberty, from the ground to the tip of the torch, in feet?', 'How many feet are in a mile?', 'How many cups are in a gallon?']);
export const PER_GAME = 7;
export const TIMES = { answer: 45000, bet: 35000, reveal: 9000, settle: 1200 };
export const OWN = 3;   // points when your own guess is the closest
export const ODDS = [2, 8];   // what a winning bet pays, at least and at most

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Unique guesses in order, lowest first.
export function board(guesses) {
  return [...new Set(Object.values(guesses))].sort((a, b) => a - b).map(n => ({ id: String(n), n }));
}
// Crowd odds: all the bets shared among the backers of a guess. A guess nobody backs yet shows what it would pay you.
export function odds(bets, id) {
  const all = Object.values(bets), k = all.filter(b => b === id).length;
  return Math.max(ODDS[0], Math.min(ODDS[1], Math.round((all.length + (k ? 0 : 1)) / Math.max(1, k))));
}
// The closest guess, over or under. Two guesses just as close both win.
export function winningSlots(guesses, answer) {
  const vals = Object.values(guesses); if (!vals.length) return [];
  const d = Math.min(...vals.map(n => Math.abs(n - answer)));
  return [...new Set(vals.filter(n => Math.abs(n - answer) === d))].sort((a, b) => a - b).map(String);
}

// Kids on (review 19 Dec): questions a kid can reason about (counting, things at home and school) come first.
const KID = ['keys are on a standard piano', 'hearts does an octopus', 'squares are on a chessboard', 'hours are in a week', 'seconds are in an hour', 'bones are in one human hand', 'minutes are in a day', 'legs does a lobster', 'dots are on a pair', 'one soccer team', 'standard violin', 'days are in a leap year', 'sides does a stop sign', 'white keys', 'eyes does a typical spider', 'inches are in a yard', 'Great Lakes', 'stripes are on the U.S. flag', 'one baseball team', 'ounces are in a pound', 'standard guitar', 'zeros are in one billion', 'rings are on the Olympic flag', 'Mount Rushmore', 'degrees are in a full circle', 'bullseye', 'black keys', 'tablespoons', 'adult dog', "giraffe's neck", 'double-six', 'baby teeth', 'seconds are in a day', 'cups are in a gallon', 'basketball hoop', 'start with in chess'];
export const kidQ = q => KID.some(k => q[0].includes(k));
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const fo = freshOrder(QUESTIONS.length, prev, PER_GAME, rnd);
  if (opts.kidsOn) { const keep = fo.seenIdx.slice(0, -PER_GAME); fo.order = [...fo.order.filter(i => kidQ(QUESTIONS[i])), ...fo.order.filter(i => !kidQ(QUESTIONS[i]))]; fo.seenIdx = [...new Set([...keep, ...fo.order.slice(0, PER_GAME)])]; }
  if (opts.noUS) { const keep = fo.seenIdx.slice(0, -PER_GAME); fo.order = [...fo.order.filter(i => !US_ONLY.has(QUESTIONS[i][0])), ...fo.order.filter(i => US_ONLY.has(QUESTIONS[i][0]))]; fo.seenIdx = [...new Set([...keep, ...fo.order.slice(0, PER_GAME)])]; }   // U.S. questions last: never reached
  // Asked already tonight by one of the games that share these questions (Trivia Board, Nugget Hunt, Haunted Quiz): last.
  if (opts.asked?.length) { const keep = fo.seenIdx.slice(0, -PER_GAME); fo.order = askedLast(fo.order, i => QUESTIONS[i][0], opts.asked); fo.seenIdx = [...new Set([...keep, ...fo.order.slice(0, PER_GAME)])]; }
  const s = {
    seenIdx: fo.seenIdx,
    game: 'estimate', players: players.map(p => ({ pid: p.pid, name: p.name })),
    qs: fo.order.slice(0, opts.short ? 5 : PER_GAME), q: 0, round: 0,   // Short (6 Dec): five questions
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
  };
  start(s, Date.now());
  return s;
}

// What this game is asking right now, for the TV's shared "already asked" memory (js/tv.js noteAsked).
export const askedNow = s => (s.phase && s.phase !== 'over' && Q(s) ? Q(s)[0] : null) || null;

function start(s, now) { s.guesses = {}; s.bets = {}; s.result = null; s.phase = 'answer'; s.round++; s.deadline = now + TIMES.answer; }
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const Q = s => QUESTIONS[s.qs[s.q]];

function toBet(s, now) {
  if (!Object.keys(s.guesses).length) return reveal(s, now);
  s.slots = board(s.guesses);
  s.phase = 'bet'; s.round++; s.betAt = now; s.deadline = now + TIMES.bet;
}

function reveal(s, now) {
  const answer = Q(s)[1];
  const wins = winningSlots(s.guesses, answer);
  const pays = Object.fromEntries(wins.map(id => [id, odds(s.bets, id)]));
  const before = { ...s.scores };
  const list = s.players.map(p => {
    const closest = s.guesses[p.pid] !== undefined && wins.includes(String(s.guesses[p.pid]));
    const betPts = wins.includes(s.bets[p.pid]) ? pays[s.bets[p.pid]] : 0, pts = (closest ? OWN : 0) + betPts;
    s.scores[p.pid] += pts;
    return { pid: p.pid, name: p.name, guess: s.guesses[p.pid], bet: s.bets[p.pid] || null, closest, betPts, pts };
  });
  s.result = { answer, wins, pays, list, before };
  (s.reel ||= []).push({ q: s.qs[s.q], pays, wins, list: list.map(({ pid, guess, bet }) => ({ pid, guess, bet })) });   // for the highlight reel
  // Phones wait for the TV's cards (each guess, then right or wrong): the TV moves settleAt later by the time they take.
  s.settled = false; s.settleAt = now + TIMES.settle;
  s.phase = 'reveal'; s.round++; s.deadline = now + TIMES.reveal;
}

function next(s, now) {
  s.q++;
  s.slots = null;
  if (s.q >= s.qs.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  start(s, now);
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.scores.hasOwnProperty(pid)) return s;
  if (s.phase === 'answer' && a.type === 'guess' && s.guesses[pid] === undefined) {
    const n = Math.round(Number(a.n));
    if (!Number.isFinite(n) || Math.abs(n) > 1e9) return s;
    s.guesses[pid] = n;
    if (s.players.every(p => s.guesses[p.pid] !== undefined)) toBet(s, now);
  } else if (s.phase === 'bet' && a.type === 'bet' && s.slots.some(x => x.id === a.id)) {
    s.bets[pid] = a.id;
    // 19 Dec review: on the first question the odds rule (about 6 s) was cut by the answer when everyone bet fast.
    if (s.players.every(p => s.bets[p.pid])) { const end = s.q === 0 ? (s.betAt || now) + 6800 : now; if (now >= end) reveal(s, now); else s.deadline = Math.min(s.deadline, end); }
  }
  return s;
}

export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'answer') toBet(s, now);
  else if (s.phase === 'bet') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now);
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'reveal' && s.settled === false && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);
const fmt = (n, q = '') => (n === null || n === undefined ? '—' : /^In what year/.test(q) ? String(n) : Number(n).toLocaleString());   // a year has no comma, so the host says it as a year too
export function narration(s) {
  if (s.phase === 'answer') return `${s.q === 0 ? 'Welcome to Closest Wins! Nobody knows these exactly, so just make your best guess. ' : ''}${Q(s)[0]}`;
  if (s.phase === 'bet') return s.q === 0 ? 'Now bet on the guess you think is closest. The fewer people back it, the more it pays.' : line('bet');   // the rule in full once; the TV shows it every round
  if (s.phase === 'reveal') return `The answer is ${fmt(s.result.answer, Q(s)[0])}!`;
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');   // a name has no clip
  return '';
}
export function cue(s) {
  if (s.phase === 'answer') return { sound: 'join', wait: 600, title: `Question ${s.q + 1} of ${s.qs.length}` };
  if (s.phase === 'bet') return { sound: 'vote', wait: 300 };
  if (s.phase === 'reveal') return { sound: 'drumroll', wait: 1500 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'answer' && !v.guessed && v._a !== undefined) return { type: 'guess', n: own(v, v.question, () => guessNumber(v._a, /\byear\b/i.test(v.question) && v._a > 999, skill(v), rnd)) };
  if (v.phase === 'bet' && !v.bet) { const opts = v.slots; const mid = opts[Math.floor(opts.length / 2 + (rnd() - 0.5) * 2)] || opts[0]; return { type: 'bet', id: mid.id }; }
  return null;
}

export function tvView(s, now = Date.now()) {
  const held = s.phase === 'reveal' && s.settled === false;   // the scores (and every phone's standing) wait for the cards
  const v = { phase: s.phase, q: s.q + 1, of: s.qs.length, question: s.qs[s.q] !== undefined ? Q(s)[0] : '', scores: ranking(s, held ? s.result.before : s.scores), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (s.phase === 'answer') { v.n = Object.keys(s.guesses).length; v.total = s.players.length; }
  if (s.phase === 'bet' || s.phase === 'reveal') {
    v.slots = (s.slots || []).map(x => ({ ...x, odds: odds(s.bets, x.id), by: s.players.filter(p => String(s.guesses[p.pid]) === x.id).map(p => p.name), bets: s.players.filter(p => s.bets[p.pid] === x.id).map(p => p.name) }));
    v.betsIn = Object.keys(s.bets).length; v.total = s.players.length;
  }
  if (s.phase === 'reveal') { v.result = s.result; v.settled = !held; }
  return v;
}
export function phoneView(s, pid) {
  if (!s.scores.hasOwnProperty(pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, question: s.qs[s.q] !== undefined ? Q(s)[0] : '', score: s.scores[pid] };
  if (s.phase === 'answer') { v.guessed = s.guesses[pid] !== undefined; if (String(pid).startsWith('bot-')) v._a = Q(s)[1]; }
  if (s.phase === 'bet') { v.slots = s.slots.map(x => ({ id: x.id, n: x.n, odds: odds(s.bets, x.id), backers: Object.values(s.bets).filter(b => b === x.id).length })); v.bet = s.bets[pid] || null; v.mine = s.guesses[pid]; }
  if (s.phase === 'reveal') { if (s.settled === false) { v.wait = true; v.score = s.result.before?.[pid] ?? v.score; } else { const me = s.result.list.find(x => x.pid === pid); v.answer = s.result.answer; v.pts = me.pts; v.closest = me.closest; v.betPts = me.betPts; v.betOn = me.bet; } }   // 8 Dec: the phone said the answer and the points before the TV's cards
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; }
  return v;
}

// What a right bet on this guess pays: always "+N", with words. After the answer only the winning guess keeps it.
const oddsTag = (v, x) => (v.result && !(v.result.wins.includes(x.id) && x.bets.length) ? '' : `<div class="ebodds"><small>${v.result ? 'Right bet' : 'Bet wins'}</small>+${x.odds}</div>`);
// How wide a number is, in font sizes: the TV shrinks a long one to fit its slot (1,250,000 ran into its neighbors).
const emWide = t => [...String(t)].reduce((n, c) => n + (/[,.]/.test(c) ? 0.3 : 0.62), 0).toFixed(2);
export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase === 'reveal' || v.phase === 'over');
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  const crowd = v.slots?.length > 9;   // a big room: more, narrower lanes, and bettors shown as faces
  const boardHTML = () => `<div class="ebboard ${crowd ? 'crowd' : ''}">${v.slots.map(x => `<div class="ebslot ${v.result && v.result.wins.includes(x.id) ? 'win' : ''}">${oddsTag(v, x)}<div class="ebnum" style="--em:${emWide(fmt(x.n, v.question))}">${fmt(x.n, v.question)}</div><small>${x.by.map(esc).join(', ')}</small><div class="ebchips">${x.bets.map(n => crowd ? `<i class="sfmini" data-face="${esc(n)}"></i>` : `<span title="${esc(n)}">${esc(n.length <= 8 ? n : n.slice(0, 7) + '…')}</span>`).join('')}</div></div>`).join('')}</div>`;
  // Points in plain words on the screen while people choose (Tom, flags 210 and 211: "5×" read as a multiplier).
  const pays = `<div class="ebpays"><span><b>+${OWN}</b> if your guess is closest</span><span><b>+${ODDS[0]} to +${ODDS[1]}</b> for a right bet after that</span></div>`;
  let h = `<p class="cat">Question ${v.q} of ${v.of}</p>`;
  if (v.phase === 'answer') h += `<div class="cq">${esc(v.question)}</div><p class="say">Everyone guess a number on your phone. Closest wins, over or under!</p>${pays}<div class="meter"><span style="width:${(100 * v.n) / v.total}%"></span></div><p class="muted center">${v.n} of ${v.total} guesses in <span class="clock">${v.left}</span></p><button class="btn ghost" data-host="next">That's enough guesses</button><div class="how"><h3>How to play</h3><ol><li>Guess the answer. Nobody knows exactly!</li><li>All guesses go up on the board, lowest to highest.</li><li>Bet on the one you think is closest, <b>over or under</b>. The fewer people back it, the more it pays.</li><li>Your own guess being closest earns ${OWN} points too.</li></ol></div>`;
  if (v.phase === 'bet') h += `<div class="cq small">${esc(v.question)}</div>${boardHTML()}<p class="say center">Bet on the closest guess, over or under. Fewer bets on it, bigger points. <span class="clock">${v.left}</span></p><div class="ebpays"><span><b>+${OWN}</b> if your own guess is closest</span></div><button class="btn ghost" data-host="next">Reveal the answer</button>`;
  if (v.phase === 'reveal') h += `<div class="cq small">${esc(v.question)}</div><h2 class="win center">${fmt(v.result.answer, v.question)}</h2>${v.slots.length ? boardHTML() : ''}<div class="shres">${v.result.list.filter(x => x.pts).map(x => `<span class="win">${esc(x.name)} +${x.pts}<small>${[x.closest ? `closest guess ${OWN}` : '', x.betPts ? `right bet ${x.betPts}` : ''].filter(Boolean).join(' + ')}</small></span>`).join('') || '<span class="muted">Nobody scored!</span>'}</div><button class="btn" data-host="next">Next question</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel eb-${v.phase}">${h}</div>${scores}</div>`;
}

export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = `<p class="muted">${v.score} point${v.score === 1 ? "" : "s"}</p>`;
  if (v.phase === 'answer') h += v.guessed ? '<h2>Guess locked in!</h2><p class="say">Waiting for the others…</p>' : `<p class="tq small">${esc(v.question)}</p><p class="muted">Closest guess: <b>+${OWN}</b>. Then you bet on a guess for <b>+${ODDS[0]} to +${ODDS[1]}</b> more.</p><form id="ef"><input id="en" type="number" inputmode="numeric" step="1" placeholder="Your guess" autocomplete="off"><button class="btn" type="submit">Lock in</button></form>`;
  if (v.phase === 'bet') h += `<p class="tq small">${esc(v.question)}</p><p class="muted">${v.mine === undefined ? '' : `Your guess: <b>${fmt(v.mine, v.question)}</b> (+${OWN} if it\'s closest). `}Bet on the closest guess. Each button shows what you win if it is. Fewer bets, more points.</p><div class="opts ${v.slots.length > 10 ? 'ebmany' : ''}">${v.slots.map(x => `<button class="opt ${v.bet === x.id ? 'on' : ''}" data-b="${esc(x.id)}"><b>${fmt(x.n, v.question)}</b> <small class="muted"><b class="ebpts">+${x.odds}</b>${x.backers ? ` · ${x.backers} bet${x.backers === 1 ? '' : 's'}` : v.slots.length > 10 ? '' : ' · no bets'}</small></button>`).join('')}</div>`;
  if (v.phase === 'reveal' && v.wait) h += '<h2>Watch the TV…</h2>';
  else if (v.phase === 'reveal') h += `<h2 class="${v.pts ? 'win' : ''}">+${v.pts}</h2><p class="say">The answer was <b>${fmt(v.answer, v.question)}</b>.</p><ul class="ebwhy"><li class="${v.closest ? 'on' : ''}"><span>${v.closest ? 'Your guess was closest' : 'Your guess wasn\'t closest'}</span><b>+${v.closest ? OWN : 0}</b></li><li class="${v.betPts ? 'on' : ''}"><span>${v.betOn === null ? 'You didn\'t bet' : v.betPts ? `Your bet on ${fmt(+v.betOn, v.question)} was right` : `Your bet on ${fmt(+v.betOn, v.question)} missed`}</span><b>+${v.betPts}</b></li></ul>`;
  if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came #${v.place}${v.tied ? ' (tied)' : ''}`}</h2>`;
  el.innerHTML = h;
  const f = el.querySelector('#ef');
  if (f) f.onsubmit = e => { e.preventDefault(); const n = f.querySelector('#en').value; if (n === '') return; f.querySelector('button').disabled = true; send({ type: 'guess', n: Number(n) }); };
  el.querySelectorAll('[data-b]').forEach(b => (b.onclick = () => send({ type: 'bet', id: b.dataset.b })));
}

// First-game coach lines, one per step.
export function guide(s) {
  return { answer: 'Nobody is expected to know the number. Just type your best guess.', bet: 'All the guesses are lined up from low to high. Bet on the guess you think is closest, over or under. You can bet on someone else\'s guess. The fewer people back it, the more it pays.', reveal: 'The closest guess wins, over or under. Bets on it pay out; a guess few people backed pays more.' }[s.phase] || '';
}

// Answers one at a time on the TV (js/callouts.js): each guess, then whether it was closest and what the bet paid.
export function callouts(v) {
  if (v.phase !== 'reveal' || !v.result?.list) return null;
  return v.result.list.filter(x => x.guess !== undefined || x.bet).map(x => ({
    who: x.name, text: x.guess === undefined ? 'No guess' : fmt(x.guess, v.question), ok: x.pts > 0 ? true : x.guess === undefined ? null : false,
    res: x.closest ? `✓ Closest! +${x.pts}` : x.pts ? `Bet pays +${x.pts}` : '✕ Not closest', pts: x.pts,
  }));
}

// Characters react (18 Dec), once the cards are shown: the closest guess pops, winning bets smile.
export function moments(v) {
  if (v.phase !== 'reveal' || !v.result || !v.settled) return [];
  return v.result.list.filter(x => x.pts > 0).map(x => [x.name, x.closest ? 'wow' : 'happy', x.closest ? 1 : 0]);
}

// The highlight reel (js/reel.js): the wildest guess, a winning bet only one player made, and the closest guess of the game, last.
export function reelPicks(s) {
  const isYear = i => /^In what year/.test(QUESTIONS[i][0]), off = (g, i) => Math.abs(g - QUESTIONS[i][1]) / (isYear(i) ? 200 : Math.max(1, Math.abs(QUESTIONS[i][1])));
  const all = (s.reel || []).flatMap(r => r.list.filter(x => x.guess !== undefined).map(x => ({ r, q: r.q, guess: x.guess, off: off(x.guess, r.q) }))), out = [];
  if (!all.length) return out;
  const full = x => ({ ...x, by: x.r.list.filter(y => y.guess === x.guess).map(y => y.pid), bets: x.r.list.filter(y => y.bet === String(x.guess)).map(y => y.pid) });
  const how = x => x.r.list.filter(y => y.guess === x.guess).length;   // the same number from fewer players is the better story
  const near = all.reduce((a, b) => (b.off < a.off || (b.off === a.off && how(b) < how(a)) ? b : a)), far = all.reduce((a, b) => (b.off > a.off ? b : a));
  if (far.off >= 1.5 && far.q !== near.q) out.push({ kind: 'far', ...full(far) });
  const lone = (s.reel || []).filter(r => r.q !== near.q && r.q !== far.q).flatMap(r => r.wins.map(id => ({ r, q: r.q, guess: Number(id), pay: r.pays[id] }))).map(full).filter(x => x.bets.length === 1 && !x.by.includes(x.bets[0])).sort((a, b) => b.pay - a.pay)[0];
  if (lone) out.push({ kind: 'lone', ...lone });
  if (near.off <= 0.25) out.push({ kind: 'near', ...full(near) });
  return out;
}
export function reel(s) {
  return reelPicks(s).map(x => { const [q, a] = QUESTIONS[x.q], hit = x.guess === a, by = x.by.map(p => nameOf(s, p)), foot = `The answer: ${fmt(a, q)}`, base = { ask: q, text: fmt(x.guess, q), foot };
    if (x.kind === 'far') return quote({ ...base, kick: 'The wildest guess', crowd: by, mood: 'wow', tone: 'false', ms: 4200 });
    if (x.kind === 'lone') return quote({ ...base, kick: `Only ${nameOf(s, x.bets[0])} bet on this`, by: by.length > 3 ? [`${by.length} players`] : by, byLine: 'Guessed by', crowd: [nameOf(s, x.bets[0])], tone: 'true', end: 'cheer' });
    return quote({ ...base, kick: hit ? 'Exactly right!' : 'The closest guess of the game', mid: hit || by.length < 2 ? '' : `${by.length} players said it`, crowd: by, tone: 'true', end: 'cheer' }); });
}
