// Stone Face (was Straight Face; renamed 11 Dec): everyone gets a secret number from 1 to 9 on their phone and claims any number they like. A big claim
// scores big, unless someone calls your bluff. Then everyone, at the same time, may call one player's claim. Liars who
// are caught score nothing and pay the callers; honest players who are called wrongly get paid by the callers.
// Every phase is played by everyone at once (nobody waits for a turn).
import { acted, away, awayRound } from './away.js';
import { esc, payCard } from '../ui.js';
import { quote } from '../reel.js';
import { winnerLine, winnerSay } from './say.js';
import { SLANG } from '../slang.js';
import { audPick, audMine, audMark, audQuiz, audQuizLine, audCount, audFav, audTally } from './aud.js';

export const meta = {
  id: 'straight',
  name: 'Stone Face',
  min: 3,
  max: 12,
  blurb: 'Everyone gets a secret number. Claim anything. Catch the bluffers before they cash in.',
};

export const REV = '2026-12-22-nochips';   // no chips, every call worth three; was '2026-12-19-chips2', '2026-12-14-bluff'   // a lie nobody calls pays a bluff bonus (flag 166); was '2026-12-12-settle'   // the phone's result waits for the TV's last tile
// Seven rounds since 25 Dec (Tom: "seems a bit short"): five ran 2:55 to 3:34 on his TV. Seven is about four to five minutes, a little over six
// with twelve players, so every room size gets the same count.
export const ROUNDS = 7, LONG = 10, PTS = 100, CATCH = 900, WRONG = 300, HONEST_BONUS = 600, QUICK = 100;
// A lie nobody calls pays its claim plus BLUFF for every step between the real number and the claim (Tom's flag 166,
// 14 Dec: "you should get more for lying, and maybe the magnitude of how much you are lying"). A 2 claimed as a 9: +700.
export const BLUFF = 100;
// Added 1 Dec (Tom: "this has potential, what else?"), all four of his picks; the first has since gone:
//  · Chips: gone since 22 Dec (Tom took the advice). Three chips always beat one, so they were a question with one answer.
//    Every call is now worth what three chips were.
//  · Special cards: most rounds one player secretly gets one. Wild (your claim can't be wrong), Double (your round
//    counts twice, good or bad) or Peek (you see one other player's real number).
//  · Showdown: in the final round only the biggest claim can be called, and the whole room decides on it.
//  · Poker face: claim within 5 seconds and, unless you're caught, you get QUICK extra.
export const SPECIALS = { wild: ['🃏', 'Wild card', 'Your claim can\'t be wrong this round'], double: ['✖️2', 'Double', 'Your round counts twice, good or bad'], peek: ['👀', 'Peek', 'You can see one other real number'] };
export const TIMES = { claim: 25000, call: 25000, reveal: 9000 };
const isBot = pid => String(pid).startsWith('bot-');

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const rounds = opts.short ? 3 : opts.long ? LONG : ROUNDS;
  const s = {
    game: 'straight', players: players.map(p => ({ pid: p.pid, name: p.name })), rounds, i: 0, round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    cards: {}, claims: {}, calls: {}, quick: {}, special: null, showdown: null, result: null, phase: 'claim', deadline: 0, ev: 0,
  };
  deal(s, rnd, Date.now());
  return s;
}
function deal(s, rnd, now) {
  const hand = dealCards(s.players.length, rnd);
  s.cards = Object.fromEntries(s.players.map((p, i) => [p.pid, hand[i]]));
  s.claims = {}; s.calls = {}; s.quick = {}; s.result = null; s.showdown = null; awayRound(s);
  s.special = null;
  if (s.players.length >= 3 && rnd() < 0.65) {
    const who = s.players[Math.floor(rnd() * s.players.length)].pid, kind = ['wild', 'double', 'peek'][Math.floor(rnd() * 3)];
    const others = s.players.filter(p => p.pid !== who);
    s.special = { pid: who, kind, ...(kind === 'peek' ? { peek: others[Math.floor(rnd() * others.length)].pid } : {}) };
  }
  s.phase = 'claim'; s.round++; s.deadline = now + TIMES.claim;
}
// Numbers come off a shuffled deck holding COPIES of each of 1 to 9 (9 Dec, Tom: numbers shouldn't pile up on one
// value). Two of each, not one: with every number different, whoever holds a 9 would know for sure that any other 9
// claim is a lie, which hands out free catches. Exported for tests.
export const COPIES = 2;
export function dealCards(n, rnd = Math.random) {
  const deck = [];
  while (deck.length < n) for (let c = 0; c < COPIES; c++) for (let k = 1; k <= 9; k++) deck.push(k);
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck.slice(0, n);
}
const last = s => s.i === s.rounds - 1;
const mult = s => (last(s) ? 2 : 1);
function toCall(s, now) {
  s.gone = s.players.filter(p => s.claims[p.pid] === undefined && away(s, p.pid)).map(p => p.pid);   // walked away: their claim pays nothing
  s.players.forEach(p => { if (s.claims[p.pid] === undefined) s.claims[p.pid] = s.cards[p.pid]; });   // no claim in time: the truth
  // Showdown: the final round's biggest claim is the only one that can be called.
  if (last(s) && s.players.length >= 3) { const top = Math.max(...s.players.map(p => s.claims[p.pid])); s.showdown = s.players.find(p => s.claims[p.pid] === top).pid; s.calls[s.showdown] = 'none'; }
  // The six-seven line: at most once a game, and only now and then (2 Dec, Tom: "only do the 67 thing rarely").
  const vals = Object.values(s.claims);
  s.sixSeven = !s.sixSevenDone && vals.includes(6) && vals.includes(7) && (s.i * 7 + s.players.length) % 3 === 0;
  if (s.sixSeven) s.sixSevenDone = true;
  s.phase = 'call'; s.round++; s.deadline = now + TIMES.call;
}
// The score for one round. Exported for tests.
export function settle(s) {
  const k = mult(s), gain = Object.fromEntries(s.players.map(p => [p.pid, 0])), rows = [], sp = s.special || {};
  for (const p of s.players) {
    const card = s.cards[p.pid], claim = s.claims[p.pid], wild = sp.pid === p.pid && sp.kind === 'wild', lied = claim !== card && !wild;
    const callers = s.players.filter(q => s.calls[q.pid] === p.pid).map(q => q.pid);
    let pts = 0;
    const bluff = lied ? Math.abs(claim - card) * BLUFF : 0;
    if (!callers.length) pts = claim * PTS + bluff;                                             // nobody called: the claim pays, and a lie its bluff bonus
    else if (lied) callers.forEach(c => (gain[c] += CATCH));                             // caught: nothing for the liar
    else { pts = claim * PTS; callers.forEach(c => { pts += HONEST_BONUS; gain[c] -= WRONG; }); }   // called wrongly
    if (s.quick?.[p.pid] && !(lied && callers.length)) pts += QUICK;
    if (s.gone?.includes(p.pid)) pts = 0;                             // poker face
    gain[p.pid] += pts;
    rows.push({ pid: p.pid, card, claim, lied, callers, wild, quick: !!s.quick?.[p.pid], bluff: !callers.length ? bluff : 0 });
  }
  if (sp.kind === 'double' && gain[sp.pid] !== undefined) gain[sp.pid] *= 2;
  for (const pid of Object.keys(gain)) gain[pid] *= k;
  return { rows, gain };
}
function reveal(s, now) {
  const r = settle(s), before = { ...s.scores };
  for (const [pid, g] of Object.entries(r.gain)) s.scores[pid] = Math.max(0, s.scores[pid] + g);
  s.result = { ...r, before };
  for (const x of r.rows) if (!x.wild && (x.lied || x.callers.length)) (s.reel ||= []).push({ pid: x.pid, card: x.card, claim: x.claim, lied: x.lied, callers: x.callers.slice() });   // for the highlight reel
  { const liars = r.rows.filter(x => x.lied).map(x => x.pid); const fav = s.aud?.key === 'sf' + s.i ? Object.entries(s.aud.picks) : []; s.audRight = s.audRight || {}; for (const [ap, v] of fav) if (v === 'none' ? !liars.length : liars.includes(v)) s.audRight[ap] = (s.audRight[ap] || 0) + 1; if (s.aud?.key === 'sf' + s.i) s.aud.done = true; }
  // 2 Dec (Tom): one player at a time: the claim, who called it, the real card turning over, then LIAR or HONEST.
  // Smallest claim first so the boldest one comes last.
  s.result.rows.sort((a, b) => a.claim - b.claim);
  s.revealAt = now; s.phase = 'reveal'; s.round++; s.deadline = now + revealMs(s.result.rows);
  // The phones show your own result once the last tile has turned on the TV (check 6; it used to come at once and give
  // the reveal away). Same timing as the TV's score chips (data-scorewait in renderTV).
  const st = steps(s.result.rows), l = st[st.length - 1] || { at: 0, dur: STEP };
  s.settled = false; s.settleAt = now + Math.round((1.5 + l.at + 3.1 * l.dur / STEP) * 1000);
}
export const STEP = 2.8;   // seconds per called player in the reveal
export const FAST = 1.0;   // seconds per tile nobody called: it just flips (C115: 12 players took about 38 s)
// When each tile's moment starts and how long it lasts, in seconds from the first tile. Rows need only `callers`.
export const steps = rows => { let t = 0; return rows.map(r => { const at = t, dur = r.callers.length ? STEP : FAST; t += dur; return { at, dur }; }); };
const stepsEnd = rows => { const st = steps(rows), l = st[st.length - 1]; return l ? l.at + l.dur : 0; };
export const revealMs = rows => Math.max(TIMES.reveal, 1500 + stepsEnd(rows) * 1000 + 3500);
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  acted(s, pid);
  if (s.phase === 'claim' && a.type === 'claim' && s.claims[pid] === undefined) {
    const n = Math.round(Number(a.n)); if (!(n >= 1 && n <= 9)) return s;
    s.claims[pid] = n; s.ev++; if (a.quick) s.quick[pid] = true;
    if (s.players.every(p => s.claims[p.pid] !== undefined)) toCall(s, now);
  } else if (s.phase === 'call' && a.type === 'call' && s.calls[pid] === undefined) {
    if (a.who !== 'none' && (a.who === pid || !s.players.some(p => p.pid === a.who))) return s;
    if (s.showdown && a.who !== 'none' && a.who !== s.showdown) return s;
    s.calls[pid] = a.who; s.ev++;
    if (s.players.every(p => s.calls[p.pid] !== undefined)) reveal(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'claim') toCall(s, now);
  else if (s.phase === 'call') { s.players.forEach(p => { if (s.calls[p.pid] === undefined) s.calls[p.pid] = 'none'; }); reveal(s, now); }
  else if (s.phase === 'reveal') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.i++; deal(s, rnd, now); } }
  return s;
}
export function tick(s, now = Date.now()) {
  if (s.phase === 'reveal' && s.settled === false && now >= s.settleAt) { s.settled = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}
// Music by step (gap review, check 2): the tense part while the room decides whom to call; the reveal keeps it low.
export const tense = s => s.phase === 'call';

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const pick = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];

