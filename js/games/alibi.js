// Sketchy Alibi (19 Dec, built as "Doodle Court"; Tom picked the concept for Showtime). Every round each player is
// handed a silly charge against another player ("Hiding the TV remote inside the fridge") and draws the evidence. Then
// everyone writes an alibi for the charge against them, without seeing the evidence. Case by case the TV puts up the
// charge, the drawing and the alibi, and the room votes Guilty or Not guilty. The artist scores for every Guilty vote,
// the accused for every Not guilty, and whoever wins the verdict gets a bonus. The final case: the whole room draws
// evidence against the leader, picks the most damning exhibit, and decides the leader's fate.
// Name: a quick web search (19 Dec, not a legal search) found an Android party drawing game already called "Doodle
// Court", so it is "Sketchy Alibi" (nothing found under that name). Our own format: draw-and-vote with a courtroom
// dress-up. No judge character, gavel catchphrase, TV-court look or "Objection!" shouts.
import { esc, payCard } from '../ui.js';
import { isRude } from '../names.js';
import { askSpelling } from '../tidy.js';
import { svgFor, cleanStrokes, mountPad, botDoodle } from './sketch.js';
import { botArt } from './bot-art.js';
import { nth, winnerLine } from './say.js';
import { voterFaces, spotRowAttrs } from '../reveal.js';
import { audPick, audMine, audCount, audFav } from './aud.js';
import { twInit, twRound, twAct, twClose, twSettleOne, twFrozen, twDone, twTv, twPhone, twBot, twTvHtml, twPhoneHtml, twBind } from '../twists.js';
import { CHARGES, ALIBIS } from './alibi-bank.js';
import { freshFirst, remember, nextOf } from './cards.js';
import { pick2 } from '../pick2.js';
import { knock } from '../knock.js';
import { quote } from '../reel.js';

