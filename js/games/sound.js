// Noise Complaint: the TV shows a prompt ("The sound my knees make when I stand up"). Everyone holds six sound
// cards and answers with two of them, in order. The TV plays each pair out loud, then everyone votes for the
// funniest one. (A pick-two-sounds party game, with our own name, prompts, sounds and look.)
import { audPick, audMine, audFav, audCount } from './aud.js';
import { voterFaces } from '../reveal.js';
import { esc } from '../ui.js';
import { rec } from '../recorded.js';
import { CARDS, PROMPTS } from './sound-bank.js';

export const meta = {
  id: 'sound',
  name: 'Noise Complaint',
  min: 3,
  max: 12,
  kids: true,
  blurb: 'Answer the prompt with two silly sounds. The room votes for the funniest.',
};

export const REV = '2026-12-02-mash';   // phones need the tomato step and three-card picks
// After the clock runs out on these screens the TV waits for the remote to tap Next (js/tv.js HOLD), up to 20 s.
export const HOLD = ['reveal'];
export const TIMES = { pick: 40000, intro: 3500, each: 8200, second: 3600, vote: 25000, reveal: 11000 };
export const HAND = 6, VOTE_PTS = 100, WIN_PTS = 100, BOO_PTS = 50;
// 2 Dec (Tom: "shorter and punchier"): three prompts, then a final Mash-up (three sounds, double points). Everyone
// also throws one tomato at the pair they liked least (−50 each).
export const need = s => (s.n >= s.max ? 3 : 2);
const mult = s => (s.n >= s.max ? 2 : 1);
export const eachMs = s => TIMES.each + (need(s) - 2) * TIMES.second;
const L = 'ABCDEFGHIJKL';
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// The cards with a recording on file. (With too few on file, as in tests, every card is dealt and plays silently.)
export const available = () => { const ok = CARDS.map((_, i) => i).filter(i => rec.sfx.has(CARDS[i][0])); return ok.length >= 30 ? ok : CARDS.map((_, i) => i); };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const max = opts.short ? 3 : 4;   // the last one is the Mash-up
  let prompts = (prev?.prompts || []).filter(i => i < PROMPTS.length); if (prompts.length < max) prompts = shuffle(PROMPTS.map((_, i) => i), rnd);
  const s = {
    game: 'sound', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    prompts, max, n: 0, prompt: 0, deck: [], hands: {}, picks: {}, order: [], at: 0, playAt: 0, votes: {}, result: null, phase: 'pick', deadline: 0,
  };
  players.forEach(p => { s.hands[p.pid] = []; });
  ask(s, Date.now() + 3000, rnd);
  return s;
}
function draw(s, rnd) { if (!s.deck.length) { const held = new Set(Object.values(s.hands).flat()); s.deck = shuffle(available().filter(i => !held.has(i)), rnd); } return s.deck.pop(); }
function ask(s, now, rnd) {
  s.n++; s.prompt = s.prompts.shift(); s.picks = {}; s.votes = {}; s.result = null; s.order = []; s.at = 0;
  s.players.forEach(({ pid }) => { const h = s.hands[pid] || (s.hands[pid] = []); while (h.length < HAND) { const c = draw(s, rnd); if (c === undefined) break; h.push(c); } });
  s.phase = 'pick'; s.round++; s.deadline = now + TIMES.pick;
}
function toPlay(s, now, rnd) {
  // Anyone who ran out of time plays the first two cards in their hand, so every round has a full line-up.
  s.players.forEach(({ pid }) => { if (!s.picks[pid]) s.picks[pid] = s.hands[pid].slice(0, need(s)); });
  s.order = shuffle(s.players.map(p => p.pid), rnd);
  s.phase = 'play'; s.round++; s.at = 0; s.playAt = now + TIMES.intro; s.deadline = s.playAt + eachMs(s) * s.order.length;
}
function toVote(s, now) { s.phase = 'vote'; s.round++; s.votes = {}; s.boos = {}; s.deadline = now + TIMES.vote; }
function reveal(s, now) {
  const votes = Object.fromEntries(s.order.map(pid => [pid, s.players.filter(p => s.votes[p.pid] === pid).length]));
  const crowd = audFav(s, 'n' + s.n); if (crowd && votes[crowd] !== undefined) votes[crowd]++;   // the audience's favorite counts as one more vote
  const boos = Object.fromEntries(s.order.map(pid => [pid, s.players.filter(p => (s.boos || {})[p.pid] === pid).length]));
  const top = Math.max(0, ...Object.values(votes)), got = {};
  s.players.forEach(({ pid }) => { got[pid] = (votes[pid] * VOTE_PTS + (top > 0 && votes[pid] === top ? WIN_PTS : 0)) * mult(s) - boos[pid] * BOO_PTS; s.scores[pid] = Math.max(0, s.scores[pid] + got[pid]); });
  s.result = { votes, boos, got, top, winners: top > 0 ? s.order.filter(pid => votes[pid] === top) : [], crowd: crowd && votes[crowd] !== undefined ? crowd : null };
  // Played cards leave the hand; fresh ones are dealt with the next prompt.
  s.players.forEach(({ pid }) => { s.hands[pid] = s.hands[pid].filter(c => !s.picks[pid].includes(c)); });
  s.phase = 'reveal'; s.round++; s.deadline = now + TIMES.reveal;
}
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'pick' && a.type === 'pick' && !s.picks[pid]) {
    const c = (a.cards || []).map(Number);
    if (c.length !== need(s) || new Set(c).size !== c.length || !c.every(x => s.hands[pid].includes(x))) return s;
    s.picks[pid] = c;
    if (s.players.every(p => s.picks[p.pid])) toPlay(s, now, rnd);
  } else if (s.phase === 'pick' && a.type === 'swap' && !s.picks[pid] && (s.swapped ||= {})[pid] !== s.n) {
    // A new hand, once a round (Tom's flag, 1 Dec): the old sounds go back to the bottom of the pile.
    s.swapped[pid] = s.n;
    const old = s.hands[pid]; s.hands[pid] = [];
    while (s.hands[pid].length < HAND) { const c = draw(s, rnd); if (c === undefined) break; s.hands[pid].push(c); }
    s.deck.unshift(...old);
  } else if (s.phase === 'vote' && a.type === 'vote' && !s.votes[pid]) {
    if (a.for === pid || !s.order.includes(a.for)) return s;
    s.votes[pid] = a.for;
    if (s.players.every(p => s.votes[p.pid] && (s.boos || {})[p.pid])) reveal(s, now);
  } else if (s.phase === 'vote' && a.type === 'boo' && !(s.boos ||= {})[pid]) {
    if (a.for === pid || !s.order.includes(a.for)) return s;
    s.boos[pid] = a.for;
    if (s.players.every(p => s.votes[p.pid] && s.boos[p.pid])) reveal(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'pick') toPlay(s, now, rnd);
  else if (s.phase === 'play') toVote(s, now);
  else if (s.phase === 'vote') reveal(s, now);
  else if (s.phase === 'reveal') { if (s.n >= s.max) { s.phase = 'over'; s.round++; s.deadline = 0; } else ask(s, now, rnd); }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'play') { const at = Math.max(0, Math.min(s.order.length - 1, Math.floor((now - s.playAt) / eachMs(s)))); if (at !== s.at) { s.at = at; s.round++; } }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const rot = (list, n) => list[n % list.length];