export function narration(s) {
  if (s.phase === 'claim') return s.i === 0 ? 'Welcome to Stone Face! Check your phone for your secret number. Claim any number you like. The bigger the claim, the bigger the points, if nobody calls your bluff.'
    : last(s) ? 'Final round. Double points. Keep a straight face.' : pick(['New numbers. Claim away.', 'Fresh numbers on your phones.', 'Here we go again. Claim something believable.', 'Phones up, faces blank.', 'The truth is optional.', 'Look at your phone, and say nothing.'], s.i);
  // A six and a seven on the board together: the host can't help himself (slang layer, js/slang.js).
  if (s.phase === 'call' && SLANG && s.sixSeven) return pick(['A six and a seven up there. I have to say it. Six, seven.', 'Six. Seven. Somebody did that on purpose.'], s.i);
  if (s.phase === 'call' && s.showdown) return pick(['Showdown! Only the biggest claim is on trial. Believe it, or call it.', 'Showdown time. One claim, the whole room decides.'], s.i);
  if (s.phase === 'call') { const hi = Math.max(...Object.values(s.claims)); return hi >= 8 ? pick(['Some very confident claims up there. Anyone buying it?', 'Big numbers. Somebody is lying. Call them out.', 'Who do you trust?', 'Somebody is bluffing.', 'Do not get fooled.'], s.i) : pick(['Every claim is up. Who is bluffing? Call one, or trust them all.', 'Look them in the eye. Then call a bluff on your phone.', 'Who is lying? Call one player, or trust them all.'], s.i); }
  if (s.phase === 'reveal') { const caught = s.result.rows.filter(r => r.lied && r.callers.length).length, got = s.result.rows.filter(r => r.lied && !r.callers.length).length;
    return caught ? pick(['Caught red-handed!', 'Busted. That face gave it away.', 'The room saw right through that.', 'Caught!', 'Good eye!'], s.i) : got ? pick(['Somebody got away with it.', 'Not a flicker. Impressive.', 'Bold. And nobody noticed.', 'A little too convincing.', 'Got away with it!'], s.i) : pick(['All honest? How wholesome.', 'Nobody lied. Or nobody got caught.'], s.i); }
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'And that is the game. The straightest face wins.');
  return '';
}
export function cue(s) {
  if (s.phase === 'claim') return s.i === 0 ? { sound: 'fanfare', wait: 1500, title: 'Stone Face', sub: 'Check your secret number' } : { sound: 'join', wait: 900, title: last(s) ? 'Final Round' : `Round ${s.i + 1}`, sub: last(s) ? 'Double points' : 'New numbers' };
  if (s.phase === 'call') return s.showdown ? { sound: 'drumroll', wait: 1400, title: 'Showdown', sub: `${nameOf(s, s.showdown)} claims ${s.claims[s.showdown]}` } : { sound: 'join', wait: 600, title: 'Any bluffers?', sub: 'Call one on your phone' };
  // The line sums the round up ("Caught red-handed!"), so it waits for the last tile (review 8 Dec: it came as the reveal
  // started and gave it away).
  if (s.phase === 'reveal') { const st = steps(s.result.rows), l = st[st.length - 1] || { at: 0, dur: STEP }; return { sound: 'drumroll', wait: 1400, sayAt: Math.round((1.5 + l.at + 2.3 * l.dur / STEP) * 1000) }; }
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
// Bots: honest with a good number; with a low one they bluff half the time. They call the biggest claim now and then.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'claim' && v.myClaim === null) return { type: 'claim', n: v.card >= 6 || rnd() < 0.5 ? v.card : 6 + Math.floor(rnd() * 4) };
  if (v.phase === 'call' && v.myCall === null) {
    if (v.showdown && v.showdown.me) return null;
    const big = (v.others || []).filter(o => o.claim >= 7).sort((a, b) => b.claim - a.claim);
    return { type: 'call', who: big.length && rnd() < 0.55 ? big[0].pid : 'none' };
  }
  return null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, n: s.i + 1, of: s.rounds, double: last(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'claim') v.players = s.players.map(p => ({ name: p.name, done: s.claims[p.pid] !== undefined }));
  if (s.phase === 'call') { v.players = s.players.map(p => ({ name: p.name, claim: s.claims[p.pid], done: s.calls[p.pid] !== undefined })); if (s.showdown) v.showdown = { name: nameOf(s, s.showdown), claim: s.claims[s.showdown] }; }
  if (s.phase === 'reveal') {
    v.rows = s.result.rows.map(r => ({ name: nameOf(s, r.pid), card: r.card, claim: r.claim, lied: r.lied, callers: r.callers.map(c => nameOf(s, c)), callerNames: r.callers.map(c => nameOf(s, c)), gain: s.result.gain[r.pid], quick: r.quick, special: s.special?.pid === r.pid ? s.special.kind : null }));
    v.trusted = s.players.filter(p => s.calls[p.pid] === 'none').map(p => p.name);
    v.revealAt = s.revealAt || 0; v.settled = s.settled !== false;   // the TV works out how far the reveal has got; the view itself stays the same over time
  }
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, n: s.i + 1, of: s.rounds, double: last(s), score: s.scores[pid], card: s.cards[pid], myClaim: s.claims[pid] ?? null, myCall: s.calls[pid] ?? null };
  if (s.special?.pid === pid && s.phase !== 'over') v.special = { kind: s.special.kind, ...(s.special.peek ? { peekName: nameOf(s, s.special.peek), peekCard: s.cards[s.special.peek] } : {}) };
  v.claimMs = TIMES.claim;
  if (s.phase === 'call') { v.others = s.players.filter(p => p.pid !== pid && (!s.showdown || p.pid === s.showdown)).map(p => ({ pid: p.pid, name: p.name, claim: s.claims[p.pid] })); if (s.showdown) v.showdown = { name: nameOf(s, s.showdown), claim: s.claims[s.showdown], me: s.showdown === pid }; }
  if (s.phase === 'reveal') { v.settled = s.settled !== false; const r = s.result.rows.find(x => x.pid === pid); v.gain = s.result.gain[pid]; v.lied = r.lied; v.bluff = r.bluff * mult(s) * (s.special?.kind === 'double' && s.special.pid === pid ? 2 : 1); v.callers = r.callers.map(c => nameOf(s, c)); v.called = s.calls[pid]; v.calledName = s.calls[pid] && s.calls[pid] !== 'none' ? nameOf(s, s.calls[pid]) : null; v.calledLied = s.calls[pid] && s.calls[pid] !== 'none' ? s.result.rows.find(x => x.pid === s.calls[pid]).lied : null; }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.of = r.length; v.winner = winnerLine(r); }
  return v;
}

