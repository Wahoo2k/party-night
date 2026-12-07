// Top Floor (was Million Ladder; renamed 5 Dec, Tom, to move it away from the TV quiz it resembled; the id stays
// `ladder`): everyone climbs the same tower at the same time, floor by floor, for points. Each question is harder than
// the last. Right: up a floor. Wrong: down to your last safe floor. Not sure: hold your spot. Lifelines: Cross one out
// (twice), Safety net, Double climb. Mode "Last one standing" (lobby option) is the old Last One Standing game
// (js/games/survive.js), merged in 5 Dec.
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { esc } from '../ui.js';
import { LEVELS, usIdx, askedLast } from './ladder-bank.js';
import * as LS from './survive.js';
import { line } from './say.js';

export const meta = {
  id: 'ladder',
  name: 'Top Floor',
  min: 2,
  max: 12,
  blurb: 'Everyone climbs the tower at once. The questions get harder, and a wrong answer drops you a few floors.',
  options: [{ id: 'mode', name: 'Mode', choices: [['climb', 'Climb the tower'], ['last', 'Last one standing']] }],
};

export const RUNGS = [100, 200, 300, 500, 800, 1200, 1800, 2500, 3500, 5000];   // points per floor
export const SAFE = [2, 5];                    // floor indexes that lock in (floors 3 and 6)
export const QUESTIONS = 10;
export const BONUS = 10;                        // per right answer, on top of your floor
export const LEVEL = n => Math.min(LEVELS.length - 1, Math.floor(n / 2));   // two questions per level, easiest first
const LEVEL_NAME = ['Warm-up', 'Easy', 'Tricky', 'Hard', 'Expert'];
export const TIMES = { intro: 9000, question: 30000, lock: 2600, result: 7000 };
export const LIFE = { fifty: 'Cross one out', net: 'Safety net', double: 'Double climb' };
export const CROSS = 2;   // Cross one out can be used twice (one wrong answer gone each time)

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function climb_setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = {
    game: 'ladder',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    decks: LEVELS.map(b => askedLast(shuffle(usIdx(b, opts.noUS), rnd), i => b[i][0], opts.asked)), noUS: !!opts.noUS,
    pos: {}, life: {}, scores: {}, rights: {}, n: -1, round: 0,
    phase: 'intro', deadline: Date.now() + TIMES.intro,
  };
  players.forEach(p => { s.pos[p.pid] = 0; s.scores[p.pid] = 0; s.rights[p.pid] = 0; s.life[p.pid] = { fifty: CROSS, net: true, double: true }; });
  // Don't open with the questions the last game used.
  if (prev?.game === 'ladder' && prev.used) prev.used.forEach(([lv, i]) => { const d = s.decks[lv], k = d.indexOf(i); if (k >= 0) d.push(d.splice(k, 1)[0]); });
  s.used = [];
  return s;
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const worth = pos => (pos ? RUNGS[pos - 1] : 0);
const floorOf = pos => { let v = 0; SAFE.forEach(i => { if (pos > i) v = i + 1; }); return v; };

function draw(s, now, rnd) {
  s.n++; s.round = s.n + 1;
  const lv = LEVEL(s.n);
  if (!s.decks[lv].length) s.decks[lv] = shuffle(usIdx(LEVELS[lv], s.noUS), rnd);
  const at = s.decks[lv].shift();
  s.used.push([lv, at]);
  const [q, right, ...wrong] = LEVELS[lv][at];
  const options = shuffle([right, ...wrong], rnd);
  s.q = { q, options, answer: options.indexOf(right) };
  s.picks = {}; s.use = {}; s.hidden = {}; s.res = null;
  s.phase = 'question';
  s.deadline = now + TIMES.question;
}

const allIn = s => s.players.every(p => s.picks[p.pid] !== undefined);

function result(s, now) {
  const res = {};
  for (const p of s.players) {
    const pick = s.picks[p.pid], from = s.pos[p.pid], use = s.use[p.pid] || null;
    let how, to = from;
    if (pick === undefined || pick === 'hold') how = 'held';
    else if (pick === s.q.answer) { s.rights[p.pid]++; to = Math.min(RUNGS.length, from + (use === 'double' ? 2 : 1)); how = to > from ? 'up' : 'top'; }
    else if (use === 'net') how = 'saved';
    else { to = floorOf(from); how = to < from ? 'fell' : 'missed'; }
    s.pos[p.pid] = to; s.scores[p.pid] = worth(to) + s.rights[p.pid] * BONUS;   // the bonus splits ties between players on the same rung
    res[p.pid] = { how, from, to, use, pick: pick === undefined ? null : pick };
  }
  audMark(s, 'q' + s.n, s.q.answer);
  s.res = res;
  s.phase = 'result';
  s.deadline = now + TIMES.result;
}

