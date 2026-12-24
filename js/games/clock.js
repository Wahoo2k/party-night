// Inner Clock: the TV names a time ("stop at 9 seconds"). A clock starts, then vanishes after three seconds. Count in
// your head and tap STOP as close to the target as you can. Some rounds hide the clock from the start, and some
// show a decoy clock that runs at the wrong speed. Stop times are measured on the TV, so every phone is judged alike.
import { seat } from './seat.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { slowmoHtml } from '../reveal.js';
import { line, deal, winnerLine, topNames } from './say.js';
import { twInit, twRound, twAct, twClose, twSettle, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, DOWN_ONLY } from '../twists.js';

export const REV = '2026-12-22-down';   // Double down before GO; was '2026-12-08': the phone reads new view fields (what to do now, results)

export const meta = {
  id: 'clock',
  name: 'Inner Clock',
  min: 1,
  max: 20,
  blurb: 'Stop a hidden clock at exactly the right moment. Count in your head. Don\'t trust the decoy.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

export const PAY = [300, 200, 100], TAKING_PART = 50, SPOT_ON = 200, SPOT_MS = 100, SHOWN_MS = 3000;
export const CLOSE_MS = 500, TIMES = { ready: 8000, firstReady: 11000, settle: 2600, after: 6500 };
export const TWISTS = {
  plain: { name: 'Count It Out', how: 'The clock vanishes after three seconds. Keep counting in your head.' },
  blind: { name: 'Blind', how: 'No clock at all this time. Start counting on GO.' },
  decoy: { name: 'Decoy Clock', how: 'The clock stays on screen, but it is lying. Trust your own count.' },
};
// [twist, shortest target, longest target] for each round, in seconds.
const PLAN = [['plain', 5, 8], ['plain', 9, 13], ['decoy', 8, 12], ['blind', 6, 10], ['decoy', 12, 17], ['plain', 15, 20]];

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  // Short by default on the Quick shelf (C090, 8 Dec): four rounds; Long plays all six.
  const plan = opts.long ? PLAN : [PLAN[0], PLAN[2], PLAN[3], PLAN[5]];
  const s = {
    game: 'clock', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    rounds: plan.map(([twist, lo, hi]) => ({ twist, target: lo + Math.floor(rnd() * (hi - lo + 1)), speed: twist === 'decoy' ? (rnd() < 0.5 ? 0.7 : 1.4) : 1 })),
    i: 0, stops: {}, goAt: 0, result: null, settled: false, settleAt: 0, phase: 'ready', deadline: Date.now() + TIMES.firstReady,   // 19 Dec review: the welcome ran 2.5 s into the first clock
  };
  // Double down, called before GO (Tom, 22 Dec): get within half a second and the round's points double. The loss doubles
  // too in the last round, like its points, so saving it for the end is a choice and not a rule.
  twInit(s, opts, rnd, s.rounds.length, UNIT, { ...DOWN_ONLY, downs: opts.long ? 2 : 1, bar: 'get within half a second' });
  openTwists(s, Date.now());
  return s;
}
const UNIT = 100;
function openTwists(s, now) { twRound(s, s.i + 1, now); if (s.tw) s.tw.unit = UNIT * (last(s) ? 2 : 1); }
const cur = s => s.rounds[s.i];
const last = s => s.i === s.rounds.length - 1;
function toReady(s, now) { s.stops = {}; s.result = null; s.settled = false; s.phase = 'ready'; s.round++; s.deadline = now + TIMES.ready; openTwists(s, now); }
// The round ends 6 s after the target (review 7 Dec: it waited for twice the target plus 4 s, so one player who never
// tapped held everyone for up to 24 s).
const LATE_MS = 6000, LAST_ONE_MS = 4000;
function toRun(s, now) { twClose(s); s.phase = 'run'; s.round++; s.goAt = now; s.deadline = now + cur(s).target * 1000 + LATE_MS; }
// Who came where. off = how far from the target, in ms (negative is early). The last round pays double.
export function standings(s) {
  const target = cur(s).target * 1000, k = last(s) ? 2 : 1;
  const rows = s.players.map(p => ({ pid: p.pid, ms: s.stops[p.pid] ?? null, off: s.stops[p.pid] === undefined ? null : s.stops[p.pid] - target })).sort((a, b) => (a.off === null ? 1e12 : Math.abs(a.off)) - (b.off === null ? 1e12 : Math.abs(b.off)));
  let rank = -1, prev = null;
  rows.forEach((r, i) => {
    if (r.off === null) { r.rank = null; r.pts = 0; r.spot = false; return; }
    const d = Math.abs(r.off); if (d !== prev) { rank = i; prev = d; }
    r.rank = rank; r.spot = d <= SPOT_MS; r.pts = k * ((PAY[rank] ?? TAKING_PART) + (r.spot ? SPOT_ON : 0));
  });
  return rows;
}
function result(s, now) {
  const before = { ...s.scores }, rows = standings(s);
  rows.forEach(r => (s.scores[r.pid] += r.pts));
  twSettle(s, Object.fromEntries(rows.map(r => [r.pid, { right: r.off !== null && Math.abs(r.off) <= CLOSE_MS, pts: r.pts }])));
  s.result = { rows, before };
  { const in_ = rows.filter(r => r.off !== null); if (in_.length > 1) (s.reel ||= []).push({ target: cur(s).target, best: [in_[0].pid, in_[0].ms], worst: [in_.at(-1).pid, in_.at(-1).ms] }); }   // for the highlight reel
  s.settled = false; s.settleAt = now + TIMES.settle;
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + (s.tw?.events.length ? 3000 : TIMES.after);   // a Double down's outcome is announced meanwhile, with the clock stopped
}
export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'twist') { if (s.phase === 'ready') twAct(s, pid, a, false, now); return s; }
  if (!a || s.phase !== 'run' || a.type !== 'stop' || !s.players.some(p => p.pid === pid) || s.stops[pid] !== undefined) return s;
  // A bot's stop lands on the host's once-a-second check, which gave several bots the very same perfect time. A bot's
  // time is nudged by up to 0.7 seconds either way so it reads like a person's.
  s.stops[pid] = Math.max(0, now - s.goAt + (String(pid).startsWith('bot-') && typeof a.jit !== 'number' ? Math.round((Math.random() - 0.5) * 1400) : 0));
  if (s.players.every(p => s.stops[p.pid] !== undefined)) result(s, now);
  // Everyone but one has stopped: the last one gets 4 s more, but never less than a moment past the target.
  else if (s.players.length > 2 && s.players.filter(p => s.stops[p.pid] === undefined).length === 1) s.deadline = Math.min(s.deadline, Math.max(now + LAST_ONE_MS, s.goAt + cur(s).target * 1000 + 2000));
  return s;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') toRun(s, now);
  else if (s.phase === 'run') result(s, now);
  else if (s.phase === 'result') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.i++; toReady(s, now); } }
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);

