// The Cookie Jar (17 Dec): one shared jar, a whole room of hands. The room talks it over and each phone can make a
// public promise ("I'll take 3"). Then everyone secretly takes 0 to 10 cookies. The TV counts the takes one player at
// a time in shuffled order: stay within what the jar holds and everyone keeps what they took; go over and the jar
// smashes and nobody gets a crumb. Leftovers go into the next jar, one jar a game is a mystery (only a range is
// shown), and the last jar counts double.
// Payback (Tom, 17 Dec): anyone who takes more than they promised gets a crumb mark, and before the next jar every
// player who promised and kept it may swipe one cookie from a marked player. Staying quiet earns no swipe.
// Our own format: a whole-room common pot. Never a two-player "share or take" ending (attorney list note, 16 Dec),
// which is also why it needs three players.
import { esc } from '../ui.js';
import { nth, winnerLine } from './say.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';

// The game's own stylesheet (its screens, colours and backdrop), so new games don't all edit css/app.css.
if (typeof document !== 'undefined' && !document.getElementById('css-cookiejar')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-cookiejar', rel: 'stylesheet', href: new URL('../../css/cookiejar.css', import.meta.url).href }));

export const REV = '2026-12-17-payback';
export const meta = {
  id: 'cookiejar',
  name: 'The Cookie Jar',
  min: 3,
  max: 12,
  blurb: 'One jar, a room full of hands. Take too many between you and it smashes.',
  hold: [],   // every screen runs on its own clock; the remote's Next skips ahead
  walk: [
    { text: 'The Cookie Jar. One jar for the whole room, and everyone takes from it in secret.' },
    { phase: 'talk', text: 'First, talk it over. Tell the room how many you will take. A promise is only a promise. But break it, and the ones who kept theirs get to swipe a cookie from you.' },
    { phase: 'pick', text: 'Then take your cookies on your phone, from none to ten. Nobody sees what you took.' },
    { phase: 'count', text: 'The TV counts them up. Stay within the jar and everyone keeps their cookies. Take too many between you and it smashes, and nobody gets a crumb.' },
  ],
};

export const MAX_TAKE = 10, UNIT = 100, FINAL = 2, PAYBACK_CAP = 2;
export const TIMES = { talk: 30000, pick: 20000, lead: 2200, step: 1500, stepFast: 1100, lid: 3000, smash: 3600, safe: 2200, result: 8000, payback: 12000, paid: 5000 };
const MULTS = [3.5, 4.5, 3, 5, 4, 3.5, 4.5];   // cookies per player, jar by jar (shuffled)
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const max = opts.short ? 4 : opts.long ? 8 : 6, n = players.length;
  const mults = shuffle([...MULTS], rnd), jars = [];
  // The mystery jar sits in the middle of the game: never first (the room has to learn the game) and never last.
  const mystery = max >= 5 ? 2 + Math.floor(rnd() * (max - 3)) : max === 4 ? 2 : -1;
  for (let i = 0; i < max; i++) {
    const last = i === max - 1, size = Math.max(12, Math.round(n * (last ? 4 : mults[i % mults.length])));
    const jar = { size, base: size };
    if (i === mystery) { const spread = Math.max(4, Math.round(size * 0.3)); jar.mystery = true; jar.lo = size - Math.floor(rnd() * (spread + 1)); jar.hi = jar.lo + spread; }
    if (last) jar.double = true;
    jars.push(jar);
  }
  const s = {
    game: 'cookiejar', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    jars, max, n: 0, carry: 0, promises: {}, takes: {}, order: [], step: 0, total: 0, stage: '', stepAt: 0, result: null,
    kept: {}, broke: {}, cookies: Object.fromEntries(players.map(p => [p.pid, 0])), smashes: 0, swipes: {}, pay: null, swiped: {}, phase: 'talk', deadline: 0,
  };
  begin(s, Date.now());
  return s;
}
const J = s => s.jars[s.n - 1];
const last = s => s.n >= s.max;
function begin(s, now) {
  s.n++;
  const j = J(s);
  // What the last jar had left over goes into this one.
  if (s.carry) { j.size += s.carry; j.carry = s.carry; if (j.mystery) { j.lo += s.carry; j.hi += s.carry; } }
  s.carry = 0; s.promises = {}; s.takes = {}; s.order = []; s.step = 0; s.total = 0; s.stage = ''; s.result = null;
  s.phase = 'talk'; s.round++; s.deadline = now + TIMES.talk;
}
function toPick(s, now) { s.phase = 'pick'; s.round++; s.deadline = now + TIMES.pick; }
function toCount(s, now, rnd) {
  for (const p of s.players) if (s.takes[p.pid] === undefined) s.takes[p.pid] = 0;   // never took: no cookies (nobody decides for them)
  s.order = shuffle(s.players.map(p => p.pid), rnd);
  s.phase = 'count'; s.stage = 'counting'; s.step = 0; s.total = 0; s.round++; s.stepAt = now + TIMES.lead; s.deadline = 0;
}
const stepMs = s => (s.players.length > 8 ? TIMES.stepFast : TIMES.step);
function stepCount(s, now) {
  const j = J(s);
  if (s.stage === 'counting') {
    s.step++; s.total += s.takes[s.order[s.step - 1]];
    if (s.total > j.size && !j.mystery) { s.stage = 'smash'; s.stepAt = now + TIMES.smash; }
    else if (s.step >= s.order.length) { if (j.mystery) { s.stage = 'lid'; s.stepAt = now + TIMES.lid; } else { s.stage = 'safe'; s.stepAt = now + TIMES.safe; } }
    else s.stepAt = now + stepMs(s);
  } else if (s.stage === 'lid') {
    if (s.total > j.size) { s.stage = 'smash'; s.stepAt = now + TIMES.smash; } else { s.stage = 'safe'; s.stepAt = now + TIMES.safe; }
  } else toResult(s, now);
}
function toResult(s, now) {
  const j = J(s), all = s.players.reduce((a, p) => a + s.takes[p.pid], 0), smashed = all > j.size, k = j.double ? FINAL : 1;
  const gain = Object.fromEntries(s.players.map(p => [p.pid, smashed ? 0 : s.takes[p.pid] * UNIT * k]));
  s.result = { smashed, total: all, size: j.size, left: smashed ? 0 : j.size - all, gain, before: { ...s.scores } };
  for (const p of s.players) {
    s.scores[p.pid] += gain[p.pid];
    if (!smashed) s.cookies[p.pid] += s.takes[p.pid];
    const pr = s.promises[p.pid];
    if (pr !== undefined) { if (s.takes[p.pid] <= pr) s.kept[p.pid] = (s.kept[p.pid] || 0) + 1; else s.broke[p.pid] = (s.broke[p.pid] || 0) + 1; }
  }
  // Crumb marks: took more than they said. Honest: said a number and stayed within it.
  const said = p => s.promises[p.pid] !== undefined;
  s.result.marked = s.players.filter(p => said(p) && s.takes[p.pid] > s.promises[p.pid]).map(p => p.pid);
  s.result.honest = s.players.filter(p => said(p) && s.takes[p.pid] <= s.promises[p.pid]).map(p => p.pid);
  if (smashed) s.smashes++;
  s.carry = last(s) ? 0 : s.result.left;
  audMark(s, 'j' + s.n, smashed ? 1 : 0);
  s.total = all; s.step = s.order.length; s.stage = smashed ? 'smash' : 'safe';
  s.phase = 'result'; s.round++; s.stepAt = 0; s.deadline = now + TIMES.result;
}
// Payback: the honest choose in secret who to swipe from, then the TV shows every swipe at once. A swipe moves one
// cookie's points (never more than the marked player has). The swipes land in shuffled order and stop at double what
// the marked player sneaked over their promise, so one extra cookie can't cost a whole night in a big room.
// No payback when the marked have nothing to give (a first jar that smashed).
const owed = s => s.result.honest.length && s.result.marked.some(m => s.scores[m] > 0);
function toPayback(s, now) { s.phase = 'payback'; s.stage = 'choose'; s.swipes = {}; s.pay = null; s.round++; s.deadline = now + TIMES.payback; }
export const capOf = (s, pid) => PAYBACK_CAP * (s.takes[pid] - s.promises[pid]);
function settle(s, now, rnd = Math.random) {
  const moves = [], hit = {};
  for (const pid of shuffle([...s.result.honest], rnd)) {
    const to = s.swipes[pid]; if (to === undefined) continue;
    const amt = (hit[to] || 0) < capOf(s, to) ? Math.min(UNIT, s.scores[to]) : 0; if (amt) hit[to] = (hit[to] || 0) + 1;
    s.scores[to] -= amt; s.scores[pid] += amt; s.swiped[pid] = (s.swiped[pid] || 0) + 1;
    if (s.cookies[to] > 0) { s.cookies[to]--; s.cookies[pid]++; }
    moves.push({ by: pid, from: to, amt });
  }
  s.pay = { moves }; s.stage = 'show'; s.round++; s.deadline = now + TIMES.paid;
}
const onward = (s, now) => { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else begin(s, now); };

