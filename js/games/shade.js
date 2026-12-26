// Hue Knew?: a drawing on the TV, one part named, and everybody mixes that exact color on their phone.
// Three kinds of round. By eye: the drawing stays up and you match a part. You know this one: a thing whose color
// everybody knows (a school bus, a flamingo) is shown blank. Memory: a few seconds to look, then a part goes grey. The closer your color, the more you score.
// The drawings are ours (shade-art.js) and their colors are picked fresh every round.
import { seat } from './seat.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, winnerSay } from './say.js';
import { freshFirst, remember } from './cards.js';
import { ART, KNOWN, drawing, knownDrawing } from './shade-art.js';
import { twDone, twInit, twRound, twAct, twFrozen, twSettle, twSayAsk, twSayReveal, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind, twFrozenLeft } from '../twists.js';

// Phones draw the picture by number, so a phone with an older copy must fetch the TV's when pictures are added.
export const REV = '2026-12-19-known68';   // six more known colors; was '2026-12-09-art50'
export const meta = {
  id: 'shade',
  name: 'Hue Knew?',
  min: 2,
  max: 20,
  blurb: 'A drawing on the TV. Mix the exact color on your phone. Closest wins.',
};

// The last round of the game is worth this many times as much (Tom, 30 Nov: every scored game ends on a big round).
export const FINAL = 2;
export const TIMES = { look: 7000, match: 30000, reveal: 11000 };
export const CLOSE = 85, BEST_BONUS = 25;   // a match of 85% or better counts as "right" for the twists

