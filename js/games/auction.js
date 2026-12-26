// Going Once: everyone gets the same money and builds something for a picky client: a backyard pool, a basketball
// team, an outfit. Lots go under the hammer one at a time in a live auction: anyone can raise, every raise restarts
// the count ("going once… going twice…"), and the last bid standing takes it. At the end the client inspects every
// build (stars for quality and for giving them what they asked for, stars off for junk and for missing the one thing
// the build cannot do without), and then the builds go head to head, two at a time, with the room voting.
import { audPick, audMine, audFav, audCount } from './aud.js';
import { knock } from '../knock.js';
import { momentStage } from '../reveal.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { THEMES } from './auction-bank.js';
import { freshFirst, remember } from './cards.js';
import { deal, winnerLine } from './say.js';

export const REV = '2026-12-08-meetonce';   // 8 Dec: at 7-8 players each build meets once
export const meta = {
  id: 'auction',
  name: 'Going Once',
  min: 3,
  max: 8,
  blurb: 'Same money for everyone. Outbid the room live, then put your build head to head with theirs.',
};

export const BIG = 7;   // 8 Dec (Tom, C158): from this many players, 12 lots and each build meets once (about 13 min was too long)
export const START = 1000, STEP = 10, RAISES = [10, 50, 100], STAR_PTS = 100, VOTE_PTS = 100, WIN_PTS = 100, VOTE_STARS = 2, CASH_PER_PT = 10, NO_CORE = -3, FLAW = -2, COMBO = 2;
// open: how long a lot waits for a first bid. going: the count after each bid (once at 2/3, twice at 1/3).
// 19 Dec review: brief 9 s cut the welcome line's last words with the first lot (about 1.2 s short).
// war: a bidding war (WAR raises on one lot) gets the shorter count: $10 at a time, one lot ran 45 seconds (24 Dec).
export const WAR = 6;
export const TIMESUP_CLIP = [];   // every sale ends by the clock: the ringing alarm covered the gavel coming down (Tom, 26 Dec)
export const TIMES = { brief: 10800, open: 11000, going: 7500, war: 5000, sold: 5000, lineMs: 1100, hold: 4500, duel: 16000, duelEnd: 5200, final: 12000 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const round10 = x => Math.round(x / STEP) * STEP;
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const theme = s => THEMES[s.theme];
// A lot as the game holds it: where it sits in the theme, so nothing secret travels in the state by name.
const lotOf = (s, l) => { const T = theme(s), raw = l.core ? T.core[l.i] : T.lots[l.i]; return { name: raw[0], icon: raw[1], tags: raw[2], q: raw[3], flaw: raw[4] || '', core: !!l.core }; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  // The sale this TV hasn't held, then the one it held longest ago (23 Dec: a reloaded TV used to start over).
  const usedThemes = (prev?.usedThemes || []).filter(i => i < THEMES.length), ti = freshFirst(THEMES.map((_, i) => i), usedThemes, rnd)[0], T = THEMES[ti], n = players.length;
  const cores = shuffle(T.core.map((_, i) => ({ i, core: true })), rnd).slice(0, Math.max(2, Math.min(T.core.length, Math.ceil(n / 2) + 1)));
  const count = Math.max(8, Math.min(opts.short ? 9 : n >= BIG ? 12 : 14, n * 2 + 2));   // C158: 12 lots at 7-8 players
  const rest = shuffle(T.lots.map((_, i) => ({ i })), rnd).slice(0, count - cores.length);
  // The must-have lots are spread through the sale, never first and never last, so people have to decide when to pounce.
  const lots = rest.slice(); cores.forEach((c, k) => lots.splice(1 + Math.floor(((k + 0.5) / cores.length) * (lots.length - 1)), 0, c));
  return {
    game: 'auction', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    theme: ti, usedThemes: remember(usedThemes, [ti], THEMES.length), client: Math.floor(rnd() * T.clients.length), wants: shuffle([0, 1, 2, 3, 4], rnd).slice(0, 3).sort(),
    cash: Object.fromEntries(players.map(p => [p.pid, START])), items: Object.fromEntries(players.map(p => [p.pid, []])),
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    lots, n: 0, high: null, outs: {}, call: 0, raises: 0, sold: null, order: [], at: 0, duels: [], d: 0, votes: {}, duelVotes: Object.fromEntries(players.map(p => [p.pid, 0])), duelWins: Object.fromEntries(players.map(p => [p.pid, 0])), duelRes: null, final: null, phase: 'brief', deadline: Date.now() + TIMES.brief + 3000,
  };
}
// The client's verdict on one build, line by line.
export function inspect(s, pid) {
  const T = theme(s), mine = s.items[pid].map(l => lotOf(s, l)), lines = [];
  let stars = 0;
  for (const it of mine) {
    const hit = it.tags.filter(t => s.wants.includes(t)), n = it.flaw ? FLAW : it.q + hit.length;
    stars += n; lines.push({ icon: it.icon, name: it.name, n, note: it.flaw ? it.flaw : hit.length ? hit.map(t => T.wants[t][0] + ' ' + T.wants[t][1]).join(', ') : 'not what they asked for', bad: !!it.flaw });
  }
  for (const [a, b, label] of T.combos) if (mine.some(x => x.name === a) && mine.some(x => x.name === b)) { stars += COMBO; lines.push({ icon: '🔗', name: label, n: COMBO, note: 'a perfect pair', combo: true }); }
  if (!mine.some(x => x.core && !x.flaw)) { stars += NO_CORE; lines.push({ icon: '🚫', name: T.missing, n: NO_CORE, note: '', bad: true }); }
  return { stars, lines };
}
const countMs = s => (s.raises >= WAR ? TIMES.war : TIMES.going);
function openLot(s, now) { s.high = null; s.bids = {}; s.outs = {}; s.call = 0; s.raises = 0; s.sold = null; s.phase = 'bid'; s.round++; s.deadline = now + TIMES.open; }
// Who could still raise: not the one holding the bid, not out, and with the money for the smallest raise.
const canRaise = (s, pid) => pid !== s.high?.pid && !s.outs[pid] && s.cash[pid] >= (s.high ? s.high.amount + STEP : STEP);
function close(s, now) {
  const top = s.high;
  if (top) { s.cash[top.pid] -= top.amount; s.items[top.pid].push(s.lots[s.n]); }
  s.sold = { to: top ? top.pid : null, paid: top ? top.amount : 0, raises: s.raises, lost: top ? Object.entries(s.bids || {}).filter(([p]) => p !== top.pid).map(([pid, amount]) => ({ pid, amount })).sort((a, b) => b.amount - a.amount).slice(0, 5) : [] };
  if (top) (s.reel ||= []).push({ l: s.lots[s.n], to: top.pid, paid: top.amount, raises: s.raises, lost: s.sold.lost.map(x => x.pid) });   // for the highlight reel
  s.phase = 'sold'; s.round++; s.deadline = now + TIMES.sold;
}
const inspectMs = (s, pid) => 900 + (inspect(s, pid).lines.length + 1) * TIMES.lineMs + TIMES.hold;
function toInspect(s, now, rnd) { s.order = shuffle(s.players.map(p => p.pid), rnd); s.at = 0; s.phase = 'inspect'; s.round++; s.deadline = now + inspectMs(s, s.order[0]); }
// Head to head, up to six players: every build meets two others (its neighbors in a shuffled ring), so everyone is
// in two matchups. With three players that is three matchups; with two there is just the one.
// From seven players each build meets once (C158): pairs, and with an odd count the build left over meets the first
// one again, and only the build left over scores from that matchup.
function toDuels(s, now, rnd) {
  const ring = shuffle(s.players.map(p => p.pid), rnd);
  s.only = {};
  if (ring.length >= BIG) {
    s.duels = []; for (let i = 0; i + 1 < ring.length; i += 2) s.duels.push([ring[i], ring[i + 1]]);
    if (ring.length % 2) { s.only[s.duels.length] = ring.at(-1); s.duels.push([ring.at(-1), ring[0]]); }
  } else s.duels = ring.length === 2 ? [[ring[0], ring[1]]] : ring.map((pid, i) => [pid, ring[(i + 1) % ring.length]]);
  s.d = 0; openDuel(s, now);
}
function openDuel(s, now) { s.votes = {}; s.duelRes = null; s.phase = 'duel'; s.round++; s.deadline = now + TIMES.duel; }
const voters = s => s.players.filter(p => !s.duels[s.d].includes(p.pid));
function closeDuel(s, now) {
  const [a, b] = s.duels[s.d], crowd = audFav(s, 'd' + s.d), va = voters(s).filter(p => s.votes[p.pid] === a).length + (crowd === a ? 1 : 0), vb = voters(s).filter(p => s.votes[p.pid] === b).length + (crowd === b ? 1 : 0);   // the audience's favorite counts as one more vote
  // A matchup is settled by the build's underlying score (the client's stars) plus the room: each vote is worth
  // VOTE_STARS stars. So a clearly better build usually wins, but the room can swing a close one.
  const sa = inspect(s, a).stars, sb = inspect(s, b).stars, ta = sa + va * VOTE_STARS, tb = sb + vb * VOTE_STARS, win = ta !== tb ? (ta > tb ? a : b) : va !== vb ? (va > vb ? a : b) : null;
  const counts = pid => !s.only?.[s.d] || s.only[s.d] === pid;   // the replayed build's second matchup does not count for it
  if (counts(a)) s.duelVotes[a] += va; if (counts(b)) s.duelVotes[b] += vb; if (win && counts(win)) s.duelWins[win]++;
  s.duelRes = { a, b, va, vb, ta, tb, win, crowd: crowd === a || crowd === b ? crowd : null };
  s.phase = 'duelEnd'; s.round++; s.deadline = now + TIMES.duelEnd;
}
function finish(s, now) {
  const rows = s.players.map(({ pid }) => { const stars = inspect(s, pid).stars, votes = s.duelVotes[pid], wins = s.duelWins[pid], cash = Math.floor(s.cash[pid] / CASH_PER_PT); return { pid, stars, votes, wins, cash, total: Math.max(0, stars * STAR_PTS) + votes * VOTE_PTS + wins * WIN_PTS + cash }; });
  rows.forEach(r => (s.scores[r.pid] = r.total));
  s.final = rows.sort((a, b) => b.total - a.total); s.phase = 'final'; s.round++; s.deadline = now + TIMES.final;
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'bid' && a.type === 'bid') {
    // A live bid: it must beat the bid on the table, be affordable, and not be a raise against yourself.
    const amount = round10(Number(a.amount)), floor = s.high ? s.high.amount + STEP : STEP;
    if (!(amount >= floor) || amount > s.cash[pid] || s.high?.pid === pid) return s;
    s.high = { pid, amount }; (s.bids ||= {})[pid] = amount; s.raises++; s.call = 0; delete s.outs[pid]; s.ev = (s.ev || 0) + 1; s.deadline = now + countMs(s);
    if (!s.players.some(p => canRaise(s, p.pid))) close(s, now);            // nobody left who can answer
  } else if (s.phase === 'bid' && a.type === 'out' && s.high?.pid !== pid && !s.outs[pid]) {
    s.outs[pid] = true;
    if (s.high ? !s.players.some(p => canRaise(s, p.pid)) : s.players.every(p => s.outs[p.pid] || s.cash[p.pid] < STEP)) close(s, now);
  } else if (s.phase === 'duel' && a.type === 'vote' && !s.votes[pid] && voters(s).some(p => p.pid === pid) && s.duels[s.d].includes(a.for)) {
    s.votes[pid] = a.for;
    if (voters(s).every(p => s.votes[p.pid])) closeDuel(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'brief') openLot(s, now);
  else if (s.phase === 'bid') close(s, now);
  else if (s.phase === 'sold') { if (s.n + 1 >= s.lots.length) toInspect(s, now, rnd); else { s.n++; openLot(s, now); } }
  else if (s.phase === 'inspect') { if (s.at + 1 < s.order.length) { s.at++; s.round++; s.deadline = now + inspectMs(s, s.order[s.at]); } else toDuels(s, now, rnd); }
  else if (s.phase === 'duel') closeDuel(s, now);
  else if (s.phase === 'duelEnd') { if (s.d + 1 < s.duels.length) { s.d++; openDuel(s, now); } else finish(s, now); }
  else if (s.phase === 'final') { s.phase = 'over'; s.round++; s.deadline = 0; }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  // "Going once… going twice…": the count is called out as the time after the last bid runs down.
  if (s.phase === 'bid' && s.high) { const left = s.deadline - now, full = countMs(s), call = left <= full / 3 ? 2 : left <= (full * 2) / 3 ? 1 : 0; if (call > s.call) { s.call = call; s.ev = (s.ev || 0) + 1; } }
  if (s.phase === 'duel' && !voters(s).length && now >= s.deadline - TIMES.duel + 6000) return closeDuel(s, now), s;   // nobody to vote: show it, then let the stars decide
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const rot = (list, n) => list[n % list.length];

export function narration(s) {
  const T = theme(s);
  if (s.phase === 'brief') return `Welcome to Going Once! Today you are building ${T.build}. Everyone has the same money. Give the client what they want, and do not go home without the one thing you cannot do without.`;
  if (s.phase === 'bid') return `${lotOf(s, s.lots[s.n]).name}. ${s.n === 0 ? 'Who will start the bidding?' : deal('auction:open', ['Who will start the bidding?', 'Who wants it?', 'Opening bids, please.', 'Do I hear a bid?', 'Bids, please.', 'Who is in?', 'Start me off.'])}`;
  if (s.phase === 'sold') return s.sold.to ? rot(['Sold!', 'Going once, going twice, sold!', 'Gone!', 'Sold to the highest bidder!'], s.n) : 'No bids. Nobody wanted it.';
  if (s.phase === 'inspect' && s.at === 0) return 'The sale is over. Time for the inspection.';
  if (s.phase === 'duel') return s.d === 0 ? 'Now the builds go head to head. Vote for the one you would rather have.' : '';
  if (s.phase === 'final') return 'And the client has decided.';
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'brief') return { sound: 'fanfare', wait: 2600, title: 'Going Once', sub: `Build ${theme(s).build}` };
  if (s.phase === 'sold') return { sound: s.sold.to ? 'whoosh' : 'stamp', wait: s.sold.to ? 1200 : 700 };   // the gavel sounds as it lands (hammerHtml)
  if (s.phase === 'inspect') return s.at === 0 ? { sound: 'drumroll', wait: 1800, title: 'The Inspection', sub: THEMES[s.theme].clients[s.client].replace(/^(.*, .*)$/, '$1,') + ' takes a look' } : { sound: 'whoosh', wait: 500 };
  if (s.phase === 'bid') return { sound: 'whoosh', wait: 400 };
  if (s.phase === 'duel') return s.d === 0 ? { sound: 'fanfare', wait: 2200, title: 'Head to Head', sub: 'Two builds. One vote.', listen: 3000 } : { sound: 'whoosh', wait: 400 };
  if (s.phase === 'duelEnd') return { sound: s.duelRes.win ? 'cheer' : 'stamp', wait: 500 };
  if (s.phase === 'final') return { sound: 'drumroll', wait: 1600 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Sounds for things that happen inside the bidding without changing the screen: a new bid, and the count.
export function cueEvent(s) {
  if (s.phase !== 'bid' || !s.high || !s.ev) return null;
  const id = `${s.n}.${s.ev}`;
  return s.call === 2 ? { id, sound: 'gavel', say: 'Going twice!' } : s.call === 1 ? { id, sound: 'gavel', say: 'Going once!' } : { id, sound: 'points' };
}
export function botAct(v, rnd = Math.random) {
  // A bot has a price in mind for each lot (more for a must-have it lacks and for what the client wants) and raises
  // in small steps until the bidding passes it.
  if (v.phase === 'bid' && !v.winning && !v.out) {
    const keen = (v.lot.core && !v.hasCore ? 2.4 : 1) * (1 + v.lot.tags.filter(t => t.want).length * 0.6), limit = Math.min(v.cash, round10((v.cash / Math.max(1, v.left)) * keen * (0.5 + ((v.seat * 37 + v.n * 17) % 10) / 10)));
    if (v.floor > limit) return rnd() < 0.3 ? { type: 'out', _now: true } : null;
    if (rnd() < (v.high ? 0.25 : 0.15)) return { type: 'bid', amount: Math.min(limit, v.floor + (rnd() < 0.3 ? 40 : 0)), _now: true };   // _now: a raise cannot wait for a bot's usual thinking pause
    return null;
  }
  if (v.phase === 'duel' && v.canVote && !v.voted) return { type: 'vote', for: v.sides[rnd() < 0.5 ? 0 : 1].key };
  return null;
}

const brief = s => { const T = theme(s); return { build: T.build, client: T.clients[s.client], wants: s.wants.map(t => ({ icon: T.wants[t][0], text: T.wants[t][1] })) }; };
// What everyone may see of a lot before it is inspected: its name, picture and what it is good for. Never its quality or flaw.
const pub = (s, l) => { const T = theme(s), it = lotOf(s, l); return { name: it.name, icon: it.icon, core: it.core, tags: it.tags.map(t => ({ icon: T.wants[t][0], text: T.wants[t][1], want: s.wants.includes(t) })) }; };
const haul = (s, pid) => s.items[pid].map(l => { const it = lotOf(s, l); return { icon: it.icon, name: it.name, core: it.core }; });
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s), brief: brief(s) };
  if (s.phase === 'over') { v.rows = s.final.map(r => ({ ...r, name: nameOf(s, r.pid), pid: undefined, items: haul(s, r.pid) })); return v; }
  v.n = s.n + 1; v.of = s.lots.length;
  v.wallets = s.players.map(p => ({ name: p.name, cash: s.cash[p.pid], items: haul(s, p.pid), done: s.phase === 'duel' ? !!s.votes[p.pid] : false, top: s.phase === 'bid' && s.high?.pid === p.pid, out: s.phase === 'bid' && !!s.outs[p.pid] }));
  if (s.phase === 'bid' || s.phase === 'sold') v.lot = pub(s, s.lots[s.n]);
  if (s.phase === 'bid') { v.high = s.high ? { name: nameOf(s, s.high.pid), amount: s.high.amount } : null; v.call = s.call; v.raises = s.raises; }
  if (s.phase === 'sold') { v.to = s.sold.to ? nameOf(s, s.sold.to) : ''; v.paid = s.sold.paid; v.raises = s.sold.raises; v.lost = (s.sold.lost || []).map(b => ({ name: nameOf(s, b.pid), amount: b.amount })); }
  if (s.phase === 'inspect') { const pid = s.order[s.at]; v.at = s.at + 1; v.count = s.order.length; v.who = nameOf(s, pid); v.cash = s.cash[pid]; v.result = inspect(s, pid); }
  if (s.phase === 'duel' || s.phase === 'duelEnd') {
    const side = pid => ({ name: nameOf(s, pid), items: haul(s, pid), stars: inspect(s, pid).stars });
    v.d = s.d + 1; v.duels = s.duels.length; v.sides = s.duels[s.d].map(side); v.voters = voters(s).length; v.only = s.only?.[s.d] ? nameOf(s, s.only[s.d]) : null;
    if (s.phase === 'duelEnd') { const r = s.duelRes; v.res = { votes: [r.va, r.vb], totals: [r.ta, r.tb], win: r.win ? (r.win === r.a ? 0 : 1) : -1, who: [voters(s).filter(p => s.votes[p.pid] === r.a).map(p => p.name), voters(s).filter(p => s.votes[p.pid] === r.b).map(p => p.name)] }; }
  }
  if (s.phase === 'final') v.rows = s.final.map(r => ({ ...r, name: nameOf(s, r.pid), pid: undefined, items: haul(s, r.pid) }));
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, cash: s.cash[pid], brief: brief(s), mine: haul(s, pid), hasCore: s.items[pid].some(l => l.core) };
  if (s.phase === 'bid') { v.n = s.n + 1; v.of = s.lots.length; v.left = s.lots.length - s.n; v.lot = pub(s, s.lots[s.n]); v.high = s.high ? { name: nameOf(s, s.high.pid), amount: s.high.amount } : null; v.winning = s.high?.pid === pid; v.out = !!s.outs[pid]; v.floor = s.high ? s.high.amount + STEP : STEP; v.seat = s.players.findIndex(p => p.pid === pid); }
  if (s.phase === 'sold') { v.won = s.sold.to === pid; v.to = s.sold.to ? nameOf(s, s.sold.to) : ''; v.paid = s.sold.paid; v.lot = pub(s, s.lots[s.n]); }
  if (s.phase === 'inspect') { v.who = nameOf(s, s.order[s.at]); v.me = s.order[s.at] === pid; }
  if (s.phase === 'duel' || s.phase === 'duelEnd') { v.d = s.d + 1; v.duels = s.duels.length; v.canVote = !s.duels[s.d].includes(pid); v.inIt = !v.canVote; v.voted = !!s.votes[pid]; v.sides = s.duels[s.d].map(q => ({ key: q, name: nameOf(s, q), items: haul(s, q), on: s.votes[pid] === q })); if (s.phase === 'duelEnd') v.won = s.duelRes.win === pid; }
  if (s.phase === 'final' || s.phase === 'over') { const i = s.final.findIndex(r => r.pid === pid), r = s.final[i]; v.place = s.final.filter(x => x.total > r.total).length + 1; v.tied = s.final.filter(x => x.total === r.total).length > 1; v.stars = r.stars; v.votes = r.votes; v.wins = r.wins; v.total = r.total; v.winner = winnerLine(s.final.map(x => ({ name: nameOf(s, x.pid), score: x.total }))); }
  return v;
}