// ---------- renderers ----------
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
const signed = n => (n > 0 ? '+' + n.toLocaleString() : n < 0 ? '−' + Math.abs(n).toLocaleString() : '0');
// What a call is worth, in words: the last round pays and costs double.
const stakes = dbl => `Catch a liar: +${(CATCH * (dbl ? 2 : 1)).toLocaleString()}. Call an honest player: −${WRONG * (dbl ? 2 : 1)}, and they get +${(HONEST_BONUS * (dbl ? 2 : 1)).toLocaleString()}.`;
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const head = `<p class="cat">Round ${v.n} of ${v.of}${v.double ? ' · double points' : ''}</p>`;
  let h = '';
  if (v.phase === 'claim') h = `${head}<h2>Claim a number</h2><p class="say">${v._listen ? 'Your secret number shows on your phone when the round starts.' : 'Your secret number is on your phone.'} Claim anything from 1 to 9. Big claims score big, unless someone calls your bluff.</p><p class="sfquick">⚡ Poker face: claim within 5 seconds for +${QUICK}</p><p class="clock ${v.left <= 5 ? 'hurry' : ''}"${v._listen ? ' style="visibility:hidden"' : ''}>${v.left}</p><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}" ${p.done ? `data-pop="c${v.n}-${esc(p.name)}"` : ''}>${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Close claims</button>`;
  if (v.phase === 'call' && v.showdown) h = `${head}<h2>Showdown!</h2><div class="sfshow"><i class="sfsface" data-face="${esc(v.showdown.name)}"></i><div><b>${esc(v.showdown.name)}</b><span>claims</span><b class="sfnum big">${v.showdown.claim}</b></div></div><p class="say">Only the biggest claim can be called. Believe it, or call it. ${stakes(v.double)}</p><p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p><div class="roster">${v.players.filter(p => p.name !== v.showdown.name).map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div><button class="btn ghost" data-host="next">Reveal now</button>`;
  else if (v.phase === 'call') h = `${head}<h2>Any bluffers?</h2><p class="say">Call one player's claim on your phone, or trust them all. ${stakes(v.double)}</p><div class="sfgrid">${v.players.map(p => `<div class="sftile ${p.done ? 'in' : ''}"><b class="sfnum">${p.claim}</b><span>${esc(p.name)}</span>${p.done ? '<small>✓ decided</small>' : '<small>thinking…</small>'}</div>`).join('')}</div><p class="clock ${v.left <= 5 ? 'hurry' : ''}">${v.left}</p><button class="btn ghost" data-host="next">Reveal now</button>`;
  if (v.phase === 'reveal') {
    import('../sfx.js').then(m => m.holdMusic(0.45, 0.6)).catch(() => {});   // the reveal keeps the music low (check 2)
    // Called tiles get the full moment (STEP); tiles nobody called flip fast, their beats squeezed into FAST (C115).
    const ago = v.revealAt ? Math.max(0, (Date.now() - v.revealAt) / 1000) : 0, t0 = 1.5 - ago, st = steps(v.rows), d = (i, k) => `animation-delay:${(t0 + st[i].at + k * st[i].dur / STEP).toFixed(2)}s`;
    bustMoments(v, t0, st);
    // The chips wait for the last tile's points and its BUSTED moment (review 8 Dec: they landed after 2.6 s, before
    // most tiles had turned).
    const lastSt = st[st.length - 1] || { at: 0, dur: STEP }, doneMs = Math.max(1, Math.round((t0 + lastSt.at + 3.1 * lastSt.dur / STEP) * 1000));
    h = `${head}<h2>The real numbers</h2><div class="sfgrid sfseq" data-scorewait="${doneMs}">${v.rows.map((r, i) => `<div class="sftile seq ${r.lied ? 'liar' : 'honest'} ${r.lied && r.callers.length ? 'caught' : ''}" style="--on:${(t0 + st[i].at).toFixed(2)}s;--dur:${st[i].dur}s"><span class="sfwho"><i class="sfmini" data-face="${esc(r.name)}"></i>${esc(r.name)}${r.special ? ` <i class="sfbadge" title="${SPECIALS[r.special][1]}">${SPECIALS[r.special][0]}</i>` : ''}${r.quick ? ' <i class="sfbadge">⚡</i>' : ''}</span><small class="sfsaid">said <b>${r.claim}</b></small><div class="sfcallers" style="${d(i, .6)}">${r.callerNames.length ? `${r.callerNames.map((n, j) => `<i class="sfmini sffly" style="--j:${j};--fx:${((j % 2 ? 1 : -1) * (40 + j * 25))}px" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('')}<small>${r.callerNames.length === 1 ? `${esc(r.callerNames[0])} called it` : `${r.callerNames.length} called it`}</small>` : '<small>nobody called</small>'}</div><div class="sfcard" style="${d(i, 1.3)}"><b class="back">?</b><b class="sfnum front">${r.card}</b></div><div class="sfverdict" style="${d(i, 1.9)}">${r.lied ? (r.callers.length ? 'Caught!' : 'Got away!') : 'Honest'}${r.special === 'wild' ? ' <small>(wild)</small>' : ''}</div><em class="${r.gain < 0 ? 'neg' : ''}" style="${d(i, 2.2)}">${signed(r.gain)}</em></div>`).join('')}</div>${v.trusted.length ? `<p class="muted">Trusted everyone: ${v.trusted.map(esc).join(', ')}</p>` : ''}<button class="btn" data-host="next">${v.n < v.of ? 'Next round' : 'Finish'}</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel sf sf-${v.phase}">${h}</div>${scores}</div>`;
}
// Caught! (Tom, 5 Dec: "need a better reveal, especially for the busted ones"): when a liar's turn comes up and someone
// called them, the moment takes over the TV: their character big, what they said, the card turning over to the real
// number, BUSTED slamming down and the callers' characters piling in. Someone honest who was wrongly called gets a
// shorter TRUTH stamp. Booked once per round; the tile reveal underneath carries on as before.
let bustKey = '', bustTimers = [];
function bustMoments(v, t0, st) {
  const key = 'b' + v.n + ':' + (v.revealAt || 0); if (bustKey === key) return; bustKey = key;
  bustTimers.forEach(clearTimeout); bustTimers = [];
  v.rows.forEach((r, i) => {
    if (!r.callerNames.length) return;
    const at = (t0 + st[i].at + 0.85) * 1000; if (at < -300) return;
    bustTimers.push(setTimeout(() => {
      document.getElementById('sfbust')?.remove();
      const caught = r.lied, box = document.createElement('div'); box.id = 'sfbust'; box.className = caught ? 'caught' : 'truth';
      box.innerHTML = `<div class="sfbcard"><i class="sfbface" data-face="${esc(r.name)}"></i><b class="sfbname">${esc(r.name)}</b><span class="sfbsaid">said <b>${r.claim}</b></span><div class="sfbnum"><b class="back">${r.claim}</b><b class="front">${r.card}</b></div><div class="sfbstamp">${caught ? 'BUSTED!' : 'TRUTH!'}</div><div class="sfbcallers">${r.callerNames.map((n, j) => `<i class="sfmini" style="--j:${j}" data-face="${esc(n)}"></i>`).join('')}</div></div>`;
      document.body.append(box); document.dispatchEvent(new CustomEvent('cc-faces', { detail: box }));
      import('../sfx.js').then(m => { if (!m.sfx.on) return; setTimeout(() => m.play('whoosh'), 0); setTimeout(() => m.play('reveal|stamp'), 650); if (caught) document.dispatchEvent(new CustomEvent('cc-shout', { detail: { name: 'crowd-busted', at: 690 } })); setTimeout(() => m.play(caught ? 'gasp' : 'groan'), 850); }).catch(() => {});
      setTimeout(() => box.remove(), 2100);
    }, Math.max(0, at)));
  });
}
let sfSeen = { key: '', at: 0 }, sfTimer = 0;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${ord(v.place)}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  const sp = v.special ? `<div class="sfspecial"><b>${SPECIALS[v.special.kind][0]} ${SPECIALS[v.special.kind][1]}</b><small>${SPECIALS[v.special.kind][2]}${v.special.peekName ? `: <b>${esc(v.special.peekName)}</b> has a <b>${v.special.peekCard}</b>` : ''}. Secret!</small></div>` : '';
  const mine = `<div class="sfmine"><small>Your secret number</small><b>${v.card}</b><small>Keep a straight face.</small></div>${sp}`;
  if (v.phase === 'claim') {
    // The host is still explaining: no number and no Poker face clock until the first round really starts (Tom, 26 Dec).
    if (v._listen) { clearInterval(sfTimer); sfSeen = { key: '', at: 0 }; el.innerHTML = '<div class="sfmine sfwait"><small>Your secret number</small><b>?</b><small>It shows when the round starts.</small></div><h2>Get your straight face ready</h2>'; return; }
    if (v.myClaim !== null) { el.innerHTML = `${mine}<h2>You claimed ${v.myClaim}</h2><p class="say">${v.myClaim === v.card ? 'The honest truth.' : 'Bold. Now act natural.'}</p>`; return; }
    if (sfSeen.key !== 'c' + v.n) sfSeen = { key: 'c' + v.n, at: Date.now() };
    el.innerHTML = `${mine}<h2>Claim a number</h2><p class="sfqbar"><span id="sfq">⚡ +${QUICK} if you claim in 5</span><i id="sfqi"></i></p><div class="sfpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="btn ${n === v.card ? '' : 'ghost'}" data-n="${n}">${n}<small class="sfwin">+${((n * PTS + Math.abs(n - v.card) * BLUFF) * (v.double ? 2 : 1)).toLocaleString()}</small></button>`).join('')}</div><p class="muted sfhint">Your real number is highlighted. Each number shows its points if nobody calls it. A lie that gets called scores 0.</p>`;
    el.querySelectorAll('[data-n]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-n]').forEach(x => (x.disabled = true)); send({ type: 'claim', n: Number(b.dataset.n), quick: Date.now() - sfSeen.at <= 5200 }); }));
    clearInterval(sfTimer);
    const q = el.querySelector('#sfq'), qi = el.querySelector('#sfqi');
    sfTimer = setInterval(() => { if (!q?.isConnected) return clearInterval(sfTimer); const left = 5 - (Date.now() - sfSeen.at) / 1000; if (left <= 0) { q.textContent = 'Take your time now'; qi.style.width = '0'; q.parentElement.classList.add('gone'); return clearInterval(sfTimer); } q.textContent = `⚡ +${QUICK} if you claim in ${Math.ceil(left)}`; qi.style.width = (left / 5) * 100 + '%'; }, 100);
    return;
  }
  if (v.phase === 'call') {
    if (v.myCall !== null) { el.innerHTML = `${mine}<h2>${v.myCall === 'none' ? 'You trust everyone' : `You called ${esc((v.others.find(o => o.pid === v.myCall) || {}).name || '')}`}</h2><p class="say">Watch the TV for the reveal.</p>`; return; }
    if (v.showdown?.me) { el.innerHTML = `${mine}<h2>Showdown: it's you!</h2><p class="say">You claimed ${v.myClaim}. The whole room is deciding whether to believe you. Keep that straight face.</p>`; return; }
    el.innerHTML = `${sp}<p class="tq small">${v.showdown ? `Showdown! <b>${esc(v.showdown.name)}</b> claims <b>${v.showdown.claim}</b>.` : `You claimed <b>${v.myClaim}</b>. Who is bluffing?`}</p><p class="muted">${stakes(v.double)}</p><div class="opts">${v.others.map(o => `<button class="opt" data-w="${esc(o.pid)}">${v.showdown ? '🚨 Call the bluff' : `${esc(o.name)} says <b>${o.claim}</b>`}</button>`).join('')}<button class="opt" data-w="none">${v.showdown ? '🤝 I believe it' : '🤝 I believe everyone'}</button></div>`;
    el.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-w]').forEach(x => { x.disabled = true; x.classList.toggle('picked', x === b); }); b.insertAdjacentHTML('beforeend', ' <i class="sfmark">✓ your call</i>'); send({ type: 'call', who: b.dataset.w }); }));   // the pick lights up at once (2 Dec, Tom)
    return;
  }
  if (v.phase === 'reveal') {
    const me = v.lied ? (v.callers.length ? `Caught by ${v.callers.map(esc).join(', ')}!` : 'You got away with it.') : v.callers.length ? `${v.callers.map(esc).join(', ')} called you wrongly.` : 'Honest, and nobody doubted you.';
    const call = v.calledName ? (v.calledLied ? ` You caught ${esc(v.calledName)}.` : ` ${esc(v.calledName)} was telling the truth.`) : '';
    if (!v.settled) { el.innerHTML = '<h2>Watch the TV…</h2><p class="say">The real numbers are turning over.</p>'; return; }
    const head = v.lied ? (v.callers.length ? 'Caught!' : `Got away with it! Bluff bonus +${(v.bluff || 0).toLocaleString()}`) : v.callers.length ? 'Called wrongly: paid!' : 'Honest and trusted';
    el.innerHTML = `<h2>The real numbers</h2>${payCard('sf' + v.n, head, v.gain, v.gain > 0, (v.lied ? (v.callers.length ? `By ${v.callers.join(', ')}.` : '') : v.callers.length ? `${v.callers.join(', ')} doubted you.` : '') + (v.calledName ? (v.calledLied ? ` You caught ${v.calledName}.` : ` ${v.calledName} was telling the truth.`) : ''))}<p class="muted">${v.score.toLocaleString()} points</p>`;
  }
}

