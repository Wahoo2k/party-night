// Face Down, everyone at once (5 Dec, Tom chose it: the turn-by-turn card game dragged, three people watched one).
// Each round the TV names a rank. Every player at the same time puts 1 to 4 cards face down and says they are all that
// rank (one joker in the deck, wild; our own numbers, C045). Then everyone calls one player a liar, or trusts them all. The called players turn their cards
// over one at a time: a caught liar takes their cards back plus a card for each caller (two at most); a wrong call
// costs the caller WRONG_PTS (Tom, 22 Dec: it was a card, which cost almost nothing, so calling the biggest pile every round won most
// games and nobody dared bluff). Each player has CALLS liar calls a game (24 Dec, Tom's pick: with a call every round, calling every
// round won about half of all games; three make you choose, and make a bluff worth trying). Trusting everyone is free. Points for every card you get rid of and every liar you catch; empty your hand to end the game with a bonus.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { makeStd, face, shuffle } from './cards.js';
import { winnerLine } from './say.js';

export const meta = {
  id: 'bluffcards',
  name: 'Face Down',
  min: 3,
  max: 8,
  blurb: 'Everyone plays at once: put cards down face down, claim anything, call out the liars. One joker, and it is wild.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

export const REV = '2026-12-24-three';   // three calls a game, and the phone says how many are left; was '2026-12-22-wrong' (a wrong call costs points), was '2026-12-08-four' (up to 4 cards, one joker, C045)
export const WORDS = ['Aces', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes', 'Sevens', 'Eights', 'Nines', 'Tens', 'Jacks', 'Queens', 'Kings'];
export const ONE = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King'];
export const TIMES = { play: 20000, call: 12000, step: 2800, tail: 2600, after: 5000 };
export const HAND = 7, BIG_AT = 6, BIG_HAND = 9, MAX_PLAY = 4, ROUNDS = 8, SHORT = 6;
export const CARD_PTS = 100, CATCH_PTS = 100, WRONG_PTS = 200, OUT_PTS = 500, CALLS = 3;

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const ps = players.map(p => ({ pid: p.pid, name: p.name }));
  // One joker (C045): it always counts as the rank called, so playing it is never a lie.
  // From 6 players: two decks and 9 cards each (review pick #3, 19 Dec: with one deck an 8-player hand was 5 cards
  // and a game could end in 90 seconds).
  const big = ps.length >= BIG_AT;
  const deck = shuffle([...makeStd(rnd, big ? 2 : 1), { id: 900, s: 9, r: 99, joker: true }], rnd);
  const each = Math.min(big ? BIG_HAND : HAND, Math.floor((deck.length - 8) / ps.length));   // leave a few in the stock for penalty cards
  const hands = Object.fromEntries(ps.map(p => [p.pid, deck.splice(0, each)]));
  const s = {
    game: 'bluffcards', players: ps, hands, stock: deck, discard: [], table: {}, calls: {}, left: Object.fromEntries(ps.map(p => [p.pid, CALLS])), rank: 0, ranks: [],
    scores: Object.fromEntries(ps.map(p => [p.pid, 0])), max: opts.short ? SHORT : ROUNDS, n: 0,
    phase: 'play', round: 0, result: null, settled: false, settleAt: 0, revealAt: 0, winner: null, deadline: 0,
  };
  startRound(s, Date.now(), rnd);
  return s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const lied = (cards, rank) => cards.some(c => !c.joker && c.r !== rank);
// A card from the face-down stock; when it runs out, the cards that got away are shuffled back in.
function draw(s, rnd = Math.random) { if (!s.stock.length && s.discard.length) { s.stock = shuffle(s.discard, rnd); s.discard = []; } return s.stock.pop() || null; }

function startRound(s, now, rnd) {
  s.n++;
  let r; do { r = Math.floor(rnd() * 13); } while (r === s.rank && s.n > 1);
  s.rank = r; s.ranks.push(r);
  s.table = {}; s.calls = {}; s.result = null; s.settled = false;
  s.phase = 'play'; s.round++; s.deadline = now + TIMES.play;
}
const callsLeft = (s, pid) => s.left?.[pid] ?? CALLS;
function toCall(s, now, rnd) {
  // Anyone who didn't play in time puts down one card at random.
  for (const p of s.players) if (!s.table[p.pid] && s.hands[p.pid].length) { const h = s.hands[p.pid]; const c = h[Math.floor(rnd() * h.length)]; play(s, p.pid, [c.id]); }
  s.phase = 'call'; s.round++; s.deadline = now + TIMES.call;
  // Out of calls: that player trusts everyone, and the room doesn't wait for a tap that can only be one thing.
  for (const p of s.players) if (!(callsLeft(s, p.pid) > 0)) s.calls[p.pid] = 'none';
  if (s.players.every(p => s.calls[p.pid] !== undefined)) reveal(s, now, rnd);
}
function play(s, pid, ids) {
  const hand = s.hands[pid], cards = ids.map(id => hand.find(c => c.id === id)).filter(Boolean);
  if (!cards.length) return false;
  s.hands[pid] = hand.filter(c => !cards.includes(c));
  s.table[pid] = cards;
  return true;
}
function reveal(s, now, rnd) {
  const before = { ...s.scores }, rank = s.rank;
  const callers = pid => s.players.filter(p => s.calls[p.pid] === pid).map(p => p.pid);
  const called = s.players.filter(p => s.table[p.pid] && callers(p.pid).length).map(p => p.pid).sort((a, b) => callers(a).length - callers(b).length);
  const steps = [], gain = Object.fromEntries(s.players.map(p => [p.pid, 0])), took = Object.fromEntries(s.players.map(p => [p.pid, 0]));
  for (const pid of called) {
    const cards = s.table[pid], by = callers(pid), liar = lied(cards, rank);
    if (liar) {
      s.hands[pid].push(...cards);
      const extra = Math.min(2, by.length); for (let k = 0; k < extra; k++) { const c = draw(s, rnd); if (c) s.hands[pid].push(c); }
      took[pid] += cards.length + extra;
      by.forEach(c => (gain[c] += CATCH_PTS));
    } else {
      s.discard.push(...cards); gain[pid] += cards.length * CARD_PTS;
      by.forEach(c => (gain[c] -= WRONG_PTS));
    }
    steps.push({ pid, cards, by, lied: liar, extra: liar ? Math.min(2, by.length) : 0 });
  }
  // Players nobody called: their cards are gone, lies and all.
  const free = s.players.filter(p => s.table[p.pid] && !called.includes(p.pid)).map(p => ({ pid: p.pid, cards: s.table[p.pid], lied: lied(s.table[p.pid], rank) }));
  free.forEach(f => { s.discard.push(...f.cards); gain[f.pid] += f.cards.length * CARD_PTS; });
  const out = s.players.filter(p => !s.hands[p.pid].length).map(p => p.pid);
  out.forEach(p => (gain[p] += OUT_PTS));
  s.players.forEach(({ pid }) => { gain[pid] = Math.max(-s.scores[pid], gain[pid]); s.scores[pid] += gain[pid]; });   // a score never goes below zero
  for (const x of steps) (s.reel ||= []).push({ pid: x.pid, n: x.cards.length, by: x.by, lied: x.lied });   // for the highlight reel
  for (const f of free) if (f.lied) (s.reel ||= []).push({ pid: f.pid, n: f.cards.length, by: [], lied: true });
  s.table = {};
  s.result = { before, steps, free, gain, took, out, rank, trusted: s.players.filter(p => s.calls[p.pid] === 'none').map(p => p.pid) };
  s.last = out.length > 0 || s.n >= s.max;
  s.revealAt = now; s.settled = false; s.settleAt = now + revealMs(steps.length);
  s.phase = 'reveal'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
export const revealMs = k => 1200 + k * TIMES.step + TIMES.tail;

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.hands[pid]) return s;
  if (s.phase === 'play' && a.type === 'play' && !s.table[pid] && Array.isArray(a.ids)) {
    const ids = [...new Set(a.ids.map(Number))].filter(id => s.hands[pid].some(c => c.id === id)).slice(0, MAX_PLAY);
    if (ids.length && play(s, pid, ids) && s.players.every(p => s.table[p.pid] || !s.hands[p.pid].length)) toCall(s, now, rnd);
  } else if (s.phase === 'call' && a.type === 'call' && s.calls[pid] === undefined) {
    const w = a.who === 'none' ? 'none' : s.players.some(p => p.pid === a.who && p.pid !== pid && s.table[p.pid]) ? a.who : null;
    if (!w) return s;
    s.calls[pid] = w; if (w !== 'none' && s.left) s.left[pid]--;
    if (s.players.every(p => s.calls[p.pid] !== undefined)) reveal(s, now, rnd);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'play') toCall(s, now, rnd);
  else if (s.phase === 'call') { s.players.forEach(p => { if (s.calls[p.pid] === undefined) s.calls[p.pid] = 'none'; }); reveal(s, now, rnd); }
  else if (s.phase === 'reveal') { if (s.last) finish(s); else startRound(s, now, rnd); }
  return s;
}
function finish(s) {
  const r = ranking(s); s.winner = r[0].pid; s.phase = 'over'; s.round++; s.deadline = 0;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'reveal' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  if (s.deadline && now >= s.deadline && s.phase !== 'over') hostAct(s, 'next', now, rnd);
  return s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid], cards: s.hands[p.pid].length })).sort((a, b) => b.score - a.score || a.cards - b.cards);