const $ = n => '$' + n.toLocaleString();
const stars = n => (n < 0 ? '−' + Math.abs(n) : '+' + n) + ' ★';
const briefHtml = b => `<div class="gobrief"><small>The client: ${esc(b.client)}. The job: ${esc(b.build)} that is</small><div>${b.wants.map(w => `<span>${w.icon} ${esc(w.text)}</span>`).join('')}</div></div>`;
const lotHtml = l => `<div class="golot ${l.core ? 'core' : ''}"><i>${l.icon}</i><div><h2>${esc(l.name)}</h2><p>${l.core ? '<b class="gomust">MUST-HAVE</b>' : ''}${l.tags.map(t => `<span class="${t.want ? 'want' : ''}">${t.icon} ${esc(t.text)}${t.want ? ' ✓' : ''}</span>`).join('')}</p></div></div>`;
const haulHtml = items => items.map(i => `<i class="${i.core ? 'core' : ''}" title="${esc(i.name)}">${i.icon}</i>`).join('') || '<small>nothing yet</small>';
let said = '';
// The gavel (22 Dec, Tom, after Bracket Battle's glove): everyone's last bid stands on the auctioneer's desk; the gavel comes
// down so hard that the losing bids jump off and only the winning one is left, then SOLD lands. Styles: css/knock.css.
let hammered = { key: '', at: 0 }, warmed = false;
function hammerHtml(v) {
  const key = v.n + v.to + v.paid, pad = (b, j) => `<span class="gopad ${j < 0 ? 'win' : ''}" style="--j:${Math.max(0, j)}"><b>${$(b.amount)}</b><small>${esc(b.name)}</small></span>`;
  if (hammered.key !== key) { hammered = { key, at: Date.now() }; import('../sfx.js').then(m => { for (const [ms, snd] of [[520, 'gavel'], [640, v.lost.length ? 'swoosh-steal' : ''], [1150, 'stamp']]) snd && setTimeout(() => hammered.key === key && m.play(snd, { loud: snd === 'gavel' }), ms); }).catch(() => {}); }
  return `<div class="godesk" style="--at:${hammered.at - Date.now()}ms"><div class="gopads">${pad({ name: v.to, amount: v.paid }, -1)}${v.lost.map(pad).join('')}</div><i class="goblk"></i><i class="gowood"></i><i class="gogav"></i><p class="ausold"><span>SOLD to ${esc(v.to)} for ${$(v.paid)}</span></p></div>`;
}
export function renderTV(v, el) {
  if (v.phase === 'brief' || v.phase === 'bid') { knock('gavel', 'block', 'desk', 'paddle', 'paddle-win'); if (!warmed) { warmed = true; import('../sfx.js').then(m => m.preload(['gavel', 'swoosh-steal', 'stamp'])).catch(() => {}); } }   // in memory before the first hammer: a sound still loading is dropped
  document.body.classList.toggle('day', false);
  const side = v.wallets ? `<div class="scores gowal"><h3>Builders</h3>${v.wallets.map(p => `<div class="srow ${p.done ? 'done' : ''} ${p.top ? 'gotop' : ''} ${p.out ? 'goout' : ''}"><span>${esc(p.name)}${p.done ? ' ✓' : ''}${p.top ? ' 🔨' : ''}${p.out ? ' <small>out</small>' : ''}<em>${haulHtml(p.items)}</em></span><b>${$(p.cash)}</b></div>`).join('')}</div>` : `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  const table = rows => `<div class="gofinal">${rows.map((r, i) => `<div class="gorow ${i === 0 ? 'win' : ''}" data-beat="${rows.length - i}"><b>${esc(r.name)}</b><span class="gohaul">${haulHtml(r.items)}</span><em>${r.stars} ★${r.wins ? ` · ${r.wins} matchup${r.wins === 1 ? '' : 's'} won` : ''}${r.votes ? ` · ${r.votes} vote${r.votes === 1 ? '' : 's'}` : ''}${r.cash ? ` · ${$(r.cash * CASH_PER_PT)} left` : ''}</em><strong>${r.total.toLocaleString()}</strong></div>`).join('')}</div>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.rows.map(r => ({ name: r.name, score: r.total })), undefined, n => `${n} built the best ${v.brief.build.replace(/^(an?|the) /, '')}!`))}</h2>${table(v.rows).replace(/ data-beat="\d+"/g, '')}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else if (v.phase === 'brief') h = `<p class="cat">The job</p><h2 class="gotitle">Build ${esc(v.brief.build)}</h2>${briefHtml(v.brief)}<p class="tsrule"><b>Everyone has ${$(START)}. ${v.of} lots are coming up, sold to the highest bidder.</b><span>Stars for quality and for each thing the client asked for. Better things earn more stars, but some have a hidden catch. Do not miss the must-have. Then the builds go head to head.</span></p><button class="btn ghost" data-host="next">Start the sale</button>`;
  else if (v.phase === 'bid') h = `<p class="cat">Lot ${v.n} of ${v.of}</p>${lotHtml(v.lot)}<div class="golive ${v.call ? 'call' + v.call : ''}" data-k="${v.n}.${v.raises}">${v.high ? `<b class="goprice">${$(v.high.amount)}</b><span class="gohigh">🔨 ${esc(v.high.name)} has it</span><em class="gocall">${v.call === 2 ? 'Going twice…' : v.call === 1 ? 'Going once…' : v.raises >= WAR ? 'Bidding war! Quick now…' : 'Any more bids?'}</em>` : `<b class="goprice dim">${$(STEP)}</b><span class="gohigh">to open</span><em class="gocall">Who will start the bidding? <span class="clock small ${v.left <= 4 ? 'hurry' : ''}">${v.left}</span></em>`}</div>${briefHtml(v.brief)}<button class="btn ghost" data-host="next">Bring the hammer down</button>`;
  else if (v.phase === 'sold') h = `<p class="cat">Lot ${v.n} of ${v.of}</p>${lotHtml(v.lot)}${v.to ? hammerHtml(v) : '<p class="ausold">No bids. Nobody wanted it.</p>'}${v.to && v.raises > 3 ? `<p class="muted center">${v.raises} bids. That one got heated.</p>` : ''}<button class="btn ghost" data-host="next">${v.n < v.of ? 'Next lot' : 'To the inspection'}</button>`;
  else if (v.phase === 'inspect') {
    const L = v.result.lines;
    h = `<p class="cat">Inspection ${v.at} of ${v.count}</p><h2 class="gotitle">${esc(v.who)}'s ${esc(v.brief.build.replace(/^(an?|the) /, ''))}</h2>${briefHtml(v.brief)}<div class="goinsp">${L.length ? L.map((l, i) => `<div class="goline ${l.bad ? 'bad' : l.combo ? 'combo' : ''}" data-beat="${i + 1}"><i>${l.icon}</i><span><b>${esc(l.name)}</b>${l.note ? `<small>${esc(l.note)}</small>` : ''}</span><em>${stars(l.n)}</em></div>`).join('') : ''}</div><p class="gototal" data-beat="${L.length + 1}">${v.result.stars} ★ <small>with ${$(v.cash)} left over</small></p><button class="btn ghost" data-host="next">Next</button>`;
    const key = v.at + v.who; if (said !== key) { said = key; import('../sfx.js').then(m => L.forEach((l, i) => setTimeout(() => { if (said === key && l.bad) m.play('groan'); else if (said === key && l.combo) m.play('cheer'); }, 900 + i * 1100 + 300))).catch(() => {}); }
  }
  else if (v.phase === 'duel' || v.phase === 'duelEnd') {
    const R = v.res, sideHtml = (b, i) => `<div class="goduel ${R ? (R.win === i ? 'win' : R.win >= 0 ? 'lose' : '') : ''}"><h3>${esc(b.name)}</h3><div class="goduelitems">${b.items.length ? b.items.map(x => `<span class="${x.core ? 'core' : ''}"><i>${x.icon}</i>${esc(x.name)}</span>`).join('') : '<span>Nothing at all</span>'}</div><p class="goduelstars">${b.stars} ★ from the client</p>${R ? `<p class="goduelvotes" data-beat="1">+ <b>${R.votes[i]}</b> vote${R.votes[i] === 1 ? '' : 's'} × ${VOTE_STARS}${R.who[i].length ? `<small>${R.who[i].map(esc).join(', ')}</small>` : ''}</p><p class="godueltotal" data-beat="2">${R.totals[i]}</p>` : ''}</div>`;
    h = `<p class="cat">Head to head ${v.d} of ${v.duels} ${R ? '' : `<span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>`}</p><h2 class="gotitle">${R ? (R.win >= 0 ? `${esc(v.sides[R.win].name)} takes it!` : 'A dead heat') : `Which ${esc(v.brief.build.replace(/^(an?|the) /, ''))} would you rather have?`}</h2>${v.only ? `<p class="muted center">An odd number of builds: this one counts for ${esc(v.only)} only.</p>` : ''}<div class="goduels">${sideHtml(v.sides[0], 0)}<b class="govs">VS</b>${sideHtml(v.sides[1], 1)}</div>${R ? '' : `<p class="skvote now">${v.voters ? `🗳️ Everyone else: vote on your phone. Each vote adds ${VOTE_STARS} ★` : 'Nobody is free to vote, so the client\'s stars decide'}</p>`}<button class="btn ghost" data-host="next">${R ? 'Next' : 'Count the votes'}</button>`;
  }
  else if (v.phase === 'final') { const top = v.rows.filter(r => r.total === v.rows[0]?.total), faces = top.length > 1 ? `<div class="ipfew">${top.slice(0, 3).map(r => `<i class="ipbig" data-face="${esc(r.name)}"></i>`).join('')}</div>` : top[0] ? `<i class="ipbig" data-face="${esc(top[0].name)}"></i>` : '';   // a tie: everyone on top (8 Dec)
    h = `${top[0] ? momentStage('The client picks…', '<span class="ipemoji">🏆</span>', `${faces}<b>${esc(top.length > 1 ? winnerLine(top.map(r => ({ name: r.name, score: r.total }))) : top[0].name)}</b><small>${top[0].total.toLocaleString()} points</small>`, top.length > 1 ? 'Tie' : 'Winner', true) : ''}<p class="cat">The client has decided</p><h2 class="gotitle">The final bill</h2>${table(v.rows)}<button class="btn ghost" data-host="next">Finish</button>`; }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel au go">${h}</div>${side}</div>`;
}
let mustSeen = "";
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over' || v.phase === 'final') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'The client loves it! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''}: ${v.stars} ★, ${v.wins} matchup${v.wins === 1 ? '' : 's'} won, ${v.total.toLocaleString()} points.</p>`; return; }
  const purse = `<p class="muted">💵 ${$(v.cash)} left · your build: <span class="gohaul">${haulHtml(v.mine)}</span></p>`, want = `<p class="gowant">${v.brief.wants.map(w => `${w.icon} ${esc(w.text)}`).join(' · ')}</p>`;
  if (v.phase === 'brief') { el.innerHTML = `<h2>Build ${esc(v.brief.build)}</h2><p class="say">The client: ${esc(v.brief.client)}. It should be:</p>${want}<p class="muted">You have ${$(v.cash)}. Bidding starts in a moment.</p>`; return; }
  if (v.phase === 'sold') { el.innerHTML = `${purse}<h2 class="${v.won ? 'win' : ''}">${v.won ? `Yours for ${$(v.paid)}!` : v.to ? `${esc(v.to)} got it for ${$(v.paid)}` : 'Nobody wanted it'}</h2><p class="say">${v.lot.icon} ${esc(v.lot.name)}</p>`; return; }
  if (v.phase === 'inspect') { el.innerHTML = `${purse}<h2>${v.me ? 'Your turn. Deep breath.' : 'Watch the TV'}</h2><p class="say">${v.me ? 'The client is looking at yours.' : `The client is inspecting ${esc(v.who)}'s build.`}</p>`; return; }
  if (v.phase === 'duel' || v.phase === 'duelEnd') {
    if (v.phase === 'duelEnd') { el.innerHTML = `${purse}<h2 class="${v.won ? 'win' : ''}">${v.inIt ? (v.won ? 'You won the matchup!' : 'Not this time') : 'Watch the TV'}</h2><p class="say">Head to head ${v.d} of ${v.duels}</p>`; return; }
    if (v.inIt) { el.innerHTML = `${purse}<h2>You are in this one</h2><p class="say">The others are voting on your build. Look confident.</p>`; return; }
    el.innerHTML = `<h2>${v.voted ? 'Vote in ✓' : '🗳️ Which would you rather have?'}</h2><p class="muted">Head to head ${v.d} of ${v.duels}</p><div class="opts">${v.sides.map(b => `<button class="opt ${b.on ? 'on' : ''}" data-k="${esc(b.key)}" ${v.voted ? 'disabled' : ''}><b>${esc(b.name)}</b> <span class="gohaul">${haulHtml(b.items)}</span></button>`).join('')}</div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => send({ type: 'vote', for: b.dataset.k })));
    return;
  }
  // Live bidding: the price on the table, and one tap to raise it.
  // A must-have you still lack gets a banner; it flashes the first time that lot shows on this phone (review pick 36).
  const need = v.lot.core && !v.hasCore, key = v.n + v.lot.name, flash = need && mustSeen !== key;
  if (need) mustSeen = key;
  const mustBar = need ? `<p class="gomustbar ${flash ? 'flash' : ''}">⚠️ Your build needs one of these. You don't have one yet!</p>` : '';
  const head = `${purse}${mustBar}<p class="muted">Lot ${v.n} of ${v.of} · the client wants: ${v.brief.wants.map(w => `${w.icon} ${esc(w.text)}`).join(' · ')}</p><p class="tq small">${v.lot.icon} ${esc(v.lot.name)}</p><p class="gotags">${v.lot.core ? `<b class="gomust">MUST-HAVE${v.hasCore ? ' (you have one)' : ''}</b> ` : ''}${v.lot.tags.map(t => `<span class="${t.want ? 'want' : ''}">${t.icon} ${esc(t.text)}${t.want ? ' ✓' : ''}</span>`).join(' ')}</p>`;
  const now = v.high ? `<p class="gonow ${v.winning ? 'mine' : ''}">${v.winning ? `🔨 Yours so far at <b>${$(v.high.amount)}</b>` : `${esc(v.high.name)} has it at <b>${$(v.high.amount)}</b>`}</p>` : '<p class="gonow">No bids yet</p>';
  if (v.winning) { el.innerHTML = `${head}${now}<p class="say">Hold your nerve. Someone may raise.</p>`; return; }
  if (v.out) { el.innerHTML = `${head}${now}<p class="say">You are out of this one.</p>`; return; }
  const raises = RAISES.map(r => v.floor - STEP + r).filter((a, i) => a <= v.cash && (i === 0 || a > v.floor));
  el.innerHTML = `${head}${now}${raises.length ? `<div class="goraise">${raises.map((a, i) => `<button class="btn ${i ? 'ghost' : ''}" data-bid="${a}">Bid ${$(a)}</button>`).join('')}</div>` : '<p class="say">You cannot afford to raise.</p>'}<button class="btn ghost small" id="goout">I'm out</button>`;
  el.querySelectorAll('[data-bid]').forEach(b => (b.onclick = () => send({ type: 'bid', amount: +b.dataset.bid })));
  el.querySelector('#goout').onclick = () => send({ type: 'out' });
}

