// Somewhere Between (was Dial It In until 18 Dec; renamed and redrawn so nothing echoes another game's dial or its
// "psychic"): one player, the clue giver, secretly sees a spot on a straight line like "Cold ↔ Hot" and gives a
// one-line clue. Everyone else slides a pin on their phone at the same time. Closer = more points.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { freshOrder } from './cards.js';
import { isRude } from '../names.js';
import { botClue } from './meld-clues.js';
import { deal, nth, winnerLine, winnerSay } from './say.js';

export const REV = '2026-12-24-two';   // 24 Dec (Tom's yes): the clue giver sees two scales, each with its own spot, and picks one
export const meta = {
  id: 'meld',
  name: 'Somewhere Between',
  min: 3,
  max: 20,
  blurb: 'One clue, a secret spot on a scale. Can the room find it?',
};

export const SCALES = [
  ['Cold', 'Hot'], ['Boring', 'Exciting'], ['Easy', 'Hard'], ['Cheap', 'Expensive'], ['Tiny', 'Huge'], ['Quiet', 'Loud'],
  ['Health nut food', 'Cheat day food'], ['Scary', 'Cute'], ['Gathers dust', 'Used every day'], ['Gets old fast', 'Never gets old'], ['Old-fashioned', 'Modern'], ['Clears the room', 'Bottle that smell'],
  ['Slow', 'Fast'], ['Soft', 'Hard'], ['Hum along', 'Belt it out'], ['Perfect on toast', 'Never on toast'], ['Eat with a fork', 'Eat with your hands'], ['Kid thing', 'Grown-up thing'],
  ['Calm', 'Chaotic'], ['Weak superpower', 'Strong superpower'], ['Bad pet', 'Great pet'], ['Indoor', 'Outdoor'], ['Fine in public', 'Only at home'], ['Dangerous', 'Safe'],
  ['Forgettable', 'Unforgettable'], ['Regift it', 'Keep it forever'], ['Sounds fancy', 'Sounds silly'], ['Rough', 'Smooth'], ['Dirty', 'Clean'], ['Common', 'Rare'],
  ['Fine on a phone', 'Needs a big screen'], ['Summer', 'Winter'], ['Light', 'Heavy'], ['Lazy', 'Hard-working'], ['Sweet', 'Sour'], ['Day', 'Night'],
  ['Feels short', 'Feels long'], ['Wet', 'Dry'], ['Background extra', 'Star of the show'], ['Bad job', 'Dream job'], ['Fragile', 'Tough'], ['Mild', 'Spicy'],
  ['Silly', 'Serious'], ['Bad smell', 'Worst smell'], ['Ugly', 'Beautiful'], ['Overpriced', 'Bargain'], ['Do it right now', 'Put it off forever'], ['Stinky cheese', 'Mild cheese'],
  ['Fake', 'Real'], ['Bad sport to watch', 'Great sport to watch'], ['Least fun at a party', 'Most fun at a party'], ['Bad superhero name', 'Great superhero name'],
  // 5 Dec, content depth run
  ['Bad snack', 'Great snack'], ['Easy to carry', 'Hard to carry'], ['Bad vacation', 'Dream vacation'], ['Quick', 'Takes forever'],
  ['Nobody wants it', 'Everybody wants it'], ['Bad smell at home', 'Good smell at home'], ['Boring to watch', 'Fun to watch'], ['Low stakes', 'High stakes'],
  ['Kid food', 'Grown-up food'], ['Needs no skill', 'Needs a lot of skill'], ['Relaxing', 'Stressful'], ['Worst seat', 'Best seat'],
  ['Needs a bib', 'Safe in a white shirt'], ['Short', 'Tall'], ['Bad first date', 'Great first date'], ['Morning thing', 'Night thing'],
  ['Smells like nothing', 'Smells strong'], ['Bad idea', 'Great idea'], ['Awkward', 'Smooth'], ['Cheap thrill', 'Big thrill'],
  ['Always losing it', 'Never lose it'], ['Useless in a zombie movie', 'Useful in a zombie movie'], ['Bad name for a dog', 'Great name for a dog'], ['Old people love it', 'Young people love it'],
  ['Acquired taste', 'Everyone loves it'], ['Makes you sleepy', 'Wakes you up'], ['Not a sport', 'Definitely a sport'], ['Low effort', 'High effort'],
  ['Bad at a picnic', 'Great at a picnic'], ['Barely a holiday', 'Major holiday'], ['Bad superpower to have at school', 'Great superpower to have at school'], ['Sounds awful', 'Sounds lovely'],
  ['Easy to draw', 'Hard to draw'], ['Would never eat for breakfast', 'Perfect breakfast'], ['Not scary', 'Terrifying'], ['Bad thing to forget', 'Fine to forget'],
  ['Small animal', 'Big animal'], ['Cozy', 'Not cozy at all'],
  // 19 Dec, review content batch
  ['Bad gift', 'Great gift'], ['Hard to say', 'Easy to say'], ['Useless in the rain', 'Great in the rain'], ['Bad in a car', 'Great in a car'],
  ['Normal pet', 'Weird pet'], ['Easy to spell', 'Hard to spell'], ['Underrated', 'Overrated'], ['Bad on pizza', 'Great on pizza'],
  ['Unlucky', 'Lucky'], ['Worst chore', 'Best chore'], ['Bad at a sleepover', 'Great at a sleepover'], ['Lasts a day', 'Lasts a lifetime'],
  ['Bad for a first job', 'Great for a first job'], ['Messy to eat', 'Neat to eat'], ['Sounds made up', 'Sounds real'], ['Bad hiding spot', 'Great hiding spot'],
  ['Bad in a museum', 'Fine in a museum'], ['Ordinary', 'Magical'], ['Worst sound', 'Best sound'], ['Bad on a road trip', 'Great on a road trip'],
  ['Hard to share', 'Easy to share'], ['Shy', 'Show-off'], ['Bad villain', 'Great villain'], ['Weak', 'Strong'],
  ['Hard to find', 'Everywhere'], ['Bad at a wedding', 'Great at a wedding'], ['Tastes worse than it looks', 'Tastes better than it looks'], ['Sticky', 'Slippery'],
  ['Bad mascot', 'Great mascot'], ['Bad smell in a car', 'Fine smell in a car'], ['Forgotten', 'Famous'], ['Bad in a snowstorm', 'Great in a snowstorm'],
  ['Bad pizza topping', 'Best pizza topping'], ['Easy to lose', 'Impossible to lose'], ['Boring hobby', 'Exciting hobby'], ['Bad thing to step on', 'Fine to step on'],
  ['Grandparents hate it', 'Grandparents love it'], ['Looks easy', 'Looks hard'], ['Fun once', 'Fun forever'], ['Bad on a desert island', 'Great on a desert island'],
  // 23 Dec
  ['Bad for a rainy day', 'Perfect for a rainy day'],
  ['Never needs cleaning', 'Always needs cleaning'],
  ['Terrible roommate', 'Perfect roommate'],
  ['Easy to forget', 'Hard to forget'],
  ['Better alone', 'Better with friends'],
  ['Easy to fix', 'Impossible to fix'],
  ['Would not wait in line for it', 'Would wait all day for it'],
  ['Saves time', 'Wastes time'],
  ['Bad thing to find in your shoe', 'Good thing to find in your shoe'],
  ['Polite', 'Rude'],
  ['Needs no instructions', 'Needs a long manual'],
  ['Easy to wrap', 'Impossible to wrap'],
  ['Fine for a Monday', 'Save it for the weekend'],
  ['Not worth the money', 'Worth every penny'],
  ['Bad at hide-and-seek', 'Amazing at hide-and-seek'],
  ['Nobody notices', 'Everybody notices'],
  ['Bad for your first day at work', 'Great for your first day at work'],
  ['Easy to pack', 'Hard to pack'],
  ['Lazy Sunday', 'Busy Monday'],
  ['Ends too soon', 'Goes on forever'],
  ['Terrible in soup', 'Perfect in soup'],
  ['Needs a helmet', 'Needs a pillow'],
  ['Kind of itchy', 'Extremely itchy'],
  ['Bad thing to juggle', 'Good thing to juggle'],
  ['Smells like home', 'Smells like school'],
  ['Barely counts as cooking', 'Real cooking'],
  ['Too early', 'Too late'],
  ['Bad for a talent show', 'Great for a talent show'],
  ['Not a real emergency', 'Real emergency'],
  ['Hard to eat in a car', 'Easy to eat in a car'],
  ['Happens once a year', 'Happens every day'],
  ['Nothing to brag about', 'Totally brag about it'],
  ['Would let a toddler hold it', 'Never let a toddler hold it'],
  ['Too plain', 'Too fancy'],
  ['Bad on a cold day', 'Perfect on a cold day'],
  ['Gone in a second', 'Lasts for ages'],
  ['Nobody ever thanks you for it', 'Everybody thanks you for it'],
  ['Quick to learn', 'Takes years to learn'],
  ['Too small for the job', 'Too big for the job'],
  ['Bad thing to share', 'Good thing to share'],
];
export const TIMES = { clue: 75000, guess: 45000, reveal: 9000 };
// Scoring by distance (5 Dec, Tom: no 2-3-4 bands): 10 for dead on, one point less for every 2 off, nothing past 20.
export const MAXPTS = 10, REACH = 20;

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pointsFor = (g, t) => Math.max(0, MAXPTS - Math.round(Math.abs(g - t) / 2));