// The game's own stylesheet (case-file look), so new games don't all edit css/app.css.
if (typeof document !== 'undefined' && !document.getElementById('css-alibi')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-alibi', rel: 'stylesheet', href: new URL('../../css/alibi.css', import.meta.url).href }));

export const REV = '2026-12-19-new';
export const meta = {
  noBots: true,   // this game is about drawing, which a bot can't do (Tom, 22 Dec)
  id: 'alibi',
  name: 'Sketchy Alibi',
  min: 4,
  max: 10,
  blurb: 'Draw the evidence against a friend. Then talk your way out of your own charge.',
  hold: [],   // every screen runs on its own clock; the remote's Next skips ahead
};

export const TIMES = { draw: 60000, alibi: 40000, vote: 20000, voteMin: 6500, result: 10000, fvote: 35000, fvoteMin: 9000, fresult: 13000 };
export const PTS = { vote: 100, win: 100, fpick: 200, fvote: 200 };
export const TWO_ROUNDS_UPTO = 5;   // up to five players: two rounds of cases; from six, one (every case takes ~30 s)
export const MAX_ALIBI = 80;

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function cleanAlibi(t) {
  const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, MAX_ALIBI);
  if (x.length < 2) return { ok: false, why: 'Write a few words.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: x };
}

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const n = players.length;
  const s = {
    game: 'alibi', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    ring: shuffle(players.map(p => p.pid), rnd), R: opts.short ? 1 : opts.long || n <= TWO_ROUNDS_UPTO ? 2 : 1, r: 0, final: false,
    usedCharges: (prev?.usedCharges || []).filter(i => i < CHARGES.length), deck: [],   // charges this TV hasn't shown come first (23 Dec)
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    cases: [], order: [], i: 0, phase: 'draw', deadline: 0, minAt: 0, won: {}, convicted: {}, acquitted: {}, best: null,
  };
  twInit(s, opts, rnd, s.R, PTS.vote, { kinds: ['down', 'jam'], doubles: false, downs: 1, each: 5200, bar: 'win that case', barAny: 'get a Guilty with your evidence or are found not guilty', jam: { name: 'Ink Spill', icon: '🫗', verb: 'spilled ink on', look: 'dark', what: 'Their drawing pad is covered in ink for a few seconds.' } });
  s.deck = freshFirst(CHARGES.map((_, i) => i), s.usedCharges, rnd);
  begin(s, Date.now(), rnd);
  return s;
}
const charge = s => { const i = s.deck.length ? s.deck.shift() : 0; s.usedCharges = remember(s.usedCharges, [i], CHARGES.length); return CHARGES[i]; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const C = s => s.cases[s.order[s.i]];
const myCase = (s, pid) => s.cases.find(c => c.artist === pid);        // the evidence you draw this round
const myCharge = (s, pid) => s.cases.find(c => c.accused === pid);     // the charge against you this round
export const voters = (s, c) => s.players.map(p => p.pid).filter(pid => pid !== c.accused && pid !== c.artist);

function begin(s, now, rnd = Math.random) {
  s.r++; s.cases = []; s.order = []; s.i = 0;
  const n = s.ring.length;
  if (s.r > s.R) {   // the final: everyone draws one charge against the leader
    s.final = true;
    const top = Math.max(...Object.values(s.scores)), leaders = s.ring.filter(pid => s.scores[pid] === top);
    s.leader = leaders[Math.floor(rnd() * leaders.length)];
    const ch = charge(s);
    s.cases = s.ring.filter(pid => pid !== s.leader).map(pid => ({ artist: pid, accused: s.leader, charge: ch, strokes: null, done: false }));
    s.falibi = { text: '', done: false, late: false }; s.fpicks = {}; s.fvotes = {};
  } else {
    // Round 1: the player beside you. Round 2: someone else (two along the ring, or the other way round at three).
    const off = s.r === 1 ? 1 : n === 3 ? 2 : 2;
    s.cases = s.ring.map((pid, k) => ({ artist: pid, accused: s.ring[(k + off) % n], charge: charge(s), strokes: null, done: false, alibi: '', alibiDone: false, late: false, votes: {}, result: null }));
    twRound(s, s.r, now);
  }
  s.phase = 'draw'; s.round++; s.deadline = now + TIMES.draw;
}
// Drawing over (everyone done, or time): the alibis, unless they are all in already.
function toAlibi(s, now) {
  for (const c of s.cases) if (!c.done) { c.done = true; c.late = !c.strokes?.length; }
  if (alibisIn(s)) return toCase(s, now);
  s.phase = 'alibi'; s.round++; s.deadline = now + TIMES.alibi;
}
const alibisIn = s => (s.final ? s.falibi.done : s.cases.every(c => c.alibiDone));
function toCase(s, now, rnd = Math.random) {
  if (s.final) { if (!s.falibi.done) { s.falibi.done = true; s.falibi.late = !s.falibi.text; } }
  else for (const c of s.cases) if (!c.alibiDone) { c.alibiDone = true; c.late = c.late || false; c.noAlibi = !c.alibi; }
  twClose(s);
  if (s.final) { s.phase = 'case'; s.round++; s.voteAt = now; s.deadline = now + TIMES.fvote; s.minAt = now + TIMES.fvoteMin; return; }
  // Cases go up in a shuffled order, never the same accused twice running (each player is accused once a round).
  s.order = shuffle(s.cases.map((_, k) => k), rnd); s.i = 0;
  openCase(s, now);
}
function openCase(s, now) {
  const c = C(s);
  if (!c.strokes?.length) return settle(s, now);   // no evidence: case dismissed, straight to the verdict
  s.phase = 'case'; s.round++; s.voteAt = now; s.deadline = now + TIMES.vote; s.minAt = now + TIMES.voteMin;
}
// Guilty or not: the room's votes plus the audience's call as one more vote. The artist scores per Guilty, the accused
// per Not guilty, and the side that wins the verdict a bonus. A tie is a hung jury: no bonus.
function settle(s, now) {
  const c = C(s), g = Object.values(c.votes).filter(v => v === 'g').length, ng = Object.values(c.votes).filter(v => v === 'n').length;
  const aud = c.strokes?.length ? audFav(s, 'ac' + s.round) : null, G = g + (aud === 'g' ? 1 : 0), N = ng + (aud === 'n' ? 1 : 0);
  const verdict = !c.strokes?.length ? 'dismissed' : G > N ? 'guilty' : N > G ? 'innocent' : 'hung';
  const gain = { [c.artist]: G * PTS.vote, [c.accused]: N * PTS.vote };
  if (verdict === 'guilty') gain[c.artist] += PTS.win;
  if (verdict === 'innocent' || verdict === 'dismissed') gain[c.accused] += PTS.win;
  for (const [pid, n] of Object.entries(gain)) s.scores[pid] += n;
  // A double down rides on one case: your evidence (the artist) or your alibi (the accused).
  const extra = {};
  const u = s.tw?.use || {};
  if (u[c.artist]?.on === 'evidence') extra[c.artist] = twSettleOne(s, c.artist, { right: verdict === 'guilty', pts: gain[c.artist] });
  if (u[c.accused]?.on === 'alibi') extra[c.accused] = twSettleOne(s, c.accused, { right: verdict === 'innocent' || verdict === 'dismissed', pts: gain[c.accused] });
  if (verdict === 'guilty') { s.convicted[c.artist] = (s.convicted[c.artist] || 0) + 1; if (!s.best || G > s.best.votes) s.best = { strokes: c.strokes, charge: c.charge, accused: nameOf(s, c.accused), artist: nameOf(s, c.artist), votes: G }; }
  if (verdict === 'innocent') s.acquitted[c.accused] = (s.acquitted[c.accused] || 0) + 1;
  c.result = { g, ng, G, N, aud, verdict, gain, extra };
  // For the highlight reel: the three cases of each verdict the room was surest about.
  if ((verdict === 'guilty' || verdict === 'innocent') && c.alibi) {
    const v = verdict === 'guilty' ? 'g' : 'n';
    s.reel = [...(s.reel || []), { verdict, strokes: c.strokes, charge: c.charge, alibi: c.alibi, artist: c.artist, accused: c.accused, for: Math.max(G, N), of: G + N, by: Object.keys(c.votes).filter(p => c.votes[p] === v) }].sort((a, b) => b.for / b.of - a.for / a.of || b.for - a.for);
    s.reel = ['guilty', 'innocent'].flatMap(k => s.reel.filter(x => x.verdict === k).slice(0, 3));
  }
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
// The final: exhibit picks pay their artists; the leader scores for every Not guilty.
function settleFinal(s, now) {
  const picks = {}; for (const k of Object.values(s.fpicks)) picks[k] = (picks[k] || 0) + 1;
  const g = Object.values(s.fvotes).filter(v => v === 'g').length, ng = Object.values(s.fvotes).filter(v => v === 'n').length;
  const aud = audFav(s, 'ac' + s.round), G = g + (aud === 'g' ? 1 : 0), N = ng + (aud === 'n' ? 1 : 0);
  const gain = Object.fromEntries(s.players.map(p => [p.pid, 0]));
  s.cases.forEach((c, k) => { gain[c.artist] += (picks[k] || 0) * PTS.fpick; });
  gain[s.leader] += N * PTS.fvote;
  for (const [pid, n] of Object.entries(gain)) s.scores[pid] += n;
  const top = Math.max(0, ...Object.values(picks)), bestK = Object.keys(picks).filter(k => picks[k] === top).map(Number);
  if (top && bestK.length === 1 && (!s.best || top >= s.best.votes)) { const c = s.cases[bestK[0]]; s.best = { strokes: c.strokes, charge: c.charge, accused: nameOf(s, c.accused), artist: nameOf(s, c.artist), votes: top }; }
  s.fresult = { picks, g, ng, G, N, aud, verdict: G > N ? 'guilty' : N > G ? 'innocent' : 'hung', gain, top, bestK };
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.fresult;
}
function nextCase(s, now, rnd) {
  if (s.final) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  if (s.i < s.order.length - 1) { s.i++; openCase(s, now); } else begin(s, now, rnd);
}
const allVoted = s => (s.final ? s.players.every(p => s.fpicks[p.pid] !== undefined || !s.cases.some(c => c.artist !== p.pid && c.strokes?.length)) && s.players.every(p => p.pid === s.leader || s.fvotes[p.pid])
  : voters(s, C(s)).every(pid => C(s).votes[pid]));
function maybeClose(s, now) { if (allVoted(s)) { if (now >= s.minAt) (s.final ? settleFinal : settle)(s, now); else s.deadline = s.minAt; } }

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (a.type === 'twist') {
    if (s.final || (s.phase !== 'draw' && s.phase !== 'alibi')) return s;
    // Double down while drawing stakes your evidence; once your drawing is in, it stakes your alibi.
    const mc = myCase(s, pid);
    if (a.kind === 'down') a = { ...a, on: mc && !mc.done ? 'evidence' : 'alibi' };
    twAct(s, pid, a, false, now);
    return s;
  }
  if (s.phase === 'draw' && (a.type === 'draw' || a.type === 'draft')) {
    const c = myCase(s, pid); if (!c || c.done) return s;
    if (a.type === 'draw' && twFrozen(s, pid, now)) return s;   // ink spilled on the pad: wait it out
    c.strokes = cleanStrokes(a.strokes);
    if (a.type === 'draw') { c.done = true; twDone(s, pid); }
    if (s.cases.every(x => x.done)) toAlibi(s, now);
    return s;
  }
  if ((s.phase === 'draw' || s.phase === 'alibi') && (a.type === 'alibi' || a.type === 'adraft')) {
    // Your drawing first; the leader in the final has none to make.
    const mc = myCase(s, pid); if (s.phase === 'draw' && mc && !mc.done) return s;
    const r = cleanAlibi(a.text); if (!r.ok) return s;
    if (s.final) { if (pid !== s.leader || s.falibi.done) return s; s.falibi.text = r.text; if (a.type === 'alibi') s.falibi.done = true; }
    else { const c = myCharge(s, pid); if (!c || c.alibiDone) return s; c.alibi = r.text; if (a.type === 'alibi') c.alibiDone = true; }
    if (s.phase === 'alibi' && alibisIn(s)) toCase(s, now, rnd);
    return s;
  }
  if (s.phase === 'case' && !s.final && a.type === 'vote' && (a.v === 'g' || a.v === 'n')) {
    const c = C(s); if (!voters(s, c).includes(pid) || c.votes[pid]) return s;
    c.votes[pid] = a.v; maybeClose(s, now);
    return s;
  }
  if (s.phase === 'case' && s.final) {
    if (a.type === 'vote' && (a.v === 'g' || a.v === 'n') && pid !== s.leader && !s.fvotes[pid]) { s.fvotes[pid] = a.v; maybeClose(s, now); }
    if (a.type === 'pick' && s.fpicks[pid] === undefined) { const c = s.cases[Number(a.k)]; if (c && c.artist !== pid && c.strokes?.length) { s.fpicks[pid] = Number(a.k); maybeClose(s, now); } }
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'draw') toAlibi(s, now);
  else if (s.phase === 'alibi') toCase(s, now, rnd);
  else if (s.phase === 'case') (s.final ? settleFinal : settle)(s, now);
  else if (s.phase === 'result') nextCase(s, now, rnd);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

// ---------- the host (recorded lines only; silent until recorded) ----------
export const SAY = {
  round: ['New charges, new suspects. Draw the evidence.', 'Round two. Somebody new is out to get you.', 'Fresh charges. Draw something incriminating.'],
  alibi: ['Pencils down. Time for alibis.', 'Now, your alibi. Make it good.', 'Write your alibi. The truth is optional.', 'Alibis, please. Nobody has seen the evidence yet.'],
  first: ['Court is in session. Here is the first case.', 'All rise. Well, stay seated. First case.', 'Let us look at the first case.'],
  next: ['Next case.', 'Bring in the next suspect.', 'Next case. Look at that evidence.', 'Another case for the jury.', 'Next on the list.'],
  guilty: ['Guilty! Take them away.', 'Guilty as charged.', 'The evidence speaks for itself.', 'Guilty. Nobody believed a word of that.'],
  innocent: ['Not guilty! What an alibi.', 'The jury buys it.', 'Not guilty. Free to go.', 'Not guilty. That drawing did nobody any favors.'],
  hung: ['A hung jury. Nobody wins this one.', 'The jury is split right down the middle.'],
  dismissed: ['No evidence. Case dismissed.'],
};
export const EXTRA_LINES = [...Object.values(SAY).flat(), 'The final case. Everyone draws evidence against the player in the lead.', 'Here is the evidence against our leader. Pick the most damning exhibit, then decide. Guilty, or not guilty?', 'Court is adjourned. Thanks for playing!'];
export function narration(s) {
  if (s.phase === 'draw') {
    if (s.final) return 'The final case. Everyone draws evidence against the player in the lead.';
    if (s.r === 1) return 'Welcome to Sketchy Alibi! Your phone has a charge against another player. Draw the evidence. Then write an alibi for the charge against you.';
    return nth(SAY.round, s.r);
  }
  if (s.phase === 'alibi') return nth(SAY.alibi, s.r);
  if (s.phase === 'case' && s.final) return 'Here is the evidence against our leader. Pick the most damning exhibit, then decide. Guilty, or not guilty?';
  if (s.phase === 'case') return s.i === 0 ? nth(SAY.first, s.r) : nth(SAY.next, s.r * 7 + s.i);
  if (s.phase === 'over') return 'Court is adjourned. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'draw') {
    if (s.final) return { sound: 'drumroll', wait: 1500, title: 'The final case', sub: `Everyone vs ${nameOf(s, s.leader)}` };
    return s.r === 1 ? { sound: 'fanfare', wait: 1500, title: 'Sketchy Alibi', sub: 'Draw the evidence. Talk your way out.' } : { sound: 'join', wait: 1000, title: `Round ${s.r}`, sub: 'New charges' };
  }
  if (s.phase === 'alibi') return { sound: 'join', wait: 300 };
  if (s.phase === 'case') return { sound: 'reveal', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Court is adjourned', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
// The verdict line lands with its stamp (the second spotlit row), after the room has seen the votes.
export function cueEvent(s) {
  if (s.phase !== 'result') return null;
  const v = s.final ? s.fresult.verdict : C(s).result.verdict, id = `ac${s.round}`;
  const delay = v === 'dismissed' ? 400 : s.final ? 4600 : 3700;
  if (v === 'guilty') return { id, delay, sound: 'stamp', loud: true, react: 'cheer', say: nth(SAY.guilty, s.round) };
  if (v === 'innocent') return { id, delay, sound: 'safe', react: 'cheer', say: nth(SAY.innocent, s.round) };
  if (v === 'hung') return { id, delay, sound: 'groan', say: nth(SAY.hung, s.round) };
  return { id, delay, sound: 'pop', say: SAY.dismissed[0] };
}

// Bots draw from their sketchbook (or scribble), take an alibi from the ideas, and vote on a whim.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'draw' && v.task === 'draw' && rnd() < 0.15) return { type: 'draw', strokes: botArt(v.charge, rnd) || botDoodle(rnd) };
  if (v.phase === 'alibi' && v.task === 'alibi' && rnd() < 0.15) return { type: 'alibi', text: ALIBIS[Math.floor(rnd() * ALIBIS.length)] };
  if (v.phase === 'case' && v.task === 'vote' && !v.voted && rnd() < 0.3) return { type: 'vote', v: rnd() < 0.55 ? 'g' : 'n' };
  if (v.phase === 'case' && v.final && v.exhibits && v.pick === null && rnd() < 0.3) { const o = v.exhibits.filter(x => !x.mine); if (o.length) return { type: 'pick', k: o[Math.floor(rnd() * o.length)].k }; }
  if (v.tw) { const t = twBot(v.tw, rnd); if (t) return t; }
  return null;
}

// ---------- views ----------
const letter = k => String.fromCharCode(65 + (k % 26));
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r, R: s.R, final: s.final, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (s.phase === 'over') { if (s.best) v.best = s.best; return v; }
  if (s.final) v.leader = nameOf(s, s.leader);
  if (s.phase === 'draw' || s.phase === 'alibi') {
    // One chip per player: a pencil until both their drawing and their alibi are in (shared ticks on the score chips).
    v.players = s.players.map(p => { const mc = myCase(s, p.pid), ch = s.final ? (p.pid === s.leader ? s.falibi : null) : myCharge(s, p.pid); const drew = !mc || mc.done, wrote = !ch || (s.final ? ch.done : ch.alibiDone); return { name: p.name, drew, wrote, done: s.phase === 'draw' ? drew && wrote : wrote }; });
    v.tw = twTv(s, now);
    return v;
  }
  if (s.final) {
    const res = s.phase === 'result', fr = s.fresult;
    v.charge = s.cases[0].charge; v.alibi = s.falibi.text; v.noAlibi = !s.falibi.text;
    v.exhibits = s.cases.map((c, k) => ({ k, letter: letter(k), strokes: c.strokes, ...(res ? { name: nameOf(s, c.artist), picks: fr.picks[k] || 0, pickers: Object.entries(s.fpicks).filter(([, x]) => x === k).map(([p]) => nameOf(s, p)), best: fr.bestK.length === 1 && fr.bestK[0] === k } : {}) })).filter(x => x.strokes?.length);
    if (s.phase === 'case') { v.voted = Object.keys(s.fvotes).length; v.picked = Object.keys(s.fpicks).length; v.of = s.players.length - 1; }
    if (res) v.result = { verdict: fr.verdict, G: fr.G, N: fr.N, aud: fr.aud, gGuilty: Object.entries(s.fvotes).filter(([, x]) => x === 'g').map(([p]) => nameOf(s, p)), gNot: Object.entries(s.fvotes).filter(([, x]) => x === 'n').map(([p]) => nameOf(s, p)), leaderGain: fr.gain[s.leader] };
    return v;
  }
  const c = C(s), res = s.phase === 'result';
  v.n = s.i + 1; v.of = s.order.length; v.ex = letter(s.i);
  v.case = { accused: nameOf(s, c.accused), charge: c.charge, strokes: c.strokes, alibi: c.alibi, noAlibi: !c.alibi };
  if (s.phase === 'case') { v.voted = Object.keys(c.votes).length; v.jury = voters(s, c).length; }
  if (res) {
    const r = c.result;
    v.result = { verdict: r.verdict, G: r.G, N: r.N, aud: r.aud, artist: nameOf(s, c.artist), artistGain: r.gain[c.artist] + (r.extra[c.artist] || 0), accusedGain: r.gain[c.accused] + (r.extra[c.accused] || 0),
      guilty: Object.entries(c.votes).filter(([, x]) => x === 'g').map(([p]) => nameOf(s, p)), not: Object.entries(c.votes).filter(([, x]) => x === 'n').map(([p]) => nameOf(s, p)) };
  }
  if (s.tw) v.tw = twTv(s, now);
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, r: s.r, R: s.R, final: s.final, score: s.scores[pid] };
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); return v; }
  if (s.final) v.leader = nameOf(s, s.leader);
  if (s.phase === 'draw' || s.phase === 'alibi') {
    const mc = myCase(s, pid);
    if (s.phase === 'draw' && mc && !mc.done) { v.task = 'draw'; v.charge = mc.charge; v.accused = nameOf(s, mc.accused); v.key = `al${s.r}${s.final ? 'f' : ''}`; }
    else {
      const ch = s.final ? (pid === s.leader ? { charge: s.cases[0].charge, done: s.falibi.done, text: s.falibi.text } : null) : (c => ({ charge: c.charge, done: c.alibiDone, text: c.alibi }))(myCharge(s, pid));
      if (ch && !ch.done) { v.task = 'alibi'; v.charge = ch.charge; v.key = `ab${s.r}${s.final ? 'f' : ''}`; }
      else { v.task = 'wait'; v.alibi = ch?.text || ''; v.charge = ch?.charge || ''; v.drew = !!mc; }
      if (s.final && pid !== s.leader) v.task = s.phase === 'draw' && mc && !mc.done ? 'draw' : 'wait';
    }
    if (!s.final) { v.tw = twPhone(s, pid, Date.now(), false); if (v.tw) { const u = v.tw.used, mc = myCase(s, pid); v.stake = u?.kind === 'down' ? u.on : null; v.tw.bar = (v.stake || (mc && !mc.done ? 'evidence' : 'alibi')) === 'evidence' ? 'get a Guilty with your evidence' : 'are found not guilty'; } }
    return v;
  }
  if (s.final) {
    const res = s.phase === 'result';
    v.charge = s.cases[0].charge;
    v.exhibits = s.cases.map((c, k) => ({ k, letter: letter(k), mine: c.artist === pid, ok: !!c.strokes?.length })).filter(x => x.ok);
    if (s.phase === 'case') { v.pick = s.fpicks[pid] ?? null; v.voted = s.fvotes[pid] || null; v.task = pid === s.leader ? 'accused' : 'vote'; }
    if (res) { const fr = s.fresult; v.gain = fr.gain[pid] || 0; v.verdict = fr.verdict; v.me = pid === s.leader; const mine = s.cases.findIndex(c => c.artist === pid); v.picks = mine >= 0 ? fr.picks[mine] || 0 : null; }
    return v;
  }
  const c = C(s);
  v.n = s.i + 1; v.of = s.order.length; v.ex = letter(s.i); v.accused = nameOf(s, c.accused); v.charge = c.charge;
  v.task = c.accused === pid ? 'accused' : c.artist === pid ? 'artist' : 'vote';
  if (s.phase === 'case') v.voted = c.votes[pid] || null;
  if (s.phase === 'result') { const r = c.result; v.verdict = r.verdict; v.gain = (r.gain[pid] || 0) + (r.extra[pid] || 0); v.G = r.G; v.N = r.N; v.mine = c.votes[pid] || null; v.extra = r.extra[pid] || 0; }
  return v;
}