function climb_act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a || s.phase !== 'question' || s.picks[pid] !== undefined) return s;
  if (a.type === 'life' && s.life[pid][a.name] && !s.use[pid]) {
    s.life[pid][a.name] = a.name === 'fifty' ? Math.max(0, Number(s.life[pid].fifty) - 1) : false; s.use[pid] = a.name;
    if (a.name === 'fifty') s.hidden[pid] = shuffle([0, 1, 2, 3].filter(i => i !== s.q.answer), rnd).slice(0, 1);
  } else if (a.type === 'answer' && a.i >= 0 && a.i < 4 && !(s.hidden[pid] || []).includes(a.i)) s.picks[pid] = a.i;
  else if (a.type === 'hold' && !s.use[pid]) s.picks[pid] = 'hold';
  if (allIn(s)) { s.phase = 'lock'; s.deadline = now + TIMES.lock; }
  return s;
}

function climb_hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'intro') draw(s, now, rnd);
  else if (s.phase === 'question') { s.phase = 'lock'; s.deadline = now + TIMES.lock; }
  else if (s.phase === 'lock') result(s, now);
  else if (s.phase === 'result') { if (s.n + 1 >= QUESTIONS) s.phase = 'over'; else draw(s, now, rnd); }
  return s;
}

function climb_tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'over' || now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

const money = n => n.toLocaleString();
const NTH = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'The last question'];
function climb_narration(s) {
  switch (s.phase) {
    case 'intro': return 'Welcome to Top Floor! Everyone climbs at once. Right goes up a floor. Wrong drops you to your last safe floor. Not sure? Hold your spot.';
    case 'question': return `${s.n === QUESTIONS - 1 ? 'The last question.' : `Question ${NTH[s.n].toLowerCase()}.`} ${s.q.q}`;
    case 'lock': return s.n === 0 ? 'Answers are in. Let\'s see…' : line('in');
    case 'result': { const r = Object.values(s.res), up = r.filter(x => x.how === 'up').length, fell = r.filter(x => x.how === 'fell').length; return `The answer was ${s.q.options[s.q.answer]}. ${fell && !up ? 'Ouch. Nobody climbs.' : fell ? 'Some climb, some fall.' : up ? 'Up you go.' : 'Nobody moves.'}`; }
    case 'over': return 'That\'s the game.';
  }
  return '';
}

