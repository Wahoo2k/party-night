// Hot Potato: a category goes up on the TV ("Name a fruit!"). Whoever holds the potato types an answer on their phone
// and tosses it to someone else. Every answer must start with a letter nobody has used yet this round (Tom, 30 Nov:
// typed, so remote players can play, and the used letters make it harder as it goes). A hidden timer is ticking.
// Holding it when it blows? That's a burn.
import { esc } from '../ui.js';
import { isRude } from '../names.js';
export const REV = '2026-11-30-typed';

export const meta = {
  id: 'potato',
  name: 'Hot Potato',
  min: 3,
  max: 16,
  blurb: 'Type an answer with a letter nobody has used, toss the potato. Don\'t be holding it when it blows!',
};

import { WINTER_CATS, seasonFirst } from '../season.js';
export const CATEGORIES = [
  'Name a fruit', 'Name an animal', 'Name a color', 'Name a sport', 'Name a cartoon character', 'Name something in a kitchen', 'Name a pizza topping',
  'Name a country', 'Name a vegetable', 'Name something you wear', 'Name a breakfast food', 'Name a song', 'Name an ocean animal', 'Name a superhero',
  'Name a board game', 'Name a dessert', 'Name a job', 'Name something with wheels', 'Name a holiday', 'Name a bird', 'Name something cold',
  'Name a city', 'Name a candy', 'Name a musical instrument', 'Name a body part', 'Name something at the beach', 'Name a movie', 'Name a drink',
  'Name a flavor of ice cream', 'Name a farm animal', 'Name something in a classroom', 'Name a kind of sandwich', 'Name something that flies', 'Name a cereal', 'Name a zoo animal', 'Name something in a bathroom', 'Name a US state', 'Name a snack', 'Name something round', 'Name a kind of tree', 'Name a TV show', 'Name something in the sky', 'Name a fast food restaurant', 'Name a toy', 'Name something you plug in', 'Name a kind of dog', 'Name something green', 'Name a thing in a backpack', 'Name a kind of soup', 'Name something loud', 'Name a bug', 'Name a planet', 'Name something in a garage', 'Name a kind of cookie', 'Name a card game', 'Name something that melts',
];
export const ROUNDS = 8;
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const firstLetter = t => (String(t).toUpperCase().match(/[A-Z]/) || [''])[0];
export const TIMES = { ready: 4000, boom: 6000 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'potato', players: players.map(p => ({ pid: p.pid, name: p.name })), cats: seasonFirst(shuffle([...CATEGORIES.keys()], rnd), WINTER_AT, 2, rnd).slice(0, opts.short ? 5 : ROUNDS), r: 0, round: 0, burns: {}, holder: null, passes: 0, eventId: 0 };
  s.players.forEach(p => (s.burns[p.pid] = 0));
  ready(s, Date.now(), rnd);
  return s;
}
function ready(s, now, rnd) {
  s.holder = s.players[Math.floor(rnd() * s.players.length)].pid;
  s.passes = 0; s.used = []; s.words = []; s.reject = {}; s.phase = 'ready'; s.round++; s.deadline = now + TIMES.ready;
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || s.phase !== 'live' || pid !== s.holder || a.type !== 'toss') return s;
  // The answer: a real word or two, starting with a letter nobody has used this round, and not a repeat.
  const bot = String(pid).startsWith('bot-'), text = String(a.text || '').replace(/\s+/g, ' ').trim().slice(0, 30), L = firstLetter(text);
  s.reject ||= {}; s.used ||= []; s.words ||= [];
  const no = why => { s.reject[pid] = { why, at: now }; s.ev = (s.ev || 0) + 1; return s; };
  if (!L || (!bot && text.replace(/[^a-z]/gi, '').length < 2)) return no('Type an answer first.');
  if (s.used.includes(L)) return no(`${L} is taken. Pick a word starting with another letter.`);
  if (!bot && isRude(text)) return no('Keep it family-friendly.');
  delete s.reject[pid];
  s.used.push(L); s.words.push({ name: nameOf(s, pid), text: bot ? L + '…' : text });
  if (s.used.length >= LETTERS.length) s.used = [];   // every letter gone: the board starts over
  const others = s.players.filter(p => p.pid !== pid);
  const to = others.some(p => p.pid === a.to) ? a.to : others[Math.floor(rnd() * others.length)].pid;
  s.holder = to; s.since = now; s.passes++; s.eventId++;
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') { s.phase = 'live'; s.round++; s.since = now; s.boomAt = now + Math.floor((24000 + rnd() * 22000) * Math.max(0.65, 1 - s.r * 0.05)); /* longer than when answers were said out loud: typing takes a moment */ s.deadline = s.boomAt; }
  else if (s.phase === 'live') { s.burns[s.holder]++; s.burned = s.holder; s.phase = 'boom'; s.round++; s.deadline = now + TIMES.boom; }
  else if (s.phase === 'boom') { s.r++; if (s.r >= s.cats.length) { s.phase = 'over'; s.round++; s.deadline = 0; } else ready(s, now, rnd); }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, burns: s.burns[p.pid] })).sort((a, b) => a.burns - b.burns);
