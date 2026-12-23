// Pattern Parrot: the TV lights up a pattern of pictures and sounds. Everyone copies it on their phone.
// Each round the pattern gets one longer. Three hearts each (five for kids). No reading needed.
// 8 Dec decisions: six animal pads in our own flat drawings and non-primary colours, each with its animal's call
// instead of a tone (C012); kids get five hearts and a slower clock, and anyone out of hearts keeps copying to win one
// back (C096); the result stamps the pattern in with its sounds, then a heart breaks for each miss (C097).
import { seat } from './seat.js';
import { esc, resultBeat } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames, forRoom } from './say.js';
import { critter } from './critters.js';

export const REV = '2026-12-08';   // six pads; out players copy to earn a heart back

export const meta = {
  id: 'copycat',
  name: 'Pattern Parrot',
  min: 1,
  max: 20,
  blurb: 'Watch the pattern, then copy it. It grows every round!',
  kids: true,
};

export const PADS = [{ id: 'frog', c: '#f2796b' }, { id: 'duck', c: '#2bb3a3' }, { id: 'owl', c: '#f5a65b' }, { id: 'cow', c: '#9b5fc0' }, { id: 'pig', c: '#9ccc4a' }, { id: 'cat', c: '#e86aa0' }];
export const STEP = 750;
// The pattern plays faster as it gets longer.
export const stepFor = len => Math.max(380, STEP - Math.max(0, len - 3) * 45);
export const MAX_ROUNDS = 12, HEARTS = 3, KID_HEARTS = 5;
export const KID_CLOCK = 1.5;   // the copying clock runs half as long again with a kid in the game
const rand4 = rnd => Math.floor(rnd() * PADS.length);
// The time to copy a pattern of n.
export const inputMs = (s, n) => Math.round((5000 + n * 1100) * (s.kids?.length ? KID_CLOCK : 1));

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'copycat', players: players.map(p => ({ pid: p.pid, name: p.name })), pattern: [rand4(rnd), rand4(rnd)], team: opts.mode === 'team', hearts: {}, best: {}, progress: {}, failed: {}, back: {}, kids: (opts.kids || []).filter(k => players.some(p => p.pid === k)), phase: 'show', round: 0, r: 1, max: opts.short ? 8 : MAX_ROUNDS };
  s.players.forEach(p => { s.hearts[p.pid] = s.kids.includes(p.pid) ? KID_HEARTS : HEARTS; s.best[p.pid] = 0; });
  show(s, Date.now());
  return s;
}
// The pattern starts at playAt, a time in the state, so everything that holds the game's clock (the round's title card,
// the host's opening directions, a pause) moves it too (review 7 Dec: round 1 played under the host's welcome).
export const LEAD = 300;
function show(s, now) { s.progress = {}; s.failed = {}; s.back = {}; s.phase = 'show'; s.round++; s.playAt = now + LEAD; s.deadline = s.playAt + 1200 + s.pattern.length * stepFor(s.pattern.length); }
const alive = s => s.players.filter(p => s.hearts[p.pid] > 0).map(p => p.pid);
// Who copies this round: everyone still in, and (not in team mode) everyone out of hearts, to win one back.
const copiers = s => (s.team ? alive(s) : s.players.map(p => p.pid));
// The result holds while the pattern stamps in and the hearts break.
export const resultMs = s => 4200 + s.pattern.length * STAMP_MS;
export const STAMP_MS = 300;
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';

