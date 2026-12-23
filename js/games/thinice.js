// Crowded Floe: everyone is a skater on a frozen pond. Each round every player secretly jumps to one of five ice floes. (Working name was Thin Ice: a registered game mark, renamed 17 Dec; the id stays thinice.)
// Every floe is worth points and holds only so many skaters: one too many and it cracks, and everyone on it scores
// nothing. Everyone on a floe that holds scores its points. So the round is a guess at where the room is going.
// Our own format (DESIGN.md rule 29): five floes scattered on a pond, each with its own weight limit, picked by
// everyone at once. It must never become a path, a bridge or a left-or-right choice.
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames, nth } from './say.js';
export const REV = '2026-12-17-gold';
// Its styles are a file of its own (css/thinice.css), loaded with the game on the TV and on each phone.
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=thinice]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/thinice.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'thinice'; document.head.append(l); }

export const meta = {
  id: 'thinice',
  name: 'Crowded Floe',
  min: 3,
  max: 12,
  kids: true,
  blurb: 'Everyone jumps to an ice floe at once. Too many skaters on one floe and it cracks.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

export const VALUES = [1, 2, 3, 5, 8];   // a floe's worth, in hundreds
export const EACH = 100;
export const MAX_CAP = 4;
export const TIMES = { jump: 15000, lead: 1300, gap: 2100, verdict: 900, tail: 1100, after: 6000 };
// Where the five floes sit on the pond (centre, in percent of the pond) and how each is turned. Scattered on purpose.
export const SLOTS = [[17, 29, -5], [50, 23, 3], [83, 31, -2], [33, 75, 4], [68, 73, -4]];
// What each round adds. gold: one floe pays double to a skater alone on it. melt: one floe is gone. tight: one
// place fewer than there are skaters. final: double points.
const PLAN = [{}, {}, { gold: 1 }, { melt: 1 }, { tight: 1 }, { gold: 1, melt: 1 }, { tight: 1, gold: 1 }, { final: 1, tight: 1 }];
const PLAN_SHORT = [{}, { gold: 1 }, { melt: 1 }, { tight: 1 }, { gold: 1, melt: 1 }, { final: 1, tight: 1 }];

const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// The floes of round n: worth and weight limits dealt afresh. Limits add up to about one place per skater, so a
// room that spreads out perfectly all stays dry, and it never does.
export function deal(n, plan, count, rnd = Math.random) {
  const r = plan[n - 1] || {}, vals = shuffle(VALUES, rnd);
  const floes = vals.map(pts => ({ pts, cap: 1, gold: false, gone: false }));
  if (r.melt) { const low = floes.filter(f => f.pts <= 3); low[Math.floor(rnd() * low.length)].gone = true; }
  const live = floes.filter(f => !f.gone).sort((a, b) => a.pts - b.pts);
  const places = Math.max(live.length, count + (r.tight ? -1 : n <= 2 && count >= 5 ? 1 : 0));
  // Extra places: the first round gives them to the cheap floes in turn (easy to read); after that they fall at
  // random, leaning toward the cheap ones.
  const turn = [0, 1, 2, 3, 0, 1, 4, 2, 3, 0, 1, 2, 4, 3, 0], weight = [3, 3, 2, 2, 1];
  for (let k = 0, guard = 0; k < places - live.length && guard < 200; guard++) {
    let f;
    if (n === 1) f = live[turn[guard % turn.length] % live.length];
    else { let x = rnd() * live.reduce((t, _, i) => t + weight[i], 0); f = live.find((_, i) => (x -= weight[i]) < 0) || live[0]; }
    if (f.cap < MAX_CAP) { f.cap++; k++; }
  }
  if (r.gold) {
    const mid = floes.filter(f => !f.gone && f.pts >= 2 && f.pts <= 5), g = mid[Math.floor(rnd() * mid.length)];
    g.gold = true;
    // The gold floe holds at least 2 (Tom, 17 Dec): alone on it pays double, two share it safely at its plain worth,
    // three crack it. Where every floe held 1 (up to 5 skaters, and half of 8-player rounds) "double if alone" was just
    // double. Its extra place comes from the roomiest other floe, so the room stays the same; in a small room with
    // none to spare it is one more place.
    if (g.cap < 2) { const donor = live.filter(f => f !== g && f.cap > 1).sort((a, b) => b.cap - a.cap)[0]; if (donor) donor.cap--; g.cap = 2; }
  }
  const room = floes.reduce((t, f) => t + (f.gone ? 0 : f.cap), 0);
  return { floes, kind: { gold: !!r.gold, melt: !!r.melt, tight: !!r.tight && room < count, final: !!r.final } };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const plan = opts.short ? PLAN_SHORT : PLAN;
  const s = {
    game: 'thinice', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    short: !!opts.short, max: plan.length, n: 1, picks: {}, result: null, settled: false, settleAt: 0,
    phase: 'jump', deadline: Date.now() + TIMES.jump + 3000,
  };
  Object.assign(s, deal(1, plan, players.length, rnd));
  return s;
}
const last = s => s.n === s.max;
const mult = s => (last(s) ? 2 : 1);
function result(s, now) {
  const before = { ...s.scores }, got = {}, steps = [];
  const order = s.floes.map((f, i) => i).filter(i => !s.floes[i].gone).sort((a, b) => s.floes[a].pts - s.floes[b].pts);   // the big floe last
  let dry = 0, wet = 0;
  for (const i of order) {
    const f = s.floes[i], who = s.players.filter(p => s.picks[p.pid] === i).map(p => p.pid);
    if (!who.length) continue;
    const cracked = who.length > f.cap, each = cracked ? 0 : f.pts * EACH * mult(s) * (f.gold && who.length === 1 ? 2 : 1);
    who.forEach(pid => { got[pid] = each; s.scores[pid] += each; });
    cracked ? (wet += who.length) : (dry += who.length);
    steps.push({ i, who, cracked, each, at: TIMES.lead + steps.length * TIMES.gap });
  }
  s.players.forEach(p => { if (!(p.pid in got)) got[p.pid] = 0; });
  const dur = TIMES.lead + steps.length * TIMES.gap + TIMES.tail;
  for (const x of steps) if (x.cracked || (x.who.length === 1 && s.players.length > 2)) (s.reel ||= []).push({ who: x.who, cap: s.floes[x.i].cap, cracked: x.cracked, each: x.each, gold: !!s.floes[x.i].gold });   // for the highlight reel
  s.result = { before, got, steps, picks: { ...s.picks }, dry, wet, dur };
  s.settled = false; s.settleAt = now + dur;
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || s.phase !== 'jump' || a.type !== 'jump' || !s.players.some(p => p.pid === pid) || s.picks[pid] !== undefined) return s;
  const f = s.floes[a.i];
  if (!Number.isInteger(a.i) || !f || f.gone) return s;
  s.picks[pid] = a.i;
  if (s.players.every(p => s.picks[p.pid] !== undefined)) result(s, now);
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'jump') result(s, now);
  else if (s.phase === 'result') {
    if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; }
    else { s.n++; s.picks = {}; s.result = null; s.settled = false; Object.assign(s, deal(s.n, s.short ? PLAN_SHORT : PLAN, s.players.length, rnd)); s.phase = 'jump'; s.round++; s.deadline = now + TIMES.jump; }
  }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}
