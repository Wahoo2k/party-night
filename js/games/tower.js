// Top of the List (5 Dec): a ranked list of ten. Everyone
// types answers at the same time. Each right answer lights its floor of the tower (the answer itself stays hidden until
// the end, so nobody can copy). Three wrong guesses and you're out for that list. Then the tower is revealed from the
// tenth floor up: lower floors pay more, and an answer only you found pays double.
// 8 Dec (Tom, C058): on screen the tower is a mountain trail with ten camps, camp 1 at the summit (a floor in the code).
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { isRude } from '../names.js';
import { LISTS } from './tower-bank.js';
import { freshOrder } from './cards.js';
import { line, winnerLine } from './say.js';
import { knows, skill, wrong } from './bot-brain.js';

export const meta = {
  id: 'tower',
  name: 'Top of the List',
  min: 1,
  max: 16,
  blurb: 'Name the top ten. The rarer the answer, the bigger the points.',
};
export const REV = '2026-12-24-kept';   // 24 Dec: Done shows what the strikes you have left pay
export const STRIKES = 3, FINAL = 2;
// A strike you never used pays when you tap Done (24 Dec, Tom's pick): guess on, or stop and take it? You need at least
// one right answer first, so nobody is paid for sitting a list out. The clock running out pays nothing.
export const KEPT = 150;
export const TIMES = { last: 15000, type: 60000, step: 1300, result: 6000 };
export const worth = k => 50 + 50 * (k + 1);   // floor 1 (top) 100 … floor 10 550

// Loose matching: case, accents, spaces and "the" don't matter; one slip in a longer word is fine.
export const norm = t => String(t || '').toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/^the\s+/, '').replace(/^(mt|mount|lake|saint|st)\b\.?\s+/, '').replace(/[^a-z0-9]/g, '');
// Two-letter names for U.S. states count in any list of states ("NY", "TX"), where that isn't another answer already.
const STATES = { alabama: 'al', alaska: 'ak', arizona: 'az', arkansas: 'ar', california: 'ca', colorado: 'co', connecticut: 'ct', delaware: 'de', florida: 'fl', georgia: 'ga', hawaii: 'hi', idaho: 'id', illinois: 'il', maryland: 'md', massachusetts: 'ma', michigan: 'mi', montana: 'mt', nevada: 'nv', newhampshire: 'nh', newjersey: 'nj', newmexico: 'nm', newyork: 'ny', northcarolina: 'nc', ohio: 'oh', oklahoma: 'ok', oregon: 'or', pennsylvania: 'pa', rhodeisland: 'ri', southcarolina: 'sc', southdakota: 'sd', tennessee: 'tn', texas: 'tx', utah: 'ut', vermont: 'vt', virginia: 'va', washington: 'wa', westvirginia: 'wv', wisconsin: 'wi', wyoming: 'wy' };
const words = (list, it) => (/states/i.test(list.title) && STATES[norm(it[0])] ? [...it, STATES[norm(it[0])]] : it);
function near(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, d = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return d + (a.length - i) + (b.length - j) <= 1;
}
// Which floor a guess finds, for a player who already found some: the first matching floor they don't have yet.
export function floorFor(list, guess, have = []) {
  const g = norm(guess); if (!g) return -1;
  // An answer typed exactly right counts as itself before one slip is forgiven ("2 Samuel" is not "1 Samuel").
  const match = ok => list.items.map((it, k) => (words(list, it).some(x => ok(norm(x))) ? k : -1)).filter(k => k >= 0);
  const exact = match(x => x === g), hits = exact.length ? exact : match(x => near(x, g));
  const fresh = hits.find(k => !have.includes(k));
  return fresh ?? (hits.length ? -2 : -1);   // -2: right, but already found
}