function result(s, now) {
  // Team mode: everyone shares the hearts. If at least half the players get it, nobody loses one.
  if (s.team) {
    const a = alive(s), ok = a.filter(pid => s.progress[pid] === s.pattern.length);
    a.forEach(pid => { if (s.progress[pid] !== s.pattern.length) s.failed[pid] = true; });
    if (ok.length * 2 >= a.length) { a.forEach(pid => (s.best[pid] = s.pattern.length)); s.failed = {}; } else a.forEach(pid => s.hearts[pid]--);
    s.phase = 'result'; s.round++; s.deadline = now + resultMs(s); return;
  }
  const out = s.players.filter(p => !(s.hearts[p.pid] > 0)).map(p => p.pid);
  for (const pid of alive(s)) {
    if (s.progress[pid] === s.pattern.length) s.best[pid] = s.pattern.length;
    else { s.hearts[pid]--; s.failed[pid] = true; }
  }
  { const up = alive(s).concat(Object.keys(s.failed).filter(p => !(s.hearts[p] > 0))), ok = s.players.filter(p => s.progress[p.pid] === s.pattern.length).map(p => p.pid); if (up.length > 1) (s.reel ||= []).push({ n: s.pattern.length, ok, miss: Object.keys(s.failed) }); }   // for the highlight reel
  for (const pid of out) if (s.progress[pid] === s.pattern.length) { s.hearts[pid] = 1; s.back[pid] = true; }   // copied it while out: a heart back
  s.phase = 'result'; s.round++; s.deadline = now + resultMs(s);
}
function next(s, now, rnd) {
  s.r++;
  if (s.r > s.max || !alive(s).length) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  s.pattern.push(rand4(rnd));
  show(s, now);
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || s.phase !== 'input' || !copiers(s).includes(pid) || a.type !== 'tap' || !(a.k >= 0 && a.k < PADS.length)) return s;
  const p = s.progress[pid] || 0;
  if (p >= s.pattern.length || s.progress[pid] === -1) return s;
  s.progress[pid] = a.k === s.pattern[p] ? p + 1 : -1;
  // 19 Dec review: a fast room finished before "Your turn! Copy the pattern." was out; let the line end (about 2 s).
  if (copiers(s).every(x => s.progress[x] === -1 || s.progress[x] === s.pattern.length)) { const end = (s.inputAt || now) + 2200; if (now >= end) result(s, now); else s.deadline = Math.min(s.deadline, end); }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'show') { s.phase = 'input'; s.round++; s.inputAt = now; s.deadline = now + inputMs(s, s.pattern.length); }
  else if (s.phase === 'input') result(s, now);
  else if (s.phase === 'result') next(s, now, rnd);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.best[p.pid], hearts: s.hearts[p.pid] })).sort((a, b) => b.score - a.score || b.hearts - a.hearts);
const rot = (all, k) => { const lines = forRoom(all); return lines[((k % lines.length) + lines.length) % lines.length]; };   // the host does not say the same thing every time
export function narration(s) {
  if (s.phase === 'show') return s.r === 1 ? 'Welcome to Pattern Parrot! Watch the TV and listen. Then copy the pattern on your phone!' : rot(['Watch carefully!', 'One longer. Watch!', 'Here it comes again, plus one.', 'Eyes on the TV!', 'It keeps growing. Watch closely.'], s.r);
  if (s.phase === 'input') return rot(['Your turn! Copy the pattern.', 'Now you. Copy it!', 'Go! Tap it back.', 'Your turn.'], s.r);
  if (s.phase === 'result') { const n = Object.keys(s.failed || {}).length; return !n ? rot(['Everybody got it!', 'A clean round. Nobody slipped!', 'All correct!'], s.r) : n >= s.players.length ? rot(s.players.length === 1 ? ['Not this time.', 'So close.'] : ['Oh no. Nobody got that one!', 'That one fooled everybody.'], s.r) : rot(['Not everyone made it.', 'A few slips that time.', 'Somebody lost a heart.'], s.r); }
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "That is the game! It's a tie!" : `That is the game! ${ranking(s)[0].name} has the best memory! ${ranking(s)[0].score} in a row!`;
  return '';
}
export function cue(s) {
  if (s.phase === 'show') return { sound: 'join', wait: 500, title: s.r === 1 ? 'Pattern Parrot' : `Round ${s.r}`, sub: '👀 Watch!' };
  if (s.phase === 'input') return { sound: 'vote', wait: 200 };
  if (s.phase === 'result') return { sound: Object.keys(s.failed).length ? 'lose' : 'win', wait: 300, fx: Object.keys(s.failed).length ? null : 'confetti', flash: Object.keys(s.failed).length ? 'buzz' : 'gold' };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'input' || !v.copy || v.done) return null;
  const right = v._p[v.progress];
  return { type: 'tap', k: rnd() < 0.96 - v._p.length * 0.02 ? right : (right + 1) % PADS.length, _now: true };
}

