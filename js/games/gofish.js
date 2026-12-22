// Go Fish, with animal picture cards so little kids can play. Ask someone for an animal you hold;
// if they have any, you take them all and go again. Four of a kind makes a set. Most sets wins.
import { esc } from '../ui.js';
import { pic } from '../art.js';
import { shuffle } from './cards.js';
import { nth, winnerLine, winnerSay, topNames } from './say.js';

export const REV = '2026-12-08b';   // out players pick who makes the next set (C087); 'asked for' tiles (C086)

export const meta = {
  id: 'gofish',
  name: 'Go Fish',
  min: 2,
  max: 6,
  blurb: 'Ask for cards, make matches. Picture cards for little ones.',
  kids: true,
};

export const ANIMALS = [['🐶', 'Dog'], ['🐱', 'Cat'], ['🐸', 'Frog'], ['🐷', 'Pig'], ['🐮', 'Cow'], ['🐵', 'Monkey'], ['🦁', 'Lion'], ['🐧', 'Penguin'], ['🐢', 'Turtle'], ['🐙', 'Octopus'], ['🦄', 'Unicorn'], ['🐝', 'Bee'], ['🦖', 'Dino']];
export const TIMES = { turn: 30000 };

export function setup(players, rnd = Math.random) {
  const order = shuffle(players.map(p => ({ pid: p.pid, name: p.name })), rnd);
  const deck = shuffle(ANIMALS.flatMap((_, r) => [0, 1, 2, 3].map(k => ({ id: r * 4 + k, r }))), rnd);
  const n = order.length <= 3 ? 7 : 5;
  const hands = {}, books = {};
  order.forEach(p => { hands[p.pid] = deck.splice(0, n); books[p.pid] = []; });
  const s = { game: 'gofish', players: order, hands, books, deck, turn: 0, phase: 'play', round: 0, moves: 0, last: null, eventId: 0, asked: {}, picks: {}, guess: {}, deadline: Date.now() + TIMES.turn };
  order.forEach(p => makeBooks(s, p.pid));
  s.dealtSets = order.filter(p => s.books[p.pid].length).map(p => p.name);   // a set in the opening hand is announced (review 7 Dec)
  return s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const cur = s => s.players[s.turn].pid;
const sets = s => s.players.reduce((a, p) => a + s.books[p.pid].length, 0);
// A player with no cards left can't ask, so they guess who makes the next set (C087, 8 Dec): a right guess scores a
// point, the same as a set. Picks clear when any set is made, and they pick again.
const canPick = (s, pid) => s.phase === 'play' && s.hands[pid] && !s.hands[pid].length;
function settlePicks(s, maker) {
  const right = Object.keys(s.picks || {}).filter(q => s.picks[q] === maker);
  right.forEach(q => (s.guess[q] = (s.guess[q] || 0) + 1));
  s.picks = {};
  return right.map(q => nameOf(s, q));
}
const guessLine = l => (l.length ? ` ${l.join(' and ')} called it!` : '');
// What everyone heard: animals a player asked for and still holds (C086). Shown as small tiles on their seat.
const askedBy = (s, pid) => Object.keys(s.asked || {}).map(Number).filter(r => s.asked[r] === pid && s.hands[pid].some(c => c.r === r)).sort((a, b) => a - b);

function makeBooks(s, pid) {
  const h = s.hands[pid];
  const made = [];
  for (let r = 0; r < ANIMALS.length; r++) if (h.filter(c => c.r === r).length === 4) { s.books[pid].push(r); s.hands[pid] = s.hands[pid].filter(c => c.r !== r); made.push(r); if (s.asked) delete s.asked[r]; }
  return made;
}

function note(s, text, kind, extra = {}) { s.last = { text, kind, at: Date.now(), ...extra }; s.eventId++; }

// Move to the next player who can still play (refilling an empty hand from the pond).
function advance(s, now, same = false) {
  if (sets(s) === ANIMALS.length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  for (let k = same ? 0 : 1; k <= s.players.length; k++) {
    const i = (s.turn + k) % s.players.length, pid = s.players[i].pid;
    if (!s.hands[pid].length && s.deck.length) s.hands[pid].push(s.deck.pop());
    // Nobody else holds a card (you just took someone's last ones): the next player draws one, so there is somebody to ask.
    // Before 22 Dec the phone said "Who has a Dog?" with no names under it until the turn's time ran out.
    if (s.hands[pid].length && s.deck.length && s.players.every(p => p.pid === pid || !s.hands[p.pid].length)) s.hands[s.players[(i + 1) % s.players.length].pid].push(s.deck.pop());
    if (s.hands[pid].length) { s.turn = i; s.moves++; s.deadline = now + TIMES.turn + (s.last ? SHOW_MS : 0); return; }
  }
  s.phase = 'over'; s.round++; s.deadline = 0;
}

const an = w => (/^[AEIOU]/i.test(w) ? 'an' : 'a') + ' ' + w;   // "an Octopus" (review 7 Dec: "a Octopus")
// How long the TV takes to act out an ask (the question, then the answer): the next turn's clock starts after it.
export const SHOW_MS = 2600;
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (a?.type === 'pick') {
    if (canPick(s, pid) && a.target !== pid && s.hands[a.target]?.length) { (s.picks ||= {})[pid] = a.target; s.guess ||= {}; }
    return s;
  }
  if (!a || s.phase !== 'play' || pid !== cur(s) || a.type !== 'ask') return s;
  const r = Number(a.r), target = a.target;
  if (!s.hands[pid].some(c => c.r === r) || target === pid || !s.hands[target]) return s;
  const got = s.hands[target].filter(c => c.r === r);
  const [emoji, word] = ANIMALS[r];
  s.asked ||= {};
  const ev = { r, who: nameOf(s, pid), from: nameOf(s, target), fromPid: target, n: got.length };
  if (got.length) {
    s.hands[target] = s.hands[target].filter(c => c.r !== r);
    s.hands[pid].push(...got);
    s.asked[r] = pid;   // everyone heard the ask: the asker holds that animal
    const made = makeBooks(s, pid);
    const guessed = made.length ? settlePicks(s, pid) : [];
    note(s, `${nameOf(s, pid)} got ${got.length} ${word}${got.length > 1 ? 's' : ''} ${emoji} from ${nameOf(s, target)}!${made.length ? ' A set!' : ''}${guessLine(guessed)}`, made.length ? 'set' : 'got', { ...ev, made, guessed });
    return advance(s, now, true), s;
  }
  s.asked[r] = pid;
  const fish = s.deck.pop();
  // The pond can run dry: then there is nothing to fish (review 7 Dec: it still said "Go Fish!" with 0 in the pond).
  if (!fish) { note(s, `${nameOf(s, pid)} asked ${nameOf(s, target)} for ${an(word)} ${emoji}. Nope, and the pond is empty.`, 'dry', ev); advance(s, now); return s; }
  s.hands[pid].push(fish);
  const lucky = fish.r === r;
  const made = makeBooks(s, pid);
  const guessed = made.length ? settlePicks(s, pid) : [];
  // A set made from the pond is a set (review 7 Dec: "Go Fish! A set!" got the plain miss sound and line).
  note(s, `${nameOf(s, pid)} asked ${nameOf(s, target)} for ${an(word)} ${emoji}. Go Fish! ${lucky ? `${nameOf(s, pid)} fished up ${an(word)} ${emoji}!` : ''}${made.length ? ' A set!' : ''}${guessLine(guessed)}`, made.length ? 'set' : lucky ? 'lucky' : 'fish', { ...ev, made, guessed, fished: true, lucky });
  advance(s, now, lucky);
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a === 'next' && s.phase === 'play') {   // time's up: ask for something at random
    const h = s.hands[cur(s)];
    const others = s.players.filter(p => p.pid !== cur(s) && s.hands[p.pid].length);
    if (!others.length) { advance(s, now); return s; }
    act(s, cur(s), { type: 'ask', r: h[Math.floor(rnd() * h.length)].r, target: others[Math.floor(rnd() * others.length)].pid }, now, rnd);
  }
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'play' && now >= s.deadline) hostAct(s, 'next', now, rnd);
  return s;
}