// opts.noUS (the US-content filter) leaves out lists marked us.
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const n = opts.short ? 3 : opts.long ? 7 : 5;
  const f = freshOrder(LISTS.length, prev, n, rnd);
  // At most one U.S.-only list a game (6 Dec: one game dealt three of five).
  const s = {
    game: 'tower', players: players.map(p => ({ pid: p.pid, name: p.name })), lists: (() => { let us = 0; const ord = opts.kidsOn ? [...f.order.filter(i => LISTS[i].family), ...f.order.filter(i => !LISTS[i].family)] : f.order; return ord.filter(i => !LISTS[i].us || (!opts.noUS && ++us <= 1)).slice(0, n); })(), seenIdx: f.seenIdx, i: 0, round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
  };
  begin(s, Date.now());
  return s;
}
const L = s => LISTS[s.lists[s.i]];
const last = s => s.i === s.lists.length - 1;
function begin(s, now) { s.phase = 'type'; s.found = {}; s.misses = {}; s.done = {}; s.log = {}; s.solo = null; s.step = 0; s.result = null; s.round++; s.deadline = now + TIMES.type; }
const finders = (s, k) => s.players.filter(p => (s.found[p.pid] || []).includes(k)).map(p => p.pid);
const keptPay = (s, pid) => ((s.found[pid] || []).length ? Math.max(0, STRIKES - (s.misses[pid] || 0)) * KEPT * (last(s) ? FINAL : 1) : 0);   // what tapping Done pays right now
const kept = (s, pid) => (s.done[pid] || (s.found[pid] || []).length >= 10 ? keptPay(s, pid) : 0);
function toReveal(s, now) {
  const k2 = last(s) ? FINAL : 1, gain = Object.fromEntries(s.players.map(p => [p.pid, kept(s, p.pid)]));
  for (let k = 0; k < 10; k++) { const who = finders(s, k); for (const pid of who) gain[pid] += worth(k) * (who.length === 1 && s.players.length > 1 ? 2 : 1) * k2; }
  for (let k = 0; k < 10; k++) { const who = finders(s, k), n = s.players.length; if (n > 1 && (who.length === 1 || (!who.length && k < 3) || who.length === n)) (s.reel ||= []).push({ l: s.lists[s.i], k, who }); }   // for the highlight reel
  s.result = { gain, kept: Object.fromEntries(s.players.map(p => [p.pid, kept(s, p.pid)])), before: { ...s.scores } };
  s.phase = 'reveal'; s.step = 0; s.round++; s.stepAt = now + 1500; s.deadline = 0;
}
// The tower lights from the tenth floor up, one floor per step; then the scores land.
function stepReveal(s, now) {
  s.step++;
  if (s.step <= 10) s.stepAt = now + TIMES.step;
  else { for (const [pid, g] of Object.entries(s.result.gain)) s.scores[pid] += g; s.phase = 'result'; s.round++; s.stepAt = 0; s.deadline = now + TIMES.result; }
}
const out = (s, pid) => (s.misses[pid] || 0) >= STRIKES || (s.found[pid] || []).length >= 10 || !!s.done[pid];
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid) || s.phase !== 'type' || out(s, pid)) return s;
  if (a.type === 'done') s.done[pid] = true;
  else if (a.type === 'guess') {
    const t = String(a.text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}<>{}\[\]\\`]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!t || isRude(t)) return s;
    const have = s.found[pid] || [], k = floorFor(L(s), t, have);
    const log = (s.log[pid] = s.log[pid] || []);
    if (k >= 0) { s.found[pid] = [...have, k]; log.push({ t, ok: true }); }
    else if (k === -2) log.push({ t, ok: true, again: true });
    else { s.misses[pid] = (s.misses[pid] || 0) + 1; log.push({ t, ok: false }); }
    if (log.length > 14) log.shift();
  } else return s;
  if (s.players.every(p => out(s, p.pid))) { toReveal(s, now); return s; }
  // One climber left: fifteen seconds more, not the whole clock (24 Dec: up to 50 s of everyone else watching).
  const left = s.players.filter(p => !out(s, p.pid));
  if (s.players.length > 2 && left.length === 1 && !s.solo) { s.solo = left[0].pid; s.deadline = Math.min(s.deadline, now + TIMES.last); }
  return s;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'type') toReveal(s, now);
  else if (s.phase === 'reveal') { while (s.phase === 'reveal') stepReveal(s, now); }
  else if (s.phase === 'result') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.i++; begin(s, now); } }
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'reveal') { if (now >= s.stepAt) stepReveal(s, now); return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const pick = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];
// The floor being lit at this step (step 1 lights floor 10, the last).
const litFloor = s => 10 - s.step;
export function narration(s) {
  if (s.phase === 'type') return s.i === 0 ? `Welcome to Top of the List! ${L(s).title}. Type every one you can think of. Three wrong guesses and you're out. Go!`
    : last(s) ? `Final list, double points. ${L(s).title}. ${line('go')}` : `Next list. ${L(s).title}. ${line('go')}`;
  if (s.phase === 'reveal' && s.step === 0) return pick(['Let\'s light up the trail, from the bottom.', 'Pens down. Here comes the mountain.', 'Time to see who climbed highest.'], s.i);
  if (s.phase === 'result') { const all = s.players.reduce((a, p) => a + (s.found[p.pid] || []).length, 0); return all === 0 ? line('wrong') : pick(['There\'s your mountain.', 'Not bad, team.', 'Some impressive climbing.'], s.i); }
  if (s.phase === 'over') return 'That\'s Top of the List. Top marks, all round.';
  return '';
}
export function cue(s) {
  if (s.phase === 'type') return s.i === 0 ? { sound: 'fanfare', wait: 1400, title: 'Top of the List', sub: L(s).title } : { sound: last(s) ? 'drumroll' : 'join', wait: 900, title: last(s) ? 'Final list' : `List ${s.i + 1}`, sub: L(s).title };
  if (s.phase === 'reveal') return { sound: 'drumroll', wait: 400 };
  if (s.phase === 'result') return { sound: 'safe', wait: 200 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
export function cueEvent(s) {
  if (s.phase !== 'reveal' || !s.step || s.step > 10) return null;
  const who = finders(s, litFloor(s));
  return { id: `tw${s.i}.${s.step}`, sound: who.length ? (who.length === 1 && s.players.length > 1 ? 'lead' : 'board-ding') : 'thud' };
}
// Bots know a few answers, slowly; now and then they guess wrong.
// A bot knows some of the ten and not others, the famous ones most, and guesses near misses in between (22 Dec).
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'type' || v.out || rnd() < 0.55) return null;
  const miss = rnd() < 0.16 - skill(v) / 2 ? wrong('TOWER', v.title, rnd, (v.log || []).map(x => x.t)) : null;
  if (miss) return { type: 'guess', text: miss };
  const k = Math.floor(Math.pow(rnd(), 1.6) * 10);
  if (v._items && !v.mine.includes(k) && knows(v, v.title + k, 0.8 - k * 0.04, rnd)) return { type: 'guess', text: v._items[k] };
  // It stops when it has something and its strikes are worth keeping: sooner with one strike left.
  return v.mine.length && rnd() < (v.misses === STRIKES - 1 ? 0.22 : v.mine.length > 2 ? 0.12 : 0.04) ? { type: 'done' } : null;
}

