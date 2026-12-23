// The Cookie Jar (17 Dec; rebuilt 22 Dec to half the rules after it fell flat with Tom's friends): one jar, a whole room of hands.
// 1. Everyone's share is three cookies, and the jar holds everyone's share plus three spare.
// 2. The jar goes round in random order. Only the player at the jar sees how many are left. They take their share, or
//    sneak one or two extra. Nobody can take less than their share, so every sneaked cookie shows up as a missing one.
// 3. Cookies missing? Everyone says how many they found, true or not. The TV lines the numbers up and shows where they
//    stop adding up. The room argues and votes.
// 4. The TV shows every take. Everyone who voted for a thief takes as many cookies from them as they sneaked: sneak two
//    and each vote costs two, never more than they took from this jar. The last jar counts double.
//    That price per vote is what stops "always take the max" from winning (Tom, 22 Dec: "why they would not just bet
//    max"). In simulated games the player who always sneaks two wins 23% at four players where an even game is 25%, and
//    far less once the others vote with any care; the worst case is six players voting purely at random (26%, even is 17%).
//    Check it again (test/cookiejar.test.js) before touching these numbers.
// While the jar goes round, everyone else at that jar guesses whether the player there takes a fair share or sneaks (23 Dec,
// Tom: up to 105 seconds between turns in a full room). A right guess pays HUNCH.fair or HUNCH.sneak: people sneak about one
// time in four, so always tapping the same button earns the same either way. Small on purpose: a cookie is 100.
// Why (the evaluation, 22 Dec): with typed promises, promising the most and never cheating always won, and an even split
// always fitted, so nobody had a reason to steal or to argue.
// Closeness: going to a shared pot one at a time and seeing only what is left is also a challenge in a TV show; it is on
// the attorney list. Never mention the show anywhere, and never a two-player "share or take" ending (three players at least).
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { nth, winnerLine } from './say.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { knock } from '../knock.js';

// The game's own stylesheet (its screens, colours and backdrop), so new games don't all edit css/app.css.
if (typeof document !== 'undefined' && !document.getElementById('css-cookiejar')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-cookiejar', rel: 'stylesheet', href: new URL('../../css/cookiejar.css?v=3', import.meta.url).href }));

export const REV = '2026-12-23-hunch';   // the guess while you wait; was '2026-12-22-fairshare'
export const meta = {
  id: 'cookiejar',
  name: 'The Cookie Jar',
  min: 3,
  max: 12,
  blurb: 'Three cookies each. Sneak extra if you dare, then talk your way out of it.',
  hold: [],   // every screen runs on its own clock; the remote's Next skips ahead
};

export const HUNCH = { fair: 10, sneak: 30 };
export const SHARE = 3, SPARE = 3, EXTRA = 2, UNIT = 100, FINAL = 2;
// From 8 players two jars go round at once (review pick #11, Tom 19 Dec), so the pass takes about half as long.
export const TWO_AT = 8;
export const TIMES = { turn: 20000, turnFast: 15000, claim: 20000, vote: 45000, voteMin: 15000, named: 3200, namedNobody: 4900, lead: 1200, step: 1500, stepFast: 1100, verdict: 3600, clean: 4800, result: 9000, slam: 4300 };   // slam: the lid comes down on a guilty thief (full screen), before the verdict is read
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// How many jars: bigger rooms get fewer (Tom's flag 19 Dec). Settings' short and long take one off or add two.
export const jarsFor = (n, opts = {}) => { const base = n <= 4 ? 5 : 4; return opts.short ? base - 1 : opts.long ? base + 2 : base; };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const zero = () => Object.fromEntries(players.map(p => [p.pid, 0]));
  const s = {
    game: 'cookiejar', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0, scores: zero(), max: jarsFor(players.length, opts), n: 0,
    lanes: [], order: [], turn: 0, takes: {}, found: {}, claims: {}, votes: {}, tally: {}, thief: null, step: 0, stage: '', stepAt: 0, result: null,
    sneaked: zero(), spotted: zero(), caught: 0, phase: 'pass', deadline: 0, ...(opts.walk ? { nudge: players[1].pid } : {}),   // nudge: the sample round always has a thief
  };
  begin(s, Date.now(), rnd);
  return s;
}
const last = s => s.n >= s.max;
const turnMs = s => (s.players.length > 6 ? TIMES.turnFast : TIMES.turn);
const stepMs = s => (s.players.length > 8 ? TIMES.stepFast : TIMES.step);
const stole = (s, pid) => s.takes[pid] > SHARE;
const laneOf = (s, pid) => s.lanes.find(l => l.order.includes(pid));
const curOf = l => l.order[l.turn];
const JAR_NAMES = ['Jar A', 'Jar B'];
const jarName = (s, l) => (s.lanes.length > 1 ? JAR_NAMES[s.lanes.indexOf(l)] : '');
// What the player at place i should find if everyone before took only their share.
const shouldAt = (l, i) => l.size - SHARE * i;
const missingIn = l => Math.max(0, SPARE - l.left);
const missing = s => s.lanes.reduce((a, l) => a + missingIn(l), 0);
// The players who have something to explain: everyone whose jar came up short.
const suspects = s => s.players.filter(p => missingIn(laneOf(s, p.pid)) > 0).map(p => p.pid);
const claimers = s => suspects(s).filter(p => laneOf(s, p).order[0] !== p);   // whoever went first found a full jar, and everyone knows it

