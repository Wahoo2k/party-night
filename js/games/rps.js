// Rock Paper Showdown: everyone throws at once. You score for every player your throw beats, and a throw that beats
// nobody scores nothing, so the trick is guessing what the whole room is about to do. The last round pays double.
// Each round one throw is hot (24 Dec, Tom's pick): it pays double for every player it beats, so the room leans towards it
// and the throw that beats it gets good too.
import { seat } from './seat.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, topNames } from './say.js';
export const REV = '2026-12-24-hot';   // the phone shows which throw is hot

export const meta = {
  id: 'rps',
  name: 'Rock Paper Showdown',
  min: 2,
  max: 20,
  kids: true,
  blurb: 'Everyone throws at once. Score for every player you beat. Guess what the room will do.',
  ownReveal: true,   // this game holds its scores back itself until its reveal has played
};

meta.options = [{ id: 'len', name: 'Throws', choices: [['normal', 'normal'], ['seven', 'best of 7']] }];

export const THROWS = { rock: ['✊', 'Rock', 'scissors'], paper: ['✋', 'Paper', 'rock'], scissors: ['✌️', 'Scissors', 'paper'] };
export const EACH = 100, HOT = 2;
export const TIMES = { throw: 10000, settle: 3000, after: 5000 };

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  return {
    game: 'rps', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    // Short by default on the Quick shelf (C090, 8 Dec): five throws; Long plays the old full eight.
    // Best of 7 (20 Dec, Tom, game review): a lobby option for a longer showdown, seven throws whatever the length setting.
    max: opts.len === 'seven' ? 7 : opts.long ? 8 : 5, n: 1, picks: {}, hot: hotThrow(rnd), result: null, settled: false, settleAt: 0, history: [],
    phase: 'throw', deadline: Date.now() + TIMES.throw + 3000,
  };
}
const last = s => s.n === s.max;
function hotThrow(rnd) { const k = Object.keys(THROWS); return k[Math.floor(rnd() * k.length)]; }
// What a throw pays for each player it beats, this round.
const pays = (s, t) => EACH * (last(s) ? 2 : 1) * (t === s.hot ? HOT : 1);
function result(s, now) {
  const before = { ...s.scores }, count = { rock: 0, paper: 0, scissors: 0 }, got = {};
  s.players.forEach(p => { if (s.picks[p.pid]) count[s.picks[p.pid]]++; });
  s.players.forEach(({ pid }) => { const t = s.picks[pid]; got[pid] = t ? count[THROWS[t][2]] * pays(s, t) : 0; s.scores[pid] += got[pid]; });
  { const top = Math.max(...Object.values(got)), who = s.players.filter(p => got[p.pid] === top).map(p => p.pid), used = Object.keys(count).filter(k => count[k]);   // for the highlight reel
    if (s.players.length > 2 && used.length === 1) (s.reel ||= []).push({ kind: 'same', t: used[0], who: s.players.filter(p => s.picks[p.pid]).map(p => p.pid) });
    if (top > 0 && who.length < s.players.length) (s.reel ||= []).push({ kind: 'win', t: s.picks[who[0]], who, beat: count[THROWS[s.picks[who[0]]][2]], pts: top }); }
  s.result = { before, count, got, picks: { ...s.picks } }; s.history.push(count);
  s.settled = false; s.settleAt = now + TIMES.settle;
  s.phase = 'result'; s.round++; s.deadline = s.settleAt + TIMES.after;
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || s.phase !== 'throw' || a.type !== 'throw' || !THROWS[a.t] || !s.players.some(p => p.pid === pid) || s.picks[pid]) return s;
  s.picks[pid] = a.t;
  if (s.players.every(p => s.picks[p.pid])) result(s, now);
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'throw') result(s, now);
  else if (s.phase === 'result') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.n++; s.picks = {}; s.hot = hotThrow(rnd); s.result = null; s.settled = false; s.phase = 'throw'; s.round++; s.deadline = now + TIMES.throw; } }
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'result' && !s.settled && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}
const ranking = (s, sc = s.scores) => s.players.map(p => ({ pid: p.pid, name: p.name, score: sc[p.pid] })).sort((a, b) => b.score - a.score);
const say = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];   // the host does not say the same thing every round

