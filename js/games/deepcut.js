// Deep Cut: a dig. The TV names a category ("Name a bird"). Everyone types one answer, and every answer digs:
// the obvious one barely scratches the topsoil, a rare one goes down through clay, bones and fossils to the gems.
// Each layer has a name and one to five gems (8 Dec, C049), and the TV shows everyone's shaft going down side by side. The answer has to be on the list,
// and the fewer people who would think of it, the more it scores: 10 for the one everybody says, 100 for a deep
// cut. Two players with the same answer split it. Your phone tells you, and only you, how deep your answer dug; keep it, or
// dig again: a second answer on the list counts instead, one that isn't leaves you with nothing this round (24 Dec, Tom's pick, in
// place of Double down).
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames } from './say.js';
import { isRude } from '../names.js';
import { PROMPTS, TIERS, POINTS, FINDS, SAYS, LAYER } from './deepcut-bank.js';
import { JAM_ONLY, twDone, twInit, twRound, twAct, twFrozen, twSettle, twSayAsk, twSayReveal, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, twFrozenLeft } from '../twists.js';
import { skill, wrong } from './bot-brain.js';

export const WIPE_TO = ['answer'];   // this step opens a new round: the curtain may close here (roundWipe in js/tv.js)
export const meta = {
  id: 'deepcut',
  name: 'Deep Cut',
  min: 2,
  max: 20,
  blurb: 'Name something in the category. Obvious answers scratch the surface. Rare ones dig deep.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

export const REV = '2026-12-24-again';   // keep it or dig again
// An answer that lands late still gets `think` to decide, but no round runs past `most`.
export const TIMES = { answer: 30000, after: 8000, think: 10000, most: 45000 };
export const revealMs = n => 1200 + n * 900 + 1200;
const RARE = 2;   // Bones or deeper counts as right for the twists
const TOP = TIERS.length - 1;
export const gems = t => `<i class="dcgems" aria-label="${t + 1} of 5 gems">${'◆'.repeat(t + 1)}<s>${'◆'.repeat(TOP - t)}</s></i>`;

// ---------- matching what people type ----------
const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(a|an|the) /, '');
const single = w => (w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 4 && w.endsWith('es') && !w.endsWith('ses') ? w.slice(0, -1) : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
function lev(a, b) {   // typing distance: a missing, extra or wrong letter, or two letters swapped, each count one
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Each prompt's answers, looked up once: [{ name, tier, keys }]. A prompt whose last list is empty has its second
// to last list split, so every prompt has deep cuts.
const INDEX = PROMPTS.map(p => {
  const lists = p.t.map(l => [...l]);
  if (!lists[5].length && lists[4].length > 8) lists[5] = lists[4].splice(Math.ceil(lists[4].length / 3));
  return lists.flatMap((list, li) => list.map(entry => { const names = entry.split('|'); return { name: names[0], tier: LAYER[li], keys: [...new Set(names.flatMap(n => [norm(n), single(norm(n))]))] }; }));
});
// The answer a guess means, or null. Exact (and singular or plural) first; then a typo or two in a longer word.
export function lookup(pi, text) {
  const g = norm(text); if (!g) return null;
  const gs = single(g), list = INDEX[pi];
  let hit = list.find(a => a.keys.includes(g) || a.keys.includes(gs));
  if (hit) return hit;
  let best = null, bd = 9;
  for (const a of list) for (const k of a.keys) { const allow = k.length >= 9 ? 2 : k.length >= 5 ? 1 : 0; if (!allow) continue; const d = Math.min(lev(g, k), lev(gs, k)); if (d <= allow && d < bd) { bd = d; best = a; } }
  return best;
}
const show = n => n[0].toUpperCase() + n.slice(1);
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const rounds = opts.short ? 5 : opts.long ? 10 : 7, used = new Set(prev?.used || []);
  let pool = PROMPTS.map((_, i) => i).filter(i => !used.has(i)); if (pool.length < rounds) { used.clear(); pool = PROMPTS.map((_, i) => i); }
  const order = shuffle(pool, rnd).slice(0, rounds);
  const s = {
    game: 'deepcut', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0, order, i: -1, used: [...used, ...order],
    scores: Object.fromEntries(players.map(p => [p.pid, 0])), answers: {}, final: {}, lost: {}, miss: {}, result: null, settled: false, settleAt: 0, phase: 'answer', deadline: 0,
  };
  twInit(s, opts, rnd, rounds, 20, { ...JAM_ONLY, bar: 'dig to Bones or deeper with an answer nobody else gives', jam: { name: 'Cave-in', icon: '🪨', verb: 'caved in on', look: 'dark', what: 'Their screen is buried for a few seconds.' } });
  ask(s, Date.now() + 2500);
  return s;
}
function ask(s, now) { s.i++; s.final = {}; s.lost = {}; s.most = now + TIMES.most; s.answers = {}; s.miss = {}; s.result = null; s.settled = false; s.phase = 'answer'; s.round++; s.deadline = now + TIMES.answer; twRound(s, s.i + 1, now); }
function reveal(s, now) {
  const before = { ...s.scores }, count = {};
  Object.values(s.answers).forEach(a => (count[a.name] = (count[a.name] || 0) + 1));
  const rows = s.players.map(({ pid }) => { const a = s.answers[pid]; if (!a) return { pid, name: null, tier: -1, pts: 0, dup: 0, lost: s.lost?.[pid] || null }; const dup = count[a.name]; return { pid, name: a.name, tier: a.tier, dup, pts: dup > 1 ? Math.floor(POINTS[a.tier] / 2) : POINTS[a.tier] }; });
  rows.forEach(r => (s.scores[r.pid] += r.pts));
  const extra = twSettle(s, Object.fromEntries(rows.map(r => [r.pid, { right: r.tier >= RARE && r.dup < 2, pts: r.pts }])));
  rows.forEach(r => (r.pts += extra[r.pid]));
  const said = rows.filter(r => r.name);
  for (const r of said) if (r.tier >= RARE && r.dup < 2) (s.reel ||= []).push({ p: s.order[s.i], pid: r.pid, name: r.name, tier: r.tier });   // for the highlight reel
  { const c = Object.entries(count).sort((a, b) => b[1] - a[1])[0]; if (c && c[1] > 1) (s.reel ||= []).push({ p: s.order[s.i], same: rows.filter(r => r.name === c[0]).map(r => r.pid), name: c[0] }); }
  s.result = { before, rows, top: said.length ? Math.max(...said.map(r => r.tier)) : -1, dups: said.some(r => r.dup > 1) };
  s.settled = false; s.settleAt = now + revealMs(new Set(said.map(r => r.name)).size);   // one beat per answer, however many said it
  s.phase = 'reveal'; s.round++; s.deadline = s.settleAt + TIMES.after;
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'answer' && twAct(s, pid, a, !!s.answers[pid], now)) return s;
  if (s.phase === 'answer' && a.type === 'keep' && s.answers[pid] && !s.final[pid]) { s.final[pid] = true; return allIn(s, now); }
  if (s.phase !== 'answer' || a.type !== 'answer' || s.final[pid] || twFrozen(s, pid, now)) return s;
  const text = String(a.text || '').slice(0, 40).trim(); if (!text) return s;
  const hit = lookup(s.order[s.i], text), was = s.answers[pid];
  if (was) {   // the second dig: it counts instead, or there is nothing left. The same answer again is not a dig.
    if (hit?.name === was.name) { s.miss[pid] = { text: show(was.name), same: true, n: (s.miss[pid]?.n || 0) + 1 }; return s; }
    delete s.miss[pid]; s.final[pid] = true;
    if (hit) s.answers[pid] = { name: hit.name, tier: hit.tier, again: was.name }; else { delete s.answers[pid]; s.lost[pid] = { had: was.name, text: isRude(text) ? '' : text }; }
    return allIn(s, now);
  }
  if (!hit) { s.miss[pid] = { text: isRude(text) ? '' : text, n: (s.miss[pid]?.n || 0) + 1 }; return s; }
  twDone(s, pid); s.answers[pid] = { name: hit.name, tier: hit.tier }; delete s.miss[pid];
  if (hit.tier >= TOP) s.final[pid] = true;   // already at the gems: nothing deeper to dig for
  else s.deadline = Math.min(Math.max(s.deadline, now + TIMES.think), Math.max(s.most || 0, s.deadline));
  return allIn(s, now);
}
function allIn(s, now) { if (s.players.every(p => s.final[p.pid])) reveal(s, now); return s; }
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'answer') reveal(s, now);
  else if (s.phase === 'reveal') { if (s.i + 1 >= s.order.length) { s.phase = 'over'; s.round++; s.deadline = 0; } else ask(s, now); }
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'reveal' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const prompt = s => PROMPTS[s.order[s.i]];
const rot = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];

