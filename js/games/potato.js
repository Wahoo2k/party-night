// Hot Potato: the Alphabet Ladder (Tom, 1 Dec: "more grown up… one letter and keep going until it stumps all
// people… harder as you go through the alphabet"). Each round has one broad category ("Food & drink"). The bomb goes
// round the room in order; whoever holds it types something in the category starting with the next letter: A, then
// B, then C… Can't think of one before the fuse burns down? Boom, you're out of the round, and the next player has
// to beat the SAME letter. The fuse gets shorter as the letters go, and Q, X and Z are brutal. Last one standing
// takes the round. Points for every answer (later letters are worth more) and a bonus for surviving.
// Typed on phones, so remote players can play. The look is a late-night game show: dark stage, one spotlight, a
// lit fuse, a clock that ticks faster.
import { esc, resultBeat } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine } from './say.js';
import { isRude } from '../names.js';
import { WINTER_CATS, seasonFirst } from '../season.js';
import { botWord, knownWords } from './potato-bots.js';
import { ocFresh, ocAct, ocSettle, ocClear, ocPhone, ocHtml, ocBind, ocBot, ocTv } from '../outcall.js';
import { pick2 } from '../pick2.js';

// The word bank (Tom, 2 Dec: answers like "Jupiter" for a job went through). Words the room let stand are sent to
// our server after each round (no names); words that two or more TVs have used come back as known and count as
// on the list (see "Does it fit?" below). The TV fills BANK (onTv below); tests and bots leave it empty.
const BANK = new Map();
const normW = t => String(t).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 '&.-]/g, '').replace(/\s+/g, ' ').trim();
export const REV = '2026-12-19-thumbs';

// ---------- Does it fit? (Tom, 6 Dec: "should we have a list of potential answers? My kids would just put random
// words in there") ----------
// Every category has a list of answers the game knows (js/games/potato-words.js, plus the bots' lists, words other
// TVs let stand, and words this TV's rooms have voted in). A word on the list goes straight through. A word that is
// not is put to the room for a few seconds: the other phones tap Fits or Doesn't fit. More "doesn't" than "fits" and
// it is struck and the bomb goes off: that player is out for the round (Tom, 6 Dec: a struck word that only cost a
// fine and gave the fuse back was "an easy way to continue without getting knocked out"). A tie or silence lets it
// stand.
// The lists load on the TV when a game starts (not on phones); until they have, nothing is questioned.
let LISTS = null;
const LOCAL = new Map();   // words this TV's rooms voted in, kept on the TV (localStorage), by category
const compact = t => normW(t).replace(/^(a|an|the|some) /, '').replace(/[^a-z0-9]/g, '');
const forms = t => { const o = new Set([t, t + 's', t + 'es']); if (t.length > 3 && t.endsWith('s')) o.add(t.slice(0, -1)); if (t.length > 4 && t.endsWith('es')) o.add(t.slice(0, -2)); if (t.endsWith('ies')) o.add(t.slice(0, -3) + 'y'); if (t.endsWith('y')) o.add(t.slice(0, -1) + 'ies'); return o; };
// One slip of the thumb is still the same word: one letter wrong, missing, extra or swapped (two for long words).
function near(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j), before = null;
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) {
      let d = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (before && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, before[j - 2] + 1);
      cur[j] = d; if (d < low) low = d;
    }
    if (low > max) return false;
    before = prev; prev = cur;
  }
  return prev[b.length] <= max;
}
// Anything goes in these, so nothing is put to the room (the "Doesn't fit" button stays for them).
const OPEN = new Set(['Names for a pet', 'Names for a boat', 'Made-up superhero names', 'Action words']);
const sets = new Map();
function listFor(c) {
  if (sets.has(c)) return sets.get(c);
  const all = new Set([...(LISTS?.get(c) || []), ...knownWords(c)].map(compact).filter(Boolean));
  if (LISTS) sets.set(c, all);
  return all;
}
// true: the game knows it. false: put it to the room. null: no way to tell (lists not loaded, or anything goes).
export function knows(c, text) {
  if (!LISTS || OPEN.has(c)) return null;
  const t = compact(text); if (!t) return false;
  if (c === 'Words with double letters') return /([a-z])\1/.test(t);
  const list = listFor(c), extra = [...(BANK.get(c) || []), ...(LOCAL.get(c) || [])].map(compact);
  if (!list.size && !extra.length) return null;
  const f = forms(t);
  if ([...f].some(x => list.has(x)) || extra.some(x => f.has(x))) return true;
  if (t.length < 5) return false;
  const max = t.length >= 9 ? 2 : 1;
  for (const w of [...list, ...extra]) if (w[0] === t[0] && near(t, w, max)) return true;
  return false;
}
export function loadWords() {
  return (loadWords.p ||= import('./potato-words.js').then(m => {
    LISTS = new Map(Object.entries(m.LISTS).map(([c, t]) => [c, t.split(',').map(w => w.trim()).filter(Boolean)])); sets.clear();
    try { for (const [c, ws] of Object.entries(JSON.parse(globalThis.localStorage?.getItem('pg-boom-ok') || '{}'))) LOCAL.set(c, ws); } catch {}
  }).catch(() => {}));
}
function keepLocal(c, text) {
  const ws = LOCAL.get(c) || []; if (ws.includes(text)) return; ws.push(text); LOCAL.set(c, ws.slice(-200));
  try { globalThis.localStorage?.setItem('pg-boom-ok', JSON.stringify(Object.fromEntries(LOCAL))); } catch {}
}
// A real answer for a test or demo player: the bots' own short lists first, then the big lists once they are in.
const botPick = (c, letter, used, rnd) => botWord(c, letter, used, rnd) || (() => { const pool = (LISTS?.get(c) || []).filter(w => w[0].toUpperCase() === letter && !used.includes(w.toLowerCase())); return pool.length ? pool[Math.floor(rnd() * pool.length)] : null; })();

// What would have saved them (24 Dec): two answers for a letter that went off, shown once the round is over. From the bots' short
// lists first, then the big ones; none for a category where anything goes, or a letter with nothing listed.
export function couldSay(c, letter, used = []) {
  if (OPEN.has(c)) return [];
  const said = new Set(used.map(compact)), out = [];
  for (const w of [...(knownWords(c) || []), ...(LISTS?.get(c) || [])]) {
    const k = compact(w); if (!k || k[0].toUpperCase() !== letter || w.length > 18 || said.has(k)) continue;
    said.add(k); out.push(w); if (out.length === 2) break;
  }
  return out;
}

export const meta = {
  id: 'potato',
  name: 'A to Boom',
  min: 3,
  max: 12,
  blurb: 'The alphabet ladder: name something for the next letter before the fuse burns out. Q, X and Z are brutal.',
};

