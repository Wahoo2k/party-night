// Real or Rubbish: a statement appears. True or false? Everyone answers at once. Right answers in a row build a streak
// that multiplies the points (x2, then x3), and one wrong answer resets it.
import { seat } from './seat.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { esc } from '../ui.js';
import { knock } from '../knock.js';
import { quote } from '../reel.js';
import { winnerLine } from './say.js';
import { twDone, twInit, twRound, twAct, twFrozen, twSettle, twSayAsk, twSayReveal, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, twFrozenLeft } from '../twists.js';
import { STATEMENTS } from './fib-bank.js';
import { pick2 } from '../pick2.js';

export const WIPE_TO = ['ask'];   // this step opens a new round: the curtain may close here (roundWipe in js/tv.js)
export const meta = {
  id: 'fib',
  name: 'Real or Rubbish',
  min: 1,
  max: 20,
  blurb: 'True or false? Everyone answers at once. Keep a streak going for double and triple points. Twists let you double down or steal from a rival.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

export const TIMES = { ask: 14000, settle: 3600, after: 5500 };
export const multOf = streak => Math.min(3, Math.max(1, streak));
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  let deck = (prev?.deck || []).slice();
  const max = opts.short ? 6 : opts.long ? 15 : 10;
  if (deck.length < max) deck = shuffle(STATEMENTS.map((_, i) => i), rnd);
  const s = {
    game: 'fib', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])), streak: Object.fromEntries(players.map(p => [p.pid, 0])),
    deck, max, n: 0, q: null, picks: {}, result: null, settled: false, settleAt: 0, phase: 'ask', deadline: 0,
  };
  twInit(s, opts, rnd, max, 100, { jam: { name: 'Fog', icon: '🌫️', verb: 'fogged', look: 'fog', what: 'Their statement is fogged over for a few seconds.' } });
  ask(s, Date.now());
  return s;
}
function ask(s, now) {
  s.n++; s.q = s.deck.shift(); s.picks = {}; s.pickLeft = {}; s.result = null; s.settled = false;
  s.phase = 'ask'; s.round++; s.deadline = now + TIMES.ask;
  twRound(s, s.n, now);
}
function reveal(s, now) {
  audMark(s, 'f' + s.n, STATEMENTS[s.q][1] ? 0 : 1);
  const truth = STATEMENTS[s.q][1], before = { ...s.scores }, was = { ...s.streak }, got = {};
  s.players.forEach(({ pid }) => {
    // Speed bonus (3 Dec, from Last One Standing): a right answer earns up to half again, more the sooner it came in.
    if (s.picks[pid] === truth) { s.streak[pid]++; (s.rightN ||= {})[pid] = (s.rightN[pid] || 0) + 1; (s.best ||= {})[pid] = Math.max(s.best[pid] || 0, s.streak[pid]); const base = 100 * multOf(s.streak[pid]); got[pid] = base + Math.round((base * 0.5 * ((s.pickLeft || {})[pid] || 0)) / 10) * 10; s.scores[pid] += got[pid]; } else { s.streak[pid] = 0; got[pid] = 0; }
  });
  const extra = twSettle(s, Object.fromEntries(s.players.map(({ pid }) => [pid, { right: got[pid] > 0, pts: got[pid] }])));
  s.players.forEach(({ pid }) => (got[pid] += extra[pid]));
  { const said = s.players.map(p => p.pid).filter(p => s.picks[p] !== undefined); (s.reel ||= []).push({ q: s.q, wrong: said.filter(p => s.picks[p] !== truth), right: said.filter(p => s.picks[p] === truth) }); }   // for the highlight reel
  s.result = { before, was, got, picks: { ...s.picks } };
  s.settled = false; s.drum = false; s.settleAt = now + TIMES.settle;
  s.phase = 'reveal'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
export function act(s, pid, a, now = Date.now()) {
  if (s.phase === 'ask' && twAct(s, pid, a, s.picks[pid] !== undefined, now)) return s;
  if (twFrozen(s, pid, now)) return s;
  if (!a || s.phase !== 'ask' || a.type !== 'pick' || typeof a.v !== 'boolean' || !s.players.some(p => p.pid === pid) || s.picks[pid] !== undefined) return s;
  twDone(s, pid); s.picks[pid] = a.v; (s.pickLeft ||= {})[pid] = Math.min(1, Math.max(0, (s.deadline || now) - now) / TIMES.ask);   // for the speed bonus
  if (s.players.every(p => s.picks[p.pid] !== undefined)) reveal(s, now);
  return s;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'ask') reveal(s, now);
  else if (s.phase === 'reveal') { if (s.n >= s.max) { s.phase = 'over'; s.round++; s.deadline = 0; } else ask(s, now); }
  return s;
}
export function tick(s, now = Date.now()) {
  // The first statement is read when it comes up, after the welcome and the countdown (the clock, and so this tick, wait
  // for those). It used to follow the welcome while the TV still said "First statement coming up" (24 Dec).
  if (s.phase === 'ask' && s.n === 1 && !s.read) { s.read = true; s.lastEvent = 'read'; s.eventId = (s.eventId || 0) + 1; return s; }
  // The reveal in order (review 7 Dec): the answer cards, then a drumroll, then the verdict with the host's line. The
  // shared shell moves settleAt later by the time the cards take, so the drumroll starts as the cards finish.
  if (s.phase === 'reveal' && !s.settled && now >= s.settleAt) {
    s.settled = true; s.verdictAt = now; s.lastEvent = 'settle'; s.eventId = (s.eventId || 0) + 1;
    // 19 Dec review: a long verdict (fact plus a twist line) was cut by the next statement. Stay until it is said.
    s.deadline = Math.max(s.deadline, now + 1600 + String(verdictLine(s) || '').length * 82);
    return s;
  }
  if (s.phase === 'reveal' && !s.settled && !s.drum && now >= s.settleAt - TIMES.settle) { s.drum = true; s.lastEvent = 'drum'; s.eventId = (s.eventId || 0) + 1; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

// When the verdict has landed on the statement, ms after it is settled: only then do the tiles, names and points answer.
const landAt = truth => (truth ? 420 : 700);
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'ask') {
    const lead = s.n === 1 ? 'Welcome to Real or Rubbish! True or false? Keep getting them right to build a streak.' : twSayAsk(s) ? twSayAsk(s) : s.n === s.max ? 'Last one. Streaks still count.' : say(['Next one.', 'Try this.', 'How about this one?', 'Here we go.', 'True or false?'], s.n);
    return s.n === 1 ? lead : `${lead} ${STATEMENTS[s.q][0]}`;   // the first one is read by cueEvent 'read'
  }
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
// The verdict is said when the tiles turn (cueEvent 'settle'), not when the reveal starts.
function verdictLine(s) {
  const [, truth, note] = STATEMENTS[s.q], got = Object.values(s.result.got), right = got.filter(x => x > 0).length;
  const verdict = truth ? say(['Fact!', 'True!', 'That is a fact.'], s.n) : say(['Fib!', 'False!', 'Nope. A fib.'], s.n);
  return `${verdict} ${note}${twSayReveal(s) ? ' ' + twSayReveal(s) : ''}${got.length > 2 && !right ? ' Nobody got that one.' : got.length > 2 && right === got.length ? ' Too easy.' : ''}`;
}
export function cueEvent(s) {
  if (s.phase === 'ask' && s.lastEvent === 'read' && s.n === 1) return { id: s.eventId, say: STATEMENTS[s.q][0] };
  if (s.phase !== 'reveal' || !s.eventId) return null;
  if (s.lastEvent === 'drum' && !s.settled) return { id: s.eventId, sound: 'drumroll' };
  if (s.lastEvent === 'settle' && s.settled) return { id: s.eventId, say: verdictLine(s) };
  return null;
}
export function cue(s) {
  if (s.phase === 'ask') return s.n === 1 ? { sound: 'fanfare', wait: 1500, title: 'Real or Rubbish', sub: 'True or false?' } : s.tw?.double && s.n !== s.max ? { sound: 'twist', wait: 700 } : s.n === s.max ? { sound: 'sting-show', wait: 1200, title: 'Last One', sub: 'Streaks still count' } : { sound: 'vote', wait: 300 };
  if (s.phase === 'reveal') return null;   // the drumroll and the verdict come after the answer cards (cueEvent)
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'ask' || v.pick !== null) return null;
  const t = twBot(v.tw, rnd); if (t) return t;
  if (v.tw?.frozenMs > 0) return null;
  return { type: 'pick', v: rnd() < 0.68 ? v.hint : !v.hint };
}

