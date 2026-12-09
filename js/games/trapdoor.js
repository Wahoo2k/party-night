// Cold Feet (5 Dec): a question with four answers, each on an ice floe. Everyone sends ten penguins out onto the
// floes on their phone, all at once. Then the wrong floes crack one at a time and their penguins go for a swim.
// Penguins left on the right answer score, times the spread bonus. Nobody waits: everyone plays every question.
// 8 Dec (Tom, C029): ice floes and penguins in place of trapdoors and coins, and the spread bonus in place of "leave
// one door empty": everything on one floe ×3, on two ×2, on three or four ×1. (Penguins are `coins`, floes are doors in
// the code.)
import { esc } from '../ui.js';
import { L1, L2, L3, usOk } from './ladder-bank.js';
import { audPick, audMark, audQuiz, audQuizLine, audCount } from './aud.js';
import { winnerLine } from './say.js';

export const meta = {
  id: 'trapdoor',
  name: 'Cold Feet',
  min: 1,
  max: 16,
  blurb: 'Send your penguins out onto four ice floes. The wrong ones crack.',
  walk: [
    { text: 'Cold Feet. Every question has four answers, each one on an ice floe.' },
    { phase: 'place', text: 'Send your ten penguins out onto the floes on your phone. Sure? Put them all on one, for triple points. Not sure? Spread them out, for less.' },
    { phase: 'drop', text: 'Then the wrong floes crack, one at a time, and every penguin on them goes for a swim. Penguins on the right answer score.' },
  ],
};
export const REV = '2026-12-08-floes';   // no empty floe needed; the spread bonus
export const COINS = 10, PER_COIN = 100, FINAL = 2;
// The spread bonus (C029): by how many floes your penguins stand on.
export const SPREAD = [0, 3, 2, 1, 1];
export const spread = b => SPREAD[(b || []).filter(n => n > 0).length] || 0;
export const TIMES = { place: 30000, step: 1700, land: 2200, after: 4500 };
// The questions: [question, right answer, three wrong]. Borrowed from the Top Floor bank, easier levels only.
const POOL = [...L1.map(q => [q, 1]), ...L2.map(q => [q, 2]), ...L3.map(q => [q, 3])];
const LEVEL_PLAN = [1, 1, 2, 2, 2, 3, 3, 3];
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Game Show Night's big final (opts.finale): one hard question, and your coins are your bank from the night (one coin
// per $1,000, at least three). Coins on the right door double; the rest fall. What's left is your final bank.
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const fin = opts.finale || null;
  const n = fin ? 1 : opts.short ? 5 : opts.long ? 12 : 8;
  const plan = fin ? [3] : opts.short ? [1, 2, 2, 3, 3] : opts.long ? [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3] : LEVEL_PLAN;
  const used = new Set(prev?.usedTrap || []);
  const qs = [];
  for (const lv of plan.slice(0, n)) {
    const pool = POOL.filter(([q]) => usOk(q, opts.noUS));   // the US-content filter
    const asked = new Set(opts.asked || []);   // asked recently by another game on this bank
    const fresh = pool.filter(([q, l]) => l === lv && !used.has(q[0]) && !asked.has(q[0]) && !qs.some(x => x.q === q[0]));
    const from = fresh.length ? fresh : pool.filter(([q, l]) => l === lv && !qs.some(x => x.q === q[0]));
    const [q] = from[Math.floor(rnd() * from.length)];
    const opts4 = shuffle([q[1], q[2], q[3], q[4]], rnd);
    qs.push({ q: q[0], options: opts4, right: opts4.indexOf(q[1]) });
  }
  const s = {
    game: 'trapdoor', players: players.map(p => ({ pid: p.pid, name: p.name })), qs, n: 0, round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])), usedTrap: [...used, ...qs.map(x => x.q)].slice(-400),
    coins: Object.fromEntries(players.map(p => [p.pid, fin ? Math.max(3, Math.min(99, Math.round(Number(fin.coins?.[p.pid]) || 3))) : COINS])), finale: !!fin,
  };
  ask(s, Date.now());
  return s;
}
const last = s => s.n === s.qs.length - 1;
const coinsOf = (s, pid) => s.coins?.[pid] ?? COINS;
const Q = s => s.qs[s.n];
function ask(s, now) { s.phase = 'place'; s.bets = {}; s.locked = {}; s.result = null; s.step = 0; s.round++; s.deadline = now + TIMES.place; }
// A bet is four whole numbers adding to at most ten. Any floe may be used, all four included.
export function cleanBet(b, total = COINS) {
  if (!Array.isArray(b) || b.length !== 4) return null;
  const x = b.map(n => Math.max(0, Math.min(total, Math.round(Number(n) || 0))));
  if (x.reduce((a, n) => a + n, 0) > total) return null;
  return x;
}
// The wrong doors in the order they drop: the one with the fewest coins first, so the big losses come last.
function dropOrder(s) {
  const q = Q(s), tot = [0, 1, 2, 3].map(i => s.players.reduce((a, p) => a + (s.bets[p.pid]?.[i] || 0), 0));
  return [0, 1, 2, 3].filter(i => i !== q.right).sort((a, b) => tot[a] - tot[b] || a - b);
}
function toDrop(s, now) {
  const q = Q(s), k = s.finale ? 20 : last(s) ? FINAL : 1, gain = {}, mult = {};   // in the finale a surviving coin doubles: $2,000 (no spread bonus there)
  for (const p of s.players) { mult[p.pid] = s.finale ? 1 : spread(s.bets[p.pid]); gain[p.pid] = (s.bets[p.pid]?.[q.right] || 0) * PER_COIN * k * mult[p.pid]; }
  s.result = { order: dropOrder(s), gain, mult, before: { ...s.scores } };
  audMark(s, 't' + s.n, q.right);
  s.phase = 'drop'; s.step = 0; s.round++; s.stepAt = now + TIMES.land; s.deadline = 0;
}
// The drop runs in steps, one door per step (the TV and the sounds follow the step), then the score lands.
function stepDrop(s, now) {
  s.step++;
  if (s.step <= 3) { s.stepAt = now + TIMES.step; if (s.step === 3) s.stepAt = now + TIMES.step + 300; }
  else { for (const [pid, g] of Object.entries(s.result.gain)) s.scores[pid] += g; s.phase = 'result'; s.round++; s.deadline = now + TIMES.after; s.stepAt = 0; }
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'place' && a.type === 'bet' && !s.locked[pid]) {
    const b = cleanBet(a.coins, coinsOf(s, pid)); if (!b) return s;
    s.bets[pid] = b;
    if (a.final) s.locked[pid] = true;
    if (s.players.every(p => s.locked[p.pid])) toDrop(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'place') toDrop(s, now);
  else if (s.phase === 'drop') { while (s.phase === 'drop') stepDrop(s, now); }
  else if (s.phase === 'result') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.n++; ask(s, now); } }
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'drop') { if (now >= s.stepAt) stepDrop(s, now); return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const pick = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];
export function narration(s) {
  if (s.phase === 'place' && s.finale) return 'This is the big final. Your penguins are your bank. One question. Penguins on the right answer double. Everything else gets wet.';
  if (s.phase === 'place') return s.n === 0 ? 'Ten penguins. Four ice floes. All on one floe scores triple. Spread them out, and it scores less.'
    : last(s) ? 'Final question. Every penguin counts double.' : pick(['Next question. Out onto the ice.', 'Here we go. Penguins out.', 'New question, fresh penguins.', 'Where are the penguins going this time?'], s.n);
  if (s.phase === 'drop' && s.step === 0) return pick(['Penguins are out. Let\'s hear some ice crack.', 'No more changes. Brace yourselves.', 'Ice, please.'], s.n);
  if (s.phase === 'result') { const q = Q(s), all = s.players.length, sure = s.players.filter(p => (s.bets[p.pid]?.[q.right] || 0) === COINS).length, none = s.players.filter(p => !(s.bets[p.pid]?.[q.right])).length;
    return sure && sure === all ? 'Everybody went all in, and everybody kept it. Show-offs.' : none === all ? 'Ouch. Every penguin is swimming.' : sure ? pick(['All in, and right. Nerves of steel.', 'Somebody was very sure, and very right.'], s.n) : pick(['The survivors shake off the water.', 'Some penguins made it.', 'That floe held.'], s.n); }
  if (s.phase === 'over') return 'And that is Cold Feet. Mind the ice on your way out.';
  return '';
}
export function cue(s) {
  if (s.phase === 'place' && s.finale) return { sound: 'drumroll', wait: 1600, title: 'The Big Final', sub: 'Bet your bank' };
  if (s.phase === 'place') return s.n === 0 ? { sound: 'fanfare', wait: 1400, title: 'Cold Feet', sub: 'All on one floe: triple' } : last(s) ? { sound: 'drumroll', wait: 1200, title: 'Final question', sub: 'Double penguins' } : { sound: 'join', wait: 500 };
  if (s.phase === 'drop') return { sound: 'coins', wait: 300 };
  if (s.phase === 'result') return { sound: 'safe', wait: 200 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
// One sound per door as it drops, and a ding when the right one is shown.
export function cueEvent(s) {
  if (s.phase !== 'drop' || !s.step) return null;
  const q = Q(s), door = s.result.order[s.step - 1], fell = s.players.reduce((a, p) => a + (s.bets[p.pid]?.[door] || 0), 0);
  return { id: `td${s.n}.${s.step}`, sound: fell ? 'thud' : 'whoosh', react: fell >= COINS ? 'crowd-ooh' : null };
}
// Bots: know the answer about half the time; otherwise they hedge across two or three floes.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'place' || v.locked) return null;
  const c = [0, 0, 0, 0], T = v.total || COINS;
  if (v._r !== undefined && rnd() < 0.5) { c[v._r] = rnd() < 0.6 ? T : Math.ceil(T * 0.7); if (c[v._r] < T) c[(v._r + 1) % 4] = T - c[v._r]; }
  else { const doors = shuffle([0, 1, 2, 3], rnd).slice(0, 2 + Math.floor(rnd() * 2)); let left = T; doors.forEach((d, i) => { const n = i === doors.length - 1 ? left : Math.min(left, 1 + Math.floor(rnd() * (left - 1))); c[d] += n; left -= n; }); }
  return { type: 'bet', coins: c, final: true };
}

export function tvView(s, now = Date.now()) {
  const q = Q(s), v = { phase: s.phase, n: s.n + 1, of: s.qs.length, double: last(s) && !s.finale, finale: s.finale, q: q.q, options: q.options, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'place') v.players = s.players.map(p => ({ name: p.name, done: !!s.locked[p.pid] }));
  if (s.phase === 'drop' || s.phase === 'result') {
    v.right = s.phase === 'result' || s.step >= 3 ? q.right : null;
    v.open = s.result.order.slice(0, s.step);
    v.doors = [0, 1, 2, 3].map(i => ({ total: s.players.reduce((a, p) => a + (s.bets[p.pid]?.[i] || 0), 0), who: s.players.filter(p => s.bets[p.pid]?.[i]).map(p => ({ name: p.name, n: s.bets[p.pid][i] })).sort((a, b) => b.n - a.n) }));
    v.step = s.step;
  }
  if (s.phase === 'result') v.rows = s.players.map(p => ({ name: p.name, kept: s.bets[p.pid]?.[q.right] || 0, gain: s.result.gain[p.pid], mult: s.result.mult?.[p.pid] || 1 })).sort((a, b) => b.gain - a.gain || b.kept - a.kept);
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const q = Q(s), v = { phase: s.phase, n: s.n + 1, of: s.qs.length, double: last(s) && !s.finale, finale: s.finale, total: coinsOf(s, pid), q: q.q, options: q.options, score: s.scores[pid], coins: s.bets[pid] || null, locked: !!s.locked[pid] };
  if (s.phase === 'place' && String(pid).startsWith('bot-')) v._r = q.right;   // bots only; real phones never get it
  if (s.phase === 'drop') { v.open = s.result.order.slice(0, s.step); v.right = s.step >= 3 ? q.right : null; }
  if (s.phase === 'result') { v.right = q.right; v.gain = s.result.gain[pid]; v.kept = s.bets[pid]?.[q.right] || 0; v.mult = s.result.mult?.[pid] || 1; }
  if (s.phase === 'over') { const k = ranking(s), me = s.scores[pid]; v.place = k.filter(x => x.score > me).length + 1; v.tied = k.filter(x => x.score === me).length > 1; v.winner = winnerLine(k); }
  return v;
}
// The audience answers along (one pick each) and keeps its own count.
export function audienceView(s, pid) { const q = Q(s); return s.phase === 'place' || s.phase === 'result' ? audQuiz(s, 't' + s.n, pid, q.q, q.options, s.phase === 'place') : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'place' && a?.type === 'aud' && /^[0-3]$/.test(a.pick)) audPick(s, 't' + s.n, pid, a.pick); }
export function audienceTv(s) { return s.phase === 'result' ? audQuizLine(s, 't' + s.n) : s.phase === 'place' ? `Audience: pick an answer on your phones${audCount(s, 't' + s.n) ? ` (${audCount(s, 't' + s.n)} in)` : ''}` : ''; }