export function narration(s) {
  if (s.phase === 'answer') return `${s.i === 0 ? 'Welcome to Deep Cut! The obvious answer scores ten. An answer nobody else would think of scores a hundred.' : twSayAsk(s) || rot(['Next one.', 'Dig deep.', 'Think of the one nobody says.', 'Here is another.'], s.i)} ${prompt(s).q}.`;
  if (s.phase === 'reveal') {
    if (!s.settled) return '';
    const top = s.result.top;
    const line = top < 0 ? 'Nobody had an answer!' : top >= TOP ? rot(['A deep cut! Where did that come from?', 'Now that is a deep cut.'], s.i) : top >= TOP - 1 ? rot(['Very rare. Nicely done.', 'Almost nobody says that one.'], s.i) : top >= RARE ? rot(['A rare one in there.', 'Somebody dug a little.'], s.i) : rot(['All the obvious ones.', 'Nobody dug very deep that time.', 'Safe answers all round.'], s.i);
    return `${line}${s.result.dups ? ' Great minds think alike. Half points for the copycats.' : ''} ${twSayReveal(s)}`.trim();
  }
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'answer') return s.i === 0 ? { sound: 'fanfare', wait: 1500, title: 'Deep Cut', sub: 'The rarer the answer, the better' } : s.tw?.double ? { sound: 'twist', wait: 700 } : { sound: 'whoosh', wait: 300 };
  if (s.phase === 'reveal') return s.settled ? { sound: s.result.top >= TOP - 1 ? 'win' : s.result.top >= RARE ? 'points' : 'pop', wait: 200, react: s.result.top >= TOP - 1 ? 'cheer' : null, fx: s.result.top >= TOP ? 'gold' : null } : { sound: 'drumroll', wait: Math.max(0, s.settleAt - Date.now() - 400) };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'answer' || !v._pool) return null;
  if (v.deciding) {   // the shallower it is, the more a bot fancies another go; about one second dig in four is not on the list
    if (rnd() > 0.35) return null;
    if (rnd() > [0.6, 0.35, 0.12, 0.03][v.tier]) return { type: 'keep' };
    const deeper = v._pool.slice(1).flat(), miss = rnd() < 0.25 - skill(v) / 2 ? wrong('DEEP', v.q, rnd, []) : null;
    return { type: 'answer', text: miss || deeper[Math.floor(rnd() * deeper.length)] };
  }
  if (v.answered) return null;
  const t = twBot(v.tw, rnd); if (t) return t;
  if (v.tw?.frozenMs > 0 || rnd() > 0.35) return null;
  const miss = rnd() < 0.12 - skill(v) / 2 ? wrong('DEEP', v.q, rnd, v.miss ? [v.miss.text] : []) : null;   // a bot gets it wrong now and then
  if (miss) return { type: 'answer', text: miss };
  const tier = v._pool[Math.min(v._pool.length - 1, Math.floor(rnd() * rnd() * v._pool.length))];   // mostly the obvious ones
  return { type: 'answer', text: tier[Math.floor(rnd() * tier.length)] };
}

