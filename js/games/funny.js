// Fill in the Funny (once called Funny Answers): everyone writes answers to silly prompts. Each prompt goes to two players,
// then the room votes for the funnier answer. A final round where everyone answers one prompt.
import { SLANG, SLANG_PROMPTS, MORE_PROMPTS } from '../slang.js';
import { WINTER_PROMPTS, HOLIDAY, seasonFirst } from '../season.js';
import { BOT_ANSWERS } from './funny-bots.js';
import { esc, resultBeat } from '../ui.js';
import { winnerLine } from './say.js';
import { isRude } from '../names.js';
import { askSpelling, tidyCase } from '../tidy.js';

export const meta = {
  how: ['Your phone gives you two silly prompts. Type the funniest answer you can for each.', 'Two answers to the same prompt go head to head on the TV.', 'Everyone else votes for their favorite on their phone.', 'Votes are points. Later rounds are worth more, and the last round is everyone against everyone.'],
  id: 'funny',
  name: 'Fill in the Funny',
  min: 3,
  max: 10,
  blurb: 'Answer silly prompts, then the room votes for the funniest.',
};

export const PROMPTS = [
  'The worst thing to say on the first day of school', 'A terrible name for a pet goldfish', 'What the dog is really thinking during dinner',
  'The secret ingredient in Grandma\'s famous pie', 'The worst superpower to have', 'A rejected ice cream flavor',
  'Something you should never say to a pirate', 'The real reason the chicken crossed the road', 'A bad name for a theme park ride',
  'The worst thing to find in your sandwich', 'Something you never want to hear your pilot say', 'A terrible slogan for toothpaste',
  'The title of a cat\'s autobiography', 'What aliens think our cereal is for', 'The worst gift to bring to a birthday party',
  'A weird new family tradition', 'The most useless invention ever', 'A bad name for your car',
  'What the Thanksgiving turkey would say if it could talk', 'An unexpected item in Santa\'s sleigh', 'The worst thing to yell in a library',
  'A strange new Olympic sport', 'The worst job for a vampire', 'What your shoes would say about you',
  'A terrible name for a band', 'Something you\'d hate to find under your bed', 'A rejected crayon color',
  'The worst advice a fortune cookie could give', 'What a snowman does in the summer', 'The worst thing to bring on a camping trip',
  'A new holiday everyone should celebrate', 'What the moon thinks about all night', 'A weird thing to collect',
  'The real reason dinosaurs went extinct', 'A bad name for a restaurant', 'The worst thing a GPS could say',
  'Something you shouldn\'t do at a job interview', 'The weirdest thing to put on a pizza', 'What babies are secretly plotting',
  'A bad motto for a superhero', 'The worst thing to hear from your dentist', 'A terrible theme for a birthday party',
  'What the fridge light does when the door is closed', 'The worst thing to say when meeting a king', 'A bad name for a hamster',
  "A bad thing to hear from your dentist", "The worst flavor of toothpaste", "What cats talk about when we leave",
  "A terrible slogan for a hotel", "The name of a boy band made of dads", "What the Tooth Fairy does with all the teeth",
  "A bad time to start singing", "The worst thing to find in your shoe", "A rejected Olympic sport",
  "What aliens think of Earth after one day", "A surprising thing to see at the grocery store", "The worst theme for a birthday party",
  "Something a superhero's mom would say", "The worst advice a coach could give", "What the family dog would post online",
  "A strange thing to be the world champion of", "The least scary monster", "A bad thing to say on an elevator",
  "What's really at the end of the rainbow", "The worst prize on a game show", "A new rule that should exist at school",
  "Something you shouldn't do at a wedding", "The title of a boring superhero movie", "What the snowman said before melting",
  "A terrible name for a sports team", "The worst thing to pack for the beach", "What the moon is made of, really",
  "Something a wizard would complain about", "A bad name for a perfume", "A suspicious thing to hear from a babysitter",
  "The real reason dinosaurs disappeared", "A strange item on a kids' menu", "What grandparents do when nobody's watching",
  "The worst mascot for a cereal", "A bad thing to yell at a library", "Something you'd find in a giant's pocket",
  "The least useful thing in a toolbox", "A terrible title for a lullaby", "What your pet thinks your job is",
  "The worst thing to bring to show-and-tell", "A rule pirates always follow", "A bad thing to hear from a pilot",
  "The strangest thing to put on a pizza", "What trees gossip about", "A terrible name for a superhero's sidekick",
  "The worst way to wake someone up", "A holiday that should exist", "Something a robot would be afraid of",
  "The worst song to play at a wedding", "What's really inside a piñata", "A bad invention for the kitchen",
  "The motto of a very lazy army", "A strange thing to say when you meet a king", "The worst present from a grandparent",
  "What squirrels are really planning", "A bad name for a roller coaster", "The first rule of the secret club in the treehouse",
  'The worst thing to hear from your GPS', 'A bad name for a roller coaster', 'What the tooth fairy does with all those teeth', 'The least helpful thing to pack for a camping trip',
  'A sign you should not eat at this restaurant', 'The worst theme for a birthday party', 'What the cat knocked off the table this time', 'A terrible thing to yell at a soccer game',
  'The real reason the WiFi is slow', 'A bad slogan for a dentist', 'What Bigfoot does on weekends', 'The worst song to play at a wedding', 'A rejected name for a superhero',
  'Something you should never put in a blender', 'The strangest thing to find under the couch', 'What the snowman said before he melted', 'A bad excuse for being late to dinner',
  'The worst flavor of toothpaste', 'What the school bus driver is really thinking', 'A terrible new rule for the house', 'The least scary monster ever', 'What a pirate orders at a drive-through',
  'A bad thing to hear from the pilot', 'The worst thing to bring to show and tell',
  // 5 Dec 2026: 245 more (Tom: aim for 400). Checked for repeats of the ones above.
  "The worst thing to whisper during a wedding toast", "A terrible name for a self-help book", "What your houseplants say about you behind your back",
  "The least helpful thing a smart speaker could say", "A rejected name for a hurricane", "The worst thing to find in a hotel nightstand drawer",
  "A suspicious item on a restaurant's secret menu", "What your car is thinking during a traffic jam", "The worst possible flavor of potato chip",
  "An unusual thing to bring to a job interview", "A terrible slogan for a dentist's office", "The real reason the cat knocks things off the table",
  "The worst thing to hear from the person cutting your hair", "A bad name for a retirement home", "What the last slice of pizza is thinking",
  "A terrible thing to write on a cake", "The worst thing to say on a first date", "A rejected title for a cookbook",
  "Something that should never be scented", "The worst thing to say to a mime", "A bad name for a yoga pose",
  "What pigeons are really planning", "The worst thing to find in your coat pocket from last winter", "A terrible name for a boat",
  "The worst excuse for being late to work", "A new extreme sport for people over 70", "What your phone would say if it could talk back",
  "The worst thing to hear over a stadium loudspeaker", "A bad thing to say during a eulogy for a goldfish", "A terrible new feature for a toaster",
  "The worst thing to bring to a potluck", "A strange law in a tiny made-up country", "The worst thing a magician could pull out of a hat",
  "What the neighbors actually think of your singing", "A bad name for a tattoo parlor", "The least romantic thing to say on Valentine's Day",
  "A terrible password hint", "What socks do after they disappear in the dryer", "The worst thing to hear from a tour guide",
  "A rejected flavor of breakfast cereal", "The worst possible office party theme", "Something you should never say to a pilot before takeoff",
  "A bad name for a bakery", "A ridiculous thing to be allergic to", "The worst thing to say when someone shows you their baby",
  "A terrible title for a romance novel", "What squirrels are hiding besides nuts", "A rejected name for a new planet",
  "The worst topping for a hot dog", "A bad sign that your vacation rental is not as advertised", "A terrible name for a wifi network",
  "What the GPS lady really thinks of your driving", "A bad thing to say to a police officer who pulled you over", "The worst thing to accidentally reply-all to",
  "A strange item to find in a museum gift shop", "What your dog would put on its résumé", "A terrible thing to name your firstborn",
  "Your biggest weakness, as said in a job interview", "A bad new holiday tradition", "A rejected cookie flavor",
  "The worst thing to find in a fortune cookie", "A terrible name for a law firm", "The worst thing a flight attendant could announce",
  "A suspicious thing to see in a grocery cart", "What your fridge would say about your diet", "The worst prize at the bottom of a cereal box",
  "A bad name for a horse", "The worst thing to say at a family reunion", "A rejected name for a new car model",
  "A terrible way to propose", "What the Mona Lisa is smiling about", "The worst thing to step on barefoot in the dark",
  "A bad thing to hear your surgeon say", "A terrible name for an energy drink", "What a squirrel's diary entry would say",
  "The worst way to end a phone call", "A rejected Olympic mascot", "The worst advice for a first-time parent",
  "A bad thing to find in your salad", "The worst thing to say when meeting your partner's parents", "A new emoji nobody asked for",
  "A terrible name for a candle scent", "What the ocean says to the beach", "The worst thing to text your boss by accident",
  "A bad name for a hair salon", "The worst theme for a wedding", "A rejected TV channel",
  "Something that would make a terrible bedtime story", "The worst question to ask a fortune teller", "A strange thing to keep in your glove box",
  "A bad slogan for a gym", "What goldfish think about all day", "The worst superpower to get at age 90",
  "A terrible name for a soup", "The real reason the ice cream truck plays music", "The worst thing to hear at a car wash",
  "A bad name for a band made up of grandmas", "A ridiculous thing to protest about", "The worst thing to say during a moment of silence",
  "A rejected name for a dance move", "The worst thing to shout on a roller coaster", "What's inside the piñata at the worst party ever",
  "A terrible headline for the local newspaper", "The worst kind of gift card to receive", "A bad thing to find at the bottom of a pool",
  "A terrible job for a sloth", "What the toaster dreams about", "The worst thing to say to a referee",
  "A bad name for a spa treatment", "A rejected Halloween costume idea", "The worst thing to say when your friend gets a new haircut",
  "The worst sound to hear in the middle of the night", "A bad name for a mattress company", "What the scarecrow is really scared of",
  "The worst invention of the 1800s that never caught on", "A bad thing to see on a menu at a fancy restaurant", "The worst rhyme for a love song",
  "A terrible tagline for a funeral home", "The worst thing to hear in a movie theater", "A strange thing to name a street",
  "What dragons do on their day off", "The worst thing to accidentally post online", "A bad name for an airline",
  "The worst thing to discover about your roommate", "A rejected crayon name", "A terrible lullaby lyric",
  "What the Eiffel Tower complains about", "The worst thing to hear at the end of a magic show", "A bad mascot for a hospital",
  "The worst thing to say at a baby shower", "A rejected fortune for a fortune cookie", "A terrible name for a cruise ship",
  "What robots will think is funny", "A bad thing to find under the couch cushions", "The worst slogan for an umbrella company",
  "A terrible name for a hiking trail", "What lighthouses gossip about", "The worst thing to say during a job promotion speech",
  "A rejected flavor of bubble gum", "The worst thing to see written in the sand", "A terrible thing to engrave on a trophy",
  "What the stars think when they look at us", "A bad thing to hear from your financial planner", "The worst sequel to a fairy tale",
  "A terrible new board game", "The worst thing to say to someone holding scissors", "A bad name for an ice cream shop",
  "The worst thing to hear from a hot-air balloon pilot", "A rejected title for a national anthem", "What your shadow does when you're not looking",
  "The worst thing a parrot could repeat", "A terrible name for a bridge", "The worst thing to bring to a sleepover",
  "A bad name for a planet's moon", "A ridiculous reason to break up with someone", "The worst thing to be famous for",
  "A terrible slogan for a fire station", "What snowflakes argue about", "The worst thing to say when you win an award",
  "A bad name for a fitness app", "A rejected name for a dinosaur", "The worst thing to find in grandma's attic",
  "A terrible thing to put in a time capsule", "What the tooth fairy's boss is like", "A bad warning label for a pillow",
  "The worst thing to hear from a real estate agent", "A terrible name for a mountain", "What a cactus would say if you hugged it",
  "The worst thing to say after a long silence", "A rejected job title at the North Pole", "A bad thing to see on your doctor's computer screen",
  "The worst subject for a school play", "A terrible name for a garden gnome", "What the sun does on cloudy days",
  "The worst sport to watch on the radio", "A bad name for a podcast", "The worst thing to say to a bride",
  "A rejected nursery rhyme", "A terrible thing to hear on a baby monitor", "What penguins think of tuxedos",
  "The worst instructions for assembling furniture", "A bad name for a rock band made of librarians", "The worst thing to do with a leaf blower",
  "A rejected theme park attraction", "The worst thing to say to a lifeguard", "A terrible thing to put on a billboard",
  "What cows think about all day", "The worst thing to find in a doggy bag", "A bad thing to name a pet snake",
  "The worst complaint to leave a hotel", "A terrible reason to start a band", "The worst thing to hear right after \"Watch this!\"",
  "The worst present to regift", "A rejected motivational poster", "What the moon would say if it could text",
  "The worst thing to discover at the bottom of your bag", "A terrible name for a math textbook", "The worst thing to hear from the airline gate agent",
  "A bad nickname for a grandparent", "The worst thing a vending machine could dispense", "A terrible thing to spell out in fireworks",
  "What your keys are doing when you can't find them", "The worst way to start a speech", "A rejected name for a new country",
  "A bad slogan for a pest control company", "The worst thing to say while skydiving", "A terrible flavor for a birthday cake",
  "What bees complain about at work", "The worst thing to hear on a camping trip", "A bad name for a clown",
  "The worst way to announce a pregnancy... of your cat", "A terrible thing to find in your inbox on Monday", "The worst new word to add to the dictionary",
  "A rejected excuse for not doing homework", "What mice think of mousetraps", "The worst thing to hear from your GPS on a cliff road",
  "A bad thing to say at a library book club", "The worst question to ask at a museum", "A terrible name for a sandwich",
  "What the Statue of Liberty is holding in her other hand", "The worst thing to say to your future self", "A rejected video game title",
  "The worst thing to bring on a first date", "A bad advertisement for a haunted house", "The worst thing to hear from a hotel receptionist",
  "A terrible name for a pet tortoise", "What the vacuum cleaner thinks of the dog", "The worst game to play at a funeral",
  "A rejected flavor of popcorn", "The worst job at a circus", "A bad name for a cheese",
  "The worst thing a weather forecaster could say", "A terrible thing to put in a smoothie", "What your pillow knows about you",
  "The worst thing to say to a ghost", "A bad thing to be stuck in an elevator with", "The worst new ride at the county fair",
  "A rejected name for a constellation", "A terrible thing to hear from a mechanic", "What a snail thinks is fast",
  "The worst thing to see on a hiking trail sign", "A bad name for a museum", "The worst advice from a fortune cookie at a wedding",
  "A terrible thing to ask a genie for", "What the leftovers in the fridge are plotting",
];
for (let i = PROMPTS.length - 1; i >= 0; i--) if (PROMPTS.indexOf(PROMPTS[i]) < i) PROMPTS.splice(i, 1);   // drop repeats
export const FINALS = [
  'Describe the people in this room in three words', 'The title of a movie about tonight', 'The best excuse for being late to a family dinner',
  'The headline if this group made the news', 'A secret talent nobody here knows you have',
];
export const BOT_LINES = [
  'Three raccoons in a trench coat', 'A suspicious amount of glitter', 'Grandma\'s secret recipe', 'Socks with sandals',
  'A very confused goose', 'Mashed potato sculpture', 'An angry pancake', 'Way too many llamas', 'Interpretive dance',
  'A haunted toaster', 'The world\'s smallest piano', 'Whatever is in the back of the fridge', 'Rubber duck army',
];