function begin(s, now, rnd) {
  s.n++; const L = s.players.length >= TWO_AT ? 2 : 1, line = shuffle(s.players.map(p => p.pid), rnd);
  s.lanes = Array.from({ length: L }, (_, k) => { const order = line.filter((_, i) => i % L === k), size = order.length * SHARE + SPARE; return { order, turn: 0, size, left: size, deadline: now + turnMs(s) }; });
  s.order = s.lanes.flatMap(l => l.order);
  s.hunch = {}; s.takes = {}; s.found = {}; s.claims = {}; s.votes = {}; s.tally = {}; s.turn = 0; s.thief = null; s.step = 0; s.stage = ''; s.stepAt = 0; s.result = null;
  for (const l of s.lanes) s.found[curOf(l)] = l.left;
  s.phase = 'pass'; s.round++; s.deadline = now + turnMs(s);
}
function took(s, pid, n, now) {
  const l = laneOf(s, pid);
  s.takes[pid] = n; l.left -= n; l.turn++; s.turn++;
  if (s.turn >= s.order.length) return opened(s, now);
  if (l.turn < l.order.length) { s.found[curOf(l)] = l.left; l.deadline = now + turnMs(s); } else l.deadline = 0;
  s.deadline = Math.min(...s.lanes.filter(x => x.deadline).map(x => x.deadline));   // same round: the TV keys on s.turn
}
// The jar is opened. Nothing missing: nobody sneaked, so there is nobody to accuse and the next jar comes.
function opened(s, now) {
  s.round++;
  if (!missing(s)) { s.phase = 'count'; s.stage = 'verdict'; s.step = s.order.length; s.deadline = 0; s.stepAt = now + TIMES.clean; return; }
  for (const l of s.lanes) if (missingIn(l)) s.claims[l.order[0]] = l.size;
  s.phase = 'claim'; s.deadline = now + TIMES.claim;
}
function toVote(s, now) { s.phase = 'vote'; s.votes = {}; s.round++; s.voteAt = now; s.deadline = now + TIMES.vote; }
// Where the numbers stop adding up, going down the line: `from` found one number, `to` found too few after it (or the jar
// itself ended up short after the last player). A player who said nothing is passed over.
export function breaks(s) {
  const out = [];
  for (const l of s.lanes) {
    if (!missingIn(l)) continue;
    let k = 0;
    for (let i = 1; i <= l.order.length; i++) {
      const c = i < l.order.length ? s.claims[l.order[i]] : l.left; if (c === undefined) continue;
      const should = Math.max(0, s.claims[l.order[k]] - SHARE * (i - k));
      if (c !== should) out.push({ from: l.order[k], to: l.order[i] || null, said: s.claims[l.order[k]], next: c, off: should - c, gap: i - k });
      k = i;
    }
  }
  return out;
}
// The Cookie Thief: the one player with the most votes, and never fewer than two.
function toCount(s, now) {
  const tally = {}; for (const v of Object.values(s.votes)) tally[v] = (tally[v] || 0) + 1;
  const top = Math.max(0, ...Object.values(tally)), lead = Object.keys(tally).filter(k => tally[k] === top);
  s.thief = top >= 2 && lead.length === 1 ? lead[0] : null;
  s.tally = tally; s.phase = 'count'; s.stage = 'named'; s.step = 0; s.round++; s.deadline = 0; s.stepAt = now + (s.thief ? TIMES.named : TIMES.namedNobody);   // the longer 'no verdict' line finishes before the count starts
}
function stepCount(s, now) {
  if (s.stage === 'named') { s.stage = 'counting'; s.stepAt = now + TIMES.lead; }
  else if (s.stage === 'counting') {
    // The last take gets its own moment before the verdict.
    if (s.step < s.order.length) { s.step++; s.stepAt = now + stepMs(s); }
    else { s.stage = 'verdict'; s.stepAt = now + TIMES.verdict + (s.thief && stole(s, s.thief) ? TIMES.slam : 0); }
  } else toResult(s, now);
}
function toResult(s, now) {
  const per = UNIT * (last(s) ? FINAL : 1), before = { ...s.scores }, gain = {}, bonus = {}, lost = {}, hunch = {};
  const extra = pid => Math.max(0, s.takes[pid] - SHARE), votesFor = pid => Object.values(s.votes).filter(x => x === pid).length;
  for (const { pid } of s.players) {
    const to = s.votes[pid], right = to !== undefined && stole(s, to);
    lost[pid] = Math.min(s.takes[pid], extra(pid) * votesFor(pid)) * per;
    gain[pid] = s.takes[pid] * per; bonus[pid] = right ? extra(to) * per : 0;
    if (right) s.spotted[pid]++;
    hunch[pid] = Object.entries(s.hunch?.[pid] || {}).reduce((a, [who, sneak]) => a + (stole(s, who) === !!sneak ? (sneak ? HUNCH.sneak : HUNCH.fair) : 0), 0);
    s.sneaked[pid] += extra(pid); s.scores[pid] += gain[pid] + bonus[pid] + hunch[pid] - lost[pid];
  }
  const guilty = s.thief ? stole(s, s.thief) : null; if (guilty) s.caught++;
  { const V = Object.entries(s.votes); for (const { pid } of s.players) if (stole(s, pid)) (s.reel ||= []).push({ who: pid, took: s.takes[pid], caught: s.thief === pid, on: V.filter(([, x]) => x === pid).map(([p]) => p), off: V.filter(([p, x]) => p !== pid && x !== pid).map(([p]) => p) }); }   // for the highlight reel
  s.result = { gain, bonus, lost, hunch, before, guilty, clean: !s.players.some(p => stole(s, p.pid)) };
  audMark(s, 'j' + s.n, guilty ? 0 : 1);
  s.step = s.order.length; s.stage = 'verdict'; s.phase = 'result'; s.round++; s.stepAt = 0; s.deadline = now + TIMES.result;
}