// Score: sets plus right guesses (C087).
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, books: s.books[p.pid].length + (s.guess?.[p.pid] || 0) })).sort((a, b) => b.books - a.books);
const FISH = ['Go fish!', 'Nope. Go fish!', 'Go fish! Draw a card.', 'Not this time. Go fish!', 'No. Go fish!', 'Afraid not. Draw a card.', 'Go fish!', 'Not quite. Go fish!', 'So close. Draw a card.'];   // every sentence already has a clip
export function narration(s) {
  if (s.phase === 'over') { const r = ranking(s); return `All the sets are made! ${winnerSay(r, p => p.books, 'We have a winner.')}`; }
  if (s.moves === 0) return `Let's play Go Fish! Ask someone for an animal you have. Get all four to make a set. ${nameOf(s, cur(s))} goes first.`;
  return '';
}
export function cue(s) {
  if (s.phase === 'over') return { sound: 'win', wait: 1400, title: 'Game Over', sub: winnerLine(ranking(s), p => p.books, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  if (s.moves === 0) return { sound: 'join', wait: 700, title: 'Go Fish', sub: 'Collect all four!' };
  return null;
}
export function cueEvent(s) {
  if (!s.last || s.phase === 'over') return null;
  const k = s.last.kind;
  return { id: s.eventId, sound: k === 'set' ? 'win' : k === 'fish' ? 'tick' : k === 'dry' ? 'thud' : 'safe', say: k === 'fish' ? nth(FISH, s.eventId) : k === 'dry' ? nth(['Nope.', 'Not this time.'], s.eventId) : k === 'set' ? ['A set!', 'All four! That is a set.', 'A full set!'][s.eventId % 3] : k === 'got' ? ['Hand them over!', 'Good guess!', 'Yes! The cards change hands.', 'Got some!'][s.eventId % 4] : k === 'lucky' ? 'Go fish! And a lucky catch!' : '' };
}

// Bots remember the table: if someone asked for an animal the bot holds, the bot asks them for it (review 7 Dec: random
// asks dragged the empty-pond endgame on for minutes).
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'play' && v.canPick && !v.myPick) { const o = v.others.filter(x => x.count); return o.length ? { type: 'pick', target: o[Math.floor(rnd() * o.length)].pid } : null; }
  if (v.phase !== 'play' || !v.myTurn || !v.groups.length) return null;
  if (v.last?.at && Date.now() - v.last.at < SHOW_MS) return null;   // let the TV finish acting out the last ask (it was cut short)
  const others = v.others.filter(o => o.count);
  if (!others.length) return null;
  const known = v.groups.map(g => ({ r: g.r, o: others.find(o => o.pid === v.asked?.[g.r]) })).filter(x => x.o);
  if (known.length && rnd() < 0.85) { const x = known[Math.floor(rnd() * known.length)]; return { type: 'ask', r: x.r, target: x.o.pid }; }
  const g = v.groups.slice().sort((a, b) => b.n - a.n)[rnd() < 0.6 ? 0 : Math.floor(rnd() * v.groups.length)];
  return { type: 'ask', r: g.r, target: others[Math.floor(rnd() * others.length)].pid };
}