const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);

// What the host says. One sentence each, so every one is a clip of its own; no names.
export const SAY = {
  intro: 'Welcome to Crowded Floe! Pick an ice floe on your phone. Too many skaters on one floe, and it cracks.',
  final: 'Last jump. Double points!',
  gold: 'One floe pays double, if you have it to yourself.',
  melt: 'One floe has melted.',
  tight: 'There is not room for everyone this time.',
  jump: ['Pick your floe.', 'Where is everybody going?', 'Mind the weight limit.', 'Choose a floe.', 'Pick a floe, and hope it holds.'],
  dry: ['Everybody stays dry!', 'Not a single crack.', 'Dry feet all round.'],
  wet: ['Everybody in the water. No points!', 'The whole room went swimming.'],
  mixed: ['And in they go!', 'That floe had a weight limit.', 'Somebody did not read the sign.', 'Cold water, warm company.', 'Too many skaters, not enough ice.', 'The ice has spoken.', 'A little crowded over there.'],
  none: 'Nobody jumped. The ice wins.',
  over: 'And that is the game. Thanks for playing!',
};
export function narration(s) {
  if (s.phase === 'jump') {
    if (s.n === 1) return SAY.intro;
    const k = s.kind, parts = [k.final ? SAY.final : '', k.melt ? SAY.melt : '', k.tight ? SAY.tight : '', k.gold ? SAY.gold : ''].filter(Boolean);
    return parts.length ? parts.join(' ') : nth(SAY.jump, s.n);
  }
  if (s.phase === 'result') { const r = s.result; return !r.dry && !r.wet ? SAY.none : !r.wet ? nth(SAY.dry, s.n) : !r.dry ? nth(SAY.wet, s.n) : nth(SAY.mixed, s.n); }
  if (s.phase === 'over') return SAY.over;
  return '';
}
const KIND_TITLE = k => (k.gold && k.melt ? ['Gold and Thaw', 'One floe gone, one pays double'] : k.gold && k.tight ? ['Gold Squeeze', 'Short of room, and one floe pays double'] : k.gold ? ['Golden Floe', 'Double, if you are alone on it'] : k.melt ? ['The Thaw', 'One floe has melted'] : k.tight ? ['Tight Squeeze', 'Not room for everyone'] : null);
export function cue(s) {
  if (s.phase === 'jump') {
    if (s.n === 1) return { sound: 'fanfare', wait: 1500, title: 'Crowded Floe', sub: 'Pick a floe. Hope it holds.' };
    if (last(s)) return { sound: 'sting-show', wait: 1100, title: 'Last Jump', sub: 'Double points' };
    const t = KIND_TITLE(s.kind);
    return t ? { sound: 'join', wait: 900, title: t[0], sub: t[1] } : { sound: 'join', wait: 300 };
  }
  // The host's verdict waits for the last floe (rule 2).
  if (s.phase === 'result') return s.settled ? null : { sound: 'whoosh', wait: s.result.dur - 300, sayAt: s.result.dur - 300, afterCards: false };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Bots lean toward roomy floes and big points, like a cautious guest.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'jump' || v.pick !== null) return null;
  const live = v.floes.map((f, i) => ({ i, w: f.gone ? 0 : f.cap * (1 + f.pts / 3) }));
  let x = rnd() * live.reduce((t, f) => t + f.w, 0);
  return { type: 'jump', i: (live.find(f => (x -= f.w) < 0) || live.find(f => f.w)).i };
}

