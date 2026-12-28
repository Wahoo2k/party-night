// Nugget Hunt (was Gold Rush; renamed 11 Dec): trivia where a right answer earns you a swirl of the gold pan. The pan turns up a nugget, the mother lode,
// fool's gold, a claim to jump (take 150 from someone) or a rich seam to share. Being good at trivia helps; it does not
// make you safe. 8 Dec (Tom, C054): our own finds and numbers, a gold pan instead of three chests. C157: whoever got it
// wrong makes a side bet on who comes out of the pan richest (+50 if right), so nobody waits with nothing to do.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { pageOf } from '../reveal.js';
import { EASY, MEDIUM, usOk, askedLast } from './ladder-bank.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { winnerLine } from './say.js';

export const REV = '2026-12-22-flat';   // the last question pays a flat 100 a coin; was '2026-12-18-claim'   // 18 Dec: the Last Claim finale   // 8 Dec: the pan, its finds and the side bet
export const WIPE_TO = ['ask'];   // this step opens a new round: the curtain may close here (roundWipe in js/tv.js)
export const meta = {
  id: 'gold',
  name: 'Nugget Hunt',
  min: 2,
  max: 12,
  blurb: 'Answer right to pan for gold. Strike it rich, find fool\'s gold, or jump a friend\'s claim.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

export const TIMES = { ask: 18000, pan: 14000, settle: 1500, perEvent: 1500, after: 5000, stake: 35000, step: 1700 };
// The Last Claim (Tom, 18 Dec: from Cold Feet, a cut game): one more question after the last pan. Everyone spreads ten
// coins over the four answers; each coin on the right answer pays COIN. (Until 22 Dec all on one paid triple and two answers double, so all on one
// was always the better bet and there was nothing to decide.) The wrong answers go dark one at a time.
export const COINS = 10, COIN = 100;
export const claimPay = (c, right) => (c?.[right] || 0) * COIN;
// What the pan can turn up, and how often (out of 100).
export const FINDS = [['nugget', 45], ['lode', 10], ['fools', 10], ['jump', 20], ['share', 15]];
export const NUGGETS = [120, 170, 230, 310];   // a nugget's size
export const LODE = 650, JUMP = 150, SHARE = 150, FLAKES = 80, BET = 50, FOOLS = 0.15;
const L = ['A', 'B', 'C', 'D'];
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function roll(rnd) { let x = rnd() * 100; for (const [k, w] of FINDS) { if ((x -= w) < 0) return k; } return 'nugget'; }

// What this game is asking right now, for the TV's shared "already asked" memory (js/tv.js noteAsked).
export const askedNow = s => s?.q?.q || null;

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const max = opts.short ? 6 : opts.long ? 14 : 10;   // then the Last Claim
  const ok = ([lv, i]) => usOk([EASY, MEDIUM][lv][i], opts.noUS);   // the US-content filter
  let deck = (prev?.deck || []).filter(ok); if (deck.length < max) deck = shuffle([...EASY.map((_, i) => [0, i]), ...MEDIUM.map((_, i) => [1, i])].filter(ok), rnd);
  deck = askedLast(deck, ([lv, i]) => [EASY, MEDIUM][lv][i][0], opts.asked);   // asked tonight by another game on this bank: last
  const s = {
    game: 'gold', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    deck, max, n: 0, q: null, picks: {}, pans: {}, bets: {}, stakes: {}, claim: false, events: [], result: null, settled: false, settleAt: 0, phase: 'ask', deadline: 0,
  };
  ask(s, Date.now(), rnd);
  return s;
}
function ask(s, now, rnd) {
  s.n++; const [lv, i] = s.deck.shift(), [q, right, ...wrong] = [EASY, MEDIUM][lv][i], options = shuffle([right, ...wrong.slice(0, 3)], rnd);
  s.q = { q, options, answer: options.indexOf(right) }; s.picks = {}; s.pans = {}; s.bets = {}; s.events = []; s.result = null; s.settled = false;
  s.phase = 'ask'; s.round++; s.deadline = now + TIMES.ask;
}
function startClaim(s, now, rnd) {
  ask(s, now, rnd);
  s.claim = true; s.stakes = {}; s.phase = 'stake'; s.stakeAt = now; s.deadline = now + TIMES.stake;
}
const okStake = c => Array.isArray(c) && c.length === 4 && c.every(n => Number.isInteger(n) && n >= 0) && c.reduce((a, b) => a + b, 0) <= COINS && c.some(n => n > 0);
function drop(s, now) {
  audMark(s, 'g' + s.n, s.q.answer);
  const before = { ...s.scores }, right = s.q.answer;
  s.events = s.players.map(p => { const c = s.stakes[p.pid] || null, amount = c ? claimPay(c, right) : 0; s.scores[p.pid] += amount; return { pid: p.pid, kind: 'claim', coins: c, on: c ? c[right] : 0, all: !!c && c.filter(n => n > 0).length === 1, amount }; })
    .sort((a, b) => b.amount - a.amount);
  s.result = { before }; s.settled = false;
  s.settleAt = now + TIMES.settle + 3 * TIMES.step + 1200;
  s.phase = 'drop'; s.round++; s.deadline = s.settleAt + TIMES.after + 2000;
}
const winners = s => s.players.filter(p => s.picks[p.pid] === s.q.answer).map(p => p.pid);
function toPan(s, now) {
  audMark(s, 'g' + s.n, s.q.answer);
  if (!winners(s).length) return resolve(s, now, Math.random);
  s.phase = 'pan'; s.round++; s.deadline = now + TIMES.pan;
}
const needsTarget = c => c && (c.kind === 'jump' || c.kind === 'share') && !c.target;
// The side bet (C157): only when two or more are panning, so there is something to guess.
const bettors = s => (winners(s).length >= 2 ? s.players.map(p => p.pid).filter(p => !winners(s).includes(p)) : []);
const panDone = s => winners(s).every(pid => s.pans[pid] && !needsTarget(s.pans[pid])) && bettors(s).every(pid => s.bets[pid]);
// Everything that happens is worked out here, in the order the pans were swirled, from the gold as it stood.
function resolve(s, now, rnd) {
  const before = { ...s.scores }, events = [], others = pid => s.players.map(p => p.pid).filter(p => p !== pid);
  const order = winners(s).filter(pid => s.pans[pid]).sort((a, b) => s.pans[a].at - s.pans[b].at);
  winners(s).filter(pid => !s.pans[pid]).forEach(pid => events.push({ pid, kind: 'none' }));   // right, but never swirled the pan
  for (const pid of order) {
    const c = s.pans[pid];
    if (c.kind === 'nugget' || c.kind === 'lode') { s.scores[pid] += c.amount; events.push({ pid, kind: c.kind, amount: c.amount }); }
    else if (c.kind === 'fools') { const lost = Math.round(s.scores[pid] * FOOLS / 10) * 10; s.scores[pid] -= lost; events.push({ pid, kind: 'fools', amount: lost }); }
    else if (c.kind === 'jump') {
      // nobody chosen in time: the richest other player's claim
      const target = c.target || others(pid).sort((a, b) => s.scores[b] - s.scores[a])[0];
      const take = target ? Math.min(s.scores[target], JUMP) : 0;
      if (take > 0) { s.scores[target] -= take; s.scores[pid] += take; events.push({ pid, kind: 'jump', target, amount: take }); }
      else { s.scores[pid] += FLAKES; events.push({ pid, kind: 'nugget', amount: FLAKES, consolation: true }); }   // nothing to take: a few flakes instead
    } else {
      // nobody chosen in time: the poorest other player shares the seam
      const target = c.target || others(pid).sort((a, b) => s.scores[a] - s.scores[b])[0];
      s.scores[pid] += SHARE; if (target) s.scores[target] += SHARE;
      events.push({ pid, kind: 'share', target, amount: SHARE });
    }
  }
  // The side bet: who comes out of the pan richest? Ties: any of them counts.
  const backers = bettors(s).filter(pid => s.bets[pid]);
  if (backers.length && order.length) {
    const top = Math.max(...winners(s).map(p => s.scores[p])), rich = winners(s).filter(p => s.scores[p] === top);
    const right = backers.filter(pid => rich.includes(s.bets[pid]));
    right.forEach(pid => (s.scores[pid] += BET));
    events.push({ pid: rich[0], kind: 'bet', rich, right, amount: right.length ? BET : 0 });
  }
  for (const e of events) if (e.amount > 0 && !e.consolation && ['lode', 'nugget', 'fools', 'jump'].includes(e.kind)) (s.reel ||= []).push({ kind: e.kind, pid: e.pid, to: e.target || null, n: e.amount });   // for the highlight reel
  if (s.reel) s.reel = [['fools'], ['jump'], ['lode', 'nugget']].flatMap(k => s.reel.filter(x => k.includes(x.kind)).sort((a, b) => b.n - a.n).slice(0, 1));   // only the biggest of each is kept
  s.events = events; s.result = { before };
  s.settled = false; s.settleAt = now + TIMES.settle + Math.max(1, events.length) * TIMES.perEvent;
  s.phase = 'reveal'; s.round++; s.deadline = s.settleAt + TIMES.after;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'stake' && a.type === 'stake' && !s.stakes[pid] && okStake(a.coins)) {
    s.stakes[pid] = a.coins.slice();
    // 19 Dec review: everyone staking fast used to cut the host off mid-rules ("Put them all on one, for triple points").
    // Wait for the line (about 72 ms a letter after the title card) before the drop.
    if (s.players.every(p => s.stakes[p.pid])) { const end = (s.stakeAt || now) + 4100 + (139 + s.q.q.length) * 72; if (now >= end) drop(s, now); else s.deadline = Math.min(s.deadline, end); }
    return s;
  }
  if (s.phase === 'ask' && a.type === 'pick' && s.picks[pid] === undefined) {
    const i = Number(a.i); if (!Number.isInteger(i) || i < 0 || i > 3) return s;
    s.picks[pid] = i; if (s.players.every(p => s.picks[p.pid] !== undefined)) toPan(s, now);
  } else if (s.phase === 'pan' && s.picks[pid] === s.q.answer) {
    if (a.type === 'pan' && !s.pans[pid]) {
      const kind = roll(rnd);
      s.pans[pid] = { kind, at: now, amount: kind === 'nugget' ? NUGGETS[Math.floor(rnd() * NUGGETS.length)] : kind === 'lode' ? LODE : kind === 'jump' ? JUMP : kind === 'share' ? SHARE : 0 };
    } else if (a.type === 'target' && needsTarget(s.pans[pid]) && a.pid !== pid && s.players.some(p => p.pid === a.pid)) s.pans[pid].target = a.pid;
    if (panDone(s)) resolve(s, now, rnd);
  } else if (s.phase === 'pan' && a.type === 'bet' && bettors(s).includes(pid) && !s.bets[pid] && winners(s).includes(a.pid)) {
    s.bets[pid] = a.pid;
    if (panDone(s)) resolve(s, now, rnd);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ask') toPan(s, now);
  else if (s.phase === 'pan') resolve(s, now, rnd);
  else if (s.phase === 'reveal') { if (s.n >= s.max && s.deck.length) startClaim(s, now, rnd); else if (s.n >= s.max) { s.phase = 'over'; s.round++; s.deadline = 0; } else ask(s, now, rnd); }
  else if (s.phase === 'stake') drop(s, now);
  else if (s.phase === 'drop') { s.phase = 'over'; s.round++; s.deadline = 0; }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if ((s.phase === 'reveal' || s.phase === 'drop') && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);
const richest = r => winnerLine(r, undefined, n => `${n} is the richest!`);   // a tie names everyone on top
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'stake') return `Final question. ${s.q.q} Spread your ten coins across the answers on your phone. Every coin on the right answer pays.`;
  if (s.phase === 'drop') { const ev = s.events, line = ev.some(e => e.all && e.amount) ? 'Somebody was very sure, and very right.' : ev.some(e => e.amount) ? 'Some coins made it.' : 'Not one coin survived that.'; return `No more changes. The answer is ${s.q.options[s.q.answer]}. ${line}`; }
  if (s.phase === 'ask') return `${s.n === 1 ? 'Answer right to pan for gold. Watch out for claim jumpers.' : s.n === s.max ? 'Last question. Last pans.' : say(['Next question.', 'More gold on the table.', 'Here we go.', 'For a swirl of the pan.'], s.n)} ${s.q.q}`;
  if (s.phase === 'pan') { const n = winners(s).length; return `The answer is ${s.q.options[s.q.answer]}. ${n ? say(['Pan for gold!', 'Winners, swirl your pans.', 'Swirl it. Gently.'], s.n) : 'Nobody got it. The river keeps its gold.'}`; }
  if (s.phase === 'reveal') { const k = s.events.map(e => e.kind); return k.includes('jump') ? say(['Claim jumped!', 'Robbed in broad daylight!'], s.n) : k.includes('lode') ? say(['The mother lode!', 'The big one!'], s.n) : k.includes('share') ? 'A rich seam, shared.' : k.includes('fools') ? say(['Fool\'s gold. Ouch.', 'Shiny. And worthless.'], s.n) : k.includes('nugget') ? say(['Gold!', 'A good haul.'], s.n) : ''; }
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'stake') return { sound: 'fanfare', wait: 1500, title: 'The Last Claim', sub: `Ten coins. ${COIN} for each one on the right answer.`, tone: 'blood' };
  if (s.phase === 'drop') return s.settled ? null : { sound: 'drumroll', wait: 0 };
  if (s.phase === 'ask') return s.n === 1 ? { sound: 'fanfare', wait: 1500, title: 'Nugget Hunt', sub: 'Answer right. Pan for gold.' } : { sound: 'vote', wait: 300 };
  if (s.phase === 'pan') return { sound: 'chest', wait: 0 };
  if (s.phase === 'reveal') return s.settled ? null : { sound: winners(s).length ? 'drumroll' : 'groan', wait: 0 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: richest(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'stake' && v.canStake) {   // sure: all on one; unsure: spread over two or three
    const c = [0, 0, 0, 0], sure = rnd() < 0.45, guess = rnd() < 0.7 && v.hint !== undefined ? v.hint : Math.floor(rnd() * 4);
    if (sure) c[guess] = COINS; else { c[guess] = 5; c[(guess + 1) % 4] = 3; c[(guess + 2) % 4] = 2; }
    return { type: 'stake', coins: c };
  }
  if (v.phase === 'ask' && v.pick === null) return { type: 'pick', i: rnd() < 0.65 ? v.hint : Math.floor(rnd() * 4) };
  if (v.phase === 'pan' && v.canPan) return { type: 'pan' };
  if (v.phase === 'pan' && v.targets) return { type: 'target', pid: v.find.kind === 'jump' ? v.targets[0].pid : v.targets[Math.floor(rnd() * v.targets.length)].pid };
  if (v.phase === 'pan' && v.bet && !v.bet.mine) return { type: 'bet', pid: v.bet.options[Math.floor(rnd() * v.bet.options.length)].pid };
  return null;
}

