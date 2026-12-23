// Slow Getaway (22 Dec; admin-linked TVs only): a race board with no dice. A museum at night, one winding way out, and
// a van that leaves with whoever gets there first. Everybody secretly plays a card from 1 to 6; you can't play a card
// again until you've used all six. Then it all happens on the TV, lowest card first.
//   Same card: only the thief furthest back gets through. The rest are stuck, keep the card, and get a key: next turn
//   nothing can hold them up. Land on somebody and they go back three spaces.
//   Vents are a short way down, trick paintings trade you with whoever is in front (once each), and a kicked-over mop
//   bucket catches the next thief to come past.
// Rules, board and bots are in getaway-rules.js (tuned with bots: a race is 12 to 15 turns at every size).
// Art: Blender stills from tools/clips/museum.py, drawn on one <canvas> that is kept across redraws.
import { esc, payCard, nameList } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, nth } from './say.js';
import { SPOTS, VENTS, LAST, HAND, BACK, kindOf, resolve, think } from './getaway-rules.js';
export const REV = '2026-12-22-getaway';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=getaway]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/getaway.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'getaway'; document.head.append(l); }

export const meta = {
  id: 'getaway',
  name: 'Slow Getaway',
  min: 3,
  max: 8,
  kids: true,
  standings: false,   // the board is the standings
  blurb: 'Race out of the museum to the getaway van. Play a card in secret, and get in each other\'s way.',
};
export const TIMES = { site: 9000, firstPick: 45000, pick: 22000, allIn: 1100, after: 900, escape: 6500 };
export const SHOW = { flip: 450, jam: 1500, start: 1500, gap: 130, most: 14000 };   // the TV's timing for one turn, in ms
export const TIMESUP_CLIP = [], TIMESUP = ['pick'];

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const board = s => ({ pos: s.pos, wax: s.wax, keys: s.keys, shut: s.shut });
const stat0 = () => ({ bumps: 0, bumped: 0, stuck: 0, swaps: 0, spills: 0 });

export function setup(players, rnd = Math.random) {
  const s = { game: 'getaway', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 1, turn: 0, scores: {}, stat: {}, pos: {}, hands: {}, wax: {}, keys: [], shut: [], play: {}, go: null, last: {}, win: null, seed: Math.floor(rnd() * 100000) };
  s.players.forEach(p => { s.scores[p.pid] = 0; s.pos[p.pid] = 0; s.hands[p.pid] = [...HAND]; s.stat[p.pid] = stat0(); });
  s.phase = 'site'; s.deadline = Date.now() + TIMES.site;   // never 'intro': the shell's Ready screen has that name
  return s;
}
function pick(s, now) { s.phase = 'pick'; s.round++; s.turn++; s.play = {}; s.go = null; s.deadline = now + (s.turn === 1 ? TIMES.firstPick : TIMES.pick); }
const LEN = { go: st => Math.min(1150, 380 + 125 * (st.to - st.from)), bump: () => 720, vent: () => 1000, swap: () => 1250, slip: () => 900, spill: () => 480 };
// The turn, worked out in one go; the TV then plays it step by step. No card by the end of the clock: your lowest goes.
function go(s, now, rnd = Math.random) {
  const plays = Object.fromEntries(s.players.map(p => [p.pid, s.play[p.pid] ?? Math.min(...s.hands[p.pid])])), was = board(s), r = resolve(was, plays, rnd);
  let t = SHOW.start + (r.jams.length ? SHOW.jam : 200); const lens = r.steps.map(st => LEN[st.t](st) + SHOW.gap), k = Math.min(1, SHOW.most / Math.max(1, lens.reduce((a, b) => a + b, 0)));
  r.steps.forEach((st, i) => { st.at = Math.round(t); st.ms = Math.round((lens[i] - SHOW.gap) * k); t += lens[i] * k; });
  s.go = { plays, auto: s.players.filter(p => s.play[p.pid] === undefined).map(p => p.pid), jams: r.jams, steps: r.steps, had: was.keys, ms: Math.round(t), win: r.win, end: { pos: r.pos, wax: r.wax, keys: r.keys, shut: r.shut } };
  s.phase = 'go'; s.round++; s.deadline = now + s.go.ms + TIMES.after;
}
// The board as it stands once the TV has played it, and one line for each phone about what happened to them.
function land(s) {
  const g = s.go, stuck = g.end.keys;
  s.players.filter(p => !g.late?.includes(p.pid)).forEach(p => {
    const id = p.pid, card = g.plays[id], st = s.stat[id], mine = g.steps.filter(q => q.pid === id), out = [], hit = g.steps.filter(q => q.t === 'bump' && q.by === id);
    if (stuck.includes(id)) { const j = g.jams.find(q => q.card === card); st.stuck++; out.push(`Stuck behind ${nameList(j.through.map(q => nameOf(s, q)))}. You keep your ${card}, and you've got a key.`); }
    else { s.hands[id] = s.hands[id].filter(c => c !== card); if (!s.hands[id].length) { s.hands[id] = [...HAND]; out.push('All six cards are back.'); } }
    if (hit.length) { st.bumps += hit.length; out.push(`You bumped ${nameList([...new Set(hit.map(q => nameOf(s, q.pid)))])}!`); }
    mine.forEach(q => {
      if (q.t === 'bump') { st.bumped++; out.push(`${nameOf(s, q.by)} bumped you back to ${q.to || 'the start'}.`); }
      if (q.t === 'slip') { s.stat[q.by] && s.stat[q.by].spills++; out.push(`You slipped in ${nameOf(s, q.by)}'s puddle.`); }
      if (q.t === 'vent') out.push(`The vent took you to ${q.to}.`);
      if (q.t === 'swap') { st.swaps++; out.push(`You traded places with ${nameOf(s, q.with)}!`); }
      if (q.t === 'spill') out.push('You kicked over a mop bucket.');
    });
    g.steps.filter(q => q.t === 'swap' && q.with === id).forEach(q => out.push(`${nameOf(s, q.pid)} traded places with you.`));
    s.last[id] = (g.auto.includes(id) ? `Time ran out, so your ${card} went. ` : '') + (out.slice(-2).join(' ') || `You moved to ${g.end.pos[id]}.`);
  });
  { const by = {}; g.steps.filter(q => q.t === 'bump').forEach(q => (by[q.by] ||= new Set()).add(q.pid)); for (const [pid, who] of Object.entries(by)) (s.reel ||= []).push({ kind: 'bump', pid, who: [...who] });   // for the highlight reel
    g.steps.filter(q => q.t === 'swap').forEach(q => (s.reel ||= []).push({ kind: 'swap', pid: q.pid, with: q.with, by: (s.pos[q.with] || 0) - (s.pos[q.pid] || 0) })); }
  Object.assign(s, { pos: g.end.pos, wax: g.end.wax, keys: g.end.keys, shut: g.end.shut });
  s.players.forEach(p => { s.scores[p.pid] = s.pos[p.pid]; });
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'site') pick(s, now);
  else if (s.phase === 'pick') go(s, now);
  else if (s.phase === 'go') { land(s); if (s.go.win) { s.win = s.go.win; s.phase = 'escape'; s.round++; s.deadline = now + TIMES.escape; } else pick(s, now); }
  else if (s.phase === 'escape') { s.phase = 'over'; s.round++; s.deadline = 0; }
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

