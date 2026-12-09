// Doodle Bluff: everyone secretly draws a weird title. Then for each drawing, the others write fake titles,
// and everyone tries to pick the real one. Fool people with your fake to score.
import { askSpelling } from '../tidy.js';
import { esc } from '../ui.js';
import { winnerLine, winnerSay } from './say.js';
import { freshOrder } from './cards.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { isRude } from '../names.js';
import { svgFor, cleanStrokes, botDoodle, mountPad } from './sketch.js';
import { botArt } from './bot-art.js';

export const meta = {
  // "Show me a round" (9 Dec): the sample round, step by step on the real screens (see walkStart in js/tv.js).
  sample: [
    { text: "Here is how a round goes." },
    { phase: 'draw', text: "Your phone gives you a strange title. Draw it as well as you can." },
    { phase: 'fake', text: "For each drawing, everyone else writes a fake title that could be the real one." },
    { phase: 'pick', text: "Then pick the title you think is real." },
    { phase: 'reveal', stay: 3, text: "Score for finding the real title, and for every player your fake fools." },
  ],
  id: 'doodle',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
  name: 'Doodle Bluff',
  min: 3,
  max: 12,
  blurb: 'Draw a weird title, everyone fakes one. Find the real one.',
};

export const TITLES = [
  'A sad hot dog', 'Grandma\'s secret robot', 'The world\'s tallest sandwich', 'A cat who is late for work', 'Dinner with a dinosaur', 'A very nervous cloud',
  'The tooth fairy on vacation', 'A haunted bicycle', 'A snail winning a race', 'Breakfast on Mars', 'A wizard\'s messy bedroom', 'The angriest cupcake',
  'A shark learning to knit', 'A potato\'s birthday party', 'A dog\'s dream job', 'The moon eating cheese', 'A banana in disguise', 'A superhero who is afraid of mice',
  'A volcano taking a bath', 'Penguins at the beach', 'A tree with a secret', 'Spaghetti weather', 'A shy ghost', 'The last slice of pizza',
  'A frog king\'s crown', 'An alien\'s first pancake', 'A worm with big plans', 'The laziest dragon', 'A sock\'s great escape', 'A pirate\'s rubber duck',
  'A penguin at the beach', 'A robot learning to dance', 'The loneliest sock', 'A giraffe in an elevator', 'A ghost who is scared of people', 'Pizza delivery by dragon',
  'A cow on a skateboard', 'The world\'s worst haircut', 'A snowman on vacation', 'A pirate who gets seasick', 'An octopus playing the drums', 'A very fancy pigeon',
  'A T. rex making the bed', 'An alien\'s first day at school', 'A mermaid stuck in traffic', 'A bear ordering coffee', 'The slowest race car', 'A vampire at the dentist',
  'A cactus giving a hug', 'A fish walking a dog', 'A wedding for two spoons', 'A mountain with a cold', 'A sloth running late', 'A knight afraid of his horse',
  'A toaster in love', 'A squirrel robbing a bank', 'The moon wearing sunglasses', 'A duck doing taxes', 'A sandwich running away', 'A wizard stuck in a revolving door',
  'A zombie on a diet', 'A whale in a bathtub', 'A grumpy rainbow', 'A turtle with a jetpack', 'A scarecrow on a date', 'A bored frog king',
  'A yeti at a pool party', 'A lighthouse that is afraid of the dark', 'A unicorn stuck in a sweater', 'A chicken crossing the road, finally',
  'A dentist for sharks', 'The world\'s smallest giant', 'A sheep counting people', 'A haunted sandwich shop', 'A raccoon running for mayor', 'Two snowmen arguing', 'A kangaroo with too many groceries', 'The sun forgetting to rise', 'A robot\'s first sneeze', 'A mouse lifting an elephant', 'A spooky birthday cake', 'A camel at a water park', 'An owl who hates nights', 'A goldfish with big dreams', 'A dragon afraid of candles', 'A flamingo on roller skates', 'The slowest superhero', 'A pumpkin\'s bad day', 'A moose in a canoe', 'A lobster giving a haircut', 'A piano on a diet', 'An astronaut who lost the keys', 'A llama at a fancy dinner', 'A crab directing traffic', 'The tooth that got away', 'A hedgehog blowing up balloons', 'A castle made of waffles', 'A parrot keeping a secret', 'A walrus at the opera', 'A broom on its day off',
  // 6 Dec: deeper lists the host never reads aloud (no recording needed)
  'A penguin\'s first flight', 'The world\'s longest dog', 'A cloud with a job', 'A dragon at the dentist',
  'A cat\'s secret diary', 'The moon\'s day off', 'A giraffe in a small car', 'A pirate afraid of water',
  'The king of the pigeons', 'A snail\'s road trip', 'A bear who lost his honey', 'An elephant on a diet',
  'A robot\'s birthday wish', 'The last dinosaur\'s selfie', 'A ghost at a sleepover', 'A fish out of school',
  'The slowest roller coaster', 'A wizard\'s bad hair day', 'A cow\'s night out', 'An alien at the supermarket',
  'A very polite monster', 'A tree that wants to travel', 'The sun with a sunburn', 'A mouse\'s mansion',
  'A turtle in a hurry', 'A duck\'s detective agency', 'The world\'s scariest kitten', 'A knight\'s day at the spa',
  'A sandwich with a secret', 'A frog\'s opera debut', 'The tallest short person', 'A zombie\'s vegetable garden',
  'A unicorn\'s bad mood', 'A shark\'s birthday cake', 'A dog\'s driving lesson', 'A cactus at a balloon party',
  'The laziest bee', 'A snowman\'s summer plans', 'A dinosaur on a bicycle', 'The moon\'s secret twin',
  'A pancake\'s great escape', 'A monkey\'s business meeting', 'A pig\'s flying lesson', 'An owl\'s morning routine',
  'A whale\'s tiny umbrella', 'The king\'s missing pants', 'A vampire\'s beach day', 'A robot in love with a toaster',
  'A crab\'s dance class', 'A chicken\'s big idea', 'A mermaid\'s first shoes', 'The world\'s worst superhero',
  'A hamster\'s gym', 'A pumpkin running for president', 'A goat on a trampoline', 'A bat who is afraid of the dark',
  'A banana\'s bad day', 'An octopus at a shoe store', 'A penguin\'s hot tub', 'The cheese that got away',
  'A yeti\'s hair salon', 'A camel\'s ski trip', 'A lion\'s haircut', 'A spider\'s knitting club',
  'A fox\'s fancy dinner', 'A rabbit\'s magic show', 'A bear\'s ballet', 'A flamingo\'s wrong leg',
  'A walrus in a bow tie', 'A dragon\'s lemonade stand', 'A hippo on a diving board', 'A rooster who overslept',
  'An ant\'s moving day', 'A kangaroo\'s lost pocket', 'A llama\'s wedding', 'A squirrel\'s secret stash',
  'A rhino\'s tea party', 'A moose\'s first date', 'A seal\'s talent show', 'A pelican\'s lunch order',
  'A raccoon\'s midnight snack', 'A skunk\'s perfume shop', 'A porcupine\'s hug', 'A sloth\'s sprint',
  'A zebra\'s missing stripes', 'A koala\'s coffee break', 'A parrot\'s bad joke', 'A panda\'s cooking show',
  'A wolf\'s vegetarian dinner', 'A goldfish\'s road trip', 'A donkey\'s dance-off', 'A hedgehog\'s balloon shop',
  'A peacock\'s bad feather day', 'A jellyfish\'s handshake', 'A lobster\'s piano recital', 'A beaver\'s dream house',
  'A giraffe\'s scarf', 'An elephant hiding behind a lamp', 'A tiger\'s bubble bath', 'A crocodile at the dentist',
  'The world\'s fanciest worm', 'A snowman\'s sunglasses', 'A scarecrow\'s best friend', 'A wizard\'s pet rock',
  'A giant\'s tiny teacup', 'A fairy\'s traffic ticket', 'A troll\'s beauty contest', 'A dragon\'s allergy',
  'A knight\'s lunchbox', 'A princess\'s skateboard', 'A king\'s bad joke', 'A queen\'s secret hobby',
  'A pirate\'s garden', 'A ninja\'s noisy shoes', 'A cowboy\'s rocking horse', 'An astronaut\'s lost sock',
  'A clown\'s serious day', 'A chef\'s worst soup', 'A detective\'s missing hat', 'A doctor\'s cold hands',
  'A teacher\'s summer', 'A farmer\'s flying cow', 'A firefighter\'s cat problem', 'A mail carrier\'s dog problem',
  'A dentist\'s candy drawer', 'A magician\'s mistake', 'A lifeguard in the desert', 'A plumber\'s bathtub boat',
  'A baker\'s giant donut', 'A painter\'s messy cat', 'A robot\'s day at the beach', 'A robot chef\'s first egg',
  'A robot\'s pet dog', 'An alien\'s road map', 'An alien\'s bad haircut', 'An alien\'s pet human',
  'A UFO in a car wash', 'A rocket made of cheese', 'A planet with a hat', 'A star that fell asleep',
  'A comet\'s bad landing', 'The Moon\'s new neighbor', 'Mars on a Monday', 'A cloud\'s bad mood',
  'A rainbow\'s missing color', 'A thunderstorm\'s apology', 'A tornado\'s dance lesson', 'A volcano\'s birthday candle',
  'An iceberg\'s vacation', 'A mountain\'s hat', 'A river that got lost', 'An island for one',
  'A desert\'s swimming pool', 'A forest at a rock concert', 'The ocean\'s lost and found', 'A haunted refrigerator',
  'A haunted bouncy castle', 'A ghost\'s laundry day', 'A skeleton\'s dance party', 'A mummy\'s bandage sale',
  'A witch\'s flat broom', 'A monster under a bunk bed', 'A werewolf\'s haircut', 'A vampire\'s garlic bread',
  'A zombie\'s morning jog', 'A pumpkin\'s dream', 'Breakfast for a giant', 'Lunch on the Moon',
  'Dinner under the sea', 'A sandwich the size of a house', 'The pizza that ate Tuesday', 'A taco\'s wedding',
  'Spaghetti in space', 'A hot dog\'s vacation', 'An ice cream cone\'s worst fear', 'A cookie\'s last stand',
  'A donut\'s exercise plan', 'A pickle\'s big speech', 'A potato\'s makeover', 'Soup with a secret ingredient',
  'The egg that wouldn\'t crack', 'A grape\'s adventure', 'A carrot\'s disguise', 'The world\'s angriest onion',
  'A cupcake\'s bodyguard', 'A waffle\'s love story', 'A bus full of ducks', 'A train that is afraid of tunnels',
  'A car with feet', 'A bike built for ten', 'A boat in a bathtub', 'A plane made of pillows',
  'A skateboard for an elephant', 'A submarine with windows open', 'A hot air balloon\'s diet', 'An elevator to nowhere',
  'A chair with opinions', 'A lamp that hates light', 'A clock that is always late', 'A couch eating its owner',
  'A bed that won\'t let go', 'A door with a secret', 'A mirror that lies', 'A phone that calls itself',
  'A vacuum with stage fright', 'A sock\'s reunion',
];
// After the clock runs out on these screens the TV waits for the remote to tap Next (js/tv.js HOLD), up to 20 s.
export const HOLD = ['reveal'];
export const REV = '2026-12-08-curator';   // the artist bets and picks a Curator's pick while the others pick
// Points (8 Dec decisions): finding the real title, each player your fake fools, the artist per finder, the artist's
// bet on the fake that fools the most, and the Curator's pick (the artist's favourite fake, shown last).
export const PTS = { truth: 300, fooled: 200, artist: 100, bet: 250, curator: 100 };
export const TIMES = { draw: 75000, fake: 45000, pick: 30000, reveal: 9000 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = t => String(t || '').toLowerCase().replace(/^(a|an|the)\s+/, '').replace(/[^a-z0-9]/g, '');
export function cleanTitle(t) {
  const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 45);
  if (x.length < 2) return { ok: false, why: 'Write a title.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: x };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const fo = freshOrder(TITLES.length, prev, players.length, rnd), titles = fo.order;   // titles don't come back until most have been drawn on this TV
  return {
    game: 'doodle', seenIdx: fo.seenIdx, maxShows: opts.short ? 4 : 99,   // every drawing is shown (C111: two never came up at 11-12 players)
    players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    art: Object.fromEntries(players.map((p, i) => [p.pid, { title: TITLES[titles[i % titles.length]], strokes: null }])), drafts: {},
    order: [], k: 0, fakes: {}, picks: {}, options: [], result: null, phase: 'draw', deadline: Date.now() + TIMES.draw,
  };
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const artist = s => s.order[s.k];
const others = s => s.players.filter(p => p.pid !== artist(s)).map(p => p.pid);
const allIn = s => others(s).every(x => s.picks[x] || s.lucky.includes(x)) && artistDone(s);
// After the real title: the Curator's pick, then the artist's bet, each with its own beat.
export const extraMs = r => (r?.cur ? 1600 : 0) + (r?.bet ? 1600 : 0);

function startShows(s, now, rnd) {
  s.players.forEach(p => { if (!s.art[p.pid].strokes) s.art[p.pid].strokes = s.drafts[p.pid] || []; });
  s.order = shuffle(s.players.map(p => p.pid).filter(pid => s.art[pid].strokes.length), rnd).slice(0, s.maxShows);
  s.k = 0;
  if (!s.order.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  toFake(s, now);
}
function toFake(s, now) { s.fakes = {}; s.picks = {}; s.options = []; s.result = null; s.bet = null; s.curator = null; s.phase = 'fake'; s.round++; s.deadline = now + TIMES.fake; }
function toPick(s, now, rnd) {
  const real = s.art[artist(s)].title;
  const seen = new Set([norm(real)]);
  s.lucky = [];
  const opts = [{ id: 'real', text: real, by: null }];
  for (const [pid, text] of Object.entries(s.fakes)) {
    if (norm(text) === norm(real)) { s.lucky.push(pid); continue; }   // guessed the real title! (+500 with the reveal)
    if (seen.has(norm(text))) { opts.find(o => norm(o.text) === norm(text))?.also?.push(pid); continue; }
    seen.add(norm(text)); opts.push({ id: pid, text, by: pid, also: [] });
  }
  s.options = shuffle(opts, rnd);
  s.phase = 'pick'; s.round++; s.deadline = now + TIMES.pick;
}
const fakeOpts = s => s.options.filter(o => o.id !== 'real');
const authors = o => [o.by, ...(o.also || [])];
const artistDone = s => !fakeOpts(s).length || (s.bet && s.curator);
function reveal(s, now) {
  const a = artist(s), before = { ...s.scores };
  (s.lucky || []).forEach(pid => (s.scores[pid] += PTS.truth));   // wrote the exact title: lands with the reveal, not mid-vote (8 Dec)
  const right = Object.entries(s.picks).filter(([, id]) => id === 'real').map(([pid]) => pid);
  right.forEach(pid => (s.scores[pid] += PTS.truth));
  s.scores[a] += PTS.artist * right.length;
  const fooled = {}, count = {};
  Object.entries(s.picks).forEach(([pid, id]) => { if (id !== 'real') { const o = s.options.find(x => x.id === id); count[id] = (count[id] || 0) + 1; authors(o).forEach(f => { s.scores[f] += PTS.fooled; fooled[f] = (fooled[f] || 0) + 1; }); } });
  // The artist's bet: right if their fake fooled the most (ties count), and it fooled someone.
  const most = Math.max(0, ...Object.values(count)), betO = s.options.find(o => o.id === s.bet && o.id !== 'real');
  const bet = betO ? { text: betO.text, right: most > 0 && count[betO.id] === most } : null;
  if (bet?.right) s.scores[a] += PTS.bet;
  const curO = s.options.find(o => o.id === s.curator && o.id !== 'real');
  const cur = curO ? { text: curO.text, by: authors(curO).map(p => nameOf(s, p)), pids: authors(curO) } : null;
  if (cur) cur.pids.forEach(p => (s.scores[p] += PTS.curator));
  s.result = { right: right.map(p => nameOf(s, p)), fooled, picks: { ...s.picks }, before, bet, cur };
  audMark(s, 'd' + s.k, s.options.findIndex(o => o.id === 'real'));
  // The TV plays the reveal in beats (see beats()); scores and phones only show the outcome once it has finished.
  s.settled = false; s.settleAt = now + beats(revealOptions(s)).total + extraMs(s.result);
  s.phase = 'reveal'; s.round++; s.deadline = s.settleAt + TIMES.reveal;
}
function next(s, now) {
  s.k++;
  if (s.k >= s.order.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  toFake(s, now);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.scores.hasOwnProperty(pid)) return s;
  if (s.phase === 'draw' && !s.art[pid].strokes) {
    if (a.type === 'draft') s.drafts[pid] = cleanStrokes(a.strokes);
    if (a.type === 'draw') { s.art[pid].strokes = cleanStrokes(a.strokes); if (s.players.every(p => s.art[p.pid].strokes)) startShows(s, now, rnd); }
  } else if (s.phase === 'fake' && pid !== artist(s) && a.type === 'fake' && !s.fakes[pid]) {
    const r = cleanTitle(a.text);
    if (!r.ok) return s;
    s.fakes[pid] = r.text;
    if (others(s).every(o => s.fakes[o])) toPick(s, now, rnd);
  } else if (s.phase === 'pick' && pid !== artist(s) && a.type === 'pick') {
    const o = s.options[+a.id];
    if (!o || o.by === pid || o.also?.includes(pid)) return s;
    s.picks[pid] = o.id;
    if (allIn(s)) reveal(s, now);
  } else if (s.phase === 'pick' && pid === artist(s) && (a.type === 'bet' || a.type === 'cur')) {
    // The artist, while the others pick: which fake will fool the most (+250), then their favourite (Curator's pick).
    const o = s.options[+a.id];
    if (!o || o.id === 'real') return s;
    if (a.type === 'bet' && !s.bet) s.bet = o.id;
    if (a.type === 'cur' && s.bet && !s.curator) s.curator = o.id;
    if (allIn(s)) reveal(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'draw') startShows(s, now, rnd);
  else if (s.phase === 'fake') toPick(s, now, rnd);
  else if (s.phase === 'pick') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'reveal' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }   // the reveal has played: scores and phones catch up
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const rot = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every time
export function narration(s) {
  if (s.phase === 'draw') return 'Welcome to Doodle Bluff! Draw the title on your phone. Keep it secret!';
  if (s.phase === 'fake') return `${s.k === 0 ? 'Here is the first masterpiece. ' : ''}${rot(["What's this drawing called? Write a fake title to fool everyone.", 'Next drawing. Give it a fake title.', 'What on earth is this one? Write a title that could be real.', 'Another masterpiece. Make up a title for it.'], s.k)}`;
  if (s.phase === 'pick') return rot(['Which one is the real title?', 'One of these is the real title. Which one?', 'Find the real title.', 'Pick the real one. Do not get fooled.'], s.k);
  if (s.phase === 'reveal') return rot(["Let's see who got fooled.", 'Here come the votes.', 'Who fell for a fake?', 'And the real title is coming up.'], s.k);   // no title here: the reveal plays out on screen; saying the title here would give it away
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');   // a line with a name is never recorded
  return '';
}
export function cue(s) {
  if (s.phase === 'draw') return { sound: 'join', wait: 700, title: 'Doodle Bluff', sub: 'Draw your secret title' };
  if (s.phase === 'fake') return { sound: 'vote', wait: 400 };
  if (s.phase === 'pick') return { sound: 'vote', wait: 300 };
  if (s.phase === 'reveal') return s.settled ? null : { sound: 'drumroll', wait: 0 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'draw' && !v.done) return { type: 'draw', strokes: botArt(v.title, rnd) || botDoodle(rnd) };
  if (v.phase === 'fake' && !v.mine && !v.sent) return { type: 'fake', text: TITLES[Math.floor(rnd() * TITLES.length)] };
  if (v.phase === 'pick' && v.mine && v.fakes?.length && (v.bet == null || v.cur == null)) { const o = v.fakes[Math.floor(rnd() * v.fakes.length)]; return { type: v.bet == null ? 'bet' : 'cur', id: o.id }; }
  if (v.phase === 'pick' && !v.mine && !v.picked) { const ok = v.options.filter(o => !o.own); const o = ok[Math.floor(rnd() * ok.length)]; return o ? { type: 'pick', id: o.id } : null; }
  return null;
}

// The reveal, option by option: fakes that fooled someone first (fewest picks first), the real title last.
// For each: the people who picked it pop in one at a time, then the stamp. Times are ms from the start of the reveal.
const revealOptions = s => s.options.map(o => ({ text: o.text, real: o.id === 'real', cur: o.id === s.curator, by: o.by ? [o.by, ...(o.also || [])].map(p => nameOf(s, p)) : [], pickers: Object.entries(s.result.picks).filter(([, id]) => id === o.id).map(([p]) => nameOf(s, p)) }));
export const PAGE = 6;   // a full room shows the titles six at a time so each stays big enough to read from the couch
export function beats(options) {
  const order = options.map((o, i) => i).filter(i => options[i].real || options[i].pickers.length).sort((a, b) => options[a].real - options[b].real || options[a].pickers.length - options[b].pickers.length);
  let t = 900; const at = {};
  if (options.length > PAGE) {
    // Pages: fakes nobody fell for go first (a quick stamp each), then the fakes that fooled people, the real title last.
    const seq = [...options.map((o, i) => i).filter(i => !order.includes(i)), ...order];
    const per = Math.ceil(seq.length / Math.ceil(seq.length / PAGE)), pages = [];
    for (let k = 0; k < seq.length; k += per) pages.push(seq.slice(k, k + per));
    const pin = [];
    pages.forEach((pg, p) => {
      if (p) t += 600;   // the page turns
      pin.push(p ? t - 500 : 0);
      for (const i of pg) {
        const n = options[i].pickers.length;
        if (!n && !options[i].real) { at[i] = { start: t, gap: 0, stamp: t + 350 }; t += 650; continue; }
        const gap = Math.min(380, 2000 / Math.max(1, n)); at[i] = { start: t, gap, stamp: t + 500 + n * gap + 800 }; t = at[i].stamp + 1500;
      }
    });
    return { at, order, total: t + 400, pages, pin };
  }
  for (const i of order) { const n = options[i].pickers.length, gap = Math.min(380, 2000 / Math.max(1, n)); at[i] = { start: t, gap, stamp: t + 500 + n * gap + 800 }; t = at[i].stamp + 1500; }
  const last = at[order[order.length - 1]].stamp;
  options.forEach((o, i) => { if (!at[i]) at[i] = { start: last, gap: 0, stamp: last + 300 }; });
  return { at, order, total: t + 400 };
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (s.phase === 'draw') { v.done = s.players.filter(p => s.art[p.pid].strokes).map(p => p.name); v.waiting = s.players.filter(p => !s.art[p.pid].strokes).map(p => p.name); }
  if (['fake', 'pick', 'reveal'].includes(s.phase)) { v.strokes = s.art[artist(s)].strokes; v.k = s.k + 1; v.of = s.order.length; v.n = Object.keys(s.phase === 'fake' ? s.fakes : s.picks).length; v.total = others(s).length; }
  if (s.phase === 'pick') v.options = s.options.map(o => o.text);
  if (s.phase === 'reveal') {
    v.artist = nameOf(s, artist(s)); v.title = s.art[artist(s)].title;
    v.options = revealOptions(s); v.settled = !!s.settled; v.artistGain = PTS.artist * s.result.right.length; v.bet = s.result.bet; v.cur = s.result.cur && { text: s.result.cur.text, by: s.result.cur.by };
    if (!s.settled) v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.result.before[p.pid] })).sort((a, b) => b.score - a.score);
    v.lucky = s.lucky.map(p => nameOf(s, p));
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.scores.hasOwnProperty(pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, score: s.scores[pid] };
  if (s.phase === 'draw') { v.done = !!s.art[pid].strokes; if (!v.done) v.title = s.art[pid].title; }
  if (['fake', 'pick', 'reveal'].includes(s.phase)) v.mine = artist(s) === pid;
  if (s.phase === 'fake') v.sent = !!s.fakes[pid];
  if (s.phase === 'pick' && v.mine) { v.fakes = s.options.map((o, i) => ({ id: i, text: o.text, real: o.id === 'real' })).filter(o => !o.real).map(({ id, text }) => ({ id, text })); v.bet = s.bet ? s.options.findIndex(o => o.id === s.bet) : null; v.cur = s.curator ? s.options.findIndex(o => o.id === s.curator) : null; }
  if (s.phase === 'pick' && !v.mine) { v.lucky = s.lucky.includes(pid); v.picked = s.picks[pid] ? s.options.findIndex(o => o.id === s.picks[pid]) : null; v.options = s.options.map((o, i) => ({ id: i, text: o.text, own: o.by === pid || !!o.also?.includes(pid) })); }
  if (s.phase === 'reveal') { v.settled = !!s.settled; if (!s.settled) return v; v.title = s.art[artist(s)].title; v.right = s.result.picks[pid] === 'real'; v.fooled = s.result.fooled[pid] || 0; v.curated = !!s.result.cur?.pids.includes(pid); if (v.mine) { v.bet = s.result.bet; v.finders = s.result.right.length; } }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.of = r.length; v.winner = winnerLine(r); }
  return v;
}

let shownKey = '', revealKey = '', revealAt = 0, revealTimers = [], fooledTurn = 0;
const FOOLED_SOUNDS = ['laugh', 'gasp', 'laugh', 'groan'];   // no slide-whistle sting (Tom, 3 Dec: he liked the laugh, not the whistle)
export function renderTV(v, el) {
  const key = ['fake', 'pick', 'reveal'].includes(v.phase) ? 'd' + v.k : '';
  const replay = v.phase === 'fake' && key !== shownKey;
  if (v.phase === 'fake' || !key) shownKey = key;
  document.body.classList.toggle('day', v.phase === 'reveal' || v.phase === 'over');
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'draw') h = `<h2>Draw your secret title</h2><p class="say">Everyone has a different weird title. Draw it as well as you can. No words!</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p><div class="roster">${v.done.map(n => `<div class="chip skdone">✓ ${esc(n)}</div>`).join('')}${v.waiting.map(n => `<div class="chip">✏️ ${esc(n)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Move on</button><div class="how"><h3>How to play</h3><ol><li>Draw your secret title.</li><li>For each drawing, everyone else writes a fake title.</li><li>Then pick which title is real: +300.</li><li>Every player your fake fools: +200. Your drawing: +100 for each finder.</li><li>The artist bets which fake fools the most (+250) and picks a favourite, the Curator's pick (+100).</li></ol></div>`;
  if (['fake', 'pick', 'reveal'].includes(v.phase)) {
    const art = `<div class="dbart">${svgFor(v.strokes, '', replay)}</div>`;
    let side = '';
    if (v.phase === 'fake') side = `<h2>What's this called?</h2><p class="say">Write a fake title on your phone that sounds real.</p><div class="meter"><span style="width:${(100 * v.n) / v.total}%"></span></div><p class="muted">${v.n} of ${v.total} <span class="clock">${v.left}</span></p><button class="btn ghost" data-host="next">Show the titles</button>`;
    if (v.phase === 'pick') side = `<h2>Which is real?</h2><div class="dbopts">${v.options.map((o, i) => `<div class="dbopt" style="animation-delay:${i * 0.08}s">${esc(o)}</div>`).join('')}</div><p class="muted">Pick on your phone <span class="clock">${v.left}</span></p>`;
    if (v.phase === 'reveal') {
      const rk = 'r' + v.k, first = rk !== revealKey;
      if (first) { revealKey = rk; revealAt = Date.now(); revealTimers.forEach(clearTimeout); revealTimers = []; }
      const el = Date.now() - revealAt, b = beats(v.options);   // a redraw part-way through picks up where the reveal is
      const card = (o, i) => { const a = b.at[i], pts = o.real ? (o.pickers.length ? PTS.truth : 0) : PTS.fooled * o.pickers.length; return `<div class="dbopt beat ${o.real ? 'real' : ''}" style="--stamp:${a.stamp - el}ms;--on:${a.start - el}ms;--off:${a.stamp + 1300 - el}ms">${esc(o.text)}${o.pickers.length ? `<span class="dbpick">${o.pickers.map((n, k) => `<i class="sfmini fa-slam dbslam" style="animation-delay:${a.start + 500 + k * a.gap - el}ms" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('')}</span>` : ''}<small class="dbtag">${o.real ? 'THE REAL TITLE' : `Fake by ${o.by.map(esc).join(' & ')}`}${pts ? `<b>+${pts.toLocaleString()}${o.real && o.pickers.length > 1 ? ' each' : ''}</b>` : ''}</small></div>`; };
      const list = b.pages ? `<div class="dbpages">${b.pages.map((pg, p) => `<div class="dbopts dbpage" style="--pin:${b.pin[p] - el}ms;--pout:${p < b.pages.length - 1 ? b.pin[p + 1] - el + 'ms' : '9999s'}">${pg.map(i => card(v.options[i], i)).join('')}<p class="dbpgno">${p + 1} of ${b.pages.length}</p></div>`).join('')}</div>` : `<div class="dbopts">${v.options.map(card).join('')}</div>`;
      const t0 = b.total - 400, tc = t0 + 200, tb = tc + (v.cur ? 1600 : 0);
      const curLine = v.cur ? `<p class="dbartist dbcur" style="animation-delay:${tc - el}ms">🖼️ Curator's pick: “${esc(v.cur.text)}” by ${v.cur.by.map(esc).join(' & ')} <b>+${PTS.curator}</b></p>` : '';
      const betLine = v.bet ? `<p class="dbartist dbbet" style="animation-delay:${tb - el}ms">${esc(v.artist)} bet “${esc(v.bet.text)}” would fool the most: ${v.bet.right ? `right! <b>+${PTS.bet}</b>` : 'not this time.'}</p>` : '';
      side = `<p class="cat">by ${esc(v.artist)}</p>${list}${v.artistGain ? `<p class="dbartist" style="animation-delay:${b.total - 900 - el}ms">${esc(v.artist)}'s drawing earns <b>+${v.artistGain.toLocaleString()}</b></p>` : ''}${curLine}${betLine}${v.lucky.length ? `<p class="win">${v.lucky.map(esc).join(', ')} guessed the exact title!</p>` : ''}<button class="btn" data-host="next">Next drawing</button>`;
      if (first) import('../sfx.js').then(m => {
        const at = (ms, fn) => revealTimers.push(setTimeout(fn, ms));
        b.order.forEach(i => { const o = v.options[i], a = b.at[i];
          o.pickers.forEach((_, k) => at(a.start + 500 + k * a.gap, () => m.play('pop')));
          at(a.stamp, () => m.play('stamp'));
          if (o.real) { at(a.stamp + 250, () => m.play(o.pickers.length ? 'win' : 'groan')); if (o.pickers.length) at(a.stamp + 700, () => m.play('cheer')); }
          else at(a.stamp + 250, () => m.play(FOOLED_SOUNDS[fooledTurn++ % FOOLED_SOUNDS.length]));
          if (o.pickers.length) at(a.stamp + 900, () => m.play('points'));
        });
        if (v.cur) { at(tc, () => m.play('stamp')); at(tc + 400, () => m.play('points')); }
        if (v.bet) at(tb + 200, () => m.play(v.bet.right ? 'points' : 'groan'));
      }).catch(() => {});
    }
    h = `<p class="cat">Drawing ${v.k} of ${v.of}</p><div class="dbrow">${art}<div>${side}</div></div>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

let draft = { round: -1, text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (v.phase === 'draw' && !v.done) { mountPad(el, 'doodle:' + v.title, `<p class="muted">Draw this (shh!):</p><p class="tq small skwhat">${esc(v.title)}</p>`, send); return; }
  let h = `<p class="muted">${v.score.toLocaleString()} points</p>`;
  if (v.phase === 'draw') h += '<h2>Nice art!</h2><p class="say">Waiting for the other artists…</p>';
  else if (v.mine && v.phase === 'pick' && v.fakes?.length && v.bet == null) h += `<h2>Which fake will fool the most?</h2><p class="muted">Right = +${PTS.bet}</p><div class="opts">${v.fakes.map(o => `<button class="opt" data-bet="${o.id}">${esc(o.text)}</button>`).join('')}</div>`;
  else if (v.mine && v.phase === 'pick' && v.fakes?.length && v.cur == null) h += `<h2>Your favourite fake?</h2><p class="muted">The Curator's pick: shown last, +${PTS.curator} to whoever wrote it.</p><div class="opts">${v.fakes.map(o => `<button class="opt" data-cur="${o.id}">${esc(o.text)}</button>`).join('')}</div>`;
  else if (v.mine && v.phase === 'fake') h += '<h2>That\'s your drawing!</h2><p class="say">They are writing fake titles. Soon you bet which fake fools the most.</p>';
  else if (v.mine && v.phase !== 'reveal') h += '<h2>That\'s your drawing!</h2><p class="say">Watch them guess on the TV.</p>';
  else if (v.phase === 'fake' && v.sent) h += '<h2>Sent!</h2>';
  else if (v.phase === 'fake') { if (draft.round !== v.round) draft = { round: v.round, text: '' }; h += `<h2>Write a fake title</h2><p class="muted">Look at the TV. Make it sound like the real one!</p><form id="dbf"><input id="dbt" maxlength="45" autocomplete="off" value="${esc(draft.text)}" placeholder="A very nervous…"><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form>`; }
  else if (v.phase === 'pick' && v.lucky) h += '<h2>You wrote the real title! +300</h2><p class="say">Sit this one out.</p>';
  else if (v.phase === 'pick') h += `<h2>Which is the real title?</h2><div class="opts">${v.options.map(o => `<button class="opt ${v.picked === o.id ? 'on' : ''}" ${o.own ? 'disabled' : `data-o="${o.id}"`}>${esc(o.text)}${o.own ? ' <small class="muted">(yours)</small>' : ''}</button>`).join('')}</div>`;
  else if (v.phase === 'reveal' && !v.settled) h += '<h2>Watch the TV…</h2><p class="say">Who fooled who?</p>';
  else if (v.phase === 'reveal' && v.mine) h += `<h2 class="${v.bet?.right ? 'win' : ''}">Your drawing!</h2><p class="say">${v.finders ? `${v.finders} found it: +${v.finders * PTS.artist}. ` : ''}${v.bet ? (v.bet.right ? `Your bet was right! +${PTS.bet}` : 'Your bet missed.') : ''}</p>`;
  else if (v.phase === 'reveal') h += `<h2 class="${v.right ? 'win' : ''}">${v.right ? `You found it! +${PTS.truth}` : 'Fooled!'}</h2><p class="say">Real title: <b>${esc(v.title)}</b>${v.fooled ? `. You fooled ${v.fooled}! +${v.fooled * PTS.fooled}` : ''}${v.curated ? `. Curator's pick! +${PTS.curator}` : ''}</p>`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came ${v.place}${v.tied ? ' (tied)' : ''} of ${v.of}`}</h2>`;
  el.innerHTML = h;
  const f = el.querySelector('#dbf');
  if (f) { const inp = f.querySelector('#dbt'); inp.oninput = () => (draft.text = inp.value); f.onsubmit = e => { e.preventDefault(); const r = cleanTitle(inp.value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; send({ type: 'fake', text: t }); }); }; }
  el.querySelectorAll('[data-o]').forEach(b => (b.onclick = () => send({ type: 'pick', id: +b.dataset.o })));
  el.querySelectorAll('[data-bet]').forEach(b => (b.onclick = () => send({ type: 'bet', id: +b.dataset.bet })));
  el.querySelectorAll('[data-cur]').forEach(b => (b.onclick = () => send({ type: 'cur', id: +b.dataset.cur })));
}

// The audience (5 Dec): people beyond the player limit pick the real title too and keep their own count.
export function audienceView(s, pid) { return (s.phase === 'pick' || (s.phase === 'reveal' && s.settled !== false)) && s.options?.length ? audQuiz(s, 'd' + s.k, pid, 'What is the real title?', s.options.map(o => o.text), s.phase === 'pick') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'pick' && a?.type === 'aud' && s.options[Number(a.pick)]) audPick(s, 'd' + s.k, pid, a.pick); }
export function audienceTv(s) { return s.phase === 'reveal' ? audQuizLine(s, 'd' + s.k) : s.phase === 'pick' ? `Audience: pick the real title on your phones${audCount(s, 'd' + s.k) ? ` (${audCount(s, 'd' + s.k)} in)` : ''}` : ''; }
