// Draw What I Say (5 Dec): one player sees a simple picture of shapes on their phone and describes it out loud; everyone
// else draws it at the same time on their own phone. Then the original goes up next to every copy and the room votes
// for the closest one. The describer takes turns, so everyone describes once. From seven players it is six pictures of 60 s
// (23 Dec, Tom: ten players took about 13 minutes); whoever missed out describes first in the next game.
import { audPick, audMark, audQuiz, audQuizLine, audCount, audMine, audFav } from './aud.js';
import { esc } from '../ui.js';
import { svgFor, cleanStrokes, mountPad } from './sketch.js';
import { voterFaces } from '../reveal.js';
import { winnerLine } from './say.js';
import { at, face, kicker } from '../reel.js';

export const meta = {
  noBots: true,   // this game is about drawing, which a bot can't do (Tom, 22 Dec)
  id: 'describe',
  name: 'Draw What I Say',
  min: 3,
  max: 10,
  blurb: 'One of you describes a picture. Everyone else draws it blind.',
};
export const REV = '2026-12-08-ties';   // 8 Dec: phones show a tie at the end
export const TIMES = { describe: 75000, describeBig: 60000, vote: 25000, result: 8000 };
export const BIG = 7, BIG_PICTURES = 6, TWICE_UPTO = 4;   // from BIG players a picture gets TIMES.describeBig, and there are BIG_PICTURES of them
export const PTS = { vote: 100, describer: 100 };

// ---------- the pictures: a few shapes in a 3×3 grid, drawn as the same strokes a phone makes ----------
const ring = (cx, cy, r, n = 28) => { const p = []; for (let a = 0; a <= n; a++) p.push(cx + r * Math.cos(a / n * Math.PI * 2), cy + r * Math.sin(a / n * Math.PI * 2)); return p; };
const poly = pts => [...pts.flat(), pts[0][0], pts[0][1]];
const SHAPES = {
  circle: (x, y, r) => [ring(x, y, r)],
  square: (x, y, r) => [poly([[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]])],
  triangle: (x, y, r) => [poly([[x, y - r], [x + r, y + r * 0.8], [x - r, y + r * 0.8]])],
  star: (x, y, r) => [poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * 0.45 : r; return [x + k * Math.cos(a), y + k * Math.sin(a)]; }))],
  heart: (x, y, r) => { const p = []; for (let i = 0; i <= 32; i++) { const t = i / 32 * Math.PI * 2; p.push(x + r * 0.06 * 16 * Math.sin(t) ** 3, y - r * 0.06 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))); } return [p]; },
  smiley: (x, y, r) => [ring(x, y, r), ring(x - r * 0.35, y - r * 0.25, r * 0.08, 8), ring(x + r * 0.35, y - r * 0.25, r * 0.08, 8), Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (0.15 + 0.7 * i / 10); return [x + r * 0.55 * Math.cos(a), y + r * 0.55 * Math.sin(a)]; }).flat()],
  zigzag: (x, y, r) => [Array.from({ length: 6 }, (_, i) => [x - r + i * (2 * r / 5), y + (i % 2 ? -r * 0.4 : r * 0.4)]).flat()],
  arrow: (x, y, r) => [[x - r, y, x + r, y], [x + r * 0.4, y - r * 0.5, x + r, y, x + r * 0.4, y + r * 0.5]],
  sun: (x, y, r) => [ring(x, y, r * 0.5), ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return [x + r * 0.65 * Math.cos(a), y + r * 0.65 * Math.sin(a), x + r * Math.cos(a), y + r * Math.sin(a)]; })],
  house: (x, y, r) => [poly([[x - r * 0.8, y - r * 0.1], [x + r * 0.8, y - r * 0.1], [x + r * 0.8, y + r], [x - r * 0.8, y + r]]), [x - r, y - r * 0.05, x, y - r, x + r, y - r * 0.05], poly([[x - r * 0.2, y + r], [x - r * 0.2, y + r * 0.4], [x + r * 0.2, y + r * 0.4], [x + r * 0.2, y + r]]).slice(0, 8)],
  moon: (x, y, r) => { const p = []; for (let i = 0; i <= 20; i++) { const a = (60 + i * 12) * Math.PI / 180; p.push(x + r * Math.cos(a), y + r * Math.sin(a)); } for (let i = 20; i >= 0; i--) { const a = (60 + i * 12) * Math.PI / 180; p.push(x + r * 0.45 + r * 0.8 * Math.cos(a), y + r * 0.8 * Math.sin(a)); } return [p]; },
  spiral: (x, y, r) => [Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 5, k = r * i / 40; return [x + k * Math.cos(a), y + k * Math.sin(a)]; }).flat()],
  wave: (x, y, r) => [Array.from({ length: 21 }, (_, i) => [x - r + i * r / 10, y + Math.sin(i / 20 * Math.PI * 3) * r * 0.35]).flat()],
};
export const SHAPE_IDS = Object.keys(SHAPES);
const CELL = [48, 128, 208];
// A picture: 3 to 5 shapes, each in its own grid cell; now and then one big shape across the middle.
export function makePicture(rnd, n = 3 + Math.floor(rnd() * 3)) {
  const cells = [...Array(9).keys()].sort(() => rnd() - 0.5).slice(0, n);
  const big = rnd() < 0.35;
  return cells.map((c, i) => ({ shape: SHAPE_IDS[Math.floor(rnd() * SHAPE_IDS.length)], x: big && i === 0 ? 128 : CELL[c % 3], y: big && i === 0 ? 128 : CELL[Math.floor(c / 3)], r: big && i === 0 ? 82 : 22 + Math.floor(rnd() * 12) }));
}
export const pictureStrokes = (pic, jitter = 0, rnd = Math.random) => cleanStrokes(pic.flatMap(({ shape, x, y, r }) => {
  const dx = (rnd() - 0.5) * jitter, dy = (rnd() - 0.5) * jitter, k = 1 + (rnd() - 0.5) * jitter / 60;
  return SHAPES[shape](x + dx, y + dy, r * k).map(p => ({ c: 1, w: 1, p: p.map(n => Math.round(Math.max(2, Math.min(254, n)))) }));
}));

