// Blackjack: everyone plays their own hand against the TV dealer at the same time. Points, never money.
import { esc } from '../ui.js';
import { makeStd, face, RANKS } from './cards.js';
import { LINES, deal as dealLine, nth, winnerLine, winnerSay } from './say.js';

export const REV = '2026-12-08b';   // players who are done can back a neighbour's hand (C089)

export const meta = {
  id: 'blackjack',
  name: 'Blackjack',
  min: 1,
  max: 8,
  blurb: 'Everyone plays against the TV dealer. Hit, stand, double down.',
};

export const HANDS = 6;
export const START = 100;
export const BETS = [5, 10, 25, 50];
// Back a neighbour (C089, 8 Dec): once your hand is done, put BACK chips on the seat beside you. You win or lose
// with their hand (a blackjack pays one and a half), so nobody sits and waits for the slow hitters.
export const BACK = 5;
export const TIMES = { bet: 20000, play: 30000, dealer: 1100, flip: 2700, results: 6500 };

export function total(cards) {
  let t = 0, aces = 0;
  for (const c of cards) { const r = RANKS[c.r]; if (r === 'A') { aces++; t += 11; } else t += ['J', 'Q', 'K'].includes(r) ? 10 : Number(r); }
  while (t > 21 && aces) { t -= 10; aces--; }
  return { t, soft: aces > 0 };
}
export const isBJ = cards => cards.length === 2 && total(cards).t === 21;

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  return {
    game: 'blackjack', nHands: opts?.short ? 4 : HANDS,   // Short (6 Dec): four hands
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    chips: Object.fromEntries(players.map(p => [p.pid, START])),
    hand: 0, round: 0, phase: 'bet', deck: makeStd(rnd, 2), bets: {}, backs: {}, hands: {}, done: {}, dealer: [], results: null,
    deadline: Date.now() + TIMES.bet, eventId: 0, last: null,
  };
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
// The seats either side of you (one at two players, none alone).
export function neighbours(s, pid) {
  const n = s.players.length, i = s.players.findIndex(p => p.pid === pid);
  if (n < 2 || i < 0) return [];
  return [...new Set([s.players[(i + n - 1) % n].pid, s.players[(i + 1) % n].pid])].filter(q => q !== pid);
}
const canBack = (s, pid) => s.phase === 'play' && !!s.done[pid] && !s.backs?.[pid] && s.chips[pid] - (s.bets[pid] || 0) >= BACK && neighbours(s, pid).length > 0;
function draw(s, rnd) { if (s.deck.length < 15) s.deck = makeStd(rnd, 2); return s.deck.pop(); }

function deal(s, now, rnd) {
  s.players.forEach(p => { if (!s.bets[p.pid]) s.bets[p.pid] = Math.min(10, s.chips[p.pid]); });
  s.hands = {}; s.done = {}; s.backs = {};
  s.players.forEach(p => (s.hands[p.pid] = [draw(s, rnd)]));
  s.dealer = [draw(s, rnd)];
  s.players.forEach(p => s.hands[p.pid].push(draw(s, rnd)));
  s.dealer.push(draw(s, rnd));
  s.players.forEach(p => { if (isBJ(s.hands[p.pid])) s.done[p.pid] = 'bj'; });
  s.phase = 'play'; s.round++;
  s.deadline = now + TIMES.play;
  if (isBJ(s.dealer) || s.players.every(p => s.done[p.pid])) toDealer(s, now);
}

function toDealer(s, now) { s.phase = 'dealer'; s.round++; s.deadline = now + TIMES.flip; }   // 19 Dec review: the dealer's line was cut by "Dealer has 18." almost every hand

function settle(s, now) {
  const d = total(s.dealer).t, dbj = isBJ(s.dealer);
  s.results = s.players.map(p => {
    const h = s.hands[p.pid], t = total(h).t, bet = s.bets[p.pid];
    let out, delta;
    if (t > 21) { out = 'Bust'; delta = -bet; }
    else if (isBJ(h) && !dbj) { out = 'Blackjack!'; delta = Math.ceil(bet * 1.5); }
    else if (dbj && !isBJ(h)) { out = 'Dealer blackjack'; delta = -bet; }
    else if (d > 21 || t > d) { out = 'Win'; delta = bet; }
    else if (t === d) { out = 'Push'; delta = 0; }
    else { out = 'Lose'; delta = -bet; }
    s.chips[p.pid] += delta;
    return { pid: p.pid, name: p.name, out, delta, t };
  });
  // Backers win or lose with the hand they backed.
  s.results.forEach(r => {
    const b = s.backs?.[r.pid]; if (!b) return;
    const o = s.results.find(x => x.pid === b);
    r.back = { name: nameOf(s, b), delta: o.out === 'Blackjack!' ? Math.ceil(BACK * 1.5) : Math.sign(o.delta) * BACK };
    s.chips[r.pid] += r.back.delta;
  });
  s.phase = 'results'; s.round++;
  s.deadline = now + TIMES.results + Math.max(0, s.players.length - 3) * 1100;   // the seats settle one at a time (review 7 Dec)
}