export function cleanClue(t) {
  const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (x.length < 2) return { ok: false, why: 'Give a clue.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  if (/\d/.test(x)) return { ok: false, why: 'No numbers! Name a thing instead.' };
  return { ok: true, text: x };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const order = shuffle(players.map(p => ({ pid: p.pid, name: p.name })), rnd);
  const turns = Math.min(order.length <= 3 ? order.length * 2 : order.length, opts.short ? 4 : opts.long ? 12 : 8);
  const fo = freshOrder(SCALES.length, prev, turns * 2, rnd);   // no scale comes back until most have been played on this TV
  const s = {
    game: 'meld', seenIdx: fo.seenIdx, players: order, turns, turn: 0, round: 0,
    deck: fo.order.slice(0, turns * 2), scales: [],   // two to choose from each turn; scales holds the ones picked
    scores: Object.fromEntries(order.map(p => [p.pid, 0])),
    reader: null, target: 0, clue: null, dial: {}, locked: {}, result: null, phase: 'clue', deadline: 0,
  };
  startTurn(s, Date.now(), rnd);
  return s;
}

function startTurn(s, now, rnd) {
  s.reader = s.players[s.turn % s.players.length].pid;
  s.choices = [0, 1].map(k => ({ sc: s.deck[s.turn * 2 + k], t: 5 + Math.floor(rnd() * 91) }));
  s.target = null;
  s.clue = null; s.dial = {}; s.locked = {}; s.result = null;
  s.phase = 'clue'; s.round++;
  s.deadline = now + TIMES.clue;
}

const guessers = s => s.players.filter(p => p.pid !== s.reader).map(p => p.pid);
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const scale = s => SCALES[s.scales[s.turn]];   // none until the clue giver has picked

function reveal(s, now) {
  const list = guessers(s).map(pid => ({ pid, name: nameOf(s, pid), g: s.dial[pid], pts: s.dial[pid] === undefined ? 0 : pointsFor(s.dial[pid], s.target) }));
  list.forEach(x => (s.scores[x.pid] += x.pts));
  const avg = list.length ? list.reduce((a, x) => a + x.pts, 0) / list.length : 0;
  // At 2 players the clue giver gets half, so the guesser's own read decides the game (review pick 46: both scored
  // the same before, so every 2-player game tied).
  const psy = s.players.length === 2 ? Math.floor(avg / 2) : Math.round(avg);
  s.scores[s.reader] += psy;
  const meld = list.length > 0 && list.every(x => x.pts >= 6);
  if (list.some(x => x.g !== undefined)) (s.reel ||= []).push({ sc: s.scales[s.turn], clue: s.clue, pid: s.reader, t: s.target, avg, list: list.filter(x => x.g !== undefined).map(x => ({ pid: x.pid, g: x.g, pts: x.pts })) });   // for the highlight reel
  s.result = { list, psy, meld };
  s.phase = 'reveal'; s.round++;
  s.deadline = now + TIMES.reveal;
}

function next(s, now, rnd) {
  s.turn++;
  if (s.turn >= s.turns) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  startTurn(s, now, rnd);
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'clue' && a.type === 'clue' && pid === s.reader) {
    const r = cleanClue(a.text);
    const c = s.choices[a.k === 1 ? 1 : 0];
    if (!r.ok) return s;
    s.scales[s.turn] = c.sc; s.target = c.t;
    s.clue = r.text; s.phase = 'guess'; s.round++; s.deadline = now + TIMES.guess;
  } else if (s.phase === 'guess' && pid !== s.reader && !s.locked[pid]) {
    const v = Math.max(0, Math.min(100, Math.round(Number(a.v))));
    if (a.type === 'dial' && Number.isFinite(Number(a.v))) s.dial[pid] = v;
    if (a.type === 'lock' && Number.isFinite(Number(a.v))) { s.dial[pid] = v; s.locked[pid] = true; }
    if (guessers(s).every(g => s.locked[g])) reveal(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'clue') next(s, now, rnd);           // skip this reader
  else if (s.phase === 'guess') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now, rnd);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (!s.deadline || now < s.deadline) return s;
  if (s.phase === 'clue') next(s, now, rnd);
  else if (s.phase === 'guess') reveal(s, now);
  else if (s.phase === 'reveal') next(s, now, rnd);
  return s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);

