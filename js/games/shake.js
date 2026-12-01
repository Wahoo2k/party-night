// Shake It: mini-games played by moving the phone itself. Shake Race (shake hardest), Statue (move least),
// Quick Draw (flick first when the TV says GO, but not before), and since 1 Dec (Tom chose all four): Waiter (a tray on
// your palm while the TV gives orders), Simon Says (strike the pose, ignore the traps), Exactly Ten (shake an exact
// count with no counter) and Tilt Maze (roll a ball through a maze on your own screen). Phones measure their own movement and send small
// totals a couple of times a second; a phone that cannot feel movement gets a tap button where that is fair.
import { esc } from '../ui.js';

export const meta = {
  id: 'shake',
  name: 'Shake It',
  min: 2,
  max: 10,
  blurb: 'Your phone is the controller. Shake it, balance a tray, strike a pose, roll a maze.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

// Phones with an older copy fetch the TV's (js/games/lazy.js): new events and the pose message (1 Dec).
export const REV = '2026-12-01-events2';
export const EVENTS = {
  shake: { name: 'Shake Race', icon: '📳', how: 'Shake your phone as hard as you can. Hold on tight!', go: 'SHAKE!', ready: 6000, time: 10000 },
  still: { name: 'Statue', icon: '🗿', how: 'Lay your phone flat on your open palm, arm out. Whoever moves least wins.', go: 'DON\'T MOVE', ready: 8000, time: 10000 },
  draw: { name: 'Quick Draw', icon: '🤠', how: 'Hold still. When the TV says GO, flick your phone. Flick early and you are out.', go: 'GO!', ready: 5000, time: 4000 },
  waiter: { name: 'Waiter', icon: '🍸', how: 'Everybody stand up! Phone flat on your open palm: it is a tray of drinks. Follow the orders. Tip it and you drop the lot.', go: 'STEADY…', ready: 11000, time: 24000 },
  simon: { name: 'Simon Says', icon: '🫡', how: 'Strike the pose with your phone when Simon says so. If Simon did not say it, do not move!', go: 'LISTEN UP', ready: 6000, time: 7 * 3200 },
  exact: { name: 'Exactly…', icon: '🎯', how: 'Shake your phone exactly the number of times on the TV. No counter. Closest wins.', go: 'SHAKE!', ready: 6000, time: 9000 },
  maze: { name: 'Tilt Maze', icon: '🌀', how: 'Hold your phone flat and tilt it to roll the ball down through the maze. First out wins.', go: 'ROLL!', ready: 7000, time: 35000 },
};
// Waiter's orders, one every four seconds, each a little harder.
export const ORDERS = ['Hold it out at arm\'s length.', 'Stand on one leg.', 'Switch hands.', 'Turn all the way around.', 'Crouch down and stand back up.', 'Close your eyes.'];
export const ORDER_MS = 4000;
// Simon Says: the poses a phone can tell apart on any phone (from its tilt), and how they are called.
export const POSES = { up: 'Face up', down: 'Face down', upright: 'Stand it up', left: 'Tip it left', right: 'Tip it right' };
export const CALL_MS = 3200, CALLS = 7, SIMON_PTS = [5, 4, 3, 2, 1], TRAP = 3;
const callLine = c => (c.simon ? `Simon says: ${POSES[c.pose]}!` : `${POSES[c.pose]}!`);
export const PAY = [300, 200, 100], TAKING_PART = 50;
export const TIMES = { setup: 30000, settle: 2600, after: 6500 };
const MAX_PER_SEC = 45;        // the most movement a phone can claim per second, so nobody can send a silly number
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  // Every game opens with a Shake Race, then a mix (Statue or its harder cousin Waiter, never both).
  const mix = shuffle(['draw', 'simon', 'exact', 'maze', rnd() < 0.35 ? 'still' : 'waiter'], rnd);
  const all = opts.events || (opts.short ? ['shake', ...mix.slice(0, 2)] : ['shake', ...mix]);
  return {
    game: 'shake', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    events: all, i: 0, drop: {}, n: {}, prog: {}, fin: {}, got: {}, trap: {}, calls: [], ci: -1, oi: -1, target: 10, seed: 1, eventId: 0, lastEvent: null,
    ok: {}, amt: {}, msgs: {}, lastAt: {}, early: {}, hit: {}, goAt: 0, result: null, settled: false, settleAt: 0,
    phase: 'setup', deadline: Date.now() + TIMES.setup,
  };
}
const kind = s => s.events[s.i];
function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function toReady(s, now, rnd) {
  s.amt = {}; s.msgs = {}; s.lastAt = {}; s.early = {}; s.hit = {}; s.result = null; s.settled = false;
  s.drop = {}; s.n = {}; s.prog = {}; s.fin = {}; s.got = {}; s.trap = {}; s.ci = -1; s.oi = -1;
  const k = kind(s);
  if (k === 'exact') s.target = [7, 10, 12, 13, 15][Math.floor(rnd() * 5)];
  if (k === 'maze') s.seed = 1 + Math.floor(rnd() * 1e6);
  if (k === 'simon') {   // each call a different pose from the last; the first is always a real Simon says, and roughly a third are traps
    s.calls = []; let prev = '';
    for (let i = 0; i < CALLS; i++) { const opts = Object.keys(POSES).filter(p => p !== prev); const pose = opts[Math.floor(rnd() * opts.length)]; s.calls.push({ pose, simon: i === 0 || rnd() > 0.33 }); prev = pose; }
  }
  // Quick Draw waits a different, secret length of time each go.
  s.phase = 'ready'; s.round++; s.deadline = now + EVENTS[kind(s)].ready + (kind(s) === 'draw' ? Math.floor(rnd() * 4500) : 0);
}
function toGo(s, now) { s.phase = 'go'; s.round++; s.goAt = now; s.deadline = now + EVENTS[kind(s)].time; s.ci = -1; s.oi = -1; step(s, now); }
// Waiter's orders and Simon's calls move on with the clock; each new one is an event the TV announces.
function step(s, now) {
  if (s.phase !== 'go') return;
  const k = kind(s), el = now - s.goAt;
  if (k === 'waiter') { const oi = Math.min(ORDERS.length - 1, Math.floor(el / ORDER_MS)); if (oi !== s.oi) { s.oi = oi; s.lastEvent = 'order'; s.eventId++; } }
  if (k === 'simon') { const ci = Math.min(CALLS - 1, Math.floor(el / CALL_MS)); if (ci !== s.ci) { s.ci = ci; s.got[ci] = []; s.lastEvent = 'call'; s.eventId++; } }
}

