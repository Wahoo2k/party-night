// The Cookie Jar (17 Dec, rebuilt 18 Dec to Tom's design): one shared jar, a whole room of hands.
// 1. Everyone types how many cookies they will take. It shows on the TV and nobody can skip it.
// 2. The jar goes round, smallest promise first (ties in random order; Tom, 18 Dec: so a big promise is not free,
//    it sends you to the back of the line). Only the player at the jar sees how many are left, and takes in secret
//    (never more than double an even share, so going first can't empty it).
// 3. The jar is opened: the room sees how many are gone, argues, and votes for one Cookie Thief.
// 4. The TV shows every take. A guilty thief (took more than promised) loses this jar's cookies to the players who
//    voted for them; an innocent one is paid a cookie by each of them. If nobody broke a promise, everyone gets one.
// Leftovers go into the next jar and the last jar counts double.
// Closeness: going to a shared pot one at a time and seeing only what is left is also a challenge in a TV show
// (Beast Games, episode 8). Tom was told on 17 Dec and chose to build it; it is on the attorney list. Ours is cookies
// for points over several jars with public promises and a vote: no cash, no elimination, and nothing named or styled
// after the show. Never mention the show anywhere. Never a two-player "share or take" ending (needs three players).
import { esc } from '../ui.js';
import { nth, winnerLine } from './say.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';

// The game's own stylesheet (its screens, colours and backdrop), so new games don't all edit css/app.css.
if (typeof document !== 'undefined' && !document.getElementById('css-cookiejar')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-cookiejar', rel: 'stylesheet', href: new URL('../../css/cookiejar.css', import.meta.url).href }));

export const REV = '2026-12-19-twojars';
export const meta = {
  id: 'cookiejar',
  name: 'The Cookie Jar',
  min: 3,
  max: 12,
  blurb: 'Promise what you will take. Then the jar goes round, and only you see what is left.',
  hold: [],   // every screen runs on its own clock; the remote's Next skips ahead
};

export const MAX_TAKE = 10, UNIT = 100, FINAL = 2;
// From 8 players the cookies go round in two jars at once (review pick #11, Tom 19 Dec): the line splits in two by
// promise (smallest first in each), each jar holds half, so the pass takes about half as long.
export const TWO_AT = 8;
export const TIMES = { talk: 30000, turn: 20000, turnFast: 15000, vote: 30000, voteMin: 4500, named: 3200, namedNobody: 4900, lead: 1200, step: 1500, stepFast: 1100, verdict: 3600, result: 9000 };
const MULTS = [3, 3.5, 2.5, 4, 3, 3.5, 2.5];   // cookies per player, jar by jar (shuffled): never quite enough for the greedy
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// How many jars: a jar takes longer the more hands go in it, so bigger rooms get fewer (Tom's flag 19 Dec: six jars
// with six players was too long). About ten minutes either way; Settings' short and long take one off or add two.
export const jarsFor = (n, opts = {}) => { const base = n <= 4 ? 5 : 4; return opts.short ? base - 1 : opts.long ? base + 2 : base; };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const n = players.length, max = jarsFor(n, opts);
  const mults = shuffle([...MULTS], rnd), jars = [];
  for (let i = 0; i < max; i++) {
    const last = i === max - 1, size = Math.max(n * 2, Math.round(n * (last ? 3.5 : mults[i % mults.length])));
    jars.push(last ? { size, base: size, double: true } : { size, base: size });
  }
  const s = {
    game: 'cookiejar', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    jars, max, n: 0, carry: 0, promises: {}, takes: {}, order: [], turn: 0, left: 0, sawLeft: {}, votes: {}, thief: null, step: 0, stage: '', stepAt: 0, result: null,
    kept: {}, broke: {}, cookies: Object.fromEntries(players.map(p => [p.pid, 0])), caught: 0, phase: 'talk', deadline: 0,
  };
  begin(s, Date.now());
  return s;
}
const J = s => s.jars[s.n - 1];
const last = s => s.n >= s.max;
const fairOf = s => Math.floor(J(s).size / s.players.length);
// The most one player may take: double an even share (and never more than ten).
export const capOf = s => Math.max(2, Math.min(MAX_TAKE, fairOf(s) * 2));
const turnMs = s => (s.players.length > 6 ? TIMES.turnFast : TIMES.turn);
const stepMs = s => (s.players.length > 8 ? TIMES.stepFast : TIMES.step);
const brokeIt = (s, pid) => s.takes[pid] > s.promises[pid];
// How many should still be in the jar when it reaches the player at position i, if everyone before kept their word.
const laneOf = (s, pid) => (s.lanes || []).find(l => l.order.includes(pid));
const curOf = l => l.order[l.turn];
const JAR_NAMES = ['Jar A', 'Jar B'];
const jarName = (s, l) => (s.lanes.length > 1 ? JAR_NAMES[s.lanes.indexOf(l)] : '');
const shouldAt = (s, pid) => { const l = laneOf(s, pid), i = l.order.indexOf(pid); return Math.max(0, l.size - l.order.slice(0, i).reduce((a, q) => a + s.promises[q], 0)); };
const promisedSoFar = s => s.players.reduce((a, p) => a + (s.promises[p.pid] ?? 0), 0);

