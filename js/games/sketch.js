// Sketch Telephone: everyone writes something weird, the next person draws it, the next guesses the drawing,
// the next draws that guess... Then the TV replays every chain so you can see how it fell apart.
import { TITLES } from './doodle-titles.js';
import { askSpelling } from '../tidy.js';
import { esc, payCard } from '../ui.js';
import { at, face, kicker } from '../reel.js';
import { isRude } from '../names.js';
import { botArt } from './bot-art.js';
import { winnerLine, winnerSay } from './say.js';
import { nextOf } from './cards.js';

export const meta = {
  id: 'sketch',
  name: 'Sketch Telephone',
  min: 4,   // Tom, 5 Dec: better with at least 4
  max: 12,
  blurb: 'Draw, guess, redraw. Watch the message fall apart.',
  noBots: true,   // Tom, 8 Dec (C106): bots draw badly, so no "Add a bot" on this game's screen (tests still can, with ?local)
};

const OWN = [
  'A cat in a tuxedo', 'A snowman at the beach', 'A dog driving a car', 'A dragon eating spaghetti', 'Grandma on a skateboard', 'A shark at the dentist',
  'A haunted toaster', 'A cowboy riding a chicken', 'A robot falling in love', 'Pizza in outer space', 'A giraffe in a tiny car', 'A wizard doing laundry',
  'A penguin on vacation', 'A volcano sneezing', 'An octopus playing drums', 'A banana with a mustache', 'A pirate afraid of water', 'A cloud raining tacos',
  'A superhero stuck in traffic', 'A frog at a job interview', 'A ghost taking a selfie', 'A horse eating ice cream', 'The moon wearing sunglasses', 'A tree doing yoga',
  'A bear in a bubble bath', 'A worm with a jetpack', 'A cactus giving hugs', 'A knight fighting a vacuum', 'A sandwich running a marathon', 'An alien at a birthday party',
  'A snail in a race', 'A pig in a fancy hat', 'A burrito on a roller coaster', 'A mermaid at the gym', 'A dinosaur at the library', 'A monkey flying a plane',
  'A cow on the moon', 'A queen eating a hot dog', 'A spider knitting a sweater', 'A duck in a thunderstorm', 'A lighthouse at a party', 'A hamster lifting weights',
  'A cupcake with angry eyes', 'A whale in a bathtub', 'A sleepy sun', 'A chicken crossing a river', 'A unicorn stuck in a tree', 'A pumpkin with braces',
  'A fish riding a bicycle', 'A vampire at the beach', 'A baby running a meeting', 'A potato on a throne', 'A tornado of socks', 'A bee wearing boots',
  'A crocodile brushing its teeth', 'A rocket made of cheese', 'A cat stuck in a box', 'A mummy at the spa', 'A turtle in a hurry', 'A broccoli superhero',
  'A llama in a limousine', 'A dragon at the dentist', 'A squirrel on a surfboard', 'A ghost eating spaghetti', 'A penguin delivering pizza', 'A robot walking a dog', 'A flamingo playing soccer', 'A hot dog at the gym', 'A dinosaur on roller skates', 'A wizard at the grocery store', 'A cat conducting an orchestra', 'A shark in a swimming pool', 'A cow doing ballet', 'A snowman in a sauna', 'A raccoon in a business suit', 'A pirate at a water park', 'An owl drinking coffee', 'A moose on a trampoline', 'A zombie mowing the lawn', 'A goat on a rooftop', 'A crab getting a manicure', 'A bear at a picnic', 'A kangaroo boxing a pillow', 'A taco with sunglasses', 'A walrus on a waterslide', 'A mouse riding an elephant', 'A knight on a pogo stick', 'A parrot on a pirate\'s hat', 'An astronaut walking a cat', 'A camel in the snow',
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  'A snail delivering the mail', 'A bear stuck in a phone booth', 'A cow in a hammock', 'A shoe with a family living in it',
  'A giraffe wearing six scarves', 'A shark selling ice cream', 'A chicken lifting a car', 'A robot watering flowers', 'A ghost riding a unicycle',
  'A penguin in a cowboy hat', 'A knight ordering a pizza', 'A pig jumping rope', 'A pirate baking cupcakes', 'An octopus washing dishes',
  'A frog on a throne', 'A spider playing the guitar', 'An elephant on a tiny stool', 'A crab building a sandcastle', 'A wizard on roller skates',
  'A squirrel with a shopping cart', 'A fish wearing headphones', 'A dragon roasting marshmallows', 'A cactus in a wedding dress',
  'A moose stuck in a doorway', 'A turtle racing a rocket', 'A cat driving a fire truck', 'An owl reading a newspaper',
  'A snowman eating a hot pepper', 'A pancake falling from the sky', 'A monkey painting a portrait', 'A caterpillar buying shoes',
  'A dinosaur blowing out candles', 'A sheep knitting a sweater', 'A bee landing a plane', 'A duck in a rain hat', 'A hippo on a seesaw',
  'A mermaid riding a motorcycle', 'An astronaut planting a tree', 'A clown at a bus stop', 'A zebra in a barbershop chair',
  'A kangaroo delivering a baby carriage', 'A skeleton walking a dog', 'A banana slipping on a person', 'A hot dog driving a race car',
  'A vampire eating a snow cone', 'A whale balancing on a ball', 'A mouse with a giant key', 'A flamingo with an umbrella',
  'A rabbit pulling a man out of a hat', 'A burglar stealing a birthday cake', 'A chef chasing a lobster', 'A yeti in flip-flops',
  'A princess fixing a car', 'A rooster with an alarm clock', 'A camel drinking from a straw', 'A goat eating a map', 'A superhero ironing a cape',
  'A troll at a tollbooth', 'A cloud with an umbrella', 'A king in a kiddie pool', 'A pumpkin riding a skateboard', 'A parrot at a microphone',
  'A worm in a top hat', 'A scarecrow feeding birds', 'A hedgehog in a bubble', 'An egg on a diving board', 'A carrot running from a rabbit',
  'Two ducks playing chess', 'A llama on a ski lift', 'A baby lifting a barbell', 'A dog as a school principal', 'A cat chasing a dog',
  'A walrus with a toothbrush', 'A panda on a swing', 'A fox in a sleeping bag', 'A house with legs', 'A tree holding a birdcage',
  'A volcano with a party hat', 'A star falling into a bucket', 'A cookie jumping into milk', 'A lightbulb at the beach', 'A teapot with a mustache',
  'A sock puppet giving a speech', 'A sandwich in a bathtub', 'A toaster launching a rocket', 'A spoon fighting a fork', 'A piano with teeth',
  'A lawn mower cutting hair', 'A mailbox eating a letter', 'A bus shaped like a banana', 'A bicycle with square wheels',
  'A boat on top of a mountain', 'A castle on a turtle\'s back', 'An umbrella full of fish', 'A snowball with a face', 'A traffic light at a disco',
  'An igloo with a chimney', 'A submarine in a swimming pool', 'A cow jumping over a fence backwards', 'A raccoon with a chef\'s hat',
  'A crocodile at a tea party', 'A gorilla on a scooter', 'A ninja hiding behind a flower', 'A grandpa on a rocket', 'A doctor treating a teddy bear',
  'A fisherman catching a boot', 'A plumber stuck in a pipe', 'A magician with too many rabbits', 'A judge with a giant hammer',
  'A painter painting a horse blue', 'A baker carrying a tall cake', 'A farmer chasing a tomato', 'A mail carrier running from a goose',
  'A lifeguard asleep on duty', 'A genie in a soda bottle', 'A tooth fairy with a heavy tooth', 'A mummy unrolling down the stairs',
  'A witch vacuuming on a broom', 'A monster afraid of a mouse', 'An alien stuck in a cornfield', 'A ghost under a wet sheet',
  'A strawberry with muscles', 'An angry pineapple', 'An onion that is crying', 'A lemon in sunglasses', 'A donut used as a swim ring',
  'Popcorn escaping from a pot', 'A pizza with wings', 'An ice cream cone on a hot stove', 'A fried egg in outer space',
  'A cheese wheel rolling downhill', 'Three pigs in a hot tub', 'A sloth winning a trophy', 'A peacock at a photo shoot',
  'A beaver building a skyscraper', 'A hamster driving a taxi', 'A seal juggling watermelons', 'A bat hanging in a closet',
  'A lobster with boxing gloves', 'An ant carrying a couch', 'A horse in high heels', 'A dog digging up a dinosaur', 'A cat in a fishbowl',
];
// Plus Doodle Bluff's titles (shelved game; Tom, 18 Dec), without ones already here or the same but for 'a' and plurals.
const key = t => t.toLowerCase().replace(/^(a|an|the) /, '').replace(/s\b/g, '');
export const PROMPTS = [...OWN, ...TITLES].filter((t, i, all) => all.findIndex(u => key(u) === key(t)) === i);
export const COLORS = ['#fffdf6', '#1d1f2e', '#e2473b', '#f2a81d', '#3fa34d', '#2f6fd8', '#8a4fd1', '#8b5a2b'];
export const WIDTHS = [3, 7, 16];
export const TIMES = { write: 60000, draw: 80000, guess: 45000, text: 1500, pic: 3500, gap: 1500, vote: 3000, wait: 25000 };
// The reveal waits for a tap (Tom, 30 Nov: it went too fast to laugh at the drawings): anyone taps Next on their phone
// (Tom's flag 161, 14 Dec: was the chain's owner only, and it "just waits a while"), or the TV remote; each step shows
// at least TIMES.text/pic first, and moves on by itself after TIMES.wait.
// A chain's end (flag 161): one heart for your favorite step, and "Did it make it?" (does the end match the start).
// A chain the room says made it pays everyone who worked on it MADE_PTS. "Where did it go wrong" is gone.
export const REV = '2026-12-23-readout';   // was '2026-12-14-madeit'
export const MADE_PTS = 1;
const MAX_POINTS = 6000;
const MAX_STROKES = 400;

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function cleanText(t) {
  const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 50);
  if (x.length < 2) return { ok: false, why: 'Write a few words.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: x };
}