// Who came where. Each row: { pid, value, rank (0 = best), pts, out? }. Ties share a rank.
export function standings(s) {
  const k = kind(s), ids = s.players.map(p => p.pid);
  let rows;
  if (k === 'shake') rows = ids.map(pid => ({ pid, value: Math.round(s.n[pid] ?? s.amt[pid] ?? 0), in: (s.n[pid] ?? s.amt[pid] ?? 0) > 0 })).sort((a, b) => b.value - a.value);
  else if (k === 'still') rows = ids.map(pid => ({ pid, value: (s.msgs[pid] || 0) >= 8 ? Math.round(100 * s.amt[pid] / s.msgs[pid]) / 100 : null, in: (s.msgs[pid] || 0) >= 8 })).sort((a, b) => (a.in ? a.value : 1e9) - (b.in ? b.value : 1e9));
  else if (k === 'draw') rows = ids.map(pid => ({ pid, value: s.early[pid] ? null : s.hit[pid] ?? null, early: !!s.early[pid], in: !s.early[pid] && s.hit[pid] !== undefined })).sort((a, b) => (a.in ? a.value : 1e9) - (b.in ? b.value : 1e9));
  // Waiter: everyone still holding the tray beats everyone who dropped it (least wobble first); the droppers by how long they lasted.
  else if (k === 'waiter') rows = ids.map(pid => { const w = (s.msgs[pid] || 0) >= 4 ? Math.round(100 * s.amt[pid] / s.msgs[pid]) / 100 : null; return { pid, value: w, drop: s.drop[pid] ?? null, in: w !== null || s.drop[pid] !== undefined, key: s.drop[pid] !== undefined ? 1e6 - s.drop[pid] : w ?? 0 }; }).sort((a, b) => (a.in ? a.key : 1e12) - (b.in ? b.key : 1e12));
  else if (k === 'simon') rows = ids.map(pid => ({ pid, value: Math.round(s.amt[pid] || 0), in: (s.msgs[pid] || 0) > 0, key: -(s.amt[pid] || 0) })).sort((a, b) => (a.in ? a.key : 1e9) - (b.in ? b.key : 1e9));
  else if (k === 'exact') rows = ids.map(pid => ({ pid, value: s.n[pid] ?? null, off: s.n[pid] === undefined ? null : Math.abs(s.n[pid] - s.target), in: s.n[pid] !== undefined && s.n[pid] > 0, key: s.n[pid] === undefined ? 1e9 : Math.abs(s.n[pid] - s.target) })).sort((a, b) => (a.in ? a.key : 1e12) - (b.in ? b.key : 1e12));
  else rows = ids.map(pid => ({ pid, value: s.fin[pid] ?? null, prog: Math.round(100 * (s.prog[pid] || 0)), in: (s.prog[pid] || 0) > 0.02 || s.fin[pid] !== undefined, key: s.fin[pid] !== undefined ? s.fin[pid] : 1e7 - (s.prog[pid] || 0) * 1e6 })).sort((a, b) => (a.in ? a.key : 1e12) - (b.in ? b.key : 1e12));
  let rank = -1, last = null;
  rows.forEach((r, i) => { if (!r.in) { r.rank = null; r.pts = 0; return; } const key = r.key ?? r.value; if (key !== last) { rank = i; last = key; } r.rank = rank; r.pts = PAY[rank] ?? TAKING_PART; });
  return rows;
}
function result(s, now) {
  const before = { ...s.scores }, rows = standings(s);
  rows.forEach(r => (s.scores[r.pid] += r.pts));
  s.result = { rows, before };
  s.settled = false; s.settleAt = now + TIMES.settle;
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + TIMES.after;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'setup' && a.type === 'ready') { s.ok[pid] = 1; if (s.players.every(p => s.ok[p.pid])) toReady(s, now, rnd); return s; }
  const k = kind(s);
  if (s.phase === 'go' && k === 'simon' && a.type === 'pose') {
    step(s, now);
    const c = s.calls[s.ci], i = s.ci; s.msgs[pid] = (s.msgs[pid] || 0) + 1;
    if (!c || a.p !== c.pose || +a.ci !== i) return s;
    if (c.simon) { if (!s.got[i].includes(pid)) { s.got[i].push(pid); s.amt[pid] = (s.amt[pid] || 0) + (SIMON_PTS[s.got[i].length - 1] ?? 1); } }
    else if (!(s.trap[i] || []).includes(pid)) { (s.trap[i] ||= []).push(pid); s.amt[pid] = (s.amt[pid] || 0) - TRAP; }
    return s;
  }
  if (a.type !== 'tap') return s;
  if (s.phase === 'go' && k === 'waiter' && a.drop) { if (s.drop[pid] === undefined) s.drop[pid] = Math.max(0, now - s.goAt); return s; }
  if (s.phase === 'go' && k === 'exact') { const n = Math.max(0, Math.min(99, Math.round(+a.n || 0))); s.n[pid] = n; return s; }
  if (s.phase === 'go' && k === 'shake' && a.n !== undefined) { const cap = Math.ceil((now - s.goAt) / 1000 * 12) + 3; s.n[pid] = Math.max(s.n[pid] || 0, Math.min(cap, Math.round(+a.n || 0))); s.msgs[pid] = (s.msgs[pid] || 0) + 1; return s; }   // at most 12 shakes a second
  if (s.phase === 'go' && k === 'maze') {
    if (s.fin[pid] !== undefined) return s;
    s.prog[pid] = Math.max(s.prog[pid] || 0, Math.min(1, Math.max(0, +a.prog || 0)));
    if (a.fin) { s.fin[pid] = Math.max(0, now - s.goAt); s.prog[pid] = 1; if (s.players.every(p => s.fin[p.pid] !== undefined)) result(s, now); }
    return s;
  }
  if (s.phase === 'ready' && k === 'draw' && a.early) s.early[pid] = true;
  else if (s.phase === 'go' && k === 'draw') {
    if (s.early[pid] || s.hit[pid] !== undefined) return s;
    s.hit[pid] = Math.max(0, now - s.goAt);
    if (s.players.every(p => s.early[p.pid] || s.hit[p.pid] !== undefined)) result(s, now);
  } else if (s.phase === 'go') {
    const dt = Math.min(1.5, Math.max(0, (now - (s.lastAt[pid] || s.goAt)) / 1000)), e = Math.min(Math.max(0, Number(a.e) || 0), MAX_PER_SEC * dt);
    s.amt[pid] = (s.amt[pid] || 0) + e; s.msgs[pid] = (s.msgs[pid] || 0) + 1; s.lastAt[pid] = now;
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'setup') toReady(s, now, rnd);
  else if (s.phase === 'ready') toGo(s, now);
  else if (s.phase === 'go') result(s, now);
  else if (s.phase === 'result') { if (s.i + 1 >= s.events.length) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.i++; toReady(s, now, rnd); } }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  if (s.phase === 'go') step(s, now);
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'setup') return 'Welcome to Shake It! Your phone is the controller. Hold on to it tightly.';
  if (s.phase === 'ready') { const k = kind(s); return k === 'shake' ? say(['Shake race! Shake your phone as hard as you can.', 'Shake race again. Hold on tight!'], s.i) : k === 'draw' ? say(['Quick draw! Hold still. When the TV says GO, flick your phone, and not before.', 'Quick draw again. Steady… wait for it.'], s.i) : k === 'still' ? say(['Statue! Phone flat on your open palm, arm out. Whoever moves least wins.', 'Statue again. Nobody move.'], s.i)
    : k === 'waiter' ? 'Waiter! Everybody up on your feet. Your phone is a tray of drinks, flat on your palm. Follow my orders. Tip it, and you drop the lot.'
    : k === 'simon' ? 'Simon says! Strike the pose with your phone, but only when Simon says so.'
    : k === 'exact' ? `Shake your phone exactly ${s.target} times. No counting out loud.`
    : 'Tilt maze! Hold your phone flat and tilt it to roll the ball down and out of the maze.'; }
  if (s.phase === 'result') { const rows = s.result.rows; return !rows.some(r => r.pts > 0) ? 'Nobody scored. Did anyone pick up their phone?' : say(['And the results!', 'Here is how you did.', 'Shaken, and scored.'], s.i); }
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cueEvent(s) {
  if (s.phase !== 'go') return null;
  if (s.lastEvent === 'order' && kind(s) === 'waiter') return { id: s.eventId, sound: 'ding', say: ORDERS[s.oi] };
  if (s.lastEvent === 'call' && kind(s) === 'simon') return { id: s.eventId, sound: s.calls[s.ci]?.simon ? 'pop' : 'whoosh', say: callLine(s.calls[s.ci]) };
  return null;
}
// Every line the new events can say, for the recording list (test/narration-script.mjs reads EXTRA_LINES).
export const EXTRA_LINES = [...ORDERS, ...Object.values(POSES).flatMap(p => [`Simon says: ${p}!`, `${p}!`]), ...[7, 10, 12, 13, 15].map(n => `Shake your phone exactly ${n} times. No counting out loud.`)];
export function cue(s) {
  if (s.phase === 'setup') return { sound: 'fanfare', wait: 1500, title: 'Shake It', sub: 'Your phone is the controller' };
  if (s.phase === 'ready') return { sound: 'join', wait: 900, title: EVENTS[kind(s)].name, sub: `Event ${s.i + 1} of ${s.events.length}` };
  if (s.phase === 'go') return { sound: kind(s) === 'still' ? 'night' : 'whoosh', wait: 0 };
  if (s.phase === 'result') return s.settled ? null : { sound: 'drumroll', wait: 0 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: `${ranking(s)[0].name} wins!`, tone: 'dawn', fx: 'confetti' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'setup' && !v.ok) return { type: 'ready' };
  if (v.phase === 'ready' && v.kind === 'draw' && !v.early && rnd() < 0.03) return { type: 'tap', early: 1 };
  if (v.phase === 'go' && v.kind === 'shake') return { type: 'tap', n: (v.mine || 0) + 1 + Math.floor(rnd() * 4) };
  if (v.phase === 'go' && v.kind === 'still') return { type: 'tap', e: 0.3 + rnd() * 3 };
  if (v.phase === 'go' && v.kind === 'draw' && !v.early && !v.hit && rnd() < 0.6) return { type: 'tap' };
  if (v.phase === 'go' && v.kind === 'waiter') return rnd() < 0.015 ? { type: 'tap', drop: 1 } : { type: 'tap', e: 0.05 + rnd() * 0.5 };
  if (v.phase === 'go' && v.kind === 'simon' && v.call && rnd() < 0.35) return { type: 'pose', ci: v.call.i, p: rnd() < (v.call.simon ? 0.8 : 0.2) ? v.call.pose : 'up' };
  if (v.phase === 'go' && v.kind === 'exact' && v.mine === undefined) return { type: 'tap', n: v.target + Math.round((rnd() - 0.5) * 6) };
  if (v.phase === 'go' && v.kind === 'maze' && !v.done) { const p = (v.mine || 0) + rnd() * 0.06; return p >= 1 ? { type: 'tap', prog: 1, fin: 1 } : { type: 'tap', prog: p }; }
  return null;
}