// A phone's move: { type: 'play', n: the turn it is for, card }. One tap plays it; another tap changes it until everyone is in.
export function act(s, pid, a, now = Date.now()) {
  if (a?.type !== 'play' || s.phase !== 'pick' || a.n !== s.turn || !s.hands[pid]?.includes(a.card)) return s;
  s.play[pid] = a.card; if (s.players.every(p => s.play[p.pid] !== undefined)) s.deadline = Math.min(s.deadline, now + TIMES.allIn);
  return s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const placeOf = (s, pid) => 1 + s.players.filter(p => s.pos[p.pid] > s.pos[pid]).length;
export function endAwards(s) {
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[r[0].pid][k]; return n >= min && s.stat[r[1].pid][k] < n ? [r[0].name, n] : null; }; let t;
  if ((t = top('bumps', 3))) out.push(['💥 Elbows Out', t[0], `bumped ${t[1]} thieves`]);
  if ((t = top('stuck', 3))) out.push(['🚪 Doorstop', t[0], `got stuck ${t[1]} times`]);
  if ((t = top('spills', 2))) out.push(['🧽 Worst Cleaner', t[0], `${t[1]} thieves slipped in their puddles`]);
  if ((t = top('bumped', 4))) out.push(['↩️ Two Steps Back', t[0], `was bumped ${t[1]} times`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  site: ['You are all in the museum after closing time, and there is one seat left in the van. Play a card on your phone. Just do not play the same one as everybody else.'],
  pick: ['Pick a card. Quietly.', 'Play a number. Nobody is watching. Well, I am.', 'How far this time?', 'Think about what they will play. Then do not play that.', 'Tiptoe, or make a dash for it?'],
  near: ['Somebody can see the van from here.', 'That van is getting very close.'],
  go: ['Off they creep.', 'Everybody go. Not all through the same door.', 'Here we go. Mind the vases.', 'And they are off, at a responsible speed.'],
  escape: ['And the van is gone! The rest of you, hands where I can see them.', 'One clean getaway. Several very awkward explanations.', 'Somebody made it. Everybody else, meet the security guard.'],
};
const near = s => Math.max(...Object.values(s.pos)) >= LAST - 6;
export function narration(s) {
  if (s.phase === 'site') return SAY.site[0];
  if (s.phase === 'pick') return s.turn === 1 ? '' : near(s) && s.turn % 2 ? nth(SAY.near, s.turn) : nth(SAY.pick, s.turn);
  if (s.phase === 'go') return s.turn % 2 ? nth(SAY.go, s.turn) : '';
  if (s.phase === 'escape') return nth(SAY.escape, s.seed);
  if (s.phase === 'over') return 'We have a winner, and they are not giving anything back.';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') return { sound: 'night', wait: 300 };
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'escape') return { sound: 'fanfare', wait: 500 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Clean Getaway!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) { return v.phase === 'escape' ? v.scores.map(p => (p.pid === v.win ? [p.name, 'wow', 1] : [p.name, 'sad', 0])) : []; }
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'pick' || v.card) return null;
  const c = think({ me: v.me, ...v.bot }, rnd); return c === null ? null : { type: 'play', n: v.n, card: c };
}