// The TV dims to a spotlight on whoever is on the spot (5 Dec): the Showdown's claimant.
export const spotlight = s => (s.phase === 'call' && s.showdown ? nameOf(s, s.showdown) : null);

// The audience (5 Dec): who's bluffing? One call each, with their own count of good calls.
export function audienceView(s, pid) {
  if (s.phase !== 'call' && s.phase !== 'reveal') return null;
  const mine = s.aud?.key === 'sf' + s.i ? s.aud.picks[pid] ?? null : null, done = s.phase === 'reveal';
  return { q: 'Who is bluffing?', options: [...s.players.map(p => ({ v: p.pid, label: `${p.name} says ${s.claims[p.pid]}` })), { v: 'none', label: 'Nobody' }], picked: mine, closed: done,
    note: done ? (mine === null ? 'You sat that one out.' : `Your good calls: ${s.audRight?.[pid] || 0}`) : 'Make your call.' };
}
export function audienceAct(s, pid, a) { if (s.phase === 'call' && a?.type === 'aud' && (a.pick === 'none' || s.players.some(p => p.pid === a.pick))) audPick(s, 'sf' + s.i, pid, a.pick); }
export function audienceTv(s) { const n = audCount(s, 'sf' + s.i); return s.phase === 'call' ? `Audience: call a bluff on your phones${n ? ` (${n} in)` : ''}` : ''; }

