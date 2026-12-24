// Color Fetch: the TV calls out "Find something RED!" Kids run and touch something that color, then tap their phone.
// First three back score. Gets everyone up and moving. No reading needed.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { freshOrder } from './cards.js';
import { line, winnerLine, topNames } from './say.js';

// The "I found it!" button unlocks about 3 s after GO, while a little runner crosses the phone (C095, 8 Dec), so
// tapping without running doesn't pay. The TV refuses a find before then too.
export const REV = '2026-12-08';
export const UNLOCK_MS = 3000;
const SERVER_UNLOCK_MS = 2500;   // a little early on the TV, for a phone that saw GO late

export const meta = {
  noBots: true,   // this game is about moving, miming or talking aloud, which a bot can't do (Tom, 22 Dec)
  id: 'hunt',
  name: 'Color Fetch',
  min: 1,
  max: 20,
  blurb: 'Find something red! Run, touch it, tap your phone.',
  kids: true,
};

export const HUNTS = [
  { say: 'Find something RED!', e: '🔴', c: '#e2473b' }, { say: 'Find something BLUE!', e: '🔵', c: '#3f7fe0' }, { say: 'Find something GREEN!', e: '🟢', c: '#3fa34d' },
  { say: 'Find something YELLOW!', e: '🟡', c: '#f2b21d' }, { say: 'Find something ORANGE!', e: '🟠', c: '#f28a1d' }, { say: 'Find something PURPLE!', e: '🟣', c: '#8a4fd1' },
  { say: 'Find something WHITE!', e: '⚪', c: '#fffdf6' }, { say: 'Find something BLACK!', e: '⚫', c: '#1d1f2e' }, { say: 'Find something PINK!', e: '💗', c: '#f27fb2' },
  { say: 'Find something BROWN!', e: '🟤', c: '#8b5a2b' }, { say: 'Find something ROUND, like a ball!', e: '⚽', c: '#5a6fd8' }, { say: 'Find something SOFT, like a pillow!', e: '🐑', c: '#c88e4a' },
  { say: 'Find a SHOE!', e: '👟', c: '#5a6fd8' }, { say: 'Find a BOOK!', e: '📚', c: '#5a6fd8' }, { say: 'Find a SPOON!', e: '🥄', c: '#8a8fb8' },
  { say: 'Find something with a STAR on it!', e: '⭐', c: '#f2b21d' }, { say: 'Find something SQUARE, like a box!', e: '📦', c: '#c88e4a' }, { say: 'Touch your NOSE, then find a CHAIR!', e: '🪑', c: '#8b5a2b' },
  { say: 'Find something GRAY!', e: '🐘', c: '#8a8fb8' }, { say: 'Find something SHINY!', e: '✨', c: '#f2b21d' }, { say: 'Find something STRIPED!', e: '🦓', c: '#1d1f2e' },
  { say: 'Find something TINY!', e: '🐜', c: '#3fa34d' }, { say: 'Find something you can WEAR on your head!', e: '🧢', c: '#3f7fe0' }, { say: 'Find a SOCK!', e: '🧦', c: '#e2473b' },
  { say: 'Find a CUP!', e: '🥤', c: '#f28a1d' }, { say: 'Find something with WHEELS!', e: '🚲', c: '#5a6fd8' }, { say: 'Find something that makes NOISE!', e: '🔔', c: '#f2b21d' },
  { say: 'Find something with NUMBERS on it!', e: '🔢', c: '#3f7fe0' }, { say: 'Find a TOY!', e: '🧩', c: '#8a4fd1' }, { say: 'Find something BUMPY!', e: '🍍', c: '#f2b21d' },
  { say: 'Find something LONG, like a rope!', e: '🪢', c: '#8b5a2b' }, { say: 'Find a KEY!', e: '🔑', c: '#f2b21d' }, { say: 'Find something you can DRAW with!', e: '🖍️', c: '#e2473b' },
  { say: 'Find something FLAT, like a plate!', e: '🍽️', c: '#8a8fb8' }, { say: 'Hop on one foot, then find a PILLOW!', e: '🛏️', c: '#c88e4a' }, { say: 'Find something with a FACE on it!', e: '🙂', c: '#f2b21d' },
  { say: 'Find something FUZZY!', e: '🧶', c: '#8a4fd1' }, { say: 'Find a HAT!', e: '🎩', c: '#1d1f2e' }, { say: 'Find something you can READ!', e: '📖', c: '#3f7fe0' }, { say: 'Find something COLD!', e: '🧊', c: '#3f7fe0' }, { say: 'Find a PENCIL or a PEN!', e: '✏️', c: '#f2b21d' }, { say: 'Find something with a ZIPPER!', e: '🧥', c: '#3fa34d' }, { say: 'Find a BLANKET!', e: '🛌', c: '#c88e4a' }, { say: 'Find something that ROLLS!', e: '🎳', c: '#e2473b' }, { say: 'Find something with LETTERS on it!', e: '🔤', c: '#5a6fd8' }, { say: 'Find something SMOOTH!', e: '🪨', c: '#8a8fb8' }, { say: 'Find a BALL!', e: '🏀', c: '#f28a1d' }, { say: 'Find something you can EAT!', e: '🍎', c: '#e2473b' }, { say: 'Find something with BUTTONS!', e: '🔘', c: '#5a6fd8' }, { say: 'Find something TALLER than you!', e: '🦒', c: '#f2b21d' }, { say: 'Find a STUFFED ANIMAL!', e: '🧸', c: '#c88e4a' }, { say: 'Find something with DOTS on it!', e: '🐞', c: '#e2473b' }, { say: 'Find something made of PAPER!', e: '📄', c: '#8a8fb8' }, { say: 'Find something made of WOOD!', e: '🪵', c: '#8b5a2b' }, { say: 'Clap three times, then find a DOOR!', e: '🚪', c: '#8b5a2b' }, { say: 'Find something that OPENS and CLOSES!', e: '📪', c: '#3f7fe0' }, { say: 'Find a FORK!', e: '🍴', c: '#8a8fb8' }, { say: 'Find something with a HANDLE!', e: '☕', c: '#f28a1d' }, { say: 'Spin around, then find a WINDOW!', e: '🪟', c: '#3f7fe0' }, { say: 'Find something SMALLER than your hand!', e: '🖐️', c: '#f27fb2' },
  // 5 Dec, content depth run
  { say: 'Find something that SMELLS good!', e: '🌸', c: '#f27fb2' },
  { say: 'Find something with a LID!', e: '🫙', c: '#8a8fb8' },
  { say: 'Find a TOWEL!', e: '🧻', c: '#3f7fe0' },
  { say: 'Find something you can SIT on!', e: '🛋️', c: '#c88e4a' },
  { say: 'Find something with a SCREEN!', e: '📱', c: '#5a6fd8' },
  { say: 'Find something that BENDS!', e: '🧵', c: '#3fa34d' },
  { say: 'Find something HEAVY (carefully)!', e: '🧱', c: '#8b5a2b' },
  { say: 'Find something LIGHT as a feather!', e: '🪶', c: '#8a8fb8' },
  { say: 'Find something with a PICTURE of an animal!', e: '🐻', c: '#8b5a2b' },
  { say: 'Find a REMOTE!', e: '📺', c: '#1d1f2e' },
  { say: 'Find something SEE-THROUGH!', e: '🫧', c: '#3f7fe0' },
  { say: 'Find something with POCKETS!', e: '👖', c: '#3f7fe0' },
  { say: 'Find a PLATE or a BOWL!', e: '🥣', c: '#f28a1d' },
  { say: 'Find something that STRETCHES!', e: '🎈', c: '#e2473b' },
  { say: 'Find something OLDER than you!', e: '🕰️', c: '#8b5a2b' },
  { say: 'Find something with a STRING or a LACE!', e: '🎀', c: '#5a6fd8' },
  { say: 'Find something GOLD or SILVER!', e: '🥇', c: '#f2b21d' },
  { say: 'Find something that starts with the letter B!', e: '🅱️', c: '#e2473b' },
  { say: 'Find something that starts with the letter S!', e: '🐍', c: '#3fa34d' },
  { say: 'Tiptoe to find something QUIET!', e: '🤫', c: '#8a4fd1' },
  { say: 'Find something you use in the MORNING!', e: '🌅', c: '#f28a1d' },
  { say: 'Find something you use at BEDTIME!', e: '🌙', c: '#5a6fd8' },
  { say: 'Find something with a HOLE in it!', e: '🍩', c: '#f27fb2' },
  { say: 'Find something that comes in a PAIR!', e: '🧤', c: '#3fa34d' },
  { say: 'Find TWO things that are the SAME color!', e: '🎨', c: '#8a4fd1' },
  { say: 'Find something you can STACK!', e: '🥞', c: '#e2473b' },
  { say: 'March like a robot, then find something METAL!', e: '🤖', c: '#8a8fb8' },
  { say: 'Find something with a FLOWER or a LEAF on it!', e: '🍃', c: '#3fa34d' },
  { say: 'Find something that keeps you WARM!', e: '🧣', c: '#e2473b' },
  { say: 'Find something with a CORNER!', e: '📐', c: '#3f7fe0' },
  // 23 Dec
  { say: 'Find something TURQUOISE or TEAL!', e: '🦚', c: '#3fa34d' },
  { say: 'Find something with THREE colors on it!', e: '🎨', c: '#8a4fd1' },
  { say: 'Find a CUSHION!', e: '🛋️', c: '#c88e4a' },
  { say: 'Find something shaped like a TRIANGLE!', e: '🔺', c: '#e2473b' },
  { say: 'Find something shaped like a RECTANGLE!', e: '🚪', c: '#8b5a2b' },
  { say: 'Find something with a HEART on it!', e: '❤️', c: '#e2473b' },
  { say: 'Find a BAG!', e: '👜', c: '#8b5a2b' },
  { say: 'Find a COAT or a JACKET!', e: '🧥', c: '#3f7fe0' },
  { say: 'Find a LAMP!', e: '💡', c: '#f2b21d' },
  { say: 'Find a TABLE!', e: '🍽️', c: '#8b5a2b' },
  { say: 'Gently find something made of GLASS!', e: '🥛', c: '#3f7fe0' },
  { say: 'Find something made of PLASTIC!', e: '🧴', c: '#3fa34d' },
  { say: 'Find something made of CLOTH!', e: '👕', c: '#5a6fd8' },
  { say: 'Find something made of CARDBOARD!', e: '📦', c: '#c88e4a' },
  { say: 'Find something made of RUBBER!', e: '🦆', c: '#f2b21d' },
  { say: 'Find something you can WRITE on!', e: '📝', c: '#3f7fe0' },
  { say: 'Find something you can THROW, gently!', e: '🧦', c: '#f28a1d' },
  { say: 'Find something you can HUG!', e: '🤗', c: '#f27fb2' },
  { say: 'Find something you can HIDE behind!', e: '🙈', c: '#3fa34d' },
  { say: 'Find something you can FOLD!', e: '👚', c: '#8a4fd1' },
  { say: 'Find something you can POUR from!', e: '🫖', c: '#e2473b' },
  { say: 'Find something you can TURN ON!', e: '🔦', c: '#f2b21d' },
  { say: 'Find something you can COUNT with!', e: '🧮', c: '#5a6fd8' },
  { say: 'Find something that TICKS or tells the TIME!', e: '⏰', c: '#e2473b' },
  { say: 'Find something that BOUNCES!', e: '🏀', c: '#f28a1d' },
  { say: 'Find something that LIGHTS UP!', e: '💡', c: '#f2b21d' },
  { say: 'Find something that FLOATS!', e: '🛟', c: '#3f7fe0' },
  { say: 'Find something that SPINS!', e: '🌀', c: '#8a4fd1' },
  { say: 'Find something you use to CLEAN!', e: '🧽', c: '#f2b21d' },
  { say: 'Find something you use when it RAINS!', e: '☔', c: '#3f7fe0' },
  { say: 'Find something you use in the KITCHEN!', e: '🍳', c: '#f28a1d' },
  { say: 'Find something you use at the TABLE!', e: '🥢', c: '#8b5a2b' },
  { say: 'Find something you would take to the BEACH!', e: '🏖️', c: '#f2b21d' },
  { say: 'Find something you would take on a TRIP!', e: '🧳', c: '#5a6fd8' },
  { say: 'Find something somebody MADE by hand!', e: '🖼️', c: '#f27fb2' },
  { say: 'Find something with a TAG on it!', e: '🏷️', c: '#8a8fb8' },
  { say: 'Find something with your favorite COLOR on it!', e: '💙', c: '#3f7fe0' },
  { say: 'Find something LONGER than your arm!', e: '🛋️', c: '#c88e4a' },
  { say: 'Find something THINNER than your finger!', e: '📏', c: '#f2b21d' },
  { say: 'Find something as BIG as your head!', e: '🎃', c: '#f28a1d' },
  { say: 'Find something that starts with the letter C!', e: '🐱', c: '#f28a1d' },
  { say: 'Find something that starts with the letter P!', e: '🐷', c: '#f27fb2' },
  { say: 'Find something that starts with the letter T!', e: '🐯', c: '#8b5a2b' },
  { say: 'Find something with FOUR legs!', e: '🪑', c: '#8b5a2b' },
  { say: 'Pat your HEAD, then find something WHITE!', e: '🐑', c: '#8a8fb8' },
  { say: 'Take three GIANT steps, then find something BLUE!', e: '🦕', c: '#3f7fe0' },
  { say: 'Wiggle like a WORM, then find something SOFT!', e: '🪱', c: '#f27fb2' },
  { say: 'Flap like a BIRD, then find something GREEN!', e: '🐦', c: '#3fa34d' },
  { say: 'Walk like a PENGUIN to find something BLACK!', e: '🐧', c: '#1d1f2e' },
  { say: 'Creep like a CAT to find something SMALL!', e: '🐈', c: '#c88e4a' },
  { say: 'Stomp like an ELEPHANT, then find something GRAY!', e: '🐘', c: '#8a8fb8' },
  { say: 'Jump up two times, then find something RED!', e: '🦘', c: '#e2473b' },
  { say: 'Touch your TOES, then find something YELLOW!', e: '🌼', c: '#f2b21d' },
  { say: 'Blow a KISS, then find something PINK!', e: '💋', c: '#f27fb2' },
];
export const ROUNDS = 8;
export const TIMES = { get: 3500, go: 30000, done: 5000, last: 10000 };
export const PTS = [3, 2, 1];   // first, second and third back; everyone else who finds one gets 1
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const n = opts.short ? 5 : ROUNDS, fo = freshOrder(HUNTS.length, prev, n, rnd);   // nothing comes back until most of the list has been played on this TV
  const s = { game: 'hunt', seenIdx: fo.seenIdx, players: players.map(p => ({ pid: p.pid, name: p.name })), list: fo.order.slice(0, n), r: 0, round: 0, scores: {}, found: [] };
  s.players.forEach(p => (s.scores[p.pid] = 0));
  get(s, Date.now());
  return s;
}
function get(s, now) { s.found = []; s.phase = 'get'; s.round++; s.deadline = now + TIMES.get; }
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const H = s => HUNTS[s.list[s.r]];