// Fewer cards left breaks a tie on points; the same points and the same cards is a real tie (8 Dec: the first listed won).
const rankKey = p => p.score + '|' + p.cards;
const winLine = s => winnerLine(ranking(s), rankKey);
const rot = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];
export function narration(s) {
  if (s.phase === 'play') return `${s.n === 1 ? 'Welcome to Face Down! Everyone plays at once. ' : ''}This round: ${WORDS[s.rank]}.`;
  if (s.phase === 'call') return rot(['Who is lying? Call one player, or trust them all.', 'Somebody is bluffing. Who is it?', 'Time to call it. Who is lying?'], s.n);
  if (s.phase === 'over') return 'That is the game!';
  return '';
}
export function cue(s) {
  if (s.phase === 'play') return { sound: s.n === 1 ? 'join' : 'page', wait: 700, title: s.n === 1 ? 'Face Down' : `Round ${s.n} of ${s.max}`, sub: `This round: ${WORDS[s.rank]}` };
  if (s.phase === 'call') return { sound: 'vote', wait: 300 };
  if (s.phase === 'reveal') return s.settled ? null : { sound: 'drumroll', wait: 600 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winLine(s), tone: 'dawn', fx: 'confetti' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'play' && !v.played && v.hand?.length) {
    const match = v.hand.filter(c => c.r === v.rank || c.joker);
    if (match.length && rnd() < 0.8) return { type: 'play', ids: match.slice(0, MAX_PLAY).map(c => c.id) };
    const junk = shuffle(v.hand.filter(c => !match.includes(c)), rnd).slice(0, 1 + Math.floor(rnd() * 2));
    return { type: 'play', ids: [...match.slice(0, 1), ...junk].slice(0, MAX_PLAY).map(c => c.id) };
  }
  if (v.phase === 'call' && !v.called && v.others) {
    const mine = v.hand.filter(c => c.r === v.rank).length;
    const sure = v.others.filter(o => o.n + mine > 4);
    if (sure.length) return { type: 'call', who: sure[0].pid };
    // Three calls for the whole game: a bot mostly waits for a big pile, and spends what it has left near the end.
    const big = v.others.filter(o => o.n >= MAX_PLAY - 1), late = v.of - v.n < v.callsLeft;
    if (big.length && rnd() < 0.5) return { type: 'call', who: big[Math.floor(rnd() * big.length)].pid };
    return rnd() < (late ? 0.4 : 0.14) ? { type: 'call', who: v.others[Math.floor(rnd() * v.others.length)].pid } : { type: 'call', who: 'none' };
  }
  return null;
}