// What the player at the jar may take: their share, or one or two extra (or whatever is there when it is short).
export const takesFor = left => (left <= SHARE ? [left] : Array.from({ length: Math.min(EXTRA, left - SHARE) + 1 }, (_, i) => SHARE + i));
// The numbers a player can say: what they really found and a few either side, never more than could have been there.
export function claimsFor(s, pid) {
  const l = laneOf(s, pid), top = Math.min(shouldAt(l, l.order.indexOf(pid)), s.found[pid] + 2);
  return Array.from({ length: top + 1 }, (_, i) => i).filter(x => x >= s.found[pid] - 3);
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'pass' && a.type === 'take' && curOf(laneOf(s, pid)) === pid) {
    if (takesFor(laneOf(s, pid).left).includes(a.n)) took(s, pid, a.n, now);
  } else if (s.phase === 'pass' && a.type === 'hunch' && (a.sneak === 0 || a.sneak === 1)) {   // about whoever is at your jar now, once, and only until they have taken
    const at = curOf(laneOf(s, pid)); if (!at || at === pid || a.at !== s.order.indexOf(at) || s.hunch?.[pid]?.[at] !== undefined) return s;
    ((s.hunch ||= {})[pid] ||= {})[at] = a.sneak;
  } else if (s.phase === 'claim' && a.type === 'claim' && s.claims[pid] === undefined && claimers(s).includes(pid)) {
    if (claimsFor(s, pid).includes(a.n)) { s.claims[pid] = a.n; if (claimers(s).every(p => s.claims[p] !== undefined)) toVote(s, now); }
  } else if (s.phase === 'vote' && a.type === 'vote') {   // a vote can move while the room argues
    const t = s.players[a.i]; if (!t || t.pid === pid || !suspects(s).includes(t.pid)) return s;
    s.votes[pid] = t.pid;
    // Everyone in: count, but never before the room has had time to argue (the 20 Dec game's last votes took 7 seconds).
    if (s.players.every(p => s.votes[p.pid] !== undefined)) { if (now >= s.voteAt + TIMES.voteMin) toCount(s, now); else s.deadline = s.voteAt + TIMES.voteMin; }
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'pass') skipAt(s, now, Infinity);
  else if (s.phase === 'claim') toVote(s, now);
  else if (s.phase === 'vote') toCount(s, now);
  else if (s.phase === 'count') toResult(s, now);
  else if (s.phase === 'result') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else begin(s, now, rnd); }
  return s;
}
// Whoever is at a jar whose clock has run out (every jar, for the host's skip) gets their share and no more.
function skipAt(s, now, by) { for (const l of [...s.lanes]) if (s.phase === 'pass' && curOf(l) && (by === Infinity || (l.deadline && now >= l.deadline))) took(s, curOf(l), Math.min(SHARE, l.left), now); }
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'count') { if (now >= s.stepAt) stepCount(s, now); return s; }
  if (s.phase === 'pass') { if (s.deadline && now >= s.deadline) skipAt(s, now, now); return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);