export function narration(s) {
  if (s.phase === 'pick') return `${s.n === 1 ? 'Welcome to Noise Complaint! Answer with two sounds from your phone. The funniest pair wins.' : s.n >= s.max ? 'Final round. The mash-up! Three sounds, double points.' : ''} ${PROMPTS[s.prompt]}.`.trim();
  if (s.phase === 'play' && s.at === 0) return rot(['Ears open. Here they come.', 'Let us hear them.', 'Brace yourselves.', 'Quiet, please. This is art.'], s.n);
  if (s.phase === 'vote') return rot(['Vote for the funniest one. Then throw a tomato at the worst.', 'Which one got you? Vote now. And one tomato for the one that did not.', 'Pick your favorite. Not your own. Then pick a tomato target.'], s.n);
  if (s.phase === 'reveal') return s.result.top ? rot(['And the funniest was…', 'The room has spoken.', 'We have a winner.'], s.n) : 'Nobody voted. Tough crowd.';
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'pick') return s.n === 1 ? { sound: 'fanfare', wait: 2600, title: 'Noise Complaint', sub: 'Two sounds. One prompt.' } : s.n >= s.max ? { sound: 'fanfare', wait: 1800, title: 'The Mash-up', sub: 'Three sounds · double points' } : { sound: 'join', wait: 600 };
  if (s.phase === 'vote') return { sound: 'vote', wait: 500 };
  if (s.phase === 'reveal') return { sound: 'drumroll', wait: 1600 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: `${ranking(s)[0].name} wins!`, tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'pick' && !v.picked) { const h = shuffle(v.hand.map(c => c.id), rnd); return { type: 'pick', cards: h.slice(0, v.need || 2) }; }
  if (v.phase === 'vote' && !v.voted) { const o = v.combos.filter(c => !c.mine); return o.length ? { type: 'vote', for: o[Math.floor(rnd() * o.length)].key } : null; }
  if (v.phase === 'vote' && !v.booed) { const o = v.combos.filter(c => !c.mine && !c.on); return o.length ? { type: 'boo', for: o[Math.floor(rnd() * o.length)].key } : { type: 'boo', for: v.combos.find(c => !c.mine)?.key }; }
  return null;
}