// ---------- the game ----------
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const cap = opts.short ? 3 : players.length >= BIG ? BIG_PICTURES : players.length;
  const missed = p => (prev?.order?.length && !prev.order.includes(p) ? 0 : 1);   // didn't describe last game: first in this one
  let order = shuffle(players.map(p => p.pid), rnd).sort((a, b) => missed(a) - missed(b)).slice(0, Math.min(players.length, cap));
  // 3 or 4 players: everyone describes twice (review pick #16, 19 Dec: three players were done in about a minute).
  if (!opts.short && players.length <= TWICE_UPTO) order = [...order, ...shuffle([...order], rnd)];
  const s = { game: 'describe', players: players.map(p => ({ pid: p.pid, name: p.name })), order, i: 0, round: 0, dtime: players.length >= BIG ? TIMES.describeBig : TIMES.describe, scores: Object.fromEntries(players.map(p => [p.pid, 0])) };
  begin(s, Date.now(), rnd);
  return s;
}
const describer = s => s.order[s.i];
const last = s => s.i === s.order.length - 1;
const drawers = s => s.players.filter(p => p.pid !== describer(s)).map(p => p.pid);
// Pictures get harder as the game goes (review pick #18, 19 Dec): three shapes first, five by the last turn.
const shapesFor = s => s.order.length < 2 ? 3 + Math.floor(Math.random() * 3) : 3 + Math.round((2 * s.i) / (s.order.length - 1));
function begin(s, now, rnd = Math.random) { s.pic = makePicture(rnd, shapesFor(s)); s.draws = {}; s.done = {}; s.votes = {}; s.result = null; s.phase = 'describe'; s.round++; s.deadline = now + (s.dtime || TIMES.describe); }
function toVote(s, now, rnd = Math.random) {
  s.gallery = shuffle(drawers(s).filter(pid => s.draws[pid]?.length), rnd);
  s.phase = s.gallery.length ? 'vote' : 'result'; s.round++; s.deadline = now + (s.gallery.length ? TIMES.vote : TIMES.result);
  if (!s.gallery.length) settle(s);
}
function settle(s) {
  const tally = Object.fromEntries((s.gallery || []).map(pid => [pid, 0])), gain = {};
  for (const [voter, pid] of Object.entries(s.votes)) if (tally[pid] !== undefined) tally[pid]++;
  const ak = audFav(s, 'dw' + s.round), crowd = ak !== null && tally[ak] !== undefined ? ak : null; if (crowd) tally[crowd]++;   // the audience's favorite drawing is one more vote
  for (const [pid, n] of Object.entries(tally)) gain[pid] = n * PTS.vote;
  const best = Math.max(0, ...Object.values(tally));
  gain[describer(s)] = (gain[describer(s)] || 0) + best * PTS.describer;
  for (const [pid, g] of Object.entries(gain)) s.scores[pid] += g;
  for (const [pid, n] of Object.entries(tally)) { const w = (s.copies ||= {})[pid] ||= { n: 0, votes: 0 }; w.n++; w.votes += n; }
  s.result = { tally, gain, best, crowd };
  // For the highlight reel: the two copies the room was surest about, one per turn.
  if (best > 0) { const by = Object.keys(tally).find(p => tally[p] === best), of = Object.values(tally).reduce((a, b) => a + b, 0); s.reel = [...(s.reel || []), { pic: s.pic, copy: s.draws[by], by, describer: describer(s), votes: best, of }].sort((a, b) => b.votes / b.of - a.votes / a.of || b.votes - a.votes).slice(0, 2); }
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'describe' && pid !== describer(s) && (a.type === 'draw' || a.type === 'draft') && !s.done[pid]) {
    s.draws[pid] = cleanStrokes(a.strokes);
    if (a.type === 'draw') s.done[pid] = true;
    if (drawers(s).every(d => s.done[d])) toVote(s, now);
  } else if (s.phase === 'describe' && pid === describer(s) && a.type === 'stop') toVote(s, now);
  else if (s.phase === 'vote' && a.type === 'vote' && a.pick !== pid && s.gallery.includes(a.pick) && !s.votes[pid]) {
    s.votes[pid] = a.pick;
    if (s.players.every(p => s.votes[p.pid] || !s.gallery.some(g => g !== p.pid))) { settle(s); s.phase = 'result'; s.round++; s.deadline = now + TIMES.result; }
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'describe') toVote(s, now, rnd);
  else if (s.phase === 'vote') { settle(s); s.phase = 'result'; s.round++; s.deadline = now + TIMES.result; }
  else if (s.phase === 'result') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.i++; begin(s, now, rnd); } }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const pick = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];