export function tvView(s, now = Date.now()) {
  const k = kind(s), ev = EVENTS[k];
  const v = { phase: s.phase, n: s.i + 1, of: s.events.length, kind: k, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'setup') v.players = s.players.map(p => ({ name: p.name, done: !!s.ok[p.pid] }));
  if (s.phase === 'ready') { v.early = s.players.filter(p => s.early[p.pid]).map(p => p.name); v.target = s.target; if (k === 'draw') delete v.left; }   // nobody may see when GO is coming
  if (s.phase === 'go') {
    if (k === 'draw') { v.hits = s.players.filter(p => s.hit[p.pid] !== undefined).sort((a, b) => s.hit[a.pid] - s.hit[b.pid]).map(p => p.name); v.early = s.players.filter(p => s.early[p.pid]).map(p => p.name); }
    else if (k === 'simon') { const c = s.calls[s.ci]; v.call = c ? { line: callLine(c), simon: c.simon, i: s.ci } : null; v.got = (s.got[s.ci] || []).map(p => nameOf(s, p)); v.trapped = ((s.trap[s.ci]) || []).map(p => nameOf(s, p)); v.bars = s.players.map(p => ({ name: p.name, pct: Math.round(100 * Math.max(0, s.amt[p.pid] || 0) / (SIMON_PTS[0] * CALLS)), on: !!s.msgs[p.pid] })); }
    else if (k === 'exact') { v.target = s.target; v.bars = s.players.map(p => ({ name: p.name, pct: 0, on: s.n[p.pid] > 0, hide: true })); }
    else if (k === 'maze') v.bars = s.players.map(p => ({ name: p.name, pct: Math.round(100 * (s.prog[p.pid] || 0)), on: !!s.prog[p.pid], fin: s.fin[p.pid] !== undefined }));
    else {
      if (k === 'waiter') { v.order = ORDERS[s.oi]; v.dropped = s.players.filter(p => s.drop[p.pid] !== undefined).map(p => p.name); }
      const val = pid => (k === 'shake' ? s.n[pid] ?? s.amt[pid] ?? 0 : s.msgs[pid] ? s.amt[pid] / s.msgs[pid] : 0), top = Math.max(k === 'shake' ? 30 : k === 'still' ? 4 : 1.2, ...s.players.map(p => val(p.pid)));
      v.bars = s.players.map(p => ({ name: p.name, pct: Math.round(100 * val(p.pid) / top), on: !!s.msgs[p.pid], drop: s.drop[p.pid] !== undefined }));
    }
  }
  if (s.phase === 'result') {
    v.settled = !!s.settled;
    v.rows = s.result.rows.map(r => ({ name: nameOf(s, r.pid), value: r.value, rank: r.rank, pts: r.pts, early: !!r.early, drop: r.drop ?? null, off: r.off ?? null, prog: r.prog ?? null })); v.target = s.target;
    if (!s.settled) v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.result.before[p.pid] })).sort((a, b) => b.score - a.score);
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const k = kind(s), v = { phase: s.phase, n: s.i + 1, of: s.events.length, kind: k, score: s.scores[pid] };
  if (s.phase === 'setup') v.ok = !!s.ok[pid];
  if (s.phase === 'ready' || s.phase === 'go') {
    v.early = !!s.early[pid]; v.hit = s.hit[pid] !== undefined;
    if (k === 'exact') { v.target = s.target; if (s.n[pid] !== undefined) v.mine = s.n[pid]; }
    if (k === 'shake' && s.n[pid] !== undefined) v.mine = s.n[pid];
    if (k === 'maze') { v.seed = s.seed; v.mine = s.prog[pid] || 0; v.done = s.fin[pid] !== undefined; }
    if (k === 'waiter') { v.dropped = s.drop[pid] !== undefined; if (s.phase === 'go') v.order = ORDERS[s.oi]; }
    if (k === 'simon' && s.phase === 'go' && s.calls[s.ci]) v.call = { i: s.ci, ...s.calls[s.ci], line: callLine(s.calls[s.ci]) };
  }
  if (s.phase === 'result') { v.settled = !!s.settled; if (s.settled) { const r = s.result.rows.find(x => x.pid === pid); v.rank = r.rank; v.pts = r.pts; v.early = !!r.early; v.value = r.value; } else v.score = s.result.before[pid]; }
  if (s.phase === 'over') { const r = ranking(s); v.place = r.findIndex(x => x.pid === pid) + 1; v.winner = r[0].name; }
  return v;
}

