// Spin a Yarn (was Bluff; the id is still `bluff`): a strange-but-true fact appears with a blank. Everyone writes a believable lie,
// then everyone tries to pick the truth from the lies. Points for finding the truth and for fooling others.
import { esc } from '../ui.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { isRude } from '../names.js';
import { FACTS } from './bluff-facts.js';
import { matchCase, askSpelling } from '../tidy.js';
import { line, deal, winnerLine } from './say.js';

export const meta = {
  how: ['The TV shows a strange fact with a word missing.', 'Make up a fake answer on your phone that sounds real.', 'All the fakes are shown with the truth mixed in. Pick the one you think is real.', 'Score for finding the truth, and for every player your lie fools.'],
  id: 'bluff',
  name: 'Spin a Yarn',
  min: 3,
  max: 12,
  blurb: 'Write a fake answer to a strange true fact, then sniff out the real one.',
};

// After the clock runs out on these screens the TV waits for the remote to tap Next (js/tv.js HOLD), up to 20 s.
export const HOLD = [];   // Tom, 5 Dec: Spin a Yarn moves on to the next fact by itself (was: waits for the remote's Next)
export const REV = '2026-12-08-hearts';   // hearts only for lies already on the TV; ideas to tap
export const TIMES = { write: 60000, pick: 30000, step: 6000, scores: 10000 };
const PROMPTS = 6, SHORT = 4;      // facts per game (Tom, 30 Nov: was 4); the last is the Final Tale: triple points
const LIKE_PTS = 100;               // each heart on your lie (best lie bonus), times the fact's multiplier
const TRUTH_PTS = 1000, FOOL_PTS = 500;

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = w => String(w || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/^(a|an|the)\s+/, '').replace(/[^a-z0-9]/g, '');
const isTruth = (fact, text) => { const n = norm(text); return [fact.a, ...(fact.alt || [])].some(x => norm(x) === n || norm(x) + 's' === n || norm(x) === n + 's'); };