// ---------- views ----------
const cardFace = (c, extra = '', attrs = '') => c?.joker ? `<div class="pc joker ${extra}" ${attrs}><b class="tl">★</b><span class="mid">JOKER</span><b class="br">★</b></div>` : face(c, extra, attrs);
const pub = c => (c.joker ? { joker: true } : { s: c.s, r: c.r });
export function tvView(s, now = Date.now()) {
  const held = s.phase === 'reveal' && !s.settled;   // while the reveal plays: the scores and hands from before it
  const sc = held ? s.result.before : s.scores;
  const v = {
    phase: s.phase, n: s.n, of: s.max, rank: WORDS[s.rank], one: ONE[s.rank], left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    scores: s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score),
    seats: s.players.map(p => ({ name: p.name, count: s.hands[p.pid].length - (held ? s.result.took[p.pid] : 0), played: s.phase === 'play' ? !!s.table[p.pid] : s.phase === 'call' ? (s.table[p.pid] || []).length : 0, called: s.phase === 'call' && s.calls[p.pid] !== undefined, calls: callsLeft(s, p.pid) })),
  };
  if (s.phase === 'reveal') {
    const r = s.result;
    v.revealAt = s.revealAt; v.settled = !!s.settled; v.last = !!s.last;
    v.steps = r.steps.map(x => ({ name: nameOf(s, x.pid), cards: x.cards.map(pub), by: x.by.map(c => nameOf(s, c)), lied: x.lied, extra: x.extra }));
    v.free = r.free.map(f => ({ name: nameOf(s, f.pid), n: f.cards.length, lied: f.lied }));
    v.out = r.out.map(p => nameOf(s, p));
  }
  if (s.phase === 'over') { v.winner = winLine(s); v.outWin = s.result?.out?.length ? s.result.out.map(p => nameOf(s, p)) : []; }
  return v;
}
export function phoneView(s, pid) {
  if (!s.hands[pid]) return { phase: 'spectate' };
  const v = { phase: s.phase, n: s.n, of: s.max, rank: s.rank, rankWord: WORDS[s.rank], one: ONE[s.rank], hand: s.hands[pid].slice().sort((a, b) => a.r - b.r || a.s - b.s), score: s.scores[pid], callsLeft: callsLeft(s, pid) };
  if (s.phase === 'play') { v.played = s.table[pid] ? s.table[pid].length : 0; }
  if (s.phase === 'call') { v.mine = (s.table[pid] || []).length; v.called = s.calls[pid] ?? null; v.calledName = v.called && v.called !== 'none' ? nameOf(s, v.called) : null; v.others = s.players.filter(p => p.pid !== pid && s.table[p.pid]).map(p => ({ pid: p.pid, name: p.name, n: s.table[p.pid].length })); }
  if (s.phase === 'reveal') {
    v.settled = !!s.settled;
    // While the TV plays the reveal the phone keeps the points and hand from before it (8 Dec: "100 pts" and the cards
    // taken back showed on the phone before the TV had turned anything over). Cards a player takes go on the end.
    if (!s.settled) { const took = s.result.took[pid] || 0; v.score = s.result.before[pid]; if (took) v.hand = s.hands[pid].slice(0, s.hands[pid].length - took).sort((a, b) => a.r - b.r || a.s - b.s); }
    if (s.settled) { const r = s.result; v.gain = r.gain[pid]; v.took = r.took[pid]; const me = r.steps.find(x => x.pid === pid); v.caught = !!(me && me.lied); v.wrongly = !!(me && !me.lied); v.got = (r.steps.filter(x => x.lied && x.by.includes(pid)).length); v.missed = r.steps.some(x => !x.lied && x.by.includes(pid)); v.out = r.out.includes(pid); }
  }
  if (s.phase === 'over') { const r = ranking(s), me = r.find(x => x.pid === pid), k = rankKey(me); v.place = r.findIndex(x => rankKey(x) === k) + 1; v.tied = r.filter(x => rankKey(x) === k).length > 1; v.winner = winLine(s); }
  return v;
}