// ---------- renderers ----------
const unit = (k, r, v) => (r.early ? 'too early!' : k === 'waiter' ? (r.drop !== null ? `dropped it at ${(r.drop / 1000).toFixed(1)} s` : r.value === null ? 'no reading' : `held it · wobble ${Math.round(r.value * 10)}`)
  : k === 'simon' ? `${r.value} points` : k === 'exact' ? (r.value === null ? 'no shakes' : `${r.value} shakes · ${r.off === 0 ? 'spot on!' : r.off + ' off'}`)
  : k === 'maze' ? (r.value !== null ? `out in ${(r.value / 1000).toFixed(1)} s` : `${r.prog || 0}% of the way`)
  : r.value === null ? (k === 'still' ? 'no reading' : 'missed it') : k === 'shake' ? r.value + ' shakes' : k === 'still' ? 'wobble ' + Math.round(r.value * 10) : (r.value / 1000).toFixed(2) + ' s');
let resKey = '', resAt = 0;   // the list's timing runs from the first draw, so the clock's redraws don't restart it
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const ev = EVENTS[v.kind];
  let h = '';
  if (v.phase === 'setup') h = `<div class="shbig"><i>📱</i><b>Pick up your phone and tap “I'm ready”.</b><span>It may ask to use motion. Say yes. Then hold on tight all game.</span></div><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Start anyway</button>`;
  if (v.phase === 'ready') h = `<p class="cat">Event ${v.n} of ${v.of}</p><div class="shbig"><i>${ev.icon}</i><h2>${v.kind === 'exact' ? `Exactly ${v.target}` : ev.name}</h2><b>${v.kind === 'exact' ? `Shake your phone exactly ${v.target} times. No counter. Closest wins.` : ev.how}</b>${v.left !== undefined ? `<em class="shcount ${v.left <= 3 ? 'hurry' : ''}">${v.left <= 3 ? v.left || 'GO' : 'Get ready'}</em>` : '<em class="shcount wait">Wait for it…</em>'}</div>${v.early.length ? `<p class="shearly">Too early: ${v.early.map(esc).join(', ')}</p>` : ''}`;
  if (v.phase === 'go') {
    const body = v.kind === 'draw' ? `<div class="shhits">${v.hits.map((n, i) => `<span class="${i === 0 ? 'first' : ''}">${i + 1}. ${esc(n)}</span>`).join('')}</div>${v.early.length ? `<p class="shearly">Too early: ${v.early.map(esc).join(', ')}</p>` : ''}`
      : v.kind === 'exact' ? `<div class="shroll">${v.bars.map(b => `<span class="${b.on ? 'on' : ''}">${esc(b.name)}${b.on ? ' 📳' : ''}</span>`).join('')}</div>`
      : `<div class="shbars ${v.kind}">${v.bars.map(b => `<div class="shbar ${b.on ? '' : 'off'} ${b.drop ? 'drop' : ''} ${b.fin ? 'fin' : ''}"><span>${esc(b.name)}${b.drop ? ' 💥' : b.fin ? ' 🏁' : ''}</span><div><i style="width:${Math.max(2, b.pct)}%"></i></div></div>`).join('')}</div>`;
    const top = v.kind === 'waiter' ? `<h2 class="shq">${esc(v.order || ev.go)}</h2>` : v.kind === 'simon' ? `<h2 class="shq simon ${v.call?.simon ? 'yes' : 'trap'}" data-k="${v.call?.i}">${esc(v.call?.line || ev.go)}</h2>${v.got.length ? `<p class="shgot">✓ ${v.got.map(esc).join(' · ')}</p>` : ''}${v.trapped.length ? `<p class="shearly">Caught: ${v.trapped.map(esc).join(', ')}</p>` : ''}`
      : v.kind === 'exact' ? `<h2 class="shgo exact">EXACTLY ${v.target}</h2>` : `<h2 class="shgo ${v.kind}">${ev.go}</h2>`;
    h = `<p class="cat">${ev.icon} ${ev.name} ${v.kind !== 'draw' ? `<span class="clock small ${v.left <= 3 ? 'hurry' : ''}">${v.left}</span>` : ''}</p>${top}${body}`;
  }
  if (v.phase === 'result') {
    const key = 'r' + v.n;
    if (resKey !== key) { resKey = key; resAt = Date.now(); import('../sfx.js').then(m => { const n = v.rows.length; v.rows.forEach((r, i) => setTimeout(() => m.play(i === 0 && r.pts ? 'win' : r.pts ? 'points' : 'groan'), 500 + (n - 1 - i) * 450)); if (v.rows[0]?.pts) setTimeout(() => m.play('cheer'), 700 + n * 450); }).catch(() => {}); }
    const n = v.rows.length;   // the list fills from the bottom, so the winner lands last
    h = `<p class="cat">${ev.icon} ${ev.name}</p><div class="shrows">${v.rows.map((r, i) => `<div class="pdrow ${i === 0 && r.pts ? 'best' : ''} ${r.pts ? '' : 'nil'}" style="animation-delay:${500 + (n - 1 - i) * 450 - (Date.now() - resAt)}ms"><b>${r.rank !== null ? r.rank + 1 + '. ' : ''}${esc(r.name)}</b><span>${unit(v.kind, r, v)}</span><em>${r.pts ? '+' + r.pts : ''}</em></div>`).join('')}</div><button class="btn" data-host="next">${v.n < v.of ? 'Next event' : 'Finish'}</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0].name)} wins!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel sh">${h}</div>${scores}</div>`;
}