export function tvView(s, now = Date.now()) {
  const l = L(s), v = { phase: s.phase, n: s.i + 1, of: s.lists.length, double: last(s), title: l.title, hint: l.hint, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'type') {
    if (s.solo) v.solo = s.players.find(p => p.pid === s.solo)?.name;
    v.floors = Array.from({ length: 10 }, (_, k) => finders(s, k).length);   // how many found each floor: no answers yet
    v.players = s.players.map(p => ({ name: p.name, found: (s.found[p.pid] || []).length, misses: s.misses[p.pid] || 0, out: out(s, p.pid), kept: kept(s, p.pid) }));
  }
  if (s.phase === 'reveal' || s.phase === 'result') {
    const shown = s.phase === 'result' ? 0 : litFloor(s);
    v.floors = Array.from({ length: 10 }, (_, k) => (k >= shown ? { a: l.items[k][0], who: finders(s, k).map(pid => s.players.find(p => p.pid === pid).name), pts: worth(k) * (last(s) ? FINAL : 1), now: k === shown && s.phase === 'reveal' } : null));
    v.step = s.step;
  }
  if (s.phase === 'result') v.rows = s.players.map(p => ({ name: p.name, n: (s.found[p.pid] || []).length, gain: s.result.gain[p.pid], kept: s.result.kept?.[p.pid] || 0 })).sort((a, b) => b.gain - a.gain);
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const l = L(s), v = { phase: s.phase, n: s.i + 1, of: s.lists.length, title: l.title, hint: l.hint, double: last(s), score: s.scores[pid], mine: s.found[pid] || [], misses: s.misses[pid] || 0, out: out(s, pid), log: s.log[pid] || [] };
  if (s.phase === 'type') { v.keep = keptPay(s, pid); v.kept = kept(s, pid); }
  if (s.phase === 'type' && s.solo === pid) v.solo = true;
  v.myAnswers = v.mine.map(k => ({ k, a: l.items[k][0] }));   // only what this player found themselves
  if (l.items.every(x => /^[\d,]+$/.test(x[0]))) v.num = true;   // a list of numbers gets the number keypad (Nice Try's flag 148, carried over 14 Dec)
  if (s.phase === 'type' && String(pid).startsWith('bot-')) v._items = l.items.map(x => x[0]);
  if (s.phase === 'result') { v.gain = s.result.gain[pid]; v.kept = s.result.kept?.[pid] || 0; v.all = l.items.map(x => x[0]); }
  if (s.phase === 'over') { const k = ranking(s), me = s.scores[pid]; v.place = k.filter(x => x.score > me).length + 1; v.tied = k.filter(x => x.score === me).length > 1; v.winner = winnerLine(k); }
  return v;
}

