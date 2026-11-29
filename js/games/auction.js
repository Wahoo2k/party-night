// Going Once: everyone gets the same money and builds something for a picky client: a backyard pool, a basketball
// team, an outfit. Lots go under the hammer one at a time; everyone bids in secret and the highest bid takes it.
// At the end the client inspects every build: stars for quality and for giving them what they asked for, stars off
// for junk and for missing the one thing the build cannot do without. Then the room votes a people's choice.
import { esc } from '../ui.js';
import { THEMES } from './auction-bank.js';

export const meta = {
  id: 'auction',
  name: 'Going Once',
  min: 3,
  max: 8,
  blurb: 'Same money for everyone. Bid on the parts, build the best pool, team or outfit for a picky client.',
};

export const START = 1000, STEP = 10, STAR_PTS = 100, VOTE_PTS = 150, CASH_PER_PT = 10, NO_CORE = -3, FLAW = -2, COMBO = 2;
export const TIMES = { brief: 9000, bid: 20000, sold: 5200, lineMs: 1100, hold: 4500, vote: 22000, final: 12000 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const round10 = x => Math.round(x / STEP) * STEP;
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const theme = s => THEMES[s.theme];
// A lot as the game holds it: where it sits in the theme, so nothing secret travels in the state by name.
const lotOf = (s, l) => { const T = theme(s), raw = l.core ? T.core[l.i] : T.lots[l.i]; return { name: raw[0], icon: raw[1], tags: raw[2], q: raw[3], flaw: raw[4] || '', core: !!l.core }; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  let themes = (prev?.themes || []).slice(); if (!themes.length) themes = shuffle(THEMES.map((_, i) => i), rnd);
  const ti = themes.shift(), T = THEMES[ti], n = players.length;
  const cores = shuffle(T.core.map((_, i) => ({ i, core: true })), rnd).slice(0, Math.max(2, Math.min(T.core.length, Math.ceil(n / 2) + 1)));
  const count = Math.max(8, Math.min(opts.short ? 9 : 14, n * 2 + 2));
  const rest = shuffle(T.lots.map((_, i) => ({ i })), rnd).slice(0, count - cores.length);
  // The must-have lots are spread through the sale, never first and never last, so people have to decide when to pounce.
  const lots = rest.slice(); cores.forEach((c, k) => lots.splice(1 + Math.floor(((k + 0.5) / cores.length) * (lots.length - 1)), 0, c));
  return {
    game: 'auction', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    theme: ti, themes, client: Math.floor(rnd() * T.clients.length), wants: shuffle([0, 1, 2, 3, 4], rnd).slice(0, 3).sort(),
    cash: Object.fromEntries(players.map(p => [p.pid, START])), items: Object.fromEntries(players.map(p => [p.pid, []])),
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    lots, n: 0, bids: {}, sold: null, order: [], at: 0, votes: {}, final: null, phase: 'brief', deadline: Date.now() + TIMES.brief + 3000,
  };
}
// The client's verdict on one build, line by line.
export function inspect(s, pid) {
  const T = theme(s), mine = s.items[pid].map(l => lotOf(s, l)), lines = [];
  let stars = 0;
  for (const it of mine) {
    const hit = it.tags.filter(t => s.wants.includes(t)), n = it.flaw ? FLAW : it.q + hit.length;
    stars += n; lines.push({ icon: it.icon, name: it.name, n, note: it.flaw ? it.flaw : hit.length ? hit.map(t => T.wants[t][0] + ' ' + T.wants[t][1]).join(', ') : 'not what they asked for', bad: !!it.flaw });
  }
  for (const [a, b, label] of T.combos) if (mine.some(x => x.name === a) && mine.some(x => x.name === b)) { stars += COMBO; lines.push({ icon: '🔗', name: label, n: COMBO, note: 'a perfect pair', combo: true }); }
  if (!mine.some(x => x.core && !x.flaw)) { stars += NO_CORE; lines.push({ icon: '🚫', name: T.missing, n: NO_CORE, note: '', bad: true }); }
  return { stars, lines };
}
function openLot(s, now) { s.bids = {}; s.sold = null; s.phase = 'bid'; s.round++; s.deadline = now + TIMES.bid; }
function close(s, now) {
  const ranked = s.players.map(p => ({ pid: p.pid, ...(s.bids[p.pid] || { amount: 0, at: Infinity }) })).filter(b => b.amount > 0).sort((a, b) => b.amount - a.amount || a.at - b.at);
  const top = ranked[0] || null;
  if (top) { s.cash[top.pid] -= top.amount; s.items[top.pid].push(s.lots[s.n]); }
  s.sold = { to: top ? top.pid : null, paid: top ? top.amount : 0, bids: s.players.map(p => ({ pid: p.pid, amount: s.bids[p.pid]?.amount || 0 })).sort((a, b) => a.amount - b.amount) };
  s.phase = 'sold'; s.round++; s.deadline = now + TIMES.sold;
}
const inspectMs = (s, pid) => 900 + (inspect(s, pid).lines.length + 1) * TIMES.lineMs + TIMES.hold;
function toInspect(s, now, rnd) { s.order = shuffle(s.players.map(p => p.pid), rnd); s.at = 0; s.phase = 'inspect'; s.round++; s.deadline = now + inspectMs(s, s.order[0]); }
function finish(s, now) {
  const rows = s.players.map(({ pid }) => { const stars = inspect(s, pid).stars, votes = s.players.filter(p => s.votes[p.pid] === pid).length, cash = Math.floor(s.cash[pid] / CASH_PER_PT); return { pid, stars, votes, cash, total: Math.max(0, stars * STAR_PTS) + votes * VOTE_PTS + cash }; });
  rows.forEach(r => (s.scores[r.pid] = r.total));
  s.final = rows.sort((a, b) => b.total - a.total); s.phase = 'final'; s.round++; s.deadline = now + TIMES.final;
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'bid' && a.type === 'bid' && !s.bids[pid]) {
    const amount = round10(Number(a.amount)); if (!(amount >= 0) || amount > s.cash[pid]) return s;
    s.bids[pid] = { amount, at: now };
    if (s.players.every(p => s.bids[p.pid])) close(s, now);
  } else if (s.phase === 'vote' && a.type === 'vote' && !s.votes[pid] && a.for !== pid && s.players.some(p => p.pid === a.for)) {
    s.votes[pid] = a.for;
    if (s.players.every(p => s.votes[p.pid])) finish(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'brief') openLot(s, now);
  else if (s.phase === 'bid') close(s, now);
  else if (s.phase === 'sold') { if (s.n + 1 >= s.lots.length) toInspect(s, now, rnd); else { s.n++; openLot(s, now); } }
  else if (s.phase === 'inspect') { if (s.at + 1 < s.order.length) { s.at++; s.round++; s.deadline = now + inspectMs(s, s.order[s.at]); } else { s.phase = 'vote'; s.round++; s.votes = {}; s.deadline = now + TIMES.vote; } }
  else if (s.phase === 'vote') finish(s, now);
  else if (s.phase === 'final') { s.phase = 'over'; s.round++; s.deadline = 0; }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const rot = (list, n) => list[n % list.length];

export function narration(s) {
  const T = theme(s);
  if (s.phase === 'brief') return `Welcome to Going Once! Today you are building ${T.build}. Everyone has the same money. Give the client what they want, and do not go home without the one thing you cannot do without.`;
  if (s.phase === 'bid') return `${lotOf(s, s.lots[s.n]).name}.`;
  if (s.phase === 'sold') return s.sold.to ? rot(['Sold!', 'Going once, going twice, sold!', 'Gone!', 'Sold to the highest bidder!'], s.n) : 'No bids. Nobody wanted it.';
  if (s.phase === 'inspect' && s.at === 0) return 'The sale is over. Time for the inspection.';
  if (s.phase === 'vote') return 'Now the people\'s choice. Vote for your favorite build. Not your own.';
  if (s.phase === 'final') return 'And the client has decided.';
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'brief') return { sound: 'fanfare', wait: 2600, title: 'Going Once', sub: `Build ${theme(s).build}` };
  if (s.phase === 'sold') return { sound: s.sold.to ? 'gavel' : 'stamp', wait: 700 };
  if (s.phase === 'inspect') return s.at === 0 ? { sound: 'drumroll', wait: 1800, title: 'The Inspection', sub: THEMES[s.theme].clients[s.client] + ' takes a look' } : { sound: 'whoosh', wait: 500 };
  if (s.phase === 'vote') return { sound: 'vote', wait: 500 };
  if (s.phase === 'final') return { sound: 'drumroll', wait: 1600 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: `${ranking(s)[0].name} wins!`, tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'bid' && v.bid === null && rnd() < 0.35) { const keen = (v.lot.core && !v.hasCore ? 2.2 : 1) * (1 + v.lot.tags.filter(t => t.want).length * 0.6), share = v.cash / Math.max(1, v.left); return { type: 'bid', amount: rnd() < 0.25 ? 0 : Math.min(v.cash, round10(share * keen * (0.3 + rnd() * 0.9))) }; }
  if (v.phase === 'vote' && !v.voted && rnd() < 0.4) { const o = v.builds.filter(b => !b.mine); return o.length ? { type: 'vote', for: o[Math.floor(rnd() * o.length)].key } : null; }
  return null;
}

const brief = s => { const T = theme(s); return { build: T.build, client: T.clients[s.client], wants: s.wants.map(t => ({ icon: T.wants[t][0], text: T.wants[t][1] })) }; };
// What everyone may see of a lot before it is inspected: its name, picture and what it is good for. Never its quality or flaw.
const pub = (s, l) => { const T = theme(s), it = lotOf(s, l); return { name: it.name, icon: it.icon, core: it.core, tags: it.tags.map(t => ({ icon: T.wants[t][0], text: T.wants[t][1], want: s.wants.includes(t) })) }; };
const haul = (s, pid) => s.items[pid].map(l => { const it = lotOf(s, l); return { icon: it.icon, name: it.name, core: it.core }; });
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s), brief: brief(s) };
  if (s.phase === 'over') { v.rows = s.final.map(r => ({ ...r, name: nameOf(s, r.pid), pid: undefined, items: haul(s, r.pid) })); return v; }
  v.n = s.n + 1; v.of = s.lots.length;
  v.wallets = s.players.map(p => ({ name: p.name, cash: s.cash[p.pid], items: haul(s, p.pid), done: s.phase === 'bid' ? !!s.bids[p.pid] : s.phase === 'vote' ? !!s.votes[p.pid] : false }));
  if (s.phase === 'bid' || s.phase === 'sold') v.lot = pub(s, s.lots[s.n]);
  if (s.phase === 'sold') { v.to = s.sold.to ? nameOf(s, s.sold.to) : ''; v.paid = s.sold.paid; v.bids = s.sold.bids.map(b => ({ name: nameOf(s, b.pid), amount: b.amount })); }
  if (s.phase === 'inspect') { const pid = s.order[s.at]; v.at = s.at + 1; v.count = s.order.length; v.who = nameOf(s, pid); v.cash = s.cash[pid]; v.result = inspect(s, pid); }
  if (s.phase === 'vote') v.builds = s.players.map(p => ({ name: p.name, items: haul(s, p.pid), stars: inspect(s, p.pid).stars }));
  if (s.phase === 'final') v.rows = s.final.map(r => ({ ...r, name: nameOf(s, r.pid), pid: undefined, items: haul(s, r.pid) }));
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, cash: s.cash[pid], brief: brief(s), mine: haul(s, pid), hasCore: s.items[pid].some(l => l.core) };
  if (s.phase === 'bid') { v.n = s.n + 1; v.of = s.lots.length; v.left = s.lots.length - s.n; v.lot = pub(s, s.lots[s.n]); v.bid = s.bids[pid] ? s.bids[pid].amount : null; }
  if (s.phase === 'sold') { v.won = s.sold.to === pid; v.to = s.sold.to ? nameOf(s, s.sold.to) : ''; v.paid = s.sold.paid; v.lot = pub(s, s.lots[s.n]); }
  if (s.phase === 'inspect') { v.who = nameOf(s, s.order[s.at]); v.me = s.order[s.at] === pid; }
  if (s.phase === 'vote') { v.voted = !!s.votes[pid]; v.builds = s.players.map(p => ({ key: p.pid === pid ? '' : p.pid, mine: p.pid === pid, on: s.votes[pid] === p.pid, name: p.name, items: haul(s, p.pid) })); }
  if (s.phase === 'final' || s.phase === 'over') { const i = s.final.findIndex(r => r.pid === pid), r = s.final[i]; v.place = i + 1; v.stars = r.stars; v.votes = r.votes; v.total = r.total; v.winner = nameOf(s, s.final[0].pid); }
  return v;
}