// Broad on purpose: most letters should have an answer, the hard ones barely.
export const CATEGORIES = [
  'Food & drink', 'Animals', 'Places in the world', 'Jobs', 'Things in a house', 'First names', 'Movies & TV shows', 'Things in a grocery store',
  'Sports & hobbies', 'Famous people', 'Things that are round', 'Words that describe a person', 'Things in an office', 'Brands', 'Things you take on a trip',
  'Things in a city', 'Songs & bands', 'Things in nature', 'Things you do on a weekend', 'Things with a motor',
  // 1 Dec: sixteen more so a category doesn't come back for about ten games
  'Things at the beach',
  'Things in a kitchen',
  'Things that fly',
  'Things in a school',
  'Desserts',
  'Fruits & vegetables',
  'Clothes & accessories',
  'Things at a party',
  'Things that are cold',
  'Things in a backyard',
  'Animals at a zoo',
  'Toys & games',
  'Things on a farm',
  'Things you can open',
  'Things that are yellow',
  'Things you find in a bathroom',
  // 5 Dec, content depth run
  'Things in a garage', 'Things you wear', 'Things at a fair or theme park', 'Things that are green',
  'Things in the ocean', 'Breakfast, lunch & dinner dishes', 'Things in a toy box', 'Things you do outside',
  // 6 Dec: deeper lists the host never reads aloud (no recording needed)
  'Things in a bedroom', 'Things in a living room', 'Things in a hospital', 'Things at an airport',
  'Things in a hotel', 'Things in a restaurant', 'Things in a library', 'Things in a museum',
  'Things at a zoo', 'Things at a wedding', 'Things at a birthday party', 'Things at a campsite',
  'Things at a gym', 'Things at a playground', 'Things in a park', 'Things in a forest',
  'Things in a desert', 'Things in a jungle', 'Things on a mountain', 'Things in a river or lake',
  'Things in the sky', 'Things in space', 'Things underground', 'Things on a boat',
  'Things on a train', 'Things in a car', 'Things on a street', 'Things in a shopping mall',
  'Things in a hardware store', 'Things in a toy store', 'Things in a bakery', 'Things in a pharmacy',
  'Things at a concert', 'Things at a circus', 'Things at a stadium', 'Things in a castle',
  'Things on a pirate ship', 'Things in a haunted house', 'Things in a science lab', 'Things in a classroom',
  'Things in a backpack', 'Things in a suitcase', 'Things in a purse or wallet', 'Things in a junk drawer',
  'Things in a fridge', 'Things in a pantry', 'Things on a pizza', 'Things in a salad',
  'Things in a sandwich', 'Things on a breakfast table', 'Things at a barbecue', 'Things at a picnic',
  'Things you drink', 'Snacks', 'Candy & sweets', 'Things you bake',
  'Things you grill', 'Spices, sauces & seasonings', 'Things that grow on trees', 'Things that grow in a garden',
  'Flowers & plants', 'Trees & wood', 'Animals with four legs', 'Animals that swim',
  'Animals with wings', 'Animals smaller than a cat', 'Animals bigger than a horse', 'Pets',
  'Bugs & creepy-crawlies', 'Birds', 'Sea creatures', 'Dinosaurs & things long gone',
  'Baby animals & animal sounds', 'Things that are red', 'Things that are blue', 'Things that are white',
  'Things that are black', 'Things that are orange or pink', 'Things that are shiny', 'Things that are soft',
  'Things that are hard', 'Things that are sticky', 'Things that are sharp', 'Things that are hot',
  'Things that are wet', 'Things that are heavy', 'Things that are tiny', 'Things that are huge',
  'Things that are loud', 'Things that are quiet', 'Things that smell good', 'Things that smell bad',
  'Things that are square', 'Things that are long and thin', 'Things made of wood', 'Things made of metal',
  'Things made of glass', 'Things made of paper', 'Things made of plastic', 'Things with wheels',
  'Things with buttons', 'Things with a screen', 'Things with a handle', 'Things with a lid',
  'Things with strings', 'Things with stripes or spots', 'Things that come in pairs', 'Things you plug in',
  'Things that need batteries', 'Things that float', 'Things that sink', 'Things that bounce',
  'Things that roll', 'Things that spin', 'Things that melt', 'Things that break easily',
  'Things that make light', 'Things that make noise', 'Things you can climb', 'Things you can ride',
  'Things you can read', 'Things you can throw', 'Things you can fold', 'Things you can wear on your head',
  'Things you wear on your feet', 'Things you wear in winter', 'Things you wear in summer', 'Things you collect',
  'Things you lose', 'Things you borrow', 'Things you hide', 'Things you share',
  'Things you recycle', 'Things you clean with', 'Things you write with or on', 'Things you build with',
  'Things you cook with', 'Things you sit on', 'Things you sleep on or in', 'Things you carry',
  'Things that keep you warm', 'Things that keep you dry', 'Things that tell time', 'Things that hold water',
  'Things you do in the morning', 'Things you do before bed', 'Things you do at school', 'Things you do at work',
  'Things you do on vacation', 'Things you do at the beach', 'Things you do in the snow', 'Things you do in the rain',
  'Things you do with friends', 'Chores', 'Hobbies', 'Sports',
  'Games', 'Musical instruments', 'Kinds of music & dance', 'Tools',
  'Vehicles', 'Buildings', 'Furniture', 'Machines',
  'Shapes, numbers & school subjects', 'Countries', 'Cities', 'Languages & nationalities',
  'Rivers, lakes & seas', 'Islands & mountains', 'Girls\' names', 'Boys\' names',
  'Last names', 'Names for a pet', 'Names for a boat', 'Made-up superhero names',
  'Words that describe food', 'Words that describe weather', 'Words that describe a monster', 'Feelings & moods',
  'Action words', 'Words with double letters', 'Things kids love', 'Things grandparents love',
  'Things that scare people', 'Things that make people laugh', 'Things that are bad for you', 'Things that are good for you',
  'Things people are afraid to lose', 'Things that cost a lot', 'Things that are free', 'Reasons to be late',
  'Reasons to celebrate', 'Things you would find on a treasure map', 'Things a wizard owns', 'Things a superhero needs',
  'Things in a fairy tale', 'Things on a spaceship', 'Things a robot could do for you', 'Things that are older than you',
  'Things invented in the last hundred years',
];
// Kids on (review 19 Dec): categories a young kid can't fill fast (grown-up knowledge or grown-up life) go to the back.
const KID_HARD = new Set(['Famous people', 'Brands', 'Songs & bands', 'Things in an office', 'Words that describe a person', 'Things in a hardware store', 'Things in a pharmacy', 'Things in a purse or wallet', 'Spices, sauces & seasonings', 'Things you do at work', 'Kinds of music & dance', 'Cities', 'Languages & nationalities', 'Rivers, lakes & seas', 'Islands & mountains', 'Last names', 'Names for a boat', 'Action words', 'Words with double letters', 'Things grandparents love', 'Things people are afraid to lose', 'Things that cost a lot', 'Things invented in the last hundred years', 'Things in a hotel', 'Things at a wedding', 'Things at a gym', 'Things in a hospital', 'Movies & TV shows']);
export const kidCat = i => !KID_HARD.has(CATEGORIES[i]);
const WINTER_AT = CATEGORIES.length; CATEGORIES.push(...WINTER_CATS);   // in December, one per game comes first (js/season.js)
export const ROUNDS = 4;
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const HARD = 'QXZJKVYU';
// The fuse for a turn: 16 s at A, a little less every letter, never under 6 s; the hard letters get 3 s of mercy.
export const fuse = i => Math.max(6000, 16000 - i * 450) + (HARD.includes(LETTERS[i % 26]) ? 3000 : 0);
export const TIMES = { ready: 6000, firstReady: 17000, boom: 3800, roundEnd: 7000, check: 8000 };
export const pointsFor = i => 100 + 20 * i;   // an answer at A is worth up to 100, at Z up to 600
// Faster is worth more (Tom, 1 Dec): the points burn down with the fuse, from full to 40% at the last moment.
export const worth = (i, left) => Math.round(pointsFor(i) * (0.4 + 0.6 * Math.min(1, Math.max(0, left) / fuse(i))) / 10) * 10;
export const SURVIVE = 500;
// Nice one (review pick #34, 19 Dec): a player who is out can give the newest word a thumbs up, worth this much to
// whoever said it. Thumbs down is the "Doesn't fit" call that was already there.
export const THUMB = 10;
const outNow = (s, pid) => !lanesOf(s).some(L => L.phase !== 'done' && L.alive.includes(pid));
// Call it (9 Dec, Tom): a player who is out calls who goes boom next. Right, before the bomb reached them: +100.
export const CALL = 100;
const firstLetter = t => (String(t).toUpperCase().match(/[A-Z]/) || [''])[0];
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = {
    game: 'potato', players: players.map(p => ({ pid: p.pid, name: p.name })),
    cats: (() => { const seen = new Set(prev?.usedCats || []), fresh = [...CATEGORIES.keys()].filter(i => !seen.has(i)); const sh = shuffle(fresh.length >= ROUNDS ? fresh : [...CATEGORIES.keys()], rnd); return seasonFirst(opts.kidsOn ? [...sh.filter(kidCat), ...sh.filter(i => !kidCat(i))] : sh, WINTER_AT, 1, rnd).slice(0, opts.short ? 3 : ROUNDS); })(),
    r: 0, round: 0, scores: {}, outs: {}, eventId: 0, lastEvent: null, oc: ocFresh(),
  };
  loadWords();
  s.usedCats = [...(prev?.usedCats || []), ...s.cats].slice(-(CATEGORIES.length - ROUNDS));   // categories don't come back until most have been played (TV keeps this across games)
  s.players.forEach(p => { s.scores[p.pid] = 0; s.outs[p.pid] = 0; });
  ready(s, Date.now(), rnd);
  return s;
}
// Two bombs at 7 or more (C080, review 8 Dec: twelve players waited a long time for their turn): the room splits into
// two tables, each with its own bomb and its own A-to-Z ladder in the same category, going at the same time. Each
// table's last one standing takes the +500. Under 7 there is one table, and the table is the game state itself.
export const LANES_AT = 7;
// One letter can stall a round (C079): after two booms on the same letter, the letter is skipped and the bomb moves
// on to the next one.
export const SKIP_AFTER = 2;
const lanesOf = s => s.lanes || [s];
const laneOf = (s, pid) => lanesOf(s).find(L => L.order.includes(pid)) || lanesOf(s)[0];
const isBot = p => String(p).startsWith('bot-');
function freshLane(L, order) { Object.assign(L, { order, alive: [...order], turn: 0, li: 0, lb: 0, skips: [], words: [], reject: {}, out: null, check: null, survivor: null }); return L; }
function ready(s, now, rnd) {
  // A new order every round.
  const order = shuffle(s.players.map(p => p.pid), rnd);
  if (order.length >= LANES_AT) { s.lanes = [0, 1].map(k => freshLane({ k, phase: 'wait', round: 0, deadline: 0 }, order.filter((_, i) => i % 2 === k))); s.order = order; s.alive = [...order]; }
  else { delete s.lanes; freshLane(s, order); }
  s.survivor = null; s.survivors = []; s.out = null; s.missed = {}; s.could = []; ocClear(s);
  s.phase = 'ready'; s.round++; s.deadline = now + (s.r ? TIMES.ready : TIMES.firstReady); // 19 Dec review: the rules line runs about 15 s
}
const holder = L => L.alive[L.turn % L.alive.length];
// Who can still go boom (a table that is done has nobody left to call), and so who is out and calling.
const openOf = s => lanesOf(s).filter(L => L.phase !== 'done').flatMap(L => L.alive);
const calling = s => ['live', 'check', 'boom'].includes(s.phase);
// The game's clock is the soonest lane's (js/tv.js ticks every game; this is only what tick looks at).
function sync(s) { if (s.lanes && s.phase === 'live') { const d = s.lanes.filter(L => L.phase !== 'done').map(L => L.deadline); s.deadline = d.length ? Math.min(...d) : s.deadline; s.alive = s.lanes.flatMap(L => L.alive); } }
function event(s, L, kind) { s.lastEvent = kind; s.eventId++; s.evL = L.k || 0; }
function startTurn(s, L, now) { L.phase = 'live'; L.round++; L.since = now; L.deadline = now + fuse(L.li); L.liveLeft = fuse(L.li); L.check = null; if (L !== s) s.phase = 'live'; }
// The word stands: points, and the bomb moves on to the next letter.
function accept(s, L, pid, text, pts, now, extra = {}) {
  L.words.push({ name: nameOf(s, pid), pid, i: L.words.length, text, L: LETTERS[L.li % 26], pts, ...extra });
  s.scores[pid] += pts;
  L.li++; L.lb = 0; L.turn = (L.turn + 1) % L.alive.length; event(s, L, 'pass');
  if (L.li >= LETTERS.length) return laneEnd(s, L, now);   // all the way to Z: everyone still in survives
  startTurn(s, L, now);
}
// Only people judge a word (DESIGN rule 9, review 7 Dec): bots never vote on it. With nobody to ask, the word stands.
// At two tables the players already knocked out judge (C080), when there are two or more of them; until then
// everyone but the speaker and the other table's bomb holder.
function voters(s, L, pid = L.check?.pid) {
  const people = Object.keys(s.scores).filter(p => p !== pid && !isBot(p));
  if (!s.lanes) return people;
  const out = people.filter(p => !s.lanes.some(M => M.alive.includes(p)));
  if (out.length >= 2) return out;
  return people.filter(p => !s.lanes.some(M => M !== L && M.phase === 'live' && holder(M) === p));
}
// The room has spoken (or the clock ran out): more "doesn't fit" than "fits" strikes the word.
function settle(s, L, now) {
  const c = L.check; if (!c) return;
  L.check = null;
  if (c.no.length > c.yes.length) {
    // Struck: no points, and the bomb goes off in their hands. The next player takes the same letter.
    L.words.push({ name: c.name, pid: c.pid, i: L.words.length, text: c.text, L: c.L, pts: 0, struck: true, voted: true });
    (s.reel ||= []).push({ kind: 'no', c: s.cats[s.r], L: c.L, text: c.text, pid: c.pid, got: c.no.slice() });   // for the highlight reel
    boom(s, L, now); L.out.word = c.text;
  } else accept(s, L, c.pid, c.text, c.pts, now, { voted: true });
}
function boom(s, L, now) {
  const pid = holder(L);
  ocSettle(s, [pid], L.since ?? now, CALL, (p, n) => { s.scores[p] += n; });
  L.out = { pid, letter: LETTERS[L.li % 26] }; (s.missed ||= {})[pid] = L.out.letter; s.outs[pid]++; L.lb++;
  L.alive = L.alive.filter(p => p !== pid);
  if (L.turn >= L.alive.length) L.turn = 0;   // the next player in order takes the same letter
  L.phase = 'boom'; L.round++; L.deadline = now + TIMES.boom; event(s, L, 'boom');
}
// After a boom: the next player takes the same letter, or the next one if this letter has gone off twice.
function again(s, L, now) {
  if (L.alive.length <= 1) return laneEnd(s, L, now);
  if (L.lb >= SKIP_AFTER) {
    L.skips.push(L.li); L.li++; L.lb = 0;
    if (L.li >= LETTERS.length) return laneEnd(s, L, now);
    startTurn(s, L, now); event(s, L, 'skip'); return;
  }
  startTurn(s, L, now); event(s, L, 'again');
}
function laneEnd(s, L, now) {
  L.survivor = L.alive.length === 1 ? L.alive[0] : null;
  if (L.survivor) s.scores[L.survivor] += SURVIVE;
  if (L === s) return endRound(s, now);
  L.phase = 'done'; L.deadline = 0; L.round++;
  if (s.lanes.every(M => M.phase === 'done')) endRound(s, now); else event(s, L, 'tabledone');
}
function endRound(s, now) {
  for (const L of lanesOf(s)) { const w = L.words.filter(x => !x.struck), n = L.survivor ? w.filter(x => x.pid === L.survivor).length : 0, top = [...w].sort((a, b) => b.pts - a.pts)[0];   // for the highlight reel
    if (top) (s.reel ||= []).push({ kind: 'word', c: s.cats[s.r], L: top.L, text: top.text, pid: top.pid, pts: top.pts });
    if (L.survivor) (s.reel ||= []).push({ kind: 'last', c: s.cats[s.r], pid: L.survivor, n, out: L.order.filter(p => p !== L.survivor) }); }
  s.survivors = lanesOf(s).map(L => L.survivor).filter(Boolean);
  s.survivor = s.lanes ? s.survivors[0] || null : s.survivor;
  const words = lanesOf(s).flatMap(L => L.words.filter(x => !x.struck)), used = words.map(x => x.text);
  s.could = [...new Set(Object.values(s.missed || {}))].map(l => ({ L: l, w: couldSay(cat(s), l, used), got: words.some(x => x.L === l) })).filter(x => x.w.length);
  s.phase = 'roundEnd'; s.round++; s.deadline = now + TIMES.roundEnd;
}
// One lane's clock ran out (or the host pressed on).
function laneNext(s, L, now) {
  if (L.phase === 'live') boom(s, L, now);
  else if (L.phase === 'check') settle(s, L, now);
  else if (L.phase === 'boom') again(s, L, now);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (s.scores[pid] === undefined) return s;
  if (a?.type === 'ocall') { const open = openOf(s); ocAct(s, pid, a, open, calling(s) && !open.includes(pid), now); return s; }
  const playing = L => (s.lanes ? s.phase === 'live' : true) && L.phase;
  // "Doesn't fit" (Tom's flag, 1 Dec: donut was taken for a thing with a motor): while a word is the latest one, the
  // other players can call it out. If half of them do, it is struck: crossed out on the TV and its points taken back.
  if (a?.type === 'nope') {
    const L = lanesOf(s)[a.k || 0]; if (!L || !['live', 'boom'].includes(playing(L))) return s;
    const w = L.words[L.words.length - 1];
    if (!w || w.pid === pid || w.struck || w.i !== a.i) return s;
    w.nopes = [...new Set([...(w.nopes || []), pid])];
    const others = Object.keys(s.scores).filter(p => p !== w.pid).length;
    if (w.nopes.length >= Math.max(1, Math.ceil(others / 2))) { w.struck = true; s.scores[w.pid] -= w.pts; event(s, L, 'struck'); }
    else s.ev = (s.ev || 0) + 1;
    return s;
  }
  if (a?.type === 'thumb') {
    const L = lanesOf(s)[a.k || 0]; if (!L || !['live', 'boom'].includes(playing(L)) || isBot(pid) || !outNow(s, pid)) return s;
    const w = L.words[L.words.length - 1];
    if (!w || w.pid === pid || w.struck || w.i !== a.i || (w.ups || []).includes(pid)) return s;
    w.ups = [...(w.ups || []), pid]; w.pts += THUMB; s.scores[w.pid] += THUMB; s.ev = (s.ev || 0) + 1;
    return s;
  }
  if (a?.type === 'fit') {
    const L = lanesOf(s)[a.k || 0], c = L?.check;
    if (!c || playing(L) !== 'check' || !voters(s, L).includes(pid) || c.yes.includes(pid) || c.no.includes(pid)) return s;
    (a.ok ? c.yes : c.no).push(pid);
    if (voters(s, L).every(p => c.yes.includes(p) || c.no.includes(p))) { settle(s, L, now); sync(s); } else s.ev = (s.ev || 0) + 1;
    return s;
  }
  const L = laneOf(s, pid);
  if (!a || playing(L) !== 'live' || pid !== holder(L) || a.type !== 'answer') return s;
  const bot = isBot(pid), text = String(a.text || '').replace(/\s+/g, ' ').trim().slice(0, 30), Lt = LETTERS[L.li % 26];
  L.reject ||= {};
  const no = why => { L.reject[pid] = { why, at: now }; s.ev = (s.ev || 0) + 1; return s; };
  if (!bot) {
    if (text.replace(/[^a-z]/gi, '').length < 2) return no('Type an answer first.');
    if (firstLetter(text) !== Lt) return no(`It has to start with ${Lt}.`);
    if (L.words.some(w => norm(w.text) === norm(text))) return no('Already said this round.');
    if (isRude(text)) return no('Keep it clean-ish.');
  }
  delete L.reject[pid];
  const pts = worth(L.li, L.deadline - now), known = bot ? true : knows(cat(s), text);
  if (known === false && voters(s, L, pid).length) {   // not a word the game knows for this category: the room decides, and the fuse waits
    L.check = { pid, name: nameOf(s, pid), text, L: Lt, pts, left: L.deadline - now, yes: [], no: [] };
    L.phase = 'check'; L.round++; L.deadline = now + TIMES.check; event(s, L, 'check');
    if (L !== s) s.round++;
    sync(s); return s;
  }
  accept(s, L, pid, bot && firstLetter(text) !== Lt ? `${Lt}…` : text, pts, now, known === null && !bot ? { free: true } : {});
  sync(s); return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') { lanesOf(s).forEach(L => startTurn(s, L, now)); if (s.lanes) s.round++; event(s, s.lanes ? s.lanes[0] : s, 'start'); }
  else if (s.phase === 'roundEnd') { s.r++; if (s.r >= s.cats.length) { s.phase = 'over'; s.round++; s.deadline = 0; } else ready(s, now, rnd); }
  else if (s.lanes && s.phase === 'live') { const L = s.lanes.filter(M => M.phase !== 'done').sort((x, y) => x.deadline - y.deadline)[0]; if (L) laneNext(s, L, now); }
  else if (['live', 'check', 'boom'].includes(s.phase)) laneNext(s, s, now);
  sync(s);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.lanes && s.phase === 'live') { for (const L of s.lanes) if (s.phase === 'live' && L.phase !== 'done' && now >= L.deadline) laneNext(s, L, now); sync(s); return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}