export function narration(s) {
  if (s.phase === 'ready') return `${s.r === 0 ? 'Hot Potato! Type an answer on your phone, then toss the potato. Every first letter can only be used once. ' : ''}${CATEGORIES[s.cats[s.r]]}! ${nameOf(s, s.holder)} starts.`;
  if (s.phase === 'boom') return `Boom! ${nameOf(s, s.burned)} got burned!`;
  if (s.phase === 'over') { const r = ranking(s); return `${r[0].name} kept the coolest hands!`; }
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') return { sound: 'join', wait: 400, title: CATEGORIES[s.cats[s.r]] + '!', sub: `${nameOf(s, s.holder)} starts` };
  if (s.phase === 'live') return { sound: 'drumroll', wait: 200, ambient: 'buzz' };
  if (s.phase === 'boom') return { sound: 'death', wait: 200, title: '💥 BOOM!', sub: `${nameOf(s, s.burned)} got burned`, tone: 'blood', flash: 'boom', react: 'gasp' };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Game Over', sub: `${ranking(s)[0].name} wins`, tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) { return s.phase === 'live' && s.eventId ? { id: s.eventId, sound: 'whoosh', say: '' } : null; }
export function botAct(v, rnd = Math.random) { if (!(v.phase === 'live' && v.holding && v.held > 2.5 && rnd() < 0.5)) return null; const free = LETTERS.filter(l => !v.used.includes(l) && !'QXZ'.includes(l)); return { type: 'toss', text: free[Math.floor(rnd() * free.length)] || 'A', to: v.others[Math.floor(rnd() * v.others.length)].pid }; }

export function tvView(s, now = Date.now()) {
  return { phase: s.phase, r: s.r + 1, of: s.cats.length, cat: s.cats[s.r] !== undefined ? CATEGORIES[s.cats[s.r]] : '', holder: nameOf(s, s.holder), passes: s.passes, since: s.since, burned: s.burned ? nameOf(s, s.burned) : null, scores: ranking(s), eventId: s.eventId, used: s.used || [], words: (s.words || []).slice(-4) };
}
export function phoneView(s, pid, now = Date.now()) {
  if (s.burns[pid] === undefined) return { phase: 'spectate' };
  const v = { used: s.used || [], last: (s.words || []).slice(-1)[0] || null, reject: s.holder === pid && s.reject?.[pid] ? s.reject[pid] : null, phase: s.phase, round: s.round, cat: s.cats[s.r] !== undefined ? CATEGORIES[s.cats[s.r]] : '', holding: s.holder === pid && s.phase === 'live', holder: nameOf(s, s.holder), burns: s.burns[pid], burned: s.phase === 'boom' && s.burned === pid, others: s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name })), place: s.phase === 'over' ? ranking(s).findIndex(x => x.pid === pid) + 1 : 0 };
  if (String(pid).startsWith('bot-') && v.holding) v.held = (now - s.since) / 1000;
  return v;
}

