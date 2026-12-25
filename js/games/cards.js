// A standard 52-card deck shared by the card games, plus how a card looks.
export const SUITS = ['♠', '♥', '♦', '♣'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const shuffle = (a, rnd = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function makeStd(rnd = Math.random, decks = 1) {
  const d = [];
  let id = 0;
  for (let k = 0; k < decks; k++) for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) d.push({ id: id++, s, r });
  return shuffle(d, rnd);
}
export const red = c => c.s === 1 || c.s === 2;
export function face(c, extra = '', attrs = '') {
  if (!c) return `<div class="pc back ${extra}" ${attrs}><span>✦</span></div>`;
  const r = RANKS[c.r], s = SUITS[c.s];
  return `<div class="pc ${red(c) ? 'red' : ''} ${extra}" ${attrs}><b class="tl">${r}<i>${s}</i></b><span class="mid">${s}</span><b class="br">${r}<i>${s}</i></b></div>`;
}

// Content memory (14 Dec, Tom: repeat questions): the least recently shown first. Items this TV hasn't shown come
// first in a random order, then the ones it has, the longest ago first. 'recent' is the TV's list, oldest first.
// There is no "start over": when a list runs low, what was shown just now is always the last thing to come back.
export function freshFirst(ids, recent, rnd = Math.random) {
  const at = new Map(); (Array.isArray(recent) ? recent : []).forEach((x, k) => at.set(x, k));
  return [...shuffle(ids.filter(i => !at.has(i)), rnd), ...ids.filter(i => at.has(i)).sort((a, b) => at.get(a) - at.get(b))];
}
// The list with these moved to the newest end (what a game adds to its memory once it has shown them).
export const remember = (recent, shown, keep = 1000) => { const now = new Set(shown); return [...(Array.isArray(recent) ? recent : []).filter(x => !now.has(x)), ...shown].slice(-keep); };
// One "already asked" memory for the games that share questions (5 Dec, review #13; widened 25 Dec to Trivia Board and
// Closest Wins, which reuse questions from the shared quiz bank): the TV keeps the last few hundred questions asked by any
// of them and passes them as opts.asked; each game moves those to the back of its deck. textOf turns a deck entry into the
// question's text, which is the key the games share.
export const askedLast = (deck, textOf, asked) => {
  if (!asked?.length) return deck;
  const a = new Set(asked), hit = x => { const t = textOf(x); return Array.isArray(t) ? t.some(q => a.has(q)) : a.has(t); };   // a whole category counts as asked if any one of its questions was
  return [...deck.filter(x => !hit(x)), ...deck.filter(x => hit(x))];
};
// An order over n items with the ones this room hasn't seen first. 'use' is roughly how many a game goes through;
// they're added to the seen list handed to the next game.
export function freshOrder(n, prev, use, rnd = Math.random) {
  const order = freshFirst([...Array(n).keys()], (prev?.seenIdx || []).filter(i => i < n), rnd);
  return { order, seenIdx: remember((prev?.seenIdx || []).filter(i => i < n), order.slice(0, use), n) };
}
// A cycle through n items for picks with no game state to remember them in (ideas offered on a phone, what bots and
// timed-out players write): everything once, in a random order, before anything comes twice. Kept on the device.
const cycles = {};
export function nextOf(key, n, rnd = Math.random) {
  const ls = typeof window !== 'undefined' ? window.localStorage : null;
  let c = cycles[key];
  if (!c) try { c = JSON.parse(ls?.getItem('pg-cycle-' + key) || 'null'); } catch { c = null; }
  if (!c || c.n !== n || !Array.isArray(c.left) || !c.left.length) c = { n, left: shuffle([...Array(n).keys()], rnd) };
  const i = c.left.pop(); cycles[key] = c;
  try { ls?.setItem('pg-cycle-' + key, JSON.stringify(c)); } catch {}
  return i;
}