function climb_cue(s) {
  switch (s.phase) {
    case 'intro': return { sound: 'join', wait: 900, title: 'Top Floor', sub: 'Everyone climbs at once' };
    case 'question': return { sound: 'vote', wait: 500 };
    case 'lock': return { sound: 'drumroll', wait: 300 };
    case 'result': { const r = Object.values(s.res), top = r.some(x => x.to === RUNGS.length && x.how === 'up'); return top ? { sound: 'win', wait: 400, fx: 'confetti', afterCards: true } : r.some(x => x.how === 'up') ? { sound: 'safe', wait: 400, afterCards: true } : { sound: 'death', wait: 400, afterCards: true }; }
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'Who climbed highest?', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

// Bots: surer on the early questions, shakier later; they hold when they have a lot to lose and little idea.
function climb_botAct(v, rnd = Math.random) {
  if (v.phase !== 'question' || v.pick !== null) return null;
  const open = [0, 1, 2, 3].filter(i => !(v.hidden || []).includes(i));
  const knows = rnd() < [0.95, 0.85, 0.65, 0.45, 0.3][v.level] + (v.use === 'fifty' ? 0.25 : 0);
  if (!v.use) {
    if (!knows && v.life.fifty && rnd() < 0.5) return { type: 'life', name: 'fifty' };
    if (!knows && v.atRisk && v.life.net && rnd() < 0.6) return { type: 'life', name: 'net' };
    if (knows && v.life.double && v.level >= 2 && rnd() < 0.35) return { type: 'life', name: 'double' };
    if (!knows && v.atRisk && rnd() < 0.6) return { type: 'hold' };
  }
  const wrong = open.filter(i => i !== v._ans);
  return { type: 'answer', i: knows || !wrong.length ? v._ans : wrong[Math.floor(rnd() * wrong.length)] };
}

// ---------- views ----------
function climb_tvView(s, now = Date.now()) {
  const v = {
    phase: s.phase, n: s.n + 1, of: QUESTIONS, level: s.n >= 0 ? LEVEL_NAME[LEVEL(s.n)] : '', rungs: RUNGS, safe: SAFE,
    left: Math.max(0, Math.ceil((s.deadline - now) / 1000)),
    climbers: s.players.map(p => ({ name: p.name, pos: s.pos[p.pid], in: s.picks ? s.picks[p.pid] !== undefined : false, use: s.use?.[p.pid] || null })),
    scores: s.players.map(p => ({ name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score),
  };
  if (s.q) Object.assign(v, { q: s.q.q, options: s.q.options });
  if (s.phase === 'result') {
    v.answer = s.q.answer;
    v.counts = [0, 0, 0, 0]; Object.values(s.res).forEach(r => { if (typeof r.pick === 'number') v.counts[r.pick]++; });
    v.moves = s.players.map(p => ({ name: p.name, ...s.res[p.pid] }));
    v.fell = v.moves.filter(m => m.how === 'fell').map(m => m.name);
  }
  return v;
}

function climb_phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const pos = s.pos[pid];
  const v = { phase: s.phase, n: s.n + 1, of: QUESTIONS, level: LEVEL(Math.max(0, s.n)), levelName: LEVEL_NAME[LEVEL(Math.max(0, s.n))], pos, worth: worth(pos), next: worth(Math.min(RUNGS.length, pos + 1)), floor: worth(floorOf(pos)), atRisk: floorOf(pos) < pos, life: s.life[pid], score: s.scores[pid] };
  if (s.phase === 'question' || s.phase === 'lock' || s.phase === 'result') Object.assign(v, { q: s.q.q, options: s.q.options, hidden: s.hidden[pid] || [], pick: s.picks[pid] ?? null, use: s.use[pid] || null });
  if (s.phase === 'result') Object.assign(v, { answer: s.q.answer, res: s.res[pid] });
  if (String(pid).startsWith('bot-') && s.q) v._ans = s.q.answer;
  if (s.phase === 'over') { const r = [...s.players].sort((a, b) => s.scores[b.pid] - s.scores[a.pid]); v.rank = r.findIndex(p => p.pid === pid) + 1; v.of = r.length; }
  return v;
}

// ---------- renderers ----------
const L = 'ABCD';
const HOW = { up: 'climbs', top: 'is on the top floor', fell: 'falls', missed: 'stays put', saved: 'is saved by the net', held: 'held' };
function climb_renderTV(v, el) {
  document.body.classList.toggle('day', false);
  // During a result each climber is drawn where they were until their card has been read (see climbMove).
  const rkey = v.phase === 'result' ? 'r' + v.n : '';
  if (climbShow.key !== rkey) { clearTimeout(climbShow.timer); climbShow = { key: rkey, done: new Set(), all: false, timer: 0 }; if (rkey) climbShow.timer = setTimeout(() => { if (!document.body.classList.contains('calling')) climbAll(); }, 1600); }
  const mv = Object.fromEntries((v.moves || []).map(m => [m.name, m]));
  const posOf = c => (rkey && !climbShow.all && !climbShow.done.has(c.name) && mv[c.name] ? mv[c.name].from : c.pos);
  const at = i => v.climbers.filter(c => posOf(c) === i + 1);
  const chip = c => `<span class="lwho ${v.phase === 'question' ? (c.in ? 'in' : 'busy') : ''}" data-n="${esc(c.name)}" data-to="${c.pos}"><i class="lchip" data-face="${esc(c.name)}"></i><small>${esc(c.name)}</small></span>`;
  const ground = v.climbers.filter(c => posOf(c) === 0);
  const ladder = `<div class="ladder lall tower">${v.rungs.map((r, i) => `<div data-rung="${i + 1}" class="rung ${at(i).length ? 'has' : ''} ${v.safe.includes(i) ? 'safe' : ''}"><span>${i + 1}</span><b>${money(r)}</b><i class="twin"></i><em>${at(i).map(chip).join('')}</em></div>`).reverse().join('')}<div class="rung ground" data-rung="0"><span></span><b>Lobby</b><em>${ground.map(chip).join('')}</em></div></div>`;
  let h = '';
  if (v.phase === 'intro') h = `<p class="cat">Ten questions, each harder than the last</p><h2>Everyone climbs at once</h2><div class="lrules"><p><b>Right</b> Up one floor.</p><p><b>Wrong</b> Down to your last safe floor: floor 3 or floor 6.</p><p><b>Not sure</b> Hold your spot and stay where you are.</p><p><b>Ties</b> Every right answer adds 10.</p><p><b>Lifelines</b> Cross one out (twice), Safety net and Double climb (once each).</p></div><button class="btn" data-host="next">Start</button>`;
  else if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0]?.name || '')} wins!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${money(p.score)}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else {
    const R = v.phase === 'result';
    const opt = i => `<div class="lopt ${R && i === v.answer ? 'right' : R ? 'gone' : ''}"><b>${L[i]}</b><span>${esc(v.options[i])}</span>${R ? `<small>${v.counts[i]} 👥</small>` : ''}</div>`;
    const used = v.climbers.filter(c => c.use);
    const lifes = used.length ? `<div class="lifes">${used.map(c => `<span class="life">${esc(c.name)}: ${LIFE[c.use]}</span>`).join('')}</div>` : '';
    const moves = R ? `<div class="lmoves">${v.moves.map((m, i) => `<span class="lmove ${m.how}" data-beat="${Math.min(3, 1 + Math.floor(i / 3))}"><b>${esc(m.name)}</b> ${HOW[m.how]}${m.how === 'up' || m.how === 'fell' ? ` to ${m.to ? 'floor ' + m.to : 'the lobby'}` : ''}${m.use === 'double' && m.how === 'up' ? ' (double climb)' : ''}</span>`).join('')}</div><button class="btn" data-host="next">${v.n >= v.of ? 'Final scores' : 'Next question'}</button>` : '';
    h = `<p class="cat">Question ${v.n} of ${v.of} · <b>${v.level}</b> ${v.phase === 'question' ? `<span class="clock small ${v.left <= 10 ? 'hurry' : ''}">${v.left}</span>` : ''}</p>
      <div class="lq">${esc(v.q)}</div><div class="lopts">${[0, 1, 2, 3].map(opt).join('')}</div>${R ? moves : lifes}${v.phase === 'lock' ? '<p class="say center">Answers are in…</p>' : ''}`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div><div class="side">${ladder}</div></div>`;
}

// Tap an answer, then confirm, so nobody locks in by accident.
let sel = { key: '', i: null };
function climb_renderPhone(v, el, send) {
  let h = '';
  const key = v.q || '';
  if (sel.key !== key) sel = { key, i: null };
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2>';
  else if (v.phase === 'intro') h = '<h2>Everyone climbs at once</h2><p class="say">Right: up a floor. Wrong: down to your last safe floor. Not sure: hold your spot.</p>';
  else if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? 'You won!' : `You came ${v.rank} of ${v.of}`}</h2><p class="say">${money(v.score)} points</p>`;
  else {
    const Q = v.phase === 'question', open = Q && v.pick === null;
    const top = `<p class="muted lhead">Q${v.n} · ${v.levelName} · Floor ${v.pos} · ${money(v.worth)} pts</p><p class="tq small">${esc(v.q)}</p>`;
    const mine = typeof v.pick === 'number' ? v.pick : sel.i;
    const btns = v.options.map((o, i) => (v.hidden.includes(i) ? '' : `<button class="opt ${mine === i ? 'on' : ''} ${v.phase === 'result' && i === v.answer ? 'rightopt' : ''} ${v.phase === 'result' && mine === i && i !== v.answer ? 'wrongopt' : ''}" data-i="${i}" ${open ? '' : 'disabled'}><b>${L[i]}</b> ${esc(o)}</button>`)).join('');
    h = `${top}<div class="opts lpopts">${btns}</div>`;
    if (v.use && v.phase !== 'result') h += `<p class="say center lused">${v.use === 'fifty' ? 'Crossed out: one wrong answer is gone.' : v.use === 'net' ? 'Safety net is on: a wrong answer won\'t drop you.' : 'Double climb is on: right goes up two rungs.'}</p>`;
    if (open && sel.i !== null) h += `<button class="btn" data-lock>Lock in ${L[sel.i]}</button>`;
    if (open) {
      if (!v.use) h += `<div class="row lifebtns">${Object.entries(LIFE).map(([k, t]) => `<button class="btn ghost" data-life="${k}" ${v.life[k] ? '' : 'disabled'}>${t}${k === 'fifty' ? ` ×${Number(v.life[k]) || 0}` : ''}</button>`).join('')}</div>${v.atRisk ? `<button class="btn ghost" data-hold>Hold my spot at ${money(v.worth)}</button>` : ''}`;
      h += `<p class="muted center">${v.atRisk ? `Wrong drops you to ${v.floor ? 'a safe floor' : 'the lobby'}.` : 'Nothing to lose on this one.'}</p>`;
    } else if (Q || v.phase === 'lock') h += `<p class="say center">${v.pick === 'hold' ? 'Holding your spot.' : 'Locked in…'}</p>`;
    if (v.phase === 'result' && v.res) { const r = v.res; h += `<p class="say ${r.how === 'up' || r.how === 'top' ? 'win' : r.how === 'fell' ? 'lose' : ''}">${r.how === 'up' ? `Correct! Up to floor ${v.pos}.` : r.how === 'top' ? 'Correct! You\'re at the top.' : r.how === 'fell' ? `Wrong. Down to floor ${v.pos}.` : r.how === 'missed' ? 'Wrong, but you had nothing to lose.' : r.how === 'saved' ? 'Wrong, but the net caught you.' : `You held on floor ${v.pos}.`}</p>`; }
  }
  el.innerHTML = h;
  el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => { sel.i = Number(b.dataset.i); renderPhone(v, el, send); }));
  el.querySelector('[data-lock]')?.addEventListener('click', () => send({ type: 'answer', i: sel.i }));
  el.querySelectorAll('[data-life]').forEach(b => (b.onclick = () => send({ type: 'life', name: b.dataset.life })));
  el.querySelector('[data-hold]')?.addEventListener('click', () => send({ type: 'hold' }));
}