// ---------- renderers ----------
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const head = `<p class="cat">List ${v.n} of ${v.of}${v.double ? ' · double points' : ''} · ${esc(v.hint)}</p><div class="cq twq">${esc(v.title)}</div>`;
  // The mountain trail (C058): ten camps zig-zag up a drawn mountain, camp 1 at the summit. Same rows as before, so
  // nothing moves when a camp lights.
  const tower = floor => `<div class="twtower trail"><i class="twmount" aria-hidden="true"></i>${Array.from({ length: 10 }, (_, k) => floor(k)).join('')}</div>`;
  let h = '';
  if (v.phase === 'type') {
    h = `${head}<div class="twrow">${tower(k => `<div class="twfloor ${v.floors[k] ? 'lit' : ''}" data-pop="${v.floors[k] ? `tw${v.n}-${k}-${v.floors[k]}` : ''}"><b>${k + 1}</b><span>${v.floors[k] ? `found by ${v.floors[k]}` : ''}</span></div>`)}
      <div class="twside"><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</p>${v.solo ? `<p class="say twsolo"><b>${esc(v.solo)}</b> is the last climber!</p>` : ''}<div class="twplayers">${v.players.map(p => `<div class="${p.out ? 'out' : ''}"><i class="sfmini" data-face="${esc(p.name)}"></i><span>${esc(p.name)}</span><b>${p.found}</b><em class="${p.kept ? 'kept' : ''}">${p.kept ? `+${p.kept}` : `${'✕'.repeat(p.misses)}${'·'.repeat(Math.max(0, STRIKES - p.misses))}`}</em></div>`).join('')}</div></div></div><button class="btn ghost" data-host="next">Stop the clock</button>`;
  }
  if (v.phase === 'reveal' || v.phase === 'result') {
    h = `${head}<div class="twrow">${tower(k => { const f = v.floors[k]; return f ? `<div class="twfloor open ${f.who.length ? 'got' : 'miss'} ${f.now ? 'now' : ''} ${f.who.length === 1 && v.scores.length > 1 ? 'solo' : ''}"><b>${k + 1}</b><span>${esc(f.a)}</span><div class="twwho">${f.who.slice(0, 8).map(n => `<i class="sfmini" data-face="${esc(n)}"></i>`).join('')}${f.who.length > 8 ? `<small>+${f.who.length - 8}</small>` : ''}</div><em>${f.who.length ? `${f.who.length === 1 && v.scores.length > 1 ? '×2 ' : ''}${f.pts}` : 'nobody'}</em></div>` : `<div class="twfloor dark"><b>${k + 1}</b><span></span></div>`; })}
      ${v.phase === 'result' ? `<div class="twside"><div class="twplayers res">${v.rows.map(r => `<div><i class="sfmini" data-face="${esc(r.name)}"></i><span>${esc(r.name)}</span><b>${r.n}</b><em>+${r.gain.toLocaleString()}</em></div>`).join('')}</div>${v.rows.some(r => r.kept) ? `<p class="muted small center">Includes ${KEPT * (v.double ? FINAL : 1)} for each strike kept</p>` : ''}<button class="btn" data-host="next">${v.n < v.of ? 'Next list' : 'Finish'}</button></div>` : '<div class="twside"><button class="btn ghost" data-host="next">Skip ahead</button></div>'}</div>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel tw">${h}</div>${scores}</div>`;
}
let typed = { key: '', t: '', keep: false };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  const mine = `<div class="twmine">${Array.from({ length: 10 }, (_, k) => { const a = v.myAnswers.find(x => x.k === k); return `<div class="${a ? 'got' : ''}"><b>${k + 1}</b><span>${a ? esc(a.a) : ''}</span></div>`; }).join('')}</div>`;
  const strikes = `<p class="twstrikes">${'<i class="x">✕</i>'.repeat(v.misses)}${'<i>✕</i>'.repeat(Math.max(0, STRIKES - v.misses))}</p>`;
  if (v.phase === 'type' && !v.out) {
    const key = 'k' + v.n; if (typed.key !== key) typed = { key, t: '' };
    const lastLog = v.log[v.log.length - 1];
    el.innerHTML = `<p class="muted">List ${v.n} of ${v.of} · ${esc(v.hint)}</p><p class="tq small">${esc(v.title)}</p>
      <form id="twf" class="twform"><input id="twi" maxlength="40" autocomplete="off" ${v.num ? 'inputmode="numeric" placeholder="Type a number…"' : 'autocapitalize="words" placeholder="Type an answer…"'} value="${esc(typed.t)}"><button class="btn">Go</button></form>
      <p class="twlast ${lastLog ? (lastLog.ok ? 'ok' : 'no') : ''}">${lastLog ? (lastLog.again ? `“${esc(lastLog.t)}”: you have that one` : lastLog.ok ? `✓ “${esc(lastLog.t)}” is up there!` : `✕ “${esc(lastLog.t)}” isn't on the list`) : v.solo ? 'Last one climbing: 15 seconds!' : `Three wrong guesses and you're out. Tap Done before that and each strike left pays ${KEPT * (v.double ? FINAL : 1)}.`}</p>
      ${strikes}${mine}<button class="${v.keep ? 'btn ghost' : 'linkbtn'}" id="twdone">${v.keep ? `Done: take +${v.keep} for ${STRIKES - v.misses} strike${STRIKES - v.misses === 1 ? '' : 's'} left` : 'I\'m out of ideas'}</button>`;
    const f = el.querySelector('#twf'), i = el.querySelector('#twi');
    // The keyboard stays up between guesses and while the screen redraws (same as the typed guesses elsewhere).
    i.oninput = () => (typed.t = i.value);
    i.onfocus = () => (typed.keep = true); i.onblur = () => setTimeout(() => (typed.keep = document.activeElement === i), 0);
    if (typed.keep) { i.focus({ preventScroll: true }); try { i.setSelectionRange(typed.t.length, typed.t.length); } catch {} }
    f.onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; typed.t = ''; i.value = ''; typed.keep = true; i.focus(); send({ type: 'guess', text: t }); };
    el.querySelector('#twdone').onclick = e => { e.target.disabled = true; typed.keep = false; send({ type: 'done' }); };
    return;
  }
  if (v.phase === 'type') { el.innerHTML = `<h2>${v.misses >= STRIKES ? 'Three strikes!' : v.mine.length >= 10 ? 'All ten! 🏆' : 'Done'}</h2><p class="say">You found ${v.mine.length} of 10.${v.kept ? ` <b>+${v.kept}</b> for the strikes you kept.` : ''}</p>${mine}`; return; }
  if (v.phase === 'reveal') { el.innerHTML = `<p class="tq small">${esc(v.title)}</p><p class="say">You found ${v.mine.length}. Watch the camps light up…</p>${mine}`; return; }
  if (v.phase === 'result') el.innerHTML = `<h2 class="${v.gain ? 'win' : ''}">+${v.gain.toLocaleString()}</h2><p class="muted">${v.kept ? `${v.kept} of it for strikes kept. ` : ''}The full list:</p><div class="twmine">${v.all.map((a, k) => `<div class="${v.mine.includes(k) ? 'got' : ''}"><b>${k + 1}</b><span>${esc(a)}</span></div>`).join('')}</div>`;
}