export function narration(s) {
  if (s.phase === 'clue') return s.turn === 0 ? `Welcome to Somewhere Between! ${nameOf(s, s.reader)} gives the clue. Pick a scale, then name something that fits the secret spot.` : `${nameOf(s, s.reader)}, you give the clue.`;
  if (s.phase === 'guess') return `The clue is: ${s.clue}. ${s.turn === 0 ? 'Set your pins!' : deal('meld:dial', ['Set your pins!', 'Pins, please.', 'Where does it land?', 'Find the spot.', 'Slide your pins.', 'Where would you put it?'])}`;
  // A line with a name is never recorded: a dial dead on gets "Dead on!" (the TV shows who). Until "Dead on!" has a
  // clip, nth() falls back to the recorded wordings.
  if (s.phase === 'reveal') return s.result.meld ? 'Everyone was close!' : (s.result.list.find(x => x.pts >= MAXPTS) ? nth(['Dead on!', 'Spot on!', 'Nailed it!'], s.round) : s.result.list.find(x => x.pts >= 9) ? nth(['So close.', 'Nailed it!', 'Exactly right.'], s.round) : '');
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');
  return '';
}

export function cue(s) {
  if (s.phase === 'clue') return { sound: 'join', wait: 700, title: s.turn === 0 ? 'Somewhere Between' : nameOf(s, s.reader), sub: s.turn === 0 ? 'Find the secret spot' : 'gives the clue' };
  if (s.phase === 'guess') return { sound: 'vote', wait: 300, waitTurn: true };   // a quick clue waits for '{name}, you give the clue'
  if (s.phase === 'reveal') return { sound: 'drumroll', after: s.result.meld ? 'win' : 'safe', wait: 1700, fx: s.result.meld ? 'confetti' : null, react: s.result.meld ? 'cheer' : null, flash: s.result.meld ? 'gold' : null, flashAt: 1700 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}

// Bots know the target (they're for testing) and miss by a bit.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'clue' && v.isReader) {   // the scale it has a clue for
    const k = v.choices.findIndex(c => botClue(c.scale, c.target)), c = v.choices[Math.max(0, k)];
    return { type: 'clue', k: Math.max(0, k), text: botClue(c.scale, c.target) || 'Somewhere in the middle' };
  }
  if (v.phase === 'guess' && !v.isReader && !v.locked && v._t !== undefined) return { type: 'lock', v: Math.max(0, Math.min(100, v._t + Math.round((rnd() - 0.5) * 40))) };
  return null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, scale: scale(s), turn: s.turn + 1, turns: s.turns, reader: nameOf(s, s.reader), clue: s.clue, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'clue') v.choices = s.choices.map(c => SCALES[c.sc]);
  if (s.phase === 'guess') { v.locked = guessers(s).filter(g => s.locked[g]).length; v.total = guessers(s).length; const d = guessers(s).map(g => s.dial[g]).filter(x => x !== undefined); if (d.length >= 2) { v.avg = Math.round(d.reduce((a, b) => a + b, 0) / d.length); v.spread = Math.round(Math.max(...d) - Math.min(...d)); } }
  if (s.phase === 'reveal') { v.target = s.target; v.result = s.result; }
  return v;
}