const card = i => ({ id: i, file: CARDS[i][0], label: CARDS[i][1], icon: CARDS[i][2] });
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, n: s.n, max: s.max, final: s.n >= s.max, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'over') return v;
  v.prompt = PROMPTS[s.prompt];
  if (s.phase === 'pick') v.players = s.players.map(p => ({ name: p.name, done: !!s.picks[p.pid] }));
  const combos = () => s.order.map((pid, i) => ({ letter: L[i], cards: s.picks[pid].map(card) }));
  if (s.phase === 'play') { v.at = s.at; v.playAt = s.playAt + s.at * eachMs(s); v.count = s.order.length; v.combo = combos()[s.at]; }
  if (s.phase === 'vote') { v.combos = combos(); v.players = s.players.map(p => ({ name: p.name, done: !!s.votes[p.pid] })); }
  if (s.phase === 'reveal') v.combos = combos().map((c, i) => ({ ...c, name: nameOf(s, s.order[i]), votes: s.result.votes[s.order[i]], voters: s.players.filter(p => s.votes[p.pid] === s.order[i]).map(p => p.name), boos: s.result.boos?.[s.order[i]] || 0, got: s.result.got[s.order[i]], win: s.result.winners.includes(s.order[i]) })).sort((a, b) => b.votes - a.votes);
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, n: s.n, max: s.max, final: s.n >= s.max, need: need(s), score: s.scores[pid] };
  if (s.phase === 'over') { const r = ranking(s); v.place = r.findIndex(x => x.pid === pid) + 1; v.winner = r[0].name; return v; }
  v.prompt = PROMPTS[s.prompt];
  if (s.phase === 'pick') { v.canSwap = (s.swapped || {})[pid] !== s.n; v.hand = s.hands[pid].map(card).map(({ file, ...c }) => c); v.picked = s.picks[pid] ? s.picks[pid].map(i => CARDS[i][1]) : null; }
  if (s.phase === 'play') { v.at = s.at; v.count = s.order.length; v.mineNow = s.order[s.at] === pid; }
  if (s.phase === 'vote') { v.voted = !!s.votes[pid]; v.booed = !!(s.boos || {})[pid]; v.combos = s.order.map((p, i) => ({ key: p === pid ? '' : p, letter: L[i], mine: p === pid, on: s.votes[pid] === p, boo: (s.boos || {})[pid] === p, cards: s.picks[p].map(c => ({ label: CARDS[c][1], icon: CARDS[c][2] })) })); }
  if (s.phase === 'reveal') { v.votes = s.result.votes[pid]; v.boos = s.result.boos?.[pid] || 0; v.got = s.result.got[pid]; v.win = s.result.winners.includes(pid); }
  return v;
}

