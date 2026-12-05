// Crack the Safe (was Pick a Case; renamed 5 Dec, Tom): everybody keeps a numbered safe. The rest are opened a few at a time (players take turns choosing
// which), and after each batch the appraiser slides a written offer across to everyone still holding (5 Dec, Tom:
// safes and an on-screen appraiser instead of cases and a buyer who phones in). Each player decides in secret:
// deal, or keep going? At the end every player's own safe is opened.
// Our own name, look and phrasing.
import { momentStage } from '../reveal.js';
import { esc } from '../ui.js';
import { audPick, audMine, audTally } from './aud.js';

export const meta = {
  id: 'cases',
  name: 'Crack the Safe',
  min: 2,
  max: 12,
  blurb: 'Everybody keeps a safe. The appraiser makes an offer. Deal, or keep going?',
};

export const VALUES = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 75000, 100000];
const EXTRA = [750, 15000, 20, 40000, 2, 7500];      // added one at a time when a big group needs more cases
const SPARE = 10;                                     // cases nobody holds, at least
const BATCH = [3, 3, 2, 2, 2, 2];                     // cases opened before each offer
export const TIMES = { pick: 25000, open: 14000, reveal: 1900, offer: 25000, dealt: 5200, finale: 3600 };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const valuesFor = n => [...VALUES, ...EXTRA.slice(0, Math.max(0, n + SPARE - VALUES.length))].sort((a, b) => a - b);
// How many cases to open before each offer, so that the last offer comes when only the players' own cases are shut.
export function plan(spare) { const out = []; let left = spare; for (let i = 0; left > 0; i++) { const k = Math.min(left, BATCH[Math.min(i, BATCH.length - 1)]); out.push(k); left -= k; } return out; }