// ---------- views ----------
export function tvView(s) {
  return {
    phase: s.phase, n: s.turn, seed: s.seed, pos: s.pos, wax: s.wax, shut: s.shut, keys: s.keys, hands: s.hands, win: s.win, to: LAST,
    floor: s.players.map(p => ({ pid: p.pid, name: p.name, ...(s.phase === 'pick' && s.play[p.pid] !== undefined ? { in: 1 } : {}) })),
    go: s.phase === 'go' ? (({ end, ...g }) => g)(s.go) : null,
    scores: ranking(s),
  };
}
// What a card would do if nobody else moved: where it lands, and what is there.
export function peek(s, pid, card) {
  const from = s.pos[pid]; let to = Math.min(LAST, from + card); const spill = Object.keys(s.wax).map(Number).filter(w => w > from && w <= to && s.wax[w] !== pid).sort((a, b) => a - b)[0];
  if (to === LAST && !spill) return { to, what: 'The van!', k: 'van' };
  if (spill) return { to: spill, what: `${nameOf(s, s.wax[spill])}'s puddle`, k: 'bad' };
  const who = s.players.find(p => p.pid !== pid && s.pos[p.pid] === to), kind = kindOf(to);
  if (who) return { to, what: `Bumps ${who.name}`, k: 'hit' };
  if (kind === 'vent') return { to, what: `Vent to ${VENTS.find(v => v[0] === to)[1]}`, k: 'vent' };
  if (kind === 'swap' && !s.shut.includes(to)) { const l = s.players.filter(p => s.pos[p.pid] > to).sort((a, b) => s.pos[b.pid] - s.pos[a.pid])[0]; return l ? { to, what: `Trade with ${l.name}`, k: 'swap' } : { to, what: '', k: '' }; }
  if (kind === 'wax' && !s.wax[to]) return { to, what: 'Mop bucket', k: 'wax' };
  return { to, what: '', k: '' };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const n = s.players.length, v = { phase: s.phase, n: s.turn, me: pid, key: s.seed + '.' + s.turn, at: s.pos[pid], to: LAST, place: placeOf(s, pid), of: n };
  if (s.phase === 'pick') Object.assign(v, {
    last: s.last[pid] || '', free: s.keys.includes(pid), card: s.play[pid] ?? null, low: Math.min(...s.hands[pid]),
    cards: HAND.map(c => (s.hands[pid].includes(c) ? { c, ...peek(s, pid, c), match: s.players.filter(p => p.pid !== pid && s.hands[p.pid].includes(c)).length } : { c, used: 1 })),
    ...(String(pid).startsWith('bot') ? { bot: { ...board(s), hands: s.hands } } : {}),
  });
  if (s.phase === 'go') Object.assign(v, { card: s.go.plays[pid], auto: s.go.auto.includes(pid) });
  if (s.phase === 'escape' || s.phase === 'over') Object.assign(v, { won: s.win === pid, winner: nameOf(s, s.win), stat: s.stat[pid] });
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'pick') return v.card ? { wait: true, now: 'Waiting for the others.' } : { now: 'Play a card.' };
  return v.phase === 'over' || v.phase === 'spectate' ? null : { wait: true, calm: true };
}