// Strokes are {c: color index, w: width index, p: [x, y, x, y, ...]} on a 0-255 square.
export function cleanStrokes(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  let total = 0;
  for (const st of list.slice(0, MAX_STROKES)) {
    if (!st || !Array.isArray(st.p)) continue;
    const c = Math.max(0, Math.min(COLORS.length - 1, st.c | 0));
    const w = Math.max(0, Math.min(WIDTHS.length - 1, st.w | 0));
    const p = st.p.slice(0, (MAX_POINTS - total) & ~1).map(n => Math.max(0, Math.min(255, Math.round(Number(n) || 0))));
    if (p.length < 2) continue;
    total += p.length;
    out.push({ c, w, p });
    if (total >= MAX_POINTS) break;
  }
  return out;
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const order = shuffle(players.map(p => ({ pid: p.pid, name: p.name })), rnd);
  const n = order.length;
  // Each player picks something and draws it themselves (two steps), then it passes along: guess, draw, guess…
  // From nine players the chains stop at six steps and the reveal shows eight of them, picked at random (6 Dec:
  // twelve chains of eight did not finish in 25 minutes). Everyone still draws and guesses in every round.
  const steps = Math.max(4, Math.min(n + 1, opts.short ? 4 : n > BIG ? 6 : 8));
  return {
    game: 'sketch',
    // From nine players each chain shows whole at once instead of step by step (Tom's pick, 19 Dec review).
    whole: n > BIG,
    players: order, steps, mode: ['memory', 'ink', 'squiggle'].includes(opts.mode) ? opts.mode : 'normal',
    chains: order.map(() => []),   // chains[c][k] = {kind: 'text'|'draw', by, text | strokes}
    drafts: {},
    step: 0, phase: 'write', round: 0,
    hearts: {},                     // "c.k" -> [pids]
    show: null, showAt: 0,
    eventId: 0, last: null,
    deadline: Date.now() + TIMES.write,
  };
}

const n = s => s.players.length;
export const BIG = 8;
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
// Who handles chain c at step k, and which chain a player has at step k.
// The first two steps of a chain (pick it, draw it) belong to its owner; from the third step it moves one player along each step.
const hop = k => Math.max(0, k - 1);
const handler = (s, c, k) => s.players[(c + hop(k)) % n(s)].pid;
const chainFor = (s, pid, k) => { const i = s.players.findIndex(p => p.pid === pid); return ((i - hop(k)) % n(s) + n(s)) % n(s); };
// Usually it alternates: pick, draw, describe, draw… In "From memory" everything between the first drawing and the
// final guess is another drawing, copied from a few seconds' look at the one before.
const kindAt = (s, k) => (s.mode === 'memory' ? (k === 0 || k === s.steps - 1 ? 'text' : 'draw') : k % 2 === 1 ? 'draw' : 'text');
const phaseAt = (s, k) => (k === 0 ? 'write' : kindAt(s, k) === 'draw' ? 'draw' : 'guess');
const done = (s, pid) => !!s.chains[chainFor(s, pid, s.step)][s.step];

function submit(s, pid, entry) {
  const c = chainFor(s, pid, s.step);
  if (s.chains[c][s.step]) return;
  s.chains[c][s.step] = { kind: kindAt(s, s.step), by: pid, ...entry };
  delete s.drafts[pid];
}

// Nothing came from this player (they left, or ran out of time): the chain's last words or last drawing go on to the next
// one, so one empty chair doesn't end a chain in a blank page (Tom, 23 Dec). Not on the last step: copying the words there
// could make a chain "make it" by itself.
function passOn(s, c) {
  if (s.step < 2 || s.step === s.steps - 1) return null;
  const kind = kindAt(s, s.step), had = s.chains[c].slice(0, s.step).filter(e => e?.kind === kind && (kind === 'text' ? e.text : e.strokes?.length)).pop();
  return had ? (kind === 'text' ? { text: had.text } : { strokes: had.strokes }) : null;
}
function fillMissing(s, rnd) {
  s.players.forEach(p => {
    if (done(s, p.pid)) return;
    const d = s.drafts[p.pid], passed = d ? null : passOn(s, chainFor(s, p.pid, s.step));
    if (passed) return submit(s, p.pid, { ...passed, late: true, pass: true });
    if (kindAt(s, s.step) === 'draw') submit(s, p.pid, { strokes: d?.strokes || [], late: !d });
    else submit(s, p.pid, { text: d?.text || (s.step === 0 ? PROMPTS[nextOf('sketch-fill', PROMPTS.length, rnd)] : '(no idea!)'), late: !d });
  });
}

function advance(s, now, rnd = Math.random) {
  fillMissing(s, rnd);
  s.drafts = {};
  s.step++;
  s.round++;
  if (s.step >= s.steps) {
    s.phase = 'reveal';
    if (s.chains.length > BIG) s.chains = shuffle([...s.chains], rnd).slice(0, BIG);
    s.show = { c: 0, k: s.whole ? s.steps - 1 : 0 };
    s.minAt = now + (s.whole ? WHOLE_MS : TIMES.text); s.showAt = s.minAt + TIMES.wait;
    s.deadline = 0;
    s.eventId++;
    return;
  }
  s.phase = phaseAt(s, s.step);
  s.deadline = now + TIMES[s.phase];
}