export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const bot = String(pid).startsWith('bot-');
  const v = { phase: s.phase, round: s.round, scale: scale(s), isReader: pid === s.reader, reader: nameOf(s, s.reader), clue: s.clue, score: s.scores[pid] };
  if (s.phase === 'clue') v.choices = s.choices.map(c => (v.isReader ? { scale: SCALES[c.sc], target: c.t } : { scale: SCALES[c.sc] }));
  if (s.phase === 'guess') { v.locked = !!s.locked[pid]; if (bot) v._t = s.target; }
  if (s.phase === 'reveal') { const me = s.result.list.find(x => x.pid === pid); v.pts = v.isReader ? s.result.psy : me?.pts || 0; v.target = s.target; v.mine = me?.g; }
  if (s.phase === 'over') { const k = ranking(s), me = s.scores[pid]; v.place = k.filter(x => x.score > me).length + 1; v.tied = k.filter(x => x.score === me).length > 1; }
  return v;
}

// ---------- the scale bar ----------
function bar(scaleLR, { target, marks = [], big = false } = {}) {
  // One glow that fades with distance from the target (our own look, no bands).
  const bands = target === undefined ? '' : `<div class="mglow" style="left:${target - REACH}%;width:${2 * REACH}%"></div><div class="mtarget" style="left:${target}%"></div>`;
  const pins = [...marks].sort((x, y) => x.g - y.g).map((m, i) => `<div class="mpin ${m.cls || ''}" style="left:${m.g}%;--d:${i * 0.12}s;margin-top:${(i % 3) * 34}px"><b>${esc(m.label)}</b></div>`).join('');
  return `<div class="mscale ${big ? 'mbig' : ''}"><div class="mlabels"><span>${esc(scaleLR[0])}</span><span>${esc(scaleLR[1])}</span></div><div class="mbar">${bands}${pins}</div></div>`;
}

