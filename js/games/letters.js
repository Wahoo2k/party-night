// Letter Lists: one letter, six categories, ninety seconds. Answers must start with the letter;
// matching answers cancel out; the room can veto answers that don't fit.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { isRude } from '../names.js';
import { line, winnerLine } from './say.js';
import { BOT_BANK } from './letters-bank.js';
import { apart, own } from './bot-brain.js';
import { freshFirst, remember } from './cards.js';
import { STAR_MS, starHtml, starBind } from './star.js';

// The game's own stylesheet (css/letters.css) and rendered pieces (art/letters/), added once on any page that loads the game.
const CSS_V = '2026-12-22-typed';
if (typeof document !== 'undefined' && !document.getElementById('css-letters')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-letters', rel: 'stylesheet', href: new URL('../../css/letters.css?v=' + CSS_V, import.meta.url).href }));

// The board's pictures are fetched while the room gathers, so the first board doesn't fill in piece by piece.
export function warm() { for (const n of ['slip', 'slip-gold', 'slip-dead', 'well', 'plate', 'plate-gold', 'key', 'rail', 'bell']) new Image().src = new URL(`../../art/letters/${n}.webp?v=1`, import.meta.url).href; }

export const REV = '2026-12-24-star';   // each player stars their own best answer
export const meta = {
  id: 'letters',
  name: 'Letter Lists',
  min: 2,
  max: 12,
  readyPhases: ['review'], readyLabel: '👍 Looks good',   // the review ends once everyone taps it (review 19 Dec)
  blurb: 'One letter, six categories. Matching answers don\'t count!',
};

export const CATEGORIES = [
  'A fruit', 'A vegetable', 'An animal', 'A country', 'A U.S. state', 'A city', 'A boy\'s name', 'A girl\'s name',
  'Something in a kitchen', 'A sport', 'A color', 'A TV show', 'A movie', 'A food', 'A dessert', 'Something you wear',
  'A job', 'A school subject', 'A musical instrument', 'A cartoon character', 'Something cold', 'Something hot',
  'Something in a park', 'A breakfast food', 'A body part', 'A famous person', 'A board game', 'A drink',
  'Something with wheels', 'A bird', 'A sea creature', 'A holiday', 'A hobby', 'Something in a toolbox', 'A snack', 'Something at the beach', 'Something in a bathroom', 'Something in a garage', 'A flower', 'A tree', 'An insect', 'A zoo animal', 'A farm animal', 'A pizza topping', 'An ice cream flavor', 'A candy', 'Something in the sky', 'Something at a wedding', 'Something at a birthday party', 'Something in a classroom', 'Something in an office', 'A superhero', 'A book title', 'A song title', 'A band or singer', 'A video game', 'A toy', 'A kind of car', 'Something in a suitcase', 'Something that flies', 'Something round', 'Something green', 'Something that makes noise', 'A reason to be late', 'Something you plug in', 'A thing in a backpack', 'Something at a campsite', 'A restaurant or cafe', 'Something in a hospital', 'A kind of weather', 'A spice or herb', 'Something you can ride',
  // 5 Dec, content depth run
  'Something in a fridge', 'Something in a living room', 'Something in a bedroom', 'Something in a garden',
  'Something on a farm', 'Something at a zoo', 'Something at an airport', 'Something at a fair',
  'Something at a museum', 'Something in a city', 'Something in a forest', 'Something in the ocean',
  'Something in a lunchbox', 'Something in a salad', 'Something in a sandwich', 'A soup or stew',
  'A kind of bread or pastry', 'A fast food order', 'Something you eat with a spoon', 'A fruit or vegetable that is red',
  'Something yellow', 'Something blue', 'Something soft', 'Something sharp',
  'Something heavy', 'Something tiny', 'Something with buttons', 'Something sticky',
  'Something that melts', 'Something that smells good', 'Something that smells bad', 'Something you can break',
  'Something you do on vacation', 'Something you do in the morning', 'A chore', 'A thing people collect',
  'A reason to celebrate', 'An excuse for not doing homework', 'Something a dog would steal', 'Something in a magician\'s hat',
  'A name for a pet', 'A name for a boat', 'A word that describes a monster', 'A thing at a sleepover',
  'A thing in a pirate\'s chest', 'A dance or a dance move', 'A game you play outside', 'Something a superhero needs',
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  'Something you find in a drawer', 'Something on a desk', 'Something at a grocery store', 'Something at a gas station', 'Something at a hotel',
  'Something on an airplane', 'Something at a movie theater', 'Something at a circus', 'Something at a playground', 'Something at a car wash',
  'Something in a castle', 'Something in a haunted house', 'Something on a pirate ship', 'Something in a spaceship', 'Something on top of a mountain',
  'Something in the desert', 'Something at a baseball game', 'Something at a football game', 'Something at a picnic', 'Something at a barbecue',
  'Something out a car window', 'Something on Main Street', 'Something in a doctor\'s office', 'Something at a hair salon', 'Something in a treehouse',
  'Something in a purse', 'Something in an attic', 'Something in a basement', 'Something in the mail', 'Something with a handle',
  'Something with a lid', 'Something with stripes', 'Something with spots', 'Something with wings', 'Something with teeth', 'Something with a tail',
  'Something with legs', 'Something you wear in winter', 'Something you wear on your head', 'Something you give as a gift', 'Something you share',
  'Something you borrow', 'Something you always lose', 'Something you forget to do', 'Something you put on toast', 'Something you dip',
  'Something you eat by hand', 'Something crunchy', 'Something salty', 'Something sweet', 'Something sour', 'Something spicy',
  'Something you cook in the oven', 'Something in a taco', 'Something in a smoothie', 'Something you buy in a bakery', 'Something at a farmers market',
  'Something you do at a party', 'Something you do in the summer', 'Something you do when it snows', 'Something you do on a rainy day',
  'Something you do with your hands', 'Something you do with a ball', 'Something you do in a car', 'Something you do when bored',
  'Something you do when nervous', 'Something a baby does', 'Something a cat does', 'Something a dog does', 'Something a robot could do',
  'Something a parent says', 'Something a teacher says', 'A word on a road sign', 'A word you say when surprised', 'A word for your best friend',
  'A word for the weather', 'A word to describe a sandwich', 'A word to describe a grandparent', 'A thing in a superhero movie',
  'A thing in a fairy tale', 'A thing in a western movie', 'A thing in a spy movie', 'A person you meet on a train', 'A person in a royal court',
  'A person who works at night', 'A person in uniform', 'A type of store', 'A type of building', 'A type of vehicle', 'A type of dog',
  'A type of music', 'A type of shoe', 'A type of hat', 'A type of cheese', 'A type of pasta', 'Something under a couch cushion',
  'A road trip essential', 'Something you see at night', 'Something that is slow', 'Something that is fast', 'Something that opens and closes',
  'Something that spins', 'Something that floats', 'Something you can climb', 'Something you can roll', 'Something you can fold',
  'Something you can turn on', 'Something you squeeze', 'Something you wait for', 'Something you whisper', 'Something that is hard to hold',
  'Something in a fish tank', 'Something on a birthday cake', 'An excuse to leave a party early', 'A reason to call a plumber', 'A sound',
];
// Our own letter set (8 Dec, C051): Y is in, and one round is a wild round with two letters ("B or T").
export const LETTERS = 'ABCDEFGHIJKLMNOPRSTWY';
export const WILD_ROUND = 2;   // the third round, when a game has three or more
export const showLetter = L => [...L].join(' or ');
const PER_ROUND = 6;
// 5 Dec (Tom): the whole board of everyone's answers shows at once, matches and rejects marked
// with an icon; play to a target score instead of a fixed three rounds.
// 24 Dec (Tom's yes): the TV no longer stars a category. Each player stars their own best answer, and it counts double.
export const TARGET = 15, MAX_ROUNDS = 5, PAIR_AT = 7;
export const TIMES = { write: 90000, star: STAR_MS, review: 30000, scores: 8000 };
export const TIMESUP = ['write', 'star'], TIMESUP_CLIP = ['write'];

// What bots type (5 Dec: their answers should fit the category, for the website demo): a word per letter for the
// commonest categories, in the order of L20 (the old 20-letter set).
const L20 = 'ABCDEFGHIJKLMNOPRSTW';
const BANK = {
  'A fruit': 'Apple Banana Cherry Date Elderberry Fig Grape Honeydew - Jackfruit Kiwi Lemon Mango Nectarine Orange Peach Raspberry Strawberry Tangerine Watermelon',
  'An animal': 'Alligator Bear Cat Dog Eagle Fox Goat Horse Iguana Jaguar Kangaroo Lion Moose Newt Owl Panda Rabbit Snake Tiger Wolf',
  'A country': 'Argentina Brazil Canada Denmark Egypt France Germany Haiti India Japan Kenya Lebanon Mexico Norway Oman Peru Russia Spain Thailand Wales',
  'A U.S. state': 'Alabama - Colorado Delaware - Florida Georgia Hawaii Idaho - Kansas Louisiana Maine Nevada Ohio Pennsylvania - South_Carolina Texas Wyoming',
  'A city': 'Atlanta Boston Chicago Denver Edinburgh Florence Glasgow Houston Istanbul Jakarta Kyoto London Miami Nashville Oslo Paris Rome Seattle Tokyo Warsaw',
  'A boy\'s name': 'Adam Ben Carl David Eric Frank George Henry Ian Jack Kevin Liam Max Noah Oscar Paul Ryan Sam Tom Will',
  'A girl\'s name': 'Anna Bella Chloe Daisy Emma Fiona Grace Hannah Iris Julia Kate Lily Mia Nora Olivia Paige Rose Sophie Tara Wendy',
  'A color': 'Amber Blue Crimson - Emerald Fuchsia Green - Indigo Jade Khaki Lavender Magenta Navy Orange Pink Red Silver Teal White',
  'A food': 'Apple pie Bread Cheese Donut Eggs Fries Granola Hamburger Ice_cream Jam Kebab Lasagna Muffin Nachos Omelet Pizza Rice Sandwich Taco Waffle',
  'A sport': 'Archery Baseball Cricket Diving - Fencing Golf Hockey - Judo Karate Lacrosse - Netball - Polo Rugby Soccer Tennis Wrestling',
  'A vegetable': 'Asparagus Broccoli Carrot - Eggplant Fennel Garlic - - - Kale Lettuce Mushroom - Onion Potato Radish Spinach Tomato -',
  'A musical instrument': 'Accordion Banjo Cello Drum - Flute Guitar Harp - - Keyboard Lute Mandolin - Oboe Piano Recorder Saxophone Trumpet Whistle',
};
// 8 Dec (C148): every category has a bank (letters-bank.js); a bot picks at random among the answers for its letter
// (either letter in the wild round), or leaves the box empty.
const bankFor = cat => [...new Set([...(BOT_BANK[cat] || '').split(' '), ...(BANK[cat] || '').replace('Apple pie', 'Apple_pie').split(' ')].filter(w => w && w !== '-').map(w => w.replace(/_/g, ' ')))];
export const botWords = (cat, L) => bankFor(cat).filter(w => startsWith(w, L));
// The bank holds one or two answers for most letters, so three bots cancelled each other in most boxes (one box in five scored)
// and took the person's answer with them. A bot now leaves an answer another bot has used this round, nearly always (24 Dec).
const botWord = (v, cat, round, rnd = Math.random) => apart(v, 'letters|' + round + '|' + cat, botWords(cat, v.letter), rnd) || '';


const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const norm = t => String(t || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/^(a|an|the)\s+/, '').replace(/[^a-z0-9]/g, '').replace(/ies$/, 'y').replace(/s$/, '').replace(/e$/, '');
const startsWith = (t, L) => { const w = String(t || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/^\s*(a|an|the)\s+/, '').trim(); return [...L].some(l => w.startsWith(l.toLowerCase())); };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const scores = {};
  players.forEach(p => (scores[p.pid] = 0));
  const long = !!opts.long, short = !!opts.short && !long;
  const s = {
    game: 'letters', noUS: !!opts.noUS, usedCats: (prev?.usedCats || []).filter(i => i < CATEGORIES.length),
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    // From 7 players an answer only one other player shared scores half (review pick #31, 19 Dec: big rooms cancelled
    // each other out). To keep whole numbers, those games count 2 a point and the target doubles.
    unit: players.length >= PAIR_AT ? 2 : 1,
    target: (short ? 10 : long ? 25 : TARGET) * (players.length >= PAIR_AT ? 2 : 1), maxRounds: short ? 3 : long ? 8 : MAX_ROUNDS,
    round: 0, scores, gained: {},
  };
  // One letter a round, none twice; the wild round's two letters are two more from the set.
  const deck = shuffle(LETTERS.split(''), rnd);
  s.letters = deck.slice(0, s.maxRounds);
  if (s.maxRounds > WILD_ROUND) s.letters[WILD_ROUND] = deck.slice(s.maxRounds, s.maxRounds + 2).sort().join('');
  startRound(s, Date.now(), rnd);
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const letter = s => s.letters[s.round];

function startRound(s, now, rnd) {
  // Categories this TV hasn't shown come first, then the ones it showed longest ago (23 Dec); no U.S. one with U.S. questions left out.
  const ok = i => !(s.noUS && /U\.S\./.test(CATEGORIES[i]));
  s.cats = freshFirst(CATEGORIES.map((_, i) => i).filter(ok), s.usedCats, rnd).slice(0, PER_ROUND); s.usedCats = remember(s.usedCats, s.cats, CATEGORIES.length);
  s.answers = {};          // pid -> [text x6]
  s.vetoes = {};           // `${c}|${pid}` -> [voter pids]
  s.stars = {};            // pid -> the category of the answer they starred: double points
  s.done = {};
  s.phase = 'write';
  s.deadline = now + TIMES.write;
}

// Status of one answer: 'ok', 'blank', 'letter' (wrong letter), 'dupe', 'pair' (7+ players: one other said it, half), 'veto'.
export function judge(s, c, pid) {
  const t = (s.answers[pid] || [])[c] || '';
  if (!t.trim()) return 'blank';
  if (!startsWith(t, letter(s))) return 'letter';
  const n = norm(t);
  const others = s.players.filter(p => p.pid !== pid).map(p => (s.answers[p.pid] || [])[c]).filter(Boolean).map(norm);
  const same = others.filter(o => o === n).length;
  if (same && !(same === 1 && (s.unit || 1) > 1)) return 'dupe';
  const vetoes = (s.vetoes[`${c}|${pid}`] || []).length;
  const judges = s.players.length - 1;
  if (judges >= 2 ? vetoes > judges / 2 : vetoes >= 1) return 'veto';
  return same ? 'pair' : 'ok';
}

export const worth = (s, c, pid) => (s.stars?.[pid] === c ? 2 : 1);
// Someone still has a star to give: they are done writing (or the clock is) and wrote something.
const wrote = (s, pid) => (s.answers[pid] || []).some(t => t.trim());
const owesStar = (s, pid) => wrote(s, pid) && s.stars[pid] === undefined;
const reached = s => s.players.some(p => s.scores[p.pid] >= s.target);
function scoreRound(s, now) {
  const g = {};
  const u = s.unit || 1;
  s.players.forEach(p => { g[p.pid] = 0; s.cats.forEach((_, c) => { const j = judge(s, c, p.pid); if (j === 'ok') g[p.pid] += worth(s, c, p.pid) * u; else if (j === 'pair') g[p.pid] += worth(s, c, p.pid) * u / 2; }); });
  s.before = { ...s.scores };
  Object.entries(g).forEach(([pid, n]) => (s.scores[pid] += n));
  s.gained = g;
  s.cats.forEach((cat, c) => {   // for the highlight reel: answers the room argued about, and the ones several people had
    const same = {};
    for (const { pid } of s.players) {
      const t = ((s.answers[pid] || [])[c] || '').trim(), j = judge(s, c, pid), no = s.vetoes[`${c}|${pid}`] || [];
      if (t && j === 'dupe') (same[norm(t)] ||= { t, who: [] }).who.push(pid);
      if (t && no.length && (j === 'veto' || j === 'ok')) (s.reel ||= []).push({ kind: j === 'veto' ? 'no' : 'phew', cat, L: letter(s), text: t, by: pid, got: no.slice() });
    }
    for (const d of Object.values(same)) if (d.who.length > 1) (s.reel ||= []).push({ kind: 'same', cat, L: letter(s), text: d.t, who: d.who });
  });
  if (s.reel) s.reel = ['same', 'phew', 'no'].flatMap(k => s.reel.filter(x => x.kind === k).sort((a, b) => (b.who || b.got).length - (a.who || a.got).length).slice(0, 1));   // only the best of each is kept
  s.phase = 'scores';
  s.deadline = now + TIMES.scores;
}

export function act(s, pid, a, now = Date.now()) {
  if (!P(s, pid) || !a) return s;
  if (s.phase === 'write' && a.type === 'answers' && Array.isArray(a.list) && !s.done[pid]) {
    s.answers[pid] = s.cats.map((_, c) => {
      const t = String(a.list[c] || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}<>{}\[\]\\`]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 30);
      return isRude(t) ? '' : t;
    });
    if (a.final) s.done[pid] = true;
    if (s.players.every(p => s.done[p.pid])) endWriting(s, now);
  } else if ((s.phase === 'star' || (s.phase === 'write' && s.done[pid])) && a.type === 'star' && owesStar(s, pid)) {
    const c = Number(a.c); if (!Number.isInteger(c) || !(s.answers[pid][c] || '').trim()) return s;
    s.stars[pid] = c;
    if (s.phase === 'star' && !s.players.some(p => owesStar(s, p.pid))) toReview(s, now);
  } else if (s.phase === 'review' && a.type === 'veto' && a.who !== pid && P(s, a.who)) {
    const c = Math.round(Number(a.c)); if (!(c >= 0 && c < s.cats.length) || !((s.answers[a.who] || [])[c] || '').trim()) return s;
    const k = `${c}|${a.who}`;
    const list = s.vetoes[k] || [];
    s.vetoes[k] = list.includes(pid) ? list.filter(x => x !== pid) : [...list, pid];
  }
  return s;
}

// Pencils down: whoever has not starred an answer gets a few seconds for it.
function endWriting(s, now) { if (!s.players.some(p => owesStar(s, p.pid))) return toReview(s, now); s.phase = 'star'; s.deadline = now + TIMES.star; }
function toReview(s, now) { s.phase = 'review'; s.revealAt = now; s.deadline = now + TIMES.review + s.players.length * 350; }
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') endWriting(s, now);
  else if (s.phase === 'star') toReview(s, now);
  else if (s.phase === 'review') scoreRound(s, now);
  else if (s.phase === 'scores') { if (!reached(s) && s.round + 1 < s.letters.length) { s.round++; startRound(s, now, rnd); } else s.phase = 'over'; }
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

export function narration(s) {
  if (s.phase === 'write' && letter(s).length > 1) return `Wild round! Two letters this time: ${showLetter(letter(s))}. ${line('go')}`;
  if (s.phase === 'write') return `${s.round === 0 ? 'Welcome to Letter Lists! First to the target wins. ' : ''}Your letter is ${letter(s)}. ${s.round === 0 ? 'Six categories, ninety seconds. Star your best answer when you are done. The starred one counts double. Go!' : line('go')}`;
  if (s.phase === 'star') return 'Pencils down. Star your best answer.';
  if (s.phase === 'review') return ['Here is the whole board. Anything that doesn\'t fit? Thumbs down on your phone.', 'Pencils down. Check the board for anything fishy.', 'All the answers are up. Matches cancel out. Judge the rest.'][s.round % 3];
  if (s.phase === 'scores') return reached(s) ? 'We have reached the target!' : '';
  if (s.phase === 'over') return 'That\'s the game!';
  return '';
}

export function cue(s) {
  if (s.phase === 'write') return letter(s).length > 1 ? { sound: 'join', wait: 800, title: 'Wild round', sub: `Start with ${showLetter(letter(s))}` } : { sound: 'join', wait: 800, title: `Letter ${letter(s)}`, sub: `First to ${s.target} points wins` };
  if (s.phase === 'star') return { sound: 'vote', wait: 300 };
  if (s.phase === 'review') return { sound: 'drumroll', wait: 900, title: 'The board', sub: 'Matches cancel out' };
  if (s.phase === 'scores') return { sound: 'safe', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'Quickest thinker wins', tone: 'dawn', fx: 'confetti' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'write' && !v.done) {
    const round = v.letter + v.categories.join();
    return { type: 'answers', final: true, list: own(v, 'letters|' + round, () => v.categories.map(c => (rnd() < 0.85 ? botWord(v, c, round, rnd) : ''))) };   // own: the TV asks once a second
  }
  // The longest answer is the one a person tends to be proudest of.
  if (v.toStar) return { type: 'star', c: [...v.toStar].sort((a, b) => b.t.length - a.t.length)[0].c };
  if (v.phase === 'review' && !v.vetoed) {
    const odd = (v.grid || []).flatMap((col, c) => col.filter(o => o.status === 'ok' && o.text.length <= 2).map(o => ({ c, who: o.pid })));
    if (odd.length) return { type: 'veto', ...odd[0] };
    if (rnd() < 0.05) { const all = (v.grid || []).flatMap((col, c) => col.filter(o => o.status === 'ok').map(o => ({ c, who: o.pid }))); if (all.length) return { type: 'veto', ...all[Math.floor(rnd() * all.length)] }; }
  }
  return null;
}

// ---------- views ----------
const board = s => s.players.map(p => ({ name: p.name, score: s.scores[p.pid], gained: s.gained[p.pid] || 0, before: s.before?.[p.pid] ?? s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export const ICON = { ok: '✓', blank: '', letter: '✗', dupe: '=', pair: '½', veto: '👎' };
const STATUS = { ok: '', blank: 'blank', letter: 'wrong letter', dupe: 'match', pair: 'two of you: half', veto: 'thumbs down' };

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, letter: letter(s), round: s.round + 1, target: s.target, unit: s.unit || 1, categories: s.cats.map(i => CATEGORIES[i]), scores: board(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (s.phase === 'write' || s.phase === 'star') { v.total = s.players.length; v.doneCount = s.phase === 'write' ? Object.keys(s.done).length : s.players.filter(p => !owesStar(s, p.pid)).length; }
  if (s.phase === 'review' || s.phase === 'scores') {
    v.rows = s.players.map(p => ({ name: p.name, cells: s.cats.map((_, c) => ({ text: (s.answers[p.pid] || [])[c] || '', st: judge(s, c, p.pid), star: s.stars[p.pid] === c, down: (s.vetoes[`${c}|${p.pid}`] || []).length })) }));
    v.revealAt = s.revealAt || 0;
  }
  if (s.phase === 'scores') v.last = !(s.round + 1 < s.letters.length) || reached(s);
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, letter: letter(s), categories: s.cats.map(i => CATEGORIES[i]), star: s.stars[pid] ?? null, target: s.target, score: s.scores[pid], done: !!s.done[pid] || s.phase === 'star', mine: s.phase === 'write' && !s.done[pid] ? [] : s.answers[pid] || [] };
  if ((s.phase === 'star' || (s.phase === 'write' && s.done[pid])) && owesStar(s, pid)) v.toStar = s.answers[pid].map((t, c) => ({ c, t })).filter(x => x.t.trim());
  if (s.phase === 'review') {
    v.myStatus = s.cats.map((_, c) => judge(s, c, pid));
    v.grid = s.cats.map((_, c) => s.players.filter(p => p.pid !== pid && ((s.answers[p.pid] || [])[c] || '').trim()).map(p => ({ pid: p.pid, name: p.name, text: s.answers[p.pid][c], status: judge(s, c, p.pid), star: s.stars[p.pid] === c, mine: (s.vetoes[`${c}|${p.pid}`] || []).includes(pid) })));
    v.vetoed = v.grid.some(col => col.some(o => o.mine));
  }
  if (s.phase === 'scores') v.gained = s.gained[pid] || 0;
  if (s.phase === 'over') { const me = s.scores[pid]; v.rank = s.players.filter(p => s.scores[p.pid] > me).length + 1; v.tied = s.players.filter(p => s.scores[p.pid] === me).length > 1; v.of = s.players.length; }
  return v;
}

// ---------- renderers ----------
// The letter tile on a phone: one letter, or the wild round's two ("B or T").
const tile = (cls, L) => `<div class="${cls} ${L.length > 1 ? 'wild' : ''}">${[...L].map(esc).join('<small>or</small>')}</div>`;
// The same on the TV, as typewriter keys.
const keys = L => `<div class="ltkeys">${[...L].map(x => `<b>${esc(x)}</b>`).join('<small>or</small>')}</div>`;

// The largest type (px at the board's design width) at which a text fits a w x h box: whole words, as many lines as
// there is room for. The typewriter face is nearly one width, so counting letters is close enough.
const wide = c => (/[A-Za-z0-9=+-]/.test(c) ? 0.62 : /[ .,'!()|:;]/.test(c) ? 0.33 : c > '\u2e80' ? 1.05 : 0.68);
export function typeFont(text, w, h, max) {
  const words = String(text).split(/\s+/).map(x => [...x].reduce((a, c) => a + wide(c), 0));
  for (let f = max; f > 8; f -= 0.5) {
    let lines = 1, x = 0, ok = true;
    for (const len of words) { if (len * f > w) { ok = false; break; } if (x && x + (0.33 + len) * f > w) { lines++; x = len * f; } else x += (x ? 0.33 * f : 0) + len * f; }
    if (ok && lines * f * 1.06 <= h) return f;
  }
  return 8;
}
// The board (22 Dec, Tom: "better looking, see what we did in the bracket game"): the title's typewriter. Everyone's
// answers land as typed slips, a whole row at a time; then the verdict goes across column by column: an answer that
// doesn't count turns dark. Sizes are worked out for a board BW wide and written in cqw, so it fits any screen.
const BW = 1448, NAME = 166, TOT = 84, GAP = 7;
const q = px => (px / BW * 100).toFixed(3) + 'cqw';
function boardHtml(v) {
  const n = v.rows.length, C = v.categories.length, cw = (BW - NAME - TOT - GAP * (C + 1)) / C, rh = Math.min(76, Math.floor(446 / n) - GAP);
  // revealAt is ahead of the clock while the round sign covers the screen, so the slips wait until it has gone (before
  // 22 Dec they landed behind it, unseen). A redraw part-way through carries on where it was.
  const step = Math.min(0.32, 2.4 / n), t0 = v.phase === 'review' ? 0.6 - (v.revealAt ? (Date.now() - v.revealAt) / 1000 : 0) : -99;
  const verdict = i => (t0 + n * step + 0.5 + i * 0.4).toFixed(2), bd = Math.min(30, rh * 0.66);
  const top = Math.max(1, ...v.scores.map(p => p.gained)), got = Object.fromEntries(v.scores.map(p => [p.name, p.gained]));
  const cell = (c, i) => {
    const room = cw - 20 - (ICON[c.st] && c.st !== 'ok' ? bd + 6 : 0) - (c.down && c.st !== 'veto' ? 50 : 0);
    return `<div class="ltcell ${c.st}${c.star ? ' starred' : ''}" style="--f:${q(typeFont(c.text, room, rh - 6, 31))};--at:${verdict(i)}s"><span>${esc(c.text)}</span>${ICON[c.st] && c.st !== 'ok' ? `<i>${ICON[c.st]}</i>` : ''}${c.down && c.st !== 'veto' ? `<small>${c.down}👎</small>` : ''}</div>`;
  };
  return `<div class="ltwrap"><div class="ltboard" data-owntime style="--rh:${q(rh)};--bd:${q(bd)};--gap:${q(GAP)};--cols:${q(NAME)} repeat(${C},minmax(0,1fr)) ${q(TOT)}">
    <div class="ltrow lthead"><div></div>${v.categories.map((c, i) => `<div class="lth" style="--f:${q(typeFont(c, cw - 28, 50, 25))}"><span>${esc(c)}</span></div>`).join('')}<div class="ltr">Round</div></div>
    ${v.rows.map((r, j) => `<div class="ltrow" style="--on:${(t0 + j * step).toFixed(2)}s"><div class="ltname" style="--f:${q(typeFont(r.name, NAME - Math.min(50, rh) - 12, rh, 27))}"><i class="sfmini" data-face="${esc(r.name)}"></i><span>${esc(r.name)}</span></div>${r.cells.map(cell).join('')}${v.phase === 'scores' ? `<div class="lttot${got[r.name] === top ? ' top' : ''}">+${got[r.name] || 0}</div>` : '<div class="lttot wait"></div>'}</div>`).join('')}
  </div></div>`;
}
// The way to the target: the typewriter's paper rail with everyone's character on it and the bell at the end.
function railHtml(v) {
  // Characters keep 3% apart: the leader stands exactly where the score is, the others give way to the left.
  const GAP_X = 3.1, at = v.scores.map(p => Math.min(1, p.score / v.target) * 100), x = [];
  at.forEach((t, i) => (x[i] = i ? Math.min(t, x[i - 1] - GAP_X) : t));
  for (let i = x.length - 1; i >= 0; i--) x[i] = Math.max(x[i], i === x.length - 1 ? 0 : x[i + 1] + GAP_X);
  return `<div class="ltrail"><div class="lttrack">${v.scores.map((p, i) => {
    const from = Math.min(1, p.before / v.target) * 100;
    return `<i class="sfmini" data-face="${esc(p.name)}" style="--x:${x[i].toFixed(1)};--w:${Math.min(0, from - at[i]).toFixed(1)};z-index:${20 - i}"></i>`;
  }).join('')}</div><b class="${v.scores.some(p => p.score >= v.target) ? 'ring' : ''}"></b><span>${v.target}</span></div>`;
}

export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase !== 'write' && v.phase !== 'star');
  const scores = `<div class="scores"><h3>To ${v.target}</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}${v.phase === 'scores' && p.gained ? `<small> +${p.gained}</small>` : ''}</b></div>`).join('')}</div>`;
  const wild = v.letter.length > 1;
  let h = '';
  if (v.phase === 'write' || v.phase === 'star') h = `<div class="ltwrite"><div class="ltside"><p class="cat">${wild ? 'Wild round' : `Round ${v.round}`} · first to ${v.target}</p>${keys(v.letter)}<p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p></div>
      <ol class="ltsheet">${v.categories.map((c, i) => `<li><span>${esc(c)}</span></li>`).join('')}</ol></div>
      <div class="ltfoot">${v.phase === 'star' ? `<p class="say ltstar">★ Star your best answer on your phone. It counts double.</p><button class="btn ghost" data-host="next">Show the board</button>`
        : `<p class="say">${v.doneCount} of ${v.total} finished · ${wild ? 'either letter works' : 'matches don\'t count'} · star your best one for double</p><button class="btn ghost" data-host="next">Pencils down</button>`}</div>`;
  if (v.phase === 'review' || v.phase === 'scores') {
    const best = v.phase === 'scores' && v.rows.flatMap(r => r.cells.filter(c => c.star && c.st === 'ok').map(c => ({ name: r.name, text: c.text }))).sort((x, y) => y.text.length - x.text.length)[0];
    h = `<div class="lttop">${keys(v.letter)}${v.phase === 'review' ? `<p class="ltkey"><span><u class="ok"></u>counts</span><span><u class="gold"></u>★ starred: double</span>${v.unit > 1 ? '<span><i class="half">½</i>two of you: half</span>' : ''}<span><i>=</i>matched</span><span><i>✗</i>wrong letter</span><span><i class="thumb">👎</i>voted out</span></p>`
      : best ? `<p class="ltbest"><i class="sfmini" data-face="${esc(best.name)}"></i><span>Only ${esc(best.name)} thought of</span> <b>${esc(best.text)}</b></p>` : `<p class="ltbest"><span>First to ${v.target} wins</span></p>`}</div>
      ${boardHtml(v)}
      <div class="ltfoot">${v.phase === 'review' ? `<p class="say">Anything that doesn't fit? Thumbs down on your phone. <span class="clock inline ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span></p><button class="btn" data-host="next">Score the round</button>` : `${railHtml(v)}<button class="btn" data-host="next">${v.last ? 'Finish' : 'Next letter'}</button>`}</div>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.phase === 'over' ? '' : 'ltgame'} ${v.fresh ? 'enter' : ''}"><div class="panel ${v.phase === 'review' || v.phase === 'scores' ? 'llwide' : ''}">${h}</div>${scores}</div>`;
}

// Keep what the player has typed if the screen redraws mid-round, and which category they are judging.
let draft = { key: '', list: [] }, judging = { key: '', c: 0 };
export function renderPhone(v, el, send) {
  let h = '';
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (v.phase === 'write' && !v.done) {
    const key = v.letter + v.categories.join('|');
    if (draft.key !== key) draft = { key, list: v.mine.length ? [...v.mine] : v.categories.map(() => '') };
    el.innerHTML = `${tile('phoneletter', v.letter)}<form id="lf2">${v.categories.map((c, i) => `<label for="c${i}">${esc(c)}</label><input id="c${i}" maxlength="30" autocomplete="off" autocapitalize="words" value="${esc(draft.list[i] || '')}" placeholder="${esc(showLetter(v.letter))}…">`).join('')}<button class="btn" type="submit">I'm done</button></form>`;
    const f = el.querySelector('#lf2');
    const list = () => [...f.querySelectorAll('input')].map(i => i.value);
    f.querySelectorAll('input').forEach((inp, i) => (inp.oninput = () => { draft.list[i] = inp.value; }));
    // Send progress quietly so time running out still counts what's typed.
    f.querySelectorAll('input').forEach(inp => inp.addEventListener('change', () => send({ type: 'answers', list: list() })));
    f.onsubmit = e => { e.preventDefault(); f.querySelector('button').disabled = true; send({ type: 'answers', list: list(), final: true }); };
    return;
  }
  if (v.toStar) {
    el.innerHTML = starHtml('Star your best answer', 'It counts double if it scores.', v.toStar.map(x => ({ id: x.c, t: x.t, note: v.categories[x.c] })));
    starBind(el, c => send({ type: 'star', c: +c }));
    return;
  }
  if (v.phase === 'write' || v.phase === 'star') h = `${tile('phoneletter', v.letter)}<h2>Done!</h2>${v.star !== null ? `<p class="say">Your star: <b>★ ${esc(v.mine[v.star])}</b></p>` : ''}<p class="say">Waiting for everyone…</p>`;
  else if (v.phase === 'review') {
    const key = v.letter + v.categories.join('|');
    if (judging.key !== key) judging = { key, c: 0 };
    const c = judging.c, col = v.grid[c] || [];
    // Only an answer that would score can be voted down: a match or a wrong letter scores nothing either way, so those
    // fold into one line (sweep 8 Dec: five matching answers made the phone scroll). A thumbs down already given stays
    // a button, so it can be taken back.
    const live = col.filter(o => o.status === 'ok' || o.status === 'pair' || o.status === 'veto' || o.mine), out = [];
    for (const o of col) if (!live.includes(o)) { const g = out.find(x => x.text.toLowerCase() === o.text.toLowerCase() && x.status === o.status); if (g) g.names.push(o.name); else out.push({ text: o.text, status: o.status, names: [o.name] }); }
    h = `<p class="muted">Letter ${esc(showLetter(v.letter))} · judge every category</p>
      <div class="lltabs">${v.categories.map((x, i) => `<button class="chip ${i === c ? 'on' : ''}" data-tab="${i}">${i + 1}${i === v.star ? '★' : ''}${v.grid[i].some(o => o.mine) ? '👎' : ''}</button>`).join('')}</div>
      <p class="tq small">${esc(v.categories[c])}</p>
      <p>Yours: <b>${esc(v.mine[c] || '—')}</b>${c === v.star ? ' <i class="llstar">★ ×2</i>' : ''} <span class="muted">${ICON[v.myStatus[c]] || ''} ${STATUS[v.myStatus[c]]}</span></p>
      <div class="opts llopts">${live.map(o => `<button class="opt ${o.mine ? 'on' : ''}" data-veto="${esc(o.pid)}"><b>${esc(o.text)}</b> <small class="muted">${esc(o.name)}${o.star ? ' ★ ×2' : ''}${o.status !== 'ok' ? ' · ' + STATUS[o.status] : ''}</small> ${o.mine ? '👎' : ''}</button>`).join('') || `<p class="muted">${col.length ? 'Nothing to judge here.' : 'No other answers here.'}</p>`}</div>${out.length ? `<p class="muted small llout">No points anyway: ${out.map(g => `<b>${esc(g.text)}</b> ${g.names.length > 1 ? `×${g.names.length}` : esc(g.names[0])} · ${STATUS[g.status]}`).join(' · ')}</p>` : ''}
      <p class="muted">${live.length ? 'Tap an answer that doesn\'t fit. ' : ''}${c + 1 < v.categories.length ? '' : 'That\'s the last one.'}</p>
      ${c + 1 < v.categories.length ? `<button class="btn ghost" data-tab="${c + 1}">Next category ›</button>` : ''}`;
  }
  else if (v.phase === 'scores') h = `<h2 class="win">+${v.gained}</h2><p class="say">${v.score} of ${v.target} points</p>`;
  else if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came ${v.rank}${v.tied ? ' (tied)' : ''} of ${v.of}`}</h2><p class="say">${v.score} point${v.score === 1 ? "" : "s"}</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-tab]').forEach(b => (b.onclick = () => { judging.c = +b.dataset.tab; renderPhone(v, el, send); }));
  el.querySelectorAll('[data-veto]').forEach(b => (b.onclick = () => { b.classList.toggle('on'); send({ type: 'veto', c: judging.c, who: b.dataset.veto }); }));
}

// The Odd Sock (5 Dec): the only player who scored nothing in a round.
export function oddOne(s) {
  if (s.phase !== 'scores' || s.players.length < 3) return null;
  const none = s.players.filter(p => !s.gained[p.pid]);
  return none.length === 1 ? { key: 'll' + s.round, name: none[0].name } : null;
}

// The highlight reel (js/reel.js): the answer most people had, the one that just survived, and the one the room threw out.
export function reelPicks(s) { return s.reel || []; }
export function reel(s) {
  const N = p => nameOf(s, p), KICK = { same: 'Great minds think alike', phew: 'Somehow, this one counted', no: 'The room said no' };
  return reelPicks(s).map(x => quote({ kick: KICK[x.kind], ask: `${CATEGORIES[x.cat]}, starting with ${x.L.split('').join(' or ')}`, text: x.text, ...(x.kind === 'same' ? { mid: 'No points for anyone', crowd: x.who.map(N), mood: 'sad', foot: `${x.who.length} players wrote it` }
    : { by: [N(x.by)], crowd: x.got.map(N), mood: 'neutral', foot: x.got.length === 1 ? 'One player objected' : `${x.got.length} players objected`, end: x.kind === 'no' ? 'laugh' : 'cheer' }) }));
}