// ---------- color ----------
// What was off, in words: "Yours was too light", "a bit too green"...
const HSL = c => (m => m ? { h: +m[1], s: +m[2], l: +m[3] } : null)(String(c).match(/hsl\((\d+)\s+(\d+)%\s+(\d+)%/));
export function offBy(t, p) {
  const a = HSL(t), b = HSL(p); if (!a || !b) return '';
  const dl = b.l - a.l, ds = b.s - a.s, dh = ((b.h - a.h + 540) % 360) - 180, out = [];
  if (Math.abs(dl) >= 12) out.push(dl > 0 ? 'too light' : 'too dark');
  if (Math.abs(dh) >= 18 && a.s > 15) out.push('a different shade');
  if (Math.abs(ds) >= 25) out.push(ds > 0 ? 'too bright' : 'too dull');
  return out.length ? `Yours was ${out.join(' and ')}.` : 'Close, but not quite.';
}
export const css = c => `hsl(${Math.round(c.h)} ${Math.round(c.s)}% ${Math.round(c.l)}%)`;
export function rgb({ h, s, l }) {
  s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map(x => Math.round(x * 255));
}
// How far apart two colors look ("redmean" distance, 0 to about 765), and that as a 0-100 match.
export function distance(a, b) {
  const [r1, g1, b1] = rgb(a), [r2, g2, b2] = rgb(b), rm = (r1 + r2) / 2, dr = r1 - r2, dg = g1 - g2, db = b1 - b2;
  return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db);
}
// 2 Dec (Tom: a light blue against a dark blue scored 0%, which read as "it didn't take my color"): a gentler
// curve, so being in the right family still scores something; a near miss still needs to be close.
export const matchOf = (a, b) => Math.max(0, Math.min(100, Math.round(100 * Math.exp(-((distance(a, b) / 200) ** 1.4)))));
const cleanPick = a => { const h = Number(a.h), s = Number(a.s), l = Number(a.l); return [h, s, l].every(Number.isFinite) ? { h: ((Math.round(h) % 360) + 360) % 360, s: Math.max(0, Math.min(100, Math.round(s))), l: Math.max(0, Math.min(100, Math.round(l))) } : null; };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Three colors that are easy to tell apart.
function palette(rnd) {
  for (let tries = 0; tries < 40; tries++) {
    const cs = [0, 1, 2].map(() => ({ h: Math.floor(rnd() * 360), s: 45 + Math.floor(rnd() * 50), l: 30 + Math.floor(rnd() * 48) }));
    if (distance(cs[0], cs[1]) > 150 && distance(cs[0], cs[2]) > 150 && distance(cs[1], cs[2]) > 150) return cs;
  }
  return [{ h: 8, s: 80, l: 55 }, { h: 205, s: 75, l: 50 }, { h: 48, s: 90, l: 58 }];
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const rounds = opts.short ? 4 : opts.long ? 9 : 6;
  // a new deck puts what this TV hasn't shown first, then what it showed longest ago (14 Dec)
  const usedArt = (prev?.usedArt || []).filter(i => i < ART.length), usedKnown = (prev?.usedKnown || []).filter(i => i < KNOWN.length);
  let deck = (prev?.deck || []).filter(i => i < ART.length); if (deck.length < rounds) deck = freshFirst(ART.map((_, i) => i), usedArt, rnd);
  let kdeck = (prev?.kdeck || []).filter(i => i < KNOWN.length); if (kdeck.length < 3) kdeck = freshFirst(KNOWN.map((_, i) => i), usedKnown, rnd);
  const s = {
    game: 'shade', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0, rounds, r: 0, deck, kdeck, usedArt, usedKnown,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])), picks: {}, result: null, phase: 'match', deadline: 0,
  };
  twInit(s, opts, rnd, rounds, 50, { bar: `match it ${CLOSE}% or better`, jam: { name: 'Fade', icon: '🩶', verb: 'faded', look: 'grey', what: 'Their colors go grey for a few seconds.' } });
  ask(s, Date.now() + 2500, rnd);
  return s;
}
export const KINDS = ['eye', 'known', 'memory', 'known', 'eye', 'memory'];
function ask(s, now, rnd) {
  s.r++; s.kind = KINDS[(s.r - 1) % KINDS.length]; s.memory = s.kind === 'memory';
  if (s.kind === 'known') { s.known = s.kdeck.shift(); s.usedKnown = remember(s.usedKnown, [s.known], KNOWN.length); s.colors = [KNOWN[s.known].color]; s.target = 0; }
  else { s.art = s.deck.shift(); s.usedArt = remember(s.usedArt, [s.art], ART.length); s.colors = palette(rnd); s.target = Math.floor(rnd() * 3); }
  s.picks = {}; s.result = null; s.round++;
  if (s.memory) { s.phase = 'look'; s.deadline = now + TIMES.look; } else open(s, now);
}
function open(s, now) { s.pickLeft = {}; s.drafts = {}; s.phase = 'match'; s.round++; s.deadline = now + TIMES.match; twRound(s, s.r, now); }
function reveal(s, now) {
  const before = { ...s.scores }, t = s.colors[s.target], match = {}, got = {};
  // Out of time in the middle of mixing: the color on your sliders counts (Tom's flag, 6 Dec: "if in between it should
  // just take last color you have"). No speed bonus for it. Sliders never touched still score nothing.
  s.players.forEach(({ pid }) => { if (!s.picks[pid] && s.drafts?.[pid]) s.picks[pid] = s.drafts[pid]; });
  const m = c => (s.kind === 'known' ? Math.max(0, Math.round(100 * (1 - distance(c, t) / 340))) : matchOf(c, t));   // which red is a stop sign? Be kinder there
  s.players.forEach(({ pid }) => { match[pid] = s.picks[pid] ? m(s.picks[pid]) : 0; got[pid] = match[pid]; });
  const top = Math.max(0, ...Object.values(match)), best = top >= 50 ? s.players.filter(p => match[p.pid] === top).map(p => p.pid) : [];
  best.forEach(pid => (got[pid] += BEST_BONUS));
  // Speed bonus (3 Dec): a good match (70%+) locked in early earns up to a quarter again.
  s.players.forEach(({ pid }) => { if (match[pid] >= 70) got[pid] += Math.round(match[pid] * 0.25 * ((s.pickLeft || {})[pid] || 0)); });
  if (s.r >= s.rounds) s.players.forEach(({ pid }) => (got[pid] *= FINAL));   // last color: double
  s.players.forEach(({ pid }) => (s.scores[pid] += got[pid]));
  const extra = twSettle(s, Object.fromEntries(s.players.map(({ pid }) => [pid, { right: match[pid] >= CLOSE, pts: got[pid] }])));
  s.players.forEach(({ pid }) => (got[pid] += extra[pid]));
  s.result = { before, match, got, best, top };
  { const mixed = s.players.map(p => p.pid).filter(p => s.picks[p]).sort((a, b) => match[b] - match[a]);   // for the highlight reel: the closest and the furthest off
    if (mixed.length > 1) (s.reel ||= []).push({ known: s.kind === 'known' ? s.known : null, art: s.art, colors: s.colors, target: s.target, memory: s.memory, hit: mixed[0], hitAt: match[mixed[0]], hitC: s.picks[mixed[0]], miss: mixed.at(-1), missAt: match[mixed.at(-1)], missC: s.picks[mixed.at(-1)] }); }
  s.phase = 'reveal'; s.round++; s.deadline = now + Math.max(TIMES.reveal, 7000 + (s.players.length > PAGED ? 2 * Math.ceil(s.players.length / PER_PAGE) + 3 : s.players.length) * 1100);   // long enough for every score to count up, one player at a time
}

