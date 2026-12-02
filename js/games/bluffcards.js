// Liar's Deck: play cards face down and say what they are. The rank to play goes up each turn,
// so sometimes you have to lie. Anyone can call "Bluff!": a liar takes the pile, a wrong call takes it too.
// First to empty their hand wins. (A classic "I Doubt It" / "Cheat" card game.)
import { esc } from '../ui.js';
import { makeStd, face, RANKS, shuffle } from './cards.js';

export const meta = {
  id: 'bluffcards',
  name: 'Liar\'s Deck',
  min: 3,
  max: 8,
  blurb: 'A card game of bluffing: play cards face down, claim anything, call out the liars. Jokers are wild.',
};

export const REV = '2026-12-01-table';
export const WORDS = ['Aces', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Sevens', 'Eights', 'Nines', 'Tens', 'Jacks', 'Queens', 'Kings'];
export const TIMES = { turn: 20000, window: 6000, reveal: 5500 };   // 2 Dec: turn 35 → 20 s, call window 9 → 6 s
// 2 Dec (Tom: "goes on forever"): 7 cards each, the rest set aside unseen, and a turn limit: after LAST_TURN turns
// the fewest cards wins. The TV warns from LAST_WARN turns out.
export const HAND = 6, LAST_TURN = 24, LAST_WARN = 5;   // 2 Dec, still too long: 6 cards, last call after 24 turns
export const ONE = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King'];

export function setup(players, rnd = Math.random) {
  const order = shuffle(players.map(p => ({ pid: p.pid, name: p.name })), rnd);
  // Two jokers (1 Dec, to set it apart from Straight Face as a real card game): a joker is wild and always counts as
  // the rank you claim, so playing one is never a lie.
  const deck = shuffle([...makeStd(rnd), { id: 900, s: 9, r: 99, joker: true }, { id: 901, s: 9, r: 99, joker: true }], rnd);
  const hands = Object.fromEntries(order.map(p => [p.pid, []]));
  const each = Math.min(HAND, Math.floor(deck.length / order.length));
  deck.slice(0, each * order.length).forEach((c, i) => hands[order[i % order.length].pid].push(c));
  return { game: 'bluffcards', players: order, hands, aside: deck.length - each * order.length, pile: [], rank: 0, turn: 0, phase: 'play', round: 0, moves: 0, claim: null, passes: {}, reveal: null, winner: null, eventId: 0, deadline: Date.now() + TIMES.turn };
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const cur = s => s.players[s.turn].pid;

function nextTurn(s, now) {
  // A player who emptied their hand and survived the window wins.
  if (s.claim && !s.hands[s.claim.pid].length) { s.winner = s.claim.pid; s.phase = 'over'; s.round++; s.deadline = 0; return; }
  if (s.moves + 1 >= LAST_TURN) {   // last call: fewest cards wins (a tie goes to whoever is next in turn order)
    const n = s.players.length, by = [...Array(n).keys()].map(k => s.players[(s.turn + 1 + k) % n].pid);
    s.winner = by.reduce((a, b) => (s.hands[b].length < s.hands[a].length ? b : a)); s.lastCall = true;
    s.phase = 'over'; s.round++; s.deadline = 0; return;
  }
  s.turn = (s.turn + 1) % s.players.length;
  s.rank = (s.rank + 1) % 13;
  s.claim = null; s.passes = {}; s.reveal = null;
  s.phase = 'play'; s.round++; s.moves++;
  s.deadline = now + TIMES.turn;
}

function playCards(s, pid, ids, now) {
  const hand = s.hands[pid];
  const cards = ids.map(id => hand.find(c => c.id === id)).filter(Boolean);
  s.hands[pid] = hand.filter(c => !cards.includes(c));
  s.pile.push(...cards);
  s.claim = { pid, n: cards.length, rank: s.rank, cards };
  s.phase = 'window'; s.round++; s.passes = {};
  s.deadline = now + TIMES.window;
  s.eventId++;
}

function challenge(s, by, now) {
  const { pid, cards, rank } = s.claim;
  const lied = cards.some(c => !c.joker && c.r !== rank);
  const loser = lied ? pid : by;
  s.hands[loser].push(...s.pile);
  s.reveal = { by, liar: pid, lied, cards, loser, size: s.pile.length, n: s.eventId };
  s.pile = [];
  s.phase = 'reveal'; s.round++;
  s.deadline = now + TIMES.reveal;
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.hands[pid]) return s;
  if (s.phase === 'play' && pid === cur(s) && a.type === 'play' && Array.isArray(a.ids)) {
    const ids = [...new Set(a.ids)].filter(id => s.hands[pid].some(c => c.id === id)).slice(0, 4);
    if (ids.length) playCards(s, pid, ids, now);
  } else if (s.phase === 'window' && pid !== s.claim.pid) {
    if (a.type === 'bluff') challenge(s, pid, now);
    else if (a.type === 'pass') { s.passes[pid] = true; if (s.players.every(p => p.pid === s.claim.pid || s.passes[p.pid])) nextTurn(s, now); }
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'play') { const h = s.hands[cur(s)]; const match = h.filter(c => c.r === s.rank || c.joker); playCards(s, cur(s), (match.length ? match : [h[Math.floor(rnd() * h.length)]]).slice(0, 4).map(c => c.id), now); }
  else if (s.phase === 'window' || s.phase === 'reveal') nextTurn(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.deadline && now >= s.deadline && s.phase !== 'over') hostAct(s, 'next', now, rnd);
  return s;
}

const claimText = (s, c) => `${nameOf(s, c.pid)} played ${c.n} ${c.n === 1 ? ONE[c.rank] : WORDS[c.rank]}`;
const rot = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every time
export function narration(s) {
  if (s.phase === 'play' && s.moves === 0) return `Welcome to Liar's Deck! Play cards face down and say they're ${WORDS[s.rank]}. Lie if you have to. Anyone can call bluff!`;
  if (s.phase === 'window') return `${claimText(s, s.claim)}. ${rot(['Is that the truth?', 'Anyone calling bluff?', 'Do you believe it?', 'Honest, or a bluff?', 'Call it, or let it go.'], s.moves)}`;
  if (s.phase === 'reveal') return s.reveal.lied ? `Bluff! Caught lying. ${nameOf(s, s.reveal.liar)} takes the pile.` : `Honest all along! ${nameOf(s, s.reveal.by)} takes the pile.`;
  if (s.phase === 'over') return s.lastCall ? `Last call! Fewest cards wins. ${nameOf(s, s.winner)} wins!` : `Out of cards! That is the game! ${nameOf(s, s.winner)} wins!`;
  return '';
}
export function cue(s) {
  if (s.phase === 'play' && s.moves === 0) return { sound: 'join', wait: 700, title: 'Liar\'s Deck', sub: `Start with ${WORDS[s.rank]}` };
  if (s.phase === 'window') return { sound: 'vote', wait: 300 };
  if (s.phase === 'reveal') return { sound: 'page', after: s.reveal.lied ? 'death' : 'lose', wait: 1900 };   // the cards flip on the table, then the stamp lands
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: `${nameOf(s, s.winner)} Wins!`, tone: 'dawn', fx: 'confetti' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'play' && v.myTurn) {
    const match = v.hand.filter(c => c.r === v.rank || c.joker);
    if (match.length && rnd() < 0.85) return { type: 'play', ids: match.slice(0, 4).map(c => c.id) };
    const junk = shuffle([...v.hand], rnd).slice(0, 1 + Math.floor(rnd() * 2));
    return { type: 'play', ids: [...match.slice(0, 1), ...junk].slice(0, 4).map(c => c.id) };
  }
  if (v.phase === 'window' && v.canCall && !v.passed) {
    const mine = v.hand.filter(c => c.r === v.claim.rank).length;
    const sure = mine + v.claim.n > 4;
    return sure || rnd() < 0.12 + (v.claimerLeft <= 1 ? 0.5 : 0) ? { type: 'bluff' } : { type: 'pass' };
  }
  return null;
}