export function tvView(s, now = Date.now()) {
  return {
    phase: s.phase, r: s.r, pattern: s.phase === 'show' || s.phase === 'result' ? s.pattern : null, len: s.pattern.length, team: !!s.team, ...(s.phase === 'show' ? { playAt: s.playAt } : {}),
    players: s.players.map(p => ({ name: p.name, hearts: s.hearts[p.pid], progress: s.progress[p.pid] || 0, ok: s.progress[p.pid] === s.pattern.length, failed: s.progress[p.pid] === -1, lost: !!s.failed[p.pid], back: !!s.back?.[p.pid] })),
    scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
  };
}
export function phoneView(s, pid) {
  if (s.hearts[pid] === undefined) return { phase: 'spectate' };
  const p = s.progress[pid] || 0;
  const v = { phase: s.phase, round: s.round, alive: s.hearts[pid] > 0, copy: copiers(s).includes(pid), back: !!s.back?.[pid], team: !!s.team, hearts: s.hearts[pid], len: s.pattern.length, progress: Math.max(0, p), wrong: p === -1, done: p === s.pattern.length || p === -1, best: s.best[pid], failed: !!s.failed[pid] };
  if (String(pid).startsWith('bot-')) v._p = s.pattern;
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
// The line at the top of the phone (DESIGN rule 13). Watching the pattern is a memorising screen: no cheer pad.
export function phoneHelp(v) {
  if (!v.alive && !v.copy) return { wait: true };
  if (v.phase === 'show') return { wait: true, calm: true, now: v.alive ? 'Watch and listen.' : 'Watch: copy it right to win a heart back.' };
  if (v.phase === 'input') return v.done ? { wait: true } : { now: v.alive ? 'Copy the pattern.' : 'Copy it right to win a heart back.' };
  if (v.phase === 'result') return { wait: true };
  return null;
}

// The pattern's notes and lights, played once per round from playAt. Not while the host is still giving the opening
// directions (_listen): his line ends, the game's clock moves on by that much, and playAt with it. Played once per
// round and playAt, whichever redraw sees it first.
let plan = { key: '', timers: [] };
const stopPlan = () => { plan.timers.forEach(clearTimeout); plan = { key: '', timers: [] }; };
function playPattern(v, el) {
  if (v.phase !== 'show' || !v.playAt) { if (plan.key) stopPlan(); return; }
  const key = v.r + '|' + v.playAt;
  if (v._listen || plan.key === key || el.id !== 'app') return;   // not in a preview or the menu's little picture
  stopPlan(); plan.key = key;
  const step = stepFor(v.pattern.length), t0 = v.playAt - Date.now();
  import('../sfx.js').then(m => {
    if (plan.key !== key) return;
    v.pattern.forEach((k, i) => {
      const at = t0 + i * step; if (at < -150) return;   // a TV that came back part-way through plays the rest
      plan.timers.push(setTimeout(() => {
        m.animal(PADS[k].id);
        const pad = el.querySelectorAll('.ccpad')[k];   // looked up when it lights, because the screen may have been redrawn since
        pad?.classList.add('lit'); setTimeout(() => el.querySelectorAll('.ccpad')[k]?.classList.remove('lit'), step * 0.7);
      }, Math.max(0, at)));
    });
  }).catch(() => {});
}
const pads = (lit = -1, tap = false) => `<div class="ccpads">${PADS.map((p, k) => `<button class="ccpad" style="--c:${p.c}" aria-label="${p.id}" ${tap ? `data-k="${k}"` : 'disabled'}><span>${critter(p.id)}</span></button>`).join('')}</div>`;
// The result's stamps: each tile of the pattern lands with its animal's call, STAMP_MS apart (C097). Played once per round.
let stamped = '';
function stampSounds(v, el) {
  if (v.phase !== 'result' || el.id !== 'app' || stamped === `${v.r}`) return;
  stamped = `${v.r}`;
  import('../sfx.js').then(m => v.pattern.forEach((k, i) => setTimeout(() => m.animal(PADS[k].id), 250 + i * STAMP_MS))).catch(() => {});
}
const heartsOf = (p, breakAt) => `${'❤️'.repeat(Math.max(0, p.hearts - (p.back ? 1 : 0)))}${p.back ? `<i class="ccheal" style="--at:${breakAt}s">❤️</i>` : ''}${p.lost && breakAt !== null ? `<i class="ccbreak" style="--at:${breakAt}s"><b>❤️</b><b>💔</b></i>` : ''}` || '💤';
// The house record (19 Dec review): the longest pattern ever copied on this TV, kept on the TV only.
let recNow = null;
function houseRecord(v) {
  let rec = 0; try { rec = +localStorage.getItem('cc-copycat-record') || 0; } catch {}
  if (v.phase !== 'over') { recNow = null; return null; }
  if (!recNow) { const top = Math.max(0, ...(v.scores || []).map(x => x.score || 0)); recNow = { rec, top, beat: top > rec && rec > 0, first: !rec && top > 0 }; if (top > rec) try { localStorage.setItem('cc-copycat-record', String(top)); } catch {} }
  return recNow;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase !== 'show');
  // In the result the hearts break after the pattern has stamped in (C097), one beat for every miss at once.
  const breakAt = v.phase === 'result' ? +(0.4 + v.len * STAMP_MS / 1000).toFixed(2) : null;
  const who = `<div class="ccplayers">${v.players.map(p => `<div class="${v.phase === 'input' && p.ok ? 'ok' : v.phase === 'input' && p.failed ? 'bad' : ''} ${p.hearts > 0 || p.back ? '' : 'out'}"><b>${esc(p.name)}</b><span>${heartsOf(p, breakAt)}</span>${v.phase === 'input' ? `<small>${p.ok ? '✅' : p.failed ? '❌' : `${p.progress}/${v.len}`}</small>` : ''}</div>`).join('')}</div>`;
  let h = `<p class="cat">Round ${v.r} · ${v.len} in a row</p>`;
  // The middle keeps one height on every screen of a round (.ccmid), so the stage isn't scaled up and down between them.
  if (v.phase === 'show') h += `<div class="ccmid"><h2>👀 Watch and listen!</h2>${pads()}</div>`;
  if (v.phase === 'input') h += `<div class="ccmid"><h2>👉 Copy it on your phone!</h2>${pads()}<p class="center"><span class="clock">${v.left}</span></p></div>`;
  if (v.phase === 'result') {
    // The result in beats (review 7 Dec: one frame): the pattern stamps in, then who lost a heart, then the line.
    const bad = v.players.filter(p => p.lost).map(p => p.name), n = bad.length, all = v.players.filter(p => p.hearts > 0 || p.lost).length;
    const back = v.players.filter(p => p.back).map(p => p.name);
    const say = !n ? (v.team ? 'The team got it!' : back.length ? 'Everybody got it! Hearts back!' : 'Everybody got it!') : v.team ? 'The team loses a heart!' : n >= all && all > 1 ? 'Nobody got that one!' : n > 4 ? `${n} lost a heart` : 'Lost a heart';
    // The words wait for the stamps and the hearts (beats after breakAt).
    const at = Math.max(0, Math.ceil((breakAt * 1000 + 600 - 900) / 1100));
    h += `<div class="ccmid"><p class="rbkick">The pattern was</p><div class="ccseq stampin">${v.pattern.map((k, i) => `<span style="--c:${PADS[k].c};--s:${(0.25 + i * STAMP_MS / 1000).toFixed(2)}s">${critter(PADS[k].id)}</span>`).join('')}</div>${resultBeat({ who: n && n <= 4 && !v.team ? bad : [], line: say, at })}</div>`;
  }
  // The shared end screen draws the podium; this is what sits under it.
  const rec = houseRecord(v);
  if (v.phase === 'over') h = `<h2 class="win">🏆 ${esc(winnerLine(v.scores))}</h2>${rec ? `<p class="say ccrec">${rec.beat ? `🏅 New house record: ${rec.top} in a row! (was ${rec.rec})` : rec.first ? `🏅 House record set: ${rec.top} in a row` : `🏅 House record: ${Math.max(rec.rec, rec.top)} in a row`}</p>` : ''}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage solo ${v.fresh ? 'enter' : ''}"><div class="panel ccpanel cc-${v.phase}">${h}${v.phase !== 'over' ? who : ''}</div></div>`;
  playPattern(v, el);
  stampSounds(v, el);
}
let lastWrong = '';
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🐱 Copy along!</h2><p class="say">You are watching this game. Try the pattern in your head!</p>'; return; }
  // A wrong tap: a low buzz and a long vibration, once (review 7 Dec: it was nearly silent).
  if (v.phase === 'input' && v.wrong && lastWrong !== String(v.round)) { lastWrong = String(v.round); import('../sfx.js').then(m => { m.note(110, 0.5, 0, 'sawtooth', 0.25); m.buzz([220, 90, 220]); }).catch(() => {}); }
  const hearts = `<p class="kidscore">${'❤️'.repeat(Math.max(0, v.hearts)) || '💤'}</p>`;
  let h = hearts;
  const out = !v.alive && v.phase !== 'over';
  if (out && !v.copy && v.phase !== 'result') h += '<h2>💤 Out of hearts</h2><p class="say">Cheer on the others!</p>';
  else if (v.phase === 'show') h += `<h2>${out ? '💔 Watch closely!' : '👀 Look at the TV!'}</h2>${out ? '<p class="say">Copy it right to win a heart back.</p>' : ''}${pads()}`;
  else if (v.phase === 'input') h += v.wrong ? `<h2>❌ Oops! Wrong one.</h2>${out ? '<p class="say">Try again next round.</p>' : ''}` : v.done ? `<h2>✅ You got it!</h2>${out ? '<p class="say">A heart back, after the TV shows it.</p>' : ''}` : `<h2>👉 ${out ? 'Win a heart back!' : 'Your turn!'}</h2><div class="ccdots">${Array.from({ length: v.len }, (_, i) => `<i class="${i < v.progress ? 'on' : ''}"></i>`).join('')}</div>${pads(-1, true)}`;
  else if (v.phase === 'result') h += `<h2>${v.back ? '❤️ A heart back!' : v.failed ? '💔 Lost a heart' : v.alive ? '🎉 Yes!' : '💤 Not this time'}</h2>`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Great job!'}</h2><p class="say">Best: ${v.best} in a row</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-k]').forEach(b => (b.onpointerdown = e => { e.preventDefault(); const k = Number(b.dataset.k); b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 200); import('../sfx.js').then(m => m.animal(PADS[k].id)).catch(() => {}); try { navigator.vibrate?.(20); } catch {} send({ type: 'tap', k }); }));
}