// ---------- the host ----------
export const SAY = {
  jar: ['Next jar.', 'A fresh jar.', 'Here is another jar.', 'A new jar. Same temptation.'],
  pass: ['Hands in the jar. Quietly.', 'Now take your cookies. In secret.', 'Nobody is watching. Take your cookies.', 'Time to take your cookies.'],
  claim: ['Some cookies went missing. How many did you find?', 'The jar is short. How many did you find?', 'Somebody got greedy. How many did you find?'],
  vote: ['Who is the Cookie Thief?', 'Who took them?', 'Time to vote. Who took too much?', 'Somebody has crumbs on their face. Vote.'],
  named: ['The room has spoken.', 'We have a suspect.', 'All eyes on one player.'],
  nobody: ['No verdict. If there is a thief, they walk free.', 'The room cannot agree. Nobody is accused.'],
  count: ["Let's count.", 'Now, who took what?', 'Let us see the damage.'],
  guilty: ['Guilty! Caught with crumbs.', 'Caught red-handed.', 'Guilty. Hand them over.', 'A thief, just as you thought.'],
  innocent: ['Innocent! And the real thief gets away with it.', 'Wrong thief.', 'Not guilty. Somebody owes an apology.'],
  free: ['And the real thief gets away with it.', 'Somebody is very quiet right now.'],
  clean: ['Nobody cheated. Suspicious.', 'Shared like grown-ups.', 'Nothing is missing. Fair is fair.'],
};
// Every line above is on the recording list even if the bots' games never reach it.
export const EXTRA_LINES = Object.values(SAY).flat();
export function narration(s) {
  if (s.phase === 'pass' && s.turn === 0) {
    if (s.n === 1) return 'Welcome to The Cookie Jar! Three cookies each. You can sneak one or two extra, but only you see what is left.';
    return `${last(s) ? 'Last jar, and every cookie counts double.' : nth(SAY.jar, s.n)} ${nth(SAY.pass, s.n)}`;
  }
  if (s.phase === 'claim') return nth(SAY.claim, s.n);
  if (s.phase === 'vote') return nth(SAY.vote, s.n);
  if (s.phase === 'over') return 'That is the last of the cookies. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'pass' && s.turn === 0) return s.n === 1 ? { sound: 'fanfare', wait: 1500, title: 'The Cookie Jar', sub: 'Take. Tell. Point the finger.' }
    : { sound: last(s) ? 'drumroll' : 'join', wait: 900, title: last(s) ? 'Last jar' : `Jar ${s.n}`, sub: last(s) ? 'Every cookie counts double' : `Your share is ${SHARE}` };
  if (s.phase === 'claim') return { sound: 'reveal', wait: 400 };
  if (s.phase === 'vote') return { sound: 'vote', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
const SLAM_AT = 1650;   // ms into the lid move (css/knock.css cjslam) when the lid lands: the boom and the crowd wait for it
// A tick as the jar moves on, the suspect, one sound per take, then the verdict.
export function cueEvent(s) {
  const id = `cj${s.n}.`;
  if (s.phase === 'pass' && s.turn > 0) return { id: id + 't' + s.turn, sound: 'pop' };
  if (s.phase !== 'count') return null;
  if (s.stage === 'named') return { id: id + 'named', sound: s.thief ? 'drumroll' : 'pop', say: nth(s.thief ? SAY.named : SAY.nobody, s.n) };
  if (s.stage === 'counting' && s.step > 0) return { id: id + s.step, sound: stole(s, s.order[s.step - 1]) ? 'crowd-ooh' : s.step % 2 ? 'coins' : 'board-ding' };
  if (s.stage === 'counting') return { id: id + 'count', say: nth(SAY.count, s.n) };
  if (!missing(s)) return { id: id + 'v', delay: 300, sound: 'safe', react: 'cheer', say: nth(SAY.clean, s.n), clip: 'jarsafe', clipDelay: 350, live: '<b>Nothing missing!</b><span>Nobody sneaked a thing</span>' };
  const guilty = s.thief && stole(s, s.thief), delay = guilty ? SLAM_AT : 0;
  if (!s.thief) return { id: id + 'v', delay, sound: 'groan', say: nth(SAY.free, s.n) };
  return guilty ? { id: id + 'v', delay, sound: 'boom', loud: true, react: 'cheer', fx: 'boom', shout: 'crowd-guilty', shoutAt: delay + 120, say: nth(SAY.guilty, s.n + s.caught) }
    : { id: id + 'v', delay, sound: 'buzzer', react: 'groan', shout: 'crowd-innocent', shoutAt: delay + 120, say: nth(SAY.innocent, s.n) };
}

// Bots sneak about one time in four, cover for it, and point at the place where the numbers stop adding up.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'pass' && v.mine && rnd() < 0.5) { const o = v.takes; return { type: 'take', n: v.nudge || rnd() < 0.26 ? o[o.length - (rnd() < 0.6 ? 1 : Math.min(2, o.length))] : o[0] }; }
  if (v.phase === 'pass' && v.hunchAt >= 0 && v.hunch === null && rnd() < 0.3) return { type: 'hunch', at: v.hunchAt, sneak: rnd() < 0.3 ? 1 : 0, opt: true };   // opt: nobody waits for it
  if (v.phase === 'claim' && v.claims && v.claim === null && rnd() < 0.3) { const lie = Math.max(0, v.saw - Math.max(0, v.take - SHARE)); return { type: 'claim', n: v.claims.includes(lie) ? lie : v.saw }; }
  if (v.phase === 'vote' && !v.vote && rnd() < 0.2) { const hot = v.suspects.filter(x => x.hot), o = hot.length && rnd() < 0.75 ? hot : v.suspects; return o.length ? { type: 'vote', i: o[Math.floor(rnd() * o.length)].i } : null; }
  return null;
}

// ---------- views ----------
// Nobody but the player at the jar ever gets how many are left; the TV learns it when the jar is opened.
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, n: s.n, of: s.max, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'over') return v;
  const res = s.phase === 'result', counting = s.phase === 'count' || res, dirty = s.phase === 'pass' ? [] : suspects(s);
  v.double = last(s); v.size = s.lanes.reduce((a, l) => a + l.size, 0); v.two = s.lanes.length > 1; v.cols = s.lanes[0].order.length;
  // Votes show live on the TV as they come in (Tom's flag 19 Dec): the room sees the pile-up while it argues.
  const live = {}; if (s.phase === 'vote') for (const t of Object.values(s.votes)) live[t] = (live[t] || 0) + 1;
  const shown = new Set(res || s.stage === 'verdict' ? s.order : s.stage === 'counting' ? s.order.slice(0, s.step) : []);
  const brk = s.phase === 'vote' || counting ? breaks(s) : [];
  // The tiles stand in the order the players went (Tom's flag 19 Dec), so the numbers read left to right.
  v.players = s.order.map(pid => {
    const l = laneOf(s, pid), i = l.order.indexOf(pid), b = brk.find(x => x.to === pid), end = brk.find(x => x.to === null && x.from === pid);
    return {
      name: nameOf(s, pid), score: s.scores[pid], pos: i + 1, jar: jarName(s, l), cleared: s.phase !== 'pass' && !dirty.includes(pid),
      went: s.phase === 'pass' ? s.takes[pid] !== undefined : undefined, now: s.phase === 'pass' ? curOf(l) === pid : s.stage === 'counting' && s.step > 0 && s.order[s.step - 1] === pid,
      claim: s.phase === 'vote' || counting ? s.claims[pid] ?? null : null, said: s.phase === 'claim' ? s.claims[pid] !== undefined : undefined,
      off: b ? b.off : 0, endOff: end ? end.off : 0, hot: brk.some(x => x.from === pid || x.to === pid),
      voted: s.phase === 'vote' ? s.votes[pid] !== undefined : undefined,
      votes: counting ? s.tally[pid] || 0 : s.phase === 'vote' ? live[pid] || 0 : undefined, thief: counting && s.thief === pid,
      take: shown.has(pid) ? s.takes[pid] : null, stole: shown.has(pid) && stole(s, pid),
      gain: res ? s.result.gain[pid] : undefined, bonus: res ? s.result.bonus[pid] : undefined, lost: res ? s.result.lost[pid] : undefined, hunch: res ? s.result.hunch[pid] : undefined,
    };
  });
  if (s.phase === 'pass') v.ats = s.lanes.filter(curOf).map(l => ({ name: nameOf(s, curOf(l)), jar: jarName(s, l), pos: l.turn + 1, of: l.order.length, should: shouldAt(l, l.turn) }));
  else {
    v.jarLeft = s.lanes.reduce((a, l) => a + l.left, 0); v.missing = missing(s); v.short = s.lanes.filter(missingIn).map(l => jarName(s, l)).filter(Boolean);
    v.breaks = brk.map(b => ({ from: nameOf(s, b.from), to: b.to ? nameOf(s, b.to) : '', said: b.said, next: b.next, off: b.off, gap: b.gap }));
  }
  if (counting) {
    v.stage = s.stage; v.step = s.step; v.thief = s.thief ? { name: nameOf(s, s.thief), votes: s.tally[s.thief] } : null;
    const cur = s.stage === 'counting' && s.step > 0 ? s.order[s.step - 1] : null;
    if (cur) v.call = { name: nameOf(s, cur), take: s.takes[cur], stole: stole(s, cur) };
    if (s.stage === 'verdict') v.verdict = { clean: !v.missing, guilty: s.thief ? stole(s, s.thief) : null, thieves: s.players.filter(p => stole(s, p.pid)).map(p => { const x = s.takes[p.pid] - SHARE, by = s.tally[p.pid] || 0; return { name: p.name, extra: x, by, lost: Math.min(s.takes[p.pid], x * by) }; }) };
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, n: s.n, of: s.max, score: s.phase === 'result' ? s.result.before[pid] : s.scores[pid] };
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); v.sneaked = s.sneaked[pid]; return v; }
  const l = laneOf(s, pid), pos = l.order.indexOf(pid);
  v.double = last(s); v.take = s.takes[pid] ?? null; v.jarName = jarName(s, l); v.first = pos === 0;
  if (v.take !== null) v.saw = s.found[pid];   // what you found when the jar reached you: yours to tell or not
  if (s.phase === 'pass') {
    v.mine = curOf(l) === pid; v.pos = pos + 1; v.ahead = pos - l.turn; v.at = curOf(l) ? nameOf(s, curOf(l)) : ''; v.turn = s.turn;
    if (curOf(l) && !v.mine) { v.hunchAt = s.order.indexOf(curOf(l)); v.hunch = s.hunch?.[pid]?.[curOf(l)] ?? null; }
    if (v.mine) { v.jarLeft = l.left; v.should = shouldAt(l, pos); v.prev = pos ? nameOf(s, l.order[pos - 1]) : ''; v.takes = takesFor(l.left); if (s.nudge === pid) v.nudge = true; }   // only at the jar
  } else { v.missing = missingIn(l); v.cleared = !v.missing; }
  if (s.phase === 'claim') { v.claim = s.claims[pid] ?? null; if (claimers(s).includes(pid)) { v.claims = claimsFor(s, pid); v.should = shouldAt(l, pos); } }
  if (s.phase === 'vote') {
    const hot = new Set(breaks(s).flatMap(b => [b.from, b.to])), sus = suspects(s);
    v.claim = s.claims[pid] ?? null; v.vote = s.votes[pid] ? nameOf(s, s.votes[pid]) : '';
    v.suspects = s.players.map((p, i) => ({ i, pid: p.pid, name: p.name, claim: s.claims[p.pid] ?? null, hot: hot.has(p.pid), at: s.order.indexOf(p.pid) })).filter(x => x.pid !== pid && sus.includes(x.pid)).sort((a, b) => a.at - b.at).map(({ pid: _, at, ...x }) => x);
  }
  if (s.phase === 'count') { v.suspect = s.thief ? nameOf(s, s.thief) : ''; v.clean = !missing(s); }
  if (s.phase === 'result') { const r = s.result; v.result = { gain: r.gain[pid], bonus: r.bonus[pid], lost: r.lost[pid], hunch: r.hunch?.[pid] || 0, me: s.thief === pid, guilty: r.guilty, clean: r.clean, voted: s.votes[pid] ? nameOf(s, s.votes[pid]) : '', stole: stole(s, pid) }; }
  return v;
}

