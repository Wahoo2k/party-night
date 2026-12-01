// Million Ladder: everyone climbs the same ladder at the same time. Each question is harder than the last.
// Right: up a rung. Wrong: down to your last safe rung. Not sure: hold your spot. Three one-use lifelines each.
// Our own name, look and phrasing (inspired by classic TV quiz ladders).
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { esc } from '../ui.js';
import { LEVELS } from './ladder-bank.js';

export const meta = {
  id: 'ladder',
  name: 'Million Ladder',
  min: 2,
  max: 12,
  blurb: 'Everyone climbs at once. The questions get harder, and a wrong answer drops you.',
};

export const RUNGS = [1000, 2000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];
export const SAFE = [2, 5];                    // rung indexes that lock in (5,000 and 50,000)
export const QUESTIONS = 10;
export const BONUS = 100;                       // per right answer, on top of your rung
export const LEVEL = n => Math.min(LEVELS.length - 1, Math.floor(n / 2));   // two questions per level, easiest first
const LEVEL_NAME = ['Warm-up', 'Easy', 'Tricky', 'Hard', 'Expert'];
export const TIMES = { intro: 9000, question: 30000, lock: 2600, result: 7000 };
export const LIFE = { fifty: '50:50', net: 'Safety net', double: 'Double climb' };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null) {
  const s = {
    game: 'ladder',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    decks: LEVELS.map(b => shuffle(b.map((_, i) => i), rnd)),
    pos: {}, life: {}, scores: {}, rights: {}, n: -1, round: 0,
    phase: 'intro', deadline: Date.now() + TIMES.intro,
  };
  players.forEach(p => { s.pos[p.pid] = 0; s.scores[p.pid] = 0; s.rights[p.pid] = 0; s.life[p.pid] = { fifty: true, net: true, double: true }; });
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
  if (!s.decks[lv].length) s.decks[lv] = shuffle(LEVELS[lv].map((_, i) => i), rnd);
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

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a || s.phase !== 'question' || s.picks[pid] !== undefined) return s;
  if (a.type === 'life' && s.life[pid][a.name] && !s.use[pid]) {
    s.life[pid][a.name] = false; s.use[pid] = a.name;
    if (a.name === 'fifty') s.hidden[pid] = shuffle([0, 1, 2, 3].filter(i => i !== s.q.answer), rnd).slice(0, 2);
  } else if (a.type === 'answer' && a.i >= 0 && a.i < 4 && !(s.hidden[pid] || []).includes(a.i)) s.picks[pid] = a.i;
  else if (a.type === 'hold' && !s.use[pid]) s.picks[pid] = 'hold';
  if (allIn(s)) { s.phase = 'lock'; s.deadline = now + TIMES.lock; }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'intro') draw(s, now, rnd);
  else if (s.phase === 'question') { s.phase = 'lock'; s.deadline = now + TIMES.lock; }
  else if (s.phase === 'lock') result(s, now);
  else if (s.phase === 'result') { if (s.n + 1 >= QUESTIONS) s.phase = 'over'; else draw(s, now, rnd); }
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'over' || now < s.deadline) return s;
  return hostAct(s, 'next', now, rnd);
}