export function act(s, pid, a, now = Date.now()) {
  if (s.phase === 'match' && twAct(s, pid, a, !!s.picks[pid], now)) return s;
  if (a && a.type === 'draft') { if (s.phase === 'match' && !s.picks[pid] && s.players.some(p => p.pid === pid) && !twFrozen(s, pid, now)) { const c = cleanPick(a); if (c) (s.drafts ||= {})[pid] = c; } return s; }
  if (!a || s.phase !== 'match' || a.type !== 'pick' || !s.players.some(p => p.pid === pid) || s.picks[pid] || twFrozen(s, pid, now)) return s;
  const c = cleanPick(a); if (!c) return s;
  twDone(s, pid); s.picks[pid] = c; (s.pickLeft ||= {})[pid] = Math.min(1, Math.max(0, (s.deadline || now) - now) / TIMES.match);   // for the speed bonus
  if (s.players.every(p => s.picks[p.pid])) reveal(s, now);
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'look') open(s, now);
  else if (s.phase === 'match') reveal(s, now);
  else if (s.phase === 'reveal') { if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else ask(s, now, rnd); }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);
const part = s => (s.kind === 'known' ? KNOWN[s.known].q : ART[s.art].parts[s.target]);
const what = s => (s.kind === 'known' ? KNOWN[s.known].q : ART[s.art].name);
// "What color were the wings?": a plural part takes "were" (cactus, glass and the like stay "was").
const wasWere = p => (/ and |[^su]s$/.test(String(p)) ? 'were' : 'was');
const rot = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];