export function tvView(s, now = Date.now()) {
  return {
    phase: s.phase, pond: s.deck.length, current: nameOf(s, cur(s)), last: s.last, eventId: s.eventId, first: s.moves === 0, dealtSets: s.moves === 0 ? s.dealtSets || [] : [],
    seats: s.players.map((p, i) => ({ name: p.name, count: s.hands[p.pid].length, books: s.books[p.pid], guess: s.guess?.[p.pid] || 0, asked: askedBy(s, p.pid), out: canPick(s, p.pid), picked: !!s.picks?.[p.pid], turn: s.phase === 'play' && i === s.turn })),
    scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
  };
}

export function phoneView(s, pid) {
  if (!s.hands[pid]) return { phase: 'spectate' };
  const h = s.hands[pid];
  const groups = [...new Set(h.map(c => c.r))].sort((a, b) => a - b).map(r => ({ r, n: h.filter(c => c.r === r).length }));
  const robbed = s.last && (s.last.kind === 'got' || s.last.kind === 'set') && s.last.fromPid === pid;
  return {
    phase: s.phase, myTurn: s.phase === 'play' && cur(s) === pid, current: nameOf(s, cur(s)), groups, books: s.books[pid], last: s.last, eventId: s.eventId,
    others: s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name, count: s.hands[p.pid].length })),
    asked: s.asked || {}, robbed: robbed ? { who: s.last.who, r: s.last.r, n: s.last.n } : null,
    canPick: canPick(s, pid), myPick: s.picks?.[pid] ? nameOf(s, s.picks[pid]) : null, guess: s.guess?.[pid] || 0,
    place: s.phase === 'over' ? ranking(s).filter(x => x.books > s.books[pid].length + (s.guess?.[pid] || 0)).length + 1 : 0,   /* ties share a place */
    tied: s.phase === 'over' && topNames(ranking(s), p => p.books).length > 1,
  };
}