export function cleanLie(text, fact) {
  const t = String(text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (!t) return { ok: false, why: 'Type a fake answer first.' };
  if (isRude(t)) return { ok: false, why: 'Keep it family-friendly.' };
  if (fact && isTruth(fact, t)) return { ok: false, why: 'That\'s actually the truth! Write a lie instead.' };
  return { ok: true, text: t };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const recent = new Set(prev?.usedFacts || []);
  const pool = FACTS.map((f, i) => i).filter(i => !recent.has(i));
  const want = opts.short ? SHORT : PROMPTS;
  const picks = shuffle(pool.length >= want ? pool : FACTS.map((f, i) => i), rnd).slice(0, want);
  const scores = {};
  players.forEach(p => (scores[p.pid] = 0));
  return {
    game: 'bluff',
    phase: 'write',
    players: players.map(p => ({ pid: p.pid, name: p.name })),
    facts: picks,
    n: 0,                 // which prompt we're on
    lies: {},             // pid -> text
    options: [],          // {id, text, truth, authors:[pid], house}
    picks: {},            // pid -> option id
    reveal: [],           // option ids in reveal order
    step: 0,
    scores,
    gained: {},
    usedFacts: [...recent, ...picks].slice(-(FACTS.length - want - 4)),   // nothing comes back until most of the list has been used
    deadline: Date.now() + TIMES.write,
    started: false,
  };
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
const fact = s => FACTS[s.facts[s.n]];
const isFinal = s => s.n === s.facts.length - 1;
const mult = s => (isFinal(s) ? 3 : 1);
const picksOf = (s, pid) => s.picks[pid] || [];
const need = s => 1;   // one pick every round; the Final Tale is triple points (Tom, 1 Dec: no more two picks)
// Lies already turned over on the TV (only these can get a heart).
const shownLies = s => (s.phase === 'reveal' ? s.reveal.slice(0, s.step + 1) : s.phase === 'scores' ? s.reveal : []).filter(id => id !== 'T');
// Three ideas to tap on the writing screen (DESIGN rule 10), different for each player where the list allows.
const ideasFor = (s, pid) => { const d = fact(s).decoys || [], i = Math.max(0, s.players.findIndex(p => p.pid === pid)); return d.length ? [0, 1, 2].map(k => d[(i * 3 + k + s.n) % d.length]).filter((x, k, a) => a.indexOf(x) === k) : []; };
const doneFor = (s, pid, opts = s.options) => picksOf(s, pid).length >= Math.min(need(s), opts.filter(o => !o.authors.includes(pid)).length);

function startWrite(s, now) { s.phase = 'write'; s.bestLie = null; s.lies = {}; s.picks = {}; s.likes = {}; s.options = []; s.gained = {}; s.deadline = now + TIMES.write; }

function buildOptions(s, rnd) {
  const f = fact(s);
  const byText = new Map();
  for (const [pid, text] of Object.entries(s.lies)) {
    const k = norm(text);
    if (!byText.has(k)) byText.set(k, { text, authors: [] });
    byText.get(k).authors.push(pid);
  }
  // Every lie in the same capitalization style as the truth, so none stands out (Tom, 30 Nov).
  const opts = [...byText.values()].map((o, i) => ({ id: 'L' + i, text: matchCase(o.text, f.a), authors: o.authors, truth: false, house: false }));
  // Pad with house lies so there are always at least 4 choices.
  const spare = shuffle((f.decoys || []).filter(d => !byText.has(norm(d))), rnd);
  while (opts.length < Math.max(3, Math.min(5, s.players.length)) && spare.length) opts.push({ id: 'H' + opts.length, text: spare.shift(), authors: [], truth: false, house: true });
  opts.push({ id: 'T', text: f.a, authors: [], truth: true, house: false });
  s.options = shuffle(opts, rnd);
}

function startPick(s, now, rnd) { buildOptions(s, rnd); s.phase = 'pick'; s.deadline = now + TIMES.pick; }

function startReveal(s, now) {
  const m = mult(s);
  const g = {};
  s.players.forEach(p => (g[p.pid] = 0));
  for (const [pid, ids] of Object.entries(s.picks)) for (const id of ids) {
    const o = s.options.find(x => x.id === id);
    if (!o) continue;
    if (o.truth) g[pid] += TRUTH_PTS * m;
    else o.authors.forEach(a => { if (a !== pid) g[a] += FOOL_PTS * m; });
  }
  Object.entries(g).forEach(([pid, n]) => (s.scores[pid] = (s.scores[pid] || 0) + n));
  s.gained = g;
  audMark(s, 'b' + s.n, s.options.findIndex(o => o.truth));
  // Reveal only options someone picked (lies first, most-picked last), then the truth.
  const pickedBy = id => Object.values(s.picks).filter(x => x.includes(id)).length;
  s.reveal = s.options.filter(o => !o.truth && pickedBy(o.id) > 0).sort((a, b) => pickedBy(a.id) - pickedBy(b.id)).map(o => o.id).concat('T');
  s.step = 0;
  s.phase = 'reveal';
  s.deadline = now + TIMES.step;
}

// Tonight's highlights (Tom, 30 Nov): the game's best moment so far, for the end-of-night recap (js/tv.js countNight).
const topMoment = (s, text, by, n, label) => { if (text && n > 0 && (!s.top || n > s.top.n)) s.top = { text: String(text).slice(0, 90), by, n, label }; };
// Best lie: hearts given during the reveal pay each lie's writer, when the game moves on.
function payLikes(s) {
  const m = mult(s), count = {};
  for (const id of Object.values(s.likes || {})) count[id] = (count[id] || 0) + 1;
  let best = null;
  for (const [id, n] of Object.entries(count)) { const o = s.options.find(x => x.id === id); if (!o || o.truth || o.house) continue; o.authors.forEach(a => (s.scores[a] = (s.scores[a] || 0) + n * LIKE_PTS * m)); if (!best || n > best.n) best = { text: o.text, by: o.authors.map(a => nameOf(s, a)), n, pts: n * LIKE_PTS * m }; }
  s.bestLie = best;
  if (best) topMoment(s, best.text, best.by.join(' & '), best.n, 'Best lie');
}
// The reveal is over: hearts close and pay, and the scores show it as their own beat (review 7 Dec: they paid silently
// between facts, on lies nobody had seen yet).
function startScores(s, now) {
  s.phase = 'scores'; s.deadline = now + TIMES.scores;
  const before = { ...s.scores };
  payLikes(s);
  for (const p of s.players) s.gained[p.pid] = (s.gained[p.pid] || 0) + (s.scores[p.pid] || 0) - (before[p.pid] || 0);
}
function nextPrompt(s, now) {
  if (s.n + 1 >= s.facts.length) { s.phase = 'over'; return; }
  s.n++;
  startWrite(s, now);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!P(s, pid) || !a) return s;
  if (s.phase === 'write' && a.type === 'safety' && !s.lies[pid]) {
    // "Help me": a stock lie nobody else has used yet.
    const taken = new Set(Object.values(s.lies).map(x => x.toLowerCase()));
    const pool = (fact(s).decoys || []).filter(d => !taken.has(d.toLowerCase()));
    // When every stock lie is taken (a full room of bots), share one rather than a lie that fits no fact.
    const all = fact(s).decoys || [];
    s.lies[pid] = pool.length ? pool[Math.floor(rnd() * pool.length)] : all.length ? all[Math.floor(rnd() * all.length)] : 'a very confused goose';
    if (s.players.every(p => s.lies[p.pid])) startPick(s, now, rnd);
  } else if (s.phase === 'write' && a.type === 'lie') {
    const c = cleanLie(a.text, fact(s));
    if (!c.ok) return s;
    s.lies[pid] = c.text;
    if (s.players.every(p => s.lies[p.pid])) startPick(s, now, rnd);
  } else if (s.phase === 'pick' && a.type === 'pick') {
    const o = s.options.find(x => x.id === a.id);
    if (!o || o.authors.includes(pid)) return s;
    const mine = picksOf(s, pid);
    if (need(s) === 1) s.picks[pid] = [o.id];
    else if (mine.includes(o.id)) s.picks[pid] = mine.filter(x => x !== o.id);   // tap again to take it back
    else if (mine.length < 2) s.picks[pid] = [...mine, o.id];
    if (s.players.every(p => doneFor(s, p.pid))) startReveal(s, now);
  } else if (s.phase === 'reveal' && a.type === 'like') {
    const o = s.options.find(x => x.id === a.id);
    if (!o || o.truth || o.house || o.authors.includes(pid) || !shownLies(s).includes(o.id)) return s;
    (s.likes ||= {})[pid] = s.likes[pid] === o.id ? undefined : o.id;   // one heart each; tap again to take it back
    if (!s.likes[pid]) delete s.likes[pid];
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') startPick(s, now, rnd);
  else if (s.phase === 'pick') startReveal(s, now);
  else if (s.phase === 'reveal') startScores(s, now);
  else if (s.phase === 'scores') nextPrompt(s, now);
  return s;
}

export function tick(s, now = Date.now(), rnd = Math.random) {
  if (now < s.deadline) return s;
  if (s.phase === 'write') startPick(s, now, rnd);
  else if (s.phase === 'pick') startReveal(s, now);
  else if (s.phase === 'reveal') {
    if (s.step + 1 < s.reveal.length) { s.step++; s.deadline = now + TIMES.step; }
    else startScores(s, now);
  } else if (s.phase === 'scores') nextPrompt(s, now);
  return s;
}

export function narration(s) {
  const f = fact(s);
  const spoken = f.q.replace('____', 'blank');
  switch (s.phase) {
    case 'write': return s.n === 0
      ? `Here's a strange but true fact. ${spoken} Write a fake answer so convincing that everyone else picks it.`
      : isFinal(s) ? `The Final Tale! Triple points. ${spoken}` : `${line('next')} ${spoken}`;
    case 'pick': return isFinal(s) ? 'Last one. Triple points. Find the truth.' : s.n === 0 ? 'Now find the truth. One of these is real.' : deal('bluff:pick', ['Now find the truth.', 'One of these is real.', 'Find the truth.', 'Do not get fooled.', 'Which one is real?', 'Spot the real one.', 'Only one of these is true.']);
    case 'reveal': return s.step === 0 ? line('in') : '';
    case 'scores': return '';
    case 'over': return 'That\'s the game! The master of lies is on the board.';
  }
  return '';
}

export function cue(s) {
  switch (s.phase) {
    case 'write': return { sound: isFinal(s) ? 'fanfare' : 'join', wait: isFinal(s) ? 1400 : 700, title: isFinal(s) ? 'The Final Tale' : `Fact ${s.n + 1}`, sub: isFinal(s) ? 'Triple points' : 'Write a convincing lie' };
    case 'pick': return { sound: 'vote', wait: 500, title: 'Find the Truth', sub: 'One answer is real' };
    case 'reveal': return null;   // the reveal plays its own sounds, card by card
    case 'over': return { sound: 'win', wait: 1600, title: 'Game Over', sub: 'The master of lies', tone: 'dawn', fx: 'confetti' };
  }
  return null;
}

export function botAct(v, rnd = Math.random) {
  const any = a => a[Math.floor(rnd() * a.length)];
  if (v.phase === 'write' && !v.myLie) return { type: 'safety' };   // a stock lie nobody else has used (they merged into one card)
  if (v.phase === 'pick' && (v.picked || []).length < (v.need || 1) && v.options?.length) { const left = v.options.filter(o => !(v.picked || []).includes(o.id)); return left.length ? { type: 'pick', id: any(left).id } : null; }
  if (v.phase === 'reveal' && !v.liked && v.lies?.length && rnd() < 0.3) return { type: 'like', id: any(v.lies).id };
  return null;
}

// ---------- views ----------
const board = s => s.players.map(p => ({ name: p.name, score: s.scores[p.pid] || 0, gained: s.gained[p.pid] || 0 })).sort((a, b) => b.score - a.score);

export function tvView(s, now = Date.now()) {
  const f = fact(s);
  const v = {
    phase: s.phase, n: s.n, total: s.facts.length, final: isFinal(s), q: f.q, best: s.phase === 'scores' && s.bestLie ? s.bestLie : null,
    left: Math.max(0, Math.ceil(((s.deadline || 0) - now) / 1000)),
    scores: board(s),
  };
  // While the cards are still being turned over, the score list shows what everyone had before this fact.
  if (s.phase === 'reveal') v.scores = v.scores.map(p => ({ ...p, score: p.score - p.gained, gained: 0 })).sort((a, b) => b.score - a.score);
  if (s.phase === 'write') { v.done = Object.keys(s.lies).length; v.need = s.players.length; v.writers = s.players.map(p => ({ name: p.name, done: !!s.lies[p.pid] })); }
  if (s.phase === 'pick') { v.options = s.options.map(o => ({ text: o.text })); v.done = s.players.filter(p => doneFor(s, p.pid)).length; v.need = s.players.length; v.pickers = s.players.map(p => ({ name: p.name, done: doneFor(s, p.pid) })); }
  if (s.phase === 'reveal' || s.phase === 'scores') {
    const shown = s.phase === 'scores' ? s.reveal.length : s.step + 1;
    v.items = s.reveal.slice(0, shown).map(id => {
      const o = s.options.find(x => x.id === id);
      return {
        text: o.text, truth: o.truth, house: o.house,
        authors: o.authors.map(a => nameOf(s, a)),
        fooled: Object.entries(s.picks).filter(([, x]) => x.includes(id)).map(([pid]) => nameOf(s, pid)),
        hearts: Object.values(s.likes || {}).filter(x => x === id).length,
        // What this card paid: the truth pays each finder; a lie pays its writer for everyone else it fooled.
        pts: o.truth ? TRUTH_PTS * mult(s) : o.house ? 0 : FOOL_PTS * mult(s) * Math.max(...o.authors.map(a => Object.entries(s.picks).filter(([pid, x]) => x.includes(id) && pid !== a).length), 0),
      };
    });
    v.current = s.phase === 'reveal' ? s.step : -1; v.slots = s.reveal.length;
    v.shown = s.phase !== 'reveal' || s.step >= s.reveal.length - 1;   // the phone never gets ahead of the TV's reveal
    v.answer = v.shown ? f.a : null; if (!v.shown) v.foundTruth = null;
  }
  return v;
}

export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const f = fact(s);
  const v = { phase: s.phase, n: s.n, total: s.facts.length, final: isFinal(s), q: f.q, myLie: s.lies[pid] || null, score: s.scores[pid] || 0 };
  if (s.phase === 'write' && !v.myLie) v.ideas = ideasFor(s, pid);
  if (s.phase === 'pick') {
    v.options = s.options.filter(o => !o.authors.includes(pid)).map(o => ({ id: o.id, text: o.text }));
    v.picked = picksOf(s, pid); v.need = Math.min(need(s), v.options.length);
  }
  // While the cards are turned over the phone says nothing about how you did (review 7 Dec: "You found the truth!" on
  // the first lie card); it offers a heart for each lie the TV has shown, and the result comes with the scores.
  if (s.phase === 'reveal') {
    v.truthNext = s.reveal[s.step] === 'T';
    v.lies = shownLies(s).map(id => s.options.find(o => o.id === id)).filter(o => o && !o.house && !o.authors.includes(pid)).map(o => ({ id: o.id, text: o.text }));
    v.liked = s.likes?.[pid] || null;
  }
  if (s.phase === 'scores' || s.phase === 'over') {
    const mine = s.options.find(o => o.authors.includes(pid));
    v.fooled = mine ? Object.entries(s.picks).filter(([, x]) => x.includes(mine.id)).map(([p]) => nameOf(s, p)) : [];
    v.foundTruth = picksOf(s, pid).includes('T');
    if (s.phase === 'scores') { const l = s.options.find(o => o.id === s.likes?.[pid]); v.liked = l ? l.text : null; v.hearts = mine ? Object.values(s.likes || {}).filter(x => x === mine.id).length : 0; }
    v.gained = s.gained[pid] || 0;
    v.answer = f.a;
    if (s.phase === 'over') {
      const ranked = board(s);
      v.rank = ranked.findIndex(r => r.name === nameOf(s, pid)) + 1;
      v.of = ranked.length;
    }
  }
  return v;
}

// ---------- renderers ----------
const blank = q => esc(q).replace('____', '<span class="blank">_____</span>');
const mmss = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const pts = n => n.toLocaleString();
const byNames = a => (a.length > 2 ? `${a.length} players` : a.map(esc).join(' & '));   // a full room's names ran off the card (review 7 Dec)

let revealKey = '', revealAt = 0, revealTimers = [], fooledTurn = 0;
const FOOLED_SOUNDS = ['laugh', 'gasp', 'laugh', 'groan'];   // no slide-whistle sting (Tom, 3 Dec: he liked the laugh, not the whistle)   // a different reaction each time someone is fooled
export function renderTV(v, el) {
  document.body.classList.toggle('day', ['reveal', 'scores', 'over'].includes(v.phase));
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${pts(p.score)}${p.gained && ['scores', 'over'].includes(v.phase) ? `<small> +${pts(p.gained)}</small>` : ''}</b></div>`).join('')}</div>`;
  const head = `<p class="cat">Fact ${v.n + 1} of ${v.total}${v.final ? ' · <b>The Final Tale: triple points</b>' : ''}</p><div class="fact">${blank(v.q)}</div>`;
  const progress = v.need ? `<div class="meter"><span style="width:${(100 * v.done) / v.need}%"></span></div>` : '';
  let h = '';
  if (v.phase === 'write') h = `${head}<div class="wrline"><p class="say">Write a fake answer on your phone. Make it believable!</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p></div>${progress}<div class="roster">${v.writers.map(w => `<div class="chip ${w.done ? '' : 'waiting'}">${esc(w.name)}${w.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Stop writing</button>`;
  if (v.phase === 'pick') h = `${head}<p class="say">${v.final ? 'The Final Tale: triple points. Which one is the truth?' : 'Which one is the truth? Pick on your phone.'}</p><div class="answers">${v.options.map((o, i) => `<div class="ans" style="animation-delay:${i * 0.08}s">${esc(o.text)}</div>`).join('')}</div><div class="wrline"><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${mmss(v.left)}</p></div>${progress}<div class="pickrow">${(v.pickers || []).map(w => `<div class="chip ${w.done ? 'locked' : 'waiting'}">${w.done ? '🔒 ' : ''}${esc(w.name)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Close picks</button>`;
  if (v.phase === 'reveal' || v.phase === 'scores') {
    // Each card plays out in beats: the answer lands, the people who picked it pop in one by one, and only then
    // the stamp says whether they were fooled or right, with the points it paid. A redraw of the same step shows it finished.
    const key = `${v.n}.${v.current}`, playing = v.current >= 0 && key !== revealKey;
    if (key !== revealKey) { revealKey = key; revealAt = Date.now(); revealTimers.forEach(clearTimeout); revealTimers = []; }
    const el = Date.now() - revealAt;   // a redraw part-way through a card picks up where it was, instead of starting over or jumping to the end
    // Room for the best lie and Next is kept from the first card, so the fact doesn't jump when they come (rule 4).
    const b = v.best, bestBeat = b ? `<p class="bestlie" data-beat="1" data-gain="+${pts(b.pts)}" data-gain-key="best${v.n}">❤ Best lie: “${esc(b.text)}” by ${byNames(b.by)} · ${b.n} ${b.n === 1 ? 'heart' : 'hearts'} <b>+${pts(b.pts)}</b></p>` : `<p class="bestlie slot" ${v.phase === 'scores' ? 'data-scorewait="700"' : ''}>&nbsp;</p>`;
    const cur = v.items[v.current], gap = cur ? Math.min(380, 2400 / Math.max(1, cur.fooled.length)) : 0, stamp = cur ? 900 + cur.fooled.length * gap + 900 : 0;
    h = `${head}<div class="reveals">${v.items.map((it, i) => `<div class="rv ${it.truth ? 'truth' : 'lie'} ${i === v.current ? 'now' : ''} ${i === v.current ? 'play' : ''}" style="--stamp:${stamp - el}ms;--el:${el}ms">
        <div class="rv-text">${esc(it.text)}</div>
        <div class="rv-votes">${it.fooled.length ? `<small>Picked by</small>${it.fooled.map((n, k) => `<i class="sfmini fa-slam dbslam" style="animation-delay:${900 + k * gap - el}ms" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('')}` : '<small>Nobody picked it!</small>'}</div>
        <div class="rv-tag">${it.truth ? 'THE TRUTH' : it.house ? 'Our lie' : `Lie by ${byNames(it.authors)}`}${it.hearts ? ` <span class="hearts">❤ ${it.hearts}</span>` : ''}</div>
        ${it.pts && it.fooled.length ? `<div class="rv-pts">+${pts(it.pts)}<small>${it.truth ? (it.fooled.length > 1 ? 'each' : `for ${esc(it.fooled[0] || '')}`) : it.authors.length > 1 ? 'each' : `for ${esc(it.authors[0] || '')}`}</small></div>` : ''}
      </div>`).concat(Array.from({ length: Math.max(0, (v.slots || 0) - v.items.length) }, () => '<div class="rv slot"><div class="rv-text">&nbsp;</div><div class="rv-votes"><small>&nbsp;</small><span class="chip">&nbsp;</span></div><div class="rv-tag">&nbsp;</div><div class="rv-pts">&nbsp;</div></div>')).join('')}</div>${bestBeat}${v.phase === 'scores' ? '<button class="btn" data-host="next">Next fact</button>' : '<div class="btn nextslot" aria-hidden="true">Next fact</div>'}`;
    if (playing && cur) import('../sfx.js').then(m => {
      const at = (ms, fn) => revealTimers.push(setTimeout(fn, ms));
      at(0, () => m.play('whoosh'));
      cur.fooled.forEach((_, k) => at(900 + k * gap, () => m.play('pop')));
      at(stamp, () => m.play('stamp'));
      if (cur.truth) { at(stamp + 250, () => m.play(cur.fooled.length ? 'win' : 'groan')); if (cur.fooled.length) at(stamp + 700, () => m.play('cheer')); }
      else at(stamp + 250, () => m.play(FOOLED_SOUNDS[fooledTurn++ % FOOLED_SOUNDS.length]));
      if (cur.pts && cur.fooled.length) at(stamp + 900, () => m.play('points'));
    }).catch(() => {});
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><p class="say">The master of lies, with ${pts(v.scores[0]?.score || 0)} points.</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

export function renderPhone(v, el, send) {
  let h = '';
  const top = `<p class="muted">Fact ${v.n + 1} of ${v.total}${v.final ? ' · <b>The Final Tale: triple points</b>' : ''}</p><div class="fact small">${blank(v.q)}</div>`;
  if (v.phase === 'spectate') h = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>';
  else if (v.phase === 'write' && !v.myLie) h = `${top}<form id="lf"><label for="lie">Your fake answer</label><input id="lie" maxlength="30" autocomplete="off" required placeholder="Match the style: a number for a number…"><p class="lose" id="err"></p><button class="btn" type="submit">Submit lie</button></form>${v.ideas?.length ? `<div class="bideas"><p class="muted small">💡 Stuck? Tap an idea, then change it or send it</p><div>${v.ideas.map(t => `<button class="opt small" data-opt data-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>` : ''}`;
  else if (v.phase === 'write') h = `${top}<h2>Lie locked in</h2><p class="say">"${esc(v.myLie)}"</p><p class="muted">Waiting for everyone else…</p>`;
  else if (v.phase === 'pick') h = `${top}<h2 class="bpickh">${v.final ? 'Find the truth · triple points' : 'Find the truth'}</h2>${v.final ? `<p class="muted">${v.picked.length} of ${v.need} picked. Tap again to change.</p>` : ''}<div class="opts bpick ${v.options.length > 3 && v.options.every(o => o.text.length <= 14) ? 'two' : ''}">${v.options.map(o => `<button class="opt ${v.picked.includes(o.id) ? 'on' : ''}" data-pick="${esc(o.id)}">${esc(o.text)}</button>`).join('')}</div>${v.picked.length >= v.need ? '<p class="muted">Locked in. Waiting for everyone…</p>' : ''}`;
  else if (v.phase === 'reveal') h = `${top}<h2>${v.truthNext ? 'Here comes the truth…' : 'The lies come out first…'}</h2>`;
  else if (v.phase === 'scores') h = `${top}<h2>${v.foundTruth ? '<span class="win">You found the truth!</span>' : 'The truth got away'}</h2><p class="say">The answer: <b>${esc(v.answer)}</b></p>${v.myLie ? `<p>Your lie "${esc(v.myLie)}" fooled ${v.fooled.length ? `<b>${v.fooled.map(esc).join(', ')}</b>` : 'nobody'}.${v.hearts ? ` ❤ ${v.hearts}` : ''}</p>` : ''}<p class="say">+${pts(v.gained)} · ${pts(v.score)} total</p>`;
  else if (v.phase === 'over') h = `<h2 class="${v.rank === 1 ? 'win' : ''}">${v.rank === 1 ? 'You won!' : `You came ${v.rank} of ${v.of}`}</h2><p class="say">${pts(v.score)} points</p>`;
  // Best lie: a heart for the lie you liked most (not your own), from the lies the TV has shown. It pays its writer
  // when the cards are all turned over, as the first beat of the scores.
  if (v.phase === 'reveal' && v.lies?.length) h += `<div class="likes"><p class="muted small">❤ Give a heart to the best lie</p><div class="likegrid ${v.lies.length > 4 ? 'two' : ''}">${v.lies.map(o => `<button class="opt small ${v.liked === o.id ? 'on' : ''}" data-opt data-like="${esc(o.id)}">${v.liked === o.id ? '❤' : '♡'} ${esc(o.text)}</button>`).join('')}</div></div>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-like]').forEach(b => (b.onclick = () => send({ type: 'like', id: b.dataset.like })));
  el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => send({ type: 'pick', id: b.dataset.pick })));
  const lf = el.querySelector('#lf');
  if (lf) {
    lf.querySelector('#lie').focus();
    lf.onsubmit = e => {
      e.preventDefault();
      // The phone doesn't know the answer, so the TV does the truth check; this only catches the obvious.
      const r = cleanLie(lf.querySelector('#lie').value, null);
      if (!r.ok) { lf.querySelector('#err').textContent = r.why; return; }
      lf.querySelector('#err').textContent = '';
      const go = text => { lf.querySelector('button').disabled = true; send({ type: 'lie', text });
        // If the TV rejects it (it was the truth), the phone stays on this form; tell them why.
        setTimeout(() => { if (document.body.contains(lf)) { lf.querySelector('button').disabled = false; lf.querySelector('#err').textContent = 'That\'s actually the truth! Write a lie instead.'; } }, 4000); };
      // A word that looks misspelled gets a suggestion the player can take or leave (nothing changes without a tap).
      askSpelling(lf, r.text, go);
      return;
    };
  }
  el.querySelectorAll('[data-idea]').forEach(b => (b.onclick = () => { const i = el.querySelector('#lie'); if (i) { i.value = b.dataset.idea; i.focus(); } }));
}

// The line at the top of the phone (DESIGN rule 7): what to do now, in one sentence.
export function phoneHelp(v) {
  if (v.phase === 'write') return v.myLie ? { wait: true } : { now: 'Write a fake answer that sounds true.' };
  if (v.phase === 'pick') return (v.picked || []).length >= (v.need || 1) ? { wait: true } : { now: 'Tap the one you think is true.' };
  if (v.phase === 'reveal') return { wait: true, ...(v.lies?.length ? { now: 'Heart the lie you liked best.', calm: v.lies.length > 3 } : {}) };
  if (v.phase === 'scores') return { wait: true };
  return null;
}

// The audience (5 Dec): people beyond the player limit hunt for the real answer too and keep their own count.
export function audienceView(s, pid) { return s.phase === 'pick' || s.phase === 'reveal' ? audQuiz(s, 'b' + s.n, pid, fact(s).q, s.options.map(o => o.text), s.phase === 'pick') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'pick' && a?.type === 'aud' && s.options[Number(a.pick)]) audPick(s, 'b' + s.n, pid, a.pick); }
export function audienceTv(s) { return s.phase === 'reveal' ? audQuizLine(s, 'b' + s.n) : s.phase === 'pick' ? `Audience: find the real answer on your phones${audCount(s, 'b' + s.n) ? ` (${audCount(s, 'b' + s.n)} in)` : ''}` : ''; }