function begin(s, now) {
  s.n++;
  const j = J(s);
  if (s.carry) { j.size += s.carry; j.carry = s.carry; }   // what the last jar had left over goes into this one
  s.carry = 0; s.promises = {}; s.takes = {}; s.order = []; s.lanes = []; s.turn = 0; s.left = j.size; s.sawLeft = {}; s.votes = {}; s.thief = null; s.step = 0; s.stage = ''; s.result = null;
  s.phase = 'talk'; s.round++; s.deadline = now + TIMES.talk;
}
function toPass(s, now, rnd) {
  for (const p of s.players) if (s.promises[p.pid] === undefined) s.promises[p.pid] = Math.min(capOf(s), fairOf(s));   // nobody skips the promise
  // Smallest promise goes to the jar first; a big promise waits at the back (Tom, 18 Dec). Ties in random order.
  s.order = shuffle(s.players.map(p => p.pid), rnd).sort((a, b) => s.promises[a] - s.promises[b]); s.turn = 0; s.left = J(s).size;
  const L = s.players.length >= TWO_AT ? 2 : 1, size = J(s).size;
  s.lanes = Array.from({ length: L }, (_, k) => { const sz = k === 0 ? Math.ceil(size / L) : Math.floor(size / L); return { order: s.order.filter((_, i) => i % L === k), turn: 0, size: sz, left: sz, deadline: now + turnMs(s) }; });
  for (const l of s.lanes) s.sawLeft[curOf(l)] = l.left;
  s.phase = 'pass'; s.round++; s.deadline = now + turnMs(s);
}
function took(s, pid, n, now) {
  const l = laneOf(s, pid);
  s.takes[pid] = n; s.left -= n; s.turn++; (s.ate ||= {})[pid] = (s.ate[pid] || 0) + n;
  l.left -= n; l.turn++;
  if (s.turn >= s.order.length) return toVote(s, now);
  if (l.turn < l.order.length) { s.sawLeft[curOf(l)] = l.left; l.deadline = now + turnMs(s); } else l.deadline = 0;
  s.deadline = Math.min(...s.lanes.filter(x => x.deadline).map(x => x.deadline));   // same round: the TV keys on s.turn
}
function toVote(s, now) { s.phase = 'vote'; s.votes = {}; s.round++; s.voteAt = now; s.deadline = now + TIMES.vote; }
// The Cookie Thief: the one player with the most votes, and at least a third of the room (never fewer than two).
function toCount(s, now) {
  const tally = {}; for (const v of Object.values(s.votes)) if (v) tally[v] = (tally[v] || 0) + 1;
  const top = Math.max(0, ...Object.values(tally)), lead = Object.keys(tally).filter(k => tally[k] === top);
  s.thief = top >= Math.max(2, Math.ceil(s.players.length / 3)) && lead.length === 1 ? lead[0] : null;
  s.tally = tally; s.phase = 'count'; s.stage = 'named'; s.step = 0; s.round++; s.deadline = 0; s.stepAt = now + (s.thief ? TIMES.named : TIMES.namedNobody);   // the longer 'no verdict' line finishes before the count starts
}
function stepCount(s, now, rnd) {
  if (s.stage === 'named') { s.stage = 'counting'; s.stepAt = now + TIMES.lead; }
  else if (s.stage === 'counting') {
    s.step++;
    if (s.step >= s.order.length) { s.stage = 'verdict'; s.stepAt = now + stepMs(s) + TIMES.verdict; } else s.stepAt = now + stepMs(s);
  } else toResult(s, now, rnd);
}
function toResult(s, now, rnd = Math.random) {
  const j = J(s), k = j.double ? FINAL : 1, per = UNIT * k;
  const gain = Object.fromEntries(s.players.map(p => [p.pid, s.takes[p.pid] * per])), swing = Object.fromEntries(s.players.map(p => [p.pid, 0]));
  const breakers = s.players.filter(p => brokeIt(s, p.pid)).map(p => p.pid), before = { ...s.scores };
  for (const p of s.players) { s.scores[p.pid] += gain[p.pid]; s.cookies[p.pid] += s.takes[p.pid]; if (brokeIt(s, p.pid)) s.broke[p.pid] = (s.broke[p.pid] || 0) + 1; else s.kept[p.pid] = (s.kept[p.pid] || 0) + 1; }
  const voters = s.thief ? shuffle(s.players.filter(p => s.votes[p.pid] === s.thief).map(p => p.pid), rnd) : [];
  let guilty = null;
  if (s.thief) {
    guilty = brokeIt(s, s.thief);
    if (guilty) {   // this jar's cookies go round the players who caught them, one at a time
      for (let i = 0; i < s.takes[s.thief]; i++) { const v = voters[i % voters.length]; swing[v] += per; swing[s.thief] -= per; }
      s.cookies[s.thief] -= s.takes[s.thief]; s.caught++;
    } else for (const v of voters) { const amt = Math.min(UNIT, s.scores[v]); swing[v] -= amt; swing[s.thief] += amt; }
  }
  const honest = !breakers.length;
  if (honest) for (const p of s.players) swing[p.pid] += UNIT;   // nobody broke a promise: a cookie for everyone
  for (const p of s.players) s.scores[p.pid] += swing[p.pid];
  s.result = { gain, swing, before, breakers, guilty, honest, voters, left: s.left, taken: j.size - s.left };
  s.carry = last(s) ? 0 : s.left;
  audMark(s, 'j' + s.n, guilty ? 0 : 1);
  s.step = s.order.length; s.stage = 'verdict';
  s.phase = 'result'; s.round++; s.stepAt = 0; s.deadline = now + TIMES.result;
}