// Tonight's highlights: the most-loved step of any chain (a drawing is described by what it was meant to be).
function topOf(s) {
  let top = null;
  for (const [key, list] of Object.entries(s.hearts || {})) {
    const [c, k] = key.split('.').map(Number), e = s.chains[c]?.[k];
    if (!e || !list.length || (top && list.length <= top.n)) continue;
    const text = e.kind === 'draw' ? `🎨 a drawing of “${s.chains[c][k - 1]?.text || '?'}”` : e.text;
    top = { text: String(text || '').slice(0, 90), by: nameOf(s, e.by), n: list.length, label: e.kind === 'draw' ? 'Most-loved drawing' : 'Most-loved line' };
  }
  return top;
}

function nextShow(s, now) {
  const { c, k } = s.show;
  if (k + 1 < s.steps) s.show = { c, k: k + 1 };
  else if (c + 1 < s.chains.length) s.show = { c: c + 1, k: s.whole ? s.steps - 1 : 0 };
  else { s.phase = 'over'; s.show = null; s.round++; s.top = topOf(s); return; }
  if (s.show.k === 0 || s.whole) s.round++;
  const e = s.chains[s.show.c][s.show.k];
  s.minAt = s.whole ? now + WHOLE_MS : now + (e.kind === 'draw' ? TIMES.pic : TIMES.text) + (s.show.k === 0 ? TIMES.gap : 0) + (s.show.k === s.steps - 1 ? TIMES.vote : 0);
  s.drawnAt = now + (!s.whole && e.kind === 'draw' ? replayMs(e.strokes) : 0);
  s.showAt = Math.max(s.minAt, s.drawnAt) + TIMES.wait;
  s.eventId++;
}
// When the TV may press Next by itself, and from when it shows the count (js/tv.js autoNext). A drawing's count starts once it
// has finished drawing itself (Tom's flags 219 and 220, 25 Dec: it ran out while the picture was still going), and a chain's
// last card waits for everyone's answer, or LAST_MS.
export const DRAWN_MS = 8000, LAST_MS = 15000;
export function autoAt(s, relaxed = 1) {
  if (s.phase !== 'reveal' || !s.show || s.show.verdict || s.whole) return null;
  const from = Math.max(s.minAt || 0, s.drawnAt || 0), last = s.show.k === s.steps - 1, e = s.chains[s.show.c][s.show.k];
  if (last) { const people = s.players.filter(p => !isBot(p.pid)), all = people.length && people.every(p => s.made?.[s.show.c]?.[p.pid] !== undefined); return { from, at: from + (all ? 4000 : LAST_MS * relaxed) }; }
  return e.kind === 'draw' ? { from, at: from + DRAWN_MS * relaxed } : null;
}
// "Did it make it?" (Tom's flag 161, 14 Dec): on a chain's last card everyone says whether the end matches the start.
// When the room moves on, the TV first stamps the verdict (its own beat), then the next chain starts.
export const VERDICT_MS = 3500;
export const WHOLE_MS = 9000;   // a whole chain at once (9+ players): time to read it before Next works
// The opening card of the reveal: the first step of chain 1, or (whole chains) chain 1 itself before its verdict.
const opening = s => s.show && s.show.c === 0 && !s.show.verdict && (s.whole || s.show.k === 0);
// The room's vote, most votes wins. Bots only count when no person has answered (Tom's flag 221: "who picks?"; rule 9).
const isBot = pid => String(pid).startsWith('bot-');
export const madeOf = (s, c) => { const all = Object.entries(s.made?.[c] || {}), people = all.filter(([pid]) => !isBot(pid)), v = (people.length ? people : all).map(x => x[1]); if (!v.length) return null; const yes = v.filter(Boolean).length; return { yes, no: v.length - yes, ok: yes * 2 > v.length }; };
const workers = (s, c) => [...new Set(s.chains[c].filter(e => e && !e.late).map(e => e.by))];
function moveOn(s, now) {
  if (s.show && s.show.k === s.steps - 1 && !s.show.verdict && madeOf(s, s.show.c)) { s.show = { ...s.show, verdict: true }; (s.madePaid ||= []).push(s.show.c); s.minAt = now + VERDICT_MS; s.showAt = s.minAt + 6000; s.eventId++; return; }
  nextShow(s, now);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if ((s.phase === 'write' || s.phase === 'guess') && !done(s, pid)) {
    if (a.type === 'text') { const r = cleanText(a.text); if (r.ok) submit(s, pid, { text: r.text }); }
    if (a.type === 'draft') { const r = cleanText(a.text); if (r.ok) s.drafts[pid] = { text: r.text }; }
  }
  if (s.phase === 'draw' && !done(s, pid)) {
    if (a.type === 'draw') submit(s, pid, { strokes: cleanStrokes(a.strokes) });
    if (a.type === 'draft') s.drafts[pid] = { strokes: cleanStrokes(a.strokes) };
  }
  if (s.phase === 'reveal' && a.type === 'next') {
    if (now >= (s.minAt || 0)) moveOn(s, now);
    return s;
  }
  if (s.phase === 'reveal' && a.type === 'made') {
    if (a.c !== s.show.c || s.show.k !== s.steps - 1 || s.show.verdict) return s;
    ((s.made ||= {})[a.c] ||= {})[pid] = !!a.yes;   // one answer each; tap the other to change it
    return s;
  }
  if (s.phase === 'reveal' && a.type === 'heart') {
    const { c, k } = a;
    if (c !== s.show.c || s.show.k !== s.steps - 1 || s.show.verdict || !(k >= 0 && k <= s.show.k)) return s;   // hearts once the chain is complete
    if (s.chains[c][k].by === pid || k === 0) return s;   // the first card is just the starting prompt: no hearts for it (Tom, 3 Dec)
    // One heart per chain (Tom, 8 Dec, C108): a heart on another card of this chain moves it; tap it again to take it back.
    const key = c + '.' + k;
    const list = s.hearts[key] || (s.hearts[key] = []);
    const had = list.includes(pid);
    for (const [kk, l] of Object.entries(s.hearts)) if (kk.startsWith(c + '.')) { const j = l.indexOf(pid); if (j >= 0) l.splice(j, 1); }
    if (!had) list.push(pid);
  }
  if (['write', 'draw', 'guess'].includes(s.phase) && s.players.every(p => done(s, p.pid))) advance(s, now, rnd);
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (['write', 'draw', 'guess'].includes(s.phase)) advance(s, now, rnd);
  else if (s.phase === 'reveal' && now >= (s.minAt || 0)) moveOn(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (['write', 'draw', 'guess'].includes(s.phase) && now >= s.deadline) advance(s, now, rnd);
  else if (s.phase === 'reveal' && now >= s.showAt) moveOn(s, now);
  return s;
}

function scores(s) {
  const pts = Object.fromEntries(s.players.map(p => [p.pid, 0])), made = Object.fromEntries(s.players.map(p => [p.pid, 0]));
  for (const [key, list] of Object.entries(s.hearts)) {
    const [c, k] = key.split('.').map(Number);
    const by = s.chains[c]?.[k]?.by;
    if (by in pts) pts[by] += list.length;
  }
  // A chain the room said made it (shown once its verdict is on the TV) pays everyone who worked on it.
  s.chains.forEach((ch, c) => { if (!(s.madePaid || []).includes(c)) return; if (madeOf(s, c)?.ok) workers(s, c).forEach(pid => { if (pid in made) made[pid] += MADE_PTS; }); });
  return s.players.map(p => ({ pid: p.pid, name: p.name, hearts: pts[p.pid], made: made[p.pid], score: pts[p.pid] + made[p.pid] })).sort((a, b) => b.score - a.score);   // score: for the podium and tonight's standings
}

const rot = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every time
export function narration(s) {
  if (s.phase === 'write') return 'Welcome to Sketch Telephone! Pick something to draw.';
  if (s.phase === 'draw') return s.step === 1 ? 'Now draw what you picked. No letters or numbers!' : rot(['Draw it!', 'New words. Draw what they say!', 'Draw what you see on your phone!'], s.step);
  if (s.phase === 'guess') return s.step === 2 ? 'What is that drawing? Describe it in a few words.' : rot(['Guess the drawing!', 'What is that supposed to be? Describe it.', 'Another drawing. What is it?'], s.step);
  if (s.phase === 'reveal' && opening(s)) return 'Time for the big reveal! Read them out loud. Tap Next on your phone to see each step.';
  if (s.phase === 'over') { const sc = scores(s), top = sc[0]; return top.score ? winnerSay(sc, p => p.score, 'We have a winner.') : 'What a mess. Great job, everyone!'; }
  return '';
}

// Music by step (gap review, check 2): the last step of every chain plays the tense part; the reveal keeps it low.
export const tense = s => (s.phase === 'draw' || s.phase === 'guess') && s.step === s.steps - 1;

export function cue(s) {
  if (s.phase === 'write') return { sound: 'join', wait: 800, title: 'Sketch Telephone', sub: 'Pick something to draw' };
  if (s.phase === 'draw') return { sound: 'vote', wait: 500, title: 'Draw it!', sub: s.step === 1 ? 'No letters, no numbers' : '' };
  if (s.phase === 'guess') return { sound: 'vote', wait: 500, title: 'What is it?', sub: 'Describe the drawing' };
  if (s.phase === 'reveal') return opening(s) ? { sound: 'drumroll', wait: 1800, title: 'The Big Reveal', tone: 'night' } : null;
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Most Loved', sub: winnerLine(scores(s), p => p.score, n => n), tone: 'dawn', fx: 'confetti' };
  return null;
}

export function cueEvent(s) {
  if (s.phase !== 'reveal' || !s.show || opening(s)) return null;
  if (s.show.verdict) { const m = madeOf(s, s.show.c); return { id: s.eventId, sound: m?.ok ? 'win' : 'groan', say: m?.ok ? rot(['It made it! Points for everyone on that chain.', 'Against all odds, it made it.'], s.show.c) : rot(['Lost along the way.', 'That is not what it started as.', 'Somewhere, it all went wrong.'], s.show.c), delay: 400 }; }
  const e = s.chains[s.show.c][s.whole ? 0 : s.show.k];
  if (s.show.k === 0 || s.whole) return { id: s.eventId, sound: 'join', say: `${rot(['Next one! It started like this.', 'Here is another chain.', 'On to the next. It began like this.'], s.show.c)} ${nameOf(s, e.by)} started with: ${e.text}`, delay: 400 };
  // The host stays quiet between steps: the player who started the chain is reading it out (Tom, 23 Dec).
  if (e.kind === 'text') return { id: s.eventId, sound: 'safe', say: '' };
  return { id: s.eventId, sound: 'tick', say: '' };
}

// ---------- bots ----------
// A starter squiggle for "Start from a squiggle": two or three loose lines, the same for everyone who gets that seed.
export function squiggle(seed) {
  let x = (seed * 9301 + 49297) % 233280; const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  return cleanStrokes(Array.from({ length: 2 + Math.floor(r() * 2) }, () => { const p = []; let px = 40 + r() * 176, py = 40 + r() * 176; for (let j = 0; j < 7; j++) { p.push(px, py); px = Math.max(12, Math.min(244, px + (r() - 0.5) * 90)); py = Math.max(12, Math.min(244, py + (r() - 0.5) * 90)); } return { c: 1, w: 1, p }; }));
}
export function botDoodle(rnd) {
  const strokes = [];
  const cx = 70 + rnd() * 110, cy = 70 + rnd() * 110, r = 30 + rnd() * 40;
  const ring = []; for (let a = 0; a <= 24; a++) ring.push(cx + r * Math.cos(a / 24 * Math.PI * 2), cy + r * Math.sin(a / 24 * Math.PI * 2));
  strokes.push({ c: 1 + Math.floor(rnd() * 7), w: 1, p: ring });
  strokes.push({ c: 1, w: 1, p: [cx - r / 3, cy - r / 4, cx - r / 3 + 1, cy - r / 4 + 1] }, { c: 1, w: 1, p: [cx + r / 3, cy - r / 4, cx + r / 3 + 1, cy - r / 4 + 1] });
  const smile = []; for (let a = 0; a <= 10; a++) smile.push(cx + r / 2 * Math.cos(Math.PI * (0.15 + 0.7 * a / 10)), cy + r / 2 * Math.sin(Math.PI * (0.15 + 0.7 * a / 10)));
  strokes.push({ c: 1, w: 0, p: smile });
  for (let i = 0; i < 2 + rnd() * 3; i++) { const p = []; let x = rnd() * 255, y = rnd() * 255; for (let j = 0; j < 8; j++) { x += (rnd() - 0.5) * 50; y += (rnd() - 0.5) * 50; p.push(x, y); } strokes.push({ c: Math.floor(1 + rnd() * 7), w: Math.floor(rnd() * 3), p }); }
  return cleanStrokes(strokes);
}
const twist = (t, rnd) => {
  const w = String(t || '').split(' ');
  const swap = PROMPTS[Math.floor(rnd() * PROMPTS.length)].split(' ');
  if (w.length > 2 && rnd() < 0.7) { w[w.length - 1] = swap[swap.length - 1]; return w.join(' '); }
  return swap.join(' ');
};
export function botAct(v, rnd = Math.random) {
  if (v.done) return null;
  if (v.phase === 'write') return { type: 'text', text: PROMPTS[nextOf('sketch-fill', PROMPTS.length, rnd)] };
  if (v.phase === 'draw') return { type: 'draw', strokes: (v.look ? v.look : botArt(v.task, rnd)) || botDoodle(rnd) };   // from memory, a bot simply copies what it saw
  if (v.phase === 'guess') return { type: 'text', text: twist(v._a, rnd) };
  if (v.phase === 'reveal' && v.entries && v._bot) {
    const e = v.entries[v.entries.length - 1];
    // Steady answers (Tom, 10 Dec: the Next countdown on the TV flickered and vanished while bots made up their minds):
    // on the last card a bot hearts a step it didn't make and says whether it made it.
    if (v.last && !v.verdict) { const h = v.entries.filter(x => x.k > 0 && !x.mine); if (h.length && !v.entries.some(x => x.hearted)) return { type: 'heart', c: v.c, k: h[h.length - 1].k }; if (v.madeIt == null) return { type: 'made', c: v.c, yes: rnd() < 0.5 }; }
  }
  return null;
}

// ---------- views ----------
function showList(s) {
  const { c, k } = s.show;
  return s.chains[c].slice(0, k + 1).map((e, i) => ({ k: i, kind: e.kind, name: nameOf(s, e.by), by: e.by, text: e.text, strokes: e.strokes, late: !!e.late, pass: !!e.pass, hearts: (s.hearts[c + '.' + i] || []).length }));
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, step: s.step, steps: s.steps, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (['write', 'draw', 'guess'].includes(s.phase)) v.players = s.players.map(p => ({ name: p.name, done: done(s, p.pid) }));
  if (s.phase === 'reveal') { v.c = s.show.c; v.chains = s.chains.length; v.owner = nameOf(s, s.chains[s.show.c][0].by); v.entries = showList(s).map(({ by, ...e }) => e); v.len = s.chains[s.show.c].length; v.last = s.show.k === s.steps - 1; if (s.show.verdict) { const m = madeOf(s, s.show.c); v.verdict = { ...m, pts: MADE_PTS, who: workers(s, s.show.c).map(x => nameOf(s, x)) }; } const voters = new Set(Object.keys(s.made?.[s.show.c] || {})); v.waiting = s.players.filter(p => !String(p.pid).startsWith('bot-') && !voters.has(p.pid)).map(p => p.name); v.start = s.chains[s.show.c][0]?.text || ''; }
  if (s.phase === 'over') {
    v.scores = scores(s);
    let best = null;
    for (const [key, list] of Object.entries(s.hearts)) { const [c, k] = key.split('.').map(Number); const e = s.chains[c][k]; if (list.length && (!best || list.length > best.hearts) && e.kind === 'draw') best = { hearts: list.length, strokes: e.strokes, name: nameOf(s, e.by), from: s.chains[c][k - 1]?.text }; }
    v.best = best;
  }
  return v;
}

export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const bot = String(pid).startsWith('bot-');
  const v = { phase: s.phase, step: s.step, steps: s.steps };
  if (['write', 'draw', 'guess'].includes(s.phase)) {
    v.done = done(s, pid);
    if (v.done) return v;   // keep the view still while others finish
    const c = chainFor(s, pid, s.step);
    const prev = s.chains[c][s.step - 1];
    if (s.phase === 'draw') {
      if (prev.kind === 'draw') v.look = prev.strokes; else v.task = prev.text;   // from memory: a short look at the last drawing instead of words
      if (s.mode === 'ink') v.ink = true;
      if (s.mode === 'squiggle') v.start = squiggle(c * 31 + s.step);
    }
    if (s.phase === 'guess') { v.strokes = prev.strokes; if (bot) v._a = s.chains[c].find(e => e?.kind === 'text')?.text; }
  }
  if (s.phase === 'reveal') {
    v.c = s.show.c;
    v.owner = nameOf(s, s.chains[s.show.c][0].by);
    v.last = s.show.k === s.steps - 1;
    v.myChain = s.chains[s.show.c][0].by === pid;   // this player reads the chain out loud (Tom, 23 Dec); anyone taps Next
    if (bot) v._bot = true;   // hearts and "made it" are optional: only a bot's view offers them to botAct, so the TV's auto-Next doesn't wait on people
    v.verdict = !!s.show.verdict; if (v.last) { v.madeIt = s.made?.[s.show.c]?.[pid] ?? null; v.start = s.chains[s.show.c][0]?.text || ''; }
    // Your own result on this chain (check 6): once the room has said whether it made it, your points and hearts.
    if (v.verdict) { const m = madeOf(s, s.show.c), mineK = s.chains[s.show.c].findIndex((e, k) => k > 0 && e?.by === pid), h = mineK > 0 ? (s.hearts[s.show.c + '.' + mineK] || []).length : 0, mine = workers(s, s.show.c).includes(pid);
      if (mine) v.pay = { key: 'skv' + s.show.c, head: m?.ok ? 'Your chain made it!' : 'Your chain got lost', pts: m?.ok ? MADE_PTS : 0, good: !!m?.ok, sub: h ? `${h} heart${h === 1 ? '' : 's'} for your step` : '' }; }
    v.entries = showList(s).map(e => ({ k: e.k, kind: e.kind, name: e.name, text: e.text, ...(e.kind === 'draw' ? { strokes: e.strokes } : {}), mine: e.by === pid, hearted: (s.hearts[s.show.c + '.' + e.k] || []).includes(pid) }));
  }
  if (s.phase === 'over') { const sc = scores(s); const me = sc.find(x => x.pid === pid); v.hearts = me.hearts; v.made = me.made; v.pts = me.score; v.place = sc.filter(x => x.score > me.score).length + 1; v.tied = sc.filter(x => x.score === me.score).length > 1; v.mine = s.chains.flat().find(e => e && e.kind === 'draw' && e.by === pid)?.strokes || null; v.chain = (s.chains.find(c => c[0]?.by === pid) || []).filter(Boolean).map(e => ({ kind: e.kind, text: e.text || '', strokes: e.strokes || null, name: nameOf(s, e.by) })); }
  return v;
}