const ROUNDS = 2;              // matchup rounds; then the final
const PTS = 100;
// After the clock runs out on these screens the TV waits for the remote to tap Next (js/tv.js HOLD), up to 20 s.
export const HOLD = ['result', 'finalResult'];
export const TIMES = { write: 90000, vote: 20000, result: 8500, finalWrite: 60000, finalVote: 30000, finalResult: 9000 };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function cleanAnswer(t) {
  const s = String(t || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 45);
  if (!s) return { ok: false, why: 'Write something first!' };
  if (isRude(s)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: s };
}

// Prompt text by number: the built-in list first, then any the players wrote in the lobby.
const PT = (s, i) => (i >= PROMPTS.length ? s.custom?.[i - PROMPTS.length] : PROMPTS[i]) || PROMPTS[0];

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const used = new Set(prev?.usedPrompts || []);
  let pool = PROMPTS.map((_, i) => i).filter(i => !used.has(i));
  const nR = opts.long ? 3 : ROUNDS;   // Long game (5 Dec): three matchup rounds (×1, ×2, ×3), then the final
  if (pool.length < players.length * nR) pool = PROMPTS.map((_, i) => i);
  const scores = {};
  players.forEach(p => (scores[p.pid] = 0));
  const s = {
    game: 'funny',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    custom: (opts.custom || []).slice(0, 24),
    pool: [...seasonFirst(shuffle(pool, rnd), WINTER_AT, 2, rnd), ...shuffle((opts.custom || []).slice(0, 24).map((_, i) => PROMPTS.length + i), rnd)], round: 0, scores,
    finalPrompt: FINALS[Math.floor(rnd() * FINALS.length)], rounds: nR,
    usedPrompts: [...used].slice(-30),
    eventId: 0,
  };
  startRound(s, Date.now(), rnd);
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const mult = s => s.round + 1;