export function tvView(s, now = Date.now()) {
  const held = s.phase === 'reveal' && !s.settled;
  const sc = held ? s.result.before : s.scores, st = held ? s.result.was : s.streak;
  const v = { phase: s.phase, n: s.n, max: s.max, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })) };
  const by = s.phase === 'reveal' ? s.result.before : sc; v.scores.sort((a, b) => by[b.pid] - by[a.pid]);   // the chips keep their places until the next statement: moving first gave the answer away
  // One player alone: their own tally on the end screen (no podium for one).
  if (s.phase === 'over' && s.players.length === 1) { const pid = s.players[0].pid; v.solo = { right: s.rightN?.[pid] || 0, of: s.max, best: s.best?.[pid] || 0 }; }
  if (s.phase !== 'over') { v.tw = twTv(s, now); v.text = STATEMENTS[s.q][0]; v.players = s.players.map(p => ({ name: p.name, done: s.picks[p.pid] !== undefined, streak: st[p.pid] })); }
  if (s.phase === 'reveal') {
    const r = s.result; v.truth = STATEMENTS[s.q][1]; v.note = STATEMENTS[s.q][2]; v.settled = !!s.settled;
    if (v.settled && s.verdictAt) v.busyUntil = s.verdictAt + landAt(v.truth);   // the points and the phones wait for the crusher or the stamp (js/tv.js holdScores)
    const side = val => s.players.filter(p => r.picks[p.pid] === val).map(p => ({ name: p.name, got: r.got[p.pid], streak: s.streak[p.pid], broke: r.was[p.pid] >= 3 && !(r.got[p.pid] > 0) ? r.was[p.pid] : 0 }));
    v.yes = side(true); v.no = side(false); v.none = s.players.filter(p => r.picks[p.pid] === undefined).map(p => p.name);
  }
  return v;
}
export function phoneView(s, pid, now = Date.now()) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, n: s.n, max: s.max, score: s.scores[pid], streak: s.streak[pid] };
  if (s.phase === 'ask' || s.phase === 'reveal') v.tw = twPhone(s, pid, now, s.picks[pid] !== undefined);
  if (s.phase === 'ask') { v.text = STATEMENTS[s.q][0]; v.pick = s.picks[pid] ?? null; v.worth = 100 * multOf(s.streak[pid] + 1) * (s.tw?.double ? 2 : 1); if (String(pid).startsWith('bot-')) v.hint = STATEMENTS[s.q][1]; }
  if (s.phase === 'reveal') {
    v.settled = !!s.settled; v.pick = s.result.picks[pid] ?? null;
    if (!s.settled) { v.score = s.result.before[pid]; v.streak = s.result.was[pid]; } else { v.truth = STATEMENTS[s.q][1]; v.note = STATEMENTS[s.q][2]; v.got = s.result.got[pid]; v.lost = s.result.was[pid] >= 2 && !(v.got > 0); }
  }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); v.solo = s.players.length === 1 ? { right: s.rightN?.[pid] || 0, of: s.max, best: s.best?.[pid] || 0 } : null; }
  return v;
}