// The TV is the speaker: each pair plays first sound, then second. The winning pair plays once more on the reveal.
let heard = { key: '', timers: [] };
function playPair(key, files, startIn) {
  if (heard.key === key) return;
  heard.timers.forEach(clearTimeout); heard = { key, timers: [] };
  if (!key) return;
  import('../sfx.js').then(m => files.forEach((f, i) => heard.timers.push(setTimeout(() => { if (heard.key === key) { m.play(f); document.querySelector(`.nccard[data-i="${i}"]`)?.classList.add('on'); } }, Math.max(0, startIn) + i * TIMES.second)))).catch(() => {});
}
const pairHtml = (c, big, from = 0) => `<div class="ncpair ${big ? 'ncbig' : ''}">${c.cards.map((x, i) => `<div class="nccard ${big && Date.now() < from + i * TIMES.second ? '' : 'on'}" data-i="${i}"><i>${x.icon}</i><span>${esc(x.label)}</span></div>`).join('<b class="ncplus">+</b>')}</div>`;
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'over') { playPair('', []); h = `<h2 class="win">${esc(v.scores[0].name)} wins!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`; }
  else {
    const head = `<p class="cat">${v.final ? '🎛️ Final round · The Mash-up · double points' : `Prompt ${v.n} of ${v.max - 1}`} ${v.phase === 'pick' || v.phase === 'vote' ? `<span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>` : ''}</p><h2 class="ncprompt">${esc(v.prompt)}</h2>`;
    const roster = v.players ? `<div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>` : '';
    if (v.phase === 'pick') { playPair('', []); h = `${head}<p class="say center">📱 Pick ${v.final ? 'three' : 'two'} sounds on your phone, in the order they should play.</p>${roster}<button class="btn ghost" data-host="next">Play them</button>`; }
    if (v.phase === 'play') {
      h = `${head}<p class="ncwho">Pair ${v.combo.letter} <small>${v.at + 1} of ${v.count}</small></p>${pairHtml(v.combo, true, v.playAt + 900)}<button class="btn ghost" data-host="next">Skip to the vote</button>`;
      setTimeout(() => playPair(`p${v.n}.${v.at}`, v.combo.cards.map(c => c.file), v.playAt + 900 - Date.now()), 0);
    }
    if (v.phase === 'vote') { playPair('', []); h = `${head}<p class="skvote now">🗳️ Vote for the funniest on your phone, then throw a 🍅 at the worst</p><div class="ncgrid">${v.combos.map(c => `<div class="nctile"><em>${c.letter}</em>${pairHtml(c)}</div>`).join('')}</div>${roster}<button class="btn ghost" data-host="next">Show the votes</button>`; }
    if (v.phase === 'reveal') {
      const w = v.combos.find(c => c.win);
      h = `${head}<div class="ncgrid rev">${v.combos.map((c, i) => `<div class="nctile ${c.win ? 'win' : ''}" style="animation-delay:${(v.combos.length - 1 - i) * 500}ms"><em>${c.letter}</em>${pairHtml(c)}<p><b>${esc(c.name)}</b> · ${c.votes} vote${c.votes === 1 ? '' : 's'}${c.boos ? ` · ${'🍅'.repeat(Math.min(c.boos, 5))}` : ''}${c.got ? ` <span class="${c.got < 0 ? 'neg' : ''}">${c.got > 0 ? '+' : ''}${c.got}</span>` : ''}</p>${voterFaces(c.voters, `${((v.combos.length - 1 - i) * 500 + 450) / 1000}s`)}</div>`).join('')}</div><button class="btn ghost" data-host="next">${v.n >= v.max ? 'Finish' : 'Next prompt'}</button>`;
      if (w) setTimeout(() => playPair(`r${v.n}`, w.cards.map(c => c.file), v.combos.length * 500 + 1200), 0); else playPair('', []);
    }
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel nc">${h}</div>${scores}</div>`;
}