// ---------- TV ----------
// Everyone sits in a row along the bottom with their character, a fan for the cards in hand, and (once played) a
// face-down stack showing how many they put down. The rank is a big card in the middle. The reveal is a run of
// full-screen moments, one per called player (js: lmoments), then the uncalled stacks turn over together.
const back = (extra = '', st = '') => `<div class="pc back ${extra}" ${st ? `style="${st}"` : ''}><span>✦</span></div>`;
let lmKey = '', lmTimers = [];
function lmoments(v) {
  const key = 'ld' + v.n + ':' + v.revealAt; if (lmKey === key) return; lmKey = key;
  lmTimers.forEach(clearTimeout); lmTimers = [];
  const t0 = v.revealAt - Date.now();
  v.steps.forEach((st, i) => {
    const at = t0 + 1200 + i * TIMES.step; if (at < -400) return;
    lmTimers.push(setTimeout(() => {
      document.getElementById('ldbust')?.remove();
      const box = document.createElement('div'); box.id = 'ldbust'; box.className = st.lied ? 'caught' : 'truth';
      box.innerHTML = `<div class="ldcard"><i class="ldface" data-face="${esc(st.name)}"></i><b class="ldname">${esc(st.name)}</b><span class="ldsaid">said <b>${st.cards.length} ${esc(st.cards.length === 1 ? v.one : v.rank)}</b></span><div class="ldcards">${st.cards.map((c, k) => `<div class="ldturn" style="--k:${k}">${back('ldb')}${cardFace(c, 'ldf big')}</div>`).join('')}</div><div class="ldstamp">${st.lied ? 'LIAR!' : 'TRUTH!'}</div><p class="ldwhat">${st.lied ? `Takes them back${st.extra ? ` + ${st.extra} more` : ''}` : `${st.by.length === 1 ? 'The caller loses' : 'Each caller loses'} ${WRONG_PTS}`}</p><div class="ldcallers">${st.by.map((n, j) => `<i class="sfmini" style="--j:${j}" data-face="${esc(n)}"></i>`).join('')}</div></div>`;
      document.body.append(box); document.dispatchEvent(new CustomEvent('cc-faces', { detail: box }));
      import('../sfx.js').then(m => { if (!m.sfx.on) return; m.play('whoosh'); setTimeout(() => m.play('page'), 450); setTimeout(() => m.play('stamp'), 950); if (st.lied) document.dispatchEvent(new CustomEvent('cc-shout', { detail: { name: 'crowd-liar', at: 990 } })); setTimeout(() => m.play(st.lied ? 'gasp' : 'groan'), 1150); }).catch(() => {});
      setTimeout(() => box.remove(), TIMES.step - 150);
    }, Math.max(0, at)));
  });
  const tailAt = t0 + 1200 + v.steps.length * TIMES.step;
  if (v.free.some(f => f.lied)) lmTimers.push(setTimeout(() => import('../sfx.js').then(m => m.sfx.on && m.play('laugh')).catch(() => {}), Math.max(0, tailAt + 600)));
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase === 'over');
  const ago = v.revealAt ? Date.now() - v.revealAt : 0, tailAt = 1200 + (v.steps?.length || 0) * TIMES.step;
  const freeOf = name => v.free?.find(f => f.name === name);
  // A called player keeps a tag on their seat once their full-screen moment is over (8 Dec: only the players nobody
  // called kept one, so the called players' results vanished with their moment).
  const stepOf = name => v.steps?.findIndex(x => x.name === name) ?? -1;
  const seat = p => {
    const f = v.phase === 'reveal' ? freeOf(p.name) : null, k = v.phase === 'reveal' ? stepOf(p.name) : -1, st = k >= 0 ? v.steps[k] : null;
    // The claim is what the room argues about, so it stands in the seat in words (24 Dec: a 1 in the corner before).
    if (v.phase === 'call' && p.played) return `<div class="ldseat claims ${p.count <= 1 ? 'low' : ''}"><i class="ldsface" data-face="${esc(p.name)}"></i><b>${esc(p.name)}</b><div class="ldclaim"><small>says</small>${p.played} ${esc(p.played === 1 && v.one ? v.one : v.rank)}</div><span>${p.count} left in hand</span><span class="ldcalls">${tokens(p.calls)}</span></div>`;
    const stack = v.phase === 'play' && p.played ? '<div class="ldstack ready">✓</div>'
      : st ? `<div class="ldgot ${st.lied ? 'lie' : 'true'}" style="animation-delay:${1200 + (k + 1) * TIMES.step - 150 - ago}ms">${st.lied ? 'Caught!' : 'Honest'}</div>`
      : f ? `<div class="ldgot ${f.lied ? 'lie' : 'true'}" style="animation-delay:${tailAt - ago}ms">${f.lied ? 'Got away!' : 'Honest'}</div>` : '';
    return `<div class="ldseat ${v.phase === 'play' && p.played ? 'in' : ''} ${p.count <= 1 ? 'low' : ''}"><i class="ldsface" data-face="${esc(p.name)}"></i><b>${esc(p.name)}</b><div class="ccfan">${Array.from({ length: Math.min(p.count, 10) }, () => '<i></i>').join('')}</div><span>${p.count} card${p.count === 1 ? '' : 's'}</span>${stack}</div>`;
  };
  const rankCard = `<div class="ldrank"><small>Round ${v.n} of ${v.of}</small><b>${esc(v.rank)}</b></div>`;
  let mid = '', foot = '';
  if (v.phase === 'play') { mid = `${rankCard}<p class="ldsay">Everyone at once: put down 1 to ${MAX_PLAY} cards and say they're all <b>${esc(v.rank)}</b>. The joker is wild. <span class="clock">${v.left}</span></p>${v.n === 1 ? `<p class="ldlimit">🚨 Then call out a liar, but <b>you only get ${CALLS} calls</b> for the whole game</p>` : ''}`; foot = '<button class="btn ghost" data-host="next">Time\'s up</button>'; }
  if (v.phase === 'call') { mid = `${rankCard}<p class="ldsay"><b class="lose">Who's lying?</b> Call one player on your phone, or trust them all. <span class="clock">${v.left}</span></p><p class="ldlimit">🚨 <b>Only ${CALLS} calls each</b> for the whole game</p><p class="muted">Catch a liar: +${CATCH_PTS}. Call an honest player: −${WRONG_PTS}.</p>`; foot = '<button class="btn ghost" data-host="next">Reveal now</button>'; }
  if (v.phase === 'reveal') {
    lmoments(v);
    mid = `${rankCard}<p class="ldsay">${v.steps.length ? `${v.steps.length} player${v.steps.length === 1 ? '' : 's'} called…` : 'Nobody called anyone!'}</p>${v.out.length ? `<p class="win" style="animation:fadein .4s ${tailAt + 400 - ago}ms both">${v.out.map(esc).join(' & ')} ${v.out.length === 1 ? 'is' : 'are'} out of cards! +${OUT_PTS}</p>` : ''}`;
    foot = `<button class="btn" data-host="next">${v.last ? 'Finish' : 'Next round'}</button>`;
  }
  if (v.phase === 'over') mid = `<h2 class="win">${esc(v.winner)}</h2>${v.outWin.length ? `<p class="ldsay">${v.outWin.map(esc).join(' & ')} emptied their hand.</p>` : ''}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  const how = v.phase === 'play' && v.n === 1 ? `<div class="how ldhow"><h3>How to play</h3><ol><li>Everyone plays at once: 1 to 4 cards face down, claimed as the rank on the TV.</li><li>Don't have it? Bluff. The one joker is wild.</li><li>Then call one player a liar, or trust them all. You get ${CALLS} calls a game.</li><li>Caught liars take their cards back plus one per caller (two at most). A wrong call costs you ${WRONG_PTS} points.</li><li>${CARD_PTS} points for every card you get rid of and every liar you catch. Empty your hand for +${OUT_PTS}.</li></ol></div>` : '';
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ldwrap"><div class="ldmid">${mid}</div>${how}<div class="ldseats">${v.seats.map(seat).join('')}</div><div class="row center">${foot}</div></div>${scores}</div>`;
}