export function narration(s) {
  if (s.phase === 'look') return `${rot(['Memory round! Take a good look.', 'This one is from memory. Remember these colors.', 'Memory round. Study the colors while you can.'], s.r)}`;
  if (s.phase === 'match') {
    const lead = s.r === 1 ? 'Welcome to Hue Knew! Mix the color on your phone. The closer you get, the more you score.' : twSayAsk(s);
    return `${lead} ${s.kind === 'known' ? `${rot(['You know this one.', 'No picture to copy this time.', 'From what you know.'], s.r)} What color is ${part(s)}?` : s.memory ? `What color ${wasWere(part(s))} the ${part(s)}?` : `Match the color of the ${part(s)}.`}`.trim();
  }
  if (s.phase === 'reveal') {
    const top = s.result.top;
    const line = top >= 97 ? rot(['Wow. That is almost perfect!', 'A near-perfect match!'], s.r) : top >= CLOSE ? rot(['Very close!', 'Good eye!', 'That is a close one.'], s.r) : top >= 60 ? rot(['Not bad. Not great.', 'Close enough to count. Barely.', 'Somebody was in the right neighborhood.'], s.r) : rot(['Nobody nailed it, but close still counts.', 'Not quite anybody\'s color. A few points for trying.', 'Way off, all of you. Some points anyway.'], s.r);
    return `${line} ${twSayReveal(s)}`.trim();
  }
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'And that is the game. Thanks for playing!');
  return '';
}
export function cue(s) {
  if (s.phase === 'look') return { sound: 'sting-show', wait: 900, title: 'Memory Round', sub: 'Remember the colors' };
  if (s.phase === 'match') return s.r === 1 ? { sound: 'fanfare', wait: 1500, title: 'Hue Knew?', sub: 'Mix the exact color' } : s.tw?.double ? { sound: 'twist', wait: 700 } : { sound: 'whoosh', wait: 300 };
  if (s.phase === 'reveal') return { sound: 'drumroll', wait: 1500 };   // the scores then count up one by one (countUp below), and the cheer waits for the last of them
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'match' || v.pick) return null;
  const t = twBot(v.tw, rnd); if (t) return t;
  if (v.tw?.frozenMs > 0 || rnd() > 0.5 || !v.hint) return null;
  const wob = n => (rnd() - 0.5) * 2 * n * (v.memory ? 1.6 : 1);
  return { type: 'pick', h: v.hint.h + wob(22), s: v.hint.s + wob(18), l: v.hint.l + wob(12) };
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r, of: s.rounds, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s, s.phase === 'reveal' ? s.scores : s.scores) };
  if (s.phase === 'over') return v;
  const hidden = s.phase === 'match' && s.memory;
  v.kind = s.kind; v.what = what(s); v.part = part(s); v.memory = s.memory;
  if (s.kind === 'known') { v.known = s.known; v.colors = [s.phase === 'reveal' ? css(s.colors[0]) : null]; v.hide = 0; }
  else { v.art = s.art; v.hide = hidden ? s.target : -1; v.colors = s.colors.map((c, i) => (hidden && i === s.target ? null : css(c))); }
  if (s.phase === 'match' && s.kind !== 'known' && !s.memory) v.mark = s.target;
  if (s.phase === 'match') { v.players = s.players.map(p => ({ name: p.name, done: !!s.picks[p.pid] })); v.tw = twTv(s, now); }
  if (s.phase === 'reveal') {
    v.tw = twTv(s, now); v.target = css(s.colors[s.target]);
    v.picks = s.players.map(p => ({ name: p.name, color: s.picks[p.pid] ? css(s.picks[p.pid]) : null, match: s.result.match[p.pid], got: s.result.got[p.pid], best: s.result.best.includes(p.pid) })).sort((a, b) => b.match - a.match);
  }
  return v;
}
let clockSeen = { k: '', ms: 0 };   // TV side: time left when a deadline was first seen (phoneView)
export function phoneView(s, pid, now = Date.now()) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, r: s.r, of: s.rounds, score: s.scores[pid] };
  if (s.phase === 'over') { { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.of = r.length; v.winner = winnerLine(r); } return v; }
  v.part = part(s); v.what = what(s); v.memory = s.memory; v.kind = s.kind;
  // The phone's clock follows the TV's deadline (8 Dec, Tom: decision C117; it counted the full time from when the phone
  // saw the round, so a title card or a twist that moved the deadline made it end 2-3 s early). The time left is taken
  // once per deadline, so the view doesn't change every second; a moved deadline is a new key and the phone resets.
  if (s.phase === 'match') { const ck = s.round + '|' + s.deadline; if (clockSeen.k !== ck) clockSeen = { k: ck, ms: Math.max(0, (s.deadline || now) - now) }; v.matchMs = clockSeen.ms; v.clockK = ck; v.pick = s.picks[pid] ? css(s.picks[pid]) : null; v.tw = twPhone(s, pid, now, !!s.picks[pid]); if (String(pid).startsWith('bot-')) v.hint = s.colors[s.target]; }
  if (s.phase === 'reveal') { v.tw = twPhone(s, pid, now, true); v.pick = s.picks[pid] ? css(s.picks[pid]) : null; v.target = css(s.colors[s.target]); v.match = s.result.match[pid]; v.got = s.result.got[pid]; v.best = s.result.best.includes(pid); }
  return v;
}

