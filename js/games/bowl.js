// Name Jar (was Salad Bowl; renamed 11 Dec): everyone secretly adds names to the bowl. Two teams play three rounds with the same names:
// 1) describe it, 2) one word only, 3) act it out. (The old parlour game.)
import { esc, resultBeat, payCard } from '../ui.js';
import { quote } from '../reel.js';
import { typedMatch, logTyped, settleCall, callHtml, wireCall, callResultHtml, typeHtml, wireType, tickerHtml } from './watch.js';
import { isRude } from '../names.js';
import { freshFirst, remember, nextOf } from './cards.js';

export const meta = {
  noBots: true,   // this game is about moving, miming or talking aloud, which a bot can't do (Tom, 22 Dec)
  id: 'bowl',
  teams: true,   // players choose their side on the join screen
  name: 'Name Jar',
  min: 4,
  max: 20,
  mins: 20,
  blurb: 'Describe it, one word, then act it out. Same names, three rounds.',
};

export const BANK = [
  'Santa Claus', 'The Tooth Fairy', 'Abraham Lincoln', 'Albert Einstein', 'Cinderella', 'A pirate', 'Robin Hood', 'Sherlock Holmes', 'King Arthur', 'A mermaid',
  'The Easter Bunny', 'Dracula', 'Frankenstein', 'A cowboy', 'An astronaut', 'A ninja', 'Bigfoot', 'Hercules', 'Pinocchio', 'Little Red Riding Hood',
  'A lifeguard', 'A mad scientist', 'Napoleon', 'Cleopatra', 'George Washington', 'A firefighter', 'Goldilocks', 'Peter Pan', 'A ballerina', 'A zombie',
  'A wizard', 'A dinosaur', 'The Statue of Liberty', 'A lumberjack', 'A clown', 'A magician', 'Rapunzel', 'A sumo wrestler', 'The Loch Ness Monster', 'A knight',
  'Jack and the Beanstalk', 'A chef', 'A mummy', 'Romeo', 'A superhero', 'A gorilla', 'A penguin', 'A kangaroo', 'A yeti', 'Mother Goose',
  // 23 Dec, more content (Tom: more questions and prompts; on screen only, nothing here is read aloud)
  'Medusa', 'Zeus', 'Poseidon', 'Julius Caesar', 'Leonardo da Vinci', 'William Shakespeare', 'Mozart', 'Beethoven', 'Marie Curie', 'Isaac Newton',
  'Amelia Earhart', 'Marco Polo', 'Joan of Arc', 'Queen Elizabeth', 'Benjamin Franklin', 'Galileo', 'Vincent van Gogh', 'Harry Houdini',
  'Neil Armstrong', 'King Tut', 'Captain Hook', 'Sleeping Beauty', 'Snow White', 'Hansel and Gretel', 'The Big Bad Wolf', 'The Three Little Pigs',
  'The Pied Piper', 'Humpty Dumpty', 'Old MacDonald', 'Little Bo Peep', 'The Gingerbread Man', 'Rumpelstiltskin', 'Aladdin', 'The Genie of the lamp',
  'Paul Bunyan', 'Cupid', 'Jack Frost', 'Father Time', 'The Sandman', 'The Headless Horseman', 'The Boogeyman', 'A leprechaun', 'A unicorn',
  'A dragon', 'A troll', 'A centaur', 'A cyclops', 'A werewolf', 'A vampire', 'A ghost', 'A witch', 'A fairy godmother', 'An alien', 'A robot',
  'A caveman', 'A gladiator', 'A Viking', 'A samurai', 'A pharaoh', 'A king', 'A queen', 'A court jester', 'A spy', 'A detective', 'A judge',
  'A burglar', 'A bodyguard', 'A bank robber', 'A treasure hunter', 'A lion tamer', 'A tightrope walker', 'A ventriloquist', 'A mime', 'A juggler',
  'A rock star', 'An opera singer', 'A drummer', 'A conductor', 'A tap dancer', 'A figure skater', 'A gymnast', 'A boxer', 'A jockey',
  'A race car driver', 'A goalkeeper', 'A referee', 'A cheerleader', 'A surfer', 'A skydiver', 'A scuba diver', 'A mountain climber', 'A beekeeper',
  'A farmer', 'A dentist', 'A plumber', 'A librarian', 'A mail carrier', 'A bus driver', 'A taxi driver', 'A pilot', 'A flight attendant', 'A barber',
  'A baker', 'A waiter', 'A butcher', 'A gardener', 'A janitor', 'A construction worker', 'An electrician', 'A window washer', 'A weather forecaster',
  'A news anchor', 'A wedding photographer', 'A fashion model', 'A tour guide', 'A lost tourist', 'A crossing guard', 'A babysitter',
  'A substitute teacher', 'A school principal', 'A gym teacher', 'A grumpy neighbor', 'A nosy neighbor', 'A wedding singer', 'A bride', 'A groom',
  'A flower girl', 'A newborn baby', 'A toddler', 'A grandma', 'A teenager', 'A giant', 'An elf', 'A snowman', 'A scarecrow', 'The Trojan Horse',
  'The Mona Lisa', 'The Great Sphinx', 'A monkey', 'An octopus', 'A flamingo', 'A sloth', 'A camel', 'A shark', 'A peacock', 'A parrot', 'A skunk',
  'A crab', 'A porcupine', 'A giraffe', 'A chameleon', 'A raccoon', 'A lobster', 'A hippo', 'An ostrich',
];
export const TEAMS = ['Team Sun', 'Team Moon'];
// A silent guess counts by the last name too ("Einstein" for Albert Einstein, "Santa" for Santa Claus), as it would out loud.
const FIRST = { santaclaus: 'santa', kingtut: 'tutankhamun', thelochnessmonster: 'nessie', bigfoot: 'sasquatch', ayeti: 'abominable snowman', amailcarrier: 'mailman', ajanitor: 'cleaner', aflightattendant: 'stewardess', ahippo: 'hippopotamus', acourtjester: 'jester' };
export function nameMatch(guess, name) {
  if (typedMatch(guess, name)) return true;
  const n = String(name || '').trim(), also = FIRST[n.toLowerCase().replace(/[^a-z]/g, '')];
  if (also && typedMatch(guess, also)) return true;
  const w = n.split(/\s+/), last = w[w.length - 1];
  // Two or three names in capitals is a person; "A mad scientist", "The Mona Lisa" and "Snow White" are not.
  return w.length > 1 && w.length < 4 && w.every(x => /^[A-Z]/.test(x)) && !/^(a|an|the|old|little|big|king|queen|captain|mother|father|jack|snow|sleeping|peter|robin)$/i.test(w[0]) && last.length > 3 && typedMatch(guess, last);
}
const T = s => s.teamNames || TEAMS;   // the names the players gave their teams on the join screen, if they did
export const ROUNDS = [
  { name: 'Describe it', rule: 'Say anything except the name itself.', short: 'Describe' },
  { name: 'One word', rule: 'Just ONE word per name. Choose wisely!', short: 'One word' },
  { name: 'Act it out', rule: 'No talking! Charades only.', short: 'Act it out' },
];
export const ONE_WORD = 1;
export const REV = '2026-12-25-oneskip';   // was '2026-12-19-skip'   // phones can skip naming (TV picks); was '2026-12-12-pay'   // the phone's own result card after each turn   // foggy turns (letters hidden on the giver's phone); bots never give clues to people
export const TIMES = { callWait: 8000, submit: 90000, ready: 25000, turn: 45000, turnEnd: 8000, roundEnd: 10000 };   // 8 Dec: the result plays in beats
const PER_PLAYER = 3;
export const MAX_NAMES = 30;

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const key = t => String(t || '').toLowerCase().replace(/^(a|an|the)\s+/, '').replace(/[^a-z0-9]/g, '');