// The highlight reel (js/reel.js): the honest player nobody believed, the liar the room caught, and the biggest lie that worked, last.
export function reelPicks(s) {
  const all = s.reel || [], far = x => Math.abs(x.claim - x.card), top = (f, by) => all.filter(f).sort(by)[0], most = (a, b) => b.callers.length - a.callers.length || far(b) - far(a);
  return [['true', top(x => !x.lied && x.callers.length > 1, most)], ['caught', top(x => x.lied && x.callers.length, most)], ['free', top(x => x.lied && !x.callers.length && far(x) > 1, (a, b) => far(b) - far(a))]].filter(([, x]) => x).map(([kind, x]) => ({ kind, ...x }));
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => quote({ kick: x.kind === 'free' ? 'The biggest lie of the game' : x.kind === 'caught' ? 'Not fooling anyone' : x.callers.length >= s.players.length - 1 ? `Nobody believed ${N(x.pid)}` : `The room was wrong about ${N(x.pid)}`, ask: `“I have a ${x.claim}”`, text: x.lied ? `It was a ${x.card}` : `It really was a ${x.card}`, by: [N(x.pid)], byLine: 'Said by', crowd: x.callers.map(N), mood: x.lied ? 'happy' : 'wow',
    foot: x.kind === 'free' ? 'Nobody said a word' : x.callers.length === 1 ? 'One player called it' : `${x.callers.length} players called ${x.lied ? 'it' : 'liar'}`, end: x.kind === 'caught' ? 'cheer' : 'laugh' }));
}