// ---------- TV ----------
const clock = left => `<p class="clock alclock ${left <= 10 ? 'hurry' : ''}">${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</p>`;
const pts = n => `${n < 0 ? '−' : '+'}${Math.abs(n).toLocaleString()}`;
const STAMP = { guilty: 'GUILTY', innocent: 'NOT GUILTY', hung: 'HUNG JURY', dismissed: 'DISMISSED' };
// The evidence card: the drawing pinned to a manila card with a tag. `anim` replays it stroke by stroke.
const exhibit = (strokes, tag, anim = false, cls = '', since = 0) => `<figure class="alex ${cls}"><span class="altag">${esc(tag)}</span>${svgFor(strokes, '', anim, since)}</figure>`;
const chargeCard = (accused, text, big = true) => `<div class="alcharge ${big ? '' : 'small'}"><p class="alvs">The case against</p><p class="alwho"><i class="tface" data-face="${esc(accused)}"></i><b>${esc(accused)}</b></p><p class="alwith">Charged with</p><p class="altext">${esc(text)}</p></div>`;
const alibiCard = (who, text, none, beat = '') => `<div class="alalibi" ${beat ? `data-beat="${beat}"` : ''}><p class="alwith">${esc(who)}'s alibi</p><p class="altyped">${none ? '<i>No alibi. They said nothing at all.</i>' : `“${esc(text)}”`}</p></div>`;
let shownKey = '', shownAt = 0;   // the evidence replays once per case; a redraw carries on from where it was
export function renderTV(v, el) {
  if (v.phase === 'case') knock('bars');
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'over') {
    h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
    el.innerHTML = `<div class="stage"><div class="panel al">${h}</div>${scores}</div>`;
    return;
  }
  const head = `<p class="cat alcat">${v.final ? 'The final case' : `Round ${v.r} of ${v.R}${v.n ? ` · case ${v.n} of ${v.of}` : ''}`}</p>`;
  if (v.phase === 'draw' || v.phase === 'alibi') {
    const drawing = v.phase === 'draw';
    const title = v.final ? (drawing ? `Everyone draws evidence against ${esc(v.leader)}` : `${esc(v.leader)} writes an alibi`) : drawing ? 'Draw the evidence' : 'Write your alibis';
    const say = v.final ? (drawing ? `Same charge for everyone. ${esc(v.leader)}, write your alibi now. You won't see the evidence first.` : 'The evidence is in. The jury is waiting.')
      : drawing ? 'Your phone shows who you are accusing, and of what. Draw the evidence. Then write an alibi for the charge against you.' : 'Everyone is charged with something. Write an alibi on your phone. Nobody has seen the evidence yet.';
    h = `${head}<div class="alprep"><div class="alfile"><span class="alfiletab">Case file</span><h2>${title}</h2><p class="say">${say}</p></div>${clock(v.left)}</div>
      <div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ' ✏️'}</div>`).join('')}</div>${twTvHtml(v.tw, false)}<button class="btn ghost" data-host="next">${drawing ? 'Pencils down' : 'Start the trials'}</button>`;
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel al al-prep">${h}</div>${scores}</div>`;
    return;
  }
  if (v.final) { renderFinal(v, el, head, scores); return; }
  const c = v.case, key = `${v.r}.${v.n}`;
  if (v.phase === 'case' && key !== shownKey) { shownKey = key; shownAt = Date.now(); }
  const since = (Date.now() - shownAt) / 1000, replay = v.phase === 'case' && key === shownKey && since < 9;
  const ex = exhibit(c.strokes || [], `Exhibit ${v.ex}`, replay, c.strokes?.length ? '' : 'none', since);
  if (v.phase === 'case') {
    h = `${head}<div class="alcourt"><div class="alleft" data-owntime>${ex}<p class="alby">Drawn by <b>???</b></p></div><div class="alright">${chargeCard(c.accused, c.charge)}${alibiCard(c.accused, c.alibi, c.noAlibi, '1')}
      <div class="alvote" data-beat="2"><b>Guilty or not guilty?</b><span>Vote on your phone · ${v.voted} of ${v.jury} in</span>${clock(v.left)}</div></div></div><button class="btn ghost" data-host="next">Close the vote</button>`;
  } else {
    const r = v.result, win = r.verdict === 'guilty' ? 'g' : r.verdict === 'innocent' ? 'n' : '';
    // The losing side first, then the winning side with the stamp (shared vote spotlight); then who drew it.
    const row = (side, names, n) => { const g = side === 'g', label = g ? 'Guilty' : 'Not guilty', stamp = win === side ? { stamp: g ? 'GUILTY!' : 'NOT GUILTY!', good: !g } : null;
      return `<div class="alrow ${g ? 'g' : 'n'} ${win === side ? 'won' : ''}" data-beat="${win === side ? 2 : 1}" ${n ? spotRowAttrs(c.accused, label, stamp) : ''}${win === 'g' && g ? ' data-spot-move="bars"' : ''}><b>${label}</b><em>${n}</em>${r.aud === side ? '<small>+ the audience</small>' : ''}${voterFaces(names, '0.2s')}</div>`; };
    const rows = r.verdict === 'dismissed' ? '<p class="altyped">There was no evidence, so there was nothing to vote on.</p>' : (win === 'g' ? [row('n', r.not, r.N), row('g', r.guilty, r.G)] : [row('g', r.guilty, r.G), row('n', r.not, r.N)]).join('');
    h = `${head}<div class="alcourt"><div class="alleft">${ex}${r.verdict === 'dismissed' ? `<p class="alby">${esc(r.artist)} drew nothing in time</p>` : `<p class="alby" data-beat="3">Drawn by <i class="tface" data-face="${esc(r.artist)}"></i><b>${esc(r.artist)}</b> <span class="algain" data-gain="${pts(r.artistGain)}" data-gain-key="aa${key}">${pts(r.artistGain)}</span></p>`}</div>
      <div class="alright">${chargeCard(c.accused, c.charge, false)}<div class="alrows">${rows}</div><div class="alstamp ${r.verdict}" data-beat="${r.verdict === 'dismissed' ? 1 : 2}"${r.verdict === 'guilty' ? ' data-shout="crowd-guilty"' : r.verdict === 'innocent' ? ' data-shout="crowd-notguilty"' : ''}>${STAMP[r.verdict]}</div>
      <p class="alpaid" data-beat="3">${esc(c.accused)} <b>${pts(r.accusedGain)}</b> · ${esc(r.artist)} <b>${pts(r.artistGain)}</b></p></div></div><button class="btn" data-host="next">${v.n < v.of ? 'Next case' : v.r < v.R ? 'Next round' : 'The final case'}</button>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel al al-${v.phase}" ${v.phase === 'result' ? 'data-scorewait="7200"' : ''}>${h}</div>${scores}</div>`;
}
function renderFinal(v, el, head, scores) {
  const res = v.phase === 'result', many = v.exhibits.length > 6 ? 'many' : v.exhibits.length > 4 ? 'some' : '';
  const gal = `<div class="algal ${many}">${v.exhibits.map(x => `<div class="algalx ${res && x.best ? 'best' : ''}">${exhibit(x.strokes, `Exhibit ${x.letter}`, false)}${res ? `<p data-beat="1"><b>${esc(x.name)}</b> · ${x.picks} pick${x.picks === 1 ? '' : 's'}</p>` : ''}</div>`).join('')}</div>`;
  let h;
  if (!res) {
    h = `${head}<div class="alfinal"><div class="alright">${chargeCard(v.leader, v.charge, false)}${alibiCard(v.leader, v.alibi, v.noAlibi)}<div class="alvote"><b>Pick the most damning exhibit. Then: guilty?</b><span>${v.picked} picked · ${v.voted} of ${v.of} voted</span>${clock(v.left)}</div></div>${gal}</div><button class="btn ghost" data-host="next">Close the vote</button>`;
  } else {
    const r = v.result, win = r.verdict === 'guilty' ? 'g' : r.verdict === 'innocent' ? 'n' : '';
    const row = (side, names, n) => { const g = side === 'g', label = g ? 'Guilty' : 'Not guilty', stamp = win === side ? { stamp: g ? 'GUILTY!' : 'NOT GUILTY!', good: !g } : null;
      return `<div class="alrow ${g ? 'g' : 'n'} ${win === side ? 'won' : ''}" data-beat="${win === side ? 3 : 2}" ${n ? spotRowAttrs(v.leader, label, stamp) : ''}${win === 'g' && g ? ' data-spot-move="bars"' : ''}><b>${label}</b><em>${n}</em>${voterFaces(names, '0.2s')}</div>`; };
    const rows = (win === 'g' ? [row('n', r.gNot, r.N), row('g', r.gGuilty, r.G)] : [row('g', r.gGuilty, r.G), row('n', r.gNot, r.N)]).join('');
    h = `${head}<div class="alfinal"><div class="alright">${chargeCard(v.leader, v.charge, false)}<div class="alrows">${rows}</div><div class="alstamp ${r.verdict}" data-beat="3"${r.verdict === 'guilty' ? ' data-shout="crowd-guilty"' : r.verdict === 'innocent' ? ' data-shout="crowd-notguilty"' : ''}>${STAMP[r.verdict]}</div><p class="alpaid" data-beat="3">${esc(v.leader)} <b>${pts(r.leaderGain)}</b> for every Not guilty</p></div>${gal}</div><button class="btn" data-host="next">Finish</button>`;
  }
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel al al-final al-${v.phase}" ${res ? 'data-scorewait="9000"' : ''}>${h}</div>${scores}</div>`;
}