// The TV's rendered rail (css/plates.css): everyone's tag hangs over their spot, in up to four rows. When the whole room
// guesses the same place, a row's tags are pushed apart until none covers another, and each stem still points at its own spot.
const WIDE = 14.5;   // a tag's width, in % of the rail
export function tagSpots(gs) {
  const rows = [[], [], [], []], out = [];
  gs.map((g, i) => ({ g, i })).sort((a, b) => a.g - b.g).forEach(t => {
    const gap = r => t.g - (r.at(-1)?.g ?? -99);
    (rows.find(r => gap(r) >= WIDE) || rows.reduce((a, b) => b.length < a.length ? b : a)).push(t);
  });
  rows.forEach((row, r) => {
    const n = row.length, right = row.map(t => t.g), left = row.map(t => t.g);
    for (let k = 1; k < n; k++) right[k] = Math.max(right[k], right[k - 1] + WIDE);
    for (let k = n - 2; k >= 0; k--) left[k] = Math.min(left[k], left[k + 1] - WIDE);
    row.forEach((t, k) => { out[t.i] = { r, x: Math.min(100 - WIDE * (n - k - 0.5), Math.max(WIDE * (k + 0.5), (left[k] + right[k]) / 2)) }; });
  });
  return out;
}
function rail(ends, { target, tags = [], room } = {}) {
  const spots = tagSpots(tags.map(t => t.g));
  const pins = tags.map((t, i) => {
    const { r, x } = spots[i], dx = (x - t.g) * 12.78, up = 44 + r * 55;
    return `<div class="mtag ${t.pts ? 'on' : ''}" style="left:${t.g}%;--r:${r};--dx:${dx.toFixed(0)}px;--h:${Math.hypot(dx, up).toFixed(0)}px;--a:${Math.atan2(dx, up).toFixed(3)}rad;--d:${(t.g * 0.012).toFixed(2)}s"><span><i class="sfmini" data-face="${esc(t.name)}"></i><b>${esc(t.name)}</b>${t.pts ? `<em>+${t.pts}</em>` : ''}</span></div>`;
  }).join('');
  let ball = '';
  if (room) { ball = `<div class="mroom" style="left:${room.g}%;--from:${(((lastRoom ?? 50) - room.g) * 12.78).toFixed(0)}px"><b>${esc(room.label)}</b></div>`; lastRoom = room.g; } else lastRoom = null;
  return `<div class="mscale mrail"><div class="mlabels"><span>${esc(ends[0])}</span><span>${esc(ends[1])}</span></div><div class="mbar">${target === undefined ? '' : `<div class="mglowbox"><div class="mglow" style="left:${target - REACH}%;width:${2 * REACH}%"></div></div><div class="mtarget" style="left:${target}%"></div>`}${ball}${pins}</div></div>`;
}
let lastRoom = null;