// ---------- drawing ----------
// animate = true redraws the picture stroke by stroke, in the order it was drawn (about 4 seconds at most).
// The most-loved drawing gets its own moment before the podium (js/tv.js endBeat; review 7 Dec: the ceremony covered it).
export function endBeat(v) {
  if (v.phase !== 'over' || !v.best) return null;
  return { title: 'Most loved drawing', ms: 6500, html: `<div class="skbest endbest">${svgFor(v.best.strokes)}<div>${v.best.from ? `<p class="say">“${esc(v.best.from)}”</p>` : ''}<p class="ebby"><i class="lchip" data-face="${esc(v.best.name)}"></i> by <b>${esc(v.best.name)}</b></p><p class="ebhearts">❤️ ${v.best.hearts}</p></div></div>` };
}
const strokeLen = st => Math.max(1, (st.p.length / 2) | 0), spanOf = total => Math.min(7, 1.5 + total / 40);
export const replayMs = strokes => { const l = strokes || []; return l.length ? Math.round(1000 * (spanOf(l.reduce((a, st) => a + strokeLen(st), 0) || 1) + 0.05 * l.length)) : 0; };
// since: seconds the replay has already been running (a redraw of the TV carries on from there instead of starting over).
export function svgFor(strokes, cls = '', animate = false, since = 0) {
  const list = strokes || [];
  // Replays redraw line by line like the player drew them (Tom, 30 Nov): longer lines take longer; about 7 s in all.
  const len = strokeLen, total = list.reduce((a, st) => a + len(st), 0) || 1, SPAN = spanOf(total);
  let at = 0;
  const per = Math.min(0.4, 4 / Math.max(1, list.length));
  const paths = list.map((st, i) => {
    const dur = (SPAN * len(st)) / total, delay = at; at += dur + 0.05;
    const p = st.p;
    let d = `M${p[0]} ${p[1]}`;
    for (let i = 2; i < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`;
    if (p.length === 2) d += `L${p[0] + 0.1} ${p[1]}`;
    return `<path d="${d}" stroke="${COLORS[st.c] || COLORS[1]}" stroke-width="${WIDTHS[st.w] || 7}"${animate ? ` pathLength="1" style="animation-duration:${Math.max(0.08, dur).toFixed(2)}s;animation-delay:${(delay - since).toFixed(2)}s"` : ''}/>`;
  }).join('');
  return `<svg class="sk ${cls} ${animate ? 'anim' : ''}" viewBox="0 0 256 256" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect width="256" height="256" fill="${COLORS[0]}"/>${paths}</svg>`;
}

// ---------- renderers ----------
const clock = left => `<p class="clock ${left <= 10 ? 'hurry' : ''}">${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</p>`;
// The ideas offered on a phone stay the same while that screen is up (a redraw must not reshuffle them).
let ideas = { key: '', list: [] };
// They go round the whole list on this phone before any comes back (14 Dec, Tom: repeats).
function ideasFor(key) { if (ideas.key !== key || !ideas.list.length) ideas = { key, list: [...new Set(Array.from({ length: 3 }, () => PROMPTS[nextOf('sketch-ideas', PROMPTS.length)]))] }; return ideas.list; }
const TV_TITLES = { write: 'Pick something to draw', draw: 'Draw it!', guess: 'What is that drawing?' };
let drawnKey = '', drawnAt = 0;   // which drawing has already had its stroke-by-stroke replay
export function renderTV(v, el) {
  if (v.phase === 'reveal') import('../sfx.js').then(m => m.holdMusic(0.45, 0.6)).catch(() => {});   // the replay keeps the music low (check 2)
  document.body.classList.toggle('day', v.phase === 'over');
  const nowKey = v.phase === 'reveal' ? `${v.c}.${v.entries.length}` : '';
  // The newest drawing replays line by line. Any redraw while it plays (a heart arriving, the clock) carries on from where
  // it was (Tom, 10 Dec: "the first picture gets drawn then reloads again or flickers": a redraw used to show it finished).
  if (nowKey !== drawnKey) { drawnKey = nowKey; drawnAt = Date.now(); }
  const since = (Date.now() - drawnAt) / 1000, replay = !!nowKey && since * 1000 < replayMs(v.entries[v.entries.length - 1].strokes) + 1500;
  let h = '';
  if (['write', 'draw', 'guess'].includes(v.phase)) {
    h = `<div class="skpad"><p class="cat">Step ${v.step + 1} of ${v.steps}</p><h2>${TV_TITLES[v.phase]}</h2><p class="say">${v.phase === 'write' ? 'Choose one of the ideas on your phone, or write your own. You draw it next.' : v.phase === 'draw' ? 'Check your phone. No letters or numbers in the picture!' : 'Describe the drawing on your phone in a few words.'}</p>${clock(v.left)}</div>
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? 'skdone' : ''}">${p.done ? '✓ ' : '✏️ '}${esc(p.name)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Move on</button>`;
    h += `<div class="how"><h3>How it works</h3><ol><li>Everyone picks something and draws it.</li><li>The next person guesses what the drawing is.</li><li>The next person draws that guess… and so on.</li><li>At the end, the TV replays each chain. Whoever started it reads it out loud, and anyone taps Next.</li><li>When a chain is done: ❤️ your favorite step, and say if the end matches the start. If it made it, everyone on it scores.</li></ol></div>`;
  }
  if (v.phase === 'reveal') {
    // The newest card is the big one (C107). At the chain's end the room says whether it made it (flag 161); the verdict
    // gets its own stamp over the chain.
    const vd = v.verdict, stampV = vd ? `<em class="skmade ${vd.ok ? 'ok' : 'lost'}">${vd.ok ? `✅ It made it! +${vd.pts} each` : '❌ Lost along the way'}<small>${vd.yes} said yes · ${vd.no} said no</small></em>` : '';
    const pic = !v.last && v.entries[v.entries.length - 1].kind === 'draw';
    h = `<p class="skread"><i class="lchip" data-face="${esc(v.owner)}"></i><span><b>${esc(v.owner)}</b>${vd ? ' started this one' : pic ? ', tell us what you see!' : ', read it out loud!'}</span><small>Chain ${v.c + 1} of ${v.chains}</small></p><div class="chainrow ${vd ? 'verdict' : ''}">${stampV}${v.entries.map((e, i) => `<div class="link ${i === v.entries.length - 1 && !vd ? 'newest' : ''} ${e.kind}">${e.kind === 'draw' ? svgFor(e.strokes, '', replay && i === v.entries.length - 1, since) : `<div class="sktext">${esc(e.text)}</div>`}<small>${e.pass ? 'passed on' : e.kind === 'draw' ? 'drawn' : i === 0 ? 'picked' : 'guessed'} by <b>${esc(e.name)}</b>${e.late && !e.pass ? ' (ran out of time)' : ''}${e.hearts && i > 0 ? ` · <span class="skh">❤️ ${e.hearts}</span>` : ''}</small></div>`).concat(Array.from({ length: Math.max(0, (v.len || 0) - v.entries.length) }, () => '<div class="link slot"><div class="sktext">&nbsp;</div><small>&nbsp;</small></div>')).join('<span class="arrow">→</span>')}</div><p class="skvote ${v.last && !vd ? 'now' : ''}">${vd ? (vd.ok ? `Everyone on this chain scores ${vd.pts}.` : 'No points for this chain.') : v.last ? `It started as “${esc(v.start)}”. Did it make it? The room votes: +1 for everyone on this chain if it did. ❤️ your favorite too${v.waiting.length ? ` <small>Waiting for ${v.waiting.map(esc).join(', ')}</small>` : ' <small>Everyone has answered</small>'}` : ''}</p><button class="btn ghost" data-host="next">Next</button><p class="sknext">▶ Anyone taps <b>Next</b> on their phone</p>`;
  }
  if (v.phase === 'over') {
    h = `<h2 class="win">${v.scores[0].score ? `🏆 ${esc(winnerLine(v.scores, p => p.score, n => `${n} wins with ${v.scores[0].score}!`))}` : 'Nobody scored. What a masterpiece of chaos!'}</h2><p class="muted center">A point for every ❤️, and a point for every chain you worked on that made it.</p>${v.best ? `<div class="skbest">${svgFor(v.best.strokes)}<div><p class="cat">Most loved drawing</p><p class="say">${v.best.from ? `“${esc(v.best.from)}”` : ''}</p><p>by <b>${esc(v.best.name)}</b> · ❤️ ${v.best.hearts}</p></div></div>` : ''}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  }
  const side = v.scores ? `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>` : '';
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''} ${side ? '' : 'solo'}"><div class="panel">${h}</div>${side}</div>`;
}

// The reader's phone: the words of the newest step, big, to read out; for a drawing, what to do with it.
function readCard(v) {
  const e = v.entries[v.entries.length - 1], first = v.entries.length === 1;
  const lead = first ? 'It started as' : e.pass ? `${esc(e.name)} passed it on` : e.kind === 'draw' ? `${esc(e.name)} drew this` : `${esc(e.name)} guessed`;
  return `<h2>${e.kind === 'draw' ? 'Tell everyone what you see!' : 'Read it out loud!'}</h2><p class="muted skrlead">${lead}</p>${e.kind === 'draw' ? '<p class="skrtext pic">It is on the TV.</p>' : `<p class="skrtext">“${esc(e.text)}”</p>`}`;
}

const LOOK_MS = 7000;
let look = { key: '', until: 0, timer: 0 };
// The canvas keeps its strokes across redraws, keyed to the step.
let pad = { key: '', strokes: [], c: 1, w: 1 };
let words = { key: '', text: '' };
let draftTimer = null;

export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (['write', 'draw', 'guess'].includes(v.phase) && v.done) { el.innerHTML = `<p class="muted">Step ${v.step + 1} of ${v.steps}</p><h2>Sent!</h2><p class="say">Waiting for everyone else…</p>`; return; }
  const key = v.step + ':' + (v.task || '') + (v.strokes ? v.strokes.length : '');
  if (v.phase === 'write' || v.phase === 'guess') {
    if (words.key !== key) words = { key, text: '' };
    el.innerHTML = `<p class="muted">Step ${v.step + 1} of ${v.steps}</p>${v.phase === 'write' ? `<h2>Pick something to draw</h2><p class="muted">You draw it next. Then it gets passed along.</p><div class="opts" id="ideas">${ideasFor(key).map(t => `<button class="opt" type="button" data-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div><p class="muted small">Or write your own:</p>` : `<h2>What is this?</h2>${svgFor(v.strokes, 'phone')}`}
      <form id="skf"><input id="skt" maxlength="50" autocomplete="off" placeholder="${v.phase === 'write' ? 'A cat in a tuxedo…' : 'Describe it in a few words'}" value="${esc(words.text)}"><p class="lose" id="err"></p><div class="row">${v.phase === 'write' ? '<button class="btn ghost" type="button" id="help">🎲 Other ideas</button>' : ''}<button class="btn" type="submit">Send</button></div></form>`;
    const f = el.querySelector('#skf'), inp = f.querySelector('#skt');
    const keep = () => { words.text = inp.value; clearTimeout(draftTimer); draftTimer = setTimeout(() => { if (inp.value.trim().length > 1) send({ type: 'draft', text: inp.value }); }, 1200); };
    inp.oninput = keep;
    const help = f.querySelector('#help');
    // Three ideas to tap; "Other ideas" deals three more. Tapping one sends it straight away.
    const wire = () => el.querySelectorAll('[data-idea]').forEach(b => (b.onclick = () => { clearTimeout(draftTimer); el.querySelectorAll('[data-idea]').forEach(x => (x.disabled = true)); send({ type: 'text', text: b.dataset.idea }); }));
    wire();
    if (help) help.onclick = () => { ideas = { key: '', list: [] }; const box = el.querySelector('#ideas'); if (box) { box.innerHTML = ideasFor(key).map(t => `<button class="opt" type="button" data-idea="${esc(t)}">${esc(t)}</button>`).join(''); wire(); } };
    f.onsubmit = e => { e.preventDefault(); const r = cleanText(inp.value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { clearTimeout(draftTimer); f.querySelector('[type=submit]').disabled = true; send({ type: 'text', text: t }); }); };
    return;
  }
  if (v.phase === 'draw') {
    // From memory: a few seconds to study the last drawing, then it is gone.
    if (v.look) {
      if (look.key !== key) look = { key, until: Date.now() + LOOK_MS };
      const left = look.until - Date.now();
      if (left > 0) { el.innerHTML = `<p class="muted">Step ${v.step + 1} of ${v.steps}</p><h2>Study this. It disappears in a moment.</h2><div class="mydraw">${svgFor(v.look)}</div>`; clearTimeout(look.timer); look.timer = setTimeout(() => renderPhone(v, el, send), left + 30); return; }
    }
    const what = v.look ? '<p class="tq small skwhat">Draw what you just saw, from memory</p>' : `<p class="tq small skwhat">${esc(v.task)}</p>`;
    mountPad(el, key, `<p class="muted">Step ${v.step + 1} of ${v.steps} · ${v.look ? 'no peeking' : 'draw this'}${v.ink ? ' · invisible ink: your lines vanish!' : ''}${v.start ? ' · use the squiggle in your drawing' : ''}:</p>${what}`, send, { ink: v.ink, start: v.start });
    return;
  }
  if (v.phase === 'reveal') {
    // Anyone taps Next (flag 161). On the chain's last card: one ❤️ for your favorite step, and "Did it make it?".
    const end = v.last && !v.verdict, hearted = v.entries.some(e => e.hearted);
    const made = end ? `<p class="say">It started as <b>“${esc(v.start)}”</b>. Does the end match? The room votes.</p><div class="row skmadebtns"><button class="btn ${v.madeIt === true ? '' : 'ghost'}" data-made="1">✅ Made it</button><button class="btn ${v.madeIt === false ? '' : 'ghost'}" data-made="0">❌ Lost it</button></div>` : '';
    const hearts = end ? `<p class="${hearted ? 'muted' : 'say'}">${hearted ? 'Your heart is in. Tap another to move it.' : 'Tap ❤️ for your favorite step.'}</p><div data-multi class="opts">${v.entries.filter(e => e.k > 0).map(e => `<button class="opt ${e.hearted ? 'on' : ''}" data-k="${e.k}" ${e.mine ? 'disabled' : ''}>${e.kind === 'draw' ? `<span class="skthumb">${svgFor(e.strokes)}</span>${esc(e.name)}'s drawing` : `“${esc(e.text)}” <small class="muted">${esc(e.name)}</small>`} ${e.mine ? '<small class="muted">(yours)</small>' : e.hearted ? '❤️' : '🤍'}</button>`).join('')}</div>` : '';
    el.innerHTML = `${v.myChain && !v.last ? '' : `<p class="muted">Chain started by <b>${esc(v.owner)}</b></p>`}${v.pay ? payCard(v.pay.key, v.pay.head, v.pay.pts, v.pay.good, v.pay.sub) : ''}${end ? '' : v.myChain && !v.verdict ? readCard(v) : '<h2>Watch the TV!</h2>'}${made}${hearts}<button class="btn solvebig" id="sknext">Next ▶</button>`;
    el.querySelector('#sknext').onclick = e => { e.currentTarget.disabled = true; send({ type: 'next' }); setTimeout(() => { const b = el.querySelector('#sknext'); if (b) b.disabled = false; }, 1500); };
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => send({ type: 'heart', c: v.c, k: Number(b.dataset.k) })));
    el.querySelectorAll('[data-made]').forEach(b => (b.onclick = () => send({ type: 'made', c: v.c, yes: b.dataset.made === '1' })));
    return;
  }
  if (v.phase === 'over') el.innerHTML = `<h2 class="${v.place === 1 && v.pts ? 'win' : ''}">${v.place === 1 && v.pts ? (v.tied ? 'Tied for first!' : 'You won!') : 'Thanks for playing!'}</h2>${payCard('skover', `${v.pts} point${v.pts === 1 ? '' : 's'}`, 0, v.place === 1 && v.pts > 0, `❤️ ${v.hearts} · ✅ ${v.made} made it${v.place === 1 && v.pts ? '' : ` · ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} place`}`)}${v.mine ? `<div class="mydraw">${svgFor(v.mine)}</div><button class="btn ghost" id="savedraw">Save my drawing</button>` : ''}${v.chain?.length > 1 ? '<button class="btn ghost" id="savechain">Save my whole chain</button>' : ''}`;
  el.querySelector('#savechain')?.addEventListener('click', () => saveChain(v.chain));
  el.querySelector('#savedraw')?.addEventListener('click', () => savePng(el.querySelector('.mydraw svg')));
}

// A drawing pad on the phone: colors, eraser, sizes, undo, clear. Sends 'draft' while drawing and 'draw' on Done.
// Strokes survive redraws as long as the key stays the same.
// opts: live (ms: send the drawing this often while drawing, and no Done button), ink (lines vanish once drawn),
// start (strokes already on the page).
export function mountPad(el, key, header, send, opts = {}) {
  if (pad.key !== key) pad = { key, strokes: (opts.start || []).map(st => ({ ...st, p: [...st.p] })), c: pad.c || 1, w: pad.w ?? 1 };
  el.innerHTML = `${header}
    <canvas id="skc" width="512" height="512"></canvas>
    <div class="sktools"><div class="skcolors">${COLORS.slice(1).map((c, i) => `<button class="skc ${pad.c === i + 1 ? 'on' : ''}" data-c="${i + 1}" style="--c:${c}" aria-label="color ${i + 1}"></button>`).join('')}<button class="skc eraser ${pad.c === 0 ? 'on' : ''}" data-c="0" aria-label="eraser">⌫</button></div>
    <div class="skwidths">${WIDTHS.map((w, i) => `<button class="skw ${pad.w === i ? 'on' : ''}" data-w="${i}" aria-label="size ${i + 1}"><span style="width:${w + 3}px;height:${w + 3}px"></span></button>`).join('')}<button class="btn ghost small" id="undo">↶ Undo</button><button class="btn ghost small" id="clear">Clear</button></div></div>
    ${opts.live ? '' : '<button class="btn" id="skdone">Done</button>'}`;
  const cv = el.querySelector('#skc'), ctx = cv.getContext('2d');
  if (pad.size) cv.dataset.size = pad.size;   // the size it had at the first line (js/play.js fitReach)
  const paint = () => {
    ctx.fillStyle = COLORS[0]; ctx.fillRect(0, 0, 512, 512);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const fixed = opts.start?.length || 0;
    for (const [i, st] of pad.strokes.entries()) {
      if (opts.ink && i >= fixed && st !== cur) continue;   // invisible ink: only the line under your finger shows
      ctx.strokeStyle = COLORS[st.c]; ctx.lineWidth = WIDTHS[st.w] * 2;
      ctx.beginPath(); ctx.moveTo(st.p[0] * 2, st.p[1] * 2);
      for (let i = 2; i < st.p.length; i += 2) ctx.lineTo(st.p[i] * 2, st.p[i + 1] * 2);
      if (st.p.length === 2) ctx.lineTo(st.p[0] * 2 + 0.2, st.p[1] * 2);
      ctx.stroke();
    }
  };
  let cur = null;
  paint();
  let lastLive = 0;
  const draft = () => { clearTimeout(draftTimer); draftTimer = setTimeout(() => send({ type: 'draft', strokes: pad.strokes }), opts.live ? 60 : 1500); };
  const pt = e => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(255, Math.round((e.clientX - r.left) / r.width * 256))), Math.max(0, Math.min(255, Math.round((e.clientY - r.top) / r.height * 256)))]; };
  cv.onpointerdown = e => { e.preventDefault(); if (cv.closest('.listening')) return; if (!pad.size) cv.dataset.size = pad.size = Math.round(cv.getBoundingClientRect().width); cv.setPointerCapture(e.pointerId); cur = { c: pad.c, w: pad.c === 0 ? 2 : pad.w, p: pt(e) }; pad.strokes.push(cur); paint(); };
  cv.onpointermove = e => {
    if (!cur) return;
    const [x, y] = pt(e), n2 = cur.p.length;
    if (Math.hypot(x - cur.p[n2 - 2], y - cur.p[n2 - 1]) < 2) return;
    cur.p.push(x, y);
    ctx.strokeStyle = COLORS[cur.c]; ctx.lineWidth = WIDTHS[cur.w] * 2;
    ctx.beginPath(); ctx.moveTo(cur.p[n2 - 2] * 2, cur.p[n2 - 1] * 2); ctx.lineTo(x * 2, y * 2); ctx.stroke();
    if (opts.live && Date.now() - lastLive > opts.live) { lastLive = Date.now(); send({ type: 'draft', strokes: pad.strokes }); }
  };
  cv.onpointerup = cv.onpointercancel = () => { if (cur) { cur = null; if (opts.ink) paint(); draft(); } };
  el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => { pad.c = Number(b.dataset.c); el.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); }));
  el.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => { pad.w = Number(b.dataset.w); if (pad.c === 0) pad.c = 1; el.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); el.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', Number(x.dataset.c) === pad.c)); }));
  el.querySelector('#undo').onclick = () => { if (pad.strokes.length > (opts.start?.length || 0)) pad.strokes.pop(); paint(); draft(); };
  const clr = el.querySelector('#clear');
  clr.onclick = () => { if (clr.dataset.sure) { pad.strokes = pad.strokes.slice(0, opts.start?.length || 0); paint(); draft(); clr.textContent = 'Clear'; delete clr.dataset.sure; } else { clr.dataset.sure = 1; clr.textContent = 'Sure?'; setTimeout(() => { clr.textContent = 'Clear'; delete clr.dataset.sure; }, 2500); } };
  if (!opts.live) el.querySelector('#skdone').onclick = e => { clearTimeout(draftTimer); e.target.disabled = true; send({ type: 'draw', strokes: pad.strokes }); };
}

