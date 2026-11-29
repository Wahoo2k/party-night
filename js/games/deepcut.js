// Deep Cut: the TV names a category ("Name a bird"). Everyone types one answer. The answer has to be on the list,
// and the fewer people who would think of it, the more it scores: 10 for the one everybody says, 100 for a deep
// cut. Two players with the same answer split it. (A rarest-answer game, with our own name, lists and look.)
import { esc } from '../ui.js';
import { isRude } from '../names.js';
import { PROMPTS, TIERS, POINTS } from './deepcut-bank.js';
import { twInit, twRound, twAct, twFrozen, twSettle, twSayAsk, twSayReveal, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, twFrozenLeft } from '../twists.js';

export const meta = {
  id: 'deepcut',
  name: 'Deep Cut',
  min: 2,
  max: 20,
  blurb: 'Name something in the category. The fewer people who would say it, the more you score.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

export const TIMES = { answer: 30000, after: 8000 };
export const revealMs = n => 1200 + n * 900 + 1200;
const RARE = 3;   // "Rare" or better counts as right for the twists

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
  return lists.flatMap((list, tier) => list.map(entry => { const names = entry.split('|'); return { name: names[0], tier, keys: [...new Set(names.flatMap(n => [norm(n), single(norm(n))]))] }; }));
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
  const rounds = opts.short ? 5 : 7, used = new Set(prev?.used || []);
  let pool = PROMPTS.map((_, i) => i).filter(i => !used.has(i)); if (pool.length < rounds) { used.clear(); pool = PROMPTS.map((_, i) => i); }
  const order = shuffle(pool, rnd).slice(0, rounds);
  const s = {
    game: 'deepcut', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0, order, i: -1, used: [...used, ...order],
    scores: Object.fromEntries(players.map(p => [p.pid, 0])), answers: {}, miss: {}, result: null, settled: false, settleAt: 0, phase: 'answer', deadline: 0,
  };
  twInit(s, opts, rnd, rounds, 20);
  ask(s, Date.now() + 2500);
  return s;
}
function ask(s, now) { s.i++; s.answers = {}; s.miss = {}; s.result = null; s.settled = false; s.phase = 'answer'; s.round++; s.deadline = now + TIMES.answer; twRound(s, s.i + 1, now); }
function reveal(s, now) {
  const before = { ...s.scores }, count = {};
  Object.values(s.answers).forEach(a => (count[a.name] = (count[a.name] || 0) + 1));
  const rows = s.players.map(({ pid }) => { const a = s.answers[pid]; if (!a) return { pid, name: null, tier: -1, pts: 0, dup: 0 }; const dup = count[a.name]; return { pid, name: a.name, tier: a.tier, dup, pts: dup > 1 ? Math.floor(POINTS[a.tier] / 2) : POINTS[a.tier] }; });
  rows.forEach(r => (s.scores[r.pid] += r.pts));
  const extra = twSettle(s, Object.fromEntries(rows.map(r => [r.pid, { right: r.tier >= RARE && r.dup < 2, pts: r.pts }])));
  rows.forEach(r => (r.pts += extra[r.pid]));
  const said = rows.filter(r => r.name);
  s.result = { before, rows, top: said.length ? Math.max(...said.map(r => r.tier)) : -1, dups: said.some(r => r.dup > 1) };
  s.settled = false; s.settleAt = now + revealMs(said.length);
  s.phase = 'reveal'; s.round++; s.deadline = s.settleAt + TIMES.after;
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'answer' && twAct(s, pid, a, !!s.answers[pid])) return s;
  if (s.phase !== 'answer' || a.type !== 'answer' || s.answers[pid] || twFrozen(s, pid, now)) return s;
  const text = String(a.text || '').slice(0, 40).trim(); if (!text) return s;
  const hit = lookup(s.order[s.i], text);
  if (!hit) { s.miss[pid] = { text: isRude(text) ? '' : text, n: (s.miss[pid]?.n || 0) + 1 }; return s; }
  s.answers[pid] = { name: hit.name, tier: hit.tier }; delete s.miss[pid];
  if (s.players.every(p => s.answers[p.pid])) reveal(s, now);
  return s;
}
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
    const line = top < 0 ? 'Nobody had an answer!' : top >= 5 ? rot(['A deep cut! Where did that come from?', 'Now that is a deep cut.'], s.i) : top >= 4 ? rot(['Very rare. Nicely done.', 'Almost nobody says that one.'], s.i) : top >= RARE ? rot(['A rare one in there.', 'Somebody dug a little.'], s.i) : rot(['All the obvious ones.', 'Nobody dug very deep that time.', 'Safe answers all round.'], s.i);
    return `${line}${s.result.dups ? ' Great minds think alike. Half points for the copycats.' : ''} ${twSayReveal(s)}`.trim();
  }
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'answer') return s.i === 0 ? { sound: 'fanfare', wait: 1500, title: 'Deep Cut', sub: 'The rarer the answer, the better' } : s.tw?.double ? { sound: 'twist', wait: 700 } : { sound: 'whoosh', wait: 300 };
  if (s.phase === 'reveal') return s.settled ? { sound: s.result.top >= 4 ? 'win' : s.result.top >= RARE ? 'points' : 'pop', wait: 200, react: s.result.top >= 4 ? 'cheer' : null, fx: s.result.top >= 5 ? 'gold' : null } : { sound: 'drumroll', wait: Math.max(0, s.settleAt - Date.now() - 400) };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: `${ranking(s)[0].name} wins`, tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'answer' || v.answered || !v._pool) return null;
  const t = twBot(v.tw, rnd); if (t) return t;
  if (v.tw?.frozenMs > 0 || rnd() > 0.35) return null;
  if (rnd() < 0.12) return { type: 'answer', text: 'banana phone' };   // a bot gets it wrong now and then
  const tier = v._pool[Math.min(v._pool.length - 1, Math.floor(rnd() * rnd() * v._pool.length))];   // mostly the obvious ones
  return { type: 'answer', text: tier[Math.floor(rnd() * tier.length)] };
}