export function tvView(s, now = Date.now()) {
  const held = s.phase === 'reveal' && !s.settled;
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s, held ? s.result.before : s.scores) };
  if (s.phase === 'over') return v;
  v.q = prompt(s).q; v.tw = twTv(s, now);
  if (s.phase === 'answer') v.players = s.players.map(p => ({ name: p.name, done: !!s.final[p.pid], deciding: !!s.answers[p.pid] && !s.final[p.pid] }));
  if (s.phase === 'reveal') {
    v.settled = !!s.settled; v.settleAt = s.settleAt;
    // One row per answer with everyone who said it (review 8 Dec: at 20 players a row per player made 16 rows that
    // shrank the whole screen and took 15 s; the same answer came up again and again).
    const by = new Map();
    s.result.rows.filter(r => r.name).forEach(r => { const g = by.get(r.name) || { names: [], r }; g.names.push(nameOf(s, r.pid)); by.set(r.name, g); });
    v.rows = [...by.values()].sort((a, b) => a.r.tier - b.r.tier || b.names.length - a.names.length).map(({ names, r }) => ({ who: names.length > 4 ? `${names.slice(0, 3).join(', ')} +${names.length - 3}` : names.join(', '), answer: show(r.name), tier: r.tier, label: TIERS[r.tier], base: r.dup > 1 ? Math.floor(POINTS[r.tier] / 2) : POINTS[r.tier], pts: r.pts, dup: r.dup }));
    v.missed = s.result.rows.filter(r => !r.name && !r.lost).map(r => nameOf(s, r.pid));
    v.lost = s.result.rows.filter(r => r.lost).map(r => ({ name: nameOf(s, r.pid), had: show(r.lost.had), text: r.lost.text }));
    // The room's most common answer (review pick #26, 19 Dec), or the obvious one nobody said.
    const most = [...by.values()].sort((a, b) => b.names.length - a.names.length)[0], obvious = prompt(s).t[0]?.[0]?.split('|')[0];
    v.common = most && most.names.length >= 2 ? { text: show(most.r.name), n: most.names.length } : obvious && ![...by.keys()].includes(obvious) ? { text: show(obvious), none: true } : null;
    const deep = INDEX[s.order[s.i]].filter(x => x.tier === TOP), step = Math.max(1, Math.floor(deep.length / 3)); v.deep = [0, 1, 2].map(k => deep[(s.i * 7 + k * step) % deep.length]).filter((x, k, arr) => x && arr.indexOf(x) === k).map(x => show(x.name));
  }
  return v;
}
export function phoneView(s, pid, now = Date.now()) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const held = s.phase === 'reveal' && !s.settled;
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, score: held ? s.result.before[pid] : s.scores[pid] };
  if (s.phase === 'over') { const r = ranking(s); v.place = r.filter(x => x.score > s.scores[pid]).length + 1; v.winner = r[0].name; v.tied = v.place === 1 && topNames(r).length > 1; v.winLine = winnerLine(r); return v; }
  v.q = prompt(s).q;
  if (s.phase === 'answer') {
    v.answered = !!s.final[pid]; v.mine = s.answers[pid] ? show(s.answers[pid].name) : null; v.lost = s.lost[pid] ? { had: show(s.lost[pid].had) } : null;
    if (s.answers[pid]) { const t = s.answers[pid].tier; v.deciding = !s.final[pid]; v.tier = t; v.label = TIERS[t]; v.worth = POINTS[t]; }   // on this phone only: the TV and the rest wait for the reveal
    v.miss = s.miss[pid] || null; v.tw = twPhone(s, pid, now, !!s.answers[pid] || v.answered);
    if (String(pid).startsWith('bot-')) v._pool = prompt(s).t.filter(l => l.length).map(l => l.map(e => e.split('|')[0]));
  }
  if (s.phase === 'reveal') { v.settled = !!s.settled; if (s.settled) { const r = s.result.rows.find(x => x.pid === pid); v.mine = r.name ? show(r.name) : null; v.lost = r.lost ? { had: show(r.lost.had) } : null; v.tier = r.tier; v.label = r.tier >= 0 ? TIERS[r.tier] : ''; v.pts = r.pts; v.dup = r.dup; v.tw = twPhone(s, pid, now, true); } }
  return v;
}