// ---------- phone ----------
let ideas = { key: '', list: [] }, typed = { key: '', text: '' }, draftT = 0;
const dealIdeas = key => { if (ideas.key !== key || !ideas.list.length) { ideas = { key, list: [...new Set([0, 1, 2].map(() => ALIBIS[nextOf('alibi-ideas', ALIBIS.length)]))] }; } return ideas.list; };
const stakeNote = v => (v.stake === 'evidence' ? '<p class="muted small alstake">⚡ You doubled down on your evidence: a Guilty verdict doubles your points.</p>' : v.stake === 'alibi' ? '<p class="muted small alstake">⚡ You doubled down on your alibi: Not guilty doubles your points.</p>' : '');
const verdict2 = pick2([{ d: 'data-v="g"', pic: 'lock', t: 'Guilty', tone: 'bad' }, { d: 'data-v="n"', pic: 'unlock', t: 'Not guilty', tone: 'good' }]);
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! ⚖️') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  const top = `<p class="muted">${v.final ? 'The final case' : `Round ${v.r} of ${v.R}`} · ${v.score.toLocaleString()} points</p>`;
  if (v.phase === 'draw' || v.phase === 'alibi') {
    if (v.task === 'draw') {
      const header = `${top}${twPhoneHtml(v.tw)}<p class="tq small alptask">Evidence against <b>${esc(v.accused)}</b>: ${esc(v.charge)}</p>`;
      mountPad(el, v.key, header, send);
      if (v.tw) twBind(el, send, () => renderPhone(v, el, send));
      return;
    }
    if (v.task === 'alibi') {
      if (typed.key !== v.key) typed = { key: v.key, text: '' };
      el.innerHTML = `${top}<p class="tq small alptask">You're charged with: <b>${esc(v.charge)}</b></p>${stakeNote(v)}<p class="muted">Nobody has seen the evidence yet. Tap an alibi or write your own:</p>
        <div class="opts" id="alideas">${dealIdeas(v.key).map(t => `<button class="opt" type="button" data-idea="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <form id="alf"><input id="alt" maxlength="${MAX_ALIBI}" autocomplete="off" placeholder="I was at my aunt's all night…" value="${esc(typed.text)}"><p class="lose" id="alerr"></p><div class="row"><button class="btn ghost" type="button" id="almore">🎲 Other ideas</button><button class="btn" type="submit">Send</button></div></form>`;
      const f = el.querySelector('#alf'), inp = f.querySelector('#alt');
      inp.oninput = () => { typed.text = inp.value; clearTimeout(draftT); draftT = setTimeout(() => { if (inp.value.trim().length > 1) send({ type: 'adraft', text: inp.value }); }, 1200); };
      const wire = () => el.querySelectorAll('[data-idea]').forEach(b => (b.onclick = () => { clearTimeout(draftT); el.querySelectorAll('[data-idea]').forEach(x => (x.disabled = true)); send({ type: 'alibi', text: b.dataset.idea }); }));
      wire();
      f.querySelector('#almore').onclick = () => { ideas = { key: '', list: [] }; const box = el.querySelector('#alideas'); box.innerHTML = dealIdeas(v.key).map(t => `<button class="opt" type="button" data-idea="${esc(t)}">${esc(t)}</button>`).join(''); wire(); };
      f.onsubmit = e => { e.preventDefault(); const r = cleanAlibi(inp.value); if (!r.ok) { f.querySelector('#alerr').textContent = r.why; return; } askSpelling(f, r.text, t => { clearTimeout(draftT); f.querySelector('[type=submit]').disabled = true; send({ type: 'alibi', text: t }); }); };
      return;
    }
    // Waiting: your alibi (if any) in, and the Double down for it if you still have one.
    el.innerHTML = `${top}<h2>${v.alibi ? 'Alibi in' : 'Evidence in'}</h2>${v.alibi ? `<p class="altyped phone">“${esc(v.alibi)}”</p>` : ''}${stakeNote(v)}${v.final ? '' : twPhoneHtml(v.tw)}<p class="say">Waiting for the others. Then the trials begin.</p>`;
    if (v.tw) twBind(el, send, () => renderPhone(v, el, send));
    return;
  }
  if (v.final) {
    if (v.phase === 'case') {
      const picks = v.task === 'vote' || v.task === 'accused' ? `<p class="say">${v.pick === null ? 'Most damning exhibit? Letters match the TV.' : 'Exhibit picked.'}</p><div class="row alpicks">${v.exhibits.map(x => `<button class="btn ${v.pick === x.k ? 'picked' : 'ghost'}" data-k="${x.k}" ${x.mine || v.pick !== null ? 'disabled' : ''}>${x.letter}${x.mine ? ' (yours)' : ''}</button>`).join('')}</div>` : '';
      const verdict = v.task === 'vote' ? (v.voted ? `<p class="say">You voted <b>${v.voted === 'g' ? 'Guilty' : 'Not guilty'}</b>.</p>` : `<p class="say">Is ${esc(v.leader)} guilty?</p>${verdict2}`) : '<p class="muted">You\'re on trial. You can still pick an exhibit.</p>';
      el.innerHTML = `${top}<p class="tq small alptask">${esc(v.leader)} is charged with: ${esc(v.charge)}</p>${picks}${verdict}`;
      el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-k]').forEach(x => (x.disabled = true)); send({ type: 'pick', k: +b.dataset.k }); }));
      el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-v]').forEach(x => (x.disabled = true)); send({ type: 'vote', v: b.dataset.v }); }));
      return;
    }
    el.innerHTML = `${top}${payCard('alf' + v.r, v.gain ? pts(v.gain) : 'No points', v.gain, v.gain > 0, v.me ? `${STAMP[v.verdict]}: ${v.verdict === 'innocent' ? 'you talked your way out' : 'the room did not buy it'}` : v.picks !== null ? `${v.picks} pick${v.picks === 1 ? '' : 's'} for your exhibit` : '')}<p class="say">Watch the TV.</p>`;
    return;
  }
  if (v.phase === 'case') {
    if (v.task === 'accused') { el.innerHTML = `${top}<h2>You're on trial</h2><p class="tq small alptask">${esc(v.charge)}</p><p class="say">The room is deciding. Look innocent.</p>`; return; }
    if (v.task === 'artist') { el.innerHTML = `${top}<h2>That's your evidence</h2><p class="tq small alptask">${esc(v.charge)}</p><p class="say">Nobody knows you drew it yet. Keep a straight face.</p>`; return; }
    if (v.voted) { el.innerHTML = `${top}<h2>You voted ${v.voted === 'g' ? 'Guilty' : 'Not guilty'}</h2><p class="say">Watch the TV.</p>`; return; }
    el.innerHTML = `${top}<p class="tq small alptask">${esc(v.accused)} is charged with: ${esc(v.charge)}</p><h2>Guilty or not guilty?</h2><p class="muted">Look at the evidence and the alibi on the TV.</p>${verdict2}`;
    el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-v]').forEach(x => (x.disabled = true)); b.classList.add('picked'); send({ type: 'vote', v: b.dataset.v }); }));
    return;
  }
  // result
  const WORD = { guilty: 'Guilty', innocent: 'Not guilty', hung: 'Hung jury', dismissed: 'Case dismissed' };
  const heard = n => `${n} ${n === 1 ? 'juror' : 'jurors'}`;
  const sub = v.verdict === 'dismissed' ? (v.task === 'artist' ? 'You drew nothing in time.' : 'No evidence was drawn in time.')
    : v.task === 'accused' ? `${heard(v.N)} believed you.` : v.task === 'artist' ? `${heard(v.G)} found your evidence convincing.`
    : v.mine ? `You said ${v.mine === 'g' ? 'guilty' : 'not guilty'}.` : 'Watch the TV.';
  el.innerHTML = `${top}${v.task === 'vote' ? `<h2>${WORD[v.verdict]}</h2>` : payCard(`al${v.r}.${v.n}`, WORD[v.verdict], v.gain, v.gain > 0, v.extra ? `${sub} Double down: ${pts(v.extra)}` : sub)}<p class="say">${v.task === 'vote' ? sub : 'Watch the TV.'}</p>`;
}