function nextHand(s, now) {
  s.hand++;
  if (s.hand >= (s.nHands || HANDS)) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  s.players.forEach(p => { if (s.chips[p.pid] <= 0) s.chips[p.pid] = 25; });   // the house spots you a few chips
  s.bets = {}; s.backs = {}; s.results = null; s.dealer = []; s.hands = {};
  s.phase = 'bet'; s.round++;
  s.deadline = now + TIMES.bet;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.chips[pid] && s.chips[pid] !== 0) return s;
  // With fewer chips than the smallest bet, all in is the only bet (review 7 Dec: every chip was disabled, so the deal waited 20 s).
  if (s.phase === 'bet' && a.type === 'bet' && (BETS.includes(a.amount) || (a.amount > 0 && a.amount === s.chips[pid]))) {
    s.bets[pid] = Math.min(a.amount, s.chips[pid]);
    if (s.players.every(p => s.bets[p.pid])) deal(s, now, rnd);
  } else if (s.phase === 'play' && a.type === 'back') {
    if (canBack(s, pid) && neighbours(s, pid).includes(a.target)) (s.backs ||= {})[pid] = a.target;
  } else if (s.phase === 'play' && !s.done[pid]) {
    const h = s.hands[pid];
    if (a.type === 'hit') { h.push(draw(s, rnd)); if (total(h).t > 21) s.done[pid] = 'bust'; else if (total(h).t === 21) s.done[pid] = 'stand'; }
    else if (a.type === 'stand') s.done[pid] = 'stand';
    else if (a.type === 'double' && h.length === 2 && s.chips[pid] >= s.bets[pid] * 2) { s.bets[pid] *= 2; h.push(draw(s, rnd)); s.done[pid] = total(h).t > 21 ? 'bust' : 'double'; }
    if (s.players.every(p => s.done[p.pid])) toDealer(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'bet') deal(s, now, rnd);
  else if (s.phase === 'play') { s.players.forEach(p => { if (!s.done[p.pid]) s.done[p.pid] = 'stand'; }); toDealer(s, now); }
  else if (s.phase === 'dealer') {
    const allBust = s.players.every(p => total(s.hands[p.pid]).t > 21);
    if (!allBust && total(s.dealer).t < 17) { s.dealer.push(draw(s, rnd)); s.eventId++; s.deadline = now + TIMES.dealer; }
    else settle(s, now);
  } else if (s.phase === 'results') nextHand(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (!s.deadline || now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, chips: s.chips[p.pid] })).sort((a, b) => b.chips - a.chips);

// "Who do you trust?" is in the shared bet pool, but nobody here is trusting anybody (review 7 Dec).
const BET_LINES = LINES.bet.filter(t => !/trust/i.test(t));
const solo = s => s.players.length === 1;
const rot = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every time
export function narration(s) {
  if (s.phase === 'bet') return s.hand === 0 ? `Welcome to the blackjack table! Everyone starts with ${START} chips. These are points, not real money. Place your bets.` : `Hand ${s.hand + 1}. ${dealLine('blackjack:bet', BET_LINES)}`;
  if (s.phase === 'play') return rot(['The cards are out. Hit or stand?', 'Hit or stand?', 'Your move. Hit or stand?', 'Check your cards. Hit or stand?'], s.hand);
  if (s.phase === 'dealer') return rot(["Dealer's turn.", 'Now the dealer plays.', 'The dealer turns over the hidden card.'], s.hand);
  if (s.phase === 'results') {
    const d = total(s.dealer).t;
    if (s.results.every(r => r.out === 'Bust')) return nth(['Not this time.', 'Ouch.', 'Too many!'], s.hand);   // the dealer never drew: "Dealer has 4." has no clip
    return d > 21 ? rot(['Dealer busts! Everyone still in gets paid.', 'Dealer busts!', 'Too many! The dealer busts.'], s.hand) : `Dealer has ${d}.`;
  }
  // One player is playing the house, not a table (review 7 Dec: "You won the table!" even when you finished on 25).
  if (s.phase === 'over' && solo(s)) { const d = s.chips[s.players[0].pid] - START; return `The table is closed! ${d > 0 ? 'Well done!' : d < 0 ? 'Not this time.' : 'So close.'}`; }
  if (s.phase === 'over') return `The table is closed! ${winnerSay(ranking(s), p => p.chips, 'We have a winner.')}`;
  return '';
}