// ---------- phone ----------
let sel = { key: '', ids: [] };
// The calls left for the whole game as three tokens, spent ones crossed out (Tom, 26 Dec: he didn't know they were limited).
const tokens = n => `<i class="bctok" aria-hidden="true">${Array.from({ length: CALLS }, (_, i) => `<b class="${i < n ? '' : 'bcx'}">🚨</b>`).join('')}</i>`;
const rw = (v, n) => (n === 1 && v.one ? v.one : v.rankWord);   // "1 Ace", "2 Aces" (an older TV sends no v.one)
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  const key = v.n + v.phase; if (sel.key !== key) sel = { key, ids: [] };
  const hand = clickable => `<div class="pcrow bchand">${v.hand.map(c => cardFace(c, `${sel.ids.includes(c.id) ? 'sel' : ''} ${(c.r === v.rank || c.joker) && clickable ? 'match' : ''}`, clickable ? `data-id="${c.id}"` : '')).join('')}</div>`;
  const top = `<p class="muted">Round ${v.n} of ${v.of} · ${v.hand.length} card${v.hand.length === 1 ? '' : 's'} · ${v.score.toLocaleString()} pts</p>${v.callsLeft === undefined ? '' : `<p class="bcleft">${tokens(v.callsLeft)} ${v.callsLeft ? `${v.callsLeft} of ${CALLS} calls left this game` : 'No calls left this game'}</p>`}`;
  let h = top;
  // One line for every hand (8 Dec: "You have none. Time to bluff!" told anyone glancing at the phone who was bluffing).
  if (v.phase === 'play' && !v.played) h += `<h2>Play ${esc(v.rankWord)}</h2><p class="muted">Tap 1 to ${MAX_PLAY} cards. Real ones and the joker glow. None glowing? Bluff!</p>${hand(true)}<button class="btn bcgo" id="go" disabled>Tap cards to choose</button>`;
  else if (v.phase === 'play') h += `<h2>${v.played} down as ${esc(rw(v, v.played))} 🔒</h2><p class="say">Keep a straight face.</p>${hand(false)}`;
  else if (v.phase === 'call' && v.called === null) h += `<h2>Who's lying?</h2><p class="muted"><b class="bccalls">${v.callsLeft === 1 ? 'This is your last call.' : `Calling someone uses up 1 of your ${v.callsLeft}.`}</b> Catch a liar: +${CATCH_PTS}. Call an honest player: −${WRONG_PTS}.</p><div class="opts bcopts">${v.others.map(o => `<button class="opt" data-w="${esc(o.pid)}"><span class="bcsir">🚨 </span>${esc(o.name)} says <b>${o.n} ${esc(rw(v, o.n))}</b></button>`).join('')}<button class="opt" data-w="none">🤝 I believe everyone <small>saves your calls</small></button></div>${hand(false)}`;
  else if (v.phase === 'call') h += `<h2>${v.calledName ? `You called ${esc(v.calledName)}` : v.callsLeft ? 'You trust everyone' : 'No calls left'}</h2><p class="say">${v.callsLeft ? (v.calledName ? 'That used one of your calls.' : 'You kept your calls.') : v.calledName ? 'That was your last call.' : 'You have used all three, so you trust everyone from here.'}</p>${hand(false)}`;
  else if (v.phase === 'reveal' && !v.settled) h += `<h2>Watch the TV…</h2>${hand(false)}`;
  else if (v.phase === 'reveal') {
    const lines = [v.caught ? `Caught! You took back ${v.took} card${v.took === 1 ? '' : 's'}.` : v.wrongly ? 'Called, but you were honest!' : '', v.got ? `You caught ${v.got === 1 ? 'a liar' : v.got + ' liars'}! +${v.got * CATCH_PTS}` : '', v.missed ? `Wrong call: −${WRONG_PTS}.` : '', v.out ? `Out of cards! +${OUT_PTS}` : ''].filter(Boolean);
    h += `<h2 class="${v.gain > 0 ? 'win' : v.caught || v.gain < 0 ? 'lose' : ''}">${v.gain > 0 ? '+' + v.gain.toLocaleString() : v.gain < 0 ? '−' + Math.abs(v.gain).toLocaleString() : v.caught ? 'Busted!' : 'No points'}</h2>${lines.map(t => `<p class="say">${esc(t)}</p>`).join('')}${hand(false)}`;
  }
  el.innerHTML = h;
  const go = el.querySelector('#go');
  const syncGo = () => { if (!go) return; go.disabled = !sel.ids.length; go.textContent = sel.ids.length ? `Play ${sel.ids.length} as ${rw(v, sel.ids.length)} ▶` : 'Tap cards to choose'; };
  el.querySelectorAll('[data-id]').forEach(b => (b.onclick = () => { const id = Number(b.dataset.id); sel.ids = sel.ids.includes(id) ? sel.ids.filter(x => x !== id) : sel.ids.length < MAX_PLAY ? [...sel.ids, id] : sel.ids; b.classList.toggle('sel', sel.ids.includes(id)); try { navigator.vibrate?.(15); } catch {} syncGo(); }));
  syncGo();
  go?.addEventListener('click', () => { go.disabled = true; send({ type: 'play', ids: sel.ids }); });
  el.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-w]').forEach(x => { x.disabled = true; x.classList.toggle('picked', x === b); }); b.insertAdjacentHTML('beforeend', ' <i class="sfmark">✓ your call</i>'); try { navigator.vibrate?.(40); } catch {} send({ type: 'call', who: b.dataset.w }); }));
}
export const EXTRA_LINES = [];