// ----- the phone's own movement sensing -----
// live: movement readings are arriving. cur: what the game wants right now. Readings are added up and sent every 400 ms.
const M = { on: false, live: false, ori: false, cur: null, sum: 0, taps: 0, last: 0, timer: null, fired: '', beta: null, gamma: null, tiltAt: 0, count: 0, sentN: -1, armed: true, lastPeak: 0, pose: '', poseAt: 0, sentPose: '' };
const FLICK = 14;   // metres per second squared: a clear flick, well above a hand tremor
const TRAY = 35;    // Waiter: degrees from flat before the drinks slide off
function onMotion(e) {
  const a = e.acceleration, g = e.accelerationIncludingGravity;
  let lin = null;
  if (a && a.x !== null && a.x !== undefined) lin = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
  else if (g && g.x !== null && g.x !== undefined) lin = Math.abs(Math.hypot(g.x || 0, g.y || 0, g.z || 0) - 9.81);
  if (lin === null) return;
  M.live = true;
  const now = performance.now(), dt = Math.min(0.1, M.last ? (now - M.last) / 1000 : 0.016); M.last = now;
  const c = M.cur; if (!c) return;
  // Statue: how much the phone turns (the gyroscope feels the smallest tremor), or movement where there is no gyroscope.
  const rr = e.rotationRate, rot = rr && rr.alpha !== null && rr.alpha !== undefined ? Math.hypot(rr.alpha || 0, rr.beta || 0, rr.gamma || 0) : null;
  if (c.phase === 'go' && c.kind === 'still') M.sum += rot !== null ? rot * dt : lin * dt * 20;
  if (c.phase === 'go' && c.kind === 'waiter') M.sum += lin * dt;
  if (c.kind === 'draw' && lin > FLICK && M.fired !== c.key && !c.early && !c.hit) {
    if (c.phase === 'ready') { M.fired = c.key; c.send({ type: 'tap', early: 1 }); } else if (c.phase === 'go') { M.fired = c.key; c.send({ type: 'tap' }); }
  }
  // Exactly…: one shake is a clear jolt, then a calm moment before the next can count (so one shake isn't three).
  if ((c.kind === 'exact' || c.kind === 'shake') && c.phase === 'go') { if (lin > 13 && M.armed && now - M.lastPeak > 110) { M.count++; M.armed = false; M.lastPeak = now; } else if (lin < 5) M.armed = true; }
  // Waiter: the tilt from flat, from gravity (the same on every phone, whichever way its axes point).
  if (c.kind === 'waiter' && c.phase === 'go' && !c.dropped && g && g.z !== null) {
    const tilt = Math.acos(Math.min(1, Math.abs(g.z || 0) / (Math.hypot(g.x || 0, g.y || 0, g.z || 0) || 1))) * 180 / Math.PI;
    if (tilt > TRAY) { if (!M.tiltAt) M.tiltAt = now; else if (now - M.tiltAt > 250 && M.fired !== c.key) { M.fired = c.key; c.dropped = true; c.send({ type: 'tap', drop: 1 }); try { navigator.vibrate?.(300); } catch {} } } else M.tiltAt = 0;
  }
}
// Which way the phone is held (Simon Says). beta: front-back tilt, gamma: left-right; both the same on every phone.
export function poseOf(beta, gamma) {
  if (beta === null || gamma === null) return '';
  const ab = Math.abs(beta), ag = Math.abs(gamma);
  if (ab > 150) return 'down';
  if (beta > 55 && beta < 125 && ag < 40) return 'upright';
  if (ab < 45 && gamma < -50) return 'left';
  if (ab < 45 && gamma > 50) return 'right';
  if (ab < 25 && ag < 25) return 'up';
  return '';
}
function onOrient(e) {
  if (e.beta === null || e.beta === undefined) return;
  M.ori = true; M.beta = e.beta; M.gamma = e.gamma;
  const c = M.cur; if (!c || c.kind !== 'simon' || c.phase !== 'go' || !c.call) return;
  const p = poseOf(e.beta, e.gamma), now = performance.now();
  if (p !== M.pose) { M.pose = p; M.poseAt = now; return; }
  const key = c.call.i + ':' + p;   // a pose held a moment counts, once per call
  if (p && now - M.poseAt > 150 && M.sentPose !== key) { M.sentPose = key; c.send({ type: 'pose', ci: c.call.i, p }); const y = document.getElementById('shyou'); if (y) y.textContent = POSES[p]; caught(c.call, p); }
}
// Simon didn't say! The phone buzzes and says so (Tom, 1 Dec).
function caught(call, p) {
  if (!call || call.simon || p !== call.pose) return;
  try { navigator.vibrate?.([220, 90, 220]); } catch {}
  const y = document.getElementById('shcaught'); if (y) { y.hidden = false; y.textContent = "✕ Simon didn't say! −" + TRAP; }
}
function flush() {
  const c = M.cur; if (!c || c.phase !== 'go' || c.kind === 'draw' || c.kind === 'simon') return;
  if (c.kind === 'exact') { if (M.count !== M.sentN) { M.sentN = M.count; c.send({ type: 'tap', n: M.count }); } return; }
  // Shake Race counts real shakes now (Tom, 1 Dec: the old number didn't match anything you could count).
  if (c.kind === 'shake') { const n = M.live ? M.count : M.taps; if (n !== M.sentN) { M.sentN = n; c.send({ type: 'tap', n }); } return; }
  if (c.kind === 'maze') { if (MZ.key === c.key && !MZ.sentFin) { if (MZ.fin) MZ.sentFin = true; c.send({ type: 'tap', prog: Math.round(MZ.prog * 1000) / 1000, ...(MZ.fin ? { fin: 1 } : {}) }); } return; }
  // Shake Race without a movement sensor: fast taps count instead. Statue and Waiter have no fair stand-in, so those phones sit out.
  if (M.live) c.send({ type: 'tap', e: Math.round(M.sum * 100) / 100 }); else if (c.kind === 'shake' && M.taps) c.send({ type: 'tap', e: M.taps * 1.5 });
  M.sum = 0; M.taps = 0;
}
async function startMotion() {
  if (M.on) return;
  // iPhones ask once for motion and once for orientation; both asks start inside the same tap.
  const ask = C => { try { return typeof C !== 'undefined' && typeof C.requestPermission === 'function' ? C.requestPermission().catch(() => 'denied') : Promise.resolve('granted'); } catch { return Promise.resolve('denied'); } };
  const [m, o] = await Promise.all([ask(typeof DeviceMotionEvent !== 'undefined' ? DeviceMotionEvent : undefined), ask(typeof DeviceOrientationEvent !== 'undefined' ? DeviceOrientationEvent : undefined)]);
  if (typeof window === 'undefined') return;
  if (m === 'granted' && 'ondevicemotion' in window) { window.addEventListener('devicemotion', onMotion); M.on = true; }
  if (o === 'granted' && 'ondeviceorientation' in window) window.addEventListener('deviceorientation', onOrient);
}