const CLOSE = ['So close.', 'Not quite!', 'Not quite.', 'Good try.'];   // nobody spot on
const SECS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
export function narration(s) {
  const r = cur(s);
  // Lines said every round come from the shared pools, which only deal wordings that have a clip (review 7 Dec: five
  // of this game's own lines had none, so those moments were silent).
  if (s.phase === 'ready') return `${s.i === 0 ? 'Welcome to Inner Clock! Stop the clock at exactly the right moment. It will not stay on screen for long.' : last(s) ? 'Final round. Double points!' : r.twist === 'blind' ? 'Blind round. No clock at all.' : r.twist === 'decoy' ? 'Decoy round. The clock on screen is lying.' : line('next')} Stop at ${SECS[r.target] || r.target} seconds.`;
  if (s.phase === 'result') { const rows = s.result.rows.filter(x => x.off !== null), spot = rows.some(x => x.spot); return !rows.length ? (s.players.length === 1 ? 'Not this time.' : 'Nobody stopped the clock!') : spot ? line('right') : deal('clock:close', CLOSE); }
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') return s.i === 0 ? { sound: 'fanfare', wait: 1500, title: 'Inner Clock', sub: 'Count in your head' } : { sound: 'join', wait: 900, title: last(s) ? 'Final Round' : TWISTS[cur(s).twist].name, sub: last(s) ? 'Double points' : `Round ${s.i + 1} of ${s.rounds.length}` };
  if (s.phase === 'run') return { sound: 'whoosh', wait: 0 };
  if (s.phase === 'result') return s.settled ? null : { sound: 'drumroll', wait: TIMES.settle - 400 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Bots stop somewhere near the target. They are sent how long the clock has been running, which real phones are not.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'ready') return twBot(v.tw, rnd);
  if (v.phase !== 'run' || v.stopped || v.since === undefined) return null;
  return v.since >= v.target * 1000 - 900 && rnd() < 0.45 ? { type: 'stop', _now: true } : null;
}