function startRound(s, now, rnd) {
  const order = shuffle(s.players.map(p => p.pid), rnd);
  const n = order.length;
  // Prompt k goes to players k and k+1 (wrapping), so everyone gets two prompts and two opponents.
  s.matchups = order.map((pid, k) => {
    const prompt = s.pool.pop() ?? Math.floor(rnd() * PROMPTS.length);
    s.usedPrompts.push(prompt);
    return { prompt, a: pid, b: order[(k + 1) % n], answers: {}, votes: {} };
  });
  s.m = 0;
  s.phase = 'write';
  s.deadline = now + TIMES.write;
}

const myMatchups = (s, pid) => s.matchups.map((m, i) => ({ ...m, i })).filter(m => m.a === pid || m.b === pid);
const allWritten = s => s.matchups.every(m => m.answers[m.a] !== undefined && m.answers[m.b] !== undefined);
const voters = (s, m) => s.players.filter(p => p.pid !== m.a && p.pid !== m.b).map(p => p.pid);

// Nobody's answer is ever shown as a blank: when time runs out, the house writes one for them, marked as the house's.
// A house answer earns its player nothing (votes for it don't count, and it can't sweep); the other player gets the forfeit.
function fillBlanks(s) {
  let k = (s.matchups[0]?.prompt || 0) + s.round * 7;
  s.matchups.forEach(m => [m.a, m.b].forEach(pid => {
    if (m.answers[pid] === undefined) m.answers[pid] = '';
    if (!m.answers[pid]) { m.house = m.house || {}; m.house[pid] = BOT_LINES[k++ % BOT_LINES.length]; }
  }));
}
const shown = (m, pid) => m.answers[pid] || m.house?.[pid] || '(no answer)';