const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'talk' && a.type === 'promise') {
    const n = Number(a.n);
    if (whole(n, 0, MAX_TAKE)) s.promises[pid] = n;
  } else if (s.phase === 'pick' && a.type === 'take' && s.takes[pid] === undefined) {
    const n = Number(a.n); if (!whole(n, 0, MAX_TAKE)) return s;
    s.takes[pid] = n;
    if (s.players.every(p => s.takes[p.pid] !== undefined)) toCount(s, now, rnd);
  } else if (s.phase === 'payback' && s.stage === 'choose' && a.type === 'swipe' && s.result.honest.includes(pid) && s.swipes[pid] === undefined) {
    const to = s.result.marked[Number(a.i)]; if (to === undefined) return s;
    s.swipes[pid] = to;
    if (s.result.honest.every(h => s.swipes[h] !== undefined)) settle(s, now, rnd);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'talk') toPick(s, now);
  else if (s.phase === 'pick') toCount(s, now, rnd);
  else if (s.phase === 'count') toResult(s, now);
  else if (s.phase === 'result') { if (owed(s)) toPayback(s, now); else onward(s, now); }
  else if (s.phase === 'payback') { if (s.stage === 'choose') settle(s, now, rnd); else onward(s, now); }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'count') { if (now >= s.stepAt) stepCount(s, now); return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);