export function cue(s) {
  if (s.phase === 'bet') return { sound: 'join', wait: 600, title: s.hand === 0 ? 'Blackjack' : `Hand ${s.hand + 1} of ${s.nHands || HANDS}`, sub: 'Place your bets' };
  if (s.phase === 'play') return { sound: 'vote', wait: 200 };
  if (s.phase === 'dealer') return { sound: 'drumroll', wait: 300 };
  if (s.phase === 'results') return { sound: total(s.dealer).t > 21 ? 'win' : 'whoosh', wait: 300 };   // each seat then lands with its own sound
  if (s.phase === 'over' && solo(s)) { const d = s.chips[s.players[0].pid] - START; return { sound: d > 0 ? 'win' : 'lose', wait: 1500, title: 'Table closed', sub: houseLine(d), tone: 'dawn', fx: d > 0 ? 'confetti' : null }; }
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Table closed', sub: winnerLine(ranking(s), p => p.chips, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) { return s.phase === 'dealer' && s.eventId ? { id: s.eventId, sound: 'tick', say: '' } : null; }

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'play' && v.canBack && rnd() < 0.5) return { type: 'back', target: v.neighbours[Math.floor(rnd() * v.neighbours.length)].pid };
  if (v.phase === 'bet' && !v.bet) return { type: 'bet', amount: BETS[Math.floor(rnd() * 3)] };
  if (v.phase === 'play' && !v.done) { if (v.total === 11 && v.cards.length === 2 && rnd() < 0.6 && v.canDouble) return { type: 'double' }; return { type: v.total < 17 ? 'hit' : 'stand' }; }
  return null;
}

export const houseLine = d => (d > 0 ? `You beat the house by ${d}!` : d < 0 ? `The house wins by ${-d}` : 'Even with the house');
export function tvView(s, now = Date.now()) {
  const hide = s.phase === 'play';
  return {
    phase: s.phase, hand: s.hand + 1, hands: s.nHands || HANDS, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    dealer: s.dealer.map((c, i) => (hide && i === 1 ? null : c)), dealerTotal: hide ? null : s.dealer.length ? total(s.dealer).t : null,
    seats: s.players.map(p => ({ name: p.name, chips: s.chips[p.pid], bet: s.bets[p.pid] || 0, backs: s.backs?.[p.pid] ? nameOf(s, s.backs[p.pid]) : null, cards: s.hands[p.pid] || [], t: s.hands[p.pid] ? total(s.hands[p.pid]).t : null, done: s.done[p.pid] || null, res: s.results?.find(r => r.pid === p.pid) || null })),
    scores: ranking(s), solo: s.phase === 'over' && solo(s) ? s.chips[s.players[0].pid] - START : null,
  };
}

export function phoneView(s, pid) {
  if (s.chips[pid] === undefined) return { phase: 'spectate' };
  const h = s.hands[pid] || [];
  const v = { phase: s.phase, round: s.round, chips: s.chips[pid], bet: s.bets[pid] || 0, cards: h, total: h.length ? total(h).t : 0, done: s.done[pid] || null, canDouble: h.length === 2 && s.chips[pid] >= (s.bets[pid] || 0) * 2, up: s.dealer[0] || null,
    canBack: canBack(s, pid), neighbours: neighbours(s, pid).map(q => ({ pid: q, name: nameOf(s, q), t: s.hands[q] ? total(s.hands[q]).t : 0 })), backing: s.backs?.[pid] ? nameOf(s, s.backs[pid]) : null };
  // The result says why: the dealer's cards next to yours (review 7 Dec: "Lose -10" or "Push" told a remote player nothing).
  if (s.phase === 'results') { v.res = s.results.find(r => r.pid === pid); v.dealer = s.dealer; v.dealerTotal = total(s.dealer).t; }
  if (s.phase === 'over') { v.place = ranking(s).filter(x => x.chips > s.chips[pid]).length + 1; if (solo(s)) v.solo = s.chips[pid] - START; }
  return v;
}