// ----- Tilt Maze: the same maze for everyone (from the event's seed), played on each phone -----
const MW = 300, MH = 440, BR = 11, GAP = 66, WT = 10;
const MZ = { key: '', walls: [], x: 0, y: 0, vx: 0, vy: 0, prog: 0, fin: false, sentFin: false, raf: 0, b0: null, touch: null, last: 0 };
function mulberry(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Four kinds of maze (Tom, 1 Dec: "different maze ones"), picked by the seed: zigzag gaps, a snake, a field of pegs,
// and rooms with two doors and pockets to get stuck in.
export const MAZE_KINDS = ['zigzag', 'snake', 'pegs', 'rooms'];
export const mazeKind = seed => MAZE_KINDS[seed % MAZE_KINDS.length];
export function mazeWalls(seed) {
  const r = mulberry(seed), walls = [], kind = mazeKind(seed);
  for (let i = 0; i < 6; i++) {
    const y = 62 + i * 62;
    if (kind === 'zigzag') { const half = i % 2 ? [MW / 2, MW - GAP - 16] : [16, MW / 2 - GAP], gx = half[0] + r() * (half[1] - half[0]); walls.push([0, y, gx, WT], [gx + GAP, y, MW - gx - GAP, WT]); }
    else if (kind === 'snake') { if (i % 2) walls.push([GAP, y, MW - GAP, WT]); else walls.push([0, y, MW - GAP, WT]); }
    else if (kind === 'pegs') { const off = i % 2 ? 25 : 0; for (let x = 18 + off; x < MW - 18; x += 50) walls.push([x - 7, y - 7, 14, 14]); if (r() < 0.6) { const bx = 30 + r() * (MW - 120); walls.push([bx, y + 24, 60, WT]); } }
    else { const a = 20 + r() * 70, b = MW - 20 - GAP * 0.8 - r() * 70; walls.push([0, y, a, WT], [a + GAP * 0.8, y, b - a - GAP * 0.8, WT], [b + GAP * 0.8, y, MW - b - GAP * 0.8, WT]); if (i < 5) walls.push([MW / 2 - 5 + (r() - 0.5) * 80, y + WT, WT, 34]); }
  }
  return walls;
}
const hits = (x, y) => x < BR || x > MW - BR || y < BR || MZ.walls.some(([wx, wy, ww, wh]) => { const cx = Math.max(wx, Math.min(x, wx + ww)), cy = Math.max(wy, Math.min(y, wy + wh)); return (x - cx) ** 2 + (y - cy) ** 2 < BR * BR; });
function mazeFrame(t) {
  const cv = document.getElementById('mzc'); if (!cv || !cv.isConnected) { MZ.raf = 0; return; }
  const dt = Math.min(0.05, MZ.last ? (t - MZ.last) / 1000 : 0.016); MZ.last = t;
  if (!MZ.fin) {
    let ax = 0, ay = 0;
    if (MZ.touch) { ax = (MZ.touch[0] - MZ.x) * 9; ay = (MZ.touch[1] - MZ.y) * 9; }
    else if (M.ori) { if (MZ.b0 === null) MZ.b0 = Math.max(-20, Math.min(40, M.beta)); ax = Math.max(-1, Math.min(1, M.gamma / 30)) * 900; ay = Math.max(-1, Math.min(1, (M.beta - MZ.b0) / 30)) * 900; }
    MZ.vx = (MZ.vx + ax * dt) * 0.985; MZ.vy = (MZ.vy + ay * dt) * 0.985;
    const sp = Math.hypot(MZ.vx, MZ.vy); if (sp > 420) { MZ.vx *= 420 / sp; MZ.vy *= 420 / sp; }
    const nx = MZ.x + MZ.vx * dt; if (hits(nx, MZ.y)) MZ.vx *= -0.3; else MZ.x = nx;
    const ny = MZ.y + MZ.vy * dt; if (hits(MZ.x, ny)) MZ.vy *= -0.3; else MZ.y = ny;
    MZ.prog = Math.max(MZ.prog, Math.min(1, MZ.y / (MH - 26)));
    if (MZ.y > MH - 26) { MZ.fin = true; MZ.prog = 1; try { navigator.vibrate?.([80, 60, 80]); } catch {} }
  }
  const x = cv.getContext('2d'), k = cv.width / MW; x.setTransform(k, 0, 0, k, 0, 0);
  x.fillStyle = '#0f1226'; x.fillRect(0, 0, MW, MH);
  x.fillStyle = '#2ed3b733'; x.fillRect(0, MH - 26, MW, 26); x.fillStyle = '#2ed3b7'; x.font = '800 14px Outfit,sans-serif'; x.textAlign = 'center'; x.fillText('EXIT', MW / 2, MH - 9);
  x.fillStyle = '#c8a37a'; MZ.walls.forEach(([wx, wy, ww, wh]) => x.fillRect(wx, wy, ww, wh));
  const gr = x.createRadialGradient(MZ.x - 4, MZ.y - 4, 2, MZ.x, MZ.y, BR); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#ffc83d');
  x.fillStyle = gr; x.beginPath(); x.arc(MZ.x, MZ.y, BR, 0, 7); x.fill();
  MZ.raf = requestAnimationFrame(mazeFrame);
}
function mazeStart(el, v) {
  const key = 'e' + v.n;
  if (MZ.key !== key) Object.assign(MZ, { key, walls: mazeWalls(v.seed), x: MW / 2, y: 26, vx: 0, vy: 0, prog: 0, fin: false, sentFin: false, b0: null, touch: null, last: 0 });
  const cv = el.querySelector('#mzc'); if (!cv) return;
  cv.width = Math.min(600, Math.round((el.clientWidth || 320) * (window.devicePixelRatio || 1))); cv.height = Math.round(cv.width * MH / MW);
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * MW / r.width, (e.clientY - r.top) * MH / r.height]; };
  if (!M.ori) { cv.onpointerdown = cv.onpointermove = e => { e.preventDefault(); MZ.touch = at(e); }; cv.onpointerup = cv.onpointerleave = () => (MZ.touch = null); }
  if (!MZ.raf) MZ.raf = requestAnimationFrame(mazeFrame);
}