// The audience answers along. Nothing they do moves a player; they keep their own count of right answers.
function climb_audienceView(s, pid) { return s.q && ['question', 'lock', 'result'].includes(s.phase) ? audQuiz(s, 'q' + s.n, pid, s.q.q, s.q.options, s.phase === 'question') : null; }
function climb_audienceAct(s, pid, a) { if (s.phase === 'question' && a?.type === 'aud' && s.q.options[Number(a.pick)] !== undefined) audPick(s, 'q' + s.n, pid, Number(a.pick)); }
function climb_audienceTv(s) { return s.phase === 'result' ? audQuizLine(s, 'q' + s.n) : s.phase === 'question' ? `Audience: play along on your phones${audCount(s, 'q' + s.n) ? ` (${audCount(s, 'q' + s.n)} in)` : ''}` : ''; }

// Answers one at a time on the TV (js/callouts.js): each climber's pick, then up, held, saved or fell.
// One card per answer, not per player (Tom's flag 147, 6 Dec: "a card for the wrong answers first and group the people
// into those cards. Correct card last"): the players who held, then each wrong answer with everyone who chose it,
// then the right answer and its climbers. Each card's people move on the tower as it is read (climbMove below).
function climb_callouts(v) {
  if (v.phase !== 'result' || !v.moves) return null;
  const L = 'ABCD';
  const ptsOf = m => Math.max(0, (m.to ? RUNGS[m.to - 1] : 0) - (m.from ? RUNGS[m.from - 1] : 0)) + (m.how === 'up' || m.how === 'top' ? BONUS : 0);
  const one = m => (m.how === 'up' ? `✓ Up to floor ${m.to}` : m.how === 'top' ? '✓ Still on top' : m.how === 'held' ? 'Stays put' : m.how === 'saved' ? '✕ Safety net!' : m.how === 'fell' ? `✕ Falls to ${m.to ? 'floor ' + m.to : 'the lobby'}` : '✕ Wrong');
  const card = (ms, text, ok, many) => ({ who: ms.map(m => m.name), text, ok, res: ms.length === 1 || ms.every(m => one(m) === one(ms[0])) ? one(ms[0]) : many, pts: Object.fromEntries(ms.map(m => [m.name, ptsOf(m)])) });
  const out = [], held = v.moves.filter(m => typeof m.pick !== 'number');
  if (held.length) out.push(card(held, 'Holds', null, 'Stay put'));
  for (let i = 0; i < 4; i++) { if (i === v.answer) continue; const ms = v.moves.filter(m => m.pick === i); if (ms.length) out.push(card(ms, `${L[i]}: ${v.options[i]}`, false, '✕ Wrong')); }
  const right = v.moves.filter(m => m.pick === v.answer);
  out.push(right.length ? card(right, `${L[v.answer]}: ${v.options[v.answer]}`, true, '✓ Up they go') : { who: [], text: `${L[v.answer]}: ${v.options[v.answer]}`, ok: null, res: 'Nobody had it', pts: 0 });
  return out;
}