export function setup(players, rnd = Math.random, prev = null) {
  const values = valuesFor(players.length), scores = {};
  players.forEach(p => (scores[p.pid] = 0));
  const s = {
    game: 'cases',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    values, cases: shuffle([...values], rnd),
    own: {},            // pid -> case index
    opened: [],
    deals: {},          // pid -> points taken from the buyer
    order: shuffle(players.map(p => p.pid), rnd), turn: 0,   // who chooses the next case to open
    plan: plan(values.length - players.length), round: 0, toOpen: 0,
    offer: null, offers: [], choice: {}, took: [], lastOpened: null,
    fin: [], fi: -1,
    scores, eventId: 0, lastEvent: null,
    phase: 'pick', deadline: Date.now() + TIMES.pick,
  };
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const event = (s, name) => { s.eventId++; s.lastEvent = name; };
const owned = s => Object.values(s.own);
const shut = s => s.cases.map((_, i) => i).filter(i => !s.opened.includes(i));          // every case still closed
const spare = s => shut(s).filter(i => !owned(s).includes(i));                           // closed and nobody's
const holders = s => s.players.filter(p => s.deals[p.pid] === undefined).map(p => p.pid);
const leftValues = s => shut(s).map(i => s.cases[i]);
const opener = s => s.order[s.turn % s.order.length];

export function offerFor(values, round, rounds = 6) {
  const ev = values.reduce((a, b) => a + b, 0) / values.length;
  const factor = Math.min(0.92, 0.4 + (round / Math.max(1, rounds - 1)) * 0.52);
  const raw = ev * factor;
  const step = raw > 10000 ? 500 : raw > 1000 ? 50 : 5;
  return Math.max(1, Math.round(raw / step) * step);
}

function startOpening(s, now) {
  s.toOpen = s.plan[s.round];
  s.phase = 'open'; s.deadline = now + TIMES.open;
}

function openCase(s, i, now) {
  s.opened.push(i);
  s.lastOpened = { i, value: s.cases[i], by: nameOf(s, opener(s)) };
  s.toOpen--; s.turn++;
  event(s, 'open');
  s.phase = 'reveal'; s.deadline = now + TIMES.reveal;
}

function afterReveal(s, now) {
  if (s.toOpen > 0 && spare(s).length) { s.phase = 'open'; s.deadline = now + TIMES.open; return; }
  s.offer = offerFor(leftValues(s), s.round, s.plan.length);
  s.offers.push(s.offer);
  s.choice = {};
  s.phase = 'offer'; s.deadline = now + TIMES.offer;
  event(s, 'offer');
}

function closeOffer(s, now) {
  s.took = [];
  for (const pid of holders(s)) if (s.choice[pid] === 'deal') { s.deals[pid] = s.offer; s.scores[pid] = s.offer; s.took.push(pid); }
  s.phase = 'dealt'; s.deadline = now + TIMES.dealt;
  event(s, s.took.length ? 'deal' : 'nodeal');
}

function afterDealt(s, now) {
  s.round++;
  if (s.round >= s.plan.length || !holders(s).length || !spare(s).length) return startFinale(s, now);
  startOpening(s, now);
}

// The finale opens every player's own case: the ones who sold first (did they sell too soon?), then the holders,
// smallest prize first so the biggest lands last.
function startFinale(s, now) {
  const sold = s.players.filter(p => s.deals[p.pid] !== undefined).map(p => p.pid);
  const held = holders(s).sort((a, b) => s.cases[s.own[a]] - s.cases[s.own[b]]);
  s.fin = [...sold, ...held]; s.fi = -1;
  stepFinale(s, now);
}
function stepFinale(s, now) {
  s.fi++;
  if (s.fi >= s.fin.length) { s.phase = 'over'; return; }
  const pid = s.fin[s.fi], i = s.own[pid];
  s.opened.push(i);
  if (s.deals[pid] === undefined) s.scores[pid] = s.cases[i];
  s.lastOpened = { i, value: s.cases[i], by: nameOf(s, pid) };
  s.phase = 'finale'; s.deadline = now + TIMES.finale;
  event(s, 'open');
}

function fillPicks(s, rnd) {
  for (const p of s.players) if (s.own[p.pid] === undefined) { const free = s.cases.map((_, i) => i).filter(i => !owned(s).includes(i)); s.own[p.pid] = free[Math.floor(rnd() * free.length)]; }
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a) return s;
  if (s.phase === 'pick' && a.type === 'own' && s.own[pid] === undefined && s.cases[a.i] !== undefined && !owned(s).includes(a.i)) {
    s.own[pid] = a.i;
    if (s.players.every(p => s.own[p.pid] !== undefined)) startOpening(s, now);
  } else if (s.phase === 'open' && a.type === 'open' && pid === opener(s) && spare(s).includes(a.i)) openCase(s, a.i, now);
  else if (s.phase === 'offer' && (a.type === 'deal' || a.type === 'nodeal') && s.deals[pid] === undefined && !s.choice[pid]) {
    s.choice[pid] = a.type === 'deal' ? 'deal' : 'no';
    if (holders(s).every(p => s.choice[p])) closeOffer(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'pick') { fillPicks(s, rnd); startOpening(s, now); }
  else if (s.phase === 'open') { const c = spare(s); openCase(s, c[Math.floor(rnd() * c.length)], now); }
  else if (s.phase === 'reveal') afterReveal(s, now);
  else if (s.phase === 'offer') closeOffer(s, now);          // no answer by the bell: no deal
  else if (s.phase === 'dealt') afterDealt(s, now);
  else if (s.phase === 'finale') stepFinale(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'over' || now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

const money = n => n.toLocaleString();
export function narration(s) {
  switch (s.phase) {
    case 'pick': return 'Everybody keeps one safe. The rest get opened, one at a time, and the appraiser makes offers.';   // no game name: it may be renamed (5 Dec)
    case 'offer': return ['The appraiser has an offer.', 'An offer just came in from the appraiser.', 'The appraiser slides over an offer.'][s.round % 3];
    case 'dealt': return s.took.length === 0 ? 'No deal! Everybody keeps going.' : holders(s).length === 0 ? 'Everybody has sold. Let\'s see what you gave up.' : s.took.length === 1 ? 'Somebody took the money.' : 'Some of you took the money.';
    case 'finale': return s.fi <= 0 ? 'Time to open your own safes.' : '';
    case 'over': return 'That\'s the end of Crack the Safe!';
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'pick': return { sound: 'join', wait: 900, title: 'Crack the Safe', sub: 'Everybody keeps one' };
    case 'offer': return { sound: 'drumroll', wait: 2000, title: 'The Appraisal', sub: `${money(s.offer)} points`, tone: 'night' };
    case 'dealt': return { sound: s.took.length ? 'safe' : 'vote', wait: 500 };
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'Biggest winner takes it', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

export function cueEvent(s) {
  if (s.lastEvent === 'open' && s.eventId) {
    const v = s.lastOpened.value, mine = s.phase === 'finale';
    return { id: s.eventId, sound: mine ? (v >= 25000 ? 'win' : 'tick') : v >= 25000 ? 'death' : v <= 100 ? 'safe' : 'tick', say: money(v), delay: 900 };
  }
  return null;
}

// Bots: take the deal once it is close to the average of what is left, or late in the game.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'pick' && v.mine === null) { const c = v.cases.filter(x => !x.owner); return { type: 'own', i: c[Math.floor(rnd() * c.length)].i }; }
  if (v.phase === 'open' && v.myTurn) { const c = v.cases.filter(x => !x.opened && !x.owner); return { type: 'open', i: c[Math.floor(rnd() * c.length)].i }; }
  if (v.phase === 'offer' && v.holding && !v.choice) return v.offer >= v.average * (0.8 + rnd() * 0.3) || (v.last && rnd() < 0.3) ? { type: 'deal' } : { type: 'nodeal' };
  return null;
}

// ---------- views ----------
function caseList(s, pid) {
  const who = {}; Object.entries(s.own).forEach(([p, i]) => (who[i] = p));
  return s.cases.map((val, i) => ({ i, n: i + 1, opened: s.opened.includes(i), value: s.opened.includes(i) ? val : null, owner: who[i] ? nameOf(s, who[i]) : null, mine: pid ? who[i] === pid : false, sold: who[i] ? s.deals[who[i]] !== undefined : false }));
}

export function tvView(s, now = Date.now()) {
  const gone = new Set(s.opened.map(i => s.cases[i]));
  const v = {
    phase: s.phase, round: s.round + 1, rounds: s.plan.length,
    values: s.values.map(x => ({ x, gone: gone.has(x) })),
    cases: caseList(s), toOpen: s.toOpen, opener: s.phase === 'open' ? nameOf(s, opener(s)) : null,
    offer: s.offer, offers: s.offers, lastOpened: s.lastOpened,
    left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    people: s.players.map(p => ({ name: p.name, picked: s.own[p.pid] !== undefined, holding: s.deals[p.pid] === undefined, deal: s.deals[p.pid] ?? null, chose: !!s.choice[p.pid] })),
    scores: s.players.map(p => ({ name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score),
  };
  if (s.phase === 'dealt') { v.took = s.took.map(p => nameOf(s, p)); v.stay = holders(s).map(p => nameOf(s, p)); }
  if (s.phase === 'finale') { const pid = s.fin[s.fi]; v.fin = { name: nameOf(s, pid), value: s.cases[s.own[pid]], deal: s.deals[pid] ?? null, at: s.fi + 1, of: s.fin.length }; }
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const vals = leftValues(s);
  const v = {
    phase: s.phase, cases: caseList(s, pid), mine: s.own[pid] ?? null, holding: s.deals[pid] === undefined, deal: s.deals[pid] ?? null,
    myTurn: s.phase === 'open' && opener(s) === pid, opener: s.phase === 'open' ? nameOf(s, opener(s)) : null, toOpen: s.toOpen,
    offer: s.offer, choice: s.choice[pid] || null, last: s.round === s.plan.length - 1,
    average: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0, high: vals.length ? Math.max(...vals) : 0, low: vals.length ? Math.min(...vals) : 0,
    score: s.scores[pid], lastOpened: s.lastOpened,
  };
  if (s.phase === 'dealt') v.took = s.took.includes(pid);
  if (s.phase === 'finale') { const p = s.fin[s.fi]; v.fin = { name: nameOf(s, p), me: p === pid, value: s.cases[s.own[p]], deal: s.deals[p] ?? null }; }
  if (s.phase === 'over') { const r = [...s.players].sort((a, b) => s.scores[b.pid] - s.scores[a.pid]); v.rank = r.findIndex(p => p.pid === pid) + 1; v.of = r.length; v.myValue = s.cases[s.own[pid]]; }
  return v;
}

// ---------- renderers ----------
const short = n => (n >= 1000 ? (n / 1000) + 'K' : String(n));
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const half = Math.ceil(v.values.length / 2);
  const board = `<div class="valboard"><div>${v.values.slice(0, half).map(x => `<span class="${x.gone ? 'gone' : ''}">${money(x.x)}</span>`).join('')}</div><div>${v.values.slice(half).map(x => `<span class="hi ${x.gone ? 'gone' : ''}">${money(x.x)}</span>`).join('')}</div></div>`;
  const pop = c => v.lastOpened && v.lastOpened.i === c.i && (v.phase === 'reveal' || v.phase === 'finale');
  const grid = `<div class="casegrid ${v.cases.length > 16 ? 'wide' : ''}">${v.cases.map(c => `<div class="case ${c.opened ? 'open' : ''} ${c.owner ? 'own' : ''} ${c.sold ? 'sold' : ''} ${pop(c) ? 'popping' : ''}"><b>${c.n}</b>${c.value !== null ? `<span>${short(c.value)}</span>` : ''}${c.owner ? `<small>${esc(c.owner)}</small>` : ''}${c.sold && !c.opened ? '<i class="soldtag">Sold</i>' : ''}</div>`).join('')}</div>`;
  const chips = (list, cls = '') => `<div class="roster">${list.map(p => `<span class="chip ${cls}">${p}</span>`).join('')}</div>`;
  let h = `<p class="cat">${v.phase === 'pick' ? 'Everybody keeps a safe' : v.phase === 'finale' ? 'Open your own safes' : `Round ${Math.min(v.round, v.rounds)} of ${v.rounds}`} ${v.phase === 'pick' || v.phase === 'open' || v.phase === 'offer' ? `<span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>` : ''}</p>`;
  if (v.phase === 'pick') h += `<h2>Pick the safe you'll keep</h2>${grid}${chips(v.people.map(p => `${esc(p.name)}${p.picked ? ' ✓' : ' ✏️'}`))}`;
  if (v.phase === 'open') h += `<h2><b>${esc(v.opener)}</b>, open a safe</h2><p class="say">${v.toOpen} more before the appraiser makes an offer.</p>${grid}`;
  if (v.phase === 'reveal') h += `<h2>Safe ${v.lastOpened.i + 1}: <span class="${v.lastOpened.value >= 25000 ? 'lose' : 'win'}">${money(v.lastOpened.value)}</span></h2><p class="say">${v.lastOpened.value >= 25000 ? 'Ouch. That one is gone.' : 'Good one to lose.'}</p>${grid}`;
  if (v.phase === 'offer') h += `<div class="offercard appraise"><i class="apface" aria-hidden="true">🧐</i><p>The appraiser's written offer, for everyone still holding</p><b>${money(v.offer)}</b><small>points</small></div><p class="say center">${v.round >= v.rounds ? 'Last offer. Deal, or open your safe?' : 'Deal, or keep going? Decide on your phone.'}</p>${chips(v.people.filter(p => p.holding).map(p => `${esc(p.name)}${p.chose ? ' ✓' : ' ✏️'}`))}${v.offers.length > 1 ? `<p class="muted center">Offers so far: ${v.offers.map(money).join(' → ')}</p>` : ''}`;
  if (v.phase === 'dealt') h += `<h2>${v.took.length ? 'Deal!' : 'No deal!'}</h2>${v.took.length ? `<p class="say">Sold for <b>${money(v.offer)}</b>:</p>${chips(v.took.map(esc), 'locked')}` : '<p class="say">Nobody sells. Everybody keeps going.</p>'}${v.stay.length && v.took.length ? `<p class="say" data-beat="1">Still holding:</p><div data-beat="1">${chips(v.stay.map(esc))}</div>` : ''}`;
  if (v.phase === 'finale') h += momentStage(`${v.fin.name}'s safe`, '<span class="ipemoji">🔐</span>', `<i class="ipbig" data-face="${esc(v.fin.name)}"></i><b class="ipmoney">${money(v.fin.value)}</b>`, v.fin.deal === null ? 'Held on' : v.fin.deal >= v.fin.value ? 'Good deal' : 'Sold too soon', v.fin.deal === null || v.fin.deal >= v.fin.value, true);
  if (v.phase === 'finale') h += `<h2><b>${esc(v.fin.name)}</b>'s safe: <span class="win">${money(v.fin.value)}</span></h2><p class="say">${v.fin.deal === null ? `${esc(v.fin.name)} held on and wins ${money(v.fin.value)}.` : v.fin.deal >= v.fin.value ? `Sold for ${money(v.fin.deal)}. Good deal!` : `Sold for ${money(v.fin.deal)}. Sold too soon!`}</p>${grid}`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0]?.name || '')} wins!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${money(p.score)}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  const scores = `<div class="scores"><h3>Scores</h3>${v.people.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.deal !== null ? money(p.deal) : v.scores.find(x => x.name === p.name)?.score ? money(v.scores.find(x => x.name === p.name).score) : '🔐'}</b></div>`).join('')}</div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${v.phase === 'over' ? h : `<div class="casewrap"><div>${h}</div>${board}</div>`}</div>${scores}</div>`;
}

export function renderPhone(v, el, send) {
  let h = '';
  const grid = (attr, ok) => `<div class="casegrid small">${v.cases.map(c => `<button class="case ${c.opened ? 'open' : ''} ${c.mine ? 'own' : c.owner ? 'taken' : ''}" ${ok(c) ? `data-${attr}="${c.i}"` : 'disabled'}><b>${c.n}</b>${c.value !== null ? `<span>${short(c.value)}</span>` : ''}</button>`).join('')}</div>`;
  const mine = v.mine !== null && v.mine !== undefined ? `<p class="muted center">Your safe: #${v.mine + 1}${v.deal !== null ? ` · sold for ${money(v.deal)}` : ''}</p>` : '';
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2>';
  else if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? 'You won!' : `You came ${v.rank} of ${v.of}`}</h2><p class="say">${money(v.score)} points</p><p class="muted">Your safe held ${money(v.myValue)}.</p>`;
  else if (v.phase === 'pick') h = v.mine === null ? `<h2>Pick the safe you'll keep</h2>${grid('own', c => !c.owner)}` : `<h2>Safe #${v.mine + 1} is yours</h2><p class="say">Waiting for the others…</p>`;
  else if (v.phase === 'open') h = v.myTurn ? `<h2>Your pick: open a safe</h2><p class="muted">Still in play: ${money(v.low)} to ${money(v.high)}</p>${grid('open', c => !c.opened && !c.owner)}` : `<h2>${esc(v.opener)} is opening a safe</h2><p class="say">Watch the TV!</p>${mine}`;
  else if (v.phase === 'reveal') h = `<h2>Safe ${v.lastOpened.i + 1}: ${money(v.lastOpened.value)}</h2>${mine}`;
  else if (v.phase === 'offer') {
    if (!v.holding) h = `<h2>You sold for ${money(v.deal)}</h2><div class="offercard small"><p>The appraiser now offers</p><b>${money(v.offer)}</b></div><p class="muted center">Did you sell too soon?</p>`;
    else if (v.choice) h = `<h2>${v.choice === 'deal' ? 'Deal!' : 'No deal'}</h2><p class="say">Locked in. Waiting for the others…</p>`;
    else h = `<div class="offercard small"><p>The appraiser's offer</p><b>${money(v.offer)}</b></div><p class="muted center">Average of what is left: ${money(Math.round(v.average))} · from ${money(v.low)} to ${money(v.high)}</p><button class="btn" data-deal>Deal! Take ${money(v.offer)}</button><button class="btn ghost" data-nodeal>${v.last ? 'No deal, open my safe' : 'No deal, keep going'}</button>`;
  } else if (v.phase === 'dealt') h = v.took ? `<h2 class="win">Sold for ${money(v.deal)}!</h2><p class="say">Now watch what your safe holds.</p>` : `<h2>${v.holding ? 'You keep going' : `You sold for ${money(v.deal)}`}</h2>${mine}`;
  else if (v.phase === 'finale') h = `<h2>${v.fin.me ? 'Your safe' : `${esc(v.fin.name)}'s safe`}: ${money(v.fin.value)}</h2>${v.fin.me ? `<p class="say ${v.fin.deal === null || v.fin.deal >= v.fin.value ? 'win' : 'lose'}">${v.fin.deal === null ? `You win ${money(v.fin.value)}.` : v.fin.deal >= v.fin.value ? `You sold for ${money(v.fin.deal)}. Good deal!` : `You sold for ${money(v.fin.deal)}. Too soon!`}</p>` : mine}`;
  el.innerHTML = h;
  el.querySelectorAll('[data-own]').forEach(b => (b.onclick = () => send({ type: 'own', i: Number(b.dataset.own) })));
  el.querySelectorAll('[data-open]').forEach(b => (b.onclick = () => send({ type: 'open', i: Number(b.dataset.open) })));
  el.querySelector('[data-deal]')?.addEventListener('click', () => send({ type: 'deal' }));
  el.querySelector('[data-nodeal]')?.addEventListener('click', () => send({ type: 'nodeal' }));
}

// The audience (5 Dec): people beyond the player limit shout their advice on each offer (no points; the TV shows it).
export function audienceView(s, pid) { return s.phase === 'offer' ? { q: `The offer is ${Number(s.offer).toLocaleString()}. Your advice?`, options: [{ v: 'deal', label: '🤝 Take the deal' }, { v: 'keep', label: '🔐 Keep going' }], picked: audMine(s, 'o' + s.offers.length, pid) } : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'offer' && a?.type === 'aud' && (a.pick === 'deal' || a.pick === 'keep')) audPick(s, 'o' + s.offers.length, pid, a.pick); }
export function audienceTv(s) { if (s.phase !== 'offer') return ''; const t = audTally(s, 'o' + s.offers.length); return (t.deal || t.keep) ? `Audience says: deal ${t.deal || 0} · keep going ${t.keep || 0}` : 'Audience: give your advice on your phones'; }