meta.options = [{ id: 'mode', name: 'Mode', choices: [['solo', 'everyone for themselves'], ['team', 'work together']] }];
// Review pick #39 (19 Dec): with kids and grown-ups in one room, the lobby suggests Team mode, where nobody is out alone.
meta.optHint = (players, o, set) => o.mode !== 'team' && (players.some(p => p.kid) && players.some(p => !p.kid && !String(p.pid).startsWith('bot-')) || set?.kids) ? '💡 Kids and grown-ups together? Try Mode: work together.' : '';

// The highlight reel (js/reel.js): the pattern that tripped up the most players, then the longest one anybody copied.
export function reelPicks(s) {
  const all = s.reel || [], best = all.filter(x => x.ok.length).sort((a, b) => b.n - a.n)[0], trip = all.filter(x => x.miss.length > 1).sort((a, b) => b.miss.length - a.miss.length || a.n - b.n)[0];
  return [trip && { kind: 'trip', ...trip }, best && { kind: 'best', ...best }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'trip' ? quote({ kick: x.ok.length ? 'The one that tripped us up' : 'The one that got everybody', text: `${x.n} in a row`, mid: `${x.miss.length} players slipped up`, crowd: x.miss.map(N), mood: 'sad', foot: 'It sounded so easy' })
    : quote({ kick: 'The longest pattern of the game', text: `${x.n} in a row`, by: x.ok.length === 1 ? [N(x.ok[0])] : [], byLine: 'Copied only by', mid: x.ok.length > 1 ? 'Copied perfectly' : '', crowd: x.ok.length > 1 ? x.ok.map(N) : [], foot: 'Not one wrong note', end: 'cheer' }));
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'show';
export function addPlayer(s, p) { if (!seat(s, p)) return; s.hearts[p.pid] = HEARTS; s.best[p.pid] = 0; }