// The longer the potato has been live, the faster it shakes and the redder it glows. (The fuse length itself stays secret.)
function heat(since) { const t = Math.max(0, (Date.now() - since) / 1000); return `style="--w:${Math.max(0.12, 0.45 - t * 0.012).toFixed(2)}s;--heat:${-Math.min(29, t).toFixed(1)}s"`; }
export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase !== 'boom');
  const scores = `<div class="scores"><h3>Burns</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${'🔥'.repeat(p.burns) || '—'}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Round ${Math.min(v.r, v.of)} of ${v.of}</p>`;
  if (v.phase === 'ready' || v.phase === 'live') h += `<div class="cq">${esc(v.cat)}!</div><div class="potato ${v.phase === 'live' ? 'live' : ''}" key="${v.eventId}" ${v.phase === 'live' ? heat(v.since) : ''}>🥔</div><h2 class="center">${esc(v.holder)}</h2><p class="muted center">${v.phase === 'live' ? `Type an answer with a free letter, then toss it! · ${v.passes} tosses` : 'Get ready…'}</p>`;
  if (v.phase === 'live' || v.phase === 'boom') h += `<div class="abc">${LETTERS.map(l => `<i class="${v.used.includes(l) ? 'used' : ''}">${l}</i>`).join('')}</div>${v.words.length ? `<div class="pwords">${v.words.map((w, k) => `<span class="${k === v.words.length - 1 ? 'new' : ''}"><b>${esc(w.name)}</b> ${esc(w.text)}</span>`).join('')}</div>` : ''}`;
  if (v.phase === 'boom') h += `<div class="potato boom">💥</div><h2 class="center lose">${esc(v.burned)} got burned!</h2><button class="btn" data-host="next">Next round</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0].name)} has the coolest hands!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.burns} 🔥</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}
let heldSince = 0, typed = '', typedFor = -1;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = `<p class="muted">${'🔥'.repeat(v.burns) || 'No burns yet'}</p>`;
  if (v.phase === 'ready') h += `<div class="cq small">${esc(v.cat)}!</div><h2>${esc(v.holder)} starts…</h2>`;
  else if (v.phase === 'live' && v.holding) {
    heldSince = heldSince || Date.now();
    if (typedFor !== v.round) { typedFor = v.round; typed = ''; }
    h += `<div class="cq small">${esc(v.cat)}!</div><div class="potato live small">🥔</div>
      <form id="pf" class="pform"><input id="pt" maxlength="30" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Type an answer…" value="${esc(typed)}"></form>
      <p class="pused">Taken: ${v.used.length ? v.used.map(l => `<b>${l}</b>`).join(' ') : 'none yet'}</p>
      ${v.reject ? `<p class="lose small">${esc(v.reject.why)}</p>` : ''}<p class="muted small">Then toss it to:</p>
      <div class="ptoss">${v.others.map(o => `<button class="btn" data-to="${esc(o.pid)}" disabled>${esc(o.name)}</button>`).join('')}<button class="btn ghost" data-to="" disabled>🎲 Anyone</button></div>`;
  } else if (v.phase === 'live') { heldSince = 0; h += `<div class="cq small">${esc(v.cat)}!</div><h2>🥔 ${esc(v.holder)} has it</h2><p class="say">Think of your answer!</p>`; }
  else if (v.phase === 'boom') h += `<h2 class="${v.burned ? 'lose' : 'win'}">${v.burned ? '💥 You got burned!' : `💥 ${esc(v.holder)} got burned!`}</h2>`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'Coolest hands! You won!' : `You came #${v.place}`}</h2>`;
  el.innerHTML = h;
  if (v.holding) { try { navigator.vibrate?.([60, 40, 60]); } catch {} }
  // Toss buttons wake up once the answer starts with a free letter; the TV has the final say.
  const inp = el.querySelector('#pt'), btns = [...el.querySelectorAll('[data-to]')];
  const check = () => { typed = inp.value; const L = (typed.toUpperCase().match(/[A-Z]/) || [''])[0], ok = typed.replace(/[^a-z]/gi, '').length >= 2 && L && !v.used.includes(L); btns.forEach(b => (b.disabled = !ok)); const hint = el.querySelector('.phint'); if (hint) hint.textContent = L && v.used.includes(L) ? `${L} is taken!` : ''; };
  if (inp) { inp.insertAdjacentHTML('afterend', '<p class="phint lose small"></p>'); inp.oninput = check; check(); if (document.activeElement !== inp) { try { inp.focus({ preventScroll: true }); } catch {} } el.querySelector('#pf').onsubmit = e => e.preventDefault(); }
  btns.forEach(b => (b.onpointerdown = e => {
    e.preventDefault(); if (b.disabled) return;
    heldSince = 0; btns.forEach(x => (x.disabled = true));
    send({ type: 'toss', text: inp?.value || '', to: b.dataset.to || null });
  }));
}

// A latecomer can take a seat mid-game.
export function addPlayer(s, p) { if (s.players.some(x => x.pid === p.pid)) return; s.players.push({ pid: p.pid, name: p.name }); s.burns[p.pid] = 0; }

const WINTER_AT = CATEGORIES.length; CATEGORIES.push(...WINTER_CATS);   // in December, a couple per game (js/season.js)