export function tvView(s, now = Date.now()) {
  const held = (s.phase === 'reveal' || s.phase === 'drop') && !s.settled;
  const v = { phase: s.phase, n: s.n, max: s.max, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s, held ? s.result.before : s.scores) };
  if (s.phase === 'over') return v;
  v.q = s.q.q; v.options = s.q.options;
  if (s.phase === 'stake') { v.claim = true; v.players = s.players.map(p => ({ name: p.name, done: !!s.stakes[p.pid] })); return v; }
  if (s.phase === 'drop') {
    v.claim = true; v.answer = s.q.answer; v.settled = !!s.settled;
    v.totals = [0, 1, 2, 3].map(i => s.players.reduce((n, p) => n + (s.stakes[p.pid]?.[i] || 0), 0));
    v.events = s.events.map(e => ({ name: nameOf(s, e.pid), on: e.on, all: e.all, amount: e.amount, none: !e.coins }));
    return v;
  }
  if (s.phase === 'ask') v.players = s.players.map(p => ({ name: p.name, done: s.picks[p.pid] !== undefined }));
  else {
    v.answer = s.q.answer; v.right = winners(s).map(p => nameOf(s, p));
    if (s.phase === 'pan') v.picks = s.players.map(p => ({ name: p.name, i: s.picks[p.pid] }));
    if (s.phase === 'pan') { v.players = winners(s).map(pid => ({ name: nameOf(s, pid), done: !!s.pans[pid] && !needsTarget(s.pans[pid]), opened: !!s.pans[pid] })); v.bettors = bettors(s).map(pid => ({ name: nameOf(s, pid), done: !!s.bets[pid] })); }
    if (s.phase === 'reveal') { v.settled = !!s.settled; v.events = s.events.map(e => ({ name: nameOf(s, e.pid), kind: e.kind, amount: e.amount || 0, target: e.target ? nameOf(s, e.target) : null, ...(e.kind === 'bet' ? { rich: e.rich.map(p => nameOf(s, p)), right: e.right.map(p => nameOf(s, p)) } : {}) })); }
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const held = (s.phase === 'reveal' || s.phase === 'drop') && !s.settled;
  const v = { phase: s.phase, n: s.n, max: s.max, score: held ? s.result.before[pid] : s.scores[pid] };
  if (s.phase === 'ask') { v.q = s.q.q; v.options = s.q.options; v.pick = s.picks[pid] ?? null; if (String(pid).startsWith('bot-')) v.hint = s.q.answer; }
  if (s.phase === 'stake') { v.q = s.q.q; v.options = s.q.options; v.coins = COINS; v.mine = s.stakes[pid] || null; v.canStake = !v.mine; if (String(pid).startsWith('bot-')) v.hint = s.q.answer; }
  if (s.phase === 'drop') { v.settled = !!s.settled; v.answer = s.q.options[s.q.answer]; v.mine = s.stakes[pid] || null; v.on = v.mine ? v.mine[s.q.answer] : 0; if (s.settled) v.delta = s.scores[pid] - s.result.before[pid]; }
  if (s.phase === 'pan') {
    v.right = s.picks[pid] === s.q.answer; v.answer = s.q.options[s.q.answer]; const c = s.pans[pid];
    if (v.right && !c) v.canPan = true;
    if (c) { v.find = { kind: c.kind, amount: c.amount, target: c.target ? nameOf(s, c.target) : null }; if (needsTarget(c)) v.targets = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name, gold: s.scores[p.pid] })).sort((a, b) => b.gold - a.gold); }
    if (bettors(s).includes(pid)) v.bet = { mine: s.bets[pid] ? nameOf(s, s.bets[pid]) : null, prize: BET, options: winners(s).map(p => ({ pid: p, name: nameOf(s, p), gold: s.scores[p] })).sort((a, b) => b.gold - a.gold) };
  }
  if (s.phase === 'reveal') { v.settled = !!s.settled; v.right = s.picks[pid] === s.q.answer; v.answer = s.q.options[s.q.answer]; if (s.settled) { v.delta = s.scores[pid] - s.result.before[pid]; v.robbed = s.events.filter(e => e.target === pid).map(e => ({ by: nameOf(s, e.pid), kind: e.kind })); const b = s.events.find(e => e.kind === 'bet'); if (b && s.bets[pid]) v.betWon = b.right.includes(pid); } }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); }
  return v;
}