// ---------- drawing the screens ----------
const HUES = ['#9bbf6a', '#c98a4b', '#e8d9b0', '#b9a37a', '#5fd4ff'];
const strata = `<div class="dcscale">${TIERS.map((t, i) => `<span style="--c:${HUES[i]}"><i>${FINDS[i]}</i><b>${t}</b>${gems(i)}</span>`).join('')}</div>`;
// The dig: a slice of ground with a shaft for every player, as deep as their score. `was` remembers how deep each
// character stood at the last draw, so a new depth is shown as a drop and a plain redraw leaves them still.
const was = {};
function dig(v) {
  // The ground shown is as deep as it needs to be: at least 300 points, and always some way below the deepest digger.
  const top = Math.max(0, ...v.scores.map(p => p.score)), max = Math.min(v.of * 100 + 100, Math.max(300, Math.ceil((top * 1.35) / 100) * 100)), pct = n => Math.max(0, Math.min(100, (n / max) * 100)), n = v.scores.length;
  const order = [...v.scores].sort((a, b) => a.name.localeCompare(b.name));
  const marks = Array.from({ length: Math.floor(max / 100) }, (_, k) => `<span class="dcmark" style="top:${pct((k + 1) * 100)}%"></span>`).join('');
  const shafts = order.map((p, k) => { const to = pct(p.score), from = was[p.name] ?? 0; return `<div class="dcshaft" style="left:${((k + 0.5) / n) * 100}%;--w:${Math.min(13, 72 / n)}%"><div class="dchole" data-to="${to}" style="height:${from}%"></div><div class="dcman" data-to="${to}" data-name="${esc(p.name)}" style="top:${from}%"><i data-face="${esc(p.name)}"></i><small>${esc(p.name)}</small><b>${p.score}</b></div></div>`; }).join('');
  return `<div class="dcdig ${n > 8 ? 'dccrowd' : ''}"><div class="dcsky"><span>⛏️ The dig</span></div><div class="dcground">${marks}${shafts}</div></div>`;
}
function settleDig(el) {
  const men = el.querySelectorAll('.dcman, .dchole'); if (!men.length) return;
  void el.offsetWidth;   // the starting depth is drawn first, then they sink to the new one
  men.forEach(m => { const to = m.dataset.to + '%'; if (m.classList.contains('dchole')) m.style.height = to; else { m.style.top = to; was[m.dataset.name] = +m.dataset.to; } });
}
let rkey = '', rat = 0, rtimers = [];
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'over') { for (const k of Object.keys(was)) delete was[k]; h = `<h2 class="win">${esc(winnerLine(v.scores, undefined, n => `${n} dug deepest!`))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`; }   // the shared end screen draws the podium (review 8 Dec: this one sat hidden under it and crowned one of a tie)
  else if (v.phase === 'answer') {
    if (v.n === 1) for (const k of Object.keys(was)) delete was[k];
    h = `<div class="dcsplit"><div class="dcmain"><p class="cat">Dig ${v.n} of ${v.of} <span class="clock small ${v.left <= 8 ? 'hurry' : ''}">${v.left}</span></p><h2 class="dcq">${esc(v.q)}</h2>
      <p class="dclead">Rarer answers dig deeper. Your phone shows how deep you got: keep it, or dig again and risk it.</p>${strata}${twTvHtml(v.tw, false)}
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : p.deciding ? ' ⛏️' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Show the answers</button></div>${dig(v)}</div>`;
  } else {
    // Answers come up one at a time, the most obvious first. A redraw part-way through carries on from where it is.
    const key = 'r' + v.n, first = key !== rkey; if (first) { rkey = key; rat = Date.now(); rtimers.forEach(clearTimeout); rtimers = []; }
    const el0 = Date.now() - rat;
    const rows = v.rows.map((r, i) => `<div class="dcrow ${r.tier >= TOP - 1 ? 'deep' : ''}" style="--c:${HUES[r.tier]};animation-delay:${1200 + i * 900 - el0}ms"><i class="dcfind">${FINDS[r.tier]}</i><span class="dcwho">${esc(r.who)}</span><b class="dcans ${r.answer.length > 7 ? 'long' : ''}">${esc(r.answer)}</b><em class="dctier">${esc(r.label)} ${gems(r.tier)}${r.dup > 1 ? `<span class="dcsaid"> · ${r.dup} said it: half</span>` : ''}</em><strong>+${r.base}${r.dup > 1 ? '<small> each</small>' : ''}</strong></div>`).join('');
    h = `<div class="dcsplit"><div class="dcmain"><p class="cat">Dig ${v.n} of ${v.of}</p><h2 class="dcq small">${esc(v.q)}</h2><div class="dcrows ${v.rows.length > 7 ? 'many' : ''}">${rows || '<p class="say center">Nobody had an answer.</p>'}</div>
      ${v.lost.length ? `<p class="dclost" style="animation-delay:${1200 + v.rows.length * 900 - el0}ms">⛏️ Dug again and hit nothing: ${v.lost.slice(0, 4).map(x => `<b>${esc(x.name)}</b> (had ${esc(x.had)})`).join(', ')}${v.lost.length > 4 ? ` +${v.lost.length - 4}` : ''}</p>` : ''}${v.missed.length ? `<p class="muted center">No answer: ${v.missed.map(esc).join(', ')}</p>` : ''}${v.settled ? `${twTvHtml(v.tw, true)}${v.common ? `<p class="dccommon">${v.common.none ? `🙈 Nobody said <b>${esc(v.common.text)}</b>!` : `👥 ${v.common.n} of you said <b>${esc(v.common.text)}</b>`}</p>` : ''}<p class="dcdeep">💎 Gems we would have taken: <b>${v.deep.map(esc).join(', ')}</b></p>` : ''}<button class="btn ghost" data-host="next">${v.n >= v.of ? 'Finish' : 'Next dig'}</button></div>${dig(v)}</div>`;
    if (first) import('../sfx.js').then(m => { v.rows.forEach((r, i) => rtimers.push(setTimeout(() => m.play(r.tier >= TOP - 1 ? 'win' : r.tier >= RARE ? 'points' : 'pop'), 1200 + i * 900))); }).catch(() => {});
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel dc">${h}</div>${scores}</div>`;
  settleDig(el);
}