// The clock ticks (and the music tightens) the whole time someone holds the bomb (js/tv.js).
export const tense = s => s.phase === 'live';
export const TIMESUP = [];   // the bomb says it; no "Time's up" on top

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid], outs: s.outs[p.pid] })).sort((a, b) => b.score - a.score);
const cat = s => (s.cats[s.r] !== undefined ? CATEGORIES[s.cats[s.r]] : '');
export function narration(s) {
  if (s.phase === 'ready') return s.r === 0 ? 'Name something in the category, starting with the next letter of the alphabet. Beat the fuse, or you are out.' : 'New round. Back to A.';
  if (s.phase === 'boom') return '';
  if (s.phase === 'roundEnd') return s.survivor ? 'Last one standing!' : 'All the way to Z. Respect.';
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') return { sound: 'rise', wait: 400, title: cat(s), sub: `Round ${s.r + 1} of ${s.cats.length} · A to Z` };
  if (s.phase === 'boom') return { sound: 'boom', wait: 100, flash: 'boom', react: 'gasp' };
  if (s.phase === 'roundEnd') return { sound: 'fanfare', wait: 600 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
const letterLine = L => `Letter ${L}.`;
// Every line the letters can call, for the recording list (test/narration-script.mjs reads EXTRA_LINES).
export const EXTRA_LINES = LETTERS.flatMap(L => [letterLine(L), `Still on ${L}.`]);
export function cueEvent(s) {
  // The host calls each letter (Tom, 1 Dec): recorded clips, one per letter (LETTER_LINES). At two tables the letters
  // are on the TV and only a bomb that went off, or a skipped letter, is called (two tables calling over each other
  // was a jumble).
  const T = lanesOf(s)[s.evL || 0] || s, L = LETTERS[T.li % 26], live = T.phase === 'live', two = !!s.lanes;
  if (s.lastEvent === 'pass') return { id: s.eventId, sound: 'ding', say: live && !two ? letterLine(L) : '' };
  if (s.lastEvent === 'struck') return { id: s.eventId, sound: 'buzzer', say: '' };
  if (s.lastEvent === 'check') return { id: s.eventId, sound: 'rise', say: '' };
  if (s.lastEvent === 'skip') return { id: s.eventId, sound: 'whoosh', say: live ? letterLine(L) : '' };   // the letter after the one that went off twice
  if (s.lastEvent === 'tabledone') return { id: s.eventId, sound: 'fanfare', say: '' };
  if (s.lastEvent === 'start' || s.lastEvent === 'again') return { id: s.eventId, say: live && !(two && s.lastEvent === 'start') ? (s.lastEvent === 'again' ? `Still on ${L}.` : letterLine(L)) : '' };
  if (s.lastEvent === 'boom') return two ? { id: s.eventId, sound: 'boom', say: '' } : { id: s.eventId, say: '' };   // one table: the boom phase's cue plays the boom (two takes at once before, review 7 Dec)
  return null;
}
// Bots: fine early on, shakier further down the alphabet, mostly stumped by the hard letters.
export function botAct(v, rnd = Math.random) {
  if (v.oc && v.phase !== 'check') { const c = ocBot(v.oc, rnd); if (c) return c; }
  if (v.phase === 'check') return null;   // the people in the room judge a word, not the bots
  if (!(v.phase === 'live' && v.holding && v.held > 1 + rnd() * 2)) return null;
  const miss = HARD.includes(v.letter) ? 0.55 : 0.03 + v.li * 0.012, roll = (((v.round * 31 + v.li) * 9301 + 49297) % 233280) / 233280;   // one roll per turn
  if (roll < miss) return null;
  const w = botPick(v.cat, v.letter, v.used || [], rnd);   // a real answer (js/games/potato-bots.js); none listed = a miss
  return w ? { type: 'answer', text: w } : null;
}

// One table as the TV draws it.
function laneView(s, L) {
  const h = holder(L);
  return {
    k: L.k || 0, phase: L.phase, li: L.li, letter: LETTERS[L.li % 26], holder: h ? nameOf(s, h) : '', skips: L.skips || [],
    order: L.order.map(pid => ({ name: nameOf(s, pid), out: !L.alive.includes(pid), on: pid === h && L.phase === 'live' })),
    words: L.words.slice(-7).map(w => ({ name: w.name, text: w.text, L: w.L, pts: w.pts, struck: !!w.struck, voted: !!w.voted, n: (w.nopes || []).length, u: (w.ups || []).length })),
    check: L.check ? { text: L.check.text, name: L.check.name, in: L.check.yes.length + L.check.no.length, of: voters(s, L).length } : null, since: L.since, deadline: L.deadline, fuse: L.phase === 'live' ? fuse(L.li) : 0,
    out: L.out ? { name: nameOf(s, L.out.pid), letter: L.out.letter, word: L.out.word || '', called: L.phase === 'boom' && s.oc?.last?.targets.includes(L.out.pid) ? ocTv(s, q => nameOf(s, q)) : null } : null, survivor: L.survivor ? nameOf(s, L.survivor) : null,
  };
}
export function tvView(s, now = Date.now()) {
  const one = laneView(s, s.lanes ? s.lanes[0] : s);
  return {
    ...one, phase: s.phase, ...(s.phase === 'roundEnd' ? { could: (s.could || []).filter(x => !x.got).slice(-2) } : {}), r: s.r + 1, of: s.cats.length, cat: cat(s),
    ...(s.lanes ? { lanes: s.lanes.map(L => laneView(s, L)), order: s.lanes.flatMap(L => laneView(s, L).order), survivors: (s.survivors || []).map(p => nameOf(s, p)), survivor: s.phase === 'roundEnd' ? (s.survivors || []).map(p => nameOf(s, p)).join(' & ') || null : null, out: null } : {}),
    scores: ranking(s).map(r => ({ name: r.name, score: r.score })), eventId: s.eventId, pts: pointsFor(one.li),
  };
}
// The word up for a vote that this phone judges: its own table's first, then the other table's (C080).
function checkFor(s, pid) {
  const own = laneOf(s, pid);
  if (own.phase === 'check' && own.check && (own.check.pid === pid || voters(s, own).includes(pid))) return own;
  if (s.lanes && !(own.phase === 'live' && holder(own) === pid)) return s.lanes.find(L => L.phase === 'check' && L.check && voters(s, L).includes(pid)) || null;
  return null;
}
export function phoneView(s, pid, now = Date.now()) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const L = laneOf(s, pid), h = holder(L), C = ['live', 'check', 'boom'].includes(s.phase) || (s.lanes && s.phase === 'live') ? checkFor(s, pid) : null;
  const phase = !s.lanes || s.phase !== 'live' ? s.phase : C ? 'check' : L.phase === 'done' ? 'live' : L.phase === 'check' ? 'live' : L.phase;
  const v = {
    phase, round: L.round ?? s.round, cat: cat(s), letter: LETTERS[L.li % 26], li: L.li, holder: h ? nameOf(s, h) : '', holding: L.phase === 'live' && phase === 'live' && h === pid,
    alive: L.alive.includes(pid), canUp: !isBot(pid) && outNow(s, pid), last: (w => w && { i: w.i, text: w.text, name: w.name, struck: !!w.struck, free: !!w.free, mine: w.pid === pid, noped: (w.nopes || []).includes(pid), upped: (w.ups || []).includes(pid) })(L.words.slice(-1)[0]),
    check: C ? { k: C.k || 0, text: C.check.text, name: C.check.name, mine: C.check.pid === pid, voted: C.check.yes.includes(pid) ? 'yes' : C.check.no.includes(pid) ? 'no' : '' } : null, liveLeft: L.liveLeft || fuse(L.li), used: L.words.map(w => w.text.toLowerCase()), reject: h === pid && L.reject?.[pid] ? L.reject[pid] : null,
    deadline: L.deadline ?? s.deadline, fuseMs: fuse(L.li), score: s.scores[pid], pts: pointsFor(L.li),
    next: L.alive.length > 1 ? nameOf(s, L.alive[(L.turn + 1) % L.alive.length]) : '',
    out: !!(L.out && L.out.pid === pid && L.phase === 'boom'), outWord: L.out && L.phase === 'boom' ? L.out.word || '' : '',
    survivor: s.lanes ? (s.phase === 'roundEnd' || L.phase === 'done') && L.survivor === pid : s.survivor === pid,
    // how many turns until the bomb reaches this phone (2 Dec, Tom); 0 = holding it now
    until: L.alive.includes(pid) ? (L.alive.indexOf(pid) - L.turn + L.alive.length) % L.alive.length : -1,
    ...(s.lanes ? { k: L.k, two: true, done: L.phase === 'done' } : {}),
  };
  if (s.phase === 'over') v.place = ranking(s).findIndex(x => x.pid === pid) + 1;
  if (s.phase === 'roundEnd' && s.missed?.[pid]) v.could = (s.could || []).find(x => x.L === s.missed[pid]) || null;
  if (calling(s) && !openOf(s).includes(pid)) v.oc = ocPhone(s, pid, openOf(s), q => nameOf(s, q), CALL, 'Call it: who goes boom next?');
  if (v.oc && !lanesOf(s).some(L => L.phase === 'boom')) v.oc.lastRight = false;   // "You called it!" shows while the boom is on screen
  if (isBot(pid) && v.holding) v.held = (now - L.since) / 1000;
  return v;
}

// ---------- TV: a late-night game show ----------
// The bomb: drawn, not an emoji. Its fuse shortens with the clock; the spark rides the end of it.
function bombSvg(frac, lit) {
  const len = Math.max(0.04, frac), path = 'M100 58 C 118 30, 150 30, 160 8';
  return `<svg class="pbomb ${lit ? 'lit' : ''}" viewBox="0 0 200 220" aria-hidden="true">
    <defs><radialGradient id="pbg" cx="38%" cy="35%" r="70%"><stop offset="0" stop-color="#5a5f74"/><stop offset=".35" stop-color="#23252f"/><stop offset="1" stop-color="#07080b"/></radialGradient></defs>
    <ellipse cx="100" cy="212" rx="70" ry="8" fill="#0008"/>
    <circle cx="100" cy="135" r="72" fill="url(#pbg)"/>
    <ellipse cx="74" cy="104" rx="20" ry="12" fill="#ffffff22" transform="rotate(-30 74 104)"/>
    <rect x="84" y="52" width="32" height="20" rx="4" fill="#3a3d4a" stroke="#191b22" stroke-width="3"/>
    <path d="${path}" fill="none" stroke="#3a2a1a" stroke-width="5" stroke-linecap="round"/>
    <path class="pfuse" d="${path}" pathLength="1" fill="none" stroke="#c8a37a" stroke-width="5" stroke-linecap="round" stroke-dasharray="${len.toFixed(3)} 1"/>
    ${lit ? '<circle class="pspark" r="6" cx="160" cy="8" fill="#fff3b0"/>' : ''}
  </svg>`;
}
// The A-to-Z ladder: letters done, the one now, and any skipped after two booms (crossed through).
const ladderHtml = (li, skips = [], on = true, mini = false) => `<div class="pladder${mini ? ' mini' : ''}">${LETTERS.map((l, i) => `<i class="${i < li ? (skips.includes(i) ? 'skip' : 'done') : i === li && on ? 'now' : ''} ${HARD.includes(l) ? 'hard' : ''}">${l}</i>`).join('')}</div>`;
const calledHtml = c => c ? `<p class="pcalled">🎯 Called it: ${c.who.map(esc).join(', ')} <b>+${c.pts}</b></p>` : '';
const lastHtml = w => w ? `<div class="plast ${w.struck ? 'struck' : ''}"><b>${esc(w.text)}</b><small>${w.struck ? `Doesn't fit! ${esc(w.name)}${w.voted ? ' is out' : ` −${w.pts}`}` : `${esc(w.name)}${w.voted ? ' · <em class="podd">✓ fits</em>' : ''}${w.u ? ` · 👍 ${w.u}` : ''}`}</small></div>` : '';
// One of the two tables (7+ players): its bomb, its letter, its ladder and its seats, side by side with the other.
function laneHtml(L) {
  const seats = `<div class="pseats">${L.order.map(p => `<span class="${p.out ? 'out' : ''} ${p.on ? 'on' : ''}">${esc(p.name)}</span>`).join('')}</div>`;
  let body = '';
  if (L.phase === 'live') body = `<div class="pnow"><div class="pletter">${L.letter}</div><div class="pwho"><small>Holding the bomb</small><b>${esc(L.holder)}</b><span class="pclock">${Math.max(0, Math.ceil((L.deadline - Date.now()) / 1000))}</span></div>${bombSvg(Math.max(0, (L.deadline - Date.now()) / L.fuse), true)}</div>`;
  else if (L.phase === 'check' && L.check) body = `<div class="pcheck"><small>${esc(L.check.name)} says</small><b>${esc(L.check.text)}</b><h3>Does it fit?</h3><p class="say">Vote on your phones · <span class="pcheckn">${L.check.in} of ${L.check.of} in</span></p></div>`;
  else if (L.phase === 'boom' && L.out) body = `<div class="pblast"><h1 class="lose">BOOM</h1><h3>${L.out.word ? `“${esc(L.out.word)}” doesn't fit. ` : ''}${esc(L.out.name)} is out on <b>${L.out.letter}</b></h3>${calledHtml(L.out.called)}</div>`;
  else if (L.phase === 'done') body = `<div class="pdone">${L.survivor ? `<small>Last one standing</small><b>${esc(L.survivor)}</b><em>+${SURVIVE}</em>` : '<b>All the way to Z!</b>'}</div>`;
  return `<section class="plane ${L.phase}" data-k="${L.k}"><p class="pkick">Bomb ${L.k + 1}</p>${body}${ladderHtml(L.li, L.skips, L.phase !== 'done', true)}${L.phase === 'live' || L.phase === 'done' ? lastHtml(L.words[L.words.length - 1]) : ''}${seats}</section>`;
}
let fuseTimer = 0;
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const ladder = ladderHtml(v.li, v.skips, v.phase !== 'roundEnd' && v.phase !== 'over');
  const seats = `<div class="pseats">${v.order.map(p => `<span class="${p.out ? 'out' : ''} ${p.on ? 'on' : ''}">${esc(p.name)}</span>`).join('')}</div>`;
  // Every answer in big letters (Tom, 1 Dec): the latest one large, the ones before it under it.
  const lastW = v.words[v.words.length - 1];
  const words = v.words.length ? `<div class="plast ${lastW.struck ? 'struck' : ''}" key="${v.words.length}"><b>${esc(lastW.text)}</b><small>${lastW.struck ? (lastW.voted ? `Doesn't fit! ${esc(lastW.name)} is out` : `Doesn't fit! −${lastW.pts} for ${esc(lastW.name)}`) : `${esc(lastW.name)}${lastW.voted ? ' · <em class="podd">✓ the room says it fits</em>' : ''}`}${!lastW.struck && lastW.u ? ` · 👍 ${lastW.u}` : ''}${!lastW.struck && lastW.n ? ` · ${'❌'.repeat(lastW.n)}` : ''}</small></div>${v.words.length > 1 ? `<div class="pwords">${v.words.slice(0, -1).reverse().slice(0, 5).map(w => `<span class="${w.struck ? 'struck' : ''}"><b>${esc(w.L)}</b>${esc(w.text.replace(/^./, ''))}<small>${esc(w.name)}</small></span>`).join('')}</div>` : ''}` : '';
  let h = '';
  if (v.phase === 'ready') h = `<p class="pkick">Round ${v.r} of ${v.of}</p><h1 class="pcat">${esc(v.cat)}</h1><p class="say">From A to Z. Name something that starts with the next letter before the fuse burns out. Miss it and you're out; the next player takes the same letter. Two booms on one letter and it's skipped.${v.lanes ? ' Two bombs tonight, one for each table.' : ''}</p>${v.lanes ? `<div class="ptables">${v.lanes.map(L => `<div><small>Bomb ${L.k + 1}</small><div class="pseats">${L.order.map(p => `<span>${esc(p.name)}</span>`).join('')}</div></div>`).join('')}</div>` : `${bombSvg(1, false)}${seats}`}<button class="btn ghost" data-host="next">Light it</button>`;
  if (v.lanes && v.phase === 'live') h = `<p class="pkick">${esc(v.cat)}</p><div class="planes">${v.lanes.map(laneHtml).join('')}</div>`;
  if (v.phase === 'live' && !v.lanes) h = `<p class="pkick">${esc(v.cat)}</p><div class="pnow"><div class="pletter">${v.letter}</div><div class="pwho"><small>Holding the bomb</small><b>${esc(v.holder)}</b><span class="pclock">${Math.max(0, Math.ceil((v.deadline - Date.now()) / 1000))}</span><span class="clock" hidden></span><em>+${worth(v.li, v.deadline - Date.now())}</em></div>${bombSvg(Math.max(0, (v.deadline - Date.now()) / v.fuse), true)}</div>${ladder}${words}${seats}`;
  if (v.phase === 'check' && v.check) h = `<p class="pkick">${esc(v.cat)}</p><div class="pcheck"><small>${esc(v.check.name)} says</small><b>${esc(v.check.text)}</b><h2>Does it fit?</h2><p class="say">Everyone else: vote on your phone. <span class="pcheckn">${v.check.in} of ${v.check.of} in</span></p></div>${ladder}${seats}`;
  if (v.phase === 'boom') h = `<div class="pblast"><div class="pflash"></div><h1 class="lose">BOOM</h1><div class="pkout"><i class="pkscorch"></i><span class="kostamp">Out</span><div class="kocard"><i class="ipbig" data-face="${esc(v.out.name)}"></i><b>${esc(v.out.name)}</b></div></div><h2>${v.out.word ? `“${esc(v.out.word)}” doesn't fit. ` : ''}${esc(v.out.name)} is out on <b>${v.out.letter}</b></h2>${calledHtml(v.out.called)}</div>${ladder}${seats}`;
  // The round's result in beats (js/ui.js resultBeat): the survivor large, the line, then +500 before it lands on the chip.
  if (v.phase === 'roundEnd') h = `${v.survivor ? resultBeat({ kick: v.cat, who: v.survivors?.length ? v.survivors : v.survivor, line: v.survivors?.length > 1 ? 'Last ones standing!' : 'Last one standing!', pts: SURVIVE }) : `<p class="pkick">${esc(v.cat)}</p><h1 class="win">All the way to Z!</h1>`}${v.lanes ? '' : ladder + words}${v.could?.length ? `<div class="pcould" data-beat="4">${v.could.map(x => `<p>${x.L} could have been <b>${x.w.map(esc).join('</b> or <b>')}</b></p>`).join('')}</div>` : ''}<button class="btn" data-host="next">Next round</button>`;
  if (v.phase === 'over') h = `<h1 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} wins`))}</h1>${ladder}`;
  const scores = `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  el.innerHTML = `<div class="stage potatostage ${v.phase}"><div class="panel">${h}</div>${scores}</div>`;
  // Keep the fuse and the clock moving between redraws.
  clearInterval(fuseTimer);
  if (v.lanes && v.phase === 'live') fuseTimer = setInterval(() => {
    if (!el.querySelector('.plane')) return clearInterval(fuseTimer);
    for (const L of v.lanes) {
      const box = el.querySelector(`.plane.live[data-k="${L.k}"]`); if (!box) continue;
      const f = box.querySelector('.pfuse'), c = box.querySelector('.pclock'), left = Math.max(0, L.deadline - Date.now()), frac = Math.max(0.04, left / L.fuse);
      f?.setAttribute('stroke-dasharray', `${frac.toFixed(3)} 1`);
      const sp = box.querySelector('.pspark'); if (sp && f?.getTotalLength) { const pt = f.getPointAtLength(f.getTotalLength() * frac); sp.setAttribute('cx', pt.x); sp.setAttribute('cy', pt.y); }
      if (c) { const n = String(Math.ceil(left / 1000)); if (c.textContent !== n) c.textContent = n; c.classList.toggle('red', left < 4000); }
    }
  }, 200);
  else if (v.phase === 'live') fuseTimer = setInterval(() => {
    const f = el.querySelector('.pfuse'), c = el.querySelector('.pwho .pclock');
    if (!f) return clearInterval(fuseTimer);
    const left = Math.max(0, v.deadline - Date.now()), frac = Math.max(0.04, left / v.fuse);
    f.setAttribute('stroke-dasharray', `${frac.toFixed(3)} 1`);
    const sp = el.querySelector('.pspark'); if (sp && f.getTotalLength) { const pt = f.getPointAtLength(f.getTotalLength() * frac); sp.setAttribute('cx', pt.x); sp.setAttribute('cy', pt.y); }
    if (c) { const n = String(Math.ceil(left / 1000)); if (c.textContent !== n) c.textContent = n; c.classList.toggle('red', left < 4000); }
    const pe = el.querySelector('.pwho em'); if (pe) pe.textContent = '+' + worth(v.li, left);   // the points burn down with the fuse
    el.querySelector('.pbomb')?.classList.toggle('shake', left < 4000);
  }, 120);
}