const DONE = { bust: 'Bust', stand: 'Stands', double: 'Doubled', bj: 'Blackjack!' };
// How each seat settles: the stamp on the TV and its colour.
const STAMP = { 'Bust': ['Bust', 'lose'], 'Blackjack!': ['Blackjack', 'bj'], 'Dealer blackjack': ['Lose', 'lose'], 'Win': ['Win', 'win'], 'Push': ['Push', 'push'], 'Lose': ['Lose', 'lose'] };
const signed = d => (d > 0 ? '+' + d : d < 0 ? '−' + -d : '±0');
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  if (v.phase === 'over') {
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(v.solo !== null ? houseLine(v.solo) : winnerLine(v.scores, p => p.chips, n => `${n} wins with ${v.scores[0].chips} chips!`))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div></div>`;
    return;
  }
  const n = v.seats.length, many = n > 4;
  const dealer = `<div class="bjdealer"><p class="cat">Dealer${v.dealerTotal !== null ? ` · <b>${v.dealerTotal}${v.dealerTotal > 21 ? ' BUST' : ''}</b>` : ''}</p><div class="pcrow ${many ? 'small' : ''}">${v.dealer.map(c => face(c, many ? '' : 'big')).join('') || '<span class="muted">Waiting for bets…</span>'}</div></div>`;
  // Seats keep their place and size as hands grow (review 7 Dec: they rewrapped from 6+2 to 5+3): up to four in a row,
  // two rows of four at five to eight, the cards fanned inside. When the hand settles, the seats settle one at a time,
  // each with a stamp and its chips rising off it (shared gainFx).
  const seat = (p, i) => {
    const r = p.res, st = r && STAMP[r.out], on = v.phase === 'play' && !p.done;
    const all = r ? r.delta + (r.back?.delta || 0) : 0;
    const beat = r ? ` data-beat="${i + 1}" data-beat-class="settled ${st[1]}"${all ? ` data-gain="${signed(all)}" data-gain-key="bj${v.hand}-${i}"${r.out === 'Blackjack!' ? ' data-gain-tone="gold"' : ''}` : ''}` : '';
    const was = r ? p.chips - all : p.chips;
    const backTxt = r?.back ? ` · ${signed(r.back.delta)} on ${esc(r.back.name)}` : p.backs ? ` · 🤝 ${esc(p.backs)}` : '';
    return `<div class="bjseat ${on ? 'on' : ''}"${beat}><b>${esc(p.name)}</b><div class="pcrow small">${p.cards.map(c => face(c)).join('')}</div><span class="bjt">${p.t !== null ? p.t : ''}${p.done ? ` · ${DONE[p.done]}` : on ? ' · …' : ''}</span>${r ? `<em class="bjstamp">${st[0]}</em>` : ''}<small class="pre">${p.bet ? `Bet ${p.bet}` : 'Betting…'} · ${was} chips${r ? '' : backTxt}</small>${r ? `<small class="post">${r.delta ? signed(r.delta) : `Tie · keeps ${p.bet}`}${backTxt} · ${p.chips} chips</small>` : ''}</div>`;
  };
  const seats = `<div class="bjseats ${many ? 'many' : ''}" style="--cols:${many ? Math.ceil(n / 2) : n}">${v.seats.map(seat).join('')}</div>`;
  const status = v.phase === 'bet' ? `<p class="say center">Place your bets on your phone <span class="clock">${v.left}</span></p><button class="btn ghost" data-host="next">Deal now</button>` : v.phase === 'play' ? `<p class="say center">Hit or stand on your phone <span class="clock">${v.left}</span></p><button class="btn ghost" data-host="next">Everyone stands</button>` : v.phase === 'results' ? '<button class="btn" data-host="next">Next hand</button>' : '';
  el.innerHTML = `<div class="stage solo ${v.fresh ? 'enter' : ''}"><div class="panel bjtable ${many ? 'many' : ''}"><p class="cat">Hand ${v.hand} of ${v.hands} · points only, never money</p>${dealer}${seats}${status}</div></div>`;
}

function why(v) {
  const r = v.res, d = v.dealerTotal;
  if (r.out === 'Bust') return `Over 21. You lose your ${-r.delta}.`;
  if (r.out === 'Blackjack!') return '21 with your first two cards pays one and a half times.';
  if (r.out === 'Dealer blackjack') return 'The dealer had 21 with two cards.';
  if (r.out === 'Push') return `Tie with the dealer: you keep your ${v.bet}.`;
  if (r.out === 'Win') return d > 21 ? 'The dealer went over 21.' : `Your ${r.t} beats the dealer's ${d}.`;
  return `The dealer's ${d} beats your ${r.t}.`;
}
// What to do now, in the bar at the top (review 7 Dec: the play phone never said what Hit and Stand do; a line under the
// buttons made the screen scroll at 375×667 when Double down was offered).
export function phoneHelp(v) {
  if (v.phase === 'play' && !v.done && v.cards?.length) return { now: `Hit takes another card. Stand keeps ${v.total}.` };
  if (v.phase === 'play' && v.canBack) return { now: `Back a neighbour: win or lose ${BACK} with their hand.` };
  return null;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = `<p class="muted">${v.chips} chips</p>`;
  if (v.phase === 'bet') h += v.bet ? `<h2>Bet ${v.bet}</h2><p class="say">Waiting for the deal…</p>` : `<h2>Place your bet</h2><div class="bjbets">${v.chips < BETS[0] ? `<button class="chipbtn" data-bet="${v.chips}">All in · ${v.chips}</button>` : BETS.map(b => `<button class="chipbtn" data-bet="${b}" ${b > v.chips ? 'disabled' : ''}>${b}</button>`).join('')}</div>`;
  else if (v.phase === 'play' || v.phase === 'dealer') {
    // Dealer and you side by side (it scrolled at 375×667 once a third card came, stacked one above the other).
    h += `<div class="bjvs play"><div><p class="muted">Dealer shows</p><div class="pcrow small">${face(v.up)}${face(null)}</div></div><div><p class="muted">You · bet ${v.bet}</p><div class="pcrow">${v.cards.map(c => face(c)).join('')}</div></div></div><h2>${v.total}${v.total > 21 ? ' · Bust!' : v.done === 'bj' ? ' · Blackjack!' : ''}</h2>`;
    if (v.phase === 'play' && !v.done) h += `<div class="bjbtns"><button class="btn" data-a="hit">Hit</button><button class="btn ghost" data-a="stand">Stand</button>${v.canDouble ? '<button class="btn ghost" data-a="double">Double down</button>' : ''}</div>`;
    else if (v.phase === 'play' && v.canBack) h += `<p class="say">Back a neighbour? Win or lose ${BACK} with their hand.</p><div class="bjbtns">${v.neighbours.map(n => `<button class="btn ghost" data-back="${esc(n.pid)}">🤝 ${esc(n.name)}${n.t ? ` · ${n.t}` : ''}</button>`).join('')}</div>`;
    else h += `<p class="say">${v.backing ? `🤝 You're backing ${esc(v.backing)}. ` : ''}Watch the dealer on the TV…</p>`;
  } else if (v.phase === 'results') {
    const r = v.res;
    h += `<h2 class="${r.delta > 0 ? 'win' : r.delta < 0 ? 'lose' : ''}">${r.out === 'Push' ? 'Tie' : esc(r.out)} ${r.delta ? signed(r.delta) : ''}</h2><p class="say">${esc(why(v))}${r.back ? ` Backing ${esc(r.back.name)}: ${signed(r.back.delta)}.` : ''}</p><div class="bjvs"><div><p class="muted">Dealer · ${v.dealerTotal}</p><div class="pcrow small">${v.dealer.map(c => face(c)).join('')}</div></div><div><p class="muted">You · ${r.t}</p><div class="pcrow small">${v.cards.map(c => face(c)).join('')}</div></div></div>`;
  } else if (v.phase === 'over') h += v.solo !== undefined ? `<h2 class="${v.solo > 0 ? 'win' : ''}">${esc(houseLine(v.solo))}</h2><p class="say">You started with ${START} chips.</p>` : `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'You won the table!' : `You came #${v.place}`}</h2>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-bet]').forEach(b => (b.onclick = () => send({ type: 'bet', amount: Number(b.dataset.bet) })));
  el.querySelectorAll('[data-back]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-back]').forEach(x => (x.disabled = true)); send({ type: 'back', target: b.dataset.back }); }));
  el.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-a]').forEach(x => (x.disabled = true)); send({ type: b.dataset.a }); }));
}