export function narration(s) {
  if (s.phase === 'throw') return s.n === 1 ? 'Welcome to Rock Paper Showdown! Everyone throws at once. You score for every player you beat.' : last(s) ? 'Final throw. Double points!' : say(['Throw!', 'Again!', 'Rock, paper, scissors!', 'Ready? Throw!'], s.n);
  if (s.phase === 'result') {
    const c = s.result.count, kinds = Object.keys(THROWS).filter(t => c[t] > 0);
    if (kinds.length <= 1) return 'Everybody threw the same. No points!';
    if (kinds.length === 3) return say(['A bit of everything. Points all round!', 'Rock, paper and scissors. Everybody beats somebody.'], s.n);
    const win = kinds.find(t => kinds.includes(THROWS[t][2]));
    return { rock: 'Rock crushes scissors!', paper: 'Paper covers rock!', scissors: 'Scissors cut paper!' }[win];
  }
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'throw') return s.n === 1 ? { sound: 'fanfare', wait: 1500, title: 'Rock Paper Showdown', sub: 'Everyone throws at once' } : last(s) ? { sound: 'sting-kids', wait: 1100, title: 'Last Throw', sub: 'Double points' } : { sound: 'join', wait: 300 };
  if (s.phase === 'result') return s.settled ? null : { sound: 'drumroll', wait: TIMES.settle - 400 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Bots always throw (review 7 Dec: a 60% roll each check left a third of them with no throw on the 10 s clock); the
// shared bot pause spreads their throws out.
// They lean to the hot throw, and to the one that beats it, about as much as people do.
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'throw' || v.pick) return null;
  const all = Object.keys(THROWS), beatsHot = all.find(t => THROWS[t][2] === v.hot), r = rnd();
  return { type: 'throw', t: v.hot && r < 0.4 ? v.hot : v.hot && r < 0.73 ? beatsHot : v.hot ? THROWS[v.hot][2] : all[Math.floor(rnd() * 3)] };
}

export function tvView(s, now = Date.now()) {
  const held = s.phase === 'result' && !s.settled;
  const v = { phase: s.phase, n: s.n, max: s.max, double: last(s), hot: s.hot, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s, held ? s.result.before : s.scores) };
  if (s.phase === 'throw') { v.players = s.players.map(p => ({ name: p.name, done: !!s.picks[p.pid] })); v.lastCount = s.history[s.history.length - 1] || null; }
  if (s.phase === 'result') {
    const r = s.result; v.settled = !!s.settled; v.count = r.count;
    v.cols = Object.keys(THROWS).map(t => ({ t, beats: THROWS[t][2], each: r.count[THROWS[t][2]] * pays(s, t), hot: t === s.hot, names: s.players.filter(p => r.picks[p.pid] === t).map(p => p.name) }));
    v.none = s.players.filter(p => !r.picks[p.pid]).map(p => p.name);
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const held = s.phase === 'result' && !s.settled;
  const v = { phase: s.phase, n: s.n, max: s.max, double: last(s), hot: s.hot, score: held ? s.result.before[pid] : s.scores[pid] };
  if (s.phase === 'throw') v.pick = s.picks[pid] || null;
  if (s.phase === 'result') { v.settled = !!s.settled; v.pick = s.result.picks[pid] || null; if (s.settled) { v.got = s.result.got[pid]; v.beat = v.pick ? s.result.count[THROWS[v.pick][2]] : 0; v.lostTo = v.pick ? s.result.count[Object.keys(THROWS).find(t => THROWS[t][2] === v.pick)] : 0; } }
  if (s.phase === 'over') { const r = ranking(s); v.place = r.filter(x => x.score > s.scores[pid]).length + 1; /* tied players share a place */ v.winner = r[0].name; v.winLine = winnerLine(r); v.tied = topNames(r).length > 1; }
  return v;
}

let revKey = '', revAt = 0;