export function renderTV(v, el) {
  const big = document.body.classList.contains('world') && !document.body.classList.contains('phone');
  document.body.classList.toggle('day', v.phase === 'reveal' || v.phase === 'over');
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'clue') h = `<p class="cat">Turn ${v.turn} of ${v.turns}</p><h2>${esc(v.reader)} gives the clue</h2>${big ? `<i class="sfmini mreader" data-face="${esc(v.reader)}"></i><div class="mtwo">${v.choices.map(c => `<p><b>${esc(c[0])}</b> ↔ <b>${esc(c[1])}</b></p>`).join('<small>or</small>')}</div>${rail(['?', '?'])}` : `<p class="say">${esc(v.reader)} picks one of these scales, sees its secret spot, and names something that belongs right there.</p><div class="mtwo">${v.choices.map(c => bar(c, { big: true })).join('<b>or</b>')}</div>`}<button class="btn ghost" data-host="next">Skip this turn</button>
    <div class="how"><h3>How to play</h3><ol><li>The clue giver sees two scales, each with a secret spot, and picks one.</li><li>They give a clue that fits that spot. For "Cold ↔ Hot", a spot near the middle might be "a warm bath".</li><li>Everyone else slides their pin on their phone. Talk it over out loud!</li><li>Closer to the spot = more points. The clue giver scores when the room gets close${v.scores.length === 2 ? ' (with two of you, half as much)' : ''}.</li></ol></div>`;
  if (v.phase === 'guess') h = `<p class="cat">Turn ${v.turn} of ${v.turns} · clue from ${esc(v.reader)}</p><div class="cq">${esc(v.clue)}</div>${big ? rail(v.scale, { room: v.avg === undefined ? null : { g: v.avg, label: v.spread > 45 ? 'the room (split!)' : 'the room' } }) : bar(v.scale, { big: true, marks: v.avg === undefined ? [] : [{ g: v.avg, label: v.spread > 45 ? 'the room (split!)' : 'the room', cls: 'avg' }] })}<p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p><div class="meter"><span style="width:${v.total ? (100 * v.locked) / v.total : 0}%"></span></div><p class="muted center">${v.locked} of ${v.total} locked in · talk it over!</p><button class="btn ghost" data-host="next">Reveal now</button>`;
  if (v.phase === 'reveal') h = `<p class="cat">Clue from ${esc(v.reader)}</p><div class="cq">${esc(v.clue)}</div>${big ? rail(v.scale, { target: v.target, tags: v.result.list.filter(x => x.g !== undefined) }) : bar(v.scale, { big: true, target: v.target, marks: v.result.list.filter(x => x.g !== undefined).map(x => ({ g: x.g, label: x.name, cls: 'p' + x.pts })) })}<p class="say center">${v.result.meld ? '<b class="win">Everyone was close!</b> ' : ''}${(d => d.length ? `<b class="win">Dead on: ${esc(d.join(', '))}!</b> ` : '')(v.result.list.filter(x => x.pts >= 10).map(x => x.name))}${esc(v.reader)} gets <b>${v.result.psy}</b>.</p><button class="btn" data-host="next">Next</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} finds the spot best!`))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ${big && v.phase !== 'over' ? `bare ml${v.phase}` : ''}">${h}</div>${scores}</div>`;
}