// ---------- phone ----------
let typed = '', typedFor = -1;
// The phone's view stays the same for the whole turn (Tom, 1 Dec: a view that changed every send made the phone redraw
// and blink), so the points countdown runs from when this phone first saw the turn.
let phoneTimer = 0, turnGot = 0;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = `<p class="muted">${v.score} points</p>`;
  if (v.phase === 'ready') h += `<p class="pkick">${esc(v.cat)}</p><h2>A to Z, one letter each</h2><p class="say">When the bomb comes to you, type something starting with the letter on the screen.</p>`;
  else if (v.phase === 'live' && v.done) h += `<p class="pkick">${esc(v.cat)}</p><h2 class="${v.survivor ? 'win' : ''}">${v.survivor ? 'Last one standing at your table! +' + SURVIVE : 'Your table is done'}</h2><p class="say">The other bomb is still going.</p>${ocHtml(v.oc)}`;
  else if (v.phase === 'live' && v.holding) {
    if (typedFor !== v.round) { typedFor = v.round; typed = ''; turnGot = Date.now(); }
    h += `<p class="pkick">${esc(v.cat)}</p><div class="pletter small">${v.letter}</div>
      <form id="pf" class="pform"><input id="pt" maxlength="30" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Starts with ${v.letter}…" value="${esc(typed)}"><button class="btn solvebig" type="submit">Hand it on ▶</button></form>
      ${v.reject ? `<p class="lose small">${esc(v.reject.why)}</p>` : ''}<p class="pptsline">Worth <b id="ppts">+${worth(v.li, v.liveLeft - (Date.now() - turnGot))}</b> right now. Faster is more.</p><p class="muted small">Next up: ${esc(v.next)}</p>`;
  } else if (v.phase === 'live') {
    h += `<p class="pkick">${esc(v.cat)}</p><div class="pletter small">${v.letter}</div><h2>${esc(v.holder)} has ${v.two ? `bomb ${v.k + 1}` : 'the bomb'}</h2>${v.alive ? `<p class="puntil ${v.until === 1 ? 'soon' : ''}">${v.until === 1 ? 'You\'re next! Get a word ready.' : v.until > 1 ? `<b>${v.until}</b> turns until it reaches you` : ''}</p>` : `<p class="say">You're out this round.${v.two ? ' You judge the words put to the room.' : ''}</p>${ocHtml(v.oc)}`}`;
    const up = v.canUp && v.last && !v.last.mine && !v.last.struck ? `<button class="btn ghost ${v.last.upped ? 'on' : ''}" data-up="${v.last.i}" ${v.last.upped ? 'disabled' : ''}>${v.last.upped ? '👍 Liked' : `👍 Nice one +${THUMB}`}</button>` : '';
    if (up && !v.last.free) h += `<div class="pnope"><span>“${esc(v.last.text)}”</span>${up}</div>`;
    if (v.last && !v.last.mine && (v.last.struck || v.last.free)) h += v.last.struck ? `<p class="lose small">“${esc(v.last.text)}” was struck.</p>` : `<div class="pnope"><span>“${esc(v.last.text)}”</span>${up}<button class="btn ghost ${v.last.noped ? 'on' : ''}" data-nope="${v.last.i}" ${v.last.noped ? 'disabled' : ''}>${v.last.noped ? '❌ Called out' : '❌ Doesn\'t fit'}</button></div><p class="pnopehow">Doesn't belong in the category? Call it out. If half the room agrees, it's crossed out and they lose those points.</p>`;
  } else if (v.phase === 'check' && v.check) {
    h += `<p class="pkick">${esc(v.cat)}</p>`;
    if (v.check.mine) h += `<div class="pcheckw"><small>You said</small><b>${esc(v.check.text)}</b></div><h2>The room is deciding…</h2><p class="say">If they say it doesn't fit, the bomb goes off and you're out this round.</p>`;
    else if (v.check.voted) h += `<div class="pcheckw"><small>${esc(v.check.name)} says</small><b>${esc(v.check.text)}</b></div><h2>${v.check.voted === 'yes' ? '✓ You said it fits' : '✗ You said it doesn\'t fit'}</h2><p class="say">Waiting for the others.</p>`;
    else h += `<div class="pcheckw"><small>${esc(v.check.name)} says</small><b>${esc(v.check.text)}</b></div><h2>Does it fit?</h2>${pick2([{ d: 'data-fit="1"', pic: 'tick', t: 'Fits', tone: 'good' }, { d: 'data-fit="0"', pic: 'cross', t: 'Doesn\'t fit', tone: 'bad' }])}`;
  } else if (v.phase === 'boom') h += `<h2 class="${v.out ? 'lose' : ''}">${v.out ? '💥 You\'re out this round' : '💥 Boom!'}</h2>${v.outWord ? `<p class="say">The room said “${esc(v.outWord)}” doesn't fit.</p>` : ''}${ocHtml(v.oc)}`;
  else if (v.phase === 'roundEnd') h += `<h2 class="${v.survivor ? 'win' : ''}">${v.survivor ? 'Last one standing! +' + SURVIVE : 'Round over'}</h2>${v.could ? `<p class="say">You went out on ${v.could.L}. ${v.could.w.map(w => `“${esc(w)}”`).join(' or ')} would have saved you.</p>` : ''}`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'You won!' : `You came #${v.place}`}</h2>`;
  el.innerHTML = h;
  clearInterval(phoneTimer);
  const pp = el.querySelector('#ppts');
  if (pp) phoneTimer = setInterval(() => { if (!pp.isConnected) return clearInterval(phoneTimer); pp.textContent = '+' + worth(v.li, v.liveLeft - (Date.now() - turnGot)); }, 200);
  if (v.holding) { try { navigator.vibrate?.([60, 40, 60]); } catch {} }
  ocBind(el, send);
  el.querySelectorAll('[data-fit]').forEach(b => (b.onclick = () => send({ type: 'fit', ok: b.dataset.fit === '1', k: v.check?.k || 0 })));
  el.querySelector('[data-up]')?.addEventListener('click', e => send({ type: 'thumb', i: +e.currentTarget.dataset.up, k: v.k || 0 }));
  el.querySelector('[data-nope]')?.addEventListener('click', e => send({ type: 'nope', i: +e.currentTarget.dataset.nope, k: v.k || 0 }));
  const inp = el.querySelector('#pt'), f = el.querySelector('#pf');
  if (inp) {
    inp.oninput = () => (typed = inp.value);
    if (document.activeElement !== inp) { try { inp.focus({ preventScroll: true }); } catch {} }
    f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; send({ type: 'answer', text: t }); };
  }
}

// A latecomer can take a seat mid-game (they join the next round).
export function addPlayer(s, p) { if (s.players.some(x => x.pid === p.pid)) return; s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.outs[p.pid] = 0; }

// On the TV only (js/tv.js calls it after every change): fetch the bank for the round's category, and when a round
// ends send the words that stood (typed by people, not struck). Not from test pages or localhost.
const sentRounds = new Set(), asked = new Set();
export function onTv(s, ctx) {
  const c = cat(s);
  for (const w of s.words || []) if (w.voted && !w.struck && c) keepLocal(c, w.text);
  if (!ctx?.wordsFn || ctx.local) return;
  if (c && !asked.has(c)) { asked.add(c); ctx.wordsFn({ action: 'list', cat: c }).then(r => { if (Array.isArray(r?.words)) BANK.set(c, new Set(r.words.map(normW))); }).catch(() => asked.delete(c)); }
  if (s.phase === 'roundEnd' && s.words?.length) {
    const key = `${s.cats.join(',')}|${s.r}`, doneCat = c;
    if (doneCat && !sentRounds.has(key)) {
      sentRounds.add(key);
      const words = s.words.filter(w => !w.struck && !String(w.pid).startsWith('bot-') && !/…$/.test(w.text)).map(w => w.text);
      if (words.length) ctx.wordsFn({ action: 'add', cat: doneCat, words }).catch(() => {});
    }
  }
}

// The highlight reel (js/reel.js): the word the room threw out, the best word, and the last one standing.
export function reelPicks(s) {
  const all = s.reel || [], top = (k, by) => all.filter(x => x.kind === k).sort(by)[0];
  return [top('no', (a, b) => b.got.length - a.got.length), top('word', (a, b) => b.pts - a.pts), top('last', (a, b) => b.n - a.n || b.out.length - a.out.length)].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => { const ask = CATEGORIES[x.c]; return x.kind === 'no' ? quote({ kick: 'The room was not having it', ask: `${ask}, letter ${x.L}`, text: x.text, by: [N(x.pid)], byLine: 'Tried by', crowd: x.got.map(N), mood: 'neutral', foot: 'Boom!' })
    : x.kind === 'word' ? quote({ kick: 'The best word of the game', ask: `${ask}, letter ${x.L}`, text: x.text[0].toUpperCase() + x.text.slice(1), by: [N(x.pid)], byLine: 'Called out by', foot: `${x.pts} points`, end: 'cheer' })
    : quote({ kick: 'Last one standing', ask, text: x.n ? `${x.n} word${x.n === 1 ? '' : 's'}, no boom` : 'Not a scratch', by: [N(x.pid)], byLine: 'Survived by', crowd: x.out.map(N), mood: 'sad', foot: 'Everyone else went boom', end: 'cheer' }); });
}