// ---------- the TV ----------
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, done: new Set(), shake: 0, call: '' };
const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];
// Everybody's cards are open: the ones they have used are dark. That is what you need to guess theirs.
const pips = (v, pid) => `<em class="gwpips" aria-label="cards left">${HAND.map(c => `<i class="${v.hands[pid]?.includes(c) ? '' : 'x'}">${c}</i>`).join('')}</em>`;
const scoresHtml = v => `<div class="scores gwscores"><h3>Space</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span>${v.phase === 'over' ? '' : pips(v, p.pid)}<b>${p.score}</b></div>`).join('')}</div>`;
const nm = (v, pid) => v.floor.find(f => f.pid === pid)?.name || 'Someone';
export function headline(v) {
  if (v.phase === 'site') return 'First one to the van gets away!';
  if (v.phase === 'escape') return `${nm(v, v.win)} got away!`;
  if (v.phase === 'go') return 'Cards up!';
  if (v.n === 1) return 'Play a card on your phone!';
  const top = v.scores[0], left = v.to - top.score; return left <= 6 ? `${top.name} is ${left} from the van!` : 'Play a card!';
}
// What the TV says while a step plays.
export function stepLine(v, st) {
  const a = nm(v, st.pid);
  return { go: () => (st.to === v.to ? `${a} makes it to the van!` : `${a} plays ${st.card}`), bump: () => `${nm(v, st.by)} bumps ${a}!`, vent: () => `${a} takes the vent!`, swap: () => `${a} trades places with ${nm(v, st.with)}!`, slip: () => `${a} slips in ${nm(v, st.by)}'s puddle!`, spill: () => `${a} kicks over a bucket!` }[st.t]();
}
const headHtml = v => `<div class="gwhead">${v.n && v.phase !== 'escape' ? `<p class="gwchip">Turn ${v.n}</p>` : ''}<h2 class="gwcall">${esc(headline(v))}</h2></div>`;
const panelKey = v => `${v.seed}.${v.floor.length}`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stop();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  el.innerHTML = `<div class="stage gwstage ${v.fresh ? 'enter' : ''}"><div class="panel gwpanel" data-gw="${panelKey(v)}"><div class="gwhall" id="gwhall"></div>${headHtml(v)}<div class="gwfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  const host = el.querySelector('#gwhall');
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'gwcanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); }
  host.append(E.cv); setView(v); loadArt(); if (!E.raf) E.raf = requestAnimationFrame(frame);
}
// One game keeps one canvas: only the words over it and the list beside it change.
export function keepTV(v, el) {
  const p = el.querySelector('.gwpanel'), list = el.querySelector('.gwscores');
  if (v.fresh || v.phase === 'over' || !p || !E.cv?.isConnected || p.dataset.gw !== panelKey(v)) return false;
  const order = [...list.querySelectorAll('.srow b')].map(b => b.textContent).join(), want = v.scores.map(q => q.score).join(); if (order !== want) return false;
  const h = headHtml(v), hd = p.querySelector('.gwhead'); if (hd && (E.head !== h || E.call)) { hd.outerHTML = h; E.head = h; E.call = ''; }
  setView(v); return true;
}
function setView(v) { const key = `${v.seed}.${v.n}.${v.phase}`; if (key !== E.key) { E.done.clear(); E.key = key; E.t0 = performance.now(); } E.v = v; }
function stop() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; }

// ---- art ----
const ART = {}, FW = 3.0; let BODY = null;
export function loadArt() {
  if (BODY !== null || typeof Image === 'undefined') return; BODY = 0;
  const at = n => new URL(`../../art/getaway/${n}?v=${REV}`, import.meta.url).href;
  for (const n of ['hall', 'body', 'tint', 'hats', 'spill', 'van']) { const im = new Image(); im.onload = () => { ART[n] = im; }; im.src = at(n + '.webp'); }
  fetch(at('body.json')).then(r => r.json()).then(j => { BODY = j; }).catch(() => { BODY = null; });
}
// Every picture is redrawn once at the size it is shown, so a frame only copies pixels and never scales them.
const FIT = new Map();
function fit(id, im, cells, px, py = px) {
  const k = `${id}.${px}x${py}`, was = FIT.get(k); if (was) return was;
  const c = document.createElement('canvas'); c.width = cells * px; c.height = py; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, py);
  if (FIT.size > 60) FIT.clear(); FIT.set(k, c); return c;
}
// One player's strip of poses in their colour, F pixels a pose.
const SHEETS = new Map();
function sheet(color, F) {
  if (!BODY || !ART.body || !ART.tint) return null;
  let c = SHEETS.get(color + F); if (c) return c;
  const w = F * BODY.poses.length, h = F, t = document.createElement('canvas'); t.width = w; t.height = h; const y = t.getContext('2d');
  y.drawImage(ART.tint, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, w, h);
  c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.drawImage(ART.body, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(ART.body, 0, 0, w, h);
  if (SHEETS.size > 24) SHEETS.clear(); SHEETS.set(color + F, c); return c;
}
const INK = '#0a101c', PLAIN = ['#ff5f57', '#ffd84a', '#2f8cff', '#7be36b', '#c79bff', '#ff9b3d', '#26c6b0', '#ff5fb0'];
function faceFor(pid) {
  let a = E.A.get(pid); if (!a) { a = { pid, i: E.A.size, bob: (E.A.size * 1.7) % 6 }; E.A.set(pid, a); }
  const i = document.querySelector(`.gwfaces [data-pid="${CSS.escape(pid)}"]`); if (!i || (i.innerHTML && i.innerHTML === a.html)) return a;
  const set = c => { a.face = c; a.rev = (a.rev || 0) + 1; };
  if (!i.innerHTML) {   // the sample round's players have no characters: a plain head in a colour of their own
    if (a.face || performance.now() - E.t0 < 300) return a;
    const c = document.createElement('canvas'), n = a.i; c.width = c.height = 128; const x = c.getContext('2d'); a.html = ''; a.color = PLAIN[n % PLAIN.length];
    x.fillStyle = PLAIN[(n + 3) % PLAIN.length]; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const q of [44, 84]) { x.beginPath(); x.arc(q, 54, 15, 0, 7); x.fill(); } x.fillStyle = INK; for (const q of [46, 82]) { x.beginPath(); x.arc(q, 55, 7, 0, 7); x.fill(); } x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = INK; x.beginPath(); x.arc(64, 74, 18, 0.4, 2.74); x.stroke();
    set(c); return a;
  }
  a.html = i.innerHTML; a.color = i.style.getPropertyValue('--pc') || '#ffd84a';
  const img = i.querySelector('img'), svg = i.querySelector('svg'), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (img || svg) { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 128, 128); set(c); }; im.src = img ? img.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"')); }
  else { x.font = '100px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 64, 70); set(c); }
  return a;
}
const TAGS = new Map();
function made(k, draw) { let c = TAGS.get(k); if (!c) { c = document.createElement('canvas'); draw(c, c.getContext('2d')); if (TAGS.size > 300) TAGS.clear(); TAGS.set(k, c); } return c; }
const tag = (text, px, fill = '#fff') => made(`${text}|${px}|${fill}`, (c, x) => {
  const font = `900 ${px}px Outfit, system-ui, sans-serif`; x.font = font; const lw = Math.ceil(px * 0.26); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = INK; x.fillStyle = fill; x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
});
// A playing card: cream, or red when it is stuck; face down before the flip.
const card = (n, h, look) => made(`card${n}|${h}|${look}`, (c, x) => {
  const w = Math.round(h * 0.74), m = 4; c.width = w + m * 2; c.height = h + m * 2; x.fillStyle = INK; x.beginPath(); x.roundRect(0, 0, w + m * 2, h + m * 2, h * 0.17); x.fill(); x.fillStyle = look === 'down' ? '#7c1a2b' : look === 'stuck' ? '#ff6256' : '#fbf1da'; x.beginPath(); x.roundRect(m, m, w, h, h * 0.13); x.fill();
  if (look === 'down') { x.strokeStyle = '#d9a94a'; x.lineWidth = Math.max(2, h * 0.05); x.beginPath(); x.roundRect(m + h * 0.1, m + h * 0.1, w - h * 0.2, h * 0.8, h * 0.08); x.stroke(); } else { x.font = `900 ${Math.round(h * 0.74)}px Outfit, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = look === 'stuck' ? '#fff' : '#241018'; x.fillText(n, c.width / 2, c.height * 0.54); }
});
const keyPic = h => made('key' + h, (c, x) => {
  c.width = Math.round(h * 1.9); c.height = h; const q = h / 2; for (const [w, col] of [[h * 0.42, INK], [h * 0.2, '#ffd24a']]) { x.strokeStyle = x.fillStyle = col; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.arc(q, q, h * 0.24, 0, 7); x.stroke(); x.beginPath(); x.moveTo(q + h * 0.26, q); x.lineTo(h * 1.62, q); x.moveTo(h * 1.24, q); x.lineTo(h * 1.24, q + h * 0.22); x.moveTo(h * 1.54, q); x.lineTo(h * 1.54, q + h * 0.24); x.stroke(); }
});
const put = (x, c, cx, cy, k = 1, al = 1, sx = 1) => { x.globalAlpha = al; x.drawImage(c, cx - (c.width * k * sx) / 2, cy - (c.height * k) / 2, c.width * k * sx, c.height * k); x.globalAlpha = 1; };
const short = (n, m = 10) => (n.length > m ? n.slice(0, m - 1) + '…' : n);
const clamp = q => Math.max(0, Math.min(1, q)), ease = q => 1 - (1 - q) ** 3, soft = q => q * q * (3 - 2 * q);
let mod = null; const snd = n => { if (mod) { try { mod.play(n); } catch {} } else import('../sfx.js').then(m => { mod = m; m.play(n); }).catch(() => {}); };
const HIT = ['noise-punch', 'noise-boing', 'thud'], SLIP = ['noise-slidedown', 'noise-squeakyshoe'];
const STEP_SND = { vent: () => 'noise-slideup', swap: () => 'swoosh-steal', spill: () => 'guess-pour', slip: i => SLIP[i % 2], bump: i => HIT[i % 3], go: () => 'noise-wetsteps' };