export function tvView(s, now = Date.now()) {
  const r = cur(s);
  const v = { phase: s.phase, n: s.i + 1, of: s.rounds.length, twist: r.twist, target: r.target, double: last(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.tw && s.phase !== 'over') v.tw = twTv(s, now);
  if (s.phase === 'run') { v.goAt = s.goAt; v.speed = r.speed; v.players = s.players.map(p => ({ name: p.name, done: s.stops[p.pid] !== undefined })); }
  if (s.phase === 'result') {
    v.settled = !!s.settled;
    v.rows = s.result.rows.map(x => ({ name: nameOf(s, x.pid), ms: x.ms, off: x.off, rank: x.rank, pts: x.pts, spot: x.spot }));
    if (!s.settled) v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.result.before[p.pid] })).sort((a, b) => b.score - a.score);
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const r = cur(s), v = { phase: s.phase, n: s.i + 1, of: s.rounds.length, twist: r.twist, target: r.target, score: s.scores[pid] };
  if (s.phase === 'ready') v.tw = twPhone(s, pid, Date.now(), false);
  if (s.phase === 'run') { v.stopped = s.stops[pid] !== undefined; if (String(pid).startsWith('bot-')) v.since = Date.now() - s.goAt; }
  if (s.phase === 'result') { v.settled = !!s.settled; if (s.settled) { const x = s.result.rows.find(y => y.pid === pid); Object.assign(v, { ms: x.ms, off: x.off, rank: x.rank, pts: x.pts, spot: x.spot, twMine: twPhone(s, pid)?.mine || [] }); } else v.score = s.result.before[pid]; }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.winLine = winnerLine(k); v.tied = topNames(k).length > 1; }
  return v;
}