// A card face, jokers included (drawn with type, so it looks the same on every TV and phone).
const cardFace = (c, extra = '', attrs = '') => c?.joker ? `<div class="pc joker ${extra}" ${attrs}><b class="tl">★</b><span class="mid">JOKER</span><b class="br">★</b></div>` : face(c, extra, attrs);
export function tvView(s, now = Date.now()) {
  return {
    phase: s.phase, rank: WORDS[s.rank], pile: s.pile.length, current: nameOf(s, cur(s)), first: s.moves === 0,
    claim: s.claim ? { text: claimText(s, s.claim), n: s.claim.n, rank: WORDS[s.claim.rank], one: ONE[s.claim.rank] } : null,
    turnsLeft: LAST_TURN - s.moves, lastCall: !!s.lastCall,
    reveal: s.reveal ? { ...s.reveal, by: nameOf(s, s.reveal.by), liar: nameOf(s, s.reveal.liar), loser: nameOf(s, s.reveal.loser) } : null,
    seats: s.players.map((p, i) => ({ name: p.name, count: s.hands[p.pid].length, turn: i === s.turn && s.phase !== 'over', claimer: s.claim?.pid === p.pid, loser: s.reveal?.loser === p.pid })),
    winner: s.winner ? nameOf(s, s.winner) : null, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
  };
}