// ---------- renderers ----------
const ICON = { nugget: '🪙', lode: '⛰️', fools: '🪨', jump: '🤠', share: '🤝', bet: '🎯', none: '⏰' };
const names = a => a.map(esc).join(' & ');
const line = e => (e.kind === 'nugget' ? `<b>${esc(e.name)}</b> pans a nugget <em>+${e.amount}</em>` : e.kind === 'lode' ? `<b>${esc(e.name)}</b> strikes the MOTHER LODE <em>+${e.amount}</em>` : e.kind === 'fools' ? (e.amount ? `<b>${esc(e.name)}</b> pays for fool's gold <em class="neg">−${e.amount}</em>` : `<b>${esc(e.name)}</b> finds fool's gold, and has nothing to lose`) : e.kind === 'jump' ? `<b>${esc(e.name)}</b> jumps <b>${esc(e.target)}</b>'s claim <em>+${e.amount}</em>` : e.kind === 'share' ? `<b>${esc(e.name)}</b> shares a rich seam with <b>${esc(e.target || 'nobody')}</b> <em>+${e.amount} each</em>` : e.kind === 'bet' ? (e.right.length ? `<b>${names(e.right)}</b> called it: <b>${names(e.rich)}</b> comes out richest <em>+${e.amount}</em>` : `Nobody called it: <b>${names(e.rich)}</b> comes out richest`) : `<b>${esc(e.name)}</b> never swirled the pan`);
// The Last Claim on the TV. While coins go down: the question and who is in. Then the drop: every answer with the room's
// coins on it; the wrong ones go dark one at a time, the right one lights, then each player's haul (data-owntime keeps
// the steps on their own clock through redraws).
let claimAt = 0, claimKey = '';
function claimTv(v) {
  const head = `<p class="cat"><b>The Last Claim</b> · ten coins each${v.phase === 'stake' ? ` <span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>` : ''}</p><div class="loq ${v.phase === 'drop' ? 'small' : ''}">${esc(v.q)}</div>`;
  if (v.phase === 'stake') return `${head}<div class="loopts">${v.options.map((o, i) => `<div class="loopt"><b>${L[i]}</b><span>${esc(o)}</span></div>`).join('')}</div><p class="say center">Spread your ten coins on your phone. Each coin on the right answer pays ${COIN}. Not sure? Spread them.</p><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Show the answer</button>`;
  const key = v.q; if (claimKey !== key) { claimKey = key; claimAt = Date.now(); import('../sfx.js').then(m => { [0, 1, 2].forEach(k => setTimeout(() => m.play('thud'), TIMES.settle + k * TIMES.step)); setTimeout(() => m.play('coins'), TIMES.settle + 3 * TIMES.step); }).catch(() => {}); }
  const el0 = Date.now() - claimAt, wrong = [0, 1, 2, 3].filter(i => i !== v.answer);
  const at = i => (i === v.answer ? TIMES.settle + 3 * TIMES.step : TIMES.settle + wrong.indexOf(i) * TIMES.step) - el0;
  const opts = `<div class="loopts rev">${v.options.map((o, i) => `<div class="loopt gcl ${i === v.answer ? 'gcright' : 'gcwrong'}" style="--gd:${at(i)}ms"><b>${L[i]}</b><span>${esc(o)}</span><em class="gccoins">🪙 ${v.totals[i]}</em></div>`).join('')}</div>`;
  const ev = (e, k) => `<div class="grev ${e.amount ? 'lode' : 'fools'}" style="animation-delay:${TIMES.settle + 3 * TIMES.step + 600 + k * 250 - el0}ms"><i>${e.amount ? (e.all ? '⛰️' : '🪙') : '🪨'}</i><i class="tface" data-face="${esc(e.name)}"></i><span>${e.none ? `<b>${esc(e.name)}</b> ${v.events.length > 6 ? 'no coins' : 'placed no coins'}` : `<b>${esc(e.name)}</b> ${v.events.length > 6 ? `${e.on} coin${e.on === 1 ? '' : 's'}` : `had ${e.on} coin${e.on === 1 ? '' : 's'} on it`}${e.all && e.amount && v.events.length < 7 ? ', all in' : ''} <em>${e.amount ? '+' + e.amount : '0'}</em>`}</span></div>`;
  const list = v.events.slice(0, 12);
  return `${head}<div data-owntime>${opts}<div class="grevents ${list.length > 6 ? 'many' : ''}">${list.map(ev).join('')}</div></div><button class="btn ghost" data-host="next">Finish</button>`;
}
// The gold pan, drawn (C054): a dark rim, river gravel, and flecks of gold that catch the light.
const PAN = '<div class="grpan" aria-hidden="true"><i class="grgravel"></i><i class="grfleck f1"></i><i class="grfleck f2"></i><i class="grfleck f3"></i><i class="grfleck f4"></i></div>';
let revKey = '', revAt = 0;
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Gold</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.claim) h = claimTv(v);
  else if (v.phase === 'over') h = `<h2 class="win">${esc(richest(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else {
    const shown = v.phase !== 'ask';
    const opts = `<div class="loopts ${shown ? 'rev' : ''}">${v.options.map((o, i) => `<div class="loopt ${shown && i === v.answer ? 'right' : ''} ${shown && i !== v.answer ? 'dim' : ''}" style="animation-delay:-2s"><b>${L[i]}</b><span>${esc(o)}</span></div>`).join('')}</div>`;
    let body = '';
    if (v.phase === 'ask') body = `<div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>`;
    if (v.phase === 'pan') body = `${PAN}<p class="tsrule"><b>${v.right.map(esc).join(', ')}: swirl your pan on your phone!</b><span class="clock">${v.left}</span></p>${v.bettors.length ? '<p class="say center">Everyone else: bet on who comes out richest.</p>' : ''}<div class="roster">${[...v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : p.opened ? ' …' : ''}</div>`), ...v.bettors.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">🎯 ${esc(p.name)}${p.done ? ' ✓' : ''}</div>`)].join('')}</div>`;
    if (v.phase === 'reveal') {
      const key = 'q' + v.n; if (revKey !== key) { revKey = key; revAt = Date.now(); import('../sfx.js').then(m => v.events.forEach((e, i) => setTimeout(() => m.play({ nugget: 'coins', lode: 'win', fools: 'groan', jump: 'swoosh-steal', share: 'coins', bet: 'pop', none: 'pop' }[e.kind]), 1500 + i * 1500))).catch(() => {}); }
      const el0 = Date.now() - revAt;
      const ev = (e, i) => `<div class="grev ${e.kind}" style="animation-delay:${1500 + i * 1500 - el0}ms"><i>${ICON[e.kind]}</i><i class="tface" data-face="${esc(e.kind === 'bet' ? e.rich[0] : e.name)}"></i><span>${line(e)}</span></div>`;
      const pages = pageOf(v.events.length);   // a full room: six at a time, so each line stays big
      body = !v.events.length ? '<p class="tsrule"><b>Nobody got it. No panning this time.</b></p>'
        : pages.length < 2 ? `<div class="grevents">${v.events.map(ev).join('')}</div>`
        : `<div class="rvpages">${pages.map(([a, b], p) => `<div class="grevents rvpage" style="--pin:${(p ? 1500 + a * 1500 - 500 : 0) - el0}ms;--pout:${p < pages.length - 1 ? 1500 + pages[p + 1][0] * 1500 - 500 - el0 + 'ms' : '9999s'}">${v.events.slice(a, b).map((e, k) => ev(e, a + k)).join('')}<p class="rvpgno">${p + 1} of ${pages.length}</p></div>`).join('')}</div>`;
    }
    h = `<p class="cat">Question ${v.n} of ${v.max} ${v.phase === 'ask' ? `<span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>` : ''}</p><div class="loq ${shown ? 'small' : ''}">${esc(v.q)}</div>${opts}${body}<button class="btn ghost" data-host="next">${v.phase === 'ask' ? 'Show the answer' : v.phase === 'pan' ? 'Show the finds' : v.n >= v.max ? 'Finish' : 'Next question'}</button>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel gr">${h}</div>${scores}</div>`;
}
// Placing the Last Claim's coins: tap an answer to put a coin on it; Start over; Lock in. The phone keeps the count
// itself until Lock in, so redraws don't lose it.
let stakeKey = '', stakeC = [0, 0, 0, 0];
function stakePhone(v, el, send, purse) {
  if (v.mine) { el.innerHTML = `${purse}<h2>Coins down</h2><p class="say">${v.mine.map((n, i) => `<b>${L[i]}</b> ${n}`).join(' · ')}</p><p class="muted">Watch the TV for the answer.</p>`; return; }
  if (stakeKey !== v.q) { stakeKey = v.q; stakeC = [0, 0, 0, 0]; }
  const left = COINS - stakeC.reduce((a, b) => a + b, 0);
  el.innerHTML = `${purse}<p class="tq small">${esc(v.q)}</p><p class="say">🪙 <b>${left}</b> of ${COINS} coins left. Each one on the right answer pays ${COIN}.</p><div class="opts">${v.options.map((o, i) => `<button class="opt gcopt ${stakeC[i] ? 'gcon' : ''}" data-c="${i}" ${left ? '' : 'disabled'}><b>${L[i]}</b> ${esc(o)}<em class="gcn">${stakeC[i] || ''}</em></button>`).join('')}</div><div class="row"><button class="btn ghost" data-clear ${left === COINS ? 'disabled' : ''}>Start over</button><button class="btn" data-lock ${left === COINS ? 'disabled' : ''}>Lock in</button></div>`;
  el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => { if (stakeC.reduce((a, c) => a + c, 0) < COINS) { stakeC[+b.dataset.c]++; stakePhone(v, el, send, purse); } }));
  el.querySelector('[data-clear]').onclick = () => { stakeC = [0, 0, 0, 0]; stakePhone(v, el, send, purse); };
  el.querySelector('[data-lock]').onclick = () => send({ type: 'stake', coins: stakeC.slice() });
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You are the richest! 💰') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} gold.</p>`; return; }
  const purse = `<p class="muted">💰 ${v.score.toLocaleString()} gold</p>`;
  if (v.phase === 'stake') return stakePhone(v, el, send, purse);
  if (v.phase === 'drop') { el.innerHTML = !v.settled ? `${purse}<h2>Watch the TV…</h2><p class="say">${v.mine ? `Your coins: ${v.mine.map((n, i) => `${L[i]} ${n}`).join(' · ')}` : 'You placed no coins.'}</p>` : `${purse}<p class="muted">It was ${esc(v.answer)}.</p><h2 class="${v.delta > 0 ? 'win' : 'lose'}">${v.delta > 0 ? '+' + v.delta.toLocaleString() : 'No gold this time'}</h2>${v.mine ? `<p class="say">${v.on} of your coins were on it.</p>` : ''}`; return; }
  if (v.phase === 'ask') {
    el.innerHTML = `${purse}<p class="tq small">${esc(v.q)}</p><div class="opts">${v.options.map((o, i) => `<button class="opt ${v.pick === i ? 'on' : ''}" data-i="${i}" ${v.pick !== null ? 'disabled' : ''}><b>${L[i]}</b> ${esc(o)}</button>`).join('')}</div>${v.pick !== null ? '<p class="say center">Locked in.</p>' : '<p class="muted">Get it right to pan for gold.</p>'}`;
    el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => send({ type: 'pick', i: +b.dataset.i })));
    return;
  }
  if (v.phase === 'pan') {
    if (!v.right) {
      const b = v.bet;
      if (!b) { el.innerHTML = `${purse}<h2 class="lose">Wrong</h2><p class="say">It was ${esc(v.answer)}. No pan for you. Hope nobody jumps your claim…</p>`; return; }
      if (b.mine) { el.innerHTML = `${purse}<h2>🎯 Your bet: ${esc(b.mine)}</h2><p class="say">+${b.prize} if they come out of the pan richest. Watch the TV!</p>`; return; }
      // C157: a side bet so nobody sits out the pan (rule 22)
      el.innerHTML = `${purse}<p class="muted">Wrong: it was ${esc(v.answer)}.</p><h2>Side bet: who comes out of the pan richest?</h2><p class="muted">Right guess: +${b.prize}</p><div class="opts${b.options.length > 5 ? ' grbets' : ''}">${b.options.map(o => `<button class="opt" data-b="${esc(o.pid)}">${esc(o.name)} · ${o.gold.toLocaleString()}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-b]').forEach(x => (x.onclick = () => send({ type: 'bet', pid: x.dataset.b })));
      return;
    }
    if (v.canPan) { el.innerHTML = `${purse}<h2 class="win">Right! Pan for gold</h2><p class="muted">It turns up right here: a nugget, the mother lode, fool's gold, a claim to jump or a seam to share.</p><button class="grpanbtn" data-pan>${PAN}<span>Swirl the pan</span></button>`; el.querySelector('[data-pan]').onclick = () => send({ type: 'pan' }); return; }
    const c = v.find, what = { nugget: `A nugget! +${c.amount}`, lode: `The mother lode! +${c.amount}`, fools: 'Fool\'s gold! You lose 15% of your gold.', jump: `A claim to jump! Take ${c.amount} gold from someone.`, share: `A rich seam! You and a partner get +${c.amount} each.` }[c.kind];
    if (v.targets) {
      el.innerHTML = `${purse}<h2 class="win">${ICON[c.kind]} ${what}</h2><p class="muted">${c.kind === 'jump' ? 'Whose claim do you jump?' : 'Who shares the seam?'}</p><div class="opts">${v.targets.map(t => `<button class="opt" data-t="${esc(t.pid)}">${esc(t.name)} · ${t.gold.toLocaleString()}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => send({ type: 'target', pid: b.dataset.t })));
      return;
    }
    // What the pan turned up, big, and what happens next (Tom, 6 Dec): it shows here; the gold moves when everyone's
    // finds are shown on the TV.
    el.innerHTML = `${purse}<p class="muted center">Your pan turned up…</p><div class="grfound ${c.kind === 'fools' ? 'bad' : ''}" data-pop="grf${v.n ?? ''}">${ICON[c.kind]}</div><h2 class="center ${c.kind === 'fools' ? 'lose' : 'win'}">${what}</h2><p class="say center">${c.target ? `You chose ${esc(c.target)}. ` : ''}It counts when everyone's finds show on the TV. Watch up there!</p>`;
    return;
  }
  if (!v.settled) { el.innerHTML = `${purse}<h2>Watch the TV…</h2>`; return; }
  el.innerHTML = `${purse}<h2 class="${v.delta > 0 ? 'win' : v.delta < 0 ? 'lose' : ''}">${v.delta > 0 ? '+' + v.delta.toLocaleString() : v.delta < 0 ? '−' + Math.abs(v.delta).toLocaleString() : 'No change'}</h2>${v.robbed.length ? `<p class="say">${v.robbed.map(r => `${esc(r.by)} ${r.kind === 'jump' ? 'jumped your claim' : 'shared a seam with you'}`).join('. ')}!</p>` : ''}${v.betWon !== undefined ? `<p class="say ${v.betWon ? 'win' : ''}">🎯 ${v.betWon ? 'Your side bet came in!' : 'Your side bet missed.'}</p>` : ''}<p class="muted">The answer was ${esc(v.answer)}.</p>`;
}