function startVote(s, now) { fillBlanks(s); s.m = 0; s.phase = 'vote'; s.deadline = now + TIMES.vote; }

function score(s) {
  const m = s.matchups[s.m];
  const count = { [m.a]: 0, [m.b]: 0 };
  Object.values(m.votes).forEach(v => (count[v] = (count[v] || 0) + 1));
  const total = count[m.a] + count[m.b];
  const g = { [m.a]: count[m.a] * PTS * mult(s), [m.b]: count[m.b] * PTS * mult(s) };
  // A sweep (every vote) earns a bonus; a blank answer forfeits to the other player.
  [m.a, m.b].forEach(pid => { if (total > 0 && count[pid] === total) g[pid] += 100 * mult(s); });
  [m.a, m.b].forEach(pid => { if (!m.answers[pid]) g[pid] = 0; });
  [m.a, m.b].forEach(pid => topMoment(s, m.answers[pid], P(s, pid)?.name, count[pid] * mult(s), 'Funniest answer'));   // the house's answer earns its player nothing
  if (!m.answers[m.a] && m.answers[m.b]) g[m.b] += 100 * mult(s);
  if (!m.answers[m.b] && m.answers[m.a]) g[m.a] += 100 * mult(s);
  // The audience's favorite earns a small bonus.
  const aud = Object.values(m.aud || {}), na = aud.filter(x => x === m.a).length, nb = aud.length - na;
  if (na !== nb) { m.crowd = na > nb ? m.a : m.b; g[m.crowd] += 50 * mult(s); }
  Object.entries(g).forEach(([pid, n]) => (s.scores[pid] += n));
  m.count = count; m.gained = g; m.sweep = total > 0 && (count[m.a] === total || count[m.b] === total) ? (count[m.a] === total ? m.a : m.b) : null;
  if (m.sweep && !m.answers[m.sweep]) m.sweep = null;
}

function nextMatchup(s, now, rnd) {
  if (s.m + 1 < s.matchups.length) { s.m++; s.phase = 'vote'; s.deadline = now + TIMES.vote; return; }
  if (s.round + 1 < (s.rounds || ROUNDS)) { s.round++; startRound(s, now, rnd); return; }
  s.round = s.rounds || ROUNDS;
  s.final = { answers: {}, votes: {} };
  s.phase = 'finalWrite';
  s.deadline = now + TIMES.finalWrite;
}