export function tvView(s, now = Date.now()) {
  const held = s.phase === 'reveal' && !s.settled;
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s, held ? s.result.before : s.scores) };
  if (s.phase === 'over') return v;
  v.q = prompt(s).q; v.tw = twTv(s, now);
  if (s.phase === 'answer') v.players = s.players.map(p => ({ name: p.name, done: !!s.answers[p.pid] }));
  if (s.phase === 'reveal') {
    v.settled = !!s.settled; v.settleAt = s.settleAt;
    v.rows = s.result.rows.filter(r => r.name).sort((a, b) => a.tier - b.tier || b.dup - a.dup).map(r => ({ who: nameOf(s, r.pid), answer: show(r.name), tier: r.tier, label: TIERS[r.tier], base: r.dup > 1 ? Math.floor(POINTS[r.tier] / 2) : POINTS[r.tier], pts: r.pts, dup: r.dup }));
    v.missed = s.result.rows.filter(r => !r.name).map(r => nameOf(s, r.pid));
    const deep = INDEX[s.order[s.i]].filter(x => x.tier === 5), step = Math.max(1, Math.floor(deep.length / 3)); v.deep = [0, 1, 2].map(k => deep[(s.i * 7 + k * step) % deep.length]).filter((x, k, arr) => x && arr.indexOf(x) === k).map(x => show(x.name));
  }
  return v;
}
export function phoneView(s, pid, now = Date.now()) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const held = s.phase === 'reveal' && !s.settled;
  const v = { phase: s.phase, n: s.i + 1, of: s.order.length, score: held ? s.result.before[pid] : s.scores[pid] };
  if (s.phase === 'over') { const r = ranking(s); v.place = r.findIndex(x => x.pid === pid) + 1; v.winner = r[0].name; return v; }
  v.q = prompt(s).q;
  if (s.phase === 'answer') {
    v.answered = !!s.answers[pid]; v.mine = s.answers[pid] ? show(s.answers[pid].name) : null; v.miss = s.miss[pid] || null; v.tw = twPhone(s, pid, now, v.answered);
    if (String(pid).startsWith('bot-')) v._pool = prompt(s).t.filter(l => l.length).map(l => l.map(e => e.split('|')[0]));
  }
  if (s.phase === 'reveal') { v.settled = !!s.settled; if (s.settled) { const r = s.result.rows.find(x => x.pid === pid); v.mine = r.name ? show(r.name) : null; v.tier = r.tier; v.label = r.tier >= 0 ? TIERS[r.tier] : ''; v.pts = r.pts; v.dup = r.dup; v.tw = twPhone(s, pid, now, true); } }
  return v;
}