// The clue giver's choice of scale stays on their phone until the clue is sent.
let picked = { round: -1, k: null, text: '' };
let dial = { round: -1, v: 50 };
let dialTimer = null;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (v.phase === 'clue' && v.isReader) {
    if (picked.round !== v.round) picked = { round: v.round, k: null, text: '' };
    const again = () => renderPhone(v, el, send);
    if (picked.k === null) {
      el.innerHTML = `<h2>You give the clue</h2><p class="say">Pick the scale you have the best clue for. Only you can see the spots.</p><div class="mpick">${v.choices.map((c, k) => `<button type="button" class="opt" data-scale="${k}">${bar(c.scale, { target: c.target })}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-scale]').forEach(b => (b.onclick = () => { picked.k = +b.dataset.scale; again(); }));
      return;
    }
    const c = v.choices[picked.k];
    el.innerHTML = `<h2>Name something that belongs at the spot</h2><p class="muted small">Example: on <b>Cold ↔ Hot</b>, a spot far right could be "lava", the middle "a warm bath", far left "the North Pole".</p>${bar(c.scale, { target: c.target })}<form id="mf"><input id="mc" maxlength="40" autocomplete="off" placeholder="A thing, a place, a person…" value="${esc(picked.text)}"><p class="lose" id="err"></p><button class="btn" type="submit">Send clue</button></form><button class="btn ghost" id="mswap">Use the other scale</button>`;
    const f = el.querySelector('#mf'), box = f.querySelector('#mc');
    box.oninput = () => { picked.text = box.value; };
    el.querySelector('#mswap').onclick = () => { picked.k = 1 - picked.k; picked.text = ''; again(); };
    f.onsubmit = e => { e.preventDefault(); const r = cleanClue(box.value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } f.querySelector('button').disabled = true; send({ type: 'clue', k: picked.k, text: r.text }); };
    return;
  }
  if (v.phase === 'clue') { el.innerHTML = `<h2>${esc(v.reader)} is thinking…</h2><p class="say">The clue will be about one of these:</p>${v.choices.map(c => bar(c.scale)).join('<p class="muted">or</p>')}`; return; }
  if (v.phase === 'guess' && v.isReader) { el.innerHTML = `<h2>Your clue: “${esc(v.clue)}”</h2><p class="say">No hints! Poker face.</p>`; return; }
  if (v.phase === 'guess') {
    if (v.locked) { el.innerHTML = '<h2>Locked in!</h2><p class="say">Watch the TV.</p>'; return; }
    if (dial.round !== v.round) dial = { round: v.round, v: 50 };
    el.innerHTML = `<p class="muted">Clue</p><div class="clueline small"><b>${esc(v.clue)}</b></div><div class="mlabels"><span>${esc(v.scale[0])}</span><span>${esc(v.scale[1])}</span></div><input type="range" id="md" class="mdial" min="0" max="100" value="${dial.v}"><button class="btn" id="lock">Lock it in</button>`;
    const r = el.querySelector('#md');
    r.oninput = () => { dial.v = Number(r.value); clearTimeout(dialTimer); dialTimer = setTimeout(() => send({ type: 'dial', v: dial.v }), 400); };
    el.querySelector('#lock').onclick = e => { clearTimeout(dialTimer); e.target.disabled = true; send({ type: 'lock', v: dial.v }); };
    return;
  }
  if (v.phase === 'reveal') { el.innerHTML = `<h2 class="${v.pts ? 'win' : ''}">${!v.isReader && v.pts >= MAXPTS ? 'Dead on! ' : ''}+${v.pts}</h2>${bar(v.scale, { target: v.target, marks: v.mine !== undefined ? [{ g: v.mine, label: 'You' }] : [] })}<p class="muted">${v.score} point${v.score === 1 ? "" : "s"}</p>`; return; }
  if (v.phase === 'over') el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You found it best!') : `You came #${v.place}${v.tied ? ' (tied)' : ''}`}</h2><p class="muted">${v.score} point${v.score === 1 ? "" : "s"}</p>`;
}