// Tonight's highlights (Tom, 30 Nov): the game's best moment so far, for the end-of-night recap (js/tv.js countNight).
const topMoment = (s, text, by, n, label) => { if (text && n > 0 && (!s.top || n > s.top.n)) s.top = { text: String(text).slice(0, 90), by, n, label }; };
// The final's reveal, lowest first (review 7 Dec): answers with the same number of votes come up together, one beat per
// group, then the funniest answer alone and large (two or more if they tie). No votes at all: no winner.
function finalPlan(s) {
  const c = s.final.count || {};
  const list = Object.entries(s.final.answers).filter(([, t]) => t).map(([pid, text]) => ({ pid, text, votes: c[pid] || 0 }));
  const top = Math.max(0, ...list.map(a => a.votes));
  const wins = top ? list.filter(a => a.votes === top) : [];
  const rest = list.filter(a => !wins.includes(a));
  return { wins, rest, levels: [...new Set(rest.map(a => a.votes))].sort((a, b) => a - b) };
}
function finalScore(s, now) {
  const count = {};
  Object.values(s.final.votes).forEach(v => (count[v] = (count[v] || 0) + 1));
  Object.entries(count).forEach(([pid, n]) => (s.scores[pid] += n * PTS * 3));
  s.final.count = count;
  for (const [pid, n] of Object.entries(count)) topMoment(s, s.final.answers[pid], P(s, pid)?.name, n * 3, 'Funniest answer');
  s.phase = 'finalResult';
  // The clock covers every beat of the reveal (0.9 s, then 1.1 s a beat) and a few seconds to read the winner.
  const fp = finalPlan(s);
  s.deadline = now + Math.max(TIMES.finalResult, 900 + (fp.levels.length + (fp.wins.length ? 3 : 0)) * 1100 + 3500);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a) return s;
  // A new prompt, once a game each (1 Dec, carried over from Noise Complaint's swap): only while nobody has answered it.
  if (s.phase === 'write' && a.type === 'swap') {
    const m = s.matchups[a.m];
    if (!m || (m.a !== pid && m.b !== pid) || Object.keys(m.answers).length || (s.swapped ||= {})[pid]) return s;
    s.swapped[pid] = true;
    const fresh = s.pool.pop() ?? Math.floor(rnd() * PROMPTS.length);
    m.prompt = fresh; s.usedPrompts.push(fresh); m.swappedBy = pid;
    return s;
  }
  if (s.phase === 'write' && a.type === 'answer') {
    const m = s.matchups[a.m];
    if (!m || (m.a !== pid && m.b !== pid)) return s;
    const c = cleanAnswer(a.text);
    if (!c.ok) return s;
    m.answers[pid] = tidyCase(c.text);
    if (allWritten(s)) startVote(s, now);
  } else if (s.phase === 'vote' && a.type === 'vote') {
    const m = s.matchups[s.m];
    if (!voters(s, m).includes(pid) || (a.pick !== m.a && a.pick !== m.b)) return s;
    m.votes[pid] = a.pick;
    if (voters(s, m).every(v => m.votes[v])) { score(s); s.phase = 'result'; s.deadline = now + TIMES.result; }
  } else if (s.phase === 'finalWrite' && a.type === 'answer') {
    const c = cleanAnswer(a.text);
    if (!c.ok) return s;
    s.final.answers[pid] = tidyCase(c.text);
    if (s.players.every(p => s.final.answers[p.pid] !== undefined)) { s.phase = 'finalVote'; s.deadline = now + TIMES.finalVote; }
  } else if (s.phase === 'finalVote' && a.type === 'vote' && a.pick !== pid && s.final.answers[a.pick]) {
    s.final.votes[pid] = a.pick;
    if (s.players.every(p => s.final.votes[p.pid] || Object.keys(s.final.answers).filter(x => x !== p.pid && s.final.answers[x]).length === 0)) finalScore(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') startVote(s, now);
  else if (s.phase === 'vote') { score(s); s.phase = 'result'; s.deadline = now + TIMES.result; }
  else if (s.phase === 'result') nextMatchup(s, now, rnd);
  else if (s.phase === 'finalWrite') { s.phase = 'finalVote'; s.deadline = now + TIMES.finalVote; }
  else if (s.phase === 'finalVote') finalScore(s, now);
  else if (s.phase === 'finalResult') s.phase = 'over';
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

export function narration(s) {
  switch (s.phase) {
    // Round three (Long game) is worth triple: "Round three, triple stakes." has a clip.
    case 'write': return s.round === 0 ? 'Welcome to Fill in the Funny! Check your phone and answer your two prompts. Funny beats true!' : s.round === 1 ? 'Round two, and points are doubled. Get writing!' : 'Round three, triple stakes. Get writing!';
    case 'vote': { const m = s.matchups[s.m]; return `${PT(s, m.prompt)}.`; }
    case 'finalWrite': return `Final round! Everyone answers the same prompt. ${s.finalPrompt}.`;
    case 'finalVote': return 'Vote for your favorite!';
    // Said as the funniest answer lands (the cue waits for it); both lines have a clip.
    case 'finalResult': { const fp = finalPlan(s); return fp.wins.length > 1 ? "It's a tie!" : fp.wins.length ? 'The room has spoken.' : ''; }
    case 'over': return 'That\'s the game!';
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'write': return { sound: 'join', wait: 800, title: s.round === 0 ? 'Fill in the Funny' : `Round ${s.round + 1}`, sub: s.round === 0 ? 'Answer your prompts' : s.round === 1 ? 'Double points!' : 'Triple points!' };
    case 'vote': { const k = s.m % 4; return { sound: ['stamp', 'whoosh', 'pop', 'join'][k], after: ['stamp', 'lockin', 'stamp', 'pop'][k], wait: 750 }; }   // each matchup opens with a different pair of sounds
    // The result builds: names, then who voted for what, and only then the winner (about 3 s in). The win sound and
    // the crowd land on that last beat, and they change from matchup to matchup.
    case 'result': { const m = s.matchups[s.m], k = s.m % 3, tie = m.count?.[m.a] === m.count?.[m.b]; return { sound: 'drumroll', after: m.sweep ? 'win' : tie ? 'stamp' : ['points', 'safe', 'win'][k], wait: 3600, fx: m.sweep ? 'confetti' : null, react: m.sweep ? 'cheer' : tie ? 'gasp' : ['laugh', 'cheer', 'gasp'][k], flash: m.sweep ? 'gold' : null, flashAt: 3100 }; }
    case 'finalWrite': return { sound: 'drumroll', wait: 1800, title: 'Final Round', sub: 'Everyone answers one prompt', tone: 'night' };
    case 'finalVote': return { sound: 'vote', wait: 400 };
    // The final's reveal runs in beats (finalPlan): a drumroll under the lower answers, then the win sound, confetti
    // and the host's line as the funniest answer lands.
    case 'finalResult': { const fp = finalPlan(s), at = 900 + fp.levels.length * 1100; return fp.wins.length ? { sound: 'drumroll', after: 'win', wait: at + 500, fx: 'confetti', fxAt: at, react: 'cheer', flash: 'gold', flashAt: at } : { sound: 'safe', wait: 900 }; }
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'Funniest in the room', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

// Bots draw their lines from a shuffled bag, so two bots don't hand in the same answer to one prompt.
let botBag = [];
const general = rnd => { if (!botBag.length) botBag = [...BOT_LINES].sort(() => rnd() - 0.5); return botBag.pop(); };
// An answer written for this prompt when there is one. `seat` is which side of the matchup the bot is on (or its
// place at the table in the final), and `turn` moves the starting point from matchup to matchup, so two bots never
// hand in the same line and a bot asked twice says the same thing.
const lastGeneral = {};
const botLine = (rnd, prompt, seat = 0, turn = 0, me = '') => {
  const fits = BOT_ANSWERS[prompt];
  if (fits && seat < fits.length) return fits[(seat + turn) % fits.length];
  const k = me + '|' + prompt; return (lastGeneral[k] = lastGeneral[k] || general(rnd));
};
export function botAct(v, rnd = Math.random) {
  const any = a => a[Math.floor(rnd() * a.length)];
  if (v.phase === 'write') { const todo = v.mine.find(m => m.answer === null); return todo ? { type: 'answer', m: todo.i, text: botLine(rnd, todo.prompt, todo.side, todo.i, v.me) } : null; }
  if (v.phase === 'vote' && v.canVote && !v.voted) return { type: 'vote', pick: any(v.options).pid };
  if (v.phase === 'finalWrite' && v.myFinal === null) return { type: 'answer', text: botLine(rnd, v.prompt, v.seat, 0, v.me) };
  if (v.phase === 'finalVote' && !v.voted && v.options?.length) return { type: 'vote', pick: any(v.options).pid };
  return null;
}

// ---------- views ----------
const board = s => s.players.map(p => ({ name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, round: s.round + 1, scores: board(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), eventId: s.eventId };
  if (s.phase === 'write') { v.waiting = s.players.filter(p => myMatchups(s, p.pid).some(m => m.answers[p.pid] === undefined)).map(p => p.name); v.done = s.players.filter(p => !v.waiting.includes(p.name)).map(p => p.name); v.total = s.players.length; }
  if (s.phase === 'vote' || s.phase === 'result') {
    const m = s.matchups[s.m];
    // Answers are shown anonymously until the result.
    v.prompt = PT(s, m.prompt); v.n = s.m + 1; v.of = s.matchups.length;
    v.answers = [m.a, m.b].map(pid => ({ text: shown(m, pid), house: !m.answers[pid], name: s.phase === 'result' ? nameOf(s, pid) : null, votes: s.phase === 'result' ? m.count[pid] : null, gained: s.phase === 'result' ? m.gained[pid] : null, sweep: s.phase === 'result' && m.sweep === pid, crowd: s.phase === 'result' && m.crowd === pid, voters: s.phase === 'result' ? Object.entries(m.votes).filter(([, x]) => x === pid).map(([p]) => nameOf(s, p)) : [] }));
    v.votesIn = Object.keys(m.votes).length; v.need = voters(s, m).length;
  }
  if (s.phase.startsWith('final')) {
    v.prompt = s.finalPrompt;
    v.answersIn = Object.keys(s.final.answers).length; v.total = s.players.length;
    if (s.phase === 'finalWrite') { v.done = s.players.filter(p => s.final.answers[p.pid] !== undefined).map(p => p.name); v.waiting = s.players.filter(p => s.final.answers[p.pid] === undefined).map(p => p.name); }
    if (s.phase === 'finalVote') v.list = Object.entries(s.final.answers).filter(([, t]) => t).map(([, text]) => ({ text }));
    if (s.phase === 'finalResult') {
      const fp = finalPlan(s), card = a => ({ text: a.text, name: nameOf(s, a.pid), votes: a.votes, pts: a.votes * PTS * 3, voters: Object.entries(s.final.votes).filter(([, x]) => x === a.pid).map(([p]) => nameOf(s, p)) });
      v.list = fp.rest.sort((a, b) => a.votes - b.votes).map(a => ({ ...card(a), beat: fp.levels.indexOf(a.votes) + 1 }));
      v.wins = fp.wins.map(card); v.at = fp.levels.length;
    }
  }
  if (s.phase === 'over') {
    // The answer that won its matchup by the biggest share of votes.
    let best = null;
    for (const m of s.matchups) for (const pid of [m.a, m.b]) { const n = m.count?.[pid] || 0, tot = (m.count?.[m.a] || 0) + (m.count?.[m.b] || 0); if (m.answers[pid] && tot && (!best || n / tot > best.share || (n / tot === best.share && n > best.n))) best = { share: n / tot, n, text: m.answers[pid], name: nameOf(s, pid), prompt: PT(s, m.prompt) }; }
    if (best && best.n) v.quip = best;
  }
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const v = { me: pid, seat: s.players.findIndex(p => p.pid === pid), phase: s.phase, score: s.scores[pid], round: s.round + 1 };
  if (s.phase === 'write') { v.mine = myMatchups(s, pid).map(m => ({ i: m.i, side: m.a === pid ? 0 : 1, prompt: PT(s, m.prompt), answer: m.answers[pid] ?? null, open: !Object.keys(m.answers).length })); v.canSwap = !(s.swapped || {})[pid]; }
  if (s.phase === 'vote' || s.phase === 'result') {
    const m = s.matchups[s.m];
    v.prompt = PT(s, m.prompt);
    v.mineUp = m.a === pid || m.b === pid;
    v.canVote = voters(s, m).includes(pid);
    v.voted = m.votes[pid] || null;
    v.options = [m.a, m.b].map(p => ({ pid: p, text: shown(m, p), house: !m.answers[p] }));
    if (s.phase === 'result' && v.mineUp) v.gained = m.gained[pid];
  }
  if (s.phase.startsWith('final')) {
    v.prompt = s.finalPrompt; v.myFinal = s.final.answers[pid] ?? null; v.voted = s.final.votes[pid] || null;
    if (s.phase === 'finalVote') v.options = Object.entries(s.final.answers).filter(([p, t]) => p !== pid && t).map(([p, text]) => ({ pid: p, text }));
  }
  // Rank by score: equal scores share the place, so everyone tied for the top is "the funniest" (review 7 Dec).
  if (s.phase === 'over' || s.phase === 'finalResult') { const r = board(s); v.rank = r.filter(x => x.score > s.scores[pid]).length + 1; v.of = r.length; v.tied = r.filter(x => x.score === s.scores[pid]).length > 1; }
  return v;
}

// ---------- renderers ----------
// Who has written and who hasn't (DESIGN rule 5): a roster that js/tv.js decorate turns into ticks on the score chips.
const roster = v => (v.done?.length || v.waiting?.length ? `<div class="roster">${[...v.done.map(n => `<span class="chip">✓ ${esc(n)}</span>`), ...v.waiting.map(n => `<span class="chip waiting">✏️ ${esc(n)}</span>`)].join('')}</div>` : '');
let drawnVote = '';
export function renderTV(v, el) {
  document.body.classList.toggle('day', ['result', 'finalResult', 'over'].includes(v.phase));
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'write') h = `<p class="cat">Round ${v.round}${v.round > 1 ? ` · ${v.round > 2 ? 'triple' : 'double'} points` : ''}</p><h2>Answer your prompts</h2><p class="say">Check your phone. Each prompt goes head-to-head against one other player.</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p>${roster(v)}<button class="btn ghost" data-host="next">Stop writing</button>`;
  if (v.phase === 'vote' || v.phase === 'result') {
    // While votes come in, only the progress bar changes: rebuilding the cards made them jump every time someone voted.
    const vkey = `${v.round}.${v.n}`, bar = el.querySelector('.faceoff.vote ~ .meter span');
    if (v.phase === 'vote' && bar && drawnVote === vkey) { bar.style.width = `${v.need ? (100 * v.votesIn) / v.need : 0}%`; return; }
    drawnVote = v.phase === 'vote' ? vkey : '';
    const res = v.phase === 'result', tie = res && v.answers[0].votes === v.answers[1].votes;
    h = `<p class="cat">Matchup ${v.n} of ${v.of} · Round ${v.round}</p><div class="cq">${esc(v.prompt)}</div><div class="faceoff ${v.phase} ${tie ? 'tied' : ''}">${v.answers.map((a, i) => `<div class="fa" ${res ? `data-beat="3" data-beat-class="${tie ? 'tie' : a.votes > v.answers[1 - i].votes ? 'won' : 'lost'}"` : ''} style="animation-delay:${i * 0.25}s"><div class="fa-text">${esc(a.text)}</div>${a.house ? '<div class="fa-house">Out of time: the house wrote this one</div>' : ''}${res ? `<div class="fa-by" data-beat="1">${esc(a.name)}${a.crowd ? ' · 👏 crowd favorite' : ''}</div><div class="fa-voters" data-beat="2">${a.voters.length ? a.voters.map((n, j) => `<i class="sfmini fa-slam" style="--j:${j}" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('') : '<span class="chip none">no votes</span>'}</div>${a.gained ? `<div class="fa-votes" data-beat="3"><b>+${a.gained.toLocaleString()}</b>${a.sweep ? '<i>SWEEP!</i>' : ''}</div>` : ''}` : ''}</div>`).join('<b class="vs">vs</b>')}</div>`;
    h += v.phase === 'vote' ? `<p class="say center">Vote for the funnier answer on your phone!</p><div class="meter"><span style="width:${v.need ? (100 * v.votesIn) / v.need : 0}%"></span></div><button class="btn ghost" data-host="next">Close voting</button>` : '<button class="btn" data-host="next">Next</button>';
  }
  if (v.phase === 'finalWrite') h = `<p class="cat">Final round · triple points</p><div class="cq">${esc(v.prompt)}</div><p class="say">Everyone answers on their phone.</p>${roster(v)}<button class="btn ghost" data-host="next">Stop writing</button>`;
  if (v.phase === 'finalVote') h = `<p class="cat">Final round</p><div class="cq">${esc(v.prompt)}</div><div class="answers">${v.list.map((a, i) => `<div class="ans" style="animation-delay:${i * 0.08}s">${esc(a.text)}</div>`).join('')}</div><p class="say">Vote for your favorite (not your own!)</p><button class="btn ghost" data-host="next">Close voting</button>`;
  // The final in beats (review 7 Dec): the answers lowest first with who wrote them, who voted for them and their points,
  // then they clear and the funniest answer (or a tie) fills the screen with its writer's character and a big "+N".
  if (v.phase === 'finalResult') {
    const faces = l => (l.length ? l.map((n, j) => `<i class="sfmini fa-slam" style="--j:${j}" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('') : '<span class="chip none">no votes</span>');
    const cards = v.list.map(a => `<div class="ffa" data-beat="${a.beat}"><div class="ffa-t">${esc(a.text)}</div><div class="ffa-by">${esc(a.name)}</div><div class="fa-voters">${faces(a.voters)}</div>${a.pts ? `<b class="ffa-pts">+${a.pts.toLocaleString()}</b>` : ''}</div>`).join('');
    const w = v.wins, one = w.length === 1;
    const sub = one ? `<div class="fa-voters ffwho">${faces(w[0].voters)}</div>` : `<div class="fftied">${w.map(a => `<span>“${esc(a.text)}” <small>${esc(a.name)}</small></span>`).join('')}</div>`;
    const top = w.length ? resultBeat({ at: v.at, kick: 'Funniest answer', who: w.map(a => a.name), line: one ? `“${w[0].text}”` : 'Tied for funniest!', sub, pts: w[0].pts }) : '';
    // The lower answers and the winner share one spot: the cards clear (fold) as the winner comes up in their place.
    h = `<p class="cat">Final round · triple points</p><div class="cq ffq">${esc(v.prompt)}</div><div class="ffstage">${cards ? `<div class="ffgrid n${Math.min(v.list.length, 9)}" ${w.length ? `data-beat="${v.at + 1}" data-beat-class="fold"` : ''}>${cards}</div>` : ''}${top}</div><button class="btn" data-host="next">See the winner</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} is the funniest!`))}</h2>${v.quip ? `<div class="quip"><small>Quip of the night · ${esc(v.quip.prompt)}</small><b>“${esc(v.quip.text)}”</b><span>${esc(v.quip.name)}</span></div>` : ''}<div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ${['vote', 'result'].includes(v.phase) ? 'bare' : ''}">${h}</div>${scores}</div>`;
}