const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'talk' && a.type === 'promise') {
    const n = Number(a.n); if (whole(n, 0, capOf(s))) s.promises[pid] = n;
  } else if (s.phase === 'pass' && a.type === 'take' && laneOf(s, pid) && curOf(laneOf(s, pid)) === pid) {
    const n = Number(a.n); if (whole(n, 0, Math.min(capOf(s), laneOf(s, pid).left))) took(s, pid, n, now);
  } else if (s.phase === 'vote' && a.type === 'vote' && s.votes[pid] === undefined) {
    const i = Number(a.i), t = s.players[i];
    if (i === -1) s.votes[pid] = ''; else if (t && t.pid !== pid) s.votes[pid] = t.pid; else return s;
    // Everyone in: count, but not before the host has finished asking (Tom's flag 18 Dec: a line was cut off).
    if (s.players.every(p => s.votes[p.pid] !== undefined)) { if (now >= (s.voteAt || 0) + TIMES.voteMin) toCount(s, now); else s.deadline = s.voteAt + TIMES.voteMin; }
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'talk') toPass(s, now, rnd);
  else if (s.phase === 'pass') skipAt(s, now, Infinity);   // time ran out at the jar: no cookies (nobody decides for them)
  else if (s.phase === 'vote') toCount(s, now);
  else if (s.phase === 'count') toResult(s, now, rnd);
  else if (s.phase === 'result') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else begin(s, now); }
  return s;
}
// Whoever is at a jar whose clock has run out (every jar, for the host's skip) takes none.
function skipAt(s, now, by) { for (const l of [...s.lanes]) if (s.phase === 'pass' && curOf(l) && (by === Infinity || (l.deadline && now >= l.deadline))) took(s, curOf(l), 0, now); }
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'count') { if (now >= s.stepAt) stepCount(s, now, rnd); return s; }
  if (s.phase === 'pass') { if (s.deadline && now >= s.deadline) skipAt(s, now, now); return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);