export function phoneView(s, pid) {
  if (!s.hands[pid]) return { phase: 'spectate' };
  const v = {
    phase: s.phase, round: s.round, myTurn: s.phase === 'play' && cur(s) === pid, rank: s.rank, rankWord: WORDS[s.rank], current: nameOf(s, cur(s)),
    hand: s.hands[pid].slice().sort((a, b) => a.r - b.r || a.s - b.s), won: s.winner === pid, winner: s.winner ? nameOf(s, s.winner) : null,
  };
  if (s.phase === 'window') { v.claim = { text: claimText(s, s.claim), n: s.claim.n, rank: s.claim.rank }; v.canCall = s.claim.pid !== pid; v.passed = !!s.passes[pid]; v.claimerLeft = s.hands[s.claim.pid].length; }
  if (s.phase === 'reveal') v.reveal = { lied: s.reveal.lied, mine: s.reveal.loser === pid };
  return v;
}

// The TV is a card table (1 Dec): everyone sits round a felt oval with their hand fanned in front of them. Played cards
// fly face down from the player to the pile; a bluff call flips them face up with a stamp, and the pile slides over to
// whoever has to take it.
const seatPos = (i, n) => { const a = Math.PI / 2 + (i / n) * Math.PI * 2; return [50 + 44 * Math.cos(a), 49 + 36 * Math.sin(a)]; };
export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase === 'over');
  const n = v.seats.length, seatOf = name => v.seats.findIndex(p => p.name === name);
  const seats = v.seats.map((p, i) => { const [x, y] = seatPos(i, n); return `<div class="bcseat ${p.turn ? 'on' : ''} ${p.count <= 2 ? 'low' : ''}" style="left:${x}%;top:${y}%"><i class="bcface" data-face="${esc(p.name)}"></i><b>${esc(p.name)}</b><div class="ccfan">${Array.from({ length: Math.min(p.count, 12) }, () => '<i></i>').join('')}</div><span>${p.count} card${p.count === 1 ? '' : 's'}</span></div>`; }).join('');
  const pileN = v.phase === 'reveal' ? 0 : v.pile;
  const pile = `<div class="bcpile2">${Array.from({ length: Math.min(pileN, 12) }, (_, i) => `<div class="pc back" style="transform:translate(-50%,-50%) rotate(${(i * 37) % 40 - 20}deg)"><span>✦</span></div>`).join('')}${pileN ? `<b class="bccount">${pileN}</b>` : ''}</div>`;
  let mid = '', foot = '', layer = '';
  if (v.phase === 'play') { mid = `<p class="cat">Next up</p><div class="bcrank">${esc(v.rank)}</div><p class="bcsub"><b>${esc(v.current)}</b> is choosing… <span class="clock">${v.left}</span></p>${v.turnsLeft <= LAST_WARN ? `<p class="bclast">Last call: ${v.turnsLeft === 1 ? 'final turn' : `${v.turnsLeft} turns left`}. Fewest cards wins.</p>` : ''}`; foot = `<button class="btn ghost" data-host="next">Hurry them up</button>`; }
  if (v.phase === 'window') {
    const i = seatOf(v.claim.text.split(' played ')[0]), [x, y] = seatPos(Math.max(0, i), n), ago = Math.max(0, TIMES.window / 1000 - v.left);
    layer = `<div class="bclayer" style="--sx:${x}%;--sy:${y}%;--d:-${ago}s">${Array.from({ length: v.claim.n }, (_, k) => `<div class="pc back fly" style="--k:${k}"><span>✦</span></div>`).join('')}</div>`;
    mid = `<div class="bcclaim">“${v.claim.n} ${esc(v.claim.n === 1 ? v.claim.one : v.claim.rank)}”</div><p class="bcsub">Call <b class="lose">Bluff!</b> on your phone <span class="clock">${v.left}</span></p>`;
    foot = `<button class="btn ghost" data-host="next">Nobody calls</button>`;
  }
  if (v.phase === 'reveal') {
    const li = seatOf(v.reveal.loser), [x, y] = seatPos(Math.max(0, li), n);
    mid = `<div class="bcflip">${v.reveal.cards.map((c, k) => `<div class="bcturn" style="--k:${k}"><div class="pc back"><span>✦</span></div>${cardFace(c, 'big')}</div>`).join('')}</div><div class="bcstamp ${v.reveal.lied ? 'lie' : 'true'}">${v.reveal.lied ? 'Liar!' : 'Truth!'}</div><p class="bcsub">${v.reveal.lied ? `${esc(v.reveal.liar)} was bluffing` : `${esc(v.reveal.liar)} told the truth`}. <b>${esc(v.reveal.loser)}</b> takes ${v.reveal.size} cards.</p>`;
    layer = `<div class="bclayer" style="--sx:${x}%;--sy:${y}%">${Array.from({ length: Math.min(v.reveal.size, 8) }, (_, k) => `<div class="pc back take" style="--k:${k}"><span>✦</span></div>`).join('')}</div>`;
    foot = `<button class="btn" data-host="next">Next</button>`;
  }
  if (v.phase === 'over') mid = `<h2 class="win">${esc(v.winner)} wins!</h2><p class="bcsub">${v.lastCall ? 'Fewest cards at last call.' : 'Out of cards.'}</p>`;
  const how = v.phase === 'play' && v.first ? '<div class="how bchow"><h3>How to play</h3><ol><li>On your turn, play 1 to 4 cards face down and say they are the rank shown.</li><li>No cards of that rank? Bluff! Jokers are wild.</li><li>Anyone can call "Bluff!" on their phone. A liar takes the whole pile; a wrong call takes it instead.</li><li>First to get rid of every card wins.</li></ol></div>' : '';
  el.innerHTML = `<div class="stage solo ${v.fresh ? 'enter' : ''}"><div class="panel bctablewrap"><div class="bctable">${seats}${layer}<div class="bccenter">${pile}<div class="bcmid2">${mid}</div></div></div>${how}<div class="row center">${foot}${v.phase === 'over' ? '<button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button>' : ''}</div></div></div>`;
}

