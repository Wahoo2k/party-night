// Freeze Dance: music plays on the TV and everyone dances. When it stops, FREEZE and tap your phone!
// Fastest freezers score. Tap while the music is still playing and you miss the round.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { slowmoHtml } from '../reveal.js';
import { line, winnerLine, topNames } from './say.js';

// The phone shows one identical button all game (C091, 8 Dec): the same screen while the music plays and after it
// stops, so the phone never tells you to freeze. Only the TV's music does.
export const REV = '2026-12-08';

export const meta = {
  noBots: true,   // this game is about moving, miming or talking aloud, which a bot can't do (Tom, 22 Dec)
  id: 'freeze',
  name: 'Freeze Dance',
  min: 1,
  max: 20,
  blurb: 'Dance while the music plays. When it stops, freeze and tap!',
  kids: true,
};

export const ROUNDS = 8;
export const TIMES = { ready: 3500, firstReady: 7000, freeze: 6000, result: 5600, replay: 4400 };
export const PTS = [3, 2, 1];   // first, second and third to freeze; everyone else who froze in time gets 1
// The room's own characters dance on the TV and freeze when the music stops (C092). Ten at most move at once (DESIGN
// rule 20: not many infinite animations); the rest show as a count.
const FLOOR = 20;

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'freeze', players: players.map(p => ({ pid: p.pid, name: p.name })), r: 0, rounds: opts.short ? 5 : ROUNDS, round: 0, scores: {}, taps: [], early: [], seed: Math.floor(rnd() * 1000) };
  s.players.forEach(p => (s.scores[p.pid] = 0));
  ready(s, Date.now());
  return s;
}
function ready(s, now) { s.taps = []; s.early = []; s.tapMs = {}; s.phase = 'ready'; s.round++; s.deadline = now + (s.r ? TIMES.ready : TIMES.firstReady); }   // 19 Dec review: the rules line ran 3 s into the first dance
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';

export function act(s, pid, a, now = Date.now()) {
  if (!a || a.type !== 'tap' || s.scores[pid] === undefined) return s;
  if (s.phase === 'dance' && !s.early.includes(pid)) { s.early.push(pid); s.eventId = (s.eventId || 0) + 1; }
  else if (s.phase === 'freeze' && !s.early.includes(pid) && !s.taps.includes(pid)) {
    // Points are counted when the round's result comes up (review 7 Dec: they landed under the next round's title).
    s.taps.push(pid); s.tapMs = s.tapMs || {}; s.tapMs[pid] = Math.max(0, now - (s.freezeAt || now));
    if (s.players.every(p => s.taps.includes(p.pid) || s.early.includes(p.pid))) s.deadline = Math.min(s.deadline, now + 1500);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') { s.phase = 'dance'; s.round++; s.deadline = now + 5000 + Math.floor(rnd() * 9000); }
  else if (s.phase === 'dance') { s.phase = 'freeze'; s.round++; s.freezeAt = now; s.deadline = now + TIMES.freeze; }
  else if (s.phase === 'freeze') {
    // The result (review 7 Dec): who froze first, second and third, a beat each, then the points land.
    s.taps.forEach((pid, i) => (s.scores[pid] += PTS[i] || 1));
    // For the statue award (review 19 Dec): early taps and freeze times, every round.
    s.stat = s.stat || {}; s.players.forEach(p => { const st = (s.stat[p.pid] = s.stat[p.pid] || { early: 0, n: 0, ms: 0 }); if (s.early.includes(p.pid)) st.early++; else if (s.taps.includes(p.pid)) { st.n++; st.ms += s.tapMs?.[p.pid] ?? 0; } });
    if (s.taps.length) (s.reel ||= []).push({ kind: 'fast', pid: s.taps[0], ms: s.tapMs?.[s.taps[0]] ?? 0 });   // for the highlight reel
    if (s.early.length) (s.reel ||= []).push({ kind: 'early', who: [...s.early] });
    s.phase = 'result'; s.round++; s.deadline = now + TIMES.result + (close(s) ? TIMES.replay : 0);
  }
  else if (s.phase === 'result') { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else ready(s, now); }
  return s;
}
// A photo finish (the first two within 0.15 s) gets its slow-motion replay before the places.
const close = s => s.taps.length >= 2 && (s.tapMs?.[s.taps[1]] ?? 1e9) - (s.tapMs?.[s.taps[0]] ?? 0) <= 150;
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

// The statue award (review 19 Dec) goes to the shared ceremony: never tapped early, froze every round, quickest on
// average. Nobody gets it if two are level or the game was too short.
export function endAwards(s) {
  if (!s.stat || s.r < 3 || s.players.length < 2) return [];
  const clean = s.players.filter(p => { const st = s.stat[p.pid]; return st && !st.early && st.n >= s.r; }).map(p => ({ name: p.name, avg: s.stat[p.pid].ms / s.stat[p.pid].n })).sort((a, b) => a.avg - b.avg);
  if (!clean.length || (clean[1] && Math.round(clean[1].avg / 10) === Math.round(clean[0].avg / 10))) return [];
  return [['🗿 Statue award', clean[0].name, `never moved too soon, froze in ${(clean[0].avg / 1000).toFixed(2)} s on average`]];
}
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  if (s.phase === 'ready') return s.r === 0 ? 'Freeze Dance! Dance while the music plays. When it stops, freeze like a statue and tap your phone! Don\'t tap too early!' : ['Get ready to dance!', 'Here comes the music again!', 'Shake it out. Here we go!', 'Round we go again. Get ready!'][s.r % 4];
  if (s.phase === 'freeze') return ['FREEZE!', 'Freeze! Nobody move!', 'And freeze!'][s.r % 3];
  if (s.phase === 'result') return s.taps.length ? line('in') : '';
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : `We have a freeze champion! ${ranking(s)[0].name}!`;
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') return { sound: 'join', wait: 300, title: s.r === 0 ? 'Freeze Dance' : `Round ${s.r + 1}`, sub: '💃 Get ready!' };
  if (s.phase === 'freeze') return { sound: 'stamp', wait: 100, flash: 'frost' };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Dance over!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) { return s.eventId && s.phase === 'dance' ? { id: s.eventId, sound: 'tick', say: s.early.length <= 1 && s.deadline - Date.now() > 2000 ? `${['Oops! Too early!', 'Too soon!'][s.round % 2]} ${nameOf(s, s.early[s.early.length - 1])}!` : '' } : null; }   // 19 Dec review: only the first early tap a round is spoken, a short line, and none in the last 2 s before the music stops (they cut each other and the freeze call); the rest get the tick and the screen