// ---------- renderers ----------
// The jar, drawn: glass, a lid, and one cookie for every cookie inside (a single <use> each, so a full jar stays
// cheap to draw). `left` cookies are still in it; it wears a cloth until it is opened.
const COOKIE = '<symbol id="cjc" viewBox="-12 -12 24 24"><circle r="11" fill="#d39a55" stroke="#8c5a26" stroke-width="1.6"/><circle cx="-4" cy="-3" r="2.1" fill="#5a3416"/><circle cx="4" cy="-5" r="1.7" fill="#5a3416"/><circle cx="3" cy="4" r="2.2" fill="#5a3416"/><circle cx="-5" cy="5" r="1.5" fill="#5a3416"/></symbol>';
// The 3D set's cookie (tools/clips/restkit.py), in the same place and size as the drawn one.
const COOKIE3 = '<symbol id="cjc" viewBox="0 0 24 24"><image href="art/cookiejar/cookie.webp?v=2" width="24" height="24"/></symbol>';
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
  // Covered while the jar goes round: a checked tea towel draped over the whole jar, lid and all (Tom, 18 Dec: the old
  // cover inside the glass looked like juice).
  const cloth = o.mystery ? '<defs><pattern id="cjgm" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#f6ead2"/><rect width="18" height="36" fill="#d9584b" opacity=".55"/><rect width="36" height="18" fill="#d9584b" opacity=".55"/></pattern></defs><path d="M82 30 Q160 2 238 30 Q300 60 306 150 L316 372 L290 398 L262 378 L232 404 L200 380 L160 406 L122 380 L90 404 L58 378 L30 398 L4 372 L14 150 Q20 60 82 30 Z" fill="url(#cjgm)" stroke="#b9a988" stroke-width="3"/><path d="M96 60 Q84 210 70 376 M160 40 Q158 200 160 384 M224 60 Q236 210 250 376" fill="none" stroke="#8c7a55" stroke-width="3" opacity=".35"/><circle cx="160" cy="214" r="54" fill="#fff7e6" stroke="#b9a988" stroke-width="3"/><text x="160" y="244" text-anchor="middle" font-size="84" font-weight="900" fill="#b0463b">?</text>' : '';
  return `<svg class="cjjar ${o.done ? 'done' : ''} ${o.mystery ? 'mystery' : ''}" viewBox="0 0 320 420" aria-hidden="true"><defs>${typeof document !== 'undefined' && document.body.classList.contains('world') && !document.body.classList.contains('phone') ? COOKIE3 : COOKIE}</defs>
    <g class="cjbody"><rect x="96" y="26" width="128" height="40" rx="12" fill="#c8372d"/><rect x="84" y="56" width="152" height="26" rx="10" fill="#e0483c"/>
    <path class="cjglass" d="M70 82 H250 Q296 104 296 160 V372 Q296 404 262 404 H58 Q24 404 24 372 V160 Q24 104 70 82 Z"/>
    <g class="cjcookies">${cookies}</g>${cloth}
    <path class="cjshine" d="M52 150 Q46 240 52 340" /></g></svg>`;
}
const plural = n => `${n} cookie${n === 1 ? '' : 's'}`;
const ord = n => ['1st', '2nd', '3rd'][n - 1] || n + 'th';
const pts = n => `+${n.toLocaleString()}`;
function people(v) {
  const many = v.players.length > 8 ? 'many' : v.players.length > 6 ? 'some' : '';
  const res = v.phase === 'result', counting = v.phase === 'count' || res;
  return `<div class="cjppl ${many}" ${v.two ? `style="grid-template-columns:repeat(${v.cols},minmax(0,1fr))"` : ''}>${v.players.map(p => {
    const shown = p.take !== null;
    // While the room votes, the empty take slot shows how many are accusing this player, live (Tom's flag 19 Dec).
    const acc = v.phase === 'vote' && p.votes ? `${p.votes} accusing` : '';
    const pop = shown && v.phase === 'count' && v.stage === 'counting' ? ` data-pop="cj${v.n}-${esc(p.name)}" data-snd="none"` : acc ? ` data-pop="cjvc${v.n}-${esc(p.name)}-${p.votes}" data-snd="none"` : '';
    // The pill: where they are in the line, then the number they say they found.
    const say = v.phase === 'pass' ? (p.went ? 'been ✓' : p.now ? 'at the jar' : (p.jar ? `${p.jar.slice(-1)} · ` : '') + ord(p.pos)) : p.cleared ? 'all there' : v.phase === 'claim' ? (p.said ? 'ready ✓' : 'thinking…') : p.claim === null ? 'says nothing' : `found ${p.claim}`;
    let foot = '';
    if (v.phase === 'vote') foot = `<small class="cjsw ${p.voted ? 'done' : ''}">${p.voted ? 'voted ✓' : 'thinking…'}</small>`;
    if (counting && p.votes) foot = `<small class="cjsw votes">${p.votes} vote${p.votes === 1 ? '' : 's'}</small>`;
    if (res) foot += `<small class="cjgain ${p.gain ? '' : 'zero'}" data-beat="1">${p.gain ? pts(p.gain) : '0'}</small>${p.lost ? `<small class="cjgain lose" data-beat="2">−${p.lost.toLocaleString()}</small>` : ''}${p.bonus + p.hunch ? `<small class="cjgain bonus" data-beat="2">${pts(p.bonus + p.hunch)}</small>` : ''}`;
    if (many && res) foot = `<span class="cjline">${foot}</span>`;   // a full room: votes and points on one line, so the cards stay big enough to read
    const tot = res || v.phase === 'pass' ? `<small class="cjtot"${res ? ' data-beat="2"' : ''}>${p.score.toLocaleString()}</small>` : '';
    const tag = p.thief ? `<u class="cjcrumb">${v.verdict ? (v.verdict.guilty ? 'thief!' : 'innocent') : 'suspect'}</u>` : '';
    // Where the numbers stop adding up: a mark on the edge between two tiles, or after the last one.
    const gap = v.phase !== 'vote' ? '' : (p.off ? `<i class="cjgap">${p.off > 0 ? '−' : '+'}${Math.abs(p.off)}</i>` : '') + (p.endOff ? `<i class="cjgap end">${p.endOff > 0 ? '−' : '+'}${Math.abs(p.endOff)}</i>` : '');
    return `<div class="cjp ${p.now ? 'now' : ''} ${v.phase === 'vote' && p.votes ? 'accused' : ''} ${shown ? 'shown' : ''} ${p.stole ? 'broke' : shown ? 'kept' : ''} ${p.thief ? 'crumbed' : ''} ${p.cleared && !counting ? 'cleared' : ''}">${gap}<i class="tface" data-face="${esc(p.name)}"></i>${tag}<b>${esc(p.name)}</b>
      <span class="cjsay">${say}</span>
      <em class="cjtook ${acc ? 'acc' : ''}"${pop}>${shown ? `${p.take} 🍪` : acc}</em>
      ${foot}${tot}</div>`;
  }).join('')}</div>`;
}
// One sentence per place where the numbers stop adding up. It says what does not fit, never who did it.
function breakLine(b) {
  if (!b.to) return `<b>${esc(b.from)}</b> says ${b.said}, so ${Math.max(0, b.said - SHARE * b.gap)} should be left. There ${b.next === 1 ? 'is' : 'are'} ${b.next || 'none'}.`;
  return `<b>${esc(b.from)}</b> says ${b.said}, then <b>${esc(b.to)}</b> says ${b.next}. That should be ${b.next + b.off}.`;
}
// Guilty: the thief reaches into the jar and the lid comes down on the arm (22 Dec, css/knock.css). Full screen, js/tv.js
// hoistStages plays it once with these sounds; the boom and the crowd come from cueEvent at SLAM_AT.
const slamStage = name => `<div class="ipstage cjslam" data-ms="${TIMES.slam}" data-snds="whoosh@550,thud@1650,noise-boing@2750"><p class="ipq">Hand in the jar?</p><div class="cjs"><div class="cjsarm"><i class="cjsa"></i><i class="ipbig" data-face="${esc(name)}"></i></div><i class="cjsjar"></i><i class="cjslid"></i><span class="cjsstars"><i>★</i><i>★</i><i>★</i></span></div><p class="mlsay"><b>${esc(name)}</b><em>Guilty!</em></p></div>`;
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  if (v.phase === 'over') { el.innerHTML = `<div class="stage"><div class="panel cj"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scores}</div>`; return; }
  const clock = `<p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p>`;
  const head = `<p class="cat">Jar ${v.n} of ${v.of}${v.double ? ' · every cookie counts double' : ''}</p>`;
  const gone = v.missing ? `<div class="cjmeter over"><b>${v.missing}</b><span>missing${v.short.length === 1 ? ` from ${v.short[0]}` : ''}</span></div>` : '';
  let side = '';
  if (v.phase === 'pass') side = `<div class="cjbig share"><b>${SHARE}</b><span>cookies each<small>Sneak 1 or 2 extra, but every vote against you costs that many</small></span></div>${v.ats.map(a => `<div class="cjcall ${v.two ? 'cjlane' : ''}"><i class="tface" data-face="${esc(a.name)}"></i><p><b>${esc(a.name)}</b> is at ${a.jar || 'the jar'}<small class="kept">${a.should} should be in there</small></p></div>`).join('')}${clock}`;
  if (v.phase === 'claim') side = `${gone}<p class="cjdo">How many did you find?</p><p class="cjhint">Answer on your phone. You can lie.</p>${clock}`;
  if (v.phase === 'vote') side = `${gone}<p class="cjdo">Who is the Cookie Thief?</p>${v.breaks.slice(0, 2).map(b => `<p class="cjbreak">${breakLine(b)}</p>`).join('')}${v.breaks.length > 2 ? `<p class="cjhint">And ${v.breaks.length - 2} more.</p>` : ''}${clock}`;
  if (v.phase === 'count' || v.phase === 'result') {
    const call = v.call ? `<div class="cjcall" data-pop="cjc${v.n}-${v.step}" data-snd="none"><i class="tface" data-face="${esc(v.call.name)}"></i><p><b>${esc(v.call.name)}</b> took <em>${v.call.take || 'none'}</em><small class="${v.call.stole ? 'broke' : 'kept'}">${v.call.stole ? `sneaked ${v.call.take - SHARE} extra!` : v.call.take < SHARE ? 'the jar ran out' : 'a fair share'}</small></p></div>` : '';
    const suspect = v.thief ? `<div class="cjverdict wait"><b>${esc(v.thief.name)}</b><span>The room's Cookie Thief, with ${v.thief.votes} votes. Guilty?</span></div>` : '<div class="cjverdict wait"><b>No verdict</b><span>The room could not agree on a thief.</span></div>';
    let verdict = '';
    if (v.verdict) {
      const d = v.verdict, pop = v.phase === 'count' ? ` data-pop="cjv${v.n}" data-snd="none"` : '';
      // One line per thief: what they sneaked, and what the votes against them cost.
      const line = x => `<span><b class="cjn">${esc(x.name)}</b> sneaked ${x.extra}. ${x.by ? `${x.by} vote${x.by === 1 ? '' : 's'}: loses ${x.lost}.` : 'Nobody noticed.'}</span>`;
      verdict = d.clean ? `<div class="cjverdict ok"${pop}><b>Nothing missing!</b><span>Everyone took their share, and nobody sneaked a thing.</span></div>`
        : `<div class="cjverdict smash"${pop}><b>${d.guilty ? 'Guilty!' : d.guilty === false ? 'Innocent!' : 'No verdict'}</b>${d.thieves.slice(0, 3).map(line).join('')}${d.thieves.length > 3 ? `<span>And ${d.thieves.length - 3} more.</span>` : ''}</div>`;
    }
    side = `${v.verdict?.clean ? '' : gone}${verdict || call || suspect}`;
  }
  if (v.phase === 'vote' || v.phase === 'count') knock('jar', 'jar-lid', 'jar-arm');
  if (v.phase === 'count' && v.verdict?.guilty) side += slamStage(v.thief.name);
  const btn = v.phase === 'pass' ? 'Skip this turn' : v.phase === 'claim' ? 'Move on' : v.phase === 'vote' ? 'Count the votes' : v.phase === 'count' ? 'Skip ahead' : v.n >= v.of ? 'Finish' : 'Next jar';
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel cj cj-${v.phase}" ${v.phase === 'result' ? 'data-scorewait="1600"' : ''}>${head}
    <div class="cjrow ${v.players.length > 8 ? 'full' : ''}"><div class="cjjarbox">${jarSvg(v.phase === 'pass' ? 0 : v.size, v.phase === 'pass' ? 0 : v.jarLeft, { mystery: v.phase === 'pass', done: v.phase === 'result' })}</div><div class="cjside">${side}</div></div>
    ${people(v)}<button class="btn ghost" data-host="next">${btn}</button></div>${scores}</div>`;
}

let atJar = { n: '', at: 0 };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🍪') : esc(v.winner)}</h2><p class="say">You finished ${ord(v.place)}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points${v.sneaked ? `, and sneaked ${plural(v.sneaked)}` : ' and never sneaked a cookie'}.</p>`; return; }
  const top = `<p class="muted">Jar ${v.n} of ${v.of}${v.double ? ' · counts double' : ''} · ${v.score.toLocaleString()} points</p>`;
  const once = (sel, msg) => el.querySelectorAll(sel).forEach(b => (b.onclick = () => { el.querySelectorAll(sel).forEach(x => (x.disabled = true)); send(msg(b)); }));
  const mine = v.take === null ? '' : `You found ${v.saw} and took ${v.take || 'none'}.`;
  if (v.phase === 'pass') {
    if (!v.mine && v.hunchAt >= 0) {
      const said = v.hunch !== null;
      el.innerHTML = `${top}<h2>${esc(v.at)} is at ${v.jarName || 'the jar'}</h2><p class="say">${v.take !== null ? `You found ${v.saw} and took ${v.take || 'none'}. Only you know that. Remember it.` : `${v.ahead === 1 ? "You're next." : `You're ${ord(v.pos)} in line.`} Your share is ${SHARE}.`}</p><p class="say cjask">${said ? `Your guess: ${v.hunch ? 'they sneak extra' : 'they take a fair share'}. Worth +${v.hunch ? HUNCH.sneak : HUNCH.fair} if you're right.` : 'While you wait: what will they do?'}</p>${said ? '' : `<div class="cjtake cjhunch">${[['They play fair', HUNCH.fair], ['They sneak', HUNCH.sneak]].map(([w, n], i) => `<button class="btn ghost" data-opt data-h="${i}">${w}<small>+${n} if right</small></button>`).join('')}</div>`}`;
      once('[data-h]', b => ({ type: 'hunch', at: v.hunchAt, sneak: +b.dataset.h })); return;
    }
    if (!v.mine) { el.innerHTML = v.take !== null ? `${top}<h2>You took ${v.take || 'none'}</h2><p class="say">You found ${v.saw} in ${v.jarName || 'the jar'}. Only you know that. Remember it.</p>` : `${top}<h2>${v.ahead === 1 ? "You're next" : `You're ${ord(v.pos)} in line`}</h2><p class="say">${esc(v.at)} is at ${v.jarName || 'the jar'}. Your share is ${SHARE}.</p>`; return; }
    const short = v.should - v.jarLeft;
    el.innerHTML = `${top}<h2 class="win">${v.jarLeft} in ${v.jarName || 'the jar'}</h2><p class="say">${short > 0 ? `There should be ${v.should}. <b class="cjwarn">${plural(short)} already missing!</b>` : v.prev ? 'Nobody has sneaked any yet.' : 'You are first.'} Only you can see this.</p><div class="cjtake">${v.takes.map(n => `<button class="btn ${n > SHARE ? 'ghost' : ''}" data-t="${n}">${n > SHARE ? `Sneak ${n - SHARE} extra<small>lose ${n - SHARE} for each vote against you</small>` : n === SHARE ? `Take my share<small>${n} cookies</small>` : n ? `Take the last ${n}<small>that is all there is</small>` : 'It is empty!<small>no cookies for you</small>'}</button>`).join('')}</div>`;
    // The jar can arrive just as a guess about the player before is being tapped: that tap must not take cookies.
    if (atJar.n !== v.n + '.' + v.turn) atJar = { n: v.n + '.' + v.turn, at: Date.now() };
    el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { if (Date.now() - atJar.at < 600) return; el.querySelectorAll('[data-t]').forEach(x => (x.disabled = true)); send({ type: 'take', n: +b.dataset.t }); })); return;
  }
  if (v.phase === 'claim') {
    if (v.cleared) { el.innerHTML = `${top}<h2>You're in the clear</h2><p class="say">Nothing is missing from ${v.jarName}. The other jar has some explaining to do.</p>`; return; }
    if (!v.claims) { el.innerHTML = `${top}<h2>You went first</h2><p class="say">Everyone knows the jar was full when you got there. You took ${v.take}.</p>`; return; }
    if (v.claim !== null) { el.innerHTML = `${top}<h2>You said ${v.claim}</h2><p class="say">${v.claim === v.saw ? 'And that is the truth.' : `You really found ${v.saw}. Keep a straight face.`}</p>`; return; }
    el.innerHTML = `${top}<h2>How many did you find?</h2><p class="say">${plural(v.missing)} missing. ${mine}${v.should > v.saw ? ` There should have been ${v.should}.` : ''} The TV will show what you say.</p><div class="cjpad ${v.claims.length === 4 ? 'two' : ''}">${v.claims.map(n => `<button class="btn ghost" data-c="${n}">${n}<small>${n === v.saw ? 'the truth' : '&nbsp;'}</small></button>`).join('')}</div>`;
    once('[data-c]', b => ({ type: 'claim', n: +b.dataset.c })); return;
  }
  if (v.phase === 'vote') {
    el.innerHTML = `${top}<h2>${v.vote ? `You accuse ${esc(v.vote)}` : 'Who took extra?'}</h2><p class="say">${v.vote ? 'You can still change your mind.' : `${mine} Spot a thief and you take what they sneaked.`}</p><div class="cjswipe ${v.suspects.length > 4 ? 'many' : ''}">${v.suspects.map(m => `<button class="btn ${m.name === v.vote ? '' : 'ghost'}" data-sw="${m.i}">${esc(m.name)}<small>${m.claim === null ? 'says nothing' : `says ${m.claim}`}</small></button>`).join('')}</div>`;
    el.querySelectorAll('[data-sw]').forEach(b => (b.onclick = () => send({ type: 'vote', i: +b.dataset.sw }))); return;
  }
  if (v.phase === 'count') { el.innerHTML = `${top}<h2>${v.clean ? 'Nothing missing!' : 'Watch the TV…'}</h2><p class="say">${v.clean ? 'Everyone took their share.' : v.suspect ? `The room accuses ${esc(v.suspect)}.` : 'The room could not agree on a thief.'}</p>`; return; }
  const r = v.result, net = r.gain + r.bonus + r.hunch - r.lost, sneak = v.take - SHARE;
  const why = [r.stole ? (r.lost ? `You sneaked ${sneak}, and the votes cost you ${r.lost.toLocaleString()}.` : `You sneaked ${sneak} and nobody noticed.`) : r.me ? 'They accused you, and you were innocent.' : r.clean ? 'Nobody sneaked any.' : '',
    r.voted ? (r.bonus ? `You spotted ${esc(r.voted)}: +${r.bonus.toLocaleString()}.` : `${esc(r.voted)} took a fair share.`) : '', r.hunch ? `Your guesses while you waited: +${r.hunch}.` : ''].filter(Boolean).join(' ');
  el.innerHTML = `${top}<h2 class="${r.lost ? 'lose' : net > 0 ? 'win' : ''}">${r.lost ? 'Caught!' : net ? pts(net) : '0'}</h2><p class="say">${why || `You keep ${plural(v.take)}.`}</p>`;
}