// ---------- drawing the screens ----------
// The players' matches. Up to eight: one row each, furthest off first (data-beat). A full room (9 to 20) comes six at a
// time (DESIGN rule 23; review 8 Dec: 20 rows in two columns were too small to read from the couch): the pages come up
// furthest off first, each over the last, two beats apart, and the closest six end it.
export const PAGED = 8, PER_PAGE = 6;
const picksTop = v => (v.picks.length > PAGED ? 2 * Math.ceil(v.picks.length / PER_PAGE) - 1 : v.picks.length);
function picksHtml(v) {
  const row = (p, i, beat) => `<div class="shpk ${p.best ? 'best' : ''}" ${beat ? `data-beat="${beat}"` : ''} data-k="${v.r}|${esc(p.name)}" data-m="${p.color ? p.match : -1}" data-last="${i === 0 ? 1 : 0}"><i style="background:${p.color || 'repeating-linear-gradient(45deg,#c3c6d8 0 8px,#d9dbe8 8px 16px)'}"></i><span>${esc(p.name)}</span><b>${p.color ? '0%' : '–'}</b><em>${p.got > 0 ? '+' + p.got : p.got < 0 ? p.got : ''}</em><u></u></div>`;
  if (v.picks.length <= PAGED) return `<div class="shpicks">${v.picks.map((p, i) => row(p, i, v.picks.length - i)).join('')}</div>`;
  const pages = [];
  for (let k = 0; k * PER_PAGE < v.picks.length; k++) pages.push(v.picks.slice(k * PER_PAGE, (k + 1) * PER_PAGE));
  return `<div class="shpages">${pages.map((pg, k) => `<div class="shpicks shpage" data-beat="${1 + 2 * (pages.length - 1 - k)}">${pg.map((p, j) => row(p, k * PER_PAGE + j, 0)).join('')}</div>`).reverse().join('')}</div>`;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  else {
    const pic = `<div class="shpic">${v.kind === 'known' ? knownDrawing(v.known, v.colors[0]) : drawing(v.art, v.colors.map(c => c || '#ccc'), v.hide, v.phase === 'match' && !v.memory ? v.mark ?? -1 : -1)}</div>`;
    const lead = v.kind === 'known' ? 'What color is' : v.memory ? `What color ${wasWere(v.part)} the` : 'Match the color of the';
    const head = `<p class="cat">Round ${v.r} of ${v.of} · ${v.kind === 'known' ? 'you know this one' : v.memory ? 'from memory' : 'match it by eye'} ${v.phase !== 'reveal' ? `<span class="clock small ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span>` : ''}</p>`;
    if (v.phase === 'look') h = `${head}<div class="shrow">${pic}<div class="shside"><h2 class="shq">Memory round</h2><p class="say">Remember the colors of this ${esc(v.what)}. One of them is about to disappear.</p></div></div><button class="btn ghost" data-host="next">Ready</button>`;
    else if (v.phase === 'match') h = `${head}<div class="shrow">${pic}<div class="shside"><p class="shlead">${lead}</p><h2 class="shq">${esc(v.part)}${v.kind === 'known' ? '?' : ''}</h2>${twTvHtml(v.tw, false)}<div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div></div></div><button class="btn ghost" data-host="next">Show the color</button>`;
    else h = `${head}<div class="shrow">${pic}<div class="shside"><p class="shlead">${v.kind === 'known' ? `${esc(v.part[0].toUpperCase() + v.part.slice(1))} is` : `The ${esc(v.part)} ${/s$/.test(v.part) && !/cactus$/.test(v.part) ? 'were' : 'was'}`}</p><div class="shreal" style="background:${v.target}"></div>
        ${picksHtml(v)}
        <p class="shwin" data-beat="${picksTop(v) + 2}">${v.picks[0]?.color ? `🎯 Closest: <b>${v.picks.filter(p => p.best).map(p => esc(p.name)).join(' and ') || esc(v.picks[0].name)}</b> with ${v.picks[0].match}%` : 'Nobody mixed a color in time.'}</p><div data-beat="${picksTop(v) + 3}">${twTvHtml(v.tw, true)}</div></div></div><button class="btn ghost" data-host="next">${v.r >= v.of ? 'Finish' : 'Next drawing'}</button>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel sh">${h}</div>${scores}</div>`;
  if (v.phase === 'reveal') countUp(el, v);
}

// The reveal: players appear one at a time, furthest off first, and each one's match counts up from zero with a
// rising tick, slower for the closest of all. Their bar fills as it counts. When the last one lands, the crowd reacts.
// Start times are kept by round and name, so a redraw in the middle carries on where it was.
const started = {}; let ticker = 0, sfxMod = null, uiMod = null;
function countUp(el, v) {
  if (!sfxMod) import('../sfx.js').then(m => (sfxMod = m)).catch(() => {});
  if (!uiMod) import('../ui.js').then(m => (uiMod = m)).catch(() => {});
  cancelAnimationFrame(ticker);
  const top = v.picks[0]?.match || 0;
  const step = () => {
    const rows = [...el.querySelectorAll('.shpk[data-k]')];
    if (!rows.length) return;
    let busy = false;
    for (const r of rows) {
      const k = r.dataset.k, m = +r.dataset.m, last = r.dataset.last === '1', b = r.querySelector('b'), bar = r.querySelector('u');
      if (r.closest('.beat-off')) { busy = true; continue; }
      const st = (started[k] = started[k] || { at: Date.now(), tick: -1, done: false });
      const dur = m < 0 ? 0 : last ? 1900 : 900, t = dur ? Math.min(1, (Date.now() - st.at) / dur) : 1;
      const eased = last ? 1 - Math.pow(1 - t, 3) : 1 - Math.pow(1 - t, 2), shown = m < 0 ? -1 : Math.round(m * eased);
      if (m >= 0) { b.textContent = shown + '%'; bar.style.width = shown + '%'; }
      const tk = Math.floor(shown / 4);
      if (m >= 0 && t < 1 && tk !== st.tick) { st.tick = tk; sfxMod?.note?.(300 + shown * 7, 0.06, 0, 'square', 0.12); }   // the tick climbs in pitch with the number
      if (t >= 1 && !st.done) {
        st.done = true; r.classList.add('done');
        if (last && m >= 0) { sfxMod?.play?.(top >= CLOSE ? 'win' : top >= 60 ? 'points' : 'lose'); if (top >= CLOSE) { setTimeout(() => sfxMod?.play?.('cheer'), 350); uiMod?.confetti?.(); } else if (top < 60) setTimeout(() => sfxMod?.play?.('laugh'), 350); }
        else if (m >= 0) sfxMod?.note?.(300 + m * 7, 0.12, 0, 'triangle', 0.2);
      } else if (st.done) r.classList.add('done');
      if (t < 1) busy = true;
    }
    if (busy && el.isConnected) ticker = requestAnimationFrame(step);
  };
  ticker = requestAnimationFrame(step);
}

// The phone's mixer keeps its sliders between redraws; a new round starts it fresh.
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
let mix = { key: '', h: 0, s: 80, l: 55 };
let shClock = 0;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${ord(v.place)}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'look') { el.innerHTML = `<h2>👀 Memory round</h2><p class="say">Look at the TV and remember the colors of the ${esc(v.what)}.</p>`; return; }
  if (v.phase === 'reveal') {
    el.innerHTML = `<h2 class="${v.match >= CLOSE ? 'win' : ''}">${v.pick ? `${v.match}% match` : 'Too slow'}${v.best ? ' 🏅' : ''}</h2><div class="shcmp"><div><i style="background:${v.target}"></i><small>${v.kind === 'known' ? esc(v.part) : `The ${esc(v.part)}`}</small></div><div><i style="background:${v.pick || '#c3c6d8'}"></i><small>Yours</small></div></div>${v.pick && v.match < CLOSE ? `<p class="say">${offBy(v.target, v.pick)}</p>` : ''}${(v.tw?.mine || []).map(t => `<p class="say">${esc(t)}</p>`).join('')}<p class="muted">${v.got > 0 ? '+' + v.got : v.got} this round · ${v.score.toLocaleString()} points</p>`;
    return;
  }
  if (v.pick) { el.innerHTML = `<h2>Locked in</h2><div class="shswatch" style="background:${v.pick}"></div>${twPhoneHtml(v.tw)}<p class="say">Watch the TV.</p>`; twBind(el, send, () => renderPhone(v, el, send)); return; }
  const key = `r${v.r}|${v.kind}|${v.part}`; if (mix.key !== key) mix = { key, h: 0, s: 80, l: 55, seen: Date.now(), touched: false };
  if (v.clockK && mix.ck !== v.clockK) { mix.ck = v.clockK; mix.seen = Date.now(); mix.sent = false; }   // more time on the clock: a color sent at the old end doesn't count as sent
  const iced = twFrozenLeft(v.tw) > 0;
  const secs = () => Math.max(0, Math.ceil((v.matchMs - (Date.now() - mix.seen)) / 1000));   // drawn at once: the line used to appear a moment later and everything above it shrank to fit
  el.innerHTML = `<p class="muted">${v.kind === 'known' ? 'What color is' : v.memory ? `What color ${wasWere(v.part)} the` : 'Match the color of the'}</p><h2 class="shpart">${esc(v.part)}${v.kind === 'known' ? '?' : ''}</h2>${twPhoneHtml(v.tw)}
    <div class="shmix"><div class="shswatch" id="shsw"></div>
      <div class="shwheel" id="shw"><i id="shdot"></i></div>
      <label>Light<input type="range" id="shl" min="5" max="95" value="${mix.l}"></label>
    </div>
    <p class="shclock" id="shclock">${v.matchMs ? `⏱ ${secs()}s left` : ''}</p><button class="btn" id="shgo" ${iced ? 'disabled' : ''}>${v.tw?.double ? 'Lock it in (double points)' : 'Lock it in'}</button><p class="muted small shhint">${v.kind === 'known' ? 'From what you know.' : v.memory ? 'From memory this time.' : 'Look at the TV and match it.'} Within ${CLOSE}% counts as a close match.</p>`;
  // A color wheel and a light slider (review 19 Dec, Tom's pick: easier than three sliders for kids and grandparents).
  // Around the wheel is the color, from the middle out is how strong it is.
  const sw = el.querySelector('#shsw'), W = el.querySelector('#shw'), dot = el.querySelector('#shdot'), L = el.querySelector('#shl');
  const paint = () => {
    mix.l = +L.value;
    sw.style.background = css(mix);
    W.style.background = `radial-gradient(closest-side,hsl(0 0% ${mix.l}%),transparent),conic-gradient(${[0, 60, 120, 180, 240, 300, 360].map(x => `hsl(${x} 100% ${mix.l}%)`).join(',')})`;
    const a = (mix.h * Math.PI) / 180, r = mix.s / 2;
    dot.style.left = `${50 + r * Math.sin(a)}%`; dot.style.top = `${50 - r * Math.cos(a)}%`; dot.style.background = css(mix);
    L.style.background = `linear-gradient(90deg,hsl(${mix.h} ${mix.s}% 5%),hsl(${mix.h} ${mix.s}% 50%),hsl(${mix.h} ${mix.s}% 95%))`;
  };
  const pickAt = e => {
    const b = W.getBoundingClientRect(), x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2);
    mix.h = Math.round(((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360); mix.s = Math.round(Math.min(100, (200 * Math.hypot(x, y)) / b.width));
    mix.touched = true; paint(); draft(false);
  };
  W.onpointerdown = e => { if (iced) return; W.setPointerCapture?.(e.pointerId); W.dataset.on = '1'; pickAt(e); };
  W.onpointermove = e => { if (W.dataset.on) pickAt(e); };
  W.onpointerup = W.onpointercancel = () => { delete W.dataset.on; draft(true); };
  // The TV keeps the color on the sliders as it changes (at most once a second, and when a slider is let go), so
  // running out of time scores that color instead of nothing.
  const draft = force => { const t = Date.now(); if (iced || mix.sent || (!force && t - (mix.drafted || 0) < 1000)) return; mix.drafted = t; send({ type: 'draft', h: mix.h, s: mix.s, l: mix.l }); };
  let sliding = false; L.onpointerdown = () => { sliding = true; };
  L.oninput = () => { mix.touched = true; paint(); draft(false); }; L.onchange = () => { sliding = false; draft(true); }; paint();
  el.querySelector('#shgo').onclick = () => send({ type: 'pick', h: mix.h, s: mix.s, l: mix.l });
  // Time left on the phone too (Tom's flag, 1 Dec: he didn't notice time running out). The last five seconds turn red
  // and buzz; a color you've started mixing is locked in for you just before time is up.
  clearInterval(shClock);
  const ck = el.querySelector('#shclock');
  if (ck && v.matchMs) shClock = setInterval(() => {
    if (!ck.isConnected) return clearInterval(shClock);
    if (document.body.classList.contains('paused') || el.classList.contains('listening')) return;   // the TV's clock is standing still
    const left = v.matchMs - (Date.now() - mix.seen), sec = secs();
    ck.textContent = `⏱ ${sec}s left`; ck.classList.toggle('hurry', sec <= 5);
    if (sec <= 5 && sec >= 1 && ck.dataset.b !== String(sec)) { ck.dataset.b = sec; try { navigator.vibrate?.(30); } catch {} }
    // Still moving at the very end: the TV keeps the newest color and counts it at zero, instead of locking the one passed on the way (25 Dec).
    if (left < 1200 && (W.dataset.on || sliding)) return draft(true);
    if (left < 1200 && mix.touched && !mix.sent) { mix.sent = true; send({ type: 'pick', h: mix.h, s: mix.s, l: mix.l }); }
  }, 250);
  twBind(el, send, () => renderPhone(v, el, send));
}