let typed = { key: '', text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winLine || `${v.winner} wins`)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'reveal') {
    el.innerHTML = !v.settled ? '<h2>Watch the TV…</h2><p class="say">Here come the answers.</p>'
      : `<p class="muted">${esc(v.q)}</p><h2 class="${v.tier >= RARE ? 'win' : ''}">${v.mine ? esc(v.mine) : v.lost ? 'You hit nothing' : 'No answer'}</h2>${v.lost ? `<p class="say">Your second dig was not on our list, so ${esc(v.lost.had)} is gone too.</p>` : ''}${v.mine ? `<p class="say"><span class="dcbig">${FINDS[v.tier]}</span><br>You dug down to <b style="color:${HUES[v.tier]}">${esc(v.label)}</b> ${gems(v.tier)}<br><small>${SAYS[v.tier]}${v.dup > 1 ? ' Someone else said it too: half.' : ''}</small></p>` : ''}${(v.tw?.mine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<p class="muted">${v.pts >= 0 ? '+' : ''}${v.pts} this dig · ${v.score.toLocaleString()} in all</p>`;
    return;
  }
  const depth = () => `<p class="say dcmine"><span class="dcbig">${FINDS[v.tier]}</span> <b style="color:${HUES[v.tier]}">${esc(v.label)}</b> ${gems(v.tier)} <b>${v.worth} points</b></p>`;
  if (v.answered) { el.innerHTML = `<p class="muted">${esc(v.q)}</p>${v.lost ? `<h2 class="lose">Not on our list!</h2><p class="say">You dug again and hit nothing. ${esc(v.lost.had)} is gone too.</p>` : `<h2>Locked in: ${esc(v.mine)}</h2>${depth()}<p class="muted">Half if somebody else said it too.</p>`}`; return; }
  if (v.deciding) {
    const k = 'd' + v.n; if (typed.key !== k) typed = { key: k, text: '' };
    el.innerHTML = `<p class="muted">${esc(v.q)}</p><h2>${esc(v.mine)}</h2>${depth()}<button class="btn" id="dckeep">Keep ${esc(v.mine)}</button>
      <div class="dcagain"><p><b>Or dig again.</b> A new answer on our list counts instead. If it is not on the list, you score nothing.</p><form id="dcf"><input id="dci" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="A rarer answer" value="${esc(typed.text)}"><button class="btn ghost">Dig again</button></form>${v.miss?.same ? `<p class="lose">You already have ${esc(v.miss.text)}. Try a different one.</p>` : ''}</div>`;
    const i2 = el.querySelector('#dci'); i2.oninput = () => (typed.text = i2.value);
    el.querySelector('#dckeep').onclick = e => { e.target.disabled = true; send({ type: 'keep' }); };
    el.querySelector('#dcf').onsubmit = e => { e.preventDefault(); const t = i2.value.trim(); if (t) { typed.text = ''; send({ type: 'answer', text: t }); } };
    return;
  }
  const key = 'q' + v.n; if (typed.key !== key) typed = { key, text: '' };
  const iced = twFrozenLeft(v.tw) > 0;
  el.innerHTML = `<p class="muted">Dig ${v.n} of ${v.of} · one answer, the rarer the deeper</p><h2 class="dcpq">${esc(v.q)}</h2>${twPhoneHtml(v.tw)}
    <form id="dcf"><input id="dci" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type your answer" value="${esc(typed.text)}" ${iced ? 'disabled' : ''}><button class="btn" ${iced ? 'disabled' : ''}>Lock it in</button></form>
    ${v.miss ? `<p class="lose">${v.miss.text ? `"${esc(v.miss.text)}" is not on our list.` : 'That is not on our list.'} Try another.</p>` : '<p class="muted small">It has to be on our list. Spelling does not need to be perfect.</p>'}`;
  const f = el.querySelector('#dcf'), inp = el.querySelector('#dci');
  inp.oninput = () => (typed.text = inp.value);
  if (!iced && document.activeElement !== inp) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch {} }
  f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t) { typed.text = ''; send({ type: 'answer', text: t }); } };
  twBind(el, send, () => renderPhone(v, el, send));
}