// Characters react (js/tv.js moments): a sneaked cookie as it is counted, then the accused, then everyone's points.
export const moments = v => (v.phase === 'count' && v.verdict ? v.players.filter(p => p.thief).map(p => [p.name, v.verdict.guilty ? 'sad' : 'happy', 0]) : v.phase === 'count' && v.call ? [[v.call.name, v.call.stole ? 'wow' : 'happy', 0]] : v.phase === 'result' ? v.players.filter(p => p.bonus || p.lost).map(p => [p.name, p.lost ? 'sad' : 'happy', 0]) : []);

// The audience calls it while the jar goes round: will the room catch a thief?
export function audienceView(s, pid) { return s.n && ['pass', 'claim', 'vote', 'count', 'result'].includes(s.phase) ? audQuiz(s, 'j' + s.n, pid, 'Will the room catch a thief?', ['A thief is caught', 'Nobody is caught'], s.phase === 'pass') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'pass' && a?.type === 'aud' && ['0', '1'].includes(String(a.pick))) audPick(s, 'j' + s.n, pid, Number(a.pick)); }
export function audienceTv(s) { return s.phase === 'pass' ? `Audience: will a thief be caught?${audCount(s, 'j' + s.n) ? ` (${audCount(s, 'j' + s.n)} in)` : ''}` : s.phase === 'result' ? audQuizLine(s, 'j' + s.n) : ''; }