const fairOf = s => Math.floor((J(s).mystery ? J(s).lo : J(s).size) / s.players.length);

// ---------- the host ----------
export const SAY = {
  talk: ['Talk it over.', 'Make your promises.', 'Promises, please.', 'Who is taking what?', 'Negotiate. Nicely.', 'Strike a deal.'],
  jar: ['Next jar.', 'A fresh jar.', 'Here is another jar.', 'A new jar. Same temptation.'],
  pick: ['Hands in the jar. Quietly.', 'Now take your cookies. In secret.', 'Promises are over. Take what you like.', 'Nobody is watching. Take your cookies.', 'Time to take your cookies.'],
  count: ["Let's count.", 'Hands out. Time to count.', 'Let us see the damage.', 'Now, who took what?'],
  lid: ['So how many were in there?', 'Off with the cover.'],
  smash: ['Smashed!', 'Too greedy. Nobody gets a crumb.', 'And that is why we cannot have nice things.', 'Somebody got greedy.', 'Crumbs. Nothing but crumbs.', 'There goes the jar.'],
  safe: ['The jar survives.', 'Everyone keeps their cookies.', 'Shared like grown-ups. Suspicious.', 'Safe. This time.', 'Cookies all round.'],
  tight: ['Not a cookie to spare!', 'Right to the last cookie.'],
  payback: ['Payback time. If you kept your promise, swipe a cookie.', 'Crumbs on some faces. Honest ones, help yourselves.', 'Somebody broke a promise. Go and take a cookie back.', 'A promise was broken. Time to even things up.'],
  paid: ['That will teach them.', 'Fair is fair.', 'Crumbs have consequences.'],
};
// Every line above is on the recording list even if the bots' games never reach it.
export const EXTRA_LINES = Object.values(SAY).flat();
export function narration(s) {
  const j = s.n ? J(s) : null;
  if (s.phase === 'talk') {
    if (s.n === 1) return 'Welcome to The Cookie Jar! Everyone takes cookies in secret. Take too many between you, and the jar smashes. Talk it over.';
    if (j.double) return `Last jar, and every cookie counts double. ${nth(SAY.talk, s.n)}`;
    if (j.mystery) return `A mystery jar. Nobody knows exactly how many are inside. ${nth(SAY.talk, s.n)}`;
    return `${j.carry ? 'The leftovers went into this one.' : nth(SAY.jar, s.n)} ${nth(SAY.talk, s.n)}`;
  }
  if (s.phase === 'pick') return nth(SAY.pick, s.n);
  if (s.phase === 'count') return nth(SAY.count, s.n);
  if (s.phase === 'payback') return s.stage === 'choose' ? nth(SAY.payback, s.n) : '';
  if (s.phase === 'over') return 'That is the last of the cookies. Thanks for playing!';
  return '';
}
export function cue(s) {
  const j = s.n ? J(s) : null;
  if (s.phase === 'talk') return s.n === 1 ? { sound: 'fanfare', wait: 1500, title: 'The Cookie Jar', sub: 'Take what you like. Just not too many.' }
    : { sound: j.double ? 'drumroll' : 'join', wait: 900, title: j.double ? 'Last jar' : j.mystery ? 'Mystery jar' : `Jar ${s.n}`, sub: j.double ? 'Every cookie counts double' : j.mystery ? `Somewhere from ${j.lo} to ${j.hi} cookies` : `${j.size} cookies${j.carry ? `, ${j.carry} of them left over` : ''}` };
  if (s.phase === 'pick') return { sound: 'vote', wait: 300 };
  if (s.phase === 'count') return { sound: 'drumroll', wait: 400 };
  if (s.phase === 'payback' && s.stage === 'choose') return { sound: 'vote', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
// One sound per cookie count, then the jar's fate.
export function cueEvent(s) {
  if (s.phase === 'payback' && s.stage === 'show') return { id: `cj${s.n}.pay`, sound: s.pay.moves.length ? 'coins' : 'pop', say: s.pay.moves.length ? nth(SAY.paid, s.n) : '' };
  if (s.phase !== 'count') return null;
  const j = J(s), id = `cj${s.n}.`;
  if (s.stage === 'counting' && s.step > 0) { const t = s.takes[s.order[s.step - 1]]; return { id: id + s.step, sound: t === 0 ? 'pop' : t >= 6 ? 'crowd-ooh' : s.step % 2 ? 'coins' : 'board-ding' }; }
  if (s.stage === 'lid') return { id: id + 'lid', sound: 'drumroll', say: nth(SAY.lid, s.n) };
  // On screens with rendered clips the jar bursts (or its lid lands) in a Blender clip; elsewhere the drawn jar does it.
  if (s.stage === 'smash') return { id: id + 'smash', sound: 'boom', loud: true, react: 'groan', fx: 'boom', say: nth(SAY.smash, s.n + s.smashes), clip: 'jarsmash', clipDelay: 450, live: '<b>Smashed!</b><span>Nobody gets a crumb</span>' };
  if (s.stage === 'safe') return { id: id + 'safe', sound: 'safe', react: 'cheer', say: s.total === j.size ? nth(SAY.tight, s.n) : nth(SAY.safe, s.n), clip: 'jarsafe', clipDelay: 350, live: `<b>The jar survives!</b><span>${s.total === j.size ? 'Not a cookie to spare' : 'Everyone keeps their cookies'}</span>` };
  return null;
}

// Bots promise about an even share and mostly keep it. Some get greedy, a few lose their nerve.
export function botAct(v, rnd = Math.random) {
  const clamp = n => Math.max(0, Math.min(MAX_TAKE, n));
  if (v.phase === 'talk' && v.promise === null && rnd() < 0.12) return { type: 'promise', n: clamp(v.fair + [-1, 0, 0, 0, 1][Math.floor(rnd() * 5)]) };
  if (v.phase === 'pick' && v.take === null) {
    const base = v.promise ?? v.fair, x = rnd();
    return { type: 'take', n: clamp(base + (x < 0.22 ? 1 + Math.floor(rnd() * 3) : x < 0.4 ? -1 : 0)) };
  }
  if (v.phase === 'payback' && v.pay?.can && v.pay.to === null && rnd() < 0.3) return { type: 'swipe', i: Math.floor(rnd() * v.pay.marked.length) };
  return null;
}

// ---------- views ----------
const jarView = (s, open) => { const j = J(s); return { mystery: !!j.mystery && !open, size: j.mystery && !open ? null : j.size, lo: j.lo, hi: j.hi, carry: j.carry || 0, double: !!j.double }; };
export function tvView(s, now = Date.now()) {
  const held = s.phase === 'result' || s.phase === 'payback', pb = s.phase === 'payback';
  const v = { phase: s.phase, n: s.n, of: s.max, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'over') return v;
  const opened = held || (s.phase === 'count' && (s.stage === 'smash' || s.stage === 'safe'));
  v.jar = jarView(s, opened); v.fair = fairOf(s); v.double = !!J(s).double;
  const shown = new Set(held || s.stage === 'smash' ? s.order : s.order.slice(0, s.step));
  v.players = s.players.map(p => ({
    name: p.name, promise: s.promises[p.pid] ?? null,
    done: s.phase === 'pick' ? s.takes[p.pid] !== undefined : undefined,
    take: shown.has(p.pid) ? s.takes[p.pid] : null,
    now: s.phase === 'count' && s.stage === 'counting' && s.step > 0 && s.order[s.step - 1] === p.pid,
    late: s.phase === 'count' && s.stage === 'smash' && s.order.indexOf(p.pid) >= s.step,   // shown all at once after the smash
    gain: held ? s.result.gain[p.pid] : undefined,
    score: s.scores[p.pid],   // running totals, shown between jars
    crumb: held && s.result.marked.includes(p.pid), honest: held && s.result.honest.includes(p.pid),
    swiped: pb ? s.swipes[p.pid] !== undefined : undefined,
    got: pb && s.pay ? s.pay.moves.filter(m => m.by === p.pid && m.amt).map(m => ({ amt: m.amt, from: nameOf(s, m.from) }))[0] || null : undefined,
    lost: pb && s.pay ? s.pay.moves.filter(m => m.from === p.pid).reduce((a, m) => a + m.amt, 0) : undefined,
    missed: pb && s.pay ? s.pay.moves.some(m => m.by === p.pid && !m.amt) : undefined,
    hits: pb && s.pay ? s.pay.moves.filter(m => m.from === p.pid).length : undefined,
  }));
  if (pb) v.pstage = s.stage;
  if (s.phase === 'count' || held) {
    v.stage = s.stage; v.step = s.step; v.total = s.total;
    const cur = s.stage === 'counting' && s.step > 0 ? s.order[s.step - 1] : null;
    if (cur) v.call = { name: nameOf(s, cur), take: s.takes[cur], promise: s.promises[cur] ?? null };
    if (s.stage === 'smash' && s.phase === 'count' && !J(s).mystery) v.breaker = nameOf(s, s.order[s.step - 1]);
  }
  if (held) {
    const r = s.result; v.result = { smashed: r.smashed, total: r.total, size: r.size, left: r.left, carry: s.carry };
    const top = Math.max(...s.players.map(p => s.takes[p.pid]));
    v.result.greedy = top > 0 ? s.players.filter(p => s.takes[p.pid] === top).map(p => p.name) : [];
    v.result.top = top;
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, n: s.n, of: s.max, score: s.phase === 'result' ? s.result.before[pid] + s.result.gain[pid] : s.scores[pid] };
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); v.cookies = s.cookies[pid]; return v; }
  v.jar = jarView(s, s.phase === 'result' || s.phase === 'payback'); v.fair = fairOf(s); v.room = s.players.length; v.double = !!J(s).double;
  v.promise = s.promises[pid] ?? null; v.take = s.takes[pid] ?? null;
  if (s.phase === 'result' || s.phase === 'payback') { const r = s.result; v.result = { smashed: r.smashed, total: r.total, size: r.size, gain: r.gain[pid], left: r.left, crumb: r.marked.includes(pid), honest: r.honest.includes(pid), payback: !!owed(s) }; }
  if (s.phase === 'payback') {
    const can = s.result.honest.includes(pid), to = s.swipes[pid], crumb = s.result.marked.includes(pid);
    v.pay = { stage: s.stage, can, crumb, over: crumb ? s.takes[pid] - s.promises[pid] : 0, cap: crumb ? capOf(s, pid) : 0, marked: s.result.marked.map(m => ({ name: nameOf(s, m), score: s.scores[m] })), to: to === undefined ? null : nameOf(s, to) };
    if (s.pay) { const mine = s.pay.moves.find(m => m.by === pid); v.pay.got = mine ? mine.amt : null; v.pay.lost = s.pay.moves.filter(m => m.from === pid).reduce((a, m) => a + m.amt, 0); v.pay.hits = s.pay.moves.filter(m => m.from === pid).length; }
  }
  return v;
}