const money = n => n.toLocaleString();
const NTH = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'The last question'];
export function narration(s) {
  switch (s.phase) {
    case 'intro': return 'Welcome to Million Ladder! Everyone climbs at once. Get it right and go up a rung. Get it wrong and you drop to your last safe rung. Not sure? Hold your spot.';
    case 'question': return `${s.n === QUESTIONS - 1 ? 'The last question.' : `Question ${NTH[s.n].toLowerCase()}.`} ${s.q.q}`;
    case 'lock': return 'Answers are in. Let\'s see…';
    case 'result': { const r = Object.values(s.res), up = r.filter(x => x.how === 'up').length, fell = r.filter(x => x.how === 'fell').length; return `The answer was ${s.q.options[s.q.answer]}. ${fell && !up ? 'Ouch. Nobody climbs.' : fell ? 'Some climb, some fall.' : up ? 'Up you go.' : 'Nobody moves.'}`; }
    case 'over': return 'That\'s the end of Million Ladder!';
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'intro': return { sound: 'join', wait: 900, title: 'Million Ladder', sub: 'Everyone climbs at once' };
    case 'question': return { sound: 'vote', wait: 500 };
    case 'lock': return { sound: 'drumroll', wait: 300 };
    case 'result': { const r = Object.values(s.res), top = r.some(x => x.to === RUNGS.length && x.how === 'up'); return top ? { sound: 'win', wait: 400, fx: 'confetti' } : r.some(x => x.how === 'up') ? { sound: 'safe', wait: 400 } : { sound: 'death', wait: 400 }; }
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'Who climbed highest?', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

// Bots: surer on the early questions, shakier later; they hold when they have a lot to lose and little idea.
export function botAct(v, rnd = Math.random) {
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
export function tvView(s, now = Date.now()) {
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

export function phoneView(s, pid) {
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
const HOW = { up: 'climbs', top: 'is at the top', fell: 'falls', missed: 'stays put', saved: 'is saved by the net', held: 'held' };
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const at = i => v.climbers.filter(c => c.pos === i + 1);
  const chip = c => `<span class="lwho ${v.phase === 'question' ? (c.in ? 'in' : 'busy') : ''}"><i class="lchip" data-face="${esc(c.name)}"></i><small>${esc(c.name)}</small></span>`;
  const ground = v.climbers.filter(c => c.pos === 0);
  const ladder = `<div class="ladder lall">${v.rungs.map((r, i) => `<div class="rung ${at(i).length ? 'has' : ''} ${v.safe.includes(i) ? 'safe' : ''}"><span>${i + 1}</span><b>${money(r)}</b><em>${at(i).map(chip).join('')}</em></div>`).reverse().join('')}<div class="rung ground"><span></span><b>Start</b><em>${ground.map(chip).join('')}</em></div></div>`;
  let h = '';
  if (v.phase === 'intro') h = `<p class="cat">Ten questions, each harder than the last</p><h2>Everyone climbs at once</h2><div class="lrules"><p><b>Right</b> Up one rung.</p><p><b>Wrong</b> Down to your last safe rung: 5,000 or 50,000.</p><p><b>Not sure</b> Hold your spot and stay where you are.</p><p><b>Ties</b> Every right answer adds 100.</p><p><b>Lifelines</b> One use each: 50:50, Safety net, Double climb.</p></div><button class="btn" data-host="next">Start</button>`;
  else if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0]?.name || '')} wins!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${money(p.score)}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else {
    const R = v.phase === 'result';
    const opt = i => `<div class="lopt ${R && i === v.answer ? 'right' : R ? 'gone' : ''}"><b>${L[i]}</b><span>${esc(v.options[i])}</span>${R ? `<small>${v.counts[i]} 👥</small>` : ''}</div>`;
    const used = v.climbers.filter(c => c.use);
    const lifes = used.length ? `<div class="lifes">${used.map(c => `<span class="life">${esc(c.name)}: ${LIFE[c.use]}</span>`).join('')}</div>` : '';
    const moves = R ? `<div class="lmoves">${v.moves.map((m, i) => `<span class="lmove ${m.how}" data-beat="${Math.min(3, 1 + Math.floor(i / 3))}"><b>${esc(m.name)}</b> ${HOW[m.how]}${m.how === 'up' || m.how === 'fell' ? ` to ${money(m.to ? v.rungs[m.to - 1] : 0)}` : ''}${m.use === 'double' && m.how === 'up' ? ' (double climb)' : ''}</span>`).join('')}</div><button class="btn" data-host="next">${v.n >= v.of ? 'Final scores' : 'Next question'}</button>` : '';
    h = `<p class="cat">Question ${v.n} of ${v.of} · <b>${v.level}</b> ${v.phase === 'question' ? `<span class="clock small ${v.left <= 10 ? 'hurry' : ''}">${v.left}</span>` : ''}</p>
      <div class="lq">${esc(v.q)}</div><div class="lopts">${[0, 1, 2, 3].map(opt).join('')}</div>${R ? moves : lifes}${v.phase === 'lock' ? '<p class="say center">Answers are in…</p>' : ''}`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div><div class="side">${ladder}</div></div>`;
}

// Tap an answer, then confirm, so nobody locks in by accident.
let sel = { key: '', i: null };
export function renderPhone(v, el, send) {
  let h = '';
  const key = v.q || '';
  if (sel.key !== key) sel = { key, i: null };
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2>';
  else if (v.phase === 'intro') h = '<h2>Everyone climbs at once</h2><p class="say">Right: up a rung. Wrong: down to your last safe rung. Not sure: hold your spot.</p>';
  else if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? 'You won!' : `You came ${v.rank} of ${v.of}`}</h2><p class="say">${money(v.score)} points</p>`;
  else {
    const Q = v.phase === 'question', open = Q && v.pick === null;
    const top = `<p class="muted">Question ${v.n} · ${v.levelName} · you have ${money(v.worth)}</p><p class="tq small">${esc(v.q)}</p>`;
    const mine = typeof v.pick === 'number' ? v.pick : sel.i;
    const btns = v.options.map((o, i) => (v.hidden.includes(i) ? '' : `<button class="opt ${mine === i ? 'on' : ''} ${v.phase === 'result' && i === v.answer ? 'rightopt' : ''}" data-i="${i}" ${open ? '' : 'disabled'}><b>${L[i]}</b> ${esc(o)}</button>`)).join('');
    h = `${top}<div class="opts">${btns}</div>`;
    if (v.use && v.phase !== 'result') h += `<p class="say center lused">${v.use === 'fifty' ? '50:50: two wrong answers are gone.' : v.use === 'net' ? 'Safety net is on: a wrong answer won\'t drop you.' : 'Double climb is on: right goes up two rungs.'}</p>`;
    if (open && sel.i !== null) h += `<button class="btn" data-lock>Lock in ${L[sel.i]}</button>`;
    if (open) {
      if (!v.use) h += `<div class="row lifebtns">${Object.entries(LIFE).map(([k, t]) => `<button class="btn ghost" data-life="${k}" ${v.life[k] ? '' : 'disabled'}>${t}</button>`).join('')}</div>${v.atRisk ? `<button class="btn ghost" data-hold>Hold my spot at ${money(v.worth)}</button>` : ''}`;
      h += `<p class="muted center">${v.atRisk ? `Wrong drops you to ${money(v.floor)}.` : 'Nothing to lose on this one.'}</p>`;
    } else if (Q || v.phase === 'lock') h += `<p class="say center">${v.pick === 'hold' ? 'Holding your spot.' : 'Locked in…'}</p>`;
    if (v.phase === 'result' && v.res) { const r = v.res; h += `<p class="say ${r.how === 'up' || r.how === 'top' ? 'win' : r.how === 'fell' ? 'lose' : ''}">${r.how === 'up' ? `Correct! Up to ${money(v.worth)}.` : r.how === 'top' ? 'Correct! You\'re at the top.' : r.how === 'fell' ? `Wrong. Down to ${money(v.worth)}.` : r.how === 'missed' ? 'Wrong, but you had nothing to lose.' : r.how === 'saved' ? 'Wrong, but the net caught you.' : `You held at ${money(v.worth)}.`}</p>`; }
  }
  el.innerHTML = h;
  el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => { sel.i = Number(b.dataset.i); renderPhone(v, el, send); }));
  el.querySelector('[data-lock]')?.addEventListener('click', () => send({ type: 'answer', i: sel.i }));
  el.querySelectorAll('[data-life]').forEach(b => (b.onclick = () => send({ type: 'life', name: b.dataset.life })));
  el.querySelector('[data-hold]')?.addEventListener('click', () => send({ type: 'hold' }));
}