// Characters react: the accused and the artist, as the verdict lands.
export function moments(v) {
  if (v.phase !== 'result' || v.final || !v.result) return [];
  const r = v.result; if (r.verdict === 'hung' || r.verdict === 'dismissed') return [[v.case.accused, 'happy', 1, 3700]];
  const g = r.verdict === 'guilty';
  return [[v.case.accused, g ? 'sad' : 'happy', 1, 3700], [r.artist, g ? 'happy' : 'sad', 1, 4800]];
}

// The audience is a second jury: their majority counts as one more vote.
export function audienceView(s, pid) { return s.phase === 'case' ? { q: s.final ? 'Is the leader guilty?' : `Is ${nameOf(s, C(s).accused)} guilty?`, options: [{ v: 'g', label: 'Guilty' }, { v: 'n', label: 'Not guilty' }], picked: audMine(s, 'ac' + s.round, pid) } : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'case' && a?.type === 'aud' && (a.pick === 'g' || a.pick === 'n')) audPick(s, 'ac' + s.round, pid, a.pick); }
export function audienceTv(s) { if (s.phase !== 'case') return ''; const n = audCount(s, 'ac' + s.round); return n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: guilty or not? Vote on your phones'; }

// The most damning drawing gets its own moment before the podium.
export function endBeat(v) {
  if (v.phase !== 'over' || !v.best) return null;
  const b = v.best;
  return { title: 'Most damning evidence', ms: 6500, html: `<div class="skbest endbest alend">${exhibit(b.strokes, 'Exhibit A')}<div><p class="say">${esc(b.accused)}, charged with ${esc(b.charge.charAt(0).toLowerCase() + b.charge.slice(1))}</p><p class="ebby"><i class="lchip" data-face="${esc(b.artist)}"></i> drawn by <b>${esc(b.artist)}</b></p><p class="ebhearts">⚖️ ${b.votes} guilty</p></div></div>` };
}
// Awards for the shared end ceremony: the slipperiest alibi, and the artist who convicted the most.
export function endAwards(s) {
  const top = (m, lo) => { const e = Object.entries(m || {}), hi = Math.max(0, ...e.map(([, n]) => n)), who = e.filter(([, n]) => n === hi); return hi >= lo && who.length === 1 ? [who[0][0], hi] : null; };
  const out = [], a = top(s.acquitted, 2), c = top(s.convicted, 2);
  if (a) out.push(['🧼 Slipperiest alibi', nameOf(s, a[0]), `got off ${a[1]} times`]);
  if (c) out.push(['🔍 Star witness', nameOf(s, c[0]), `${c[1]} convictions`]);
  return out;
}

// The highlight reel (js/reel.js): one player who was caught (not the case the end card already shows) and, last, the alibi that worked best.
export function reelPicks(s) {
  const all = s.reel || [], out = [all.find(x => x.verdict === 'guilty' && !(s.best && x.charge === s.best.charge)), all.find(x => x.verdict === 'innocent')].filter(Boolean);
  return out;
}
export function reel(s) {
  return reelPicks(s).map(x => { const free = x.verdict === 'innocent';
    return quote({ kick: free ? 'The alibi that worked' : x.for === x.of ? 'Nobody bought this alibi' : 'The room did not buy it', ask: `Charged with: ${x.charge}`, art: svgFor(x.strokes), text: x.alibi, by: [nameOf(s, x.accused)], byLine: 'Says', crowd: x.by.map(p => nameOf(s, p)), foot: `${free ? 'Not guilty' : 'Guilty'}, ${x.for} of ${x.of} votes`, tone: free ? 'true' : 'false', end: free ? 'cheer' : 'laugh', ms: 5600 }); });
}