// First-game coach lines, one per step.
export function guide(s) {
  return { clue: 'Only the clue giver sees the secret spot. Their clue should be something that sits exactly there on the scale.', guess: 'Talk it over out loud! Then everyone slides their own pin to where they think the spot is and locks in.', reveal: 'The closer your pin, the more points. The clue giver scores when the room gets close, so good clues matter.' }[s.phase] || '';
}

// Answers one at a time on the TV (js/callouts.js): where each dial landed, then how close it was.
export function callouts(v) {
  if (v.phase !== 'reveal' || !v.result?.list) return null;
  return v.result.list.map(x => ({ who: x.name, text: x.g === undefined ? 'No guess' : x.g < 42 ? `${Math.round(100 - x.g)}% ${v.scale[0]}` : x.g > 58 ? `${Math.round(x.g)}% ${v.scale[1]}` : 'Right in the middle', ok: x.pts >= 3 ? true : x.pts ? null : false, res: x.pts >= MAXPTS ? `🎯 Dead on! +${x.pts}` : x.pts ? `${x.pts >= 3 ? '✓ ' : ''}+${x.pts}` : '✕ Way off', pts: x.pts }));
}

// Characters react (18 Dec): the closest pin beams, pins far off slump, a room that all lands near lifts the clue giver.
export function moments(v) {
  if (v.phase !== 'reveal' || !v.result) return [];
  const best = Math.max(0, ...v.result.list.map(x => x.pts));
  return [...v.result.list.map(x => [x.name, x.pts && x.pts === best ? 'wow' : x.pts ? 'happy' : 'sad', x.pts === best && best > 0 ? 1 : 0]), ...(v.result.meld ? [[v.reader, 'wow', 1]] : [])];
}

// The highlight reel (js/reel.js): the clue that split the room the widest, then the clue everyone read best.
export function reelPicks(s) {
  const gap = x => Math.max(...x.list.map(g => g.g)) - Math.min(...x.list.map(g => g.g)), all = (s.reel || []).filter(x => x.clue), best = [...all].sort((a, b) => b.avg - a.avg)[0], wide = all.filter(x => x !== best && x.list.length > 1 && gap(x) >= 30).sort((a, b) => gap(b) - gap(a))[0];
  return [wide && { kind: 'wide', ...wide }, best && best.avg > 0 && { kind: 'best', ...best }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p), scale = x => `From ${SCALES[x.sc][0]} to ${SCALES[x.sc][1]}`;
  return reelPicks(s).map(x => { const near = [...x.list].sort((a, b) => b.pts - a.pts); return x.kind === 'wide' ? quote({ kick: 'One clue, two very different ideas', ask: scale(x), text: x.clue, by: [N(x.pid)], byLine: 'Clue by', foot: `${N([...x.list].sort((a, b) => a.g - b.g)[0].pid)} and ${N([...x.list].sort((a, b) => b.g - a.g)[0].pid)} were miles apart` })
    : quote({ kick: 'The clue of the game', ask: scale(x), text: x.clue, by: [N(x.pid)], byLine: 'Clue by', foot: `${N(near[0].pid)} got the closest`, end: 'cheer' }); });
}