// The Odd Sock (5 Dec): the only player who found nothing on a list.
export function oddOne(s) {
  if (s.phase !== 'result' || s.players.length < 3) return null;
  const none = s.players.filter(p => !(s.found[p.pid] || []).length);
  return none.length === 1 ? { key: 'tw' + s.i, name: none[0].name } : null;
}

// The highlight reel (js/reel.js): one near the top that nobody named, then the most valuable one only one player did.
export function reelPicks(s) {
  const all = s.reel || [], none = all.filter(x => !x.who.length).sort((a, b) => a.k - b.k)[0], one = all.filter(x => x.who.length === 1).sort((a, b) => worth(b.k) - worth(a.k))[0];
  return [none && { kind: 'none', ...none }, one && { kind: 'one', ...one }].filter(Boolean);
}
export function reel(s) {
  const N = p => (s.players.find(x => x.pid === p) || {}).name || 'Someone', name = x => LISTS[x.l].items[x.k][0];
  return reelPicks(s).map(x => x.kind === 'none' ? quote({ kick: 'How did we all miss this?', ask: LISTS[x.l].title, text: name(x), mid: `Number ${x.k + 1} on the list`, foot: 'Nobody named it', ms: 5400 })
    : quote({ kick: `Only ${N(x.who[0])} knew this one`, ask: LISTS[x.l].title, text: name(x), by: [N(x.who[0])], byLine: 'Named by', foot: `Number ${x.k + 1} on the list`, end: 'cheer', ms: 5400 }));
}