const pubFloes = s => s.floes.map(f => ({ pts: f.pts, cap: f.cap, gold: f.gold, gone: f.gone }));
export function tvView(s, now = Date.now()) {
  const held = s.phase === 'result' && !s.settled, name = Object.fromEntries(s.players.map(p => [p.pid, p.name]));
  const v = { phase: s.phase, n: s.n, max: s.max, kind: s.kind, mult: mult(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s, held ? s.result.before : s.scores), floes: pubFloes(s) };
  if (s.phase === 'jump') v.players = s.players.map(p => ({ name: p.name, done: s.picks[p.pid] !== undefined }));
  if (s.phase === 'result') {
    const r = s.result; v.settled = !!s.settled; v.dur = r.dur;
    v.steps = r.steps.map(st => ({ i: st.i, at: st.at, cracked: st.cracked, each: st.each, names: st.who.map(pid => name[pid]) }));
    v.shore = s.players.filter(p => r.picks[p.pid] === undefined).map(p => p.name);
    if (last(s)) v.champ = topNames(ranking(s));   // for the winner's clip once the last floe has landed
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const held = s.phase === 'result' && !s.settled;
  const v = { phase: s.phase, n: s.n, max: s.max, kind: s.kind, mult: mult(s), score: held ? s.result.before[pid] : s.scores[pid] };
  if (s.phase === 'jump') { v.floes = pubFloes(s); v.pick = s.picks[pid] ?? null; }
  if (s.phase === 'result') {
    const r = s.result, i = r.picks[pid] ?? null; v.settled = !!s.settled; v.pick = i; v.floe = i === null ? null : pubFloes(s)[i];
    if (s.settled && i !== null) { const st = r.steps.find(x => x.i === i); v.got = r.got[pid]; v.cracked = st.cracked; v.on = st.who.length; }
  }
  if (s.phase === 'over') { const r = ranking(s); v.place = r.filter(x => x.score > s.scores[pid]).length + 1; /* tied players share a place */ v.winner = r[0].name; v.winLine = winnerLine(r); v.tied = topNames(r).length > 1; }
  return v;
}

// ---- drawing ----
// Each slot has its own floe outline (200 × 140), the same on the TV and the phones.
const SHAPES = ['18,48 60,12 128,8 180,36 192,84 150,120 70,124 14,96', '30,30 96,6 168,22 194,66 170,112 100,126 36,112 8,70', '22,58 52,16 132,10 186,42 180,98 128,124 54,120 12,92', '10,64 44,20 110,8 172,24 194,74 160,116 84,126 28,106', '24,40 80,10 150,14 190,56 178,104 118,126 48,118 10,82'];
// The floes are rendered pictures (tools/clips/floe.py, Blender): plain or gold, whole or one half of a crack.
const ice = (slot, gold, part = '') => `<img class="tiice" src="art/thinice/floe-${slot}${gold ? '-gold' : ''}${part}.webp" alt="" draggable="false">`;
const hole = slot => `<svg viewBox="0 0 200 140" class="tiice" aria-hidden="true" preserveAspectRatio="none"><polygon points="${SHAPES[slot]}" fill="#0a2740" stroke="#7fc4e2" stroke-width="3" stroke-dasharray="10 9" stroke-linejoin="round" opacity=".8"/><path d="M52 74 q12 -9 24 0 t24 0 M104 92 q12 -9 24 0 t24 0" fill="none" stroke="#7fc4e2" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg>`;
const pips = n => '<i class="tipip"></i>'.repeat(n);
const worth = (f, m) => (f.pts * EACH * m).toLocaleString();
const tag = v => (v.kind.final ? 'double points' : [v.kind.melt ? 'one floe melted' : '', v.kind.tight ? 'not room for everyone' : '', v.kind.gold ? 'gold pays double alone' : ''].filter(Boolean).join(' · '));

let revKey = '', revAt = 0;
function floeTV(v, f, i, el0) {
  const pos = `style="--x:${SLOTS[i][0]}%;--y:${SLOTS[i][1]}%;--r:${SLOTS[i][2]}deg"`;
  if (f.gone) return `<div class="tifloe gone" ${pos}>${hole(i)}<small class="ticap">melted</small></div>`;
  const st = v.phase === 'result' ? v.steps.find(x => x.i === i) : null, vd = st ? ` style="animation-delay:${st.at - el0 + TIMES.verdict}ms"` : '';
  const head = `<b class="tipts"${vd}>${worth(f, v.mult)}</b><small class="ticap"${vd}>holds ${f.cap} ${pips(f.cap)}</small>${f.gold ? `<em class="tigold"${vd}>×2 alone</em>` : ''}`;
  if (v.phase !== 'result') return `<div class="tifloe ${f.gold ? 'gold' : ''}" ${pos}>${ice(i, f.gold)}${head}<div class="rpnames tiwho"></div></div>`;
  if (!st) return `<div class="tifloe empty ${f.gold ? 'gold' : ''}" ${pos}>${ice(i, f.gold)}${head}<div class="rpnames tiwho"><span class="none">nobody</span></div></div>`;
  const land = st.at - el0, verdict = land + TIMES.verdict, n = st.names.length;
  return `<div class="tifloe ${f.gold ? 'gold' : ''} ${st.cracked ? 'crack' : 'hold'}" ${pos}>
    <div class="tiwhole" style="animation-delay:${verdict}ms">${ice(i, f.gold)}</div>${st.cracked ? `<div class="tihalf a" style="animation-delay:${verdict}ms">${ice(i, f.gold, '-a')}</div><div class="tihalf b" style="animation-delay:${verdict}ms">${ice(i, f.gold, '-b')}</div><img class="tisplash" src="art/thinice/splash.webp" alt="" style="animation-delay:${verdict}ms">` : ''}
    ${head}<div class="rpnames tiwho ${n > 8 ? 'crowd' : n > 4 ? 'many' : ''}" style="animation-delay:${land}ms,${verdict}ms">${st.names.map(x => `<span><em>${esc(x)}</em></span>`).join('')}</div>
    ${st.cracked ? `<b class="tiverd bad" style="animation-delay:${verdict}ms">CRACK!<small>${n} on, holds ${f.cap}</small></b>` : `<b class="tiverd good" style="animation-delay:${verdict}ms">+${st.each.toLocaleString()}${f.gold && n === 1 ? '<small>alone on gold: double</small>' : n > 1 ? '<small>each</small>' : ''}</b>`}
  </div>`;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  const head = `Round ${v.n} of ${v.max}${v.phase !== 'over' && tag(v) ? ' · ' + tag(v) : ''}`;
  if (v.phase === 'jump') h = `<p class="cat">${head} <span class="clock small ${v.left <= 3 ? 'hurry' : ''}">${v.left}</span></p>
    <div class="tipond">${v.floes.map((f, i) => floeTV(v, f, i, 0)).join('')}</div>
    <p class="tsrule"><b>Pick a floe on your phone.</b><span>Too many skaters on one floe and it cracks.</span></p>
    <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Jump now</button>`;
  if (v.phase === 'result') {
    // Floe by floe, cheapest first: the skaters land, then the floe holds or cracks, each with its own sound.
    const key = 'r' + v.n;
    if (revKey !== key) {
      revKey = key; revAt = Date.now();
      import('../sfx.js').then(m => {
        const crack = ['ice-crack', 'ice-splash'].filter(n => m.hasSound(n)); let k = 0;
        v.steps.forEach(st => { setTimeout(() => m.play('pop'), st.at); setTimeout(() => m.play(st.cracked ? (crack.length ? crack[k++ % crack.length] : k++ % 2 ? 'thud' : 'splat') : 'points'), st.at + TIMES.verdict); });
        const wet = v.steps.some(st => st.cracked); setTimeout(() => m.play(wet ? 'laugh' : 'cheer'), v.dur - 500);
      }).catch(() => {});
      // Two rendered moments on screens that play clips (tools/clips/floe.py; the TV shell covers the screen and holds
      // the clock; elsewhere nothing more happens). The crack: only when the last, biggest floe of the round goes with
      // a crowd on it. The winner: a gold floe rises once the last round's floes have all landed.
      if (el.id === 'app' && typeof window !== 'undefined') {
        const big = v.steps[v.steps.length - 1], total = v.steps.reduce((t, st) => t + st.names.length, 0);
        if (big?.cracked && big.names.length >= Math.max(2, Math.ceil(total / 3))) setTimeout(() => window.dispatchEvent(new CustomEvent('cc-clip', { detail: { id: 'floecrack', live: `<b>Crack!</b><span>${big.names.length} in the water</span>` } })), big.at + TIMES.verdict);   // names first, then the crack (Tom, 17 Dec: the clip came 0.45 s after they began to land and covered them)
        if (v.champ?.length) setTimeout(() => window.dispatchEvent(new CustomEvent('cc-clip', { detail: { id: 'floechamp', live: `<small>${v.champ.length > 1 ? 'Driest skaters' : 'Driest skater'}</small><b>${v.champ.map(esc).join(' &amp; ')}</b>` } })), v.dur + 700);
      }
    }
    const el0 = Date.now() - revAt;
    h = `<p class="cat">${head}</p><div class="tipond" data-owntime>${v.floes.map((f, i) => floeTV(v, f, i, el0)).join('')}</div>
      <p class="tsrule shore">${v.shore.length ? `<span>Stayed on the shore: ${v.shore.map(esc).join(', ')}</span>` : '<span>&nbsp;</span>'}</p><button class="btn" data-host="next">${v.n < v.max ? 'Next round' : 'Finish'}</button>`;
  }
  // The shared end screen draws the podium.
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ti">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winLine || `${v.winner} wins`)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  const mine = f => `<div class="timine ${f.gold ? 'gold' : ''}">${ice(0, f.gold)}<b>${worth(f, v.mult)}</b></div>`;
  if (v.phase === 'jump') {
    if (v.pick !== null) { el.innerHTML = `${mine(v.floes[v.pick])}<h2>You're on the ${worth(v.floes[v.pick], v.mult)}</h2><p class="say">Locked in. Watch the TV.</p>`; return; }
    const note = v.kind.final ? 'Last jump: every floe pays double.' : v.kind.gold ? 'The gold floe pays double if you are alone on it.' : v.kind.tight ? 'There is not room for everyone this time.' : v.kind.melt ? 'One floe has melted.' : 'Too many skaters on one floe and it cracks.';
    el.innerHTML = `<p class="muted">Round ${v.n} of ${v.max}</p><h2>Pick your floe</h2><p class="say">${note}</p>
      <div class="tipad">${v.floes.map((f, i) => (f.gone ? `<div class="tibtn gone" style="--x:${SLOTS[i][0]}%;--y:${SLOTS[i][1]}%">${hole(i)}<small>melted</small></div>` : `<button class="btn tibtn ${f.gold ? 'gold' : ''}" data-i="${i}" style="--x:${SLOTS[i][0]}%;--y:${SLOTS[i][1]}%" aria-label="${worth(f, v.mult)} points, holds ${f.cap}${f.gold ? ', double if alone' : ''}">${ice(i, f.gold)}<b>${worth(f, v.mult)}</b><small>holds ${f.cap}${f.gold ? ' · ×2 alone' : ''}</small></button>`)).join('')}</div>`;
    el.querySelectorAll('[data-i]').forEach(b => (b.onclick = () => send({ type: 'jump', i: +b.dataset.i })));
    return;
  }
  if (!v.settled) { el.innerHTML = `${v.floe ? mine(v.floe) : ''}<h2>Watch the TV…</h2>`; return; }
  el.innerHTML = v.pick === null ? `<h2 class="lose">Still on the shore</h2><p class="say">No jump, no points.</p><p class="muted">${v.score.toLocaleString()} points</p>`
    : v.cracked ? `<h2 class="lose">Crack! In you go</h2><p class="say">${v.on} of you on a floe that holds ${v.floe.cap}.</p><p class="muted">${v.score.toLocaleString()} points</p>`
      : `<h2 class="win">It held! +${v.got.toLocaleString()}</h2><p class="say">${v.on === 1 ? (v.floe.gold ? 'Alone on the gold floe: double.' : 'You had it to yourself.') : `${v.on} of you, and it holds ${v.floe.cap}.`}</p><p class="muted">${v.score.toLocaleString()} points</p>`;
}

// The highlight reel (js/reel.js): the best catch by somebody who jumped alone, then the biggest splash.
export function reelPicks(s) {
  const all = s.reel || [], wet = all.filter(x => x.cracked && x.who.length > 1).sort((a, b) => b.who.length - a.who.length || (b.who.length - b.cap) - (a.who.length - a.cap))[0], solo = all.filter(x => !x.cracked).sort((a, b) => b.each - a.each)[0];
  return [solo && { kind: 'solo', ...solo }, wet && { kind: 'wet', ...wet }].filter(Boolean);
}
export function reel(s) {
  const N = p => (s.players.find(x => x.pid === p) || {}).name || 'Someone';
  return reelPicks(s).map(x => x.kind === 'solo'
    ? quote({ kick: 'A whole floe to themselves', text: `${x.each} points`, by: [N(x.who[0])], byLine: x.gold ? 'Alone on the golden floe:' : 'Nobody followed', end: 'cheer' })
    : quote({ kick: 'The biggest splash', ask: `This floe holds ${x.cap}`, text: `${x.who.length} jumped on it`, mid: 'Crack!', crowd: x.who.map(N), mood: 'sad', foot: 'Everybody in the water' }));
}