// ---------- renderers ----------
// The jar, drawn: glass, a lid, and one cookie for every cookie inside (a single <use> each, so a full jar stays
// cheap to draw). `left` cookies are still in it; a mystery jar wears a cloth until it is opened.
const COOKIE = '<symbol id="cjc" viewBox="-12 -12 24 24"><circle r="11" fill="#d39a55" stroke="#8c5a26" stroke-width="1.6"/><circle cx="-4" cy="-3" r="2.1" fill="#5a3416"/><circle cx="4" cy="-5" r="1.7" fill="#5a3416"/><circle cx="3" cy="4" r="2.2" fill="#5a3416"/><circle cx="-5" cy="5" r="1.5" fill="#5a3416"/></symbol>';
export function jarSvg(size, left, o = {}) {
  // As many cookies across as makes a full jar look full: the pile comes to about two thirds of the glass.
  const n = Math.max(0, Math.min(size || 0, 140));
  let cols = 3; for (let c = 3, best = 1e9; c <= 12; c++) { const h = Math.ceil(n / c) * (232 / (c * 2)) * 1.72, d = Math.abs(h - 225); if (d < best) { best = d; cols = c; } }
  const r = 232 / (cols * 2), dy = r * 1.72, floor = 392;
  let cookies = '';
  for (let i = 0; i < Math.min(left, n); i++) {
    const row = Math.floor(i / cols), col = i % cols, odd = row % 2;
    const x = 44 + r + col * r * 2 + (odd ? r * 0.5 : -r * 0.1) + ((i * 37) % 7 - 3) * 0.5, y = floor - r - row * dy + ((i * 53) % 5 - 2) * 0.6;
    cookies += `<use href="#cjc" x="${(x - r).toFixed(1)}" y="${(y - r).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 2).toFixed(1)}"/>`;
  }
  const cloth = o.mystery ? '<path d="M30 150 Q160 118 290 150 L300 398 Q160 418 20 398 Z" fill="#7a2f4f"/><path d="M30 150 Q160 118 290 150 L291 176 Q160 146 29 176 Z" fill="#9c4468"/><text x="160" y="318" text-anchor="middle" font-size="130" font-weight="900" fill="#ffd9a8">?</text>' : '';
  const shards = o.smashed ? '<g class="cjspill"><use href="#cjc" x="30" y="376" width="40" height="40"/><use href="#cjc" x="92" y="384" width="36" height="36"/><use href="#cjc" x="150" y="372" width="44" height="44"/><use href="#cjc" x="214" y="382" width="38" height="38"/><use href="#cjc" x="262" y="374" width="40" height="40"/></g><g class="cjshards"><path d="M40 120 L150 150 L90 260 Z"/><path d="M280 120 L170 160 L250 270 Z"/><path d="M60 300 L150 240 L140 390 Z"/><path d="M270 300 L180 250 L200 390 Z"/><path d="M120 110 L200 110 L160 210 Z"/></g>' : '';
  return `<svg class="cjjar ${o.smashed ? 'smashed' : ''} ${o.done ? 'done' : ''} ${o.mystery ? 'mystery' : ''}" viewBox="0 0 320 420" aria-hidden="true"><defs>${COOKIE}</defs>
    <g class="cjbody"><rect x="96" y="26" width="128" height="40" rx="12" fill="#c8372d"/><rect x="84" y="56" width="152" height="26" rx="10" fill="#e0483c"/>
    <path class="cjglass" d="M70 82 H250 Q296 104 296 160 V372 Q296 404 262 404 H58 Q24 404 24 372 V160 Q24 104 70 82 Z"/>
    <g class="cjcookies">${cookies}</g>${cloth}
    <path class="cjshine" d="M52 150 Q46 240 52 340" /></g>${shards}</svg>`;
}
const says = n => (n === null ? '' : `says ${n}`);
const plural = n => `${n} cookie${n === 1 ? '' : 's'}`;
function people(v) {
  const many = v.players.length > 8 ? 'many' : v.players.length > 6 ? 'some' : '';
  return `<div class="cjppl ${many}">${v.players.map(p => {
    const shown = p.take !== null, broke = shown && p.promise !== null && p.take > p.promise, kept = shown && p.promise !== null && !broke;
    const res = v.phase === 'result', pb = v.phase === 'payback', paid = pb && v.pstage === 'show';
    // Under the name between jars: the points won, then the running total. In payback: who is choosing, then every swipe.
    let foot = '';
    if (res) foot = `<small class="cjgain ${p.gain ? '' : 'zero'}" data-beat="1">${p.gain ? '+' + p.gain.toLocaleString() : '0'}</small>`;
    if (pb && !paid) foot = p.crumb ? '' : p.honest ? `<small class="cjsw ${p.swiped ? 'done' : ''}">${p.swiped ? 'swiped ✓' : 'choosing…'}</small>` : '<small class="cjsw out">no promise</small>';
    if (paid) foot = p.lost ? `<small class="cjgain lose" data-pop="cjl${v.n}-${esc(p.name)}" data-snd="none">−${p.lost.toLocaleString()}</small>` : p.got ? `<small class="cjgain" data-pop="cjg${v.n}-${esc(p.name)}" data-snd="none">+${p.got.amt.toLocaleString()}</small>` : p.missed ? '<small class="cjsw out">too slow</small>' : '';
    const crumb = p.crumb ? `<u class="cjcrumb"${res ? ' data-beat="2"' : ''}>crumbs!</u>` : '';
    const tot = res || pb || v.phase === 'talk' ? `<small class="cjtot"${res ? ' data-beat="2"' : ''}>${p.score.toLocaleString()}</small>` : '';
    const pop = shown && !p.late && v.phase === 'count' ? ` data-pop="cj${v.n}-${esc(p.name)}" data-snd="none"` : '';
    return `<div class="cjp ${p.now ? 'now' : ''} ${shown ? 'shown' : ''} ${broke ? 'broke' : ''} ${kept ? 'kept' : ''} ${p.crumb ? 'crumbed' : ''}"><i class="tface" data-face="${esc(p.name)}"></i>${crumb}<b>${esc(p.name)}</b>
      <span class="cjsay">${p.promise === null ? (v.phase === 'talk' ? '…' : 'kept quiet') : says(p.promise)}</span>
      <em class="cjtook"${pop}>${shown ? ((res || pb) && v.result.smashed ? `<s>${p.take}</s>` : `${p.take} 🍪`) : ''}</em>
      ${foot}${tot}</div>`;
  }).join('')}</div>`;
}
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  if (v.phase === 'over') { el.innerHTML = `<div class="stage"><div class="panel cj"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scores}</div>`; return; }
  const j = v.jar, pb = v.phase === 'payback', counting = v.phase === 'count' || v.phase === 'result' || pb;
  const smashed = counting && v.stage === 'smash', safe = counting && v.stage === 'safe';
  const inJar = j.mystery ? 0 : counting ? Math.max(0, j.size - v.total) : j.size;
  const head = `<p class="cat">Jar ${v.n} of ${v.of}${v.double ? ' · every cookie counts double' : ''}${j.carry ? ` · ${j.carry} left over from the last jar` : ''}</p>`;
  const label = j.mystery ? `<b>${j.lo} to ${j.hi}</b><span>cookies, somewhere in there</span>` : `<b>${j.size}</b><span>cookies in the jar</span>`;
  let side = '';
  if (v.phase === 'talk') side = `<div class="cjbig">${label}</div><p class="cjdo">Talk it over. Tell the room what you'll take.</p><p class="cjhint">An even split is ${v.fair} each. Take too many between you and it smashes.</p><p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p>`;
  if (v.phase === 'pick') side = `<div class="cjbig">${label}</div><p class="cjdo">Now take your cookies. In secret.</p><p class="cjhint">Nobody sees what you took until the count.</p><p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>`;
  if (counting) {
    const over = !j.mystery && v.total > j.size;
    const meter = `<div class="cjmeter ${over ? 'over' : ''} ${safe ? 'safe' : ''}"><b data-pop="cjt${v.n}-${v.step}-${v.stage}" data-snd="none">${v.total}</b><span>taken${j.mystery ? '' : ` of <i>${j.size}</i>`}</span></div>`;
    const call = v.call ? `<div class="cjcall" data-pop="cjc${v.n}-${v.step}" data-snd="none"><i class="tface" data-face="${esc(v.call.name)}"></i><p><b>${esc(v.call.name)}</b> ${v.call.take ? `takes <em>${v.call.take}</em>` : 'takes <em>none</em>'}${v.call.promise !== null ? `<small class="${v.call.take > v.call.promise ? 'broke' : 'kept'}">${v.call.take > v.call.promise ? `said ${v.call.promise}!` : v.call.take < v.call.promise ? `said ${v.call.promise}. Generous.` : 'as promised'}</small>` : ''}</p></div>` : '';
    let verdict = '';
    if (v.phase === 'count' && v.stage === 'lid') verdict = '<div class="cjverdict wait"><b>How many were in there?</b></div>';
    if (smashed) verdict = `<div class="cjverdict smash"${v.phase === 'count' ? ` data-pop="cjv${v.n}" data-snd="none"` : ''}><b>Smashed!</b><span>${v.total} taken, the jar held ${j.size ?? v.result?.size}. Nobody gets a crumb.</span></div>`;
    if (safe) verdict = `<div class="cjverdict ok"${v.phase === 'count' ? ` data-pop="cjv${v.n}" data-snd="none"` : ''}><b>The jar survives!</b><span>${v.phase === 'result' ? (v.result.left ? (v.result.carry ? `${plural(v.result.left)} left over ${v.result.left === 1 ? 'goes' : 'go'} into the next jar.` : `${plural(v.result.left)} left in the jar.`) : 'Not a cookie to spare.') : `The jar held ${j.size}.`}</span></div>`;
    const greedy = v.phase === 'result' && v.result.top >= 2 && v.result.greedy.length <= 2 ? `<p class="cjhint" data-beat="2">Stickiest fingers: <b>${v.result.greedy.map(esc).join(' and ')}</b>, with ${v.result.top}.</p>` : '';
    side = `${meter}${verdict || call || '<div class="cjcall empty"></div>'}${greedy}`;
    if (v.phase === 'result' && v.players.some(p => p.crumb)) side += `<p class="cjhint cjwarn" data-beat="2">${v.players.some(p => p.honest) ? 'Crumbs on some faces. Payback is next.' : 'Promises broken, and nobody honest enough to collect.'}</p>`;
  }
  if (pb) {
    const paid = v.pstage === 'show', hits = v.players.filter(p => p.lost).length, none = paid && !v.players.some(p => p.got);
    side = `<div class="cjbig cjpay"><b>Payback</b><span>${paid ? (none ? 'Nobody swiped. How kind.' : `${hits === 1 ? 'One sticky hand pays' : 'The sticky hands pay'} up.`) : 'Kept your promise? Swipe a cookie from someone with crumbs.'}</span></div>
      ${paid ? `<div class="cjmoves">${v.players.filter(p => p.got).map((p, i) => `<p style="--i:${i}"><b>${esc(p.name)}</b> swipes one from <b>${esc(p.got.from)}</b></p>`).slice(0, 6).join('')}</div>` : `<p class="cjhint">One cookie each. Made no promise? No swipe.</p><p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p>`}`;
  }
  const btn = v.phase === 'talk' ? 'Enough talk' : v.phase === 'pick' ? 'Count them' : v.phase === 'count' ? 'Skip ahead' : pb && v.pstage === 'choose' ? 'Show the swipes' : v.n >= v.of ? 'Finish' : 'Next jar';
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel cj cj-${v.phase}" ${v.phase === 'result' ? 'data-scorewait="1600"' : ''}>${head}
    <div class="cjrow"><div class="cjjarbox">${jarSvg(j.mystery ? 0 : j.size, inJar, { mystery: j.mystery, smashed, done: v.phase === 'result' || pb })}</div><div class="cjside">${side}</div></div>
    ${people(v)}<button class="btn ghost" data-host="next">${btn}</button></div>${scores}</div>`;
}

let sel = { key: '', n: null };
const pad = (on, attr) => `<div class="cjpad">${Array.from({ length: MAX_TAKE + 1 }, (_, i) => `<button class="btn ${on === i ? '' : 'ghost'} ${on === i ? 'on' : ''}" ${attr}="${i}">${i}</button>`).join('')}</div>`;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🍪') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points and ${plural(v.cookies)}.</p>`; return; }
  const j = v.jar, jarLine = j.mystery ? `Mystery jar: ${j.lo} to ${j.hi} cookies` : `${j.size} cookies in the jar`;
  const top = `<p class="muted">Jar ${v.n} of ${v.of}${v.double ? ' · counts double' : ''} · ${v.score.toLocaleString()} points</p><p class="tq small">${jarLine}</p>`;
  if (v.phase === 'talk') {
    el.innerHTML = `${top}<p class="say">${v.promise === null ? `Talk it over out loud. Then tell the room how many you'll take. An even split is ${v.fair}.` : `You told the room you'll take ${v.promise}. It shows on the TV. You can change it while the talking lasts.`}</p>${pad(v.promise, 'data-p')}`;
    el.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => send({ type: 'promise', n: +b.dataset.p })));
    return;
  }
  if (v.phase === 'pick') {
    if (v.take !== null) { el.innerHTML = `${top}<h2>You took ${v.take === 0 ? 'none' : v.take}</h2><p class="say">Keep a straight face. The TV counts them up next.</p>`; return; }
    const key = 'j' + v.n; if (sel.key !== key) sel = { key, n: null };
    el.innerHTML = `${top}<p class="say">Now for real: how many do you take? Nobody sees this until the count.${v.promise !== null ? ` You said ${v.promise}.` : ''}</p>${pad(sel.n, 'data-t')}<button class="btn" id="cjgo" ${sel.n === null ? 'disabled' : ''}>${sel.n === null ? 'Tap a number' : sel.n === 0 ? 'Take none' : `Take ${sel.n}`}</button>`;
    el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { sel.n = +b.dataset.t; renderPhone(v, el, send); }));
    el.querySelector('#cjgo').onclick = e => { if (sel.n === null) return; e.target.disabled = true; send({ type: 'take', n: sel.n }); };
    return;
  }
  if (v.phase === 'count') { el.innerHTML = `${top}<h2>Watch the TV…</h2><p class="say">You took ${v.take ? v.take : 'none'}. Here comes the count.</p>`; return; }
  const r = v.result;
  if (v.phase === 'payback') {
    const y = v.pay;
    if (y.stage === 'show') { el.innerHTML = y.lost ? `${top}<h2 class="lose">−${y.lost.toLocaleString()}</h2><p class="say">${y.hits === 1 ? 'One honest hand' : `${y.hits} honest hands`} swiped a cookie from you. Crumbs have consequences.</p>` : y.got ? `${top}<h2 class="win">+${y.got.toLocaleString()}</h2><p class="say">You swiped a cookie from ${esc(y.to)}.</p>` : `${top}<h2>Payback</h2><p class="say">${y.to ? `Too slow. ${esc(y.to)} had nothing left to swipe.` : y.crumb ? 'Nobody swiped from you. Lucky.' : 'Watch the TV.'}</p>`; return; }
    if (y.crumb) { el.innerHTML = `${top}<h2 class="lose">Crumbs on your face</h2><p class="say">You took ${y.over} more than you promised. The ones who kept their word can swipe up to ${plural(y.cap)} back from you.</p>`; return; }
    if (!y.can) { el.innerHTML = `${top}<h2>Payback</h2><p class="say">You made no promise, so there's no swipe for you. Say a number next jar and keep to it.</p>`; return; }
    if (y.to) { el.innerHTML = `${top}<h2>Swiped!</h2><p class="say">One cookie from ${esc(y.to)}. The TV shows it in a moment.</p>`; return; }
    el.innerHTML = `${top}<p class="say">You kept your promise. Swipe one cookie from someone who didn't.</p><div class="cjswipe">${y.marked.map((m, i) => `<button class="btn" data-sw="${i}">${esc(m.name)}<small>${m.score.toLocaleString()} points</small></button>`).join('')}</div>`;
    el.querySelectorAll('[data-sw]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-sw]').forEach(x => (x.disabled = true)); send({ type: 'swipe', i: +b.dataset.sw }); }));
    return;
  }
  const after = r.crumb ? (r.payback ? ' You took more than you promised: the honest ones swipe a cookie next.' : ' You took more than you promised.') : r.honest && r.payback ? ' You kept your promise: a swipe is coming.' : '';
  el.innerHTML = r.smashed ? `${top}<h2 class="lose">Smashed!</h2><p class="say">The room took ${r.total} and the jar held ${r.size}. Nobody gets a crumb.${after}</p>`
    : `${top}<h2 class="${r.gain ? 'win' : ''}">+${r.gain.toLocaleString()}</h2><p class="say">The jar survives. You keep ${v.take ? plural(v.take) : 'nothing, because you took none'}.${after}</p>`;
}