// ---------- renderers ----------
const secs = ms => (ms / 1000).toFixed(2);
const offText = off => (off === null ? 'never stopped' : Math.abs(off) <= SPOT_MS ? 'spot on!' : `${secs(Math.abs(off))} ${off < 0 ? 'too early' : 'too late'}`);
let raf = 0;
// The running clock is drawn many times a second, between the game's own redraws.
function face(goAt, twist, speed) {
  const real = Date.now() - goAt, hide = twist === 'blind' || (twist === 'plain' && real > SHOWN_MS), lie = twist === 'decoy' && real > SHOWN_MS;
  return { hide, lie, text: hide ? '??.??' : secs(lie ? SHOWN_MS + (real - SHOWN_MS) * speed : real).padStart(5, '0') };
}
function runClock() {
  cancelAnimationFrame(raf);
  const step = () => {
    const c = document.querySelector('.ckface[data-go]'); if (!c) return;
    const f = face(Number(c.dataset.go), c.dataset.twist, Number(c.dataset.speed));
    c.textContent = f.text; c.classList.toggle('hid', f.hide); c.classList.toggle('lie', f.lie);
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
// Everyone's stop on one line around the target (review 19 Dec): early to the left, late to the right. The line spans
// the farthest stop (at least ±1 s, at most ±5 s; farther stops sit at the ends with an arrow).
function dotsHtml(v) {
  const rows = v.rows.filter(r => r.off !== null); if (!rows.length) return '';
  const span = Math.min(5000, Math.max(1000, ...rows.map(r => Math.abs(r.off)))) * 1.08;
  const xOf = r => 50 + (50 * Math.max(-span, Math.min(span, r.off))) / span;
  // Names alternate above and below the line, left to right; a name that would sit on the one before it on its side is
  // left off (it is in the list underneath).
  const order = rows.map((r, i) => i).sort((a, b) => rows[a].off - rows[b].off), dn = new Set(order.filter((_, k) => k % 2)), named = new Set(), lastX = [-99, -99];
  order.forEach(i => { const side = dn.has(i) ? 1 : 0, x = xOf(rows[i]); if (x - lastX[side] >= 9 || i === 0) { named.add(i); lastX[side] = x; } });
  const dots = rows.map((r, i) => { const x = xOf(r), far = Math.abs(r.off) > span;
    return `<i class="${i === 0 ? 'top' : ''} ${dn.has(i) ? 'dn' : ''}" style="left:${x.toFixed(1)}%">${far ? (r.off < 0 ? '◀' : '▶') : ''}${named.has(i) ? `<span>${esc(r.name.split(' ')[0].slice(0, 8))}</span>` : ''}</i>`; }).reverse().join('');
  return `<div class="ckdots"><b class="ckmid"></b><em class="l">early</em><em class="r">late</em>${dots}</div>`;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const tw = TWISTS[v.twist], head = `<p class="cat">Round ${v.n} of ${v.of} · ${tw.name}${v.double ? ' · double points' : ''}</p><h2 class="cktarget">Stop the clock at <b>${v.target} seconds</b></h2>`;
  let h = '';
  if (v.phase === 'ready') h = `${head}<div class="ckface ${v.left <= 3 ? 'count' : 'hid'}">${v.left <= 3 ? v.left || 'GO' : 'Ready?'}</div><p class="tsrule"><b>${tw.how}</b><span>${v.tw ? 'Feeling sure? Double down on your phone before GO.' : 'Thumb over STOP on your phone.'}</span></p>${twTvHtml(v.tw, false)}`;
  const f = v.phase === 'run' ? face(v.goAt, v.twist, v.speed) : null;   // drawn right from the first frame, so a redraw never flashes zero
  if (v.phase === 'run') h = `${head}<div class="ckface ${f.hide ? 'hid' : ''} ${f.lie ? 'lie' : ''}" data-go="${v.goAt}" data-twist="${v.twist}" data-speed="${v.speed}">${f.text}</div><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>${twTvHtml(v.tw, false)}<button class="btn ghost" data-host="next">End the round</button>`;
  if (v.phase === 'result') {
    const n = v.rows.length;
    // No sounds of its own here: the answer cards (js/callouts.js) play one per card (review 7 Dec: two sets at once).
    // the list fills from the bottom, so the closest lands last
    // A full room reads in two or three columns, and the list fills within about 2.5 s (review 7 Dec: at 20 players it
    // was one thin strip that took 9 s, on top of the answer cards).
    const cols = n > 14 ? 3 : n > 3 ? 2 : 1, step = Math.min(450, Math.round(2500 / Math.max(1, n)));
    h = `${head}${dotsHtml(v)}<div class="shrows c${cols}" style="--rows:${Math.ceil(n / cols)}">${v.rows.map((r, i) => `<div class="pdrow ${i === 0 && r.pts ? 'best' : ''} ${r.pts ? '' : 'nil'}" style="animation-delay:${500 + (n - 1 - i) * step}ms"><b>${r.rank !== null ? r.rank + 1 + '. ' : ''}${esc(r.name)}${r.ms !== null ? ` · ${secs(r.ms)}s` : ''}</b><span>${offText(r.off)}</span><em>${r.pts ? '+' + r.pts : ''}</em></div>`).join('')}</div>${slowmoHtml(v.rows.filter(r => r.off !== null).map(r => ({ name: r.name, v: Math.abs(r.off) })), 120, `${(700 + n * step) / 1000}s`, 'closer')}${v.settled ? twTvHtml(v.tw, true) : ''}<button class="btn" data-host="next">${v.n < v.of ? 'Next round' : 'Finish'}</button>`;
  }
  // The shared end screen draws the podium (a second one sat hidden underneath).
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ck ck-${v.phase}">${h}</div>${scores}</div>`;
  if (v.phase === 'run') runClock();
}
// What to do now (review 7 Dec): wait for GO with your thumb ready, then one tap.
export function phoneHelp(v) {
  if (v.phase === 'ready') return { wait: true, calm: true, bar: '✋ Get ready', now: v.tw?.down && !v.tw.used ? 'Double down if you\'re sure. Then wait for GO.' : 'Get your thumb over STOP. Wait for GO.' };
  if (v.phase === 'run') return v.stopped ? { wait: true, now: 'Stopped. Watch the TV.' } : { calm: true, now: `Count to ${v.target} in your head, then tap STOP.` };
  return null;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winLine)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'result') { el.innerHTML = !v.settled ? '<h2>Watch the TV…</h2>' : `<h2 class="${v.rank === 0 || v.spot ? 'win' : ''}">${v.ms === null ? 'You never stopped it' : `${secs(v.ms)}s · ${offText(v.off)}`}</h2><p class="say">${v.pts ? `${['Closest', '2nd closest', '3rd closest'][v.rank] || v.rank + 1 + 'th closest'} · +${v.pts}` : 'No points this round.'}</p>${(v.twMine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<p class="muted">${v.score.toLocaleString()} points</p>`; return; }
  const head = `<p class="tq small">Stop the clock at <b>${v.target} seconds</b></p>`;
  if (v.phase === 'ready') { el.innerHTML = `${head}<button class="btn shbtn wait" disabled>STOP</button><p class="muted">Don't tap yet. ${esc(TWISTS[v.twist].how)}</p>${twPhoneHtml(v.tw)}`; twBind(el, send, () => renderPhone(v, el, send)); return; }   // the twist sits under STOP, so STOP doesn't move at GO
  if (v.stopped) { el.innerHTML = `${head}<h2>Stopped ✋</h2><p class="say">Watch the TV to see how close you were.</p>`; return; }
  el.innerHTML = `${head}<button class="btn shbtn ckstop" id="ckstop">STOP</button><p class="muted">Count in your head. One tap only.</p>`;
  el.querySelector('#ckstop').onpointerdown = e => { e.preventDefault(); e.currentTarget.disabled = true; try { navigator.vibrate?.(40); } catch {} send({ type: 'stop' }); };
}