export function cleanName(t) {
  const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (x.length < 2) return { ok: false, why: 'Add a name.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: x };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const sameCrowd = prev?.teamOf && players.every(p => prev.teamOf[p.pid] !== undefined) && Math.abs(players.filter(p => prev.teamOf[p.pid] === 0).length * 2 - players.length) <= 1;
  const teamOf = {};
  // Teams the players chose on the join screen win, as long as each side has at least two people.
  const chosen = opts?.teams && players.every(p => opts.teams[p.pid] === 0 || opts.teams[p.pid] === 1) && [0, 1].every(t => players.filter(p => opts.teams[p.pid] === t).length >= 2);
  if (chosen) players.forEach(p => (teamOf[p.pid] = opts.teams[p.pid]));
  else if (sameCrowd) players.forEach(p => (teamOf[p.pid] = prev.teamOf[p.pid]));
  else shuffle(players.map(p => p.pid), rnd).forEach((pid, i) => (teamOf[pid] = i % 2));
  return {
    game: 'bowl',
    teamNames: Array.isArray(opts?.teamNames) && opts.teamNames.length === 2 ? opts.teamNames.map((n, i) => String(n || TEAMS[i]).slice(0, 18)) : null,
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    teamOf, teamScore: [0, 0], subs: {}, names: [], bowl: [],
    round: 0, roundNo: 0, turn: 0, giverIdx: [0, 0], first: Math.floor(rnd() * 2),
    phase: 'submit', deadline: Date.now() + TIMES.submit,
    card: null, log: [], eventId: 0, lastEvent: null, lastTurn: null, carry: 0, hist: [], calls: {}, typed: [],
    usedFill: (prev?.usedFill || []).filter(i => i < BANK.length),   // the TV's own names it has topped the jar up with
  };
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const team = (s, t) => s.players.filter(p => s.teamOf[p.pid] === t).map(p => p.pid);
const playing = s => (s.turn + s.first) % 2;
// Bots never give clues to people (Tom, 8 Dec, C105: a bot giver tapped "got" for its human team); they only make the
// Over/Under call. A team of bots only (a test room) still has its bots take turns.
export const isBot = pid => String(pid).startsWith('bot-');
const givers = (s, t) => { const all = team(s, t), people = all.filter(p => !isBot(p)); return people.length ? people : all; };
const giver = s => { const t = givers(s, playing(s)); return t[s.giverIdx[playing(s)] % t.length]; };
const event = (s, name) => { s.eventId++; s.lastEvent = name; };

function fillBowl(s, rnd) {
  const seen = new Set();
  const names = [];
  // A big room (6 Dec): at most MAX_NAMES in the bowl, since every name is played three times (20 players' 60 names
  // did not finish in 25 minutes). Names go in a round at a time, so everyone still has one or two of theirs in.
  for (let k = 0; k < PER_PLAYER; k++) for (const p of shuffle([...s.players], rnd)) { const t = (s.subs[p.pid] || [])[k], kk = t && key(t); if (kk && !seen.has(kk) && names.length < MAX_NAMES) { seen.add(kk); names.push(t); } }
  const want = Math.min(MAX_NAMES, Math.max(10, s.players.length * PER_PLAYER));
  const fill = [];
  for (const i of freshFirst(BANK.map((_, k) => k), s.usedFill, rnd)) { if (names.length >= want) break; const t = BANK[i], k = key(t); if (!seen.has(k)) { seen.add(k); names.push(t); fill.push(i); } }
  s.usedFill = remember(s.usedFill, fill, BANK.length);
  s.names = names;
}

function startRound(s, now, rnd) {
  s.bowl = shuffle(s.names.map((_, i) => i), rnd);
  s.roundPts = [0, 0];
  toReady(s, now);
  s.newRound = true;
}
// The clue-giver's Start waits until the other team has made its Over/Under call, or 8 s (review 7 Dec: Start could
// be pressed at once, and the call is only taken before the turn).
function toReady(s, now) { s.phase = 'ready'; s.roundNo++; s.readyAt = now; s.startOk = false; s.deadline = now + TIMES.ready; s.line = lineFor(s); }
// The Over/Under number (Tom's flag 224, 25 Dec: One word opened at 6½, the average of the describing round). Names go slower
// with one word or in mime, so turns from an easier round count for less, turns from this round count double, and the number is
// never more than what is left in the jar.
const PACE = [1, 0.55, 0.6];
export function lineFor(s) {
  let sum = 0, w = 0; for (const t of s.turnLog || []) { const k = t.round === s.round ? 2 : 1; sum += k * t.got * PACE[s.round] / PACE[t.round]; w += k; }
  const n = w ? Math.round(sum / w) : 2;
  return Math.max(0, Math.min(Math.max(1, n), s.bowl.length - 1)) + 0.5;
}
const callsIn = s => team(s, 1 - playing(s)).every(pid => s.calls?.[pid] !== undefined);

function draw(s) { s.card = s.bowl.length ? s.bowl.pop() : null; }
// Foggy turn (Tom, 10 Dec: "a twist where maybe a few options would blur words on the reader's phone, maybe hide select
// letters... make that an infrequent type of twist"): about one turn in eight, never the night's first, the clue-giver
// sees each name with some letters hidden. Picked from the bowl's names and the turn number, so no random draw moves.
const hashOf = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// Off since 25 Dec (Tom's flag 226: "Don't know if we want the words with the blank letters"). FOG = true brings it back.
export const FOG = false;
const isFog = s => FOG && !!(s.hist?.length) && (hashOf(s.names.join('|') + '#' + s.roundNo) % 8 === 3);
// Every word keeps its first letter; about one letter in three after it becomes a blank.
export function fogName(name) {
  const off = hashOf(String(name)) % 3;
  return String(name).split(/([\s-]+)/).map((w, n) => /^[\s-]+$/.test(w) || w.length < 3 ? w : [...w].map((c, j) => (j > 0 && /[a-z0-9]/i.test(c) && (j + off + n) % 3 === 0 ? '_' : c)).join('')).join('');
}

function endTurn(s, now) {
  const got = s.log.filter(l => l.result === 'got').length, other = 1 - playing(s);
  const call = settleCall(s.calls, team(s, other), got, s.line);
  if (call.right) { s.teamScore[other]++; (s.callPts ||= [0, 0])[other]++; (s.roundPts ||= [0, 0])[other]++; }
  (s.hist ||= []).push(got); s.calls = {}; s.typed = [];
  (s.turnLog ||= []).push({ round: s.round, giver: nameOf(s, giver(s)), team: playing(s), got });   // for the round's best turn
  if (got > 1) (s.reel ||= []).push({ pid: giver(s), t: playing(s), r: s.round, n: got, names: s.log.filter(l => l.result === 'got').map(l => l.name).slice(0, 2) });   // for the highlight reel
  s.lastTurn = { team: playing(s), giver: nameOf(s, giver(s)), giverPid: giver(s), log: s.log, round: s.round, call, roundPts: [...(s.roundPts || [0, 0])], id: (s.hist || []).length };
  s.giverIdx[playing(s)]++;
  s.card = null; s.fog = false;
  if (s.aside?.length) s.bowl = [...s.aside, ...s.bowl]; s.aside = [];
  if (!s.bowl.length) {
    s.phase = 'roundEnd';
    s.deadline = now + TIMES.roundEnd + (s.round === ROUNDS.length - 1 && s.skipped ? 3000 : 0);   // room for the toughest names
  } else {
    s.turn++;
    s.phase = 'turnEnd';
    s.deadline = now + TIMES.turnEnd;
  }
}

function afterRoundEnd(s, now, rnd) {
  s.round++;
  s.turn++;   // the other team starts the next round
  if (s.round >= ROUNDS.length) { s.phase = 'over'; s.deadline = 0; s.roundNo++; return; }
  startRound(s, now, rnd);
}

function gotIt(s, now, by) {
  s.log.push({ name: s.names[s.card], result: 'got', by });
  s.teamScore[playing(s)]++; (s.roundPts ||= [0, 0])[playing(s)]++;
  event(s, 'got');
  draw(s);
  if (s.card === null) endTurn(s, now);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a) return s;
  if (s.phase === 'submit' && a.type === 'names' && Array.isArray(a.names) && !s.subs[pid]) {
    const list = a.names.slice(0, PER_PLAYER).map(cleanName).filter(r => r.ok).map(r => r.text);
    if (list.length || a.skip) s.subs[pid] = list;   // skip (review 19 Dec): the TV picks this player's names from its jar
    if (s.players.every(p => s.subs[p.pid])) { fillBowl(s, rnd); startRound(s, now, rnd); }
  } else if (s.phase === 'ready' && a.type === 'start' && pid === giver(s) && (s.startOk || a.host)) {
    s.phase = 'turn'; s.newRound = false; s.deadline = now + TIMES.turn; s.log = []; s.snipes = {}; s.fog = isFog(s); draw(s); event(s, 'start');
  } else if (s.phase === 'turn' && pid === giver(s) && a.card === s.card && s.card !== null) {
    if (a.type === 'got') gotIt(s, now); else if (a.type === 'skip' && s.bowl.length) {
      s.log.push({ name: s.names[s.card], result: 'skip' });
      (s.skipped ||= {})[s.card] = (s.skipped[s.card] || 0) + 1;   // for the end-of-game recap (C104)
      // One word (Tom's flag 225, 25 Dec): a skipped name is out for this turn, so nobody can come back to it with a second
      // word; it goes back in the jar for the next team. In the other rounds it goes to the bottom of the bowl.
      if (s.round === ONE_WORD) (s.aside ||= []).push(s.card); else s.bowl.unshift(s.card);
      event(s, 'skip');
      draw(s);
    }
  } else if (s.phase === 'ready' && a.type === 'call' && s.teamOf[pid] !== playing(s)) { (s.calls ||= {})[pid] = !!a.over; if (callsIn(s)) s.startOk = true; }
  else if (s.phase === 'turn' && a.type === 'guess' && s.teamOf[pid] === playing(s) && pid !== giver(s) && s.card !== null) {
    const ok = typedMatch(a.text, s.names[s.card]);
    logTyped(s, nameOf(s, pid), a.text, ok);
    if (ok) gotIt(s, now, pid);
  } else if (s.phase === 'turn' && a.type === 'snipe' && s.teamOf[pid] !== playing(s) && s.card !== null) {
    // Guess along (review 19 Dec, Tom's pick): the waiting team types silent guesses. The first right one for a name
    // scores their team a point, once per name per turn.
    const ok = nameMatch(a.text, s.names[s.card]), other = 1 - playing(s);
    s.snipes ||= {};
    (s.snipeTry ||= {})[pid] = { text: String(a.text || '').slice(0, 40), ok: ok && !s.snipes[s.card], card: s.card };
    if (ok && !s.snipes[s.card]) { s.snipes[s.card] = pid; s.teamScore[other]++; (s.roundPts ||= [0, 0])[other]++; (s.snipePts ||= [0, 0])[other]++; event(s, 'snipe'); }
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'submit') { fillBowl(s, rnd); startRound(s, now, rnd); }
  else if (s.phase === 'ready') act(s, giver(s), { type: 'start', host: true }, now, rnd);
  else if (s.phase === 'turn') { if (s.card !== null) s.bowl.push(s.card); endTurn(s, now); }
  else if (s.phase === 'turnEnd') toReady(s, now);
  else if (s.phase === 'roundEnd') afterRoundEnd(s, now, rnd);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'ready' && !s.startOk && (callsIn(s) || now >= (s.readyAt || 0) + TIMES.callWait)) { s.startOk = true; return s; }
  if (!s.deadline || now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

// Music by step (gap review, check 2): the theme's tense part while a team is guessing against the clock; the turn's
// result keeps it low (renderTV).
export const tense = s => s.phase === 'turn';

// Host reactions to a turn (check 4): picked by how the turn went, none with a name in it. Silent until recorded.
const REACT = {
  zero: ['Not one! The jar wins that round.', 'Zero. The jar is laughing at us.', 'Nothing! Shake it off.'],
  few: ['A slow start. That jar is tricky.', 'Every name counts.', 'A couple in the bag.'],
  good: ['Nice clues!', 'Now that is teamwork.', 'The jar is getting lighter.'],
  great: ['What a turn!', 'That team is on fire!', 'Look at them go!'],
  callRight: ['The other team called it!', 'Right call! A point from the sidelines.'],
  callWrong: ['Wrong call from the sidelines.', 'Nobody saw that coming.'],
};
const pickIn = (a, n) => a[Math.abs(n) % a.length];
export function turnReact(s) {
  const lt = s.lastTurn; if (!lt) return '';
  const got = lt.log.filter(l => l.result === 'got').length, n = lt.id || 0;
  const how = got === 0 ? 'zero' : got <= 2 ? 'few' : got <= 5 ? 'good' : 'great';
  return pickIn(REACT[how], n) + (lt.call && lt.call.call !== null ? ' ' + pickIn(REACT[lt.call.right ? 'callRight' : 'callWrong'], n) : '');
}
export const REACTIONS = Object.values(REACT).flat();

// Your own result on your phone as the turn's result lands (check 6): your team's haul, or your Over/Under call.
function payFor(s, pid) {
  const lt = s.lastTurn; if (!lt) return null;
  const got = lt.log.filter(l => l.result === 'got').length, key = 'bw' + lt.id, mine = s.teamOf[pid] === lt.team;
  if (mine) return pid === lt.giverPid
    ? { key, head: got ? `Your clues got ${got}!` : 'The jar won that one', pts: got, good: got > 0, sub: got >= 5 ? 'Great clues' : '' }
    : { key, head: got ? `Your team got ${got}!` : 'None that turn', pts: got, good: got > 0, sub: `${lt.giver} gave the clues` };
  const c = lt.call;
  if (!c || c.call === null) return { key, head: `${T(s)[lt.team]} got ${got}`, pts: 0, good: false, sub: 'Your team is up soon' };
  return c.right ? { key, head: `Your team called ${c.call ? 'Over' : 'Under'}: right!`, pts: 1, good: true, sub: `They got ${got}` } : { key, head: `Your team called ${c.call ? 'Over' : 'Under'}: wrong`, pts: 0, good: false, sub: `They got ${got}` };
}

const winnerLine = s => (s.teamScore[0] === s.teamScore[1] ? 'It\'s a tie!' : `${T(s)[s.teamScore[0] > s.teamScore[1] ? 0 : 1]} wins!`);
export function narration(s) {
  if (s.phase === 'submit') return 'Welcome to Name Jar! Everyone, secretly add three names to the jar. Famous people, characters, anyone your group would know.';
  if (s.phase === 'ready') return `${s.newRound ? `Round ${s.round + 1}: ${ROUNDS[s.round].name}. ${ROUNDS[s.round].rule} ` : ''}${T(s)[playing(s)]}, you're up.`;   // recorded (the giver's name is on the TV and phones; a line with a name is silent)
  if (s.phase === 'turnEnd') return `Time! ${s.lastTurn.log.filter(l => l.result === 'got').length} for ${T(s)[s.lastTurn.team]}. ${turnReact(s)}`;
  if (s.phase === 'roundEnd') return turnReact(s) + ' ' + (s.round + 1 < ROUNDS.length ? `The jar is empty! Same names again, but now: ${ROUNDS[s.round + 1].name}.` : 'The jar is empty!');
  if (s.phase === 'over') return winnerLine(s);
  return '';
}

export function cue(s) {
  if (s.phase === 'submit') return { sound: 'join', wait: 800, title: 'Name Jar', sub: 'Add 3 names to the jar' };
  if (s.phase === 'ready') return s.newRound ? { sound: 'join', wait: 700, title: `Round ${s.round + 1}`, sub: ROUNDS[s.round].name } : { sound: 'join', wait: 300 };   // review 7 Dec: the round card came on every turn
  if (s.phase === 'turn') return { sound: 'vote', wait: 200 };
  if (s.phase === 'turnEnd') return { sound: 'drumroll', wait: 300 };
  if (s.phase === 'roundEnd') return { sound: 'win', wait: 900, title: 'Jar empty!', sub: s.round + 1 < ROUNDS.length ? `Next: ${ROUNDS[s.round + 1].name}` : 'Final scores', fx: 'confetti' };
  if (s.phase === 'over') return { sound: 'win', wait: 1600, title: 'Game Over', sub: winnerLine(s), tone: 'dawn', fx: 'confetti' };
  return null;
}

export function cueEvent(s) {
  if (s.lastEvent === 'got') return { id: s.eventId, sound: 'safe', say: '' };
  if (s.lastEvent === 'skip') return { id: s.eventId, sound: 'tick', say: '' };
  if (s.lastEvent === 'start' && s.fog) return { id: s.eventId, sound: 'twist', fx: 'shake', say: '' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'submit' && !v.submitted) return { type: 'names', names: [...new Set([0, 1, 2].map(() => BANK[nextOf('bowl-bot', BANK.length, rnd)]))] };
  if (v.phase === 'ready' && v.callLine && v.myCall === null) return { type: 'call', over: rnd() < 0.5 };
  if (v.phase === 'ready' && v.isGiver && v.startOk) return { type: 'start' };
  if (v.phase === 'turn' && v.isGiver && v.card) return { type: rnd() < 0.75 ? 'got' : 'skip', card: v.cardId };
  return null;
}

// ---------- views ----------
export function tvView(s, now = Date.now()) {
  const v = {
    phase: s.phase, round: s.round, rounds: ROUNDS, playing: playing(s),
    teams: T(s).map((name, t) => ({ name, score: s.teamScore[t], members: team(s, t).map(p => nameOf(s, p)) })),
    giver: nameOf(s, giver(s)), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    inBowl: s.bowl.length + (s.card !== null ? 1 : 0) + (s.aside?.length || 0), total: s.names.length, fog: s.phase === 'turn' && !!s.fog,
    got: s.log.filter(l => l.result === 'got').length,
    typed: s.phase === 'turn' ? s.typed || [] : [], callLine: s.line, callsIn: Object.keys(s.calls || {}).length,
    // the name just guessed, shown big before it drops into the bowl (Tom, 3 Dec)
    snipes: s.phase === 'turn' ? Object.keys(s.snipes || {}).length : 0,
    lastGot: s.phase === 'turn' ? (l => (l && l.result === 'got' ? { name: l.name, n: s.log.length } : null))(s.log[s.log.length - 1]) : null,
  };
  // The toughest names of the night (Tom, 8 Dec, C104: the "still in the bowl" recap never showed, since every round
  // empties the bowl): the most-skipped names, as a beat after the last round's tally.
  if (s.phase === 'roundEnd' && s.round === ROUNDS.length - 1) v.tough = Object.entries(s.skipped || {}).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 3).map(([i, n]) => ({ name: s.names[i], n }));
  if (s.phase === 'submit') { v.done = s.players.filter(p => s.subs[p.pid]).map(p => p.name); v.waiting = s.players.filter(p => !s.subs[p.pid]).map(p => p.name); }
  if (['turnEnd', 'roundEnd'].includes(s.phase) && s.lastTurn) v.lastTurn = s.lastTurn;
  // The round's best turn, spotlighted when the jar empties (review 19 Dec, Tom's pick). Only a clear best, of 2 or more.
  if (s.phase === 'roundEnd') { const ts = (s.turnLog || []).filter(x => x.round === s.round).sort((a, b) => b.got - a.got); if (ts[0] && ts[0].got >= 2 && ts[0].got > (ts[1]?.got ?? -1)) v.bestTurn = ts[0]; }
  if (s.phase === 'ready') v.startOk = !!s.startOk;
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const t = s.teamOf[pid];
  const v = { phase: s.phase, round: s.round, team: T(s)[t], teamIdx: t, teamNames: T(s), playing: playing(s), isGiver: pid === giver(s), giver: nameOf(s, giver(s)), scores: [...s.teamScore] };
  if (s.phase === 'ready' && v.isGiver) v.startOk = !!s.startOk;
  if (s.phase === 'submit') { v.submitted = !!s.subs[pid]; v.mine = s.subs[pid] || null; return v; }
  if (s.phase === 'turn' && v.isGiver && s.card !== null) { v.card = s.fog ? fogName(s.names[s.card]) : s.names[s.card]; v.fog = !!s.fog; v.cardId = s.card; v.got = s.log.filter(l => l.result === 'got').length; v.canSkip = s.bowl.length > 0; }
  if (s.phase === 'ready' && t !== playing(s)) { v.callLine = s.line; v.myCall = s.calls?.[pid] ?? null; }
  if (s.phase === 'turn') v.fog = !!s.fog;
  if (s.phase === 'turn' && t === playing(s) && !v.isGiver) { v.canType = false;   // out loud only (Tom, 3 Dec): the clue-giver taps who got it
    v.myLast = [...(s.typed || [])].reverse().find(x => x.name === nameOf(s, pid)) || null; }
  if (s.phase === 'turn' && v.isGiver) v.typed = s.typed || [];
  if (s.phase === 'turn' && t !== playing(s)) { const tr = s.snipeTry?.[pid]; v.snipe = tr && tr.card === s.card ? tr : null; v.sniped = Object.keys(s.snipes || {}).length; v.cardNo = s.log.length; }
  if (['turnEnd', 'roundEnd'].includes(s.phase)) v.pay = payFor(s, pid);
  if (s.phase === 'over') v.won = s.teamScore[t] > s.teamScore[1 - t];
  return v;
}

// ---------- renderers ----------
const roundPills = r => `<div class="bpills">${ROUNDS.map((x, i) => `<span class="${i === r ? 'on' : i < r ? 'past' : ''}">${i + 1}. ${esc(x.short)}</span>`).join('')}</div>`;
export function renderTV(v, el) {
  if (v.phase === 'turnEnd' || v.phase === 'roundEnd') import('../sfx.js').then(m => m.holdMusic(0.45, 0.6)).catch(() => {});   // the result keeps the music low (check 2)
  document.body.classList.toggle('day', v.phase !== 'submit');
  // A right Over/Under call's point lands on the team's score with the call's beat (rule 2), not before it.
  const lt = v.lastTurn, callTeam = lt && lt.call?.right ? 1 - lt.team : -1, gotN = lt ? lt.log.filter(l => l.result === 'got').length : 0, callBeat = lt?.call && lt.call.call !== null ? 2 : 0;
  const tscore = (t, i) => (i === callTeam && callBeat ? `<div class="tscore"><span class="tsnow" data-beat="${callBeat}">${t.score}</span><span class="tswas">${t.score - 1}</span></div>` : `<div class="tscore">${t.score}</div>`);
  const teams = `<div class="side">${v.teams.map((t, i) => `<div class="scores team t${i} ${v.playing === i && !['over', 'submit'].includes(v.phase) ? 'ctl' : ''}"><h3>${esc(t.name)}</h3>${tscore(t, i)}<p class="muted small cmems">${t.members.map(n => `<span class="cmem"><i class="tface" data-face="${esc(n)}"></i>${esc(n)}</span>`).join(' ')}</p></div>`).join('')}</div>`;
  // How full the jar's picture is: empty, a few, half, most, all (art/bowl/jar-0..4, tools/clips/jarkit.py).
  const full = v.inBowl ? Math.min(4, Math.max(1, Math.ceil(4 * v.inBowl / Math.max(v.total || 0, v.inBowl)))) : 0;
  const bowl = `<div class="saladbowl j${full}"><div class="jtag"><span data-pop="b${v.round}-${v.inBowl}" data-snd="none">${v.inBowl}</span><small>in the jar</small></div></div>`;
  let h = '';
  if (v.phase === 'submit') h = `<h2>Fill the jar</h2><p class="say">Everyone secretly adds ${PER_PLAYER} names on their phone: famous people, characters, anyone your group knows. We'll top it up if you're short.</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p><div class="roster">${v.done.map(n => `<div class="chip skdone" data-pop="in-${esc(n)}">✓ ${esc(n)}</div>`).join('')}${v.waiting.map(n => `<div class="chip">✏️ ${esc(n)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Start with what we have</button>
    <div class="how"><h3>How to play</h3><ol><li>Everyone adds names to the jar.</li><li>Teams take turns. The clue-giver gets names one at a time and their team guesses as many as they can.</li><li>Round 1: describe it. Round 2: one word only. Round 3: act it out, no talking.</li><li>It's the same names every round, so pay attention!</li></ol></div>`;
  if (v.phase === 'ready') h = `${roundPills(v.round)}<p class="cat">${esc(v.rounds[v.round].rule)}</p><h2><span class="tc${v.playing}">${esc(v.teams[v.playing].name)}</span>: <i class="bface" data-face="${esc(v.giver)}"></i>${esc(v.giver)} is up</h2>${bowl}<p class="say center">📣 ${esc(v.teams[1 - v.playing].name)}: call Over or Under ${Math.floor(v.callLine)}½ on your phones${v.callsIn ? ` (${v.callsIn}\u00a0in)` : ''}</p><p class="muted">${v.startOk ? `Waiting for ${esc(v.giver)} to press Start…` : 'Calls first, then the clue-giver can start.'}</p><button class="btn ghost" data-host="next">Start now</button>`;
  if (v.phase === 'turn') h = `${roundPills(v.round)}<h2><i class="bface" data-face="${esc(v.giver)}"></i>${esc(v.giver)}: ${esc(v.rounds[v.round].name)}</h2>${v.fog ? `<p class="bfog">🌫️ Foggy turn! Some letters are hidden on ${esc(v.giver)}'s phone.</p>` : ''}<div class="row center"><div class="ringclock ${v.left <= 10 ? 'hurry' : ''}"><span class="clock">${v.left}</span></div>${bowl}</div>${v.lastGot ? `<div class="gotfly" data-k="${v.lastGot.n}"><small>Got it!</small><b>${esc(v.lastGot.name)}</b></div>` : ''}<p class="say center">Got so far: <b class="win">${v.got}</b>${v.got >= 3 ? ` <span class="onfire" data-pop="fire${v.round}-${v.giver}-${v.got}" data-snd="none">🔥 on fire!</span>` : ''}</p><p class="muted center">${esc(v.rounds[v.round].rule)} Shout your guesses out loud.</p>${tickerHtml(v.typed)}<button class="btn ghost" data-host="next">End turn</button>`;
  if (v.phase === 'turnEnd' || v.phase === 'roundEnd') {
    // The turn's result in beats (review 7 Dec, rule 1): the names (got first, then skips), the Over/Under call, then the
    // clue-giver large with the count and a big +N. At the end of a round, each team's tally for the round.
    // Each name once (a skipped one comes round again), and at most 16, so the rest of the result keeps its size (play-test, 23 Dec).
    const won = lt.log.filter(l => l.result === 'got'), once = new Set(won.map(l => l.name));
    const all = [...won, ...lt.log.filter(l => l.result !== 'got' && !once.has(l.name) && once.add(l.name))], names = all.length > 16 ? all.slice(0, 15) : all;
    const call = callResultHtml(lt.call, v.teams[1 - lt.team].name), at = callBeat || 1, end = at + 2 + (gotN ? 1 : 0);
    const tally = v.phase === 'roundEnd' ? `<p class="say btally" data-beat="${end + 1}">Round ${lt.round + 1}: ${v.teams.map((t, i) => `<span class="tc${i}">${esc(t.name)}</span> ${(lt.roundPts || [0, 0])[i]}`).join(' · ')}</p>${v.round + 1 < v.rounds.length ? `<p class="say" data-beat="${end + 1}">Next round: <b>${esc(v.rounds[v.round + 1].name)}</b>. ${esc(v.rounds[v.round + 1].rule)}</p>` : ''}` : '';
    const best = v.bestTurn ? `<div class="bbest" data-beat="${end + 1}"><p class="cat">Turn of the round</p><p class="say"><i class="bface" data-face="${esc(v.bestTurn.giver)}"></i><b>${esc(v.bestTurn.giver)}</b> got <b class="win">${v.bestTurn.got}</b> for <span class="tc${v.bestTurn.team}">${esc(v.teams[v.bestTurn.team].name)}</span></p></div>` : '';
    const tough = v.tough?.length ? `<div class="btough" data-beat="${end + 2}"><p class="cat">Toughest names tonight</p><div class="leftover">${v.tough.map((x, i) => `<div class="locardf" style="--i:${i}"><b>${esc(x.name)}</b><small>skipped ${x.n === 1 ? 'once' : x.n === 2 ? 'twice' : x.n + ' times'}</small></div>`).join('')}</div></div>` : '';
    h = `${roundPills(v.round)}<h2>${v.phase === 'roundEnd' ? 'The jar is empty!' : 'Time!'}</h2><div class="history bnames" data-beat="1">${names.map((l, i) => `<span class="${l.result === 'got' ? 'win' : 'muted'}" style="--i:${i}">${esc(l.name)}${l.result === 'got' ? ' ✓' : ' (skip)'}</span>`).join('') || '<span>No names this turn</span>'}${all.length > names.length ? `<span style="--i:15">and ${all.length - names.length} more</span>` : ''}</div>${call && callBeat ? `<div data-beat="${callBeat}">${call}</div>` : ''}${resultBeat({ at, who: [lt.giver], line: `${v.teams[lt.team].name} got ${gotN}`, pts: gotN })}${tally}${best}${tough}<button class="btn" data-host="next">Next</button>`;
  }
  if (v.phase === 'over') h = (h || '') + `<h2 class="win">${v.teams[0].score === v.teams[1].score ? 'It\'s a tie!' : `${esc(v.teams[v.teams[0].score > v.teams[1].score ? 0 : 1].name)} wins!`}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${teams}</div>`;
}

let draft = { key: '', list: ['', '', ''] };
let snipeDraft = '';   // the waiting team's half-typed guess survives redraws
// The bar at the top of the phone when there is nothing to tap: what to do now, not "Watch the TV".
export const phoneHelp = v => v.phase === 'ready' && v.isGiver && !v.startOk ? { wait: true, calm: true, bar: "🎤 You're up next" } : null;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  const tn = v.teamNames || TEAMS, short = n => String(n).replace(/^Team\s+/i, '');   // the teams' own names (review 7 Dec: always "Sun · Moon")
  const head = `<p class="muted"><b class="tc${v.teamIdx}">${esc(v.team)}</b> · ${esc(short(tn[0]))} ${v.scores[0]} · ${esc(short(tn[1]))} ${v.scores[1]}</p>`;
  if (v.phase === 'submit') {
    if (v.submitted) { el.innerHTML = `${head}<h2>In the jar!</h2><p class="muted">${v.mine.length ? `Yours: ${v.mine.map(esc).join(', ')}` : 'The TV picks names for you.'}</p><p class="say">Shh, keep them secret.</p>`; return; }
    if (draft.key !== 'submit') draft = { key: 'submit', list: ['', '', ''] };
    el.innerHTML = `${head}<h2>Add ${PER_PLAYER} names</h2><p class="muted">Famous people, characters, anyone your group would know. Keep them secret!</p><form id="bf">${draft.list.map((t, i) => `<input id="b${i}" maxlength="40" autocomplete="off" autocapitalize="words" value="${esc(t)}" placeholder="Name ${i + 1}">`).join('')}<p class="lose" id="err"></p><div class="row"><button class="btn ghost" type="button" id="help">🎲 Help me</button><button class="btn" type="submit">Into the bowl</button></div><button class="btn ghost" type="button" id="skipn">Skip, let the TV pick</button></form>`;
    const f = el.querySelector('#bf'), ins = [...f.querySelectorAll('input')];
    ins.forEach((inp, i) => (inp.oninput = () => (draft.list[i] = inp.value)));
    f.querySelector('#skipn').onclick = e => { e.target.disabled = true; send({ type: 'names', names: [], skip: true }); };
    f.querySelector('#help').onclick = () => { const i = ins.findIndex(x => !x.value.trim()); const k = i < 0 ? 0 : i; ins[k].value = BANK[nextOf('bowl-help', BANK.length)]; draft.list[k] = ins[k].value; };
    f.onsubmit = e => {
      e.preventDefault();
      const rs = ins.map(x => cleanName(x.value));
      const bad = rs.find((r, i) => !r.ok && ins[i].value.trim());
      if (bad) { f.querySelector('#err').textContent = bad.why; return; }
      const names = rs.filter(r => r.ok).map(r => r.text);
      if (!names.length) { f.querySelector('#err').textContent = 'Add at least one name.'; return; }
      f.querySelector('[type=submit]').disabled = true;
      send({ type: 'names', names });
    };
    return;
  }
  let h = head;
  if (v.phase === 'over') h += `<h2 class="${v.won ? 'win' : ''}">${v.won ? 'Your team won!' : v.scores[0] === v.scores[1] ? 'It\'s a tie!' : 'Your team lost'}</h2>`;
  else if (v.phase === 'ready') h += v.isGiver ? `<h2>You're up!</h2><p class="say"><b>${esc(ROUNDS[v.round].name)}:</b> ${esc(ROUNDS[v.round].rule)}</p>${v.startOk ? '<button class="btn" data-start>Start (45 seconds)</button>' : '<button class="btn" disabled>Start (the other team is calling…)</button>'}` : v.teamIdx === v.playing ? `<h2>Get ready to guess!</h2><p class="say">${esc(v.giver)} is up. Shout out guesses!</p>` : `<h2>${esc(v.giver)} is up</h2><p class="say">Other team's turn. No helping!</p>`;
  else if (v.phase === 'turn' && v.card) h += `<p class="cat">${esc(ROUNDS[v.round].name)}${v.fog ? ' · 🌫️ Foggy turn: some letters are hidden' : ''}</p><div class="tcard2 ${v.fog ? 'foggy' : ''}"><div class="tword">${esc(v.card)}</div></div>${tickerHtml(v.typed)}<div class="tbtns"><button class="btn" data-got>Got it! +1</button><button class="btn ghost" data-skip ${v.canSkip ? '' : 'disabled'}>${v.canSkip ? (v.round === ONE_WORD ? 'Skip · gone for this turn' : 'Skip · back in the jar') : 'Last name in the jar'}</button></div>${v.round === 1 && v.canSkip ? '<p class="muted small center">Said your word and they\'re stuck? Skip it. It is gone for this turn.</p>' : ''}<p class="muted center">${v.got} so far</p>`;
  else if (v.phase === 'turn') h += v.teamIdx === v.playing ? `<h2>Guess out loud!</h2><p class="say">${v.fog ? `🌫️ Foggy turn: ${esc(v.giver)} sees some letters hidden. ` : ''}${esc(ROUNDS[v.round].rule)}</p>${typeHtml(v)}` : `<h2>${esc(v.giver)} is up</h2><p class="say">Guess along, silently. Type it before their team gets it: +1 for your team.</p><form id="snf"><input id="sni" maxlength="40" autocomplete="off" placeholder="Your secret guess"><button class="btn" type="submit">Guess</button></form>${v.snipe ? `<p class="${v.snipe.ok ? 'win' : 'muted'}">${v.snipe.ok ? `✓ ${esc(v.snipe.text)}: +1 for your team!` : `✕ ${esc(v.snipe.text)}`}</p>` : ''}${v.sniped ? `<p class="muted small">Your team has sniped ${v.sniped} this turn.</p>` : ''}`;
  else if (v.pay) h += `<h2>${v.phase === 'roundEnd' ? 'The jar is empty!' : 'Time!'}</h2>${payCard(v.pay.key, v.pay.head, v.pay.pts, v.pay.good, v.pay.sub)}`;
  else h += '<h2>Check the TV</h2>';
  if (v.phase === 'ready' && v.callLine) h += callHtml(v);
  el.innerHTML = h;
  wireCall(el, send); wireType(el, send);
  el.querySelector('[data-start]')?.addEventListener('click', () => send({ type: 'start' }));
  const snf = el.querySelector('#snf');
  if (snf) { const inp = snf.querySelector('#sni'); inp.value = snipeDraft; inp.oninput = () => (snipeDraft = inp.value); snf.onsubmit = e => { e.preventDefault(); const x = inp.value.trim(); if (!x) return; snipeDraft = ''; inp.value = ''; send({ type: 'snipe', text: x }); }; }
  el.querySelector('[data-got]')?.addEventListener('click', e => { e.target.disabled = true; try { navigator.vibrate?.(30); } catch {} send({ type: 'got', card: v.cardId }); });
  el.querySelector('[data-skip]')?.addEventListener('click', e => { e.target.disabled = true; send({ type: 'skip', card: v.cardId }); });
}

// The highlight reel (js/reel.js): the best turns of the game, one per player while there is a choice, best last.
export function reelPicks(s) {
  const out = []; for (const x of [...(s.reel || [])].sort((a, b) => b.n - a.n || b.r - a.r)) if (out.length < 2 && !out.some(o => o.pid === x.pid)) out.push(x);
  return out.reverse();
}
export function reel(s) {
  const k = reelPicks(s);
  return k.map((x, i) => quote({ kick: i === k.length - 1 ? 'The turn of the game' : 'On a roll', ask: ROUNDS[x.r].name, text: `${x.n} names in one turn`, by: [nameOf(s, x.pid)], byLine: 'Clues by', crowd: s.players.filter(p => s.teamOf[p.pid] === x.t && p.pid !== x.pid).map(p => p.name), foot: `${x.names.join(', ')}${x.n > x.names.length ? '…' : ''}`, end: 'cheer' }));
}