// The highlight reel (js/reel.js): the honest player nobody believed, the liar the most players caught, and the biggest lie that got away.
export function reelPicks(s) {
  const all = s.reel || [], top = (f, k) => all.filter(f).sort((a, b) => k(b) - k(a))[0], got = top(x => x.lied && !x.by.length, x => x.n), caught = top(x => x.lied && x.by.length, x => x.by.length * 10 + x.n), honest = top(x => !x.lied && x.by.length, x => x.by.length);
  return [honest && { kind: 'honest', ...honest }, caught && { kind: 'caught', ...caught }, got && { kind: 'got', ...got }].filter(Boolean).slice(-2);
}
export function reel(s) {
  const N = p => nameOf(s, p), C = n => `${n} ${n === 1 ? 'card' : 'cards'}`;
  return reelPicks(s).map(x => x.kind === 'honest' ? quote({ kick: 'Telling the truth the whole time', text: `${C(x.n)}, all real`, tone: 'true', by: [N(x.pid)], byLine: 'Played by', crowd: x.by.map(N), mood: 'sad', foot: 'And they still got called' })
    : x.kind === 'caught' ? quote({ kick: 'Caught red-handed', text: `${C(x.n)}, one big fib`, tone: 'false', by: [N(x.pid)], byLine: 'Played by', crowd: x.by.map(N), foot: x.by.length === 1 ? `${N(x.by[0])} saw right through it` : `${x.by.length} players saw right through it` })
    : quote({ kick: 'The lie that got away', text: `${C(x.n)}, not what they said`, tone: 'false', by: [N(x.pid)], byLine: 'Slipped past everyone by', foot: 'Nobody said a word', end: 'cheer' }));
}