export function narration(s) {
  if (s.phase === 'describe') return s.i === 0 ? 'Welcome to Draw What I Say! One of you has a secret picture. Describe it out loud. Everyone else, draw what you hear. No peeking!' : last(s) ? 'Last picture. Describe it like your life depends on it.' : pick(['New describer, new picture. Go!', 'Next picture. Talk us through it.', 'Fresh picture. Describe away.'], s.i);
  if (s.phase === 'vote') return pick(['Here is the real one. Which copy came closest?', 'The moment of truth. Vote for the closest copy.', 'Compare and despair. Vote for the best one.'], s.i);
  if (s.phase === 'result') return s.result?.best ? pick(['Not bad at all.', 'Some of those are almost art.', 'Nailed it. Mostly.'], s.i) : 'Well. That was abstract.';
  if (s.phase === 'over') return 'That\'s Draw What I Say. Your art teachers would be proud. Some of them.';
  return '';
}
export function cue(s) {
  if (s.phase === 'describe') return { sound: s.i === 0 ? 'fanfare' : 'join', wait: 1200, title: s.i === 0 ? 'Draw What I Say' : `Picture ${s.i + 1}`, sub: `${nameOf(s, describer(s))} describes` };
  if (s.phase === 'vote') return { sound: 'drumroll', wait: 600 };
  if (s.phase === 'result') return { sound: 'applause', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
// Bots copy the picture with wobbly hands, sometimes missing a shape.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'describe' && v.role === 'draw' && !v.done && v._pic && rnd() < 0.15) return { type: 'draw', strokes: pictureStrokes(v._pic.filter(() => rnd() < 0.8), 40, rnd) };
  if (v.phase === 'vote' && !v.voted && v.gallery?.length && rnd() < 0.4) { const o = v.gallery.filter(g => !g.mine); if (o.length) return { type: 'vote', pick: o[Math.floor(rnd() * o.length)].pid }; }
  return null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, describer: nameOf(s, describer(s)), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'describe') v.drawers = drawers(s).map(pid => ({ name: nameOf(s, pid), done: !!s.done[pid] }));
  if (s.phase === 'vote' || s.phase === 'result') {
    v.pic = pictureStrokes(s.pic, 0, () => 0.5);
    v.gallery = s.gallery.map(pid => ({ name: nameOf(s, pid), strokes: s.draws[pid], ...(s.phase === 'result' ? { votes: s.result.tally[pid], voters: Object.entries(s.votes).filter(([, x]) => x === pid).map(([vp]) => nameOf(s, vp)) } : {}) }));
    if (s.phase === 'vote') v.voted = Object.keys(s.votes).length;
    if (s.phase === 'result') { v.best = s.result.best; v.descGain = s.result.gain[describer(s)] || 0; }
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const me = describer(s) === pid, v = { phase: s.phase, n: s.i + 1, of: s.order.length, describer: nameOf(s, describer(s)), role: me ? 'describe' : 'draw', score: s.scores[pid] };
  if (s.phase === 'describe') { if (me) v.pic = pictureStrokes(s.pic, 0, () => 0.5); else { v.done = !!s.done[pid]; v.key = `d${s.i}`; if (String(pid).startsWith('bot-')) v._pic = s.pic; } }
  if (s.phase === 'vote') { v.gallery = s.gallery.map((g, k) => ({ pid: g, k: k + 1, mine: g === pid })); v.voted = s.votes[pid] || null; }
  if (s.phase === 'result') { v.gain = s.result.gain[pid] || 0; v.votes = s.result.tally[pid] ?? null; }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); }
  return v;
}