let sel = { round: -1, ids: [] };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.won ? 'win' : ''}">${v.won ? 'You won!' : `${esc(v.winner)} wins`}</h2>`; return; }
  if (sel.round !== v.round) sel = { round: v.round, ids: [] };
  const hand = clickable => `<div class="pcrow bchand">${v.hand.map(c => cardFace(c, `${sel.ids.includes(c.id) ? 'sel' : ''} ${(c.r === v.rank || c.joker) && v.myTurn ? 'match' : ''}`, clickable ? `data-id="${c.id}"` : '')).join('')}</div>`;
  let h = `<p class="muted">${v.hand.length} cards</p>`;
  if (v.myTurn) h += `<h2>Play ${esc(v.rankWord)}</h2><p class="muted">Tap 1–4 cards. ${v.hand.some(c => c.r === v.rank || c.joker) ? 'Your real ones (and jokers) are glowing.' : "You don't have any. Time to bluff!"}</p>${hand(true)}<button class="btn bcgo" id="go" ${sel.ids.length ? '' : 'disabled'}>Play ${sel.ids.length || ''} as ${esc(v.rankWord)}</button>`;
  else if (v.phase === 'play') h += `<h2>${esc(v.current)} is playing ${esc(v.rankWord)}</h2>${hand(false)}`;
  else if (v.phase === 'window') h += v.canCall ? `<div class="cq small">${esc(v.claim.text)}</div>${v.passed ? '<p class="say">You let it go.</p>' : '<button class="buzz live" data-bluff>BLUFF!</button><button class="btn ghost" data-pass>Let it go</button>'}${hand(false)}` : `<h2>Poker face…</h2><p class="say">Will anyone call your bluff?</p>${hand(false)}`;
  else if (v.phase === 'reveal') h += `<h2 class="${v.reveal.mine ? 'lose' : ''}">${v.reveal.mine ? 'You take the pile!' : v.reveal.lied ? 'Caught a liar!' : 'It was the truth!'}</h2>${hand(false)}`;
  el.innerHTML = h;
  // Tapping a card only lifts that card and updates the button (Tom's flag, 1 Dec: every card redrew on each tap).
  const go = el.querySelector('#go');
  const syncGo = () => { if (!go) return; go.disabled = !sel.ids.length; go.textContent = sel.ids.length ? `Play ${sel.ids.length} as ${v.rankWord} ▶` : 'Tap cards to choose'; };
  el.querySelectorAll('[data-id]').forEach(b => (b.onclick = () => { const id = Number(b.dataset.id); sel.ids = sel.ids.includes(id) ? sel.ids.filter(x => x !== id) : sel.ids.length < 4 ? [...sel.ids, id] : sel.ids; b.classList.toggle('sel', sel.ids.includes(id)); try { navigator.vibrate?.(15); } catch {} syncGo(); }));
  syncGo();
  el.querySelector('#go')?.addEventListener('click', e => { e.target.disabled = true; send({ type: 'play', ids: sel.ids }); });
  el.querySelector('[data-bluff]')?.addEventListener('pointerdown', e => { e.preventDefault(); try { navigator.vibrate?.(80); } catch {} send({ type: 'bluff' }); });
  el.querySelector('[data-pass]')?.addEventListener('click', () => send({ type: 'pass' }));
}
export const EXTRA_LINES = ['Honest all along!', 'Last call!', 'Fewest cards wins.'];