const $ = n => '$' + n.toLocaleString();
const stars = n => (n < 0 ? '−' + Math.abs(n) : '+' + n) + ' ★';
const briefHtml = b => `<div class="gobrief"><small>${esc(b.client)} wants ${esc(b.build)} that is</small><div>${b.wants.map(w => `<span>${w.icon} ${esc(w.text)}</span>`).join('')}</div></div>`;
const lotHtml = l => `<div class="golot ${l.core ? 'core' : ''}"><i>${l.icon}</i><div><h2>${esc(l.name)}</h2><p>${l.core ? '<b class="gomust">MUST-HAVE</b>' : ''}${l.tags.map(t => `<span class="${t.want ? 'want' : ''}">${t.icon} ${esc(t.text)}${t.want ? ' ✓' : ''}</span>`).join('')}</p></div></div>`;
const haulHtml = items => items.map(i => `<i class="${i.core ? 'core' : ''}" title="${esc(i.name)}">${i.icon}</i>`).join('') || '<small>nothing yet</small>';
let said = '';
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const side = v.wallets ? `<div class="scores gowal"><h3>Builders</h3>${v.wallets.map(p => `<div class="srow ${p.done ? 'done' : ''}"><span>${esc(p.name)}${p.done ? ' ✓' : ''}<em>${haulHtml(p.items)}</em></span><b>${$(p.cash)}</b></div>`).join('')}</div>` : `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  const table = rows => `<div class="gofinal">${rows.map((r, i) => `<div class="gorow ${i === 0 ? 'win' : ''}" data-beat="${rows.length - i}"><b>${esc(r.name)}</b><span class="gohaul">${haulHtml(r.items)}</span><em>${r.stars} ★${r.votes ? ` · ${r.votes} vote${r.votes === 1 ? '' : 's'}` : ''}${r.cash ? ` · ${$(r.cash * CASH_PER_PT)} left` : ''}</em><strong>${r.total.toLocaleString()}</strong></div>`).join('')}</div>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(v.rows[0].name)} built the best ${esc(v.brief.build.replace(/^an? /, ''))}!</h2>${table(v.rows).replace(/ data-beat="\d+"/g, '')}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else if (v.phase === 'brief') h = `<p class="cat">The job</p><h2 class="gotitle">Build ${esc(v.brief.build)}</h2>${briefHtml(v.brief)}<p class="tsrule"><b>Everyone has ${$(START)}. ${v.of} lots are coming up for sale.</b><span>Stars for quality and for each thing the client asked for. Some lots are junk in disguise. Do not miss the must-have.</span></p><button class="btn ghost" data-host="next">Start the sale</button>`;
  else if (v.phase === 'bid') h = `<p class="cat">Lot ${v.n} of ${v.of} <span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span></p>${lotHtml(v.lot)}${briefHtml(v.brief)}<p class="tsrule"><b>Bid in secret on your phone. Highest bid takes it.</b></p><button class="btn ghost" data-host="next">Close the bidding</button>`;
  else if (v.phase === 'sold') h = `<p class="cat">Lot ${v.n} of ${v.of}</p>${lotHtml(v.lot)}<div class="aubids">${v.bids.map((b, i) => `<span class="${i === v.bids.length - 1 && v.to ? 'top' : ''}" style="animation-delay:${300 + i * 250}ms">${esc(b.name)} <b>${b.amount ? $(b.amount) : 'no bid'}</b></span>`).join('')}</div><p class="ausold" style="animation-delay:${500 + v.bids.length * 250}ms">${v.to ? `SOLD to ${esc(v.to)} for ${$(v.paid)}` : 'No bids. Nobody wanted it.'}</p><button class="btn ghost" data-host="next">${v.n < v.of ? 'Next lot' : 'To the inspection'}</button>`;
  else if (v.phase === 'inspect') {
    const L = v.result.lines;
    h = `<p class="cat">Inspection ${v.at} of ${v.count}</p><h2 class="gotitle">${esc(v.who)}'s ${esc(v.brief.build.replace(/^an? /, ''))}</h2>${briefHtml(v.brief)}<div class="goinsp">${L.length ? L.map((l, i) => `<div class="goline ${l.bad ? 'bad' : l.combo ? 'combo' : ''}" data-beat="${i + 1}"><i>${l.icon}</i><span><b>${esc(l.name)}</b>${l.note ? `<small>${esc(l.note)}</small>` : ''}</span><em>${stars(l.n)}</em></div>`).join('') : ''}</div><p class="gototal" data-beat="${L.length + 1}">${v.result.stars} ★ <small>with ${$(v.cash)} left over</small></p><button class="btn ghost" data-host="next">Next</button>`;
    const key = v.at + v.who; if (said !== key) { said = key; import('../sfx.js').then(m => L.forEach((l, i) => setTimeout(() => { if (said === key && l.bad) m.play('groan'); else if (said === key && l.combo) m.play('cheer'); }, 900 + i * 1100 + 300))).catch(() => {}); }
  }
  else if (v.phase === 'vote') h = `<p class="cat">People's choice <span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span></p><h2 class="gotitle">Which one would you actually want?</h2><p class="skvote now">🗳️ Vote on your phone. Each vote is worth ${VOTE_PTS}.</p><div class="gofinal">${v.builds.map(b => `<div class="gorow"><b>${esc(b.name)}</b><span class="gohaul">${haulHtml(b.items)}</span><em>${b.stars} ★</em></div>`).join('')}</div><button class="btn ghost" data-host="next">Count the votes</button>`;
  else if (v.phase === 'final') h = `<p class="cat">The client has decided</p><h2 class="gotitle">The final bill</h2>${table(v.rows)}<button class="btn ghost" data-host="next">Finish</button>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel au go">${h}</div>${side}</div>`;
}
let mine = { key: '', amount: 0 };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over' || v.phase === 'final') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'The client loves it! 🏆' : `${esc(v.winner)} wins`}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}: ${v.stars} ★, ${v.votes} vote${v.votes === 1 ? '' : 's'}, ${v.total.toLocaleString()} points.</p>`; return; }
  const purse = `<p class="muted">💵 ${$(v.cash)} left · your build: <span class="gohaul">${haulHtml(v.mine)}</span></p>`, want = `<p class="gowant">${v.brief.wants.map(w => `${w.icon} ${esc(w.text)}`).join(' · ')}</p>`;
  if (v.phase === 'brief') { el.innerHTML = `<h2>Build ${esc(v.brief.build)}</h2><p class="say">${esc(v.brief.client)} wants it:</p>${want}<p class="muted">You have ${$(v.cash)}. Bidding starts in a moment.</p>`; return; }
  if (v.phase === 'sold') { el.innerHTML = `${purse}<h2 class="${v.won ? 'win' : ''}">${v.won ? `Yours for ${$(v.paid)}!` : v.to ? `${esc(v.to)} got it for ${$(v.paid)}` : 'Nobody wanted it'}</h2><p class="say">${v.lot.icon} ${esc(v.lot.name)}</p>`; return; }
  if (v.phase === 'inspect') { el.innerHTML = `${purse}<h2>${v.me ? 'Your turn. Deep breath.' : 'Watch the TV'}</h2><p class="say">${v.me ? 'The client is looking at yours.' : `The client is inspecting ${esc(v.who)}'s build.`}</p>`; return; }
  if (v.phase === 'vote') {
    el.innerHTML = `<h2>${v.voted ? 'Vote in ✓' : '🗳️ People\'s choice'}</h2><p class="muted">Which build would you actually want? Not your own.</p><div class="opts">${v.builds.map(b => `<button class="opt ${b.on ? 'on' : ''}" data-k="${esc(b.key)}" ${b.mine || v.voted ? 'disabled' : ''}><b>${esc(b.name)}</b> <span class="gohaul">${haulHtml(b.items)}</span>${b.mine ? ' <small class="muted">(yours)</small>' : ''}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => send({ type: 'vote', for: b.dataset.k })));
    return;
  }
  if (v.bid !== null) { el.innerHTML = `${purse}<h2>${v.bid ? `You bid ${$(v.bid)}` : 'You passed'}</h2><p class="say">Sealed. Watch the TV.</p>`; return; }
  const key = 'a' + v.n; if (mine.key !== key) mine = { key, amount: Math.min(v.cash, 100) };
  const set = x => { mine.amount = Math.max(0, Math.min(v.cash, Math.round(x / STEP) * STEP)); const o = el.querySelector('#auamt'), r = el.querySelector('#aur'); if (o) o.textContent = $(mine.amount); if (r) r.value = mine.amount; };
  el.innerHTML = `${purse}<p class="muted">Lot ${v.n} of ${v.of} · the client wants: ${v.brief.wants.map(w => w.icon).join(' ')}</p><p class="tq small">${v.lot.icon} ${esc(v.lot.name)}</p><p class="gotags">${v.lot.core ? `<b class="gomust">MUST-HAVE${v.hasCore ? ' (you have one)' : ''}</b> ` : ''}${v.lot.tags.map(t => `<span class="${t.want ? 'want' : ''}">${t.icon} ${esc(t.text)}${t.want ? ' ✓' : ''}</span>`).join(' ')}</p>
    <div class="aubid"><b id="auamt">${$(mine.amount)}</b><input type="range" id="aur" min="0" max="${v.cash}" step="${STEP}" value="${mine.amount}"><div class="row">${[-100, -10, 10, 100].map(d => `<button class="btn ghost small" data-d="${d}">${d > 0 ? '+' : '−'}${Math.abs(d)}</button>`).join('')}</div></div>
    <button class="btn" id="aubid">Place my bid</button><button class="btn ghost" id="aupass">Pass</button>`;
  el.querySelector('#aur').oninput = e => set(+e.target.value);
  el.querySelectorAll('[data-d]').forEach(b => (b.onclick = () => set(mine.amount + +b.dataset.d)));
  el.querySelector('#aubid').onclick = () => send({ type: 'bid', amount: mine.amount });
  el.querySelector('#aupass').onclick = () => send({ type: 'bid', amount: 0 });
}