// ---------- renderers ----------
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'describe') h = `<p class="cat">Picture ${v.n} of ${v.of}</p><div class="dwhead"><i class="sfmini dwbig" data-face="${esc(v.describer)}"></i><div><h2>${esc(v.describer)} is describing</h2><p class="say">Listen and draw. No peeking at their phone!</p></div><div class="dwsecret">?</div></div><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</p><div class="roster">${v.drawers.map(d => `<div class="chip ${d.done ? '' : 'waiting'}">${esc(d.name)}${d.done ? ' ✓' : ' ✏️'}</div>`).join('')}</div><button class="btn ghost" data-host="next">Pencils down</button>`;
  if (v.phase === 'vote' || v.phase === 'result') {
    const top = v.phase === 'result' ? Math.max(0, ...v.gallery.map(g => g.votes)) : -1;
    h = `<p class="cat">Picture ${v.n} of ${v.of} · described by ${esc(v.describer)}</p><div class="dwgal"><div class="dworig"><b>The real one</b>${svgFor(v.pic)}</div><div class="dwcopies" style="--n:${v.gallery.length}">${v.gallery.map((g, k) => `<div class="dwcopy ${v.phase === 'result' && g.votes === top && top > 0 ? 'best' : ''}" style="--k:${k}"><span class="dwnum">${k + 1}</span>${svgFor(g.strokes, '', v.phase === 'vote')}<small>${v.phase === 'result' ? `${esc(g.name)} · ${g.votes} vote${g.votes === 1 ? '' : 's'}` : '&nbsp;'}</small>${v.phase === 'result' ? voterFaces(g.voters, `${0.3 + k * 0.15}s`) : ''}</div>`).join('')}</div></div>
      ${v.phase === 'vote' ? `<p class="muted">Vote on your phone for the closest copy. The describer scores its votes too. ${v.voted} voted. <span class="clock inline ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span></p><button class="btn ghost" data-host="next">Show the votes</button>` : `<p class="say">${v.best ? `${esc(v.describer)} scores ${v.descGain} for the best copy.` : 'No votes this time.'}</p><button class="btn" data-host="next">${v.n < v.of ? 'Next picture' : 'Finish'}</button>`}`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel dw">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'describe') {
    if (v.role === 'describe') {
      el.innerHTML = `<h2>Describe this out loud</h2><p class="muted">Don't show anyone. Say where things are and how big: "a small star in the top left corner".</p><div class="mydraw">${svgFor(v.pic)}</div><button class="btn ghost" id="dwstop">Everyone's done</button>`;
      el.querySelector('#dwstop').onclick = e => { if (e.target.dataset.sure) { e.target.disabled = true; send({ type: 'stop' }); } else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to stop drawing'; } };
      return;
    }
    if (v.done) { el.innerHTML = '<h2>Done!</h2><p class="say">Waiting for the others to finish.</p>'; return; }
    mountPad(el, v.key, `<p class="muted">Draw what <b>${esc(v.describer)}</b> describes:</p>`, send);
    return;
  }
  if (v.phase === 'vote') {
    if (v.voted) { el.innerHTML = '<h2>Vote in</h2><p class="say">Watch the TV.</p>'; return; }
    el.innerHTML = `<h2>Which copy is closest?</h2><p class="muted">Numbers match the TV.</p><div class="dwvote">${v.gallery.map(g => `<button class="btn ${g.mine ? 'ghost' : ''}" data-pick="${esc(g.pid)}" ${g.mine ? 'disabled' : ''}>${g.k}${g.mine ? ' (yours)' : ''}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-pick]').forEach(x => (x.disabled = true)); b.classList.add('picked'); send({ type: 'vote', pick: b.dataset.pick }); }));
    return;
  }
  if (v.phase === 'result') el.innerHTML = `<h2 class="${v.gain ? 'win' : ''}">${v.gain ? `+${v.gain}` : 'No points this time'}</h2><p class="say">${v.role === 'describe' ? (v.gain ? '100 for every vote the best copy got.' : 'You score when a copy gets votes.') : v.votes !== null ? `${v.votes} vote${v.votes === 1 ? '' : 's'} for your copy.` : ''}</p><p class="muted">${v.score.toLocaleString()} points</p>`;
}