// The highlight reel (js/reel.js): the picture in the color that was furthest off, then the closest match of the game.
export function reelPicks(s) {
  const all = s.reel || [], off = [...all].filter(x => x.missAt < 60).sort((a, b) => a.missAt - b.missAt)[0], hit = [...all].filter(x => x !== off && x.hitAt >= 80).sort((a, b) => b.hitAt - a.hitAt)[0];
  return [off && { kind: 'off', ...off }, hit && { kind: 'hit', ...hit }].filter(Boolean);
}
export function reel(s) {
  const N = p => (s.players.find(x => x.pid === p) || {}).name || 'Someone';
  return reelPicks(s).map(x => {
    const off = x.kind === 'off', who = off ? x.miss : x.hit, c = off ? x.missC : x.hitC, what = x.known !== null ? KNOWN[x.known].q : `the ${ART[x.art].parts[x.target]}`;
    return quote({ kick: off ? `According to ${N(who)}` : 'The best eye in the room', ask: x.known !== null ? `What color is ${what}?` : `${x.memory ? 'Remember' : 'Match'} ${what}`, art: x.known !== null ? knownDrawing(x.known, css(c)) : drawing(x.art, x.colors.map((k, i) => css(i === x.target ? c : k)), -1, -1),
      text: `${off ? x.missAt : x.hitAt}% match`, by: [N(who)], byLine: 'Mixed by', end: off ? 'laugh' : 'cheer', foot: off ? 'So close. Not really.' : 'That is a sharp eye' });
  });
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'match' || s.phase === 'look';
export function addPlayer(s, p) { seat(s, p); }