// Where the k-th of n thieves waits by the rope, in picture units.
export function slot(k, n) { const row = n <= 4 ? n : Math.ceil(n / 2), r = Math.floor(k / row), inRow = r ? n - row : row; return [SPOTS[0][0] + (k % row - (inRow - 1) / 2) * 4.9 + (r ? 0 : n > 4 ? 1.2 : 0), SPOTS[0][1] + (n > 4 ? (r ? 5 : -1.5) : 0)]; }
const DOOR = [84.5, 82.5], VAN = [91.2, 80.5];     // the van's back doors, and the middle of its picture
// A place part of the way along the carpet: q runs from 0 (the start) to LAST.
function on(q, home) { const i = Math.min(LAST - 1, Math.floor(q)), f = q - i, P = j => (j === 0 ? home : j === LAST ? DOOR : SPOTS[j]), a = P(i), b = P(i + 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }

// The whole board at one moment of the turn: who is where, doing what, and what is on the floor.
export function scene(v, el) {
  const n = v.floor.length, G = v.go, at = { ...v.pos }, wax = { ...v.wax }, shut = [...v.shut], act = {}, over = new Set(), now = [];
  if (G) for (const st of G.steps) {
    if (el < st.at) break; const q = clamp((el - st.at) / st.ms); if (q < 1) now.push(st);
    if (st.t === 'go') over.add(st.pid); if (st.t === 'slip') delete wax[st.from]; if (st.t === 'spill') wax[st.from] = st.pid; if (st.t === 'swap') shut.push(st.from);
    if (q >= 1) { at[st.pid] = st.to; if (st.t === 'swap') at[st.with] = st.from; } else { act[st.pid] = { ...st, q }; if (st.t === 'swap') act[st.with] = { ...st, from: st.to, to: st.from, q }; }
  }
  const pub = v.floor.map((f, k) => {
    const home = slot(k, n), P = i => (i === 0 ? home : i === LAST ? DOOR : SPOTS[i]), a = act[f.pid], i = at[f.pid]; let [x, y] = P(i), pose = 'idle', up = 0, turn = 0, size = 1, left = i < LAST && P(i + 1)[0] < x - 1;
    if (a) {
      const A = P(a.from), B = P(a.to);
      if (a.t === 'go') { const d = a.to - a.from, z = a.from + d * a.q, w = on(Math.min(z, a.to - 1e-6), home); [x, y] = w; const g = on(Math.min(z + 0.05, a.to), home); left = g[0] < w[0] - 0.02; pose = Math.floor(z * 2) % 2 ? 'sneaka' : 'sneakb'; up = Math.abs(Math.sin(z * Math.PI)) * 0.16; if (a.to === LAST) size = 1 - 0.5 * clamp((a.q - 0.86) / 0.14); }
      else if (a.t === 'spill') { pose = 'stuck'; up = Math.sin(a.q * Math.PI) * 0.12; }
      else if (a.t === 'vent') { const h = a.q < 0.5; [x, y] = h ? A : B; size = h ? 1 - soft(a.q * 2) : ease(a.q * 2 - 1); up = h ? 0 : Math.sin((a.q * 2 - 1) * Math.PI) * 0.25; pose = h ? 'idle' : 'cheer'; }
      else { const z = a.t === 'swap' ? soft(a.q) : ease(a.q); x = A[0] + (B[0] - A[0]) * z; y = A[1] + (B[1] - A[1]) * z; up = Math.sin(z * Math.PI) * (a.t === 'swap' ? 0.55 : a.t === 'slip' ? 0.18 : 0.45); pose = 'fall'; turn = a.t === 'swap' ? 0 : -z * 6.283; if (a.t === 'swap') pose = 'cheer'; }
    }
    return { f, k, x, y, i, a, pose, up, turn, size, left, over: over.has(f.pid) };
  });
  return { pub, wax, shut, now };
}

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const lite = document.body.classList.contains('lite'), cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (lite ? 800 : 1100) / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  // Only gentle bobbing while people pick, so every other frame is plenty there.
  const el = Math.max(0, t - E.t0), size = w + 'x' + h, live = v.phase === 'go' || v.phase === 'escape'; if (!live && el > 900 && E.size === size && t - (E.drew || 0) < 30) return;
  E.drew = t; E.size = size;
  const x = E.ctx, ts = t / 1000, G = v.phase === 'go' ? v.go : null, PX = q => (q / 100) * w, PY = q => (q / 100) * h, once = (id, f) => { if (!E.done.has(id)) { E.done.add(id); f(); } };
  const many = v.floor.length > 6, F = Math.round(h * (many ? 0.17 : 0.18)), np = Math.round(h * (many ? 0.03 : 0.033)), hs = Math.round((F / FW) * 1.25), S = scene(v, el), jam = G && el > SHOW.start && G.jams.length;
  if (G) {
    if (el > SHOW.flip) once('flip', () => snd('page'));
    if (jam) once('jam', () => { snd('buzzer'); say('Same card! Only one gets through.'); });
    G.steps.forEach((st, i) => { if (el >= st.at) once('s' + i, () => { say(stepLine(v, st)); snd(st.to === LAST ? 'win' : STEP_SND[st.t](i)); if (st.t === 'bump' || st.t === 'slip') E.shake = 1; }); });
  } else if (v.phase === 'escape') { once('car', () => snd('guess-carstart')); if (el > 1500) once('siren', () => snd('noise-siren')); }
  E.shake *= 0.86; const sh = E.shake > 0.03 ? E.shake * h * 0.007 : 0;
  x.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh : 0, sh ? Math.cos(t * 0.11) * sh : 0);
  if (ART.hall) x.drawImage(fit('hall', ART.hall, 1, w, h), 0, 0); else { x.fillStyle = '#101a2a'; x.fillRect(0, 0, w, h); }

  // On the floor: used-up trick paintings go dark, puddles lie where they were kicked over.
  for (const i of S.shut) { const X = PX(SPOTS[i][0]), Y = PY(SPOTS[i][1]); x.fillStyle = '#080c16e0'; x.beginPath(); x.ellipse(X, Y, w * 0.029, h * 0.035, 0, 0, 7); x.fill(); put(x, tag('✕', Math.round(h * 0.03), '#7b8296'), X, Y); }
  const pw = Math.round(w * 0.082), ph = Math.round(pw * 0.94); if (ART.spill) for (const i of Object.keys(S.wax)) x.drawImage(fit('spill', ART.spill, 1, pw, ph), Math.round(PX(SPOTS[i][0]) - pw / 2), Math.round(PY(SPOTS[i][1]) - ph * 0.62));

  // The van, with its lights on; once somebody is in it, it goes.
  const away = v.phase === 'escape' ? Math.max(0, (el - 500) / 1500) ** 2 : 0, vw = Math.round(w * 0.21), vh = Math.round(vw * 0.75), vx = PX(VAN[0]) + away * w * 0.3 + (live && v.phase === 'escape' && !away ? Math.sin(t * 0.06) * w * 0.001 : 0), vy = PY(VAN[1]);
  const van = () => { if (away < 1.2 && ART.van) x.drawImage(fit('van', ART.van, 1, vw, vh), Math.round(vx - vw / 2), Math.round(vy - vh / 2)); };
  let vanUp = false;

  const S0 = BODY ? BODY.ground / BODY.frame : 0.83, list = S.pub.filter(p => !(v.phase === 'escape' && p.f.pid === v.win) && !(p.i === LAST && !p.a)).sort((p, q) => p.y - q.y || p.k - q.k), marks = [];
  x.fillStyle = '#04070d'; x.globalAlpha = 0.5; for (const p of list) if (p.size > 0.2) { x.beginPath(); x.ellipse(PX(p.x), PY(p.y) + F * 0.02, F * 0.18 * p.size, F * 0.065 * p.size, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
  if (v.phase === 'escape' && el > 1500) for (const p of list) { x.globalAlpha = 0.3 + 0.1 * Math.sin(ts * 9 + p.k); x.fillStyle = '#fff3c0'; x.beginPath(); x.ellipse(PX(p.x), PY(p.y), F * 0.42, F * 0.17, 0, 0, 7); x.fill(); x.globalAlpha = 1; }   // caught in the torchlight
  for (const p of list) {
    if (!vanUp && p.y > 82.4) { van(); vanUp = true; }
    const a = faceFor(p.f.pid), stuck = G && jam && !p.over && G.jams.some(j => j.who.includes(p.f.pid) && !j.through.includes(p.f.pid)), caught = v.phase === 'escape' && el > 1500;
    const pose = caught ? 'cheer' : stuck && el < SHOW.start + SHOW.jam ? 'stuck' : p.pose, sh2 = sheet(a.color || '#ffd84a', F), pi = BODY ? Math.max(0, BODY.poses.indexOf(pose)) : 0, sx = p.left ? -1 : 1;
    const jig = stuck && el < SHOW.start + 700 ? Math.sin(t * 0.05) * F * 0.03 : 0, X = PX(p.x) + jig, Y = PY(p.y) - p.up * F - (p.a || caught ? 0 : Math.abs(Math.sin(ts * 2 + a.bob)) * 0.02 * F);
    let up = Y - F * 0.86;
    if (sh2 && p.size > 0.03) {
      const hd = BODY.head[pi], k = F / BODY.frame, hx = (hd[0] - BODY.frame / 2) * k, hy = (hd[1] - BODY.ground) * k, hp = Math.round(hs * 1.06), mid = -F * 0.36;
      x.save(); x.translate(Math.round(X), Math.round(Y)); if (p.size !== 1) x.scale(p.size, p.size); if (p.turn) { x.translate(0, mid); x.rotate(p.turn * sx); x.translate(0, -mid); } if (sx < 0) x.scale(-1, 1);
      x.drawImage(sh2, pi * F, 0, F, F, -Math.round(F / 2), -Math.round(S0 * F), F, F);
      if (a.face) { x.save(); x.translate(hx, hy); if (sx < 0) x.scale(-1, 1); x.drawImage(fit(a.pid + '.' + a.rev, a.face, 1, hs), -hs / 2, -hs / 2); x.restore(); }
      if (ART.hats) x.drawImage(fit('hats', ART.hats, 3, hp), (a.i % 3) * hp, 0, hp, hp, Math.round(hx - hp / 2), Math.round(hy - hs * 0.4 - hp / 2), hp, hp);
      x.restore(); up = Y + hy - hs * 0.8;
    }
    marks.push({ p, X, Y: PY(p.y), up, stuck });
  }
  if (!vanUp) van();
  // Names, cards, keys and the big words, over everybody.
  // Two rows wait at the start with little room: the back row wears its names on top, the front row holds its cards.
  const rows = v.floor.length > 4, rowN = Math.ceil(v.floor.length / 2), names = [], ch = Math.round(h * (many ? 0.062 : 0.07));
  for (const { p, X, Y, up, stuck } of marks) {
    const start = p.i === 0 && !p.a, back = start && rows && p.k < rowN, front = start && rows && p.k >= rowN, cs = start ? Math.round(ch * 0.8) : ch;
    if (!p.a) {
      const n = tag(short(p.f.name, many ? 8 : 10), np); let ny = back ? up - np * 0.35 : Y + np * 1.15; while (!back && names.some(q => Math.abs(q[0] - X) < (q[2] + n.width) / 2.25 && Math.abs(q[1] - ny) < np * 0.95)) ny += np * 0.5;
      names.push([X, ny, n.width]); put(x, n, Math.max(n.width / 2, Math.min(w - n.width / 2, X)), Math.min(h - np * 0.7, ny));
    }
    const cy = back ? up - np * 1.05 - cs * 0.5 : front ? Y - F * 0.24 : Math.max(h * 0.12, up - ch * 0.42);
    if (v.phase === 'pick') { const key = v.keys.includes(p.f.pid); if (key) put(x, keyPic(Math.round(h * 0.036)), X, (front ? up - ch * 0.2 : cy) - (p.f.in ? ch * 0.72 : 0)); if (p.f.in) put(x, card(0, Math.round(ch * 0.8), 'down'), X, cy); }
    if (G) {
      const q = clamp((el - SHOW.flip) / 260), done = p.over && !p.a, wait = !p.over; if (done && !stuck) continue; if (!wait && p.a?.t !== 'go') continue;
      put(x, card(G.plays[p.f.pid], cs, q < 0.5 ? 'down' : stuck ? 'stuck' : ''), X, cy, 1, stuck && el > SHOW.start + SHOW.jam ? 0.6 : 1, Math.max(0.06, Math.abs(1 - q * 2)));
      if (jam && start) { const won = G.jams.some(j => j.through.includes(p.f.pid)); if (stuck || won) put(x, tag(stuck ? '✕' : '✓', Math.round(h * 0.034), stuck ? '#ff8a7d' : '#8df0a0'), X + cs * 0.42, cy - cs * 0.42); }   // no room for words here
      else if (jam && el < SHOW.start + SHOW.jam) { if (stuck) put(x, tag('STUCK!', Math.round(h * 0.036), '#ff8a7d'), X, cy - ch * 0.82); else if (G.jams.some(j => j.through.includes(p.f.pid))) G.had.includes(p.f.pid) ? put(x, keyPic(Math.round(h * 0.042)), X, cy - ch * 0.82) : put(x, tag('THROUGH', Math.round(h * 0.03), '#8df0a0'), X, cy - ch * 0.8); }
    }
  }
  for (const st of S.now) if (st.t === 'bump' || st.t === 'slip') { const q = clamp((el - st.at) / st.ms), [bx, by] = SPOTS[st.from]; put(x, tag(st.t === 'bump' ? 'BUMP!' : 'SPLAT!', Math.round(h * 0.06), st.t === 'bump' ? '#ffb347' : '#8fe0ff'), PX(bx), Math.max(h * 0.16, PY(by) - F * 1.05), 0.6 + 0.4 * ease(clamp(q * 4)), 1 - q ** 4); }
  if (v.phase === 'escape' && el > 1500) { x.fillStyle = Math.floor(ts * 2.4) % 2 ? '#ff2a3c' : '#2a5cff'; x.globalAlpha = 0.13; x.fillRect(0, 0, w, h); x.globalAlpha = 1; }
}
function say(text) { const c = document.querySelector('.gwpanel .gwcall'); if (c && c.textContent !== text) c.textContent = text; E.call = text; }

// ---------- the phone ----------
const PH = { key: '', v: null, mine: null, send: null };
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🚐 Watch the museum</h2><p class="say">You are watching this game.</p>'; return; }
  let h = v.phase === 'over' ? '' : `<p class="gwat"><b>${v.at ? `Space ${v.at}` : 'At the start'}</b><span>${v.at ? `${ORD[v.place]} of ${v.of} · ` : ''}${v.to - v.at} to the van</span></p>`;
  if (v.phase === 'site') h += `<div class="huntbig ready">🚐<b>First to the van wins</b></div><p class="say center">Each turn, play a card from 1 to 6 in secret. Same card as somebody else? Only the one furthest back gets through.</p>`;
  else if (v.phase === 'pick') h += `<div class="gwnews" id="gwnews"></div><p class="gwstate" id="gwstate"></p><div class="gwhand" id="gwhand" data-key="${esc(v.key)}" role="group" aria-label="Your cards"></div>`;
  else if (v.phase === 'go') h += `<div class="gwbig"><span>${v.card}</span></div><p class="say center">${v.auto ? `Time ran out, so your ${v.card} was played. ` : `You played ${v.card}. `}Watch the TV.</p>`;
  else if (v.phase === 'escape') h += v.won ? payCard(v.key + 'e', 'You got away!', 0, true, 'And you kept the painting.') : payCard(v.key + 'e', `${v.winner} got away`, 0, false, 'The security guard would like a word with you.');
  else if (v.phase === 'over') h += `<h2 class="${v.won ? 'win' : ''}">${v.won ? '🏆 You won!' : `🚐 ${esc(v.winner)} wins!`}</h2><p class="say center">${v.won ? 'A clean getaway.' : `You finished ${ORD[v.place]}, ${v.to - v.at} ${v.to - v.at === 1 ? 'space' : 'spaces'} from the van.`} You bumped ${v.stat.bumps} ${v.stat.bumps === 1 ? 'thief' : 'thieves'} and got stuck ${v.stat.stuck} ${v.stat.stuck === 1 ? 'time' : 'times'}.</p>`;
  el.innerHTML = h; if (v.phase === 'pick') hand(el);
}
export function patchPhone(v, panel, send) {
  if (v.phase !== 'pick' || panel.querySelector('#gwhand')?.dataset.key !== v.key) return false;
  PH.send = send; PH.v = v; hand(panel); return true;
}
const setHtml = (e, h) => { if (e && e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; return true; } return false; };
function hand(el) {
  const v = PH.v, news = (v.free ? '<b class="gwkey">🔑 You have a key: nothing can hold you up this turn.</b>' : '') + (v.last ? `<span>${esc(v.last)}</span>` : v.free ? '' : '<span>The TV shows which cards everyone has left.</span>');
  setHtml(el.querySelector('#gwnews'), news);
  const st = el.querySelector('#gwstate'); st.className = 'gwstate' + (v.card ? ' in' : ''); setHtml(st, v.card ? `✓ You played ${v.card}. <small>Tap another card to change it.</small>` : `Not played yet. <small>If time runs out, your ${v.low} goes.</small>`);
  const h = v.cards.map(c => (c.used ? `<span class="gwcard used" aria-label="${c.c}, used"><b>${c.c}</b><small>Used</small></span>` : `<button type="button" class="gwcard${v.card === c.c ? ' on' : ''} ${c.k}" data-card="${c.c}" aria-pressed="${v.card === c.c}"><b>${c.c}</b><small class="gwto">${c.k === 'van' ? 'The van!' : `to ${c.to}`}</small><small class="gwwhat">${c.k === 'van' ? '' : esc(c.what)}</small><em>${v.card === c.c ? '✓ Played' : c.match ? `${c.match} could match` : 'All yours'}</em></button>`)).join('');
  if (setHtml(el.querySelector('#gwhand'), h)) el.querySelectorAll('.gwcard[data-card]').forEach(b => (b.onclick = () => { if (PH.v.card !== +b.dataset.card) PH.send({ type: 'play', n: PH.v.n, card: +b.dataset.card }); }));
}