// ---------- renderers ----------
const L = ['A', 'B', 'C', 'D'];
// A penguin, drawn (black back, white front, orange beak): never an emoji (rule 18).
const PENG = '<i class="tdpeng"></i>';
const coinRow = n => `<span class="tdcoins">${PENG.repeat(Math.min(n, 12))}</span>`;
const bonus = m => (m > 1 ? ` ×${m}` : '');
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const head = `<p class="cat">${v.finale ? 'The Big Final · your penguins are your bank · right answer doubles' : `Question ${v.n} of ${v.of}${v.double ? ' · penguins count double' : ''}`}</p><div class="cq tdq">${esc(v.q)}</div>`;
  const doors = (inner, cls = () => '') => `<div class="tddoors">${v.options.map((o, i) => `<div class="tddoor ${cls(i)}"><div class="tdlabel"><b>${L[i]}</b><span>${esc(o)}</span></div><div class="tdpit">${inner(i)}<div class="tdflap l"></div><div class="tdflap r"></div></div></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'place') h = `${head}${doors(() => '<div class="tdempty">?</div>')}<p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}" ${p.done ? `data-pop="t${v.n}-${esc(p.name)}"` : ''}>${esc(p.name)}${p.done ? ' 🔒' : ''}</div>`).join('')}</div><p class="muted">${v.finale ? 'Send your bank out onto the ice on your phone.' : 'Send ten penguins out on your phone. All on one floe ×3 · two floes ×2 · three or four ×1.'}</p><button class="btn ghost" data-host="next">Crack the ice</button>`;
  if (v.phase === 'drop' || v.phase === 'result') {
    const inner = i => `<div class="tdstack"><b>${v.doors[i].total}</b>${coinRow(v.doors[i].total)}<div class="tdwho">${v.doors[i].who.slice(0, 6).map((w, j) => `<i class="sfmini" style="--j:${j}" data-face="${esc(w.name)}" title="${esc(w.name)} · ${w.n}"></i>`).join('')}${v.doors[i].who.length > 6 ? `<small>+${v.doors[i].who.length - 6}</small>` : ''}</div></div>`;
    const cls = i => (v.open.includes(i) ? `open ${v.open[v.open.length - 1] === i && v.phase === 'drop' ? 'now' : ''}` : v.right === i ? 'right' : '');
    h = `${head}${doors(inner, cls)}`;
    if (v.phase === 'result') h += `<div class="tdres">${v.rows.map(r => `<div class="${r.kept ? 'kept' : 'lost'}"><i class="sfmini" data-face="${esc(r.name)}"></i><span>${esc(r.name)}</span><b>${r.kept ? `${r.kept} ${PENG}${bonus(r.mult)} → ${v.finale ? '$' : '+'}${r.gain.toLocaleString()}` : 'all swimming'}</b></div>`).join('')}</div><button class="btn" data-host="next">${v.n < v.of ? 'Next question' : 'Finish'}</button>`;
    else h += `<p class="muted">${v.step === 0 ? 'Penguins are out…' : v.step < 3 ? 'The wrong floes crack…' : 'That floe holds!'}</p><button class="btn ghost" data-host="next">Skip ahead</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel td">${h}</div>${scores}</div>`;
}
// The coins on the phone survive a redraw while the question is the same.
let mine = { key: '', c: [0, 0, 0, 0] };   // (the coins this phone has placed)
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  const key = v.n + v.q, T = v.total || COINS;
  if (mine.key !== key) mine = { key, c: v.coins ? [...v.coins] : [0, 0, 0, 0] };
  const used = mine.c.reduce((a, n) => a + n, 0), left = T - used, floes = mine.c.filter(n => n > 0).length;
  if (v.phase === 'place' && !v.locked) {
    el.innerHTML = `<p class="muted">${v.finale ? 'The Big Final · each penguin is $1,000 · right answer doubles' : `Question ${v.n} of ${v.of}${v.double ? ' · double' : ''}`}</p><p class="tq small">${esc(v.q)}</p>
      <div class="tdbank"><b>${left}</b><span>penguin${left === 1 ? '' : 's'} left<small>${v.finale ? 'Tap an answer to send one out.' : `Tap an answer to send one out. ${used ? `Now on ${floes} floe${floes === 1 ? '' : 's'}: ×${SPREAD[floes]}` : 'All on one floe ×3, two ×2, more ×1.'}`}</small></span></div>
      <div class="tdpicks">${v.options.map((o, i) => `<div class="tdpick ${mine.c[i] ? 'has' : ''}"><button class="tdadd" data-add="${i}" ${left ? '' : 'disabled'}><b>${L[i]}</b> ${esc(o)}</button><span class="tdn">${mine.c[i] ? mine.c[i] + ' ' + PENG : ''}</span><button class="tdminus" data-min="${i}" ${mine.c[i] ? '' : 'disabled'} aria-label="take a coin back">−</button><button class="tdall" data-all="${i}" ${left ? '' : 'disabled'}>All</button></div>`).join('')}</div>
      <button class="btn" id="tdlock" ${used ? '' : 'disabled'}>${left ? `Lock in (${left} penguin${left === 1 ? '' : 's'} stay ashore)` : 'Lock in'}</button>`;
    const upd = () => { send({ type: 'bet', coins: mine.c }); renderPhone(v, el, send); };
    el.querySelectorAll('[data-add]').forEach(b => (b.onclick = () => { mine.c[+b.dataset.add]++; upd(); }));
    el.querySelectorAll('[data-min]').forEach(b => (b.onclick = () => { mine.c[+b.dataset.min]--; upd(); }));
    el.querySelectorAll('[data-all]').forEach(b => (b.onclick = () => { mine.c[+b.dataset.all] += left; upd(); }));
    el.querySelector('#tdlock').onclick = e => { e.target.disabled = true; send({ type: 'bet', coins: mine.c, final: true }); };
    return;
  }
  const c = v.coins || [0, 0, 0, 0];
  const rows = `<div class="tdpicks">${v.options.map((o, i) => `<div class="tdpick ${c[i] ? 'has' : ''} ${v.open?.includes(i) || (v.phase === 'result' && i !== v.right) ? 'fell' : ''} ${v.right === i ? 'right' : ''}"><span class="tdadd"><b>${L[i]}</b> ${esc(o)}</span><span class="tdn">${c[i] ? c[i] + ' ' + PENG : ''}</span></div>`).join('')}</div>`;
  if (v.phase === 'place') { el.innerHTML = `<h2>Locked in 🔒</h2>${rows}<p class="say">Watch the ice on the TV.</p>`; return; }
  if (v.phase === 'drop') { el.innerHTML = `<p class="tq small">${esc(v.q)}</p>${rows}<p class="say">Hold on to something…</p>`; return; }
  if (v.phase === 'result') el.innerHTML = `<h2 class="${v.gain ? 'win' : 'lose'}">${v.gain ? `+${v.gain.toLocaleString()}` : 'All gone!'}</h2><p class="say">${v.kept ? `${v.kept} penguin${v.kept === 1 ? '' : 's'} stayed dry${v.mult > 1 ? `, ×${v.mult} for the spread` : ''}.` : 'Every penguin went for a swim.'}</p>${rows}<p class="muted">${v.score.toLocaleString()} points</p>`;
}

// The Odd Sock (5 Dec): the only player whose penguins all went for a swim.
export function oddOne(s) {
  if (s.phase !== 'result' || s.players.length < 3) return null;
  const lost = s.players.filter(p => !s.result.gain[p.pid]);
  return lost.length === 1 ? { key: 'td' + s.n, name: lost[0].name } : null;
}