// ---------- the host ----------
export const SAY = {
  talk: ['Talk it over.', 'Make your promises.', 'Promises, please.', 'Who is taking what?', 'Negotiate. Nicely.', 'Strike a deal.'],
  jar: ['Next jar.', 'A fresh jar.', 'Here is another jar.', 'A new jar. Same temptation.'],
  pass: ['Hands in the jar. Quietly.', 'Now take your cookies. In secret.', 'Promises are over. Take what you like.', 'Nobody is watching. Take your cookies.', 'Time to take your cookies.'],
  vote: ['The jar is open. Who is the Cookie Thief?', 'Some cookies went missing. Who took them?', 'Time to vote. Who took too much?', 'Somebody has crumbs on their face. Vote.'],
  named: ['The room has spoken.', 'We have a suspect.', 'All eyes on one player.'],
  nobody: ['No verdict. If there is a thief, they walk free.', 'The room cannot agree. Nobody is accused.'],
  count: ["Let's count.", 'Now, who took what?', 'Let us see the damage.'],
  guilty: ['Guilty! Caught with crumbs.', 'Caught red-handed.', 'Guilty. Hand them over.', 'A thief, just as you thought.'],
  innocent: ['Innocent! That is going to cost you.', 'Wrong thief. Pay up.', 'Not guilty. Somebody owes an apology.'],
  free: ['And the real thief gets away with it.', 'Somebody is very quiet right now.'],
  honest: ['Nobody cheated. A cookie for everyone.', 'Shared like grown-ups. Suspicious.', 'Cookies all round.'],
};
// Every line above is on the recording list even if the bots' games never reach it.
export const EXTRA_LINES = Object.values(SAY).flat();
export function narration(s) {
  const j = s.n ? J(s) : null;
  if (s.phase === 'talk') {
    if (s.n === 1) return 'Welcome to The Cookie Jar! Promise how many you will take. Then the jar goes round, and only you see what is left. Talk it over.';
    if (j.double) return `Last jar, and every cookie counts double. ${nth(SAY.talk, s.n)}`;
    return `${j.carry ? 'The leftovers went into this one.' : nth(SAY.jar, s.n)} ${nth(SAY.talk, s.n)}`;
  }
  if (s.phase === 'pass' && s.turn === 0) return nth(SAY.pass, s.n);
  if (s.phase === 'vote') return nth(SAY.vote, s.n);
  if (s.phase === 'over') return 'That is the last of the cookies. Thanks for playing!';
  return '';
}
export function cue(s) {
  const j = s.n ? J(s) : null;
  if (s.phase === 'talk') return s.n === 1 ? { sound: 'fanfare', wait: 1500, title: 'The Cookie Jar', sub: 'Promise. Take. Point the finger.' }
    : { sound: j.double ? 'drumroll' : 'join', wait: 900, title: j.double ? 'Last jar' : `Jar ${s.n}`, sub: j.double ? 'Every cookie counts double' : `${j.size} cookies${j.carry ? `, ${j.carry} of them left over` : ''}` };
  if (s.phase === 'pass' && s.turn === 0) return { sound: 'vote', wait: 300 };
  if (s.phase === 'vote') return { sound: 'reveal', wait: 400 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
// A tick as the jar moves on, the suspect, one sound per take, then the verdict.
export function cueEvent(s) {
  const id = `cj${s.n}.`;
  if (s.phase === 'pass' && s.turn > 0) return { id: id + 't' + s.turn, sound: 'pop' };
  if (s.phase !== 'count') return null;
  if (s.stage === 'named') return { id: id + 'named', sound: s.thief ? 'drumroll' : 'pop', say: nth(s.thief ? SAY.named : SAY.nobody, s.n) };
  if (s.stage === 'counting' && s.step > 0) { const pid = s.order[s.step - 1]; return { id: id + s.step, sound: brokeIt(s, pid) ? 'crowd-ooh' : s.step % 2 ? 'coins' : 'board-ding' }; }
  if (s.stage === 'counting') return { id: id + 'count', say: nth(SAY.count, s.n) };
  if (s.stage === 'verdict') {
    const breakers = s.players.some(p => brokeIt(s, p.pid)), delay = stepMs(s);
    if (!breakers) return { id: id + 'v', delay, sound: 'safe', react: 'cheer', say: nth(SAY.honest, s.n), clip: 'jarsafe', clipDelay: 350, live: '<b>Nobody cheated!</b><span>A cookie for everyone</span>' };
    if (s.thief) return brokeIt(s, s.thief) ? { id: id + 'v', delay, sound: 'boom', loud: true, react: 'cheer', fx: 'boom', shout: 'crowd-guilty', shoutAt: delay + 120, say: nth(SAY.guilty, s.n + s.caught) } : { id: id + 'v', delay, sound: 'buzzer', react: 'groan', shout: 'crowd-innocent', shoutAt: delay + 120, say: nth(SAY.innocent, s.n) };
    return { id: id + 'v', delay, sound: 'groan', say: nth(SAY.free, s.n) };
  }
  return null;
}

// Bots promise about an even share and mostly keep it; some get greedy at the jar. They vote without a clue.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'talk' && v.promise === null && rnd() < 0.12) return { type: 'promise', n: Math.max(0, Math.min(v.cap, v.fair + [-1, 0, 0, 0, 1][Math.floor(rnd() * 5)])) };
  if (v.phase === 'pass' && v.mine && rnd() < 0.5) return { type: 'take', n: Math.max(0, Math.min(v.cap, v.jarLeft, v.promise + (rnd() < 0.28 ? 1 + Math.floor(rnd() * 2) : 0))) };
  if (v.phase === 'vote' && v.vote === null && rnd() < 0.25) { const o = v.suspects; return { type: 'vote', i: rnd() < 0.3 ? -1 : o[Math.floor(rnd() * o.length)].i }; }
  return null;
}

// ---------- views ----------
// Nobody but the player at the jar ever gets how many are left; the TV learns it when the jar is opened for the vote.
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, n: s.n, of: s.max, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'over') return v;
  const j = J(s), open = ['vote', 'count', 'result'].includes(s.phase), res = s.phase === 'result', counting = s.phase === 'count' || res;
  v.jar = { size: j.size, carry: j.carry || 0, double: !!j.double }; v.fair = fairOf(s); v.cap = capOf(s); v.double = !!j.double;
  // Votes show live on the TV as they come in (Tom's flag 19 Dec): the room sees the pile-up while it argues.
  const live = {}; if (s.phase === 'vote') for (const t of Object.values(s.votes)) if (t) live[t] = (live[t] || 0) + 1;
  const shown = new Set(res || s.stage === 'verdict' ? s.order : s.phase === 'count' && s.stage === 'counting' ? s.order.slice(0, s.step) : []);
  v.players = s.players.map(p => ({
    name: p.name, promise: s.promises[p.pid] ?? null, score: s.scores[p.pid],
    at: s.order.length ? s.order.indexOf(p.pid) + 1 : 0, pos: s.order.length ? laneOf(s, p.pid).order.indexOf(p.pid) + 1 : 0, jar: s.order.length ? jarName(s, laneOf(s, p.pid)) : '',
    went: s.phase === 'pass' ? s.takes[p.pid] !== undefined : undefined, now: s.phase === 'pass' ? s.lanes.some(l => curOf(l) === p.pid) : s.phase === 'count' && s.stage === 'counting' && s.step > 0 && s.order[s.step - 1] === p.pid,
    voted: s.phase === 'vote' ? s.votes[p.pid] !== undefined : undefined,
    votes: counting ? s.tally[p.pid] || 0 : s.phase === 'vote' ? live[p.pid] || 0 : undefined, thief: counting && s.thief === p.pid,
    take: shown.has(p.pid) ? s.takes[p.pid] : null,
    gain: res ? s.result.gain[p.pid] : undefined, swing: res ? s.result.swing[p.pid] : undefined,
  }));
  // Once the order is set, the tiles stand in that order (Tom's flag 19 Dec), so the line and the count read left to right.
  if (s.order.length) v.players.sort((a, b) => a.at - b.at);
  if (s.phase === 'talk') { v.promised = promisedSoFar(s); v.promisedBy = s.players.filter(p => s.promises[p.pid] !== undefined).length; }
  if (s.phase === 'pass') { v.ats = s.lanes.filter(curOf).map(l => ({ name: nameOf(s, curOf(l)), jar: jarName(s, l), pos: l.turn + 1, of: l.order.length, promise: s.promises[curOf(l)], should: shouldAt(s, curOf(l)) })); v.at = v.ats[0]; v.two = s.lanes.length > 1; }
  if (open) { v.jarLeft = s.left; v.gone = j.size - s.left; v.promised = s.players.reduce((a, p) => a + s.promises[p.pid], 0); }
  if (counting) {
    v.stage = s.stage; v.step = s.step; v.thief = s.thief ? { name: nameOf(s, s.thief), votes: s.tally[s.thief] } : null;
    const cur = s.stage === 'counting' && s.step > 0 ? s.order[s.step - 1] : null;
    if (cur) v.call = { name: nameOf(s, cur), take: s.takes[cur], promise: s.promises[cur] };
    if (s.stage === 'verdict') { const breakers = s.players.filter(p => brokeIt(s, p.pid)).map(p => p.name); v.verdict = { guilty: s.thief ? brokeIt(s, s.thief) : null, honest: !breakers.length, breakers, voters: s.thief ? s.players.filter(p => s.votes[p.pid] === s.thief).map(p => p.name) : [], take: s.thief ? s.takes[s.thief] : 0 }; }
  }
  if (res) v.carry = s.carry;
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, n: s.n, of: s.max, score: s.phase === 'result' ? s.result.before[pid] : s.scores[pid] };
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); v.cookies = s.cookies[pid]; return v; }
  const j = J(s);
  v.jar = { size: j.size, carry: j.carry || 0 }; v.fair = fairOf(s); v.cap = capOf(s); v.room = s.players.length; v.double = !!j.double;
  v.promise = s.promises[pid] ?? null; v.take = s.takes[pid] ?? null;
  if (s.phase === 'talk') { v.promised = promisedSoFar(s); v.promisedBy = s.players.filter(p => s.promises[p.pid] !== undefined).length; }
  if (s.phase === 'pass') {
    const l = laneOf(s, pid), pos = l.order.indexOf(pid);
    v.mine = curOf(l) === pid; v.pos = pos + 1; v.ahead = pos - l.turn; v.at = curOf(l) ? nameOf(s, curOf(l)) : ''; v.turn = s.turn; v.jarName = jarName(s, l); if (v.jarName) v.laneSize = l.size;
    if (v.mine) { v.jarLeft = l.left; v.should = shouldAt(s, pid); }   // only at the jar
    v.before = l.order.slice(0, Math.min(pos, l.turn)).map(p => nameOf(s, p));   // who has been (never how many they took)
  }
  if (s.sawLeft[pid] !== undefined && s.takes[pid] !== undefined) v.saw = s.sawLeft[pid];   // what you found when the jar reached you: yours to tell or not
  if (s.phase === 'vote') { const l = laneOf(s, pid); v.before = l.order.slice(0, l.order.indexOf(pid)).map(p => nameOf(s, p)); v.vote = s.votes[pid] === undefined ? null : s.votes[pid] ? nameOf(s, s.votes[pid]) : ''; v.suspects = s.players.map((p, i) => ({ i, name: p.name, promise: s.promises[p.pid], me: p.pid === pid })).filter(x => !x.me); v.gone = j.size - s.left; v.promised = s.players.reduce((a, p) => a + s.promises[p.pid], 0); }
  if (s.phase === 'count') v.suspect = s.thief ? nameOf(s, s.thief) : '';
  if (s.phase === 'result') { const r = s.result; v.result = { gain: r.gain[pid], swing: r.swing[pid], thief: s.thief ? nameOf(s, s.thief) : '', me: s.thief === pid, guilty: r.guilty, honest: r.honest, voted: r.voters.includes(pid), broke: r.breakers.includes(pid) }; }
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
  // Covered while the jar goes round: a checked tea towel draped over the whole jar, lid and all (Tom, 18 Dec: the old
  // cover inside the glass looked like juice).
  const cloth = o.mystery ? '<defs><pattern id="cjgm" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="36" height="36" fill="#f6ead2"/><rect width="18" height="36" fill="#d9584b" opacity=".55"/><rect width="36" height="18" fill="#d9584b" opacity=".55"/></pattern></defs><path d="M82 30 Q160 2 238 30 Q300 60 306 150 L316 372 L290 398 L262 378 L232 404 L200 380 L160 406 L122 380 L90 404 L58 378 L30 398 L4 372 L14 150 Q20 60 82 30 Z" fill="url(#cjgm)" stroke="#b9a988" stroke-width="3"/><path d="M96 60 Q84 210 70 376 M160 40 Q158 200 160 384 M224 60 Q236 210 250 376" fill="none" stroke="#8c7a55" stroke-width="3" opacity=".35"/><circle cx="160" cy="214" r="54" fill="#fff7e6" stroke="#b9a988" stroke-width="3"/><text x="160" y="244" text-anchor="middle" font-size="84" font-weight="900" fill="#b0463b">?</text>' : '';
  const shards = o.smashed ? '<g class="cjspill"><use href="#cjc" x="30" y="376" width="40" height="40"/><use href="#cjc" x="92" y="384" width="36" height="36"/><use href="#cjc" x="150" y="372" width="44" height="44"/><use href="#cjc" x="214" y="382" width="38" height="38"/><use href="#cjc" x="262" y="374" width="40" height="40"/></g><g class="cjshards"><path d="M40 120 L150 150 L90 260 Z"/><path d="M280 120 L170 160 L250 270 Z"/><path d="M60 300 L150 240 L140 390 Z"/><path d="M270 300 L180 250 L200 390 Z"/><path d="M120 110 L200 110 L160 210 Z"/></g>' : '';
  return `<svg class="cjjar ${o.smashed ? 'smashed' : ''} ${o.done ? 'done' : ''} ${o.mystery ? 'mystery' : ''}" viewBox="0 0 320 420" aria-hidden="true"><defs>${COOKIE}</defs>
    <g class="cjbody"><rect x="96" y="26" width="128" height="40" rx="12" fill="#c8372d"/><rect x="84" y="56" width="152" height="26" rx="10" fill="#e0483c"/>
    <path class="cjglass" d="M70 82 H250 Q296 104 296 160 V372 Q296 404 262 404 H58 Q24 404 24 372 V160 Q24 104 70 82 Z"/>
    <g class="cjcookies">${cookies}</g>${cloth}
    <path class="cjshine" d="M52 150 Q46 240 52 340" /></g>${shards}</svg>`;
}
const says = n => (n === null ? '…' : `says ${n}`);
const plural = n => `${n} cookie${n === 1 ? '' : 's'}`;
const ord = n => ['1st', '2nd', '3rd'][n - 1] || n + 'th';
const list = a => (a.length > 1 ? `${a.slice(0, -1).map(esc).join(', ')} and ${esc(a.at(-1))}` : esc(a[0] || ''));
const pts = n => `${n < 0 ? '−' : '+'}${Math.abs(n).toLocaleString()}`;
function people(v) {
  const many = v.players.length > 8 ? 'many' : v.players.length > 6 ? 'some' : '';
  const res = v.phase === 'result', counting = v.phase === 'count' || res;
  return `<div class="cjppl ${many}">${v.players.map(p => {
    const shown = p.take !== null, broke = shown && p.take > p.promise, kept = shown && !broke;
    // While the room votes, the empty take slot shows how many are accusing this player, live (Tom's flag 19 Dec).
    const acc = v.phase === 'vote' && p.votes ? `${p.votes} accusing` : '';
    const pop = shown && v.phase === 'count' && v.stage === 'counting' ? ` data-pop="cj${v.n}-${esc(p.name)}" data-snd="none"` : acc ? ` data-pop="cjvc${v.n}-${esc(p.name)}-${p.votes}" data-snd="none"` : '';
    // Under the name: where they are in the line, whether they voted, the votes against them, then the points.
    let foot = '';
    if (v.phase === 'pass') foot = `<small class="cjsw ${p.went ? 'done' : ''}">${p.went ? 'been ✓' : p.now ? 'at the jar' : (p.jar ? `${p.jar.slice(-1)} · ` : '') + ord(p.pos)}</small>`;
    if (v.phase === 'vote') foot = `<small class="cjsw ${p.voted ? 'done' : ''}">${p.voted ? 'voted ✓' : 'thinking…'}</small>`;
    if (counting && p.votes) foot = `<small class="cjsw votes">${p.votes} vote${p.votes === 1 ? '' : 's'}</small>`;
    if (res) foot += `<small class="cjgain ${p.gain ? '' : 'zero'}" data-beat="1">${p.gain ? '+' + p.gain.toLocaleString() : '0'}</small>${p.swing ? `<small class="cjgain ${p.swing < 0 ? 'lose' : 'bonus'}" data-beat="2">${pts(p.swing)}</small>` : ''}`;
    const tot = res || v.phase === 'talk' ? `<small class="cjtot"${res ? ' data-beat="2"' : ''}>${p.score.toLocaleString()}</small>` : '';
    const tag = p.thief ? `<u class="cjcrumb">${v.verdict ? (v.verdict.guilty ? 'thief!' : 'innocent') : 'suspect'}</u>` : '';
    return `<div class="cjp ${p.now ? 'now' : ''} ${v.phase === 'vote' && p.votes ? 'accused' : ''} ${shown ? 'shown' : ''} ${broke ? 'broke' : ''} ${kept ? 'kept' : ''} ${p.thief ? 'crumbed' : ''}"><i class="tface" data-face="${esc(p.name)}"></i>${tag}<b>${esc(p.name)}</b>
      <span class="cjsay">${says(p.promise)}</span>
      <em class="cjtook ${acc ? 'acc' : ''}"${pop}>${shown ? `${p.take} 🍪` : acc}</em>
      ${foot}${tot}</div>`;
  }).join('')}</div>`;
}
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  if (v.phase === 'over') { el.innerHTML = `<div class="stage"><div class="panel cj"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scores}</div>`; return; }
  const j = v.jar, open = v.jarLeft !== undefined, clock = `<p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p>`;
  const head = `<p class="cat">Jar ${v.n} of ${v.of}${v.double ? ' · every cookie counts double' : ''}${j.carry ? ` · ${j.carry} left over from the last jar` : ''}</p>`;
  const gone = open ? `<div class="cjmeter ${v.gone > v.promised ? 'over' : 'safe'}"><b>${v.gone}</b><span>gone. The room promised <i>${v.promised}</i></span></div>` : '';
  let side = '';
  // A live count of the cookies spoken for (Tom's flag 18 Dec), red once the room has promised more than the jar holds.
  if (v.phase === 'talk') side = `<div class="cjbig"><b>${j.size}</b><span>cookies in the jar</span></div><div class="cjsofar ${v.promised > j.size ? 'over' : ''}"><b>${v.promised}</b><span>promised so far<small>${v.promisedBy} of ${v.players.length} have promised${v.promised > j.size ? '. More than the jar holds!' : ''}</small></span></div><p class="cjhint">Smallest promise goes to the jar first. An even split is ${v.fair}; nobody can take more than ${v.cap}.</p>${clock}`;
  if (v.phase === 'pass' && v.two) side = `<p class="cjdo">Two jars go round at once</p>${v.ats.map(a => `<div class="cjcall cjlane"><i class="tface" data-face="${esc(a.name)}"></i><p><b>${esc(a.name)}</b> is at ${a.jar}<small class="kept">${ord(a.pos)} of ${a.of} · promised ${a.promise} · ${a.should} should be left</small></p></div>`).join('')}<p class="cjhint">Only the player at a jar can see how many are really left.</p>${clock}`;
  else if (v.phase === 'pass') side = `<div class="cjcall"><i class="tface" data-face="${esc(v.at.name)}"></i><p><b>${esc(v.at.name)}</b> is at the jar<small class="kept">${ord(v.at.pos)} of ${v.at.of}</small></p></div><div class="cjshould"><b>${v.at.should}</b><span>should be left<small>${v.at.pos > 1 ? 'if everyone before kept their word' : 'nobody has been yet'}</small><small class="cjpr">${esc(v.at.name)} promised <i>${v.at.promise}</i></small></span></div><p class="cjhint">Only ${esc(v.at.name)} can see how many are really left.</p>${clock}`;
  if (v.phase === 'vote') side = `${gone}<p class="cjdo">${v.gone > v.promised ? `${plural(v.gone - v.promised)} more than promised. Who is the Cookie Thief?` : v.jarLeft ? 'Is anyone hiding something? Vote, or say nobody.' : 'The jar is empty. Did someone take too much?'}</p><p class="cjhint">Guilty: their cookies go to the players who voted for them. Innocent: each of those players pays a cookie.</p>${clock}`;
  if (v.phase === 'count' || v.phase === 'result') {
    const call = v.call ? `<div class="cjcall" data-pop="cjc${v.n}-${v.step}" data-snd="none"><i class="tface" data-face="${esc(v.call.name)}"></i><p><b>${esc(v.call.name)}</b> took <em>${v.call.take || 'none'}</em><small class="${v.call.take > v.call.promise ? 'broke' : 'kept'}">${v.call.take > v.call.promise ? `said ${v.call.promise}!` : v.call.take < v.call.promise ? `said ${v.call.promise}` : 'as promised'}</small></p></div>` : '';
    const suspect = v.thief ? `<div class="cjverdict wait"><b>${esc(v.thief.name)}</b><span>The room's Cookie Thief, with ${v.thief.votes} votes. Guilty?</span></div>` : '<div class="cjverdict wait"><b>No verdict</b><span>The room could not agree on a thief.</span></div>';
    let verdict = '';
    if (v.verdict) {
      const d = v.verdict, pop = v.phase === 'count' ? ` data-pop="cjv${v.n}" data-snd="none"` : '', names = a => a.slice(0, 3).map(esc).join(', ') + (a.length > 3 ? ` and ${a.length - 3} more` : '');
      verdict = d.honest ? `<div class="cjverdict ok"${pop}><b>Nobody cheated!</b><span>${v.thief ? `${esc(v.thief.name)} was innocent, and gets a cookie from each accuser. ` : ''}Everyone kept their word: a cookie each.</span></div>`
        : d.guilty ? `<div class="cjverdict smash"${pop}><b>Guilty!</b><span>${esc(v.thief.name)}'s ${plural(d.take)} go to ${names(d.voters)}.</span></div>`
          : d.guilty === false ? `<div class="cjverdict smash"${pop}><b>Innocent!</b><span>${esc(v.thief.name)} gets a cookie from each accuser. The real thief: ${names(d.breakers)}.</span></div>`
            : `<div class="cjverdict smash"${pop}><b>Got away with it</b><span>${names(d.breakers)} took more than promised, and nobody was convicted.</span></div>`;
    }
    const after = v.phase === 'result' ? `<p class="cjhint" data-beat="2">${v.jarLeft ? (v.carry ? `${plural(v.jarLeft)} left over ${v.jarLeft === 1 ? 'goes' : 'go'} into the next jar.` : `${plural(v.jarLeft)} left in the jar.`) : 'The jar was emptied.'}</p>` : '';
    side = `${gone}${verdict || call || suspect}${after}`;
  }
  const btn = v.phase === 'talk' ? 'Enough talk' : v.phase === 'pass' ? 'Skip this turn' : v.phase === 'vote' ? 'Count the votes' : v.phase === 'count' ? 'Skip ahead' : v.n >= v.of ? 'Finish' : 'Next jar';
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel cj cj-${v.phase}" ${v.phase === 'result' ? 'data-scorewait="1600"' : ''}>${head}
    <div class="cjrow"><div class="cjjarbox">${jarSvg(v.phase === 'pass' ? 0 : j.size, open ? v.jarLeft : j.size, { mystery: v.phase === 'pass', done: v.phase === 'result' })}</div><div class="cjside">${side}</div></div>
    ${people(v)}<button class="btn ghost" data-host="next">${btn}</button></div>${scores}</div>`;
}

let sel = { key: '', n: null };
const pad = (on, attr, max) => `<div class="cjpad">${Array.from({ length: max + 1 }, (_, i) => `<button class="btn ${on === i ? '' : 'ghost'} ${on === i ? 'on' : ''}" ${attr}="${i}">${i}</button>`).join('')}</div>`;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🍪') : esc(v.winner)}</h2><p class="say">You finished ${ord(v.place)}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points and ${plural(v.cookies)}.</p>`; return; }
  const top = `<p class="muted">Jar ${v.n} of ${v.of}${v.double ? ' · counts double' : ''} · ${v.score.toLocaleString()} points</p><p class="tq small">${v.jarName ? `${v.jarName} started with ${v.laneSize}` : `The jar started with ${v.jar.size}`}</p>`;
  const mine = v.take === null ? '' : ` You took ${v.take || 'none'}${v.saw !== undefined ? ` and found ${v.saw} in the jar` : ''}.${v.before && v.phase === 'vote' ? (v.before.length ? ` Before you: ${list(v.before)}.` : ' You went first.') : ''}`;
  if (v.phase === 'talk') {
    el.innerHTML = `${top}<p class="say">${v.promise === null ? `Tell the room how many you'll take. Smallest promise goes to the jar first. An even split is ${v.fair}; the most is ${v.cap}.` : `You promised ${v.promise}. It shows on the TV. You can change it while the talking lasts.`} <b>${v.promised} of ${v.jar.size}</b> promised so far.</p>${pad(v.promise, 'data-p', v.cap)}`;
    el.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => send({ type: 'promise', n: +b.dataset.p })));
    return;
  }
  if (v.phase === 'pass') {
    if (!v.mine) { el.innerHTML = v.take !== null ? `${top}<h2>You took ${v.take || 'none'}</h2><p class="say">There were ${v.saw} in the jar when it reached you. Only you know that. Keep it quiet, or use it.</p>` : `${top}<h2>${v.ahead === 1 ? "You're next" : `You're ${ord(v.pos)} in line`}</h2><p class="say">${v.jarName ? `You're at ${v.jarName}. ` : ''}${esc(v.at)} is at ${v.jarName || 'the jar'}${v.before.length ? `, after ${list(v.before)}` : ''}. You promised ${v.promise}.</p>`; return; }
    const key = 'j' + v.n, max = Math.min(v.cap, v.jarLeft); if (sel.key !== key) sel = { key, n: null }; if (sel.n > max) sel.n = null;
    // Bold at your turn (Tom's flag 18 Dec): what you promised, and what should be left if everyone before kept their word.
    const short = v.should - v.jarLeft;
    el.innerHTML = `${top}<h2 class="win">${v.jarLeft} left in ${v.jarName || 'the jar'}</h2><div class="cjstat"><div><b>${v.promise}</b><span>you promised</span></div><div class="${short > 0 ? 'over' : ''}"><b>${v.should}</b><span>should be left</span></div></div><p class="say">${short > 0 ? `${plural(short)} missing. Someone before you took more than they promised.` : v.before.length ? `${list(v.before)} went before you. All as promised so far.` : 'You are first. Only you can see this.'} How many do you take?</p>${pad(sel.n, 'data-t', max)}<button class="btn" id="cjgo" ${sel.n === null ? 'disabled' : ''}>${sel.n === null ? 'Tap a number' : sel.n === 0 ? 'Take none' : `Take ${sel.n}`}</button>`;
    el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { sel.n = +b.dataset.t; renderPhone(v, el, send); }));
    el.querySelector('#cjgo').onclick = e => { if (sel.n === null) return; e.target.disabled = true; send({ type: 'take', n: sel.n }); };
    return;
  }
  if (v.phase === 'vote') {
    if (v.vote !== null) { el.innerHTML = `${top}<h2>${v.vote ? `You voted for ${esc(v.vote)}` : 'You voted for nobody'}</h2><p class="say">Now the TV shows who took what.${mine}</p>`; return; }
    el.innerHTML = `${top}<p class="say">${v.gone} are gone and the room promised ${v.promised}.${mine} Who took more than they promised?</p><div class="cjswipe ${v.suspects.length > 5 ? 'many' : ''}">${v.suspects.map(m => `<button class="btn" data-sw="${m.i}">${esc(m.name)}<small>promised ${m.promise}</small></button>`).join('')}<button class="btn ghost" data-sw="-1">Nobody</button></div>`;
    el.querySelectorAll('[data-sw]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-sw]').forEach(x => (x.disabled = true)); send({ type: 'vote', i: +b.dataset.sw }); }));
    return;
  }
  if (v.phase === 'count') { el.innerHTML = `${top}<h2>Watch the TV…</h2><p class="say">${v.suspect ? `The room accuses ${esc(v.suspect)}.` : 'The room could not agree on a thief.'}${mine}</p>`; return; }
  const r = v.result, net = r.gain + r.swing;
  const why = r.me ? (r.guilty ? 'Caught! Your cookies from this jar go to the players who voted for you.' : 'Innocent! Every player who accused you pays you a cookie.')
    : r.voted ? (r.guilty ? `You caught ${esc(r.thief)} and share their cookies.` : `${esc(r.thief)} was innocent. That cost you a cookie.`)
      : r.honest ? 'Nobody broke a promise, so everyone gets an extra cookie.' : r.broke ? 'You took more than you promised, and got away with it.' : `You keep ${v.take ? plural(v.take) : 'nothing, because you took none'}.`;
  el.innerHTML = `${top}<h2 class="${r.me && r.guilty ? 'lose' : net > 0 ? 'win' : net < 0 ? 'lose' : ''}">${r.me && r.guilty ? 'Caught!' : pts(net)}</h2><p class="say">${why}</p>`;
}