export function renderPhone(v, el, send) {
  M.cur = v.phase === 'ready' || v.phase === 'go' ? { phase: v.phase, kind: v.kind, key: 'e' + v.n, early: v.early, hit: v.hit, dropped: v.dropped, call: v.call, send } : null;
  if (M.cur && M.cur.key !== M.lastKey) { M.lastKey = M.cur.key; M.count = 0; M.taps = 0; M.sentN = -1; M.tiltAt = 0; M.sentPose = ''; }
  if (!M.timer && typeof window !== 'undefined') M.timer = setInterval(flush, 400);
  // The maze keeps its own picture running: an update from the TV must not rebuild it.
  if (v.phase === 'go' && v.kind === 'maze' && el.querySelector('#mzc') && MZ.key === 'e' + v.n) return;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'You won!' : `${esc(v.winner)} wins`}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'setup') {
    el.innerHTML = v.ok ? `<h2>Ready ✓</h2><p class="say">${M.live || M.on ? 'Hold your phone tightly. Watch the TV.' : 'This phone cannot feel movement here, so you will get a tap button instead.'}</p>` : '<h2>Your phone is the controller</h2><p class="say">Tap the button. If it asks to use motion, say yes.</p><button class="btn shbtn" id="shok">I\'m ready</button><p class="muted">Hold on tight, and give yourself some room.</p>';
    const b = el.querySelector('#shok'); if (b) b.onclick = async () => { b.disabled = true; await startMotion(); send({ type: 'ready' }); };
    return;
  }
  const ev = EVENTS[v.kind];
  if (v.phase === 'result') { el.innerHTML = !v.settled ? '<h2>Watch the TV…</h2>' : `<h2 class="${v.rank === 0 ? 'win' : ''}">${v.early ? 'Too early! 🙈' : v.rank === null ? 'No score this time' : v.rank === 0 ? `You won ${ev.name}! +${v.pts}` : `${['1st', '2nd', '3rd'][v.rank] || v.rank + 1 + 'th'} · +${v.pts}`}</h2><p class="muted">${v.score.toLocaleString()} points</p>`; return; }
  if (!M.on && !M.asked) { M.asked = true; startMotion(); }   // joined late or reloaded: try quietly (works without a tap on most Android phones)
  const sensor = M.live;
  let h = `<p class="muted">${ev.icon} ${ev.name}</p>`;
  if (v.kind === 'draw') {
    if (v.early) h += '<h2 class="lose">Too early! 🙈</h2><p class="say">You are out of this one.</p>';
    else if (v.hit) h += '<h2 class="win">Bang! 🤠</h2><p class="say">Watch the TV.</p>';
    else h += v.phase === 'ready' ? `<h2>Hold still…</h2><p class="say">Wait for GO on the TV.</p>${sensor ? '' : '<button class="btn shbtn wait" id="shtap">WAIT…</button>'}` : `<h2 class="win">GO! ${sensor ? 'Flick it!' : ''}</h2>${sensor ? '' : '<button class="btn shbtn" id="shtap">TAP!</button>'}`;
  } else if (v.phase === 'ready') h += `<h2>${v.kind === 'waiter' ? 'Stand up! 🧍' : 'Get ready'}</h2><p class="say">${esc(ev.how)}</p>`;
  else if (v.kind === 'shake') h += `<h2 class="win">SHAKE! 📳</h2>${sensor ? '<p class="say">As hard as you can. Hold on tight!</p>' : '<button class="btn shbtn" id="shtap">TAP FAST!</button>'}`;
  else if (v.kind === 'still') h += sensor ? '<h2>Don\'t move 🗿</h2><p class="say">Flat on your palm. Breathe slowly.</p>' : '<h2>Sit this one out</h2><p class="say">This phone cannot feel movement here.</p>';
  else if (v.kind === 'waiter') h += !sensor ? '<h2>Sit this one out</h2><p class="say">This phone cannot feel movement here.</p>' : v.dropped ? '<h2 class="lose">💥 Crash!</h2><p class="say">You dropped the tray. Watch the others wobble.</p>' : `<h2 class="shorder">${esc(v.order || 'Steady…')}</h2><p class="say">🍸 Keep it flat on your palm.</p>`;
  else if (v.kind === 'simon') h += `<h2 class="shorder ${v.call?.simon ? '' : 'trap'}">${esc(v.call?.line || 'Listen…')}</h2>` + '<p class="lose" id="shcaught" hidden></p>' + (M.ori ? '<p class="say">You: <b id="shyou">…</b></p>' : `<div class="shposes">${Object.entries(POSES).map(([k, n]) => `<button class="btn ghost" data-pose="${k}">${n}</button>`).join('')}</div>`);
  else if (v.kind === 'exact') h += `<h2 class="win">Exactly ${v.target} 📳</h2>${sensor ? '<p class="say">Shake, count in your head, then stop.</p>' : '<button class="btn shbtn" id="shtap">TAP</button><p class="say">Tap exactly that many times. No counter.</p>'}`;
  else if (v.kind === 'maze') h += v.done ? '<h2 class="win">🏁 Out!</h2><p class="say">Watch the others.</p>' : `<canvas id="mzc" class="mzc"></canvas><p class="muted small">${M.ori ? 'Tilt to roll the ball to the exit.' : 'Drag the ball to the exit.'}</p>`;
  el.innerHTML = h;
  if (v.kind === 'maze' && v.phase === 'go' && !v.done) mazeStart(el, v);
  el.querySelectorAll('[data-pose]').forEach(b => (b.onclick = () => { if (!v.call) return; send({ type: 'pose', ci: v.call.i, p: b.dataset.pose }); caught(v.call, b.dataset.pose); }));
  const t = el.querySelector('#shtap');
  if (t) t.onpointerdown = e => { e.preventDefault(); if (v.kind === 'draw') send(v.phase === 'ready' ? { type: 'tap', early: 1 } : { type: 'tap' }); else if (v.kind === 'exact') M.count++; else M.taps++; };
}