// Bots listen for the stop (v.stop); a person's phone draws the same button either way.
export function botAct(v, rnd = Math.random) { if (v.phase === 'move' && v.stop && !v.tapped && !v.early && rnd() < 0.4) return { type: 'tap' }; if (v.phase === 'move' && !v.stop && !v.early && rnd() < 0.01) return { type: 'tap' }; return null; }

export function tvView(s) {
  return { phase: s.phase, r: s.r + 1, of: s.rounds, seed: s.seed + s.r, dancers: s.players.map(p => p.name), taps: s.taps.map(p => nameOf(s, p)), times: s.taps.map(p => s.tapMs?.[p] ?? null), early: s.early.map(p => nameOf(s, p)), close: close(s), scores: ranking(s) };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  // Dance and freeze are one step on the phone ('move', same round number), so nothing on it changes when the music stops.
  const move = s.phase === 'dance' || s.phase === 'freeze';
  const v = { phase: move ? 'move' : s.phase, round: s.r, stop: s.phase === 'freeze', score: s.scores[pid], tapped: s.taps.includes(pid), place: s.taps.indexOf(pid) + 1, early: s.early.includes(pid), final: 0 };
  if (s.phase === 'result') v.pts = v.tapped ? PTS[v.place - 1] || 1 : 0;
  if (s.phase === 'over') { const k = ranking(s); v.final = k.findIndex(x => x.pid === pid) + 1; if (v.final > 1 && k[v.final - 1].score === k[0].score) v.final = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); }
  return v;
}
// The line at the top of the phone (DESIGN rule 13): during the music the button is there but must not be tapped.
export function phoneHelp(v) {
  if (v.phase === 'ready') return { wait: true, calm: true, now: 'Get ready to dance!' };
  if (v.phase === 'move') return v.early ? { wait: true, now: 'Too early! Sit this one out.' } : v.tapped ? { wait: true } : { now: 'Dance! Tap when the music stops.' };
  return null;
}