// Characters react (js/tv.js moments): a broken promise as it is counted, then the thief and the players who voted.
export const moments = v => (v.phase === 'count' && v.verdict ? v.players.filter(p => p.thief).map(p => [p.name, v.verdict.guilty ? 'sad' : 'happy', 0]) : v.phase === 'count' && v.call ? [[v.call.name, v.call.take > v.call.promise ? 'wow' : 'happy', 0]] : v.phase === 'result' ? v.players.filter(p => p.swing).map(p => [p.name, p.swing < 0 ? 'sad' : 'happy', 0]) : []);

// The audience calls it while the jar goes round: will the room catch a thief?
export function audienceView(s, pid) { return s.n && ['pass', 'vote', 'count', 'result'].includes(s.phase) ? audQuiz(s, 'j' + s.n, pid, 'Will the room catch a thief?', ['A thief is caught', 'Nobody is caught'], s.phase === 'pass') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'pass' && a?.type === 'aud' && (a.pick === 0 || a.pick === 1 || a.pick === '0' || a.pick === '1')) audPick(s, 'j' + s.n, pid, Number(a.pick)); }
export function audienceTv(s) { return s.phase === 'pass' ? `Audience: will a thief be caught?${audCount(s, 'j' + s.n) ? ` (${audCount(s, 'j' + s.n)} in)` : ''}` : s.phase === 'result' ? audQuizLine(s, 'j' + s.n) : ''; }

// "Biggest cookie monster" (review pick #12, 19 Dec): whoever took the most cookies over the night, caught or not.
// Feeds the shared end ceremony; a tie at the top gives no award.
export function endAwards(s) {
  const ate = s.ate || {}, top = Math.max(0, ...Object.values(ate)), who = Object.keys(ate).filter(p => ate[p] === top);
  if (top < 3 || who.length !== 1) return [];
  return [['🍪 Biggest cookie monster', (s.players.find(p => p.pid === who[0]) || {}).name || 'Someone', `${top} cookies taken`]];
}