// Answers one at a time on the TV (js/callouts.js): when each player stopped, then how far off, from the furthest in.
export function callouts(v) {
  if (v.phase !== 'result' || !v.rows) return null;
  const sec = ms => (ms / 1000).toFixed(2) + ' s';
  return [...v.rows].reverse().map(x => ({ who: x.name, text: x.ms === null ? 'Never stopped' : sec(x.ms), ok: x.ms === null ? false : x.spot ? true : x.pts > 0 ? null : false, res: x.ms === null ? '✕' : `${x.spot ? '✓ Spot on! ' : (x.off > 0 ? '+' : '−') + sec(Math.abs(x.off)) + ' '}${x.pts ? '· +' + x.pts : ''}`, pts: x.pts || 0 }));
}

// The highlight reel (js/reel.js): the stop that was furthest off, then the closest of the game.
export function reelPicks(s) {
  const off = (x, k) => Math.abs(x[k][1] - x.target * 1000), all = s.reel || [], hit = [...all].sort((a, b) => off(a, 'best') - off(b, 'best'))[0], miss = all.filter(x => x !== hit && off(x, 'worst') >= 2000).sort((a, b) => off(b, 'worst') - off(a, 'worst'))[0];
  return [miss && { kind: 'miss', target: miss.target, who: miss.worst[0], ms: miss.worst[1] }, hit && { kind: 'hit', target: hit.target, who: hit.best[0], ms: hit.best[1] }].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => { const d = x.ms - x.target * 1000, by = (Math.abs(d) / 1000).toFixed(2); return quote({ kick: x.kind === 'hit' ? 'The closest stop of the game' : `Time flies for ${nameOf(s, x.who)}`, ask: `Stop at ${x.target} seconds`, text: `${(x.ms / 1000).toFixed(2)} seconds`, by: [nameOf(s, x.who)], byLine: 'Stopped by', foot: by === '0.00' ? 'Exactly on time' : `${by} seconds ${d < 0 ? 'early' : 'late'}`, end: x.kind === 'hit' ? 'cheer' : 'laugh' }); });
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'ready';
export function addPlayer(s, p) { seat(s, p); }