// Drawn throws (Tom's flag, 1 Dec: only paper showed a picture; emoji differ from TV to TV). Rock, paper and scissors
// as small flat paintings, the same on the TV and the phones.
const ART = {
  rock: `<svg viewBox="0 0 100 100" class="rpsvg rock" aria-hidden="true"><ellipse cx="50" cy="88" rx="36" ry="6" fill="#0004"/><path d="M18 70 L14 52 L26 30 L46 20 L68 24 L84 40 L88 62 L78 78 L52 84 L30 82 Z" fill="#8d93a3" stroke="#3b3f4c" stroke-width="4" stroke-linejoin="round"/><path d="M26 30 L46 20 L68 24 L60 40 L38 42 Z" fill="#b4b9c6"/><path d="M38 42 L60 40 L70 58 L50 66 L32 58 Z" fill="#9ba1b0"/><path d="M60 40 L84 40 L88 62 L70 58 Z" fill="#767c8c"/><path d="M32 58 L50 66 L52 84 L30 82 L18 70 Z" fill="#6f7585"/><path d="M44 50 l6 4 m6-12 l4 3" stroke="#3b3f4c" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  paper: `<svg viewBox="0 0 100 100" class="rpsvg paper" aria-hidden="true"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#0004"/><g transform="rotate(-6 50 50)"><path d="M24 12 H66 L80 26 V86 H24 Z" fill="#fffaf0" stroke="#3b3f4c" stroke-width="4" stroke-linejoin="round"/><path d="M66 12 V26 H80" fill="#e8dcc4" stroke="#3b3f4c" stroke-width="4" stroke-linejoin="round"/><path d="M33 38 H70 M33 50 H70 M33 62 H70 M33 74 H58" stroke="#9bb7c4" stroke-width="3.5" stroke-linecap="round"/></g></svg>`,
  scissors: `<svg viewBox="0 0 100 100" class="rpsvg scissors" aria-hidden="true"><ellipse cx="50" cy="90" rx="30" ry="5" fill="#0004"/><g class="bl a"><path d="M50 52 L84 12 L88 16 Z" fill="#dfe6ee" stroke="#3b3f4c" stroke-width="3.5" stroke-linejoin="round"/><circle cx="32" cy="74" r="13" fill="none" stroke="#e2493b" stroke-width="7"/><path d="M50 52 L40 64" stroke="#e2493b" stroke-width="7" stroke-linecap="round"/></g><g class="bl b"><path d="M50 52 L16 12 L12 16 Z" fill="#c9d3de" stroke="#3b3f4c" stroke-width="3.5" stroke-linejoin="round"/><circle cx="68" cy="74" r="13" fill="none" stroke="#e2493b" stroke-width="7"/><path d="M50 52 L60 64" stroke="#e2493b" stroke-width="7" stroke-linecap="round"/></g><circle cx="50" cy="52" r="4" fill="#3b3f4c"/></svg>`,
};
const VERB = { rock: 'crushes', paper: 'covers', scissors: 'cut' };   // the same word as the host's line
// The winning throw acts out the win on the TV: scissors snip the paper in two, rock drops on the scissors, paper
// wraps the rock.
// The throw that earned the most is the one acted out (review 7 Dec: the first column that scored was, so with all
// three thrown it always said rock, even when paper took the most points).
const PAY_AT = 2100, PAY_GAP = 400;   // each winning column's points land in turn
export function topCol(cols) { return cols.filter(c => c.each && c.names.length).sort((a, b) => b.each - a.each || b.names.length - a.names.length)[0] || null; }
function fight(v, ago = 0) {
  const won = topCol(v.cols);
  if (!won) return '';
  const w = won.t, l = THROWS[w][2], all = v.cols.every(c => c.names.length);
  return `<div class="rpfight ${w}" style="--d:-${ago}ms"><div class="rpf l">${ART[l]}</div><div class="rpf w">${ART[w]}</div><p><b>${THROWS[w][1]}</b> ${VERB[w]} <b>${THROWS[l][1].toLowerCase()}</b>${all ? '<small> · and everybody beats somebody</small>' : ''}</p></div>`;
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', true);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'throw') h = `<p class="cat">Throw ${v.n} of ${v.max}${v.double ? ' · double points' : ''} <span class="clock small ${v.left <= 3 ? 'hurry' : ''}">${v.left}</span></p>
    <div class="rpbig">${Object.keys(THROWS).map(t => `<i class="${t === v.hot ? 'hot' : ''}">${ART[t]}${t === v.hot ? '<em>🔥 Hot</em>' : ''}</i>`).join('')}</div><p class="tsrule"><b>${v.hot ? `${THROWS[v.hot][1]} is hot: ${EACH * HOT * (v.double ? 2 : 1)} for every player it beats.` : 'Pick your throw on your phone.'}</b><span>${v.hot ? 'The others pay' : 'It pays'} ${EACH * (v.double ? 2 : 1)}.</span></p>${v.lastCount ? `<p class="rplast">Last time: <b>${v.lastCount.rock}</b> rock · <b>${v.lastCount.paper}</b> paper · <b>${v.lastCount.scissors}</b> scissors</p>` : ''}
    <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Throw now</button>`;
  if (v.phase === 'result') {
    // Each winning column's points land in turn with a sound, big, on the column that earned them (review 7 Dec:
    // all payouts at once in one small line).
    const wins = v.cols.map((c, i) => (c.each && c.names.length ? i : -1)).filter(i => i >= 0);
    const key = 'r' + v.n; if (revKey !== key) { revKey = key; revAt = Date.now(); import('../sfx.js').then(m => { setTimeout(() => m.play('splat'), 300); wins.forEach((i, k) => setTimeout(() => m.play('points'), PAY_AT + k * PAY_GAP)); setTimeout(() => m.play(wins.length ? 'cheer' : 'laugh'), PAY_AT + wins.length * PAY_GAP); }).catch(() => {}); }
    const el0 = Date.now() - revAt;
    h = `<p class="cat">Throw ${v.n} of ${v.max}${v.double ? ' · double points' : ''}</p>${fight(v, el0)}<div class="rpcols">${v.cols.map((c, i) => { const at = PAY_AT + Math.max(0, wins.indexOf(i)) * PAY_GAP - el0; return `<div class="rpcol ${c.each && c.names.length ? 'win' : ''}" style="animation-delay:${300 + i * 450 - el0}ms"><i>${ART[c.t]}</i><h3>${c.hot ? '🔥 ' : ''}${THROWS[c.t][1]} <small>× ${c.names.length}</small></h3><div class="rpnames">${c.names.map(esc).map(n => `<span>${n}</span>`).join('') || '<span class="none">nobody</span>'}</div>
      ${c.each && c.names.length ? `<b class="rpplus" style="animation-delay:${at}ms">+${c.each.toLocaleString()}</b>` : ''}<p class="rppay" style="animation-delay:${at}ms">${c.names.length ? (c.each ? `beats ${v.count[c.beats]} ${THROWS[c.beats][1].toLowerCase()} · each` : `no ${THROWS[c.beats][1].toLowerCase()} to beat`) : ''}</p></div>`; }).join('')}</div>
      ${(tot => (tot ? `<div class="rpsplit" style="animation-delay:${PAY_AT + wins.length * PAY_GAP - el0}ms">${Object.keys(THROWS).filter(t => v.count[t]).map(t => `<span class="rps-${t}" style="flex:${v.count[t]}">${v.count[t]} ${THROWS[t][1].toLowerCase()}</span>`).join('')}</div>` : ''))(Object.keys(THROWS).reduce((a, t) => a + (v.count[t] || 0), 0))}
      ${v.none.length ? `<p class="shearly">No throw: ${v.none.map(esc).join(', ')}</p>` : ''}<button class="btn" data-host="next">${v.n < v.max ? 'Next throw' : 'Finish'}</button>`;
  }
  // The shared end screen draws the podium (its own sat hidden underneath; review 7 Dec).
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel rp">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winLine || `${v.winner} wins`)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'throw') {
    el.innerHTML = v.pick ? `<div class="rpmine">${ART[v.pick]}</div><h2>${THROWS[v.pick][1]}!</h2><p class="say">Locked in.${v.pick === v.hot ? ' 🔥 It pays double for everyone it beats.' : ''}</p>` : `<p class="muted">Throw ${v.n} of ${v.max}${v.double ? ' · double points' : ''}</p><h2>Pick your throw</h2><div class="rpbtns">${Object.keys(THROWS).map(t => `<button class="btn ${t === v.hot ? 'hot' : ''}" data-t="${t}"><i>${ART[t]}</i>${THROWS[t][1]}${t === v.hot ? '<em>🔥 pays double</em>' : ''}</button>`).join('')}</div><p class="muted">You score for every player you beat.${v.hot ? ` ${THROWS[v.hot][1]} pays double, and everyone knows it.` : ''}</p>`;
    el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => send({ type: 'throw', t: b.dataset.t })));
    return;
  }
  if (!v.settled) { el.innerHTML = `${v.pick ? `<div class="rpmine">${ART[v.pick]}</div>` : ''}<h2>Watch the TV…</h2>`; return; }
  el.innerHTML = `<h2 class="${v.got ? 'win' : 'lose'}">${!v.pick ? 'Too slow!' : v.got ? `You beat ${v.beat}! +${v.got}` : 'You beat nobody'}</h2><p class="say">${v.pick ? `${THROWS[v.pick][1]}. ${v.lostTo ? `${v.lostTo} beat you.` : 'Nobody beat you.'}` : 'No throw, no points.'}</p><p class="muted">${v.score.toLocaleString()} points</p>`;
}

// The highlight reel (js/reel.js): everybody throwing the same thing, then the throw that beat the most players.
export function reelPicks(s) {
  const all = s.reel || [];
  return [all.find(x => x.kind === 'same'), all.filter(x => x.kind === 'win').sort((a, b) => b.beat / b.who.length - a.beat / a.who.length || b.beat - a.beat)[0]].filter(Boolean);
}
export function reel(s) {
  const N = p => (s.players.find(x => x.pid === p) || {}).name || 'Someone';
  return reelPicks(s).map(x => x.kind === 'same' ? quote({ kick: 'Great minds', text: `Everybody threw ${THROWS[x.t][1].toLowerCase()}`, crowd: x.who.map(N), foot: 'And nobody scored a thing' })
    : quote({ kick: 'The throw of the game', text: `${THROWS[x.t][0]} ${THROWS[x.t][1]}`, by: x.who.length === 1 ? [N(x.who[0])] : [], byLine: 'Thrown by', crowd: x.who.length > 1 ? x.who.map(N) : [], foot: `Beat ${x.beat} ${x.beat === 1 ? 'player' : 'players'} at once`, end: 'cheer' }));
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'throw';
export function addPlayer(s, p) { seat(s, p); }