let chosen = { key: '', cards: [] };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'You won! 🏆' : `${esc(v.winner)} wins`}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()}.</p>`; return; }
  if (v.phase === 'pick') {
    if (v.picked) { el.innerHTML = `<p class="muted">${esc(v.prompt)}</p><h2>Locked in</h2><p class="say">${v.picked.map(esc).join(' <b>+</b> ')}</p><p class="muted">Watch the TV. The whole room is about to hear it.</p>`; return; }
    const key = 'n' + v.n; if (chosen.key !== key) chosen = { key, cards: [] };
    chosen.cards = chosen.cards.filter(c => v.hand.some(h => h.id === c));
    el.innerHTML = `<p class="muted">${v.final ? '🎛️ The Mash-up · pick three, in order · double points' : `Prompt ${v.n} of ${v.max - 1} · pick two, in order`}</p><h2 class="ncpq">${esc(v.prompt)}</h2><div class="nchand">${v.hand.map(c => { const at = chosen.cards.indexOf(c.id); return `<button class="nch ${at >= 0 ? 'on' : ''}" data-c="${c.id}"><i>${c.icon}</i><span>${esc(c.label)}</span>${at >= 0 ? `<em>${at + 1}</em>` : ''}</button>`; }).join('')}</div><button class="btn" id="ncgo" ${chosen.cards.length === v.need ? '' : 'disabled'}>${chosen.cards.length === v.need ? (v.need === 3 ? 'Play these three' : 'Play these two') : chosen.cards.length ? `Pick ${v.need - chosen.cards.length === 1 ? 'one' : 'two'} more` : `Pick ${v.need === 3 ? 'three' : 'two'} sounds`}</button>${v.canSwap ? '<button class="btn ghost small" id="ncswap">🔄 New sounds (once a round)</button>' : ''}`;
    el.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => { const c = +b.dataset.c, i = chosen.cards.indexOf(c); if (i >= 0) chosen.cards.splice(i, 1); else if (chosen.cards.length < v.need) chosen.cards.push(c); else chosen.cards[v.need - 1] = c; renderPhone(v, el, send); }));
    el.querySelector('#ncgo').onclick = () => { if (chosen.cards.length === v.need) send({ type: 'pick', cards: chosen.cards.slice() }); };
    el.querySelector('#ncswap')?.addEventListener('click', e => { e.currentTarget.disabled = true; chosen.cards = []; send({ type: 'swap' }); });
    return;
  }
  if (v.phase === 'play') { el.innerHTML = `<p class="muted">${esc(v.prompt)}</p><h2>🔊 Listen to the TV</h2><p class="say">${v.mineNow ? 'This one is yours. Act natural.' : `Pair ${v.at + 1} of ${v.count}. Voting comes next.`}</p>`; return; }
  if (v.phase === 'vote') {
    el.innerHTML = `<p class="muted">${esc(v.prompt)}</p><h2>${v.voted ? 'Vote in ✓' : '🗳️ Which was funniest?'}</h2><div class="opts">${v.combos.filter(c => !c.mine).map(c => `<button class="opt ncopt ${c.on ? 'on' : ''}" data-k="${esc(c.key)}" ${c.mine || v.voted ? 'disabled' : ''}><b>${c.letter}</b> ${c.cards.map(x => `${x.icon} ${esc(x.label)}`).join(' <b>+</b> ')}${c.mine ? ' <small class="muted">(yours)</small>' : ''}</button>`).join('')}</div>`;
    if (v.voted && !v.booed) {   // step two: one tomato for the pair you liked least
      el.innerHTML = `<p class="muted">${esc(v.prompt)}</p><h2>🍅 Throw a tomato</h2><p class="say">At the pair you liked least. It costs them ${BOO_PTS}.</p><div class="opts">${v.combos.filter(c => !c.mine && !c.on).map(c => `<button class="opt ncopt" data-b="${esc(c.key)}"><b>${c.letter}</b> ${c.cards.map(x => `${x.icon} ${esc(x.label)}`).join(' <b>+</b> ')}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-b]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-b]').forEach(x => (x.disabled = true)); b.classList.add('on'); send({ type: 'boo', for: b.dataset.b }); }));
      return;
    }
    if (v.voted && v.booed) { el.innerHTML = `<p class="muted">${esc(v.prompt)}</p><h2>Votes in ✓</h2><p class="say">😂 and 🍅 thrown. Watch the TV.</p>`; return; }
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => send({ type: 'vote', for: b.dataset.k })));
    return;
  }
  el.innerHTML = `<h2 class="${v.win ? 'win' : v.got < 0 ? 'lose' : ''}">${v.win ? `Funniest! +${v.got}` : v.got ? `${v.got > 0 ? '+' : ''}${v.got}` : 'No votes this time'}</h2><p class="say">${v.votes} vote${v.votes === 1 ? '' : 's'} for your sounds${v.boos ? `, and ${v.boos} 🍅` : ''}.</p>`;
}

// The audience votes too; their favorite counts as one more vote.
export function audienceView(s, pid) {
  if (s.phase !== 'vote') return null;
  return { q: 'Which pair of sounds was funniest?', options: s.order.map(p => ({ v: p, label: s.picks[p].map(c => CARDS[c][1]).join(' + ') })), picked: audMine(s, 'n' + s.n, pid) };
}
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && s.order.includes(a.pick)) audPick(s, 'n' + s.n, pid, a.pick); }
export function audienceTv(s) {
  if (s.phase === 'vote') { const n = audCount(s, 'n' + s.n); return n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones'; }
  return s.phase === 'reveal' && s.result?.crowd ? `The audience picked ${s.players.find(p => p.pid === s.result.crowd)?.name || 'a favorite'}: one more vote` : '';
}