// Turn a drawing into a PNG the player can keep.
function savePng(svg) {
  if (!svg) return;
  const xml = new XMLSerializer().serializeToString(svg), img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = 900; c.height = 900;
    const g = c.getContext('2d'); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 900, 900); g.drawImage(img, 0, 0, 900, 900);
    const a = document.createElement('a'); a.download = 'couch-commotion-drawing.png'; a.href = c.toDataURL('image/png'); document.body.append(a); a.click(); a.remove();
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml.includes('xmlns=') ? xml : xml.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
}

// The whole chain as one tall picture: what was written, how it was drawn, what it was guessed as, and so on.
async function saveChain(chain) {
  const W = 700, ROW = { text: 110, draw: 560 };
  const H = 90 + chain.reduce((n, e) => n + ROW[e.kind === 'draw' ? 'draw' : 'text'], 0);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.fillStyle = '#0e1230'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#f4e9c1'; g.font = 'bold 34px sans-serif'; g.fillText('Couch Commotion · Sketch Telephone', 30, 56);
  let y = 90;
  for (const e of chain) {
    g.fillStyle = '#aab'; g.font = '20px sans-serif'; g.fillText(`${e.kind === 'draw' ? 'drawn' : 'written'} by ${e.name}`, 30, y + 26);
    if (e.kind === 'draw') {
      const holder = document.createElement('div'); holder.innerHTML = svgFor(e.strokes);
      const xml = new XMLSerializer().serializeToString(holder.firstElementChild);
      await new Promise(done => { const img = new Image(); img.onload = () => { g.drawImage(img, 100, y + 40, 500, 500); done(); }; img.onerror = done; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml.includes('xmlns=') ? xml : xml.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')); });
    } else { g.fillStyle = '#fff'; g.font = 'bold 30px sans-serif'; g.fillText(`“${e.text.slice(0, 40)}”`, 30, y + 70); }
    y += ROW[e.kind === 'draw' ? 'draw' : 'text'];
  }
  const a = document.createElement('a'); a.download = 'couch-commotion-chain.png'; a.href = c.toDataURL('image/png'); document.body.append(a); a.click(); a.remove();
}

meta.options = [{ id: 'mode', name: 'Twist', choices: [['normal', 'none'], ['memory', 'redraw from memory'], ['ink', 'invisible ink'], ['squiggle', 'start from a squiggle']] }];

// The highlight reel (js/reel.js): two chains from first words to last, with the drawings on the way. The most hearts win; a chain
// that got lost beats one that made it, and one with a step nobody handed in is left out while there is another.
export function reelPicks(s) {
  const same = (a, b) => String(a).toLowerCase().trim() === String(b).toLowerCase().trim();
  const list = s.chains.map((ch, c) => ({ c, a: ch[0], z: ch[ch.length - 1], pics: ch.filter(e => e?.kind === 'draw' && e.strokes?.length), late: ch.filter(e => !e || e.late).length, hearts: ch.reduce((t, _, k) => t + (s.hearts[c + '.' + k] || []).length, 0), ok: !!madeOf(s, c)?.ok }))
    .filter(x => x.a?.text && x.z?.kind === 'text' && !x.z.late && x.pics.length && !same(x.a.text, x.z.text));
  return list.sort((x, y) => (x.late > 0) - (y.late > 0) || x.ok - y.ok || y.hearts - x.hearts || y.pics.length - x.pics.length).slice(0, 2).reverse();
}
export function reel(s) {
  const picks = reelPicks(s);
  return picks.map((x, i) => { const pics = x.pics.slice(0, 4), t = 1300 + pics.length * 650, who = e => `${face(nameOf(s, e.by), 'happy', '', '--f:100')}`;
    return { kind: 'chain', ms: Math.min(6900, t + 2900), beats: [[500, 'pop'], ...pics.map((_, k) => [1300 + k * 650, 'tick']), [t + 300, 'stamp'], [t + 900, x.ok ? 'cheer' : 'laugh']],
      html: `${kicker(i === picks.length - 1 ? 'The best trip of the game' : 'Lost along the way')}<div class="rends a rin" style="${at(400)}">${who(x.a)}<small>It started as</small><b>${esc(x.a.text)}</b></div>
        <div class="rstrip ${pics.length < 4 ? 'few' : ''}">${pics.map((e, k) => `<figure class="rslam" style="${at(1300 + k * 650)}">${svgFor(e.strokes)}${esc(nameOf(s, e.by))}</figure>`).join('')}</div>
        <div class="rends b rslam" style="${at(t + 300)}">${who(x.z)}<small>It ended as</small><b>${esc(x.z.text)}</b></div>` }; });
}