// The audience votes in each head to head; their favorite counts as one more vote.
export function audienceView(s, pid) {
  if (s.phase !== 'duel') return null;
  const nm = p => s.players.find(x => x.pid === p)?.name || 'Someone';
  return { q: 'Head to head: whose build is better?', options: s.duels[s.d].map(p => ({ v: p, label: nm(p) })), picked: audMine(s, 'd' + s.d, pid) };
}
export function audienceAct(s, pid, a) { if (s.phase === 'duel' && a?.type === 'aud' && s.duels[s.d].includes(a.pick)) audPick(s, 'd' + s.d, pid, a.pick); }
export function audienceTv(s) {
  if (s.phase === 'duel') { const n = audCount(s, 'd' + s.d); return n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones'; }
  return s.phase === 'duelEnd' && s.duelRes?.crowd ? `The audience backed ${s.players.find(p => p.pid === s.duelRes.crowd)?.name || 'a favorite'}: one more vote` : '';
}

// The highlight reel (js/reel.js): the dearest lot that turned out to have a catch, then the longest bidding war.
export function reelPicks(s) {
  const all = (s.reel || []).filter(x => x.lost.length), war = [...all].sort((a, b) => b.raises - a.raises || b.paid - a.paid)[0], bad = all.filter(x => x !== war && lotOf(s, x.l).flaw).sort((a, b) => b.paid - a.paid)[0];
  return [bad && { kind: 'bad', ...bad }, war && { kind: 'war', ...war }].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => { const l = lotOf(s, x.l); return quote({ kick: x.kind === 'war' ? 'The biggest bidding war' : 'Nobody read the small print', ask: x.kind === 'war' ? `${x.raises} bids for one lot` : l.flaw, text: l.name, by: [nameOf(s, x.to)], byLine: `Sold for ${$(x.paid)} to`, crowd: x.lost.map(p => nameOf(s, p)), mood: 'sad', foot: x.lost.length === 1 ? 'Outbid' : `${x.lost.length} players outbid`, end: x.kind === 'war' ? 'cheer' : 'laugh' }); });
}