// Characters react (js/tv.js moments): each take as it is counted, the whole room when the jar smashes or survives.
export const moments = v => (v.phase === 'count' && v.stage === 'smash' ? v.players.map(p => [p.name, p.name === v.breaker ? 'wow' : 'sad', p.name === v.breaker ? 1 : 0]) : v.phase === 'count' && v.call ? [[v.call.name, v.call.take >= 6 || (v.call.promise !== null && v.call.take > v.call.promise) ? 'wow' : 'happy', 0]] : v.phase === 'result' && !v.result.smashed ? v.players.filter(p => p.gain).map(p => [p.name, 'happy', 0]) : v.phase === 'payback' && v.pstage === 'show' ? v.players.filter(p => p.lost || p.got).map(p => [p.name, p.lost ? 'sad' : 'happy', 0]) : []);

// The audience calls it while the room takes its cookies: does the jar survive?
export function audienceView(s, pid) { return s.n && ['pick', 'count', 'result'].includes(s.phase) ? audQuiz(s, 'j' + s.n, pid, 'Will this jar survive?', ['It survives', 'It smashes'], s.phase === 'pick') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'pick' && a?.type === 'aud' && (a.pick === 0 || a.pick === 1 || a.pick === '0' || a.pick === '1')) audPick(s, 'j' + s.n, pid, Number(a.pick)); }
export function audienceTv(s) { return s.phase === 'pick' ? `Audience: will it survive?${audCount(s, 'j' + s.n) ? ` (${audCount(s, 'j' + s.n)} in)` : ''}` : s.phase === 'result' ? audQuizLine(s, 'j' + s.n) : ''; }