// The audience answers along. Nothing they do moves a player; they keep their own count of right answers.
export function audienceView(s, pid) { return s.q && ['question', 'lock', 'result'].includes(s.phase) ? audQuiz(s, 'q' + s.n, pid, s.q.q, s.q.options, s.phase === 'question') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'question' && a?.type === 'aud' && s.q.options[Number(a.pick)] !== undefined) audPick(s, 'q' + s.n, pid, Number(a.pick)); }
export function audienceTv(s) { return s.phase === 'result' ? audQuizLine(s, 'q' + s.n) : s.phase === 'question' ? `Audience: play along on your phones${audCount(s, 'q' + s.n) ? ` (${audCount(s, 'q' + s.n)} in)` : ''}` : ''; }

// Answers one at a time on the TV (js/callouts.js): each climber's pick, then up, held, saved or fell.
export function callouts(v) {
  if (v.phase !== 'result' || !v.moves) return null;
  const L = 'ABCD';
  return v.moves.map(m => {
    const pick = typeof m.pick === 'number' ? `${L[m.pick]}: ${v.options[m.pick]}` : 'Holds';
    const pts = Math.max(0, (m.to ? RUNGS[m.to - 1] : 0) - (m.from ? RUNGS[m.from - 1] : 0)) + (m.how === 'up' || m.how === 'top' ? BONUS : 0);
    const res = m.how === 'up' ? `✓ Climbs to ${RUNGS[m.to - 1].toLocaleString()}` : m.how === 'top' ? '✓ Still on top' : m.how === 'held' ? 'Stays put' : m.how === 'saved' ? '✕ Safety net!' : m.how === 'fell' ? `✕ Falls to ${m.to ? RUNGS[m.to - 1].toLocaleString() : 'the bottom'}` : '✕ Wrong';
    return { who: m.name, text: pick, ok: m.how === 'up' || m.how === 'top' ? true : m.how === 'held' ? null : false, res, pts };
  });
}