const animal = r => `<span class="gfa" title="${ANIMALS[r][1]}">${pic(ANIMALS[r][0])}</span>`;
const card = r => `<span class="gfbig">${pic(ANIMALS[r][0])}</span>`;
// The TV acts out each ask in two beats (review 7 Dec: the ask and its answer arrived together as one small line):
// the question with the animal large, then the answer: GO FISH! with a card rising out of the pond, the cards
// handed over, or a SET! stamp with all four. It clears after SHOW_MS, and only then is the next turn called.
let evSeen = { id: -1, at: 0 };
function askShow(v) {
  const e = v.last; if (!e?.who || v.eventId < 1) return '';
  if (evSeen.id !== v.eventId) evSeen = { id: v.eventId, at: Date.now() };
  if (Date.now() - evSeen.at > SHOW_MS + 400) return '';
  const word = ANIMALS[e.r][1], k = e.kind;
  const answer = k === 'set' ? `<div class="gfans set"><div class="gffan">${[0, 1, 2, 3].map(() => card(e.made?.[0] ?? e.r)).join('')}</div><b>SET!</b></div>`
    : k === 'got' ? `<div class="gfans got"><div class="gffan">${Array.from({ length: e.n }, () => card(e.r)).join('')}</div><b>${e.n} for ${esc(e.who)}!</b></div>`
    : k === 'lucky' ? `<div class="gfans lucky"><div class="gffan rise">${card(e.r)}</div><b>Lucky catch!</b></div>`
    : k === 'dry' ? '<div class="gfans dry"><b>Nope!</b><small>The pond is empty</small></div>'
    : '<div class="gfans fish"><div class="gffan rise"><span class="gfbig gfback">🌊</span></div><b>GO FISH!</b></div>';
  return `<div class="gfask e${v.eventId}" aria-hidden="true"><div class="gfq"><p><i class="gfface" data-face="${esc(e.who)}"></i><span>${esc(e.who)} <small>asks</small> ${esc(e.from)}</span><i class="gfface" data-face="${esc(e.from)}"></i></p><div class="gfqcard">${card(e.r)}<b>Any ${esc(word)}s?</b></div></div>${answer}</div>`;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const show = v.phase === 'play' ? askShow(v) : '';
  // The turn is called (shared turnBanner, data-turn) once the ask has played out, so the two don't land together.
  const e = v.last, setKey = e?.kind === 'set' ? `gf${v.eventId}` : '';
  const seats = `<div class="gfseats">${v.seats.map(p => `<div class="gfseat ${p.turn ? 'on' : ''}"${p.turn && !show ? ` data-turn="${esc(p.name)}"` : ''}${setKey && e.who === p.name ? ` data-gain="+1 set" data-gain-key="${setKey}" data-gain-tone="gold" data-gain-delay="1500" data-gain-snd="points"` : ''}><b>${esc(p.name)}</b><div class="ccfan">${Array.from({ length: Math.min(p.count, 14) }, () => '<i></i>').join('')}</div><small>${p.count} card${p.count === 1 ? '' : 's'}</small><span class="gfsets"><b>${p.books.length}</b> set${p.books.length === 1 ? '' : 's'}${p.guess ? ` <em class="gfguess">+${p.guess} 🎯</em>` : ''}</span><div class="gfbooks">${p.books.map(animal).join('')}</div>${p.out && v.phase === 'play' ? `<p class="gfout">${p.picked ? '🎯 Picked who sets next' : '🎯 Out: guessing who sets next'}</p>` : `<div class="gfasked" title="Asked for">${p.asked.map(r => `<i>${pic(ANIMALS[r][0])}</i>`).join('')}</div>`}</div>`).join('')}</div>`;
  const opening = v.dealtSets?.length ? `<p class="say center gflast">🎉 ${v.dealtSets.map(esc).join(' and ')} start${v.dealtSets.length === 1 ? 's' : ''} with a set!</p>` : '';
  let h = '';
  if (v.phase === 'play') h = `${seats}<div class="gfmid"><div class="gfpond ${v.pond ? '' : 'dry'}"><span>🌊</span><b>${v.pond}</b><small>${v.pond ? 'in the pond' : 'pond empty'}</small></div>${show}</div>${v.last ? `<p class="say center gflast">${esc(v.last.text)}</p>` : opening}<p class="center gfturn"><b>${esc(v.current)}</b>'s turn <span class="clock">${v.left}</span></p><button class="btn ghost" data-host="next">Skip: ask at random</button>${v.first ? '<div class="how"><h3>How to play</h3><ol><li>On your turn, tap an animal you have, then tap who to ask.</li><li>If they have any, they hand them all over and you go again.</li><li>If not: Go Fish! Take one from the pond.</li><li>Collect all four of an animal to make a set. Most sets wins.</li></ol></div>' : ''}`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores, p => p.books))}</h2>${seats}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage solo ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div></div>`;
}

let picked = null, robbedSeen = 0;
export function phoneHelp(v) {
  if (v.phase !== 'play') return null;
  if (v.canPick) return { now: v.myPick ? `You picked ${v.myPick}. Watch the TV.` : 'Out of cards: guess who makes the next set.' };
  if (v.myTurn) return { now: picked === null ? 'Tap an animal you have, then who to ask.' : 'Now tap who to ask.' };
  return { wait: true, now: `${v.current} is asking. Watch the TV.` };
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came #${v.place}`}</h2><div class="gfbooks">${v.books.map(animal).join('')}</div>${v.guess ? `<p class="muted">+${v.guess} right guess${v.guess > 1 ? 'es' : ''}</p>` : ''}`; return; }
  if (v.canPick) {
    // Out of cards: guess who makes the next set (C087).
    const opts = v.others.filter(o => o.count);
    el.innerHTML = `${v.last ? `<p class="muted small">${esc(v.last.text)}</p>` : ''}<h2>You're out of cards</h2><p class="say">${v.myPick ? `Your pick: <b>${esc(v.myPick)}</b>. Tap to change it.` : 'Guess who makes the next set. A right guess is a point.'}</p><div class="opts">${opts.map(o => `<button class="opt ${v.myPick === o.name ? 'on' : ''}" data-pk="${esc(o.pid)}">${esc(o.name)} <small class="muted">${o.count} card${o.count === 1 ? '' : 's'}</small></button>`).join('')}</div><p class="muted">Your sets: ${v.books.map(animal).join('') || 'none yet'}${v.guess ? ` · right guesses: ${v.guess}` : ''}</p>`;
    el.querySelectorAll('[data-pk]').forEach(b => (b.onclick = () => send({ type: 'pick', target: b.dataset.pk })));
    return;
  }
  if (!v.myTurn || !v.groups.some(g => g.r === picked)) picked = null;
  const hand = `<div class="gfhand ${v.groups.length > 6 ? 'many' : ''}">${v.groups.map(g => `<button class="gfcard ${picked === g.r ? 'on' : ''}" ${v.myTurn ? `data-r="${g.r}"` : 'disabled'}><span>${pic(ANIMALS[g.r][0])}</span><b>${esc(ANIMALS[g.r][1])}</b>${g.n > 1 ? `<i>×${g.n}</i>` : ''}</button>`).join('') || '<p class="muted">No cards</p>'}</div>`;
  // Being robbed registers (review 7 Dec: only a small grey line): a big line and a buzz, once.
  if (v.robbed && v.eventId !== robbedSeen) { robbedSeen = v.eventId; try { navigator.vibrate?.([120, 60, 120]); } catch {} }
  let h = v.robbed ? `<h2 class="lose">${esc(v.robbed.who)} took your ${esc(ANIMALS[v.robbed.r][1])}${v.robbed.n > 1 ? 's' : ''}!</h2>` : v.last ? `<p class="muted small">${esc(v.last.text)}</p>` : '';
  if (v.myTurn) h += picked === null ? '<h2>Your turn! Tap an animal</h2>' : `<h2>Who has ${esc(an(ANIMALS[picked][1]))}?</h2><div class="opts">${v.others.filter(o => o.count).map(o => `<button class="opt" data-t="${esc(o.pid)}">${esc(o.name)} <small class="muted">${v.asked?.[picked] === o.pid ? `asked for ${esc(ANIMALS[picked][1])}s` : `${o.count} card${o.count === 1 ? '' : 's'}`}</small></button>`).join('')}</div>`;
  else if (!v.robbed) h += `<h2>${esc(v.current)}'s turn</h2>`;
  h += hand + `<p class="muted">Your sets: ${v.books.map(animal).join('') || 'none yet'}</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-r]').forEach(b => (b.onclick = () => { picked = Number(b.dataset.r); renderPhone(v, el, send); }));
  el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { const r = picked; picked = null; el.querySelectorAll('[data-t]').forEach(x => (x.disabled = true)); send({ type: 'ask', r, target: b.dataset.t }); }));
}