// Answers one at a time on the TV (js/callouts.js): each pick, then right (a pan to swirl) or wrong.
export function callouts(v) {
  if (v.phase !== 'pan' || !v.picks) return null;
  const L = 'ABCD';
  return v.picks.map(p => ({ who: p.name, text: typeof p.i === 'number' ? `${L[p.i]}: ${v.options[p.i]}` : 'No answer', ok: p.i === v.answer, res: p.i === v.answer ? '✓ Pans for gold' : '✕ Wrong' }));
}

// The audience answers along (5 Dec, review item 31) and keeps its own count of right answers. No panning for them.
const L4 = ['A', 'B', 'C', 'D'];
export function audienceView(s, pid) { return s.q && ['ask', 'pan', 'reveal', 'stake', 'drop'].includes(s.phase) ? audQuiz(s, 'g' + s.n, pid, s.q.q, s.q.options.map((o, i) => `${L4[i]} ${o}`), s.phase === 'ask' || s.phase === 'stake') : null; }
export function audienceAct(s, pid, a) { if ((s.phase === 'ask' || s.phase === 'stake') && a?.type === 'aud' && s.q?.options[Number(a.pick)] !== undefined) audPick(s, 'g' + s.n, pid, Number(a.pick)); }
export function audienceTv(s) { return s.phase === 'ask' ? `Audience: play along on your phones${audCount(s, 'g' + s.n) ? ` (${audCount(s, 'g' + s.n)} in)` : ''}` : s.phase === 'pan' || s.phase === 'reveal' ? audQuizLine(s, 'g' + s.n) : ''; }

// The highlight reel (js/reel.js): the most lost to fool's gold, the biggest claim jump, and the biggest find.
export function reelPicks(s) { return s.reel || []; }
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'fools' ? quote({ kick: 'All that glitters', text: `Lost ${x.n.toLocaleString()} gold`, by: [N(x.pid)], byLine: 'Fool’s gold for', foot: 'It was so shiny' })
    : x.kind === 'jump' ? quote({ kick: 'The claim jumper', text: `Took ${x.n.toLocaleString()} gold`, by: [N(x.pid)], byLine: 'Grabbed by', crowd: x.to ? [N(x.to)] : [], mood: 'sad', foot: x.to ? `Right out of ${N(x.to)}’s pan` : '' })
    : quote({ kick: x.kind === 'lode' ? 'The mother lode' : 'The biggest nugget', text: `${x.n.toLocaleString()} gold`, by: [N(x.pid)], byLine: 'Found by', end: 'cheer' }));
}