// The tower during a result: everyone stands where they were until their card is read, then climbs or falls
// (flag 147: "have avatars climb as we read the answers"). js/tv.js says when a card is read (cc-callout) and when the
// cards are over (cc-callout-end); a result drawn with no cards (a reload) shows everyone in their new place.
let climbShow = { key: '', done: new Set(), all: false, timer: 0 };
function climbMove(names) {
  for (const n of names) {
    climbShow.done.add(n);
    const el = [...document.querySelectorAll('.tower .lwho[data-n]')].find(e => e.dataset.n === n); if (!el) continue;
    const to = document.querySelector(`.tower .rung[data-rung="${el.dataset.to}"] em`); if (!to || el.parentElement === to) continue;
    const a = el.getBoundingClientRect(); to.append(el); const b = el.getBoundingClientRect();
    try { el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(1.25)` }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(.3,1.4,.5,1)' }); } catch {}
  }
  document.querySelectorAll('.tower .rung').forEach(r => r.classList.toggle('has', !!r.querySelector('em .lwho')));
}
const climbAll = () => { climbShow.all = true; climbMove([...document.querySelectorAll('.tower .lwho[data-n]')].map(e => e.dataset.n)); };
if (typeof document !== 'undefined') {
  document.addEventListener('cc-callout', e => climbMove(e.detail?.who || []));
  document.addEventListener('cc-callout-end', climbAll);
}

// ---------- modes ----------
// Climb (Top Floor) or Last one standing (js/games/survive.js), picked in the lobby. The state says which.
let mode = 'climb';   // the mode of the game this TV last set up, for the shell's ownReveal check
Object.defineProperty(meta, 'ownReveal', { get: () => mode === 'last', enumerable: true });
export const REV = '2026-12-05-topfloor';
const last = s => s?.mode === 'last';
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  mode = opts?.mode === 'last' ? 'last' : 'climb';
  if (mode === 'last') { const s = LS.setup(players, rnd, prev?.mode === 'last' ? { ...prev, game: 'survive' } : null, opts); s.game = 'ladder'; s.mode = 'last'; return s; }
  return climb_setup(players, rnd, prev?.mode === 'last' ? null : prev, opts);
}
export function act(s, ...a) { return last(s) ? LS.act(s, ...a) : climb_act(s, ...a); }
export function hostAct(s, ...a) { return last(s) ? LS.hostAct(s, ...a) : climb_hostAct(s, ...a); }
export function tick(s, ...a) { return last(s) ? LS.tick(s, ...a) : climb_tick(s, ...a); }
export function narration(s, ...a) { return last(s) ? LS.narration(s, ...a) : climb_narration(s, ...a); }
export function cue(s, ...a) { return last(s) ? LS.cue(s, ...a) : climb_cue(s, ...a); }
export function tvView(s, ...a) { if (!last(s)) return climb_tvView(s, ...a); const v = LS.tvView(s, ...a); return v && typeof v === 'object' ? { ...v, mode: 'last' } : v; }
export function phoneView(s, ...a) { if (!last(s)) return climb_phoneView(s, ...a); const v = LS.phoneView(s, ...a); return v && typeof v === 'object' ? { ...v, mode: 'last' } : v; }
export function audienceView(s, ...a) { return last(s) ? LS.audienceView(s, ...a) : climb_audienceView(s, ...a); }
export function audienceAct(s, ...a) { return last(s) ? LS.audienceAct(s, ...a) : climb_audienceAct(s, ...a); }
export function audienceTv(s, ...a) { return last(s) ? LS.audienceTv(s, ...a) : climb_audienceTv(s, ...a); }
export function botAct(v, ...a) { return v?.mode === 'last' ? LS.botAct(v, ...a) : climb_botAct(v, ...a); }
export function renderTV(v, ...a) { return v?.mode === 'last' ? LS.renderTV(v, ...a) : climb_renderTV(v, ...a); }
export function renderPhone(v, ...a) { return v?.mode === 'last' ? LS.renderPhone(v, ...a) : climb_renderPhone(v, ...a); }
export function callouts(v, ...a) { return v?.mode === 'last' ? LS.callouts(v, ...a) : climb_callouts(v, ...a); }