export function act(s, pid, a, now = Date.now()) {
  if (!a || s.phase !== 'go' || a.type !== 'found' || s.scores[pid] === undefined || s.found.includes(pid)) return s;
  if (s.goAt && now - s.goAt < SERVER_UNLOCK_MS) return s;
  s.found.push(pid); if (s.found.length === 1) s.firstMs = now - (s.goAt || now);   // for the highlight reel
  s.scores[pid] += PTS[s.found.length - 1] || 1;
  s.eventId = (s.eventId || 0) + 1;
  if (s.found.length === s.players.length) { s.phase = 'done'; s.round++; s.deadline = now + TIMES.done; }
  // The medals are gone once three are back: the rest get ten seconds, not the whole clock (review 7 Dec: 38 s idle at 20).
  else if (s.found.length === 3) s.deadline = Math.min(s.deadline, now + TIMES.last);
  return s;
}
export function hostAct(s, a, now = Date.now()) {
  // A grown-up can take back the last "found it" if it didn't count.
  if (a === 'undo' && ['go', 'done'].includes(s.phase) && s.found.length) { const pid = s.found.pop(); s.scores[pid] -= PTS[s.found.length] || 1; if (s.phase === 'done') { s.phase = 'go'; s.round++; s.deadline = now + 8000; } return s; }
  if (a !== 'next') return s;
  if (s.phase === 'get') { s.phase = 'go'; s.round++; s.goAt = now; s.deadline = now + TIMES.go; }
  else if (s.phase === 'go') { s.phase = 'done'; s.round++; s.deadline = now + TIMES.done; }
  else if (s.phase === 'done') { if (s.found.length) (s.reel ||= []).push({ h: s.list[s.r], pid: s.found[0], ms: s.firstMs || 0, n: s.found.length }); s.r++; if (s.r >= s.list.length) { s.phase = 'over'; s.round++; s.deadline = 0; } else get(s, now); }
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  if (s.phase === 'get') return s.r === 0 ? 'Color Fetch! When I say go, run and touch it, then tap your phone. Ready?' : line('ready');
  if (s.phase === 'go') return `${H(s).say} ${s.r === 0 ? 'Go go go!' : line('go')}`;
  if (s.phase === 'done') return s.found.length ? `${s.r === 0 ? 'Found it! Great hunting!' : line('found')} ${nameOf(s, s.found[0])} was first.` : line('time');
  // Recorded sentences, then the name alone (silent, captioned): "X is the hunt champion!" had no clip.
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "Great hunting! It's a tie!" : `Great hunting! We have a champion. ${ranking(s)[0].name}!`;
  return '';
}
export function cue(s) {
  if (s.phase === 'get') return { sound: 'drumroll', wait: 400, title: s.r === 0 ? 'Color Fetch' : `Hunt ${s.r + 1}`, sub: 'Get ready…' };
  if (s.phase === 'go') return { sound: 'join', wait: 200 };
  if (s.phase === 'done') return { sound: 'win', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Hunt over!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
// A find. The last one back ends the round at once, so 'done' carries it too (review 7 Dec: it was skipped and came out
// at the next hunt as a chime and "Someone"). The top three's sound comes from their medal landing (renderTV).
export function cueEvent(s) {
  if (!s.eventId || !s.found.length || (s.phase !== 'go' && s.phase !== 'done')) return null;
  return { id: s.eventId, sound: s.found.length > 3 ? 'pop' : '', say: s.found.length <= 3 ? nameOf(s, s.found[s.found.length - 1]) : '' };
}
export function botAct(v, rnd = Math.random) { return v.phase === 'go' && !v.found && rnd() < 0.15 ? { type: 'found' } : null; }

export function tvView(s, now = Date.now()) {
  return { phase: s.phase, r: s.r + 1, of: s.list.length, hunt: s.phase === 'go' || s.phase === 'done' ? H(s) : null, found: s.found.map(p => nameOf(s, p)), n: s.players.length, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, hunt: s.phase === 'go' ? H(s) : null, found: s.found.includes(pid), place: s.found.indexOf(pid) + 1, score: s.scores[pid] };
  if (s.phase === 'over') { const k = ranking(s); v.final = k.findIndex(x => x.pid === pid) + 1; if (v.final > 1 && k[v.final - 1].score === k[0].score) v.final = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
// The line at the top of the phone (DESIGN rule 13).
export function phoneHelp(v) {
  if (v.phase === 'get') return { wait: true, calm: true, bar: '🏃 Get ready to run!' };
  if (v.phase === 'go') return v.found ? { wait: true } : { must: true, now: 'Run and touch it, then tap!' };
  if (v.phase === 'done') return { wait: true };
  return null;
}

// The colour hunts show a big swatch (a coloured circle emoji drew as a white symbol on some TVs, review 7 Dec), and
// light cards (white, yellow) get dark writing.
const SWATCH = ['🔴', '🔵', '🟢', '🟡', '🟠', '🟣', '⚪', '⚫', '🟤'];
const light = c => { const n = parseInt(String(c).slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255 > 0.65; };
// A colour hunt's card is dark so the swatch itself carries the colour (a blue dot on a blue card looked like an empty ring).
const card = (h, words = true) => SWATCH.includes(h.e)
  ? `<div class="huntbig hcolour" style="--c:#1b2148"><span class="hswatch" style="background:${h.c}"></span>${words ? `<b>${esc(h.say)}</b>` : ''}</div>`
  : `<div class="huntbig ${light(h.c) ? 'light' : ''}" style="--c:${h.c}"><span>${h.e}</span>${words ? `<b>${esc(h.say)}</b>` : ''}</div>`;

// The TV look with rendered boards (css/plates.css): a paint bucket for a color, anything else under a magnifying glass.
const real = () => document.body.classList.contains('world') && !document.body.classList.contains('phone');
const sign = h => { const c = h.say.match(/^Find something (RED|BLUE|GREEN|YELLOW|ORANGE|PURPLE|WHITE|BLACK|PINK|BROWN|GRAY)!$/)?.[1].toLowerCase();
  return `<div class="huntbig hsign">${c ? `<i class="hpail" style="background-image:url(art/kids/bucket-${c}.webp?v=1)"></i>` : `<i class="hlens"><span>${h.e}</span></i>`}<b>${esc(h.say)}</b></div>`; };

export function renderTV(v, el) {
  const big = real() && v.phase !== 'over';
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Stars</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Hunt ${v.r} of ${v.of}</p>`;
  if (v.phase === 'get') h += big ? sign({ e: '👀', say: 'Ready…' }) : '<div class="huntbig ready">👀<b>Ready…</b></div>';
  if (v.phase === 'go' || v.phase === 'done') {
    // Three medal places wait on screen; each find drops that player in big with their points and a sound of its own
    // (review 7 Dec: a 22 px line of names). At 'done' the medals come up again one beat at a time, third to first.
    const done = v.phase === 'done', top = v.found.slice(0, 3);
    const slot = i => top[i] ? `<div class="hslot p${i + 1} in" ${done ? `data-beat="${top.length - i}"` : ''} data-gain="+${PTS[i]}" data-gain-key="h${v.r}-${i}" data-gain-snd="${['fanfare', 'ding', 'pop'][i]}"><i class="rbface" data-face="${esc(top[i])}"></i><b>${esc(top[i])}</b><em>${['🥇', '🥈', '🥉'][i]} +${PTS[i]}</em></div>` : `<div class="hslot p${i + 1}"><i class="hmedal">${['🥇', '🥈', '🥉'][i]}</i><b>&nbsp;</b><em>+${PTS[i]}</em></div>`;
    // Everyone after the top three: a tick on their score chip (js/tv.js decorate).
    const rest = v.found.slice(3);
    h += `${big ? sign(v.hunt) : card(v.hunt)}<div class="hslots">${slot(1)}${slot(0)}${slot(2)}</div>${rest.length ? `<div class="roster">${rest.map(n => `<span class="chip">✓ ${esc(n)}</span>`).join('')}</div>` : ''}`
      + (done && !v.found.length ? '<h2 class="rbline" data-beat="1">' + (v.n === 1 ? 'Out of time!' : 'Nobody found one in time!') + '</h2>' : '')
      + `<div class="row hbtns">${!done ? `<span class="clock">${v.left}</span><button class="btn ghost" data-host="next">Stop</button>` : '<button class="btn" data-host="next">Next hunt</button>'}${v.found.length ? `<button class="btn ghost small" data-host="undo">Didn't count: undo ${esc(v.found[v.found.length - 1])}</button>` : ''}</div>`;
  }
  // The shared end screen draws the podium; this is what sits under it.
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ${big ? `bare kd${v.phase}` : ''}">${h}</div>${scores}</div>`;
}
let goSeen = { round: -1, at: 0, t: 0 };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🔎 Hunt along!</h2><p class="say">You are watching this game. Listen for what to find!</p>'; return; }
  let h = `<p class="kidscore">⭐ ${v.score}</p>`;
  if (v.phase === 'get') h += '<div class="huntbig ready">👀<b>Ready…</b></div>';
  else if (v.phase === 'go' && !v.found) {
    if (goSeen.round !== v.round) goSeen = { round: v.round, at: Date.now() };
    const gone = Date.now() - goSeen.at, wait = Math.max(0, UNLOCK_MS - gone);
    h += `${card(v.hunt, false)}<div class="hrun ${wait ? '' : 'done'}" style="--t:${UNLOCK_MS}ms;--late:-${Math.min(gone, UNLOCK_MS)}ms" aria-hidden="true"><i>🏃</i></div><button class="kidbtn ${wait ? 'locked' : ''}" data-found ${wait ? 'disabled' : ''}>${wait ? '🏃 Run!' : '👆 I found it!'}</button>`;
    clearTimeout(goSeen.t);
    if (wait) goSeen.t = setTimeout(() => { const b = el.querySelector('[data-found]'); if (b) { b.disabled = false; b.classList.remove('locked'); b.textContent = '👆 I found it!'; el.querySelector('.hrun')?.classList.add('done'); } }, wait);
  }
  else if (v.phase === 'go' || v.phase === 'done') h += v.found ? `<div class="huntbig">${['🥇', '🥈', '🥉'][v.place - 1] || '✅'}<b>${v.place <= 3 ? `Super fast! +${PTS[v.place - 1]}` : 'You found it! +1'}</b></div>` : '<div class="huntbig">⏰<b>Time!</b></div>';
  else if (v.phase === 'over') h += `<h2 class="${v.final === 1 ? 'win' : ''}">${v.final === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Great hunting!'}</h2>${v.final === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}`;
  el.innerHTML = h;
  el.querySelector('[data-found]')?.addEventListener('pointerdown', e => { e.preventDefault(); if (e.currentTarget.disabled) return; try { navigator.vibrate?.(60); } catch {} send({ type: 'found' }); });
}

// A latecomer can take a seat mid-game, starting from zero.
export function addPlayer(s, p) { if (s.players.some(x => x.pid === p.pid)) return; s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; }

// The highlight reel (js/reel.js): the thing hardly anyone could find, then the fastest find of the game.
export function reelPicks(s) {
  const all = s.reel || [], fast = all.filter(x => x.ms > 0).sort((a, b) => a.ms - b.ms)[0], hard = all.filter(x => x !== fast && x.n < s.players.length).sort((a, b) => a.n - b.n)[0];
  return [hard && { kind: 'hard', ...hard }, fast && { kind: 'fast', ...fast }].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => x.kind === 'hard' ? quote({ kick: 'The tricky one', text: HUNTS[x.h].say, by: [nameOf(s, x.pid)], byLine: 'First back:', foot: `${x.n} of ${s.players.length} found one` })
    : quote({ kick: 'The fastest find of the game', ask: HUNTS[x.h].say, text: `${(x.ms / 1000).toFixed(1)} seconds`, by: [nameOf(s, x.pid)], byLine: 'Found by', foot: 'There and back again', end: 'cheer' }));
}