export function renderTV(v, el) {
  // The TV look with rendered boards: everything stands on a light-up dance floor (css/plates.css).
  const big = v.phase !== 'over' && document.body.classList.contains('world') && !document.body.classList.contains('phone');
  document.body.classList.toggle('day', v.phase === 'dance' || v.phase === 'over');
  const scores = `<div class="scores"><h3>Stars</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Round ${Math.min(v.r, v.of)} of ${v.of}</p>`;
  if (v.phase === 'ready') h += '<div class="huntbig ready">🎵<b>Get ready…</b></div>';
  // The room's characters bop on the floor while the music plays and stop dead, frosted, at FREEZE (C092). Someone who
  // tapped early sits down. The same floor both times, so only the motion changes.
  const floor = () => { const on = v.dancers.slice(0, FLOOR); return `<div class="fzfloor ${on.length > 10 ? 'many' : ''} ${v.phase === 'freeze' ? 'frozen' : 'bop'}">${on.map((n, i) => `<i class="fzdancer sfmini ${v.early.includes(n) ? 'out' : ''} ${v.taps.includes(n) ? 'held' : ''}" data-face="${esc(n)}" style="--d:${((i * 37) % 10) * 0.05}s;--k:${i}"></i>`).join('')}${v.dancers.length > FLOOR ? `<small>+${v.dancers.length - FLOOR}</small>` : ''}</div>`; };
  if (v.phase === 'dance') h += `${floor()}<h2 class="center">DANCE! 🎶</h2>${v.early.length ? `<p class="lose center">Too early: ${v.early.map(esc).join(', ')}</p>` : ''}`;
  // Who has frozen shows as ticks on the score chips (js/tv.js decorate), not a list that grows in the middle.
  if (v.phase === 'freeze') h += `${floor()}<h2 class="center fzcall">🧊 FREEZE!</h2>`;
  if (v.phase === 'result') h += resultHtml(v);
  // The shared end screen draws the podium; this is what sits under it.
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ${big ? `bare kd${v.phase}` : ''}">${h}</div>${scores}</div>`;
  import('../sfx.js').then(m => (v.phase === 'dance' ? m.startMusic(v.seed) : m.stopMusic())).catch(() => {});
}
// The round's result in beats (review 7 Dec): the replay of a photo finish first, then third, second and first place
// with their characters frozen and big points, then everyone else who froze in time; early tappers wobble below.
function resultHtml(v) {
  const at = v.close ? 4 : 0, top = v.taps.slice(0, 3), rest = v.taps.slice(3, 19);
  const slot = i => top[i] ? `<div class="fzslot p${i + 1}" data-beat="${at + top.length - i}" data-gain="+${PTS[i]}" data-gain-key="fz${v.r}-${i}"><i class="rbface" data-face="${esc(top[i])}"></i><b>${esc(top[i])}</b><em>${['🥇', '🥈', '🥉'][i]} +${PTS[i]}</em></div>` : '';
  return `${v.close ? slowmoHtml(v.taps.slice(0, 2).map((n, i) => ({ name: n, v: v.times?.[i] })), 150, '0.3s') : ''}`
    + (top.length ? `<div class="fzpod">${slot(1)}${slot(0)}${slot(2)}</div>` : `<h2 class="rbline" data-beat="1">${v.scores.length === 1 ? 'Not frozen in time!' : 'Nobody froze in time!'}</h2>`)
    + (rest.length ? `<div class="fzrest" data-beat="${at + top.length}"><span>+1</span>${rest.map(n => `<i class="sfmini" data-face="${esc(n)}"></i>`).join('')}${v.taps.length > 19 ? `<small>+${v.taps.length - 19}</small>` : ''}</div>` : '')
    + (v.early.length ? `<div class="fzearly"><small>Too early</small>${v.early.slice(0, 12).map(n => `<i class="sfmini" data-face="${esc(n)}"></i>`).join('')}</div>` : '');
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>💃 Dance along!</h2><p class="say">You are watching this game. Freeze when the music stops!</p>'; return; }
  let h = `<p class="kidscore">⭐ ${v.score}</p>`;
  if (v.phase === 'ready') h += '<div class="huntbig ready">👀<b>Look at the TV!</b></div>';
  else if (v.phase === 'move') h += v.early ? '<div class="huntbig">😅<b>Too early! Wait for next time.</b></div>' : v.tapped ? `<div class="huntbig">${['🥇', '🥈', '🥉'][v.place - 1] || '✅'}<b>Frozen!</b></div>` : '<div class="huntbig ready">🎶<b>Listen to the TV</b></div><button class="kidbtn fzone" data-tap>🧊 FREEZE!</button>';
  else if (v.phase === 'result') h += v.tapped ? `<div class="huntbig">${['🥇', '🥈', '🥉'][v.place - 1] || '✅'}<b>+${v.pts}</b></div>` : v.early ? '<div class="huntbig">😅<b>Too early this time</b></div>' : '<div class="huntbig">🐢<b>Too slow this time</b></div>';
  else if (v.phase === 'over') h += `<h2 class="${v.final === 1 ? 'win' : ''}">${v.final === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🎉 Great dancing!'}</h2>${v.final === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}`;
  el.innerHTML = h;
  el.querySelector('[data-tap]')?.addEventListener('pointerdown', e => { e.preventDefault(); try { navigator.vibrate?.(60); } catch {} send({ type: 'tap' }); });
}

// A latecomer can take a seat mid-game, starting from zero.
export function addPlayer(s, p) { if (s.players.some(x => x.pid === p.pid)) return; s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; }

// The highlight reel (js/reel.js): the round with the most false stops, then the fastest freeze of the game.
export function reelPicks(s) {
  const all = s.reel || [];
  return [all.filter(x => x.kind === 'early').sort((a, b) => b.who.length - a.who.length)[0], all.filter(x => x.kind === 'fast' && x.ms > 0).sort((a, b) => a.ms - b.ms)[0]].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'early' ? quote({ kick: 'The music was still playing', text: x.who.length === 1 ? `${N(x.who[0])} froze anyway` : `${x.who.length} players froze anyway`, crowd: x.who.map(N), mood: 'sad', foot: 'Nerves of jelly' })
    : quote({ kick: 'The fastest freeze of the game', text: `${(x.ms / 1000).toFixed(2)} seconds`, by: [N(x.pid)], byLine: 'Frozen by', foot: 'Like a statue', end: 'cheer' }));
}