// What to do now (review 7 Dec): once you've answered, the side bet still has a button, which made the bar say "Your move".
// One player: the end screen is the shared "your score" page, so the game's own tally (how many right, best streak)
// comes up first as an end beat (review 7 Dec: the solo end screen was a bare number).
export function endBeat(v) {
  if (v.phase !== 'over' || !v.solo) return null;
  return { title: 'Your game', ms: 5000, html: `<div class="fbsolo"><b>${v.solo.right} of ${v.solo.of}</b><span>right</span><em>Best streak ${v.solo.best}</em></div>` };
}
export function phoneHelp(v) {
  if (v.phase !== 'ask' || v.pick === null || v.pick === undefined) return null;
  const bet = v.tw && !v.tw.used && v.tw.open && v.tw.bet > 0 && v.tw.targets?.length > 1;
  return bet ? { wait: true, calm: true, now: 'Answer locked. While you wait, you can bet on who tops the round.' } : { wait: true, now: 'Answer locked. Watch the TV.' };
}

// ---------- renderers ----------
// The verdict happens to the statement itself (22 Dec, Tom, after Bracket Battle's glove). Rubbish: two steel jaws crush it
// into a bale that drops away, and its place keeps the words struck out with FIB! over them. Real: a gold stamp comes down
// on it and leaves FACT! behind. This took over from the FACT!/FIB! that landed on the tile. Styles: css/knock.css.
const verdictHtml = (text, truth, el0) => `<div class="fbqw ${truth ? 'fact' : 'fib'}" style="--at:${-el0}ms">${truth ? '' : `<div class="fbq fbslot"><s>${text}</s></div>`}<div class="fbq">${text}</div>${truth ? '<i class="fbseal"></i><i class="fbtool"></i>' : '<i class="fbbale"></i><i class="fbjaw l"></i><i class="fbjaw r"></i><div class="fbfib"><div class="fbverdict no">FIB!</div></div>'}</div>`;
let revKey = '', revAt = 0;
const fire = n => (n >= 2 ? `<i class="fbfire">🔥×${multOf(n + 1)}</i>` : '');
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'over' && v.solo) h = `<h2 class="win">${v.scores[0].score.toLocaleString()} points</h2><p class="say">${v.solo.right} of ${v.solo.of} right · best streak ${v.solo.best}</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else {
    // The tiles give their verdict once the answer cards have been read and the drumroll has played (v.settled), never
    // under the cards (review 7 Dec: the stamp and its sounds came 1.9 s in, under the cards, and could show the answer
    // early). Then FACT! or FIB! lands, big.
    const rev = v.phase === 'reveal', done = rev && v.settled, key = 'q' + v.n;
    if (v.phase === 'ask') knock('jaw', 'bale', 'seal', 'stamp');
    if (done && revKey !== key) {
      revKey = key; revAt = Date.now();
      if (!v.truth && v.yes?.length) document.dispatchEvent(new CustomEvent('cc-shout', { detail: { name: 'crowd-fib', at: 640 } }));   // a fib that fooled someone
      import('../sfx.js').then(m => { setTimeout(() => m.play(v.truth ? 'stamp' : 'noise-crash'), v.truth ? 400 : 560); const right = v.truth ? v.yes : v.no; setTimeout(() => m.play(right.length ? (right.some(p => p.streak >= 3) ? 'cheer' : 'points') : 'buzzer'), 1100); }).catch(() => {});
    }
    const el0 = done ? Date.now() - revAt : 0, K = done ? landAt(v.truth) - el0 : 0;   // a redraw part-way through carries on where it was
    const names = (list, right) => list.map((p, i) => `<span class="${right ? 'ok' : 'bad'}" style="animation:none">${esc(p.name)}${right && p.streak >= 2 ? ` <i style="animation:sline .3s ${K}ms both">🔥${p.streak}</i>` : ''}${!right && p.broke ? ` <i style="animation:sline .3s ${K}ms both">💔${p.broke}</i>` : ''}${right ? `<b style="animation-delay:${K + 200 + i * 120}ms">+${p.got}</b>` : p.got < 0 ? `<b class="neg" style="animation-delay:${K + 200}ms">${p.got}</b>` : '<b style="visibility:hidden">+100</b>'}</span>`).join('');
    // Both sides get the same room for a number from the start, so the width of a name doesn't give the answer away.
    // During the drumroll the names sit on the side they picked, plain; at the stamp they turn right or wrong.
    const picked = list => list.map((p, i) => `<span style="animation-delay:${150 + i * 90}ms">${esc(p.name)}<b style="visibility:hidden">+100</b></span>`).join('');
    const tile = val => `<div class="fbtile ${val ? 'yes' : 'no'} ${done ? (v.truth === val ? 'right' : 'wrong') : ''}" style="--at:${K}ms"><h3>${val ? 'TRUE' : 'FALSE'}</h3>${rev ? `<div class="fbnames">${done ? names(val ? v.yes : v.no, v.truth === val) : picked(val ? v.yes : v.no)}</div>` : ''}</div>`;
    // Before the host has finished the directions the statement stays hidden (Tom's flag 185, 17 Dec).
    const text = v._listen ? '<span class="fbsoon">First statement coming up…</span>' : esc(v.text);
    h = `<p class="cat">Statement ${v.n} of ${v.max} ${!rev ? `<span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>` : ''}</p>${!done ? `<div class="fbq">${text}</div>` : verdictHtml(text, v.truth, el0)}
      <div class="fbtiles ${rev ? 'rev' : ''}">${tile(true)}${tile(false)}</div>${twTvHtml(v.tw, rev && v.settled)}
      <div class="fbfoot">${done ? `<p class="fbnote" style="animation-delay:${K + 500}ms">${esc(v.note)}</p>` : rev ? '' : `<div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}${fire(p.streak)}</div>`).join('')}</div>`}</div>
      <button class="btn ghost" data-host="next">${rev ? (v.n >= v.max ? 'Finish' : 'Next') : 'Show the answer'}</button>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel fb">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over' && v.solo) { el.innerHTML = `<h2 class="win">${v.score.toLocaleString()} points</h2><p class="say">${v.solo.right} of ${v.solo.of} right · best streak ${v.solo.best}</p>`; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  const streak = v.streak >= 1 ? `<p class="muted">🔥 ${v.streak} in a row</p>` : '';
  if (v.phase === 'ask') {
    const iced = twFrozenLeft(v.tw) > 0;
    el.innerHTML = `${streak}<p class="tq small">${v._listen ? 'First statement coming up…' : esc(v.text)}</p>${twPhoneHtml(v.tw)}${v.pick === null ? `${pick2([{ d: 'data-v="1"', pic: 'diamond', t: 'TRUE', tone: 'good', off: iced }, { d: 'data-v="0"', pic: 'bin', t: 'FALSE', tone: 'bad', off: iced }])}<p class="muted">Worth ${v.worth}, more if you're quick. One tap, no changing.</p>` : `<h2>You said ${v.pick ? 'TRUE' : 'FALSE'}</h2>`}`;
    el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => send({ type: 'pick', v: b.dataset.v === '1' })));
    twBind(el, send, () => renderPhone(v, el, send));
    return;
  }
  if (!v.settled) { el.innerHTML = `${streak}<h2>Watch the TV…</h2><p class="say">${v.pick === null ? 'You did not answer in time.' : `You said ${v.pick ? 'TRUE' : 'FALSE'}.`}</p>`; return; }
  el.innerHTML = `${streak}<h2 class="${v.got > 0 ? 'win' : 'lose'}">${v.got > 0 ? `Right! +${v.got}` : v.got < 0 ? `Ouch. ${v.got}` : v.lost ? 'Wrong. Streak gone!' : v.pick === null ? 'Too slow' : 'Wrong'}</h2><p class="say"><b>${v.truth ? 'Fact.' : 'Fib!'}</b> ${esc(v.note)}</p>${(v.tw?.mine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<p class="muted">${v.score.toLocaleString()} points</p>`;
}

// The audience answers along and keeps its own count of right answers.
export function audienceView(s, pid) { return s.phase === 'ask' || s.phase === 'reveal' ? audQuiz(s, 'f' + s.n, pid, STATEMENTS[s.q][0], ['True', 'False'], s.phase === 'ask') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'ask' && a?.type === 'aud' && (a.pick === '0' || a.pick === '1')) audPick(s, 'f' + s.n, pid, a.pick); }
export function audienceTv(s) { return s.phase === 'reveal' ? audQuizLine(s, 'f' + s.n) : s.phase === 'ask' ? `Audience: play along on your phones${audCount(s, 'f' + s.n) ? ` (${audCount(s, 'f' + s.n)} in)` : ''}` : ''; }

// No answer cards (Tom's flag 187, 17 Dec: "don't have the cards pop up, just use the final true false that gets
// stamped"). The reveal is the two tiles: everyone's name goes onto the side they picked during the drumroll, then the
// verdict is stamped across the tiles and the points land. (The cards, 8 Dec C082, told the answer before the stamp.)

// The highlight reel (js/reel.js): someone who stood alone and was right, then the statement that fooled the most people.
export function reelPicks(s) {
  const log = s.reel || [], worst = [...log].filter(x => x.wrong.length >= 2).sort((a, b) => b.wrong.length - a.wrong.length || a.right.length - b.right.length), top = worst.find(x => !x.right.length) || worst[0];
  const solo = log.filter(x => x !== top && x.right.length === 1 && x.wrong.length >= 2).sort((a, b) => b.wrong.length - a.wrong.length)[0];
  return [...(solo ? [{ kind: 'solo', ...solo }] : []), ...(top ? [{ kind: 'fooled', ...top }] : [])];
}
export function reel(s) {
  const N = p => (s.players.find(q => q.pid === p) || {}).name || 'Someone';
  return reelPicks(s).map(m => { const [text, truth, note] = STATEMENTS[m.q], is = truth ? 'FACT!' : 'FIB!';
    return m.kind === 'solo'
      ? quote({ kick: `${N(m.right[0])} against everybody`, text, by: [N(m.right[0])], byLine: `${is} Only one knew:`, crowd: m.wrong.map(N), mood: 'sad', foot: note, tone: truth ? 'true' : 'false', end: 'cheer', ms: 5400 })
      : quote({ kick: m.right.length ? 'This one fooled the most people' : 'This one fooled everybody', text, mid: is, crowd: m.wrong.map(N), mood: 'sad', foot: note, tone: truth ? 'true' : 'false', end: 'crowd-ooh', ms: 5400 }); });
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'ask';
export function addPlayer(s, p) { if (seat(s, p)) s.streak[p.pid] = 0; }