// A latecomer drops in just behind the last thief.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  const pos = s.go ? s.go.end.pos : s.pos, low = Math.max(0, Math.min(...s.players.map(q => Math.min(pos[q.pid], s.pos[q.pid]))) - 1);
  s.players.push({ pid: p.pid, name: p.name }); s.pos[p.pid] = low; s.scores[p.pid] = low; s.hands[p.pid] = [...HAND]; s.stat[p.pid] = stat0(); s.last[p.pid] = 'You dropped in at the back.';
  if (s.go) { s.go.end.pos[p.pid] = low; s.go.plays[p.pid] ??= 1; s.go.late = [...(s.go.late || []), p.pid]; }
}

// The highlight reel (js/reel.js): the best swap of the escape, the biggest bump, and who got out.
export function reelPicks(s) {
  const all = s.reel || [];
  return [all.filter(x => x.kind === 'swap' && x.by > 1).sort((a, b) => b.by - a.by)[0], all.filter(x => x.kind === 'bump').sort((a, b) => b.who.length - a.who.length)[0]].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'swap' ? quote({ kick: 'Now you see me', text: `Swapped ${x.by} spaces ahead`, by: [N(x.pid)], byLine: 'Slick move by', crowd: [N(x.with)], mood: 'sad', foot: `${N(x.with)} was right there a second ago` })
    : quote({ kick: 'Coming through!', text: x.who.length === 1 ? `Bumped ${N(x.who[0])}` : `Bumped ${x.who.length} players at once`, by: [N(x.pid)], byLine: 'That was', crowd: x.who.map(N), mood: 'sad', foot: 'So much for a quiet escape', end: 'cheer' }));
}