// "Stuck? Give me one" (DESIGN rule 10): an answer written for this prompt when there is one, a different one each tap.
let stuckAt = 0;
const stuck = prompt => { const fits = BOT_ANSWERS[prompt]; if (fits?.length) return fits[(stuckAt++ + Math.floor(Math.random() * fits.length)) % fits.length]; return BOT_LINES[Math.floor(Math.random() * BOT_LINES.length)]; };
export function renderPhone(v, el, send) {
  let h = '';
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2>';
  else if (v.phase === 'write') {
    const todo = v.mine.find(m => m.answer === null);
    h = todo ? `<p class="muted">Prompt ${v.mine.indexOf(todo) + 1} of ${v.mine.length}</p><p class="tq small">${esc(todo.prompt)}</p><form id="ff"><input id="fa" maxlength="45" autocomplete="off" required placeholder="Make it funny…"><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form><button class="btn ghost" id="safety" type="button">💡 Stuck? Give me one</button>${v.canSwap && todo.open ? `<button class="btn ghost" id="swapp" type="button">🔄 New prompt (once a game)</button>` : ''}` : '<h2>All done!</h2><p class="say">Waiting for everyone else…</p>';
    if (todo) { el.innerHTML = h; const f = el.querySelector('#ff'); f.querySelector('input').focus(); el.querySelector('#swapp')?.addEventListener('click', e => { e.currentTarget.disabled = true; send({ type: 'swap', m: todo.i }); }); el.querySelector('#safety').onclick = () => { f.querySelector('input').value = stuck(todo.prompt); }; f.onsubmit = e => { e.preventDefault(); const r = cleanAnswer(f.querySelector('input').value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; send({ type: 'answer', m: todo.i, text: t }); }); }; return; }
  } else if (v.phase === 'vote') h = `<p class="tq small">${esc(v.prompt)}</p>${v.mineUp ? '<h2>That\'s yours!</h2><p class="say">Sit back while the room votes.</p>' : v.canVote ? `<h2>Which is funnier?</h2><div class="opts">${v.options.map(o => `<button class="opt ${v.voted === o.pid ? 'on' : ''}" data-pick="${esc(o.pid)}">${esc(o.text)}${o.house ? '<small class="ohouse">written by the house</small>' : ''}</button>`).join('')}</div>` : '<p class="say">Watch the TV!</p>'}`;
  else if (v.phase === 'result') h = `<p class="tq small">${esc(v.prompt)}</p>${v.mineUp ? `<h2 class="${v.gained ? 'win' : ''}">+${v.gained}</h2>` : ''}<p class="muted">${v.score.toLocaleString()} points</p>`;
  else if (v.phase === 'finalWrite') {
    if (v.myFinal === null) { el.innerHTML = `<p class="muted">Final round</p><p class="tq small">${esc(v.prompt)}</p><form id="ff"><input id="fa" maxlength="45" autocomplete="off" required><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form><button class="btn ghost" id="safety" type="button">💡 Stuck? Give me one</button>`; const f = el.querySelector('#ff'); f.querySelector('input').focus(); el.querySelector('#safety').onclick = () => { f.querySelector('input').value = stuck(v.prompt); }; f.onsubmit = e => { e.preventDefault(); const r = cleanAnswer(f.querySelector('input').value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; send({ type: 'answer', text: t }); }); }; return; }
    h = '<h2>Answer in!</h2><p class="say">Waiting for everyone…</p>';
  } else if (v.phase === 'finalVote') h = `<p class="tq small">${esc(v.prompt)}</p><h2>Vote for your favorite</h2><div class="opts">${v.options.map(o => `<button class="opt ${v.voted === o.pid ? 'on' : ''}" data-pick="${esc(o.pid)}">${esc(o.text)}</button>`).join('')}</div>`;
  else if (v.phase === 'finalResult' || v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? (v.tied ? 'Tied for funniest!' : 'You\'re the funniest!') : `You came ${v.rank}${v.tied ? ' (tied)' : ''} of ${v.of}`}</h2><p class="say">${v.score.toLocaleString()} points</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => send({ type: 'vote', pick: b.dataset.pick })));
}

// The audience votes on each matchup too; their favorite gets a small bonus.
export function audienceView(s, pid) {
  if (s.phase !== 'vote') return null;
  const m = s.matchups[s.m];
  if (!m.answers[m.a] || !m.answers[m.b]) return null;
  return { q: PT(s, m.prompt), options: [m.a, m.b].map(p => ({ v: p, label: shown(m, p) })), picked: m.aud?.[pid] || null };
}
export function audienceAct(s, pid, a) {
  if (s.phase !== 'vote' || a?.type !== 'aud') return;
  const m = s.matchups[s.m];
  if (a.pick === m.a || a.pick === m.b) (m.aud = m.aud || {})[pid] = a.pick;
}
PROMPTS.push(...[...MORE_PROMPTS, ...(SLANG ? SLANG_PROMPTS : [])].filter((p, i, a) => !PROMPTS.includes(p) && a.indexOf(p) === i));   // no repeats
const WINTER_AT = PROMPTS.length; PROMPTS.push(...WINTER_PROMPTS);   // in December, a couple per game come first (js/season.js)