// End awards for the shared ceremony: who sneaked the most all night (caught or not), and who spotted thieves most often.
// A tie at the top gives no award.
export function endAwards(s) {
  const best = o => { const top = Math.max(0, ...Object.values(o)), who = Object.keys(o).filter(p => o[p] === top); return top >= 2 && who.length === 1 ? [nameOf(s, who[0]), top] : null; };
  const m = best(s.sneaked), d = best(s.spotted);
  return [...(m ? [['🍪 Biggest cookie monster', m[0], `${plural(m[1])} sneaked`]] : []), ...(d ? [['🔎 Best detective', d[0], `${d[1]} right accusations`]] : [])];
}

// The highlight reel (js/reel.js): the biggest theft the room caught, then the biggest one it did not.
export function reelPicks(s) {
  const all = s.reel || [], big = (a, b) => b.took - a.took || b.off.length - a.off.length, got = all.filter(x => x.caught && x.on.length).sort(big)[0], free = all.filter(x => !x.caught && x.off.length).sort(big)[0];
  return [got && { kind: 'got', ...got }, free && { kind: 'free', ...free }].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => quote({ kick: x.kind === 'got' ? 'Caught with a hand in the jar' : x.on.length ? 'Got away with it' : `Nobody suspected ${nameOf(s, x.who)}`, ask: `A fair share is ${SHARE} cookies`, text: `Took ${x.took} cookies`, by: [nameOf(s, x.who)], byLine: 'It was', crowd: (x.kind === 'got' ? x.on : x.off).map(p => nameOf(s, p)), mood: x.kind === 'got' ? 'happy' : 'wow', foot: x.kind === 'got' ? (x.on.length === 1 ? 'One player knew' : `${x.on.length} players knew`) : (x.off.length === 1 ? 'One player blamed someone else' : `${x.off.length} players blamed someone else`), end: x.kind === 'got' ? 'cheer' : 'laugh' }));
}