// The bar at the top of the phone (DESIGN rule 7).
export function phoneHelp(v) {
  if (v.phase === 'answer') return v.answered ? { wait: true } : v.deciding ? { now: 'Keep it, or dig again.' } : { now: 'Type one answer. The rarer it is, the deeper it digs.' };
  return v.phase === 'reveal' ? { wait: true } : null;
}

// The highlight reel (js/reel.js): the answer most players shared, then the deepest finds, one per player while there is a choice.
export function reelPicks(s) {
  const all = s.reel || [], same = all.filter(x => x.same).sort((a, b) => b.same.length - a.same.length)[0], out = [];
  for (const x of all.filter(x => !x.same).sort((a, b) => b.tier - a.tier)) if (out.length < 2 && !out.some(o => o.pid === x.pid)) out.push(x);
  return [same, ...out.reverse()].filter(Boolean);
}
export function reel(s) {
  const k = reelPicks(s);
  return k.map((x, i) => x.same ? quote({ kick: 'Not a deep cut', ask: PROMPTS[x.p].q, text: show(x.name), mid: `${x.same.length} players said it`, crowd: x.same.map(p => nameOf(s, p)), mood: 'sad', foot: 'Half points each' })
    : quote({ kick: i === k.length - 1 ? 'The deepest cut of the game' : 'Way down deep', ask: PROMPTS[x.p].q, text: show(x.name), by: [nameOf(s, x.pid)], byLine: 'Dug up by', foot: `Down among the ${TIERS[x.tier].toLowerCase()}`, end: 'cheer' }));
}