// The audience votes too (5 Dec, review item 31): their favorite drawing counts as one more vote.
const dwName = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
export function audienceView(s, pid) { return s.phase === 'vote' ? { q: 'Which drawing matches best?', options: (s.gallery || []).map(p => ({ v: p, label: `${dwName(s, p)}'s drawing` })), picked: audMine(s, 'dw' + s.round, pid) } : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && (s.gallery || []).includes(a.pick)) audPick(s, 'dw' + s.round, pid, a.pick); }
export function audienceTv(s) { if (s.phase === 'vote') { const n = audCount(s, 'dw' + s.round); return n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones'; } return ''; }

// "Most creative copy" (review pick #17, 19 Dec, the worst-copy award, kindly put): whoever drew at least twice and got
// the fewest votes for their copies over the game. A tie gives no award.
export function endAwards(s) {
  const c = Object.entries(s.copies || {}).filter(([, w]) => w.n >= 2), low = Math.min(...c.map(([, w]) => w.votes)), who = c.filter(([, w]) => w.votes === low);
  if (!c.length || who.length !== 1 || c.length < 3) return [];
  return [['🙃 Most creative copy', (s.players.find(p => p.pid === who[0][0]) || {}).name || 'Someone', 'the least like the original']];
}

// The highlight reel (js/reel.js): the real picture beside the copy the room liked best, for the two best turns, best last.
export const reelPicks = s => (s.reel || []).filter(x => x.votes >= Math.min(2, s.players.length - 1)).reverse();
export function reel(s) {
  const k = reelPicks(s), who = p => face(nameOf(s, p), 'happy', '', '--f:100');
  return k.map((x, i) => ({ kind: 'chain rm-copy', ms: 5200, beats: [[500, 'pop'], [1500, 'tick'], [2500, 'stamp'], [3100, 'cheer']],
    html: `${kicker(i === k.length - 1 ? 'The best copy of the game' : 'Drawn without looking')}<div class="rends a rin" style="${at(400)}">${who(x.describer)}<small>${esc(nameOf(s, x.describer))} described it</small></div>
      <div class="rstrip few"><figure class="rslam" style="${at(1500)}">${svgFor(pictureStrokes(x.pic, 0, () => 0.5))}The real one</figure><figure class="rslam" style="${at(2500)}">${svgFor(x.copy)}${esc(nameOf(s, x.by))} drew this</figure></div><div class="rfoot rslam" style="${at(3100)}">${x.votes} of ${x.of} votes</div>` }));
}