// ---------- drawing the screens ----------
const HUES = ['#8a8fb8', '#4cc9f0', '#3ddc97', '#ffd60a', '#ff9a2e', '#ff5d73'];
const scale = `<div class="dcscale">${TIERS.map((t, i) => `<span style="--c:${HUES[i]}"><b>${POINTS[i]}</b>${t}</span>`).join('')}</div>`;
let rkey = '', rat = 0, rtimers = [];
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0].name)} wins!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else if (v.phase === 'answer') h = `<p class="cat">Round ${v.n} of ${v.of} <span class="clock small ${v.left <= 8 ? 'hurry' : ''}">${v.left}</span></p><h2 class="dcq">${esc(v.q)}</h2>
      <p class="dclead">The answer everybody gives scores 10. A deep cut scores 100. Same answer as someone else: half.</p>${scale}${twTvHtml(v.tw, false)}
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Show the answers</button>`;
  else {
    // Answers come up one at a time, the most obvious first. A redraw part-way through carries on from where it is.
    const key = 'r' + v.n, first = key !== rkey; if (first) { rkey = key; rat = Date.now(); rtimers.forEach(clearTimeout); rtimers = []; }
    const el0 = Date.now() - rat;
    const rows = v.rows.map((r, i) => `<div class="dcrow ${r.tier >= 4 ? 'deep' : ''}" style="--c:${HUES[r.tier]};animation-delay:${1200 + i * 900 - el0}ms"><span class="dcwho">${esc(r.who)}</span><b class="dcans">${esc(r.answer)}</b><em class="dctier">${esc(r.label)}${r.dup > 1 ? ` · ${r.dup} said it: half` : ''}</em><strong>${v.settled ? (r.pts >= 0 ? '+' : '') + r.pts : '+' + r.base}</strong></div>`).join('');
    h = `<p class="cat">Round ${v.n} of ${v.of}</p><h2 class="dcq small">${esc(v.q)}</h2><div class="dcrows n${Math.min(10, v.rows.length)}">${rows || '<p class="say center">Nobody had an answer.</p>'}</div>
      ${v.missed.length ? `<p class="muted center">No answer: ${v.missed.map(esc).join(', ')}</p>` : ''}${v.settled ? `${twTvHtml(v.tw, true)}<p class="dcdeep">Deep cuts we would have taken: <b>${v.deep.map(esc).join(', ')}</b></p>` : ''}<button class="btn ghost" data-host="next">${v.n >= v.of ? 'Finish' : 'Next category'}</button>`;
    if (first) import('../sfx.js').then(m => { v.rows.forEach((r, i) => rtimers.push(setTimeout(() => m.play(r.tier >= 4 ? 'win' : r.tier >= 3 ? 'points' : 'pop'), 1200 + i * 900))); }).catch(() => {});
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel dc">${h}</div>${scores}</div>`;
}

let typed = { key: '', text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'You won! 🏆' : `${esc(v.winner)} wins`}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'reveal') {
    el.innerHTML = !v.settled ? '<h2>Watch the TV…</h2><p class="say">Here come the answers.</p>'
      : `<p class="muted">${esc(v.q)}</p><h2 class="${v.tier >= 3 ? 'win' : ''}">${v.mine ? esc(v.mine) : 'No answer'}</h2>${v.mine ? `<p class="say"><b style="color:${HUES[v.tier]}">${esc(v.label)}</b>${v.dup > 1 ? ' · someone else said it too: half' : ''}</p>` : ''}${(v.tw?.mine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<p class="muted">${v.pts >= 0 ? '+' : ''}${v.pts} this round · ${v.score.toLocaleString()} points</p>`;
    return;
  }
  if (v.answered) { el.innerHTML = `<p class="muted">${esc(v.q)}</p><h2>Locked in: ${esc(v.mine)}</h2>${twPhoneHtml(v.tw)}<p class="say">How rare is it? Watch the TV.</p>`; return; }
  const key = 'q' + v.n; if (typed.key !== key) typed = { key, text: '' };
  const iced = twFrozenLeft(v.tw) > 0;
  el.innerHTML = `<p class="muted">Round ${v.n} of ${v.of} · one answer, the rarer the better</p><h2 class="dcpq">${esc(v.q)}</h2>${twPhoneHtml(v.tw)}
    <form id="dcf"><input id="dci" maxlength="40" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type your answer" value="${esc(typed.text)}" ${iced ? 'disabled' : ''}><button class="btn" ${iced ? 'disabled' : ''}>Lock it in</button></form>
    ${v.miss ? `<p class="lose">${v.miss.text ? `"${esc(v.miss.text)}" is not on our list.` : 'That is not on our list.'} Try another.</p>` : '<p class="muted small">It has to be on our list. Spelling does not need to be perfect.</p>'}`;
  const f = el.querySelector('#dcf'), inp = el.querySelector('#dci');
  inp.oninput = () => (typed.text = inp.value);
  if (!iced && document.activeElement !== inp) { try { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } catch {} }
  f.onsubmit = e => { e.preventDefault(); const t = inp.value.trim(); if (t) { typed.text = ''; send({ type: 'answer', text: t }); } };
  twBind(el, send, () => renderPhone(v, el, send));
}
