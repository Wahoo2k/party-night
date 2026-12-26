// Out You Go (Tom picked the name 19 Dec; built as "Knockout Night", then "Heckle Row" as a working name, because
// KNOCKOUT is a crowded name in games). A run of quick challenges played on your own phone. After each stage the bottom of the line-up is
// knocked out, and the prize jar grows. Nobody sits and watches: a knocked-out player becomes a Heckler, who keeps
// playing every challenge, bets on who goes next and can drop one hazard on a survivor's phone. The last two play a
// best-of-three duel and the winner takes the jar.
// Partner Pick (a lobby option): before each stage the survivors secretly pick a partner. Pairs share a score. Only
// pairs who picked each other are shown as such (and get a bonus); nobody ever sees who picked whom one way.
// Our own format (DESIGN rule 29): our characters and a bright stage. No numbered contestants, no uniforms, no
// playground games, no "last to let go", no offers to quit, no cash. See the avoid list in the 16 Dec concepts doc.
import { esc, nameList } from '../ui.js';
import { line, deal, winnerLine, topNames } from './say.js';
import { at, face, kicker } from '../reel.js';
import { CH, IDS, HAZARDS, rng, mount, running, stopChallenge, cleanSnap, mirrorHtml } from './knockout-play.js';

export const REV = '2026-12-26';
// The game's own stylesheet (css/knockout.css), added once on any page that loads the game.
if (typeof document !== 'undefined' && !document.getElementById('knkcss')) document.head.append(Object.assign(document.createElement('link'), { id: 'knkcss', rel: 'stylesheet', href: new URL('../../css/knockout.css', import.meta.url).href }));

export const meta = {
  id: 'knockout',
  name: 'Out You Go',
  min: 3,
  max: 12,
  blurb: 'Quick challenges on your phone. Finish at the bottom and you are knocked out, then heckle the survivors.',
  how: ['Every stage is one quick challenge on your own phone, like stopping a pointer on gold or tapping an exact count with nothing counting for you.', 'The TV shows the results from best to worst. The bottom of the line-up is knocked out, and the prize jar grows.', 'Knocked out? You are a Heckler now. You still play every challenge, you bet on who goes out next, and once a game you can drop a hazard on a survivor\'s phone.', 'The last two play a best-of-three duel. The winner takes the jar.'],
  best: '5 to 10', mins: 12, mood: 'Tense',
  options: [{ id: 'mode', name: 'Mode', choices: [['solo', 'everyone for themselves'], ['partners', 'Partner Pick']] }],
};

export const PTS = { safe: 100, top: 100, bet: 150, duelBet: 100, beat: 50, mutual: 100, jar0: 400, jarStep: 200 };
export const TIMES = { ready: 9000, bets: 16000, minReady: 6000, lead: 3500, grace: 4500, after: 7000 };
// How many leave after a stage with n still in: two from a big line-up, one from a small one, never below two left.
export const knockN = n => (n <= 2 ? 0 : n >= 6 ? 2 : 1);
const shuffle = (a, rnd) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const isIn = (s, pid) => s.alive.includes(pid), isHeck = (s, pid) => s.out.includes(pid);
const partnerStage = s => s.mode === 'partners' && !s.duel && s.alive.length >= 4;
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = {
    game: 'knockout', players: players.map(p => ({ pid: p.pid, name: p.name })), round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
    mode: opts.mode === 'partners' ? 'partners' : 'solo', gid: Math.floor(rnd() * 1e9).toString(36),
    alive: players.map(p => p.pid), out: [], order: shuffle(IDS, rnd), stage: 0, jar: PTS.jar0, duel: null,
    hazLeft: Object.fromEntries(players.map(p => [p.pid, 1])),
    bets: {}, hazards: {}, picks: {}, pairs: null, res: {}, result: null, ch: '', seed: 0, p: null, goAt: 0, readyAt: 0, phase: 'ready', deadline: 0,
  };
  openStage(s, Date.now(), rnd);
  return s;
}
function openStage(s, now, rnd = Math.random) {
  s.stage++; s.ch = s.order[(s.stage - 1) % s.order.length]; s.seed = Math.floor(rnd() * 2 ** 31); s.p = CH[s.ch].params(rng(s.seed));
  s.bets = {}; s.hazards = {}; s.picks = {}; s.pairs = null; s.res = {}; s.result = null;
  if (s.alive.length === 2 && !s.duel) s.duel = { n: 0, wins: Object.fromEntries(s.alive.map(p => [p, 0])) };
  if (s.duel) s.duel.n++;
  s.phase = 'ready'; s.round++; s.readyAt = now; s.deadline = now + Math.max(s.out.length || partnerStage(s) ? TIMES.bets : TIMES.ready, readyTalk(s));
}
// How long the host takes to open a stage and explain its challenge (19 Dec review: the challenge's how-to was cut off
// by "Go!" in a third of stages, the duel's every time). About 78 ms a letter with the pauses between sentences, after the cue's wait.
const readyTalk = s => (s.stage === 1 ? 1500 : 900) + ((s.stage === 1 ? 105 : s.duel?.n === 1 ? 62 : s.stage === 2 ? 46 : 22) + (SAY[s.ch] || '').length) * 78 + 900;
// Pairs for a Partner Pick stage: players who picked each other first, then everyone else at random. With an odd
// number one player goes it alone.
function makePairs(s, rnd) {
  const left = new Set(s.alive), units = [];
  for (const a of s.alive) { const b = s.picks[a]; if (left.has(a) && b && b !== a && left.has(b) && s.picks[b] === a) { units.push({ m: [a, b], mutual: true }); left.delete(a); left.delete(b); } }
  const rest = shuffle([...left], rnd);
  while (rest.length > 1) units.push({ m: [rest.pop(), rest.pop()], mutual: false });
  if (rest.length) units.push({ m: [rest[0]], mutual: false });
  return units;
}
function toPlay(s, now, rnd = Math.random) {
  s.pairs = partnerStage(s) ? makePairs(s, rnd) : null;
  s.phase = 'play'; s.round++; s.goAt = now; s.deadline = now + TIMES.lead + CH[s.ch].dur * 1000 + TIMES.grace;
}
const scoreOf = (s, pid) => (s.res[pid] ? s.res[pid].score : -1), msOf = (s, pid) => (s.res[pid] ? s.res[pid].at : 9e9);
function toReveal(s, now, rnd = Math.random) {
  const before = { ...s.scores }, gains = Object.fromEntries(s.players.map(p => [p.pid, 0])), tb = Object.fromEntries(s.players.map(p => [p.pid, rnd()]));
  const units = (s.pairs || s.alive.map(p => ({ m: [p], mutual: false }))).map(u => ({ ...u, score: u.m.reduce((t, p) => t + scoreOf(s, p), 0) / u.m.length, ms: u.m.reduce((t, p) => t + msOf(s, p), 0), tb: tb[u.m[0]] }))
    .sort((a, b) => b.score - a.score || a.ms - b.ms || a.tb - b.tb);
  const worstFirst = u => [...u.m].sort((a, b) => scoreOf(s, a) - scoreOf(s, b) || msOf(s, b) - msOf(s, a) || tb[a] - tb[b]);
  const low = Math.min(...s.alive.map(p => scoreOf(s, p)));
  const r = s.result = { before, gains, rows: [], knocked: [], called: [], beat: [], jarBefore: s.jar, champ: null, duelWin: null, hazards: s.hazards };
  if (s.duel) {
    const w = units[0].m[0], l = units[1].m[0];
    s.duel.wins[w]++; r.duelWin = w; gains[w] += PTS.top;
    for (const h of s.out) if (s.bets[h] === w) { gains[h] += PTS.duelBet; r.called.push(h); }
    s.jar += PTS.jarStep;
    if (s.duel.wins[w] >= 2) { r.champ = w; r.knocked = [l]; gains[w] += s.jar; }
  } else {
    let k = Math.min(knockN(s.alive.length), s.alive.length - 2);
    for (let i = units.length - 1; i >= 0 && k > 0; i--) for (const p of worstFirst(units[i])) if (k > 0) { r.knocked.push(p); k--; }
    r.knocked.reverse();   // best of them first: the reveal ends on the very bottom
    for (const p of s.alive) if (!r.knocked.includes(p)) gains[p] += PTS.safe;
    for (const p of units[0].m) if (!r.knocked.includes(p) && s.res[p]) gains[p] += PTS.top;   // nobody had a go: nobody was best (23 Dec)
    for (const u of units) if (u.mutual) for (const p of u.m) gains[p] += PTS.mutual;
    for (const h of s.out) if (r.knocked.includes(s.bets[h])) { gains[h] += PTS.bet; r.called.push(h); }
    s.jar += PTS.jarStep;
  }
  // A Heckler who would have survived (beat the lowest survivor) earns a little for it.
  for (const h of s.out) if (s.res[h] && s.res[h].score > low) { gains[h] += PTS.beat; r.beat.push(h); }
  r.rows = units.map((u, i) => ({ m: u.m, mutual: u.mutual, top: i === 0, score: Math.round(u.score) }));
  r.jar = s.jar;
  for (const p of s.players) s.scores[p.pid] += gains[p.pid];
  // Worst goes to the Hecklers first, so `out` stays in the order people left.
  for (const p of [...r.knocked].reverse()) { s.alive = s.alive.filter(x => x !== p); s.out.push(p); }
  // For the highlight reel: who fell at which challenge, and what they had done.
  (s.reel ||= []).push({ ch: s.ch, out: [...r.knocked], did: Object.fromEntries((s.duel ? units.map(u => u.m[0]) : r.knocked).map(p => [p, s.res[p]?.text || 'No go'])), ...(r.champ ? { champ: r.champ, wins: { ...s.duel.wins }, close: units[0].score === units[1].score && units[0].ms < units[1].ms } : {}) });
  s.phase = 'reveal'; s.round++;
  s.deadline = now + 2000 + (r.rows.length + r.knocked.length + 2) * 1100 + TIMES.after;
}

// The duel's two phones, drawn on the TV as they play (js/games/knockout-play.js): kept here, not in the game's state, and
// put straight on the screen, so a tap never redraws the whole TV.
const snaps = {};
const drawMirror = (s, pid) => { if (typeof document === 'undefined') return; const box = [...document.querySelectorAll('#app .knkscr')].find(b => b.dataset.mir === nameOf(s, pid)); if (box) box.innerHTML = mirrorHtml(s.ch, s.p, snaps[nameOf(s, pid)]?.m); };
export function liveAct(s, pid, a) {
  if (a?.type !== 'live') return false;
  if (s.phase !== 'play' || !s.duel || !isIn(s, pid) || s.res[pid] || a.n !== s.stage) return true;
  snaps[nameOf(s, pid)] = { n: s.stage, m: cleanSnap(a.m) }; drawMirror(s, pid);
  return true;
}
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'ready') {
    if (a.type === 'bet' && isHeck(s, pid) && !s.bets[pid] && isIn(s, a.target)) s.bets[pid] = a.target;
    else if (a.type === 'haz' && isHeck(s, pid) && s.hazLeft[pid] > 0 && isIn(s, a.target) && !s.hazards[a.target] && HAZARDS[a.kind]) { s.hazards[a.target] = { by: pid, kind: a.kind }; s.hazLeft[pid]--; }
    else if (a.type === 'pick' && partnerStage(s) && isIn(s, pid) && isIn(s, a.target) && a.target !== pid) s.picks[pid] = a.target;
    else return s;
    // Everyone who has something to do has done it: move on, but never before the challenge has been read.
    if ((s.out.length || partnerStage(s)) && s.out.every(h => s.bets[h]) && (!partnerStage(s) || s.alive.every(p => s.picks[p]))) s.deadline = Math.min(s.deadline, Math.max(s.readyAt + Math.max(TIMES.minReady, readyTalk(s)), now + 1500));
    return s;
  }
  if (s.phase === 'play' && a.type === 'done' && !s.res[pid]) {
    s.res[pid] = { score: Math.max(0, Math.min(1000, Math.round(Number(a.score) || 0))), text: String(a.text || '').slice(0, 28), at: Math.max(0, now - s.goAt) };
    if (s.players.every(p => s.res[p.pid])) toReveal(s, now, rnd);
    else if (s.alive.every(p => s.res[p])) s.deadline = Math.min(s.deadline, now + 2500);   // the Hecklers' goes are a side show: no long wait for them
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'ready') toPlay(s, now, rnd);
  else if (s.phase === 'play') toReveal(s, now, rnd);
  else if (s.phase === 'reveal') { if (s.result.champ) { s.phase = 'over'; s.round++; s.deadline = 0; } else openStage(s, now, rnd); }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

// ---------- what the host says (recorded clips only; no names) ----------
const SAY = {
  tap: 'Blind Count. Tap the exact number, with nothing counting for you.',
  dial: 'Gold Stop. Stop the pointer on the gold.',
  odd: 'Odd One Out. One shape points the wrong way. Find it.',
  path: 'Steady Hand. Drag the dot down the path, and stay off the edges.',
  flash: 'Flash Grid. Remember the squares that light up.',
  count: 'Quick Count. Count the stars before they vanish.',
  order: 'In Order. Tap the numbers from one, as far as you can go.',
  pop: 'Star Snatch. Grab the stars. Leave the rocks.',
  fill: 'Fill Line. Hold to fill, and let go right on the line.',
};
const OUT = ['And down they go.', 'Off the stage you go.', 'Knocked out! Welcome to the Hecklers.', 'That is a knockout.', 'Somebody had to go.', 'The Hecklers just got louder.'];
const DUEL = ['One round to the good.', 'First blood in the duel.', 'That one counts.'];
export function narration(s) {
  if (s.phase === 'ready') {
    const open = s.stage === 1 ? 'Welcome to Out You Go! Quick challenges on your phones. Finish at the bottom and you are knocked out.'
      : s.duel?.n === 1 ? 'The final duel. Best of three, and the winner takes the jar.'
      : s.stage === 2 ? 'Hecklers, place your bets. Who goes out next?' : line('next');
    return `${open} ${SAY[s.ch]}`;
  }
  if (s.phase === 'play') return line('go');
  if (s.phase === 'reveal') return s.result.champ ? 'We have a champion! The jar is theirs.' : s.duel ? deal('knockout:duel', DUEL) : deal('knockout:out', OUT);
  if (s.phase === 'over') return 'And that is the game. Thanks for playing!';
  return '';
}
export function cue(s) {
  if (s.phase === 'ready') return s.stage === 1 ? { sound: 'fanfare', wait: 1500, title: 'Out You Go', sub: 'Last one standing takes the jar' } : { sound: 'join', wait: 900, title: s.duel ? (s.duel.n === 1 ? 'The Final Duel' : `Duel · Round ${s.duel.n}`) : `Stage ${s.stage}`, clip: s.duel?.n === 1 ? 'knkduel' : undefined, sub: s.duel?.n === 1 ? 'Best of three for the jar' : CH[s.ch].name };
  if (s.phase === 'play') return { sound: 'whoosh', wait: 2900 };   // "Go!" lands with the phones' own 3, 2, 1
  if (s.phase === 'reveal') return { sound: 'drumroll', wait: 700 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
// Bots bet and pick at random and hand in a made-up result. They never drop a hazard on anyone.
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'ready') {
    if (v.role === 'heck' && !v.bet && v.targets?.length && rnd() < 0.5) return { type: 'bet', target: v.targets[Math.floor(rnd() * v.targets.length)].pid };
    if (v.role === 'in' && v.pickable?.length && !v.pick && rnd() < 0.5) return { type: 'pick', target: v.pickable[Math.floor(rnd() * v.pickable.length)].pid };
  }
  if (v.phase === 'play' && !v.done && rnd() < 0.3) return { type: 'done', ...CH[v.ch].bot(v.p, rnd) };
  return null;
}

// ---------- views ----------
const chView = s => ({ ch: s.ch, chName: CH[s.ch].name, icon: CH[s.ch].icon, how: CH[s.ch].how(s.p) });
export function tvView(s, now = Date.now()) {
  const nm = p => nameOf(s, p);
  const v = { phase: s.phase, n: s.stage, ...chView(s), jar: s.jar, partners: s.phase === 'reveal' ? !!s.pairs : partnerStage(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s),
    duel: s.duel ? { n: s.duel.n, wins: Object.entries(s.duel.wins).map(([p, w]) => ({ name: nm(p), w })) } : null };
  if (s.phase === 'reveal') {
    const r = s.result, was = [...s.alive, ...r.knocked.filter(p => !s.alive.includes(p))];
    // The line-up as it stood during the stage, in its old order.
    v.jarBefore = r.jarBefore;
    v.seats = s.players.filter(p => was.includes(p.pid)).map(p => ({ name: p.name, text: s.res[p.pid]?.text || 'No go', gain: r.gains[p.pid], out: r.knocked.includes(p.pid), hz: r.hazards[p.pid]?.kind || null }));
    v.order = r.rows.map(u => ({ names: u.m.map(nm), mutual: u.mutual, top: u.top }));
    v.knocked = r.knocked.map(nm); v.called = r.called.map(nm); v.beat = r.beat.map(nm); v.champ = r.champ ? nm(r.champ) : null; v.duelWin = r.duelWin ? nm(r.duelWin) : null;
    v.hecklers = s.out.filter(p => !r.knocked.includes(p)).map(p => ({ name: nm(p), gain: r.gains[p] }));
    return v;
  }
  v.seats = s.players.filter(p => isIn(s, p.pid)).map(p => ({ name: p.name, done: s.phase === 'play' && !!s.res[p.pid], hz: s.hazards[p.pid]?.kind || null, hzBy: s.hazards[p.pid] ? nm(s.hazards[p.pid].by) : null, picked: s.phase === 'ready' && !!s.picks[p.pid] }));
  v.hecklers = s.out.map(p => ({ name: nm(p), bet: !!s.bets[p], done: s.phase === 'play' && !!s.res[p] }));
  if (s.phase === 'play' && s.duel) v.p = s.p;   // the puzzle, for the two phones on the TV
  if (s.phase === 'play' && s.pairs) v.pairs = s.pairs.map(u => ({ names: u.m.map(nm), mutual: u.mutual }));
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const role = isIn(s, pid) ? 'in' : 'heck', v = { phase: s.phase, n: s.stage, role, ...chView(s), duel: !!s.duel, score: s.scores[pid] };
  if (s.phase === 'ready') {
    if (role === 'heck') { v.bet = s.bets[pid] ? nameOf(s, s.bets[pid]) : null; v.haz = s.hazLeft[pid]; v.targets = s.alive.map(p => ({ pid: p, name: nameOf(s, p), hit: !!s.hazards[p] })); const mine = Object.entries(s.hazards).find(([, h]) => h.by === pid); if (mine) v.dropped = { on: nameOf(s, mine[0]), kind: mine[1].kind }; }
    else if (partnerStage(s)) { v.pickable = s.alive.filter(p => p !== pid).map(p => ({ pid: p, name: nameOf(s, p) })); v.pick = s.picks[pid] ? nameOf(s, s.picks[pid]) : null; }
  }
  if (s.phase === 'play') {
    Object.assign(v, { key: `${s.gid}-${s.stage}`, p: s.p, seed: s.seed, done: !!s.res[pid] });
    if (s.duel && role === 'in') v.mirror = 1;
    if (s.hazards[pid]) v.hazard = { kind: s.hazards[pid].kind, by: nameOf(s, s.hazards[pid].by) };
    const u = s.pairs?.find(x => x.m.includes(pid)); if (u) { v.mate = u.m.length > 1 ? nameOf(s, u.m.find(p => p !== pid)) : ''; v.mutual = u.mutual; }
  }
  if (s.phase === 'reveal') { const r = s.result; Object.assign(v, { role: r.knocked.includes(pid) ? 'in' : role, gain: r.gains[pid], wasOut: r.knocked.includes(pid), champ: r.champ === pid, duelWon: r.duelWin === pid, called: r.called.includes(pid), text: s.res[pid]?.text || '', score: s.scores[pid] }); }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(x => x.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.winLine = winnerLine(k); v.tied = topNames(k).length > 1; }
  return v;
}

// ---------- TV ----------
// The jar: a rendered jar of gold stars (tools/clips/knockout.py, four pictures as it fills) at the side of the stage;
// the drawn jar under it shows if the picture can't load.
function jarHtml(pts, grew = 0, beat = 0) {
  const fill = Math.min(1, (pts - PTS.jar0 * 0.5) / 2400), y = 150 - fill * 104;
  const lvl = fill < 0.2 ? 0 : fill < 0.5 ? 1 : fill < 0.8 ? 2 : 3;
  return `<div class="knkjar" ${beat ? `data-beat="${beat}" data-beat-class="grown"` : ''}><img class="knkjarimg" src="art/knockout/jar-${lvl}.webp" alt="" onerror="this.parentElement.classList.add('noimg');this.remove()"><svg viewBox="0 0 120 170" aria-hidden="true"><rect x="34" y="6" width="52" height="16" rx="5" fill="#ffd76a"/><path d="M30 26h60c10 14 16 26 16 46v64c0 14-9 24-22 24H36c-13 0-22-10-22-24V72c0-20 6-32 16-46z" fill="#ffffff22" stroke="#fff" stroke-opacity=".7" stroke-width="4"/><clipPath id="knkclip"><path d="M30 28h60c10 14 14 26 14 44v64c0 12-8 22-20 22H36c-12 0-20-10-20-22V72c0-18 4-30 14-44z"/></clipPath><g clip-path="url(#knkclip)"><rect x="10" y="${y.toFixed(0)}" width="100" height="160" fill="#ffc531"/><rect x="10" y="${y.toFixed(0)}" width="100" height="7" fill="#fff3b0"/></g><path d="M60 78l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#fff" fill-opacity=".9"/></svg><b>${pts.toLocaleString()}</b><small>in the jar</small>${grew ? `<em class="knkgrew" data-beat="${beat}">+${grew}</em>` : ''}</div>`;
}
const hzIcon = k => (k && HAZARDS[k] ? HAZARDS[k].icon : '');
// A hazard flies from the Heckler who dropped it to its target, once.
const flown = new Set();
function flyHazards(v, el) {
  if (el.id !== 'app' || typeof document === 'undefined') return;
  for (const st of v.seats || []) {
    if (!st.hz || !st.hzBy) continue; const key = `${v.n}|${st.name}`; if (flown.has(key)) continue; flown.add(key);
    requestAnimationFrame(() => {
      const from = [...el.querySelectorAll('.knkheck')].find(x => x.dataset.who2 === st.hzBy), to = [...el.querySelectorAll('.knkseat')].find(x => x.dataset.seat === st.name);
      if (!from || !to || !from.animate) return;
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), f = Object.assign(document.createElement('div'), { className: 'knkfly', textContent: hzIcon(st.hz) });
      f.style.left = a.left + a.width / 2 + 'px'; f.style.top = a.top + a.height / 2 + 'px'; document.body.append(f);
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 3 - (a.top + a.height / 2);
      f.animate([{ transform: 'translate(-50%,-50%) scale(.6)' }, { transform: `translate(calc(-50% + ${dx / 2}px),calc(-50% + ${dy / 2 - 120}px)) scale(2.2)`, offset: 0.5 }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1)` }], { duration: 900, easing: 'ease-in-out' }).onfinish = () => f.remove();
      to.classList.add('hzland');
      import('../sfx.js').then(m => m.play('whoosh')).catch(() => {});
    });
  }
}
// The phones count 3, 2, 1 before every challenge; the TV counts with them, out loud (26 Dec, Tom: it was silent).
let counted = '';
function countIn(v, el) {
  const key = v.n + '|' + v.scores.map(p => p.name).join(); if (el.id !== 'app' || typeof document === 'undefined' || counted === key || v._listen || v.seats.some(x => x.done)) return; counted = key;
  const d = Object.assign(document.createElement('div'), { className: 'knkcd' }); document.body.append(d);
  import('../sfx.js').then(m => [3, 2, 1, 'GO!'].forEach((n, i) => setTimeout(() => { if (document.body.dataset.game !== 'knockout' || !d.isConnected) return; d.innerHTML = `<b>${n}</b>`; if (m.sfx.on) m.play(n === 'GO!' ? 'countgo' : 'count'); }, i * 1000))).catch(() => {});
  setTimeout(() => d.remove(), 3700);
}
export function renderTV(v, el) {
  document.body.classList.toggle('day', false);
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  if (v.phase === 'over') { el.innerHTML = `<div class="stage knkstage"><div class="panel knk"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scores}</div>`; return; }
  const big = document.body.classList.contains('world') && !document.body.classList.contains('phone');
  const seats = v.seats, n = seats.length, rev = v.phase === 'reveal';
  const kick = v.duel ? `Final duel · round ${v.duel.n} · ${v.duel.wins.map(w => `${esc(w.name)} ${w.w}`).join(' – ')}` : `Stage ${v.n} · ${n} still in${v.partners ? ' · Partner Pick' : ''}`;
  const sub = v.phase === 'ready' ? esc(v.how) : v.phase === 'play' ? 'On your phones. Go!' : v.champ ? `${esc(v.champ)} takes the jar!` : v.duel ? `${esc(v.duelWin)} wins the round` : `${esc(nameList(v.knocked))} ${v.knocked.length > 1 ? 'are' : 'is'} knocked out`;
  // Reveal beats: results land on the seats from best to worst, then the knocked-out tumble, then the jar and the bets.
  const beatOf = {}; let last = 0;
  // A full line-up lands two results at a time, so ten players do not take ten beats.
  const per = rev && v.order.length > 6 ? 2 : 1;
  if (rev) { v.order.forEach((u, i) => u.names.forEach(nm => (beatOf[nm] = Math.floor(i / per) + 1))); last = Math.ceil(v.order.length / per); }
  const outBeat = nm => last + 1 + v.knocked.indexOf(nm), endBeat = rev ? last + v.knocked.length + 1 : 0;
  const seat = st => {
    const mate = rev ? v.order.find(u => u.names.includes(st.name)) : v.pairs?.find(u => u.names.includes(st.name));
    const res = rev ? `<span class="knkres ${st.out ? 'low' : ''}" data-beat="${beatOf[st.name]}" ${st.gain ? `data-gain="+${st.gain}" data-gain-key="kn${v.n}-${esc(st.name)}"` : ''}><b>${esc(st.text)}</b>${st.gain ? `<em>+${st.gain.toLocaleString()}</em>` : ''}</span>` : '';
    return `<div class="knkseat ${st.done ? 'done' : ''} ${mate?.mutual ? 'mutual' : ''}" data-seat="${esc(st.name)}" ${rev && st.out ? `data-beat="${outBeat(st.name)}" data-beat-class="gone"` : ''}><i class="knkface" data-face="${esc(st.name)}">${esc([...st.name][0] || '')}</i>${st.hz ? `<span class="knkhzb">${hzIcon(st.hz)}</span>` : ''}${st.done ? '<span class="knktick">✓</span>' : ''}<b>${esc(st.name)}</b>${res}${rev && st.out ? '<span class="knkout">OUT</span>' : ''}</div>`;
  };
  // Pairs stand together in a Partner Pick stage.
  const groups = (rev ? v.order : v.pairs) && v.partners ? (rev ? v.order : v.pairs).map(u => `<div class="knkpair ${u.mutual ? 'mutual' : ''}">${u.names.map(nm => seat(seats.find(x => x.name === nm))).join('')}${u.mutual ? '<small>picked each other +' + PTS.mutual + '</small>' : ''}</div>`).join('') : seats.map(seat).join('');
  // The duel: each of the two with their own phone's screen beside them.
  const duo = v.phase === 'play' && v.duel && v.p ? `<div class="knkduo">${seats.map(st => `<div class="knkmir ${st.done ? 'done' : ''}"><div class="knkmwho"><i class="knkface" data-face="${esc(st.name)}">${esc([...st.name][0] || '')}</i><b>${esc(st.name)}</b></div><div class="knkphone"><div class="knkscr" data-mir="${esc(st.name)}"></div>${st.done ? '<span class="knktick">✓</span>' : ''}</div></div>`).join('')}</div>` : '';
  const hecks = v.hecklers.length ? `<div class="knkhecks"><small>Hecklers</small>${v.hecklers.map(h => `<span class="knkheck ${h.bet || h.done ? 'set' : ''}" data-who2="${esc(h.name)}" ${rev && h.gain ? `data-beat="${endBeat}" data-gain="+${h.gain}" data-gain-key="knh${v.n}-${esc(h.name)}"` : ''}><i class="sfmini" data-face="${esc(h.name)}"></i>${rev && h.gain ? `<em>+${h.gain}</em>` : ''}</span>`).join('')}${rev ? `<b class="knkcalled" data-beat="${endBeat}">${v.called.length ? `${esc(nameList(v.called))} called it` : 'Nobody called it'}</b>` : `<b class="knkcalled">${v.phase === 'ready' ? (v.duel ? 'Betting on who wins this round' : 'Betting on who goes out') : 'Playing along'}</b>`}</div>` : '<div class="knkhecks empty"><small>Knocked-out players come back here as Hecklers</small></div>';
  // Who has finished shows as ticks on the score chips (DESIGN rule 5).
  const roster = v.phase === 'play' ? `<div class="roster">${[...seats, ...v.hecklers].map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ''}</div>`).join('')}</div>` : '';
  el.innerHTML = `<div class="stage knkstage ${v.fresh ? 'enter' : ''}"><div class="panel knk ${v.phase} ${v.duel ? 'duel' : ''} ${big ? 'bare' : ''}"><div class="knktop"><p class="cat">${kick}</p><h2>${v.icon} ${esc(v.chName)}</h2><p class="knksub" ${rev ? `data-beat="${last + 1}"` : ''}>${sub}</p></div><div class="knkfloor">${jarHtml(rev ? v.jar : v.jar, rev ? v.jar - v.jarBefore : 0, endBeat)}${duo || `<div class="knkline n${n > 8 ? 12 : n > 6 ? 8 : 6} ${v.partners && (rev || v.pairs) ? 'pairs' : ''}" style="--cols:${n > 6 ? Math.ceil(n / 2) : n}">${groups}</div>`}</div>${hecks}${roster}<button class="btn ghost knknext" data-host="next">${v.phase === 'ready' ? 'Start' : v.phase === 'play' ? 'End the stage' : v.champ ? 'Finish' : 'Next'}</button></div>${scores}</div>`;
  if (duo) el.querySelectorAll('.knkscr').forEach(b => { const x = snaps[b.dataset.mir]; b.innerHTML = mirrorHtml(v.ch, v.p, x?.n === v.n ? x.m : null); });
  if (v.phase === 'play') countIn(v, el);
  if (!rev) flyHazards(v, el);
  // The champion's moment: once the last result has landed, the rendered jar pops and its stars fountain out
  // (art/clips/knkchamp.mp4, on screens with clips; the TV shell plays it and holds the clock). Elsewhere nothing more.
  if (rev && v.champ && el.id === 'app' && typeof window !== 'undefined' && !champShown.has(v.n)) {
    champShown.add(v.n); const name = v.champ;
    setTimeout(() => window.dispatchEvent(new CustomEvent('cc-clip', { detail: { id: 'knkchamp', live: `<small>Champion</small><b>${esc(name)}</b><span>takes the jar</span>` } })), 900 + (endBeat - 1) * 1100 + 1300);
  }
}
const champShown = new Set();

// The highlight reel (js/reel.js): every trapdoor in the order it opened, then the duel's last fall in slow motion.
const TRAP = 'art/knockout/trap.webp?v=2', TRAP_OPEN = 'art/knockout/trap-open.webp?v=2';
export function reel(s) {
  const log = s.reel || [], end = log.find(x => x.champ), falls = log.filter(x => !x.champ && x.out.length), out = [];
  const seat = (pid, t, did, cls = '', mood = t === null ? 'happy' : 'wow') => `<div class="rseat ${cls}">${t === null ? `<img class="rtrap" src="${TRAP}" alt=""><div class="rstand">${face(nameOf(s, pid), mood)}</div>` : `<img class="rtrap" src="${TRAP_OPEN}" alt=""><img class="rtrap rshut" src="${TRAP}" alt="" style="${at(t)}"><div class="rstand rfall" style="${at(t)}">${face(nameOf(s, pid), mood)}</div>`}<b>${esc(nameOf(s, pid))}</b>`;
  if (falls.length) {
    const gap = Math.min(1500, 7200 / falls.length), when = {}, did = {}, n = s.players.length, rows = n > 6 ? 2 : 1, cols = Math.ceil(n / rows);
    falls.forEach((f, i) => f.out.forEach((p, k) => { when[p] = 900 + i * gap + k * 380; did[p] = f.did[p]; }));
    const e = Math.min(24, 1720 / (cols * 20.2), 690 / (rows * 20.6));
    out.push({ kind: 'falls', ms: Math.round(900 + falls.length * gap + 500), beats: Object.values(when).flatMap(t => [[t, 'thud'], [t + 250, 'whoosh']]),
      html: `${kicker('Out they went')}${falls.map((f, i) => `<div class="rcap" style="${at(500 + i * gap)};--w:${Math.round(gap)}ms">${CH[f.ch].icon} ${esc(CH[f.ch].name)}: <b>${esc(nameList(f.out.map(p => nameOf(s, p))))}</b></div>`).join('')}
        <div class="rline" style="--e:${e.toFixed(2)}">${s.players.map(p => `${seat(p.pid, when[p.pid] ?? null)}${when[p.pid] !== undefined ? `<small class="rin" style="${at(when[p.pid] + 450)}">${esc(did[p.pid])}</small>` : ''}</div>`).join('')}</div>` });
  }
  if (end) {
    const w = end.champ, l = end.out[0], fall = 2100;
    out.push({ kind: 'duel', ms: 5300, beats: [[700, 'pop'], [1100, 'pop'], [1300, 'drumroll'], [fall + 200, 'whoosh'], [fall + 2000, 'fanfare'], [fall + 2150, 'cheer']],
      html: `${kicker(`The final duel: ${CH[end.ch].name}`)}<div class="rcap" style="${at(300)};--w:9s">${end.close ? 'Level on score, so the faster one wins' : 'The last round, in slow motion'}</div>
        <div class="rline rduel" style="--e:30">${[w, l].map((p, i) => `${seat(p, i ? fall : null, '', i ? 'rslow' : '')}<small class="rin" style="${at(700 + i * 400)}">${esc(end.did[p])}</small></div>`).join('')}</div>
        <div class="rvs rin" style="${at(400)}">${end.wins[w]}–${end.wins[l]}</div><div class="rfoot rslam" style="${at(fall + 1950)}">${esc(nameOf(s, w))} takes the jar!</div>` });
  }
  return out;
}

// Characters react (js/tv.js MOMENTS reads this): the stage's best cheers, the knocked-out sulk, the champion beams.
export function moments(v) {
  if (v.phase !== 'reveal') return [];
  // Timed to the reveal's beats (0.9 s to the first, 1.1 s apart), so no face gives a result away early.
  const at = b => 650 + (b - 1) * 1100, n = Math.ceil(v.order.length / (v.order.length > 6 ? 2 : 1));
  return [...v.order.filter(u => u.top).flatMap(u => u.names.map(nm => [nm, 'happy', 0, at(1)])), ...v.knocked.map((nm, i) => [nm, 'sad', 0, at(n + 1 + i)]), ...(v.champ ? [[v.champ, 'wow', 1, at(n + v.knocked.length + 1)]] : [])];
}

// ---------- phone ----------
let hzPick = { n: 0, kind: '' };   // the hazard a Heckler has chosen but not yet dropped
export function phoneHelp(v) {
  if (v.phase === 'ready') return v.role === 'heck' ? (v.bet ? { wait: true, now: 'Bet placed. Get ready to play along.' } : { now: v.duel ? 'Bet on who wins this round.' : 'Bet on who goes out next.' }) : v.pickable ? (v.pick ? { wait: true, calm: true } : { now: 'Pick a partner in secret.' }) : { wait: true, calm: true, now: 'Read the challenge. It starts in a moment.' };
  if (v.phase === 'play') return v.done ? { wait: true } : { must: true, calm: true, now: v.how };   // must: the 3-2-1 has nothing to tap yet, and the challenge is not redrawn after it, so the bar said Watch the TV all through
  if (v.phase === 'reveal') return { wait: true };
  return null;
}
// The challenge keeps its screen while it runs: a redraw would restart it.
export function patchPhone(v) { return v.phase === 'play' && !v.done && running(v.key); }
export function renderPhone(v, el, send) {
  if (v.phase !== 'play') stopChallenge();
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first! 🏆' : 'You won! 🏆') : esc(v.winLine)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  const head = `<p class="tq small">${v.icon} <b>${esc(v.chName)}</b></p><p class="knkhow">${esc(v.how)}</p>`;
  if (v.phase === 'reveal') {
    const h = v.champ ? 'You take the jar! 🏆' : v.wasOut ? 'Knocked out!' : v.role === 'heck' ? (v.called ? 'You called it!' : 'Heckler') : v.duel ? (v.duelWon ? 'You won the round!' : 'They took that round') : 'Safe!';
    const say = v.wasOut && !v.champ ? 'You are a Heckler now. You still play every challenge, bet on who goes next, and get one hazard to drop.' : v.text ? `Your go: ${esc(v.text)}` : '';
    el.innerHTML = `<h2 class="${v.champ || (!v.wasOut && v.role === 'in') ? 'win' : ''}">${h}</h2>${say ? `<p class="say">${say}</p>` : ''}<p class="muted">${v.gain ? `+${v.gain.toLocaleString()} · ` : ''}${v.score.toLocaleString()} points</p>`;
    return;
  }
  if (v.phase === 'play') {
    if (v.done) { el.innerHTML = '<h2>Done ✋</h2><p class="say">Watch the TV.</p>'; return; }
    if (el.parentElement?.id !== 'app') { el.innerHTML = `${head}<div class="knkplay"><div class="knkbox"><div class="knkcount">${v.icon}</div></div></div>`; return; }   // a preview or the menu's little picture
    mount(el, v, send);
    if (v.mate !== undefined) el.querySelector('.knkhow')?.insertAdjacentHTML('afterend', `<p class="knkhz mate">${v.mate ? `Partner: ${esc(v.mate)}${v.mutual ? ' · you picked each other!' : ''}` : 'No partner this stage: you go it alone.'}</p>`);
    return;
  }
  // ready
  if (v.role === 'in') {
    if (v.pickable) {
      el.innerHTML = `${head}<p class="say">${v.pick ? `You picked ${esc(v.pick)}. Tap another to change.` : 'Who do you want as a partner? Pairs share a score.'}</p><div class="knklist">${v.pickable.map(p => `<button class="btn ${v.pick === p.name ? 'picked' : 'ghost'}" data-pick="${esc(p.pid)}">${esc(p.name)}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => send({ type: 'pick', target: b.dataset.pick })));
    } else el.innerHTML = `${head}<h2>Get ready…</h2><p class="muted">${v.duel ? 'Best of three. Win two and the jar is yours.' : 'Finish at the bottom and you are knocked out.'}</p>`;
    return;
  }
  // A Heckler: one bet a stage, and one hazard a game.
  if (hzPick.n !== v.n) hzPick = { n: v.n, kind: '' };
  const pickKind = v.dropped || v.haz < 1 ? '' : hzPick.kind;
  const hz = v.dropped ? `<p class="knkhz">${hzIcon(v.dropped.kind)} ${HAZARDS[v.dropped.kind].name} dropped on ${esc(v.dropped.on)}!</p>` : v.haz > 0 ? `<p class="muted">Your one hazard: pick it, then tap who gets it.</p><div class="row knkkinds">${Object.entries(HAZARDS).map(([k, h]) => `<button class="btn ghost ${pickKind === k ? 'picked' : ''}" data-kind="${k}">${h.icon} ${h.name}</button>`).join('')}</div>` : '<p class="muted">Hazard used.</p>';
  const q = pickKind && !v.dropped ? `${HAZARDS[pickKind].icon} Drop ${HAZARDS[pickKind].name} on…` : v.bet ? `Your bet: ${esc(v.bet)}` : v.duel ? 'Who wins this round?' : 'Who goes out next?';
  el.innerHTML = `<p class="tq small">Next: ${v.icon} <b>${esc(v.chName)}</b></p><p class="knkhow">You play it too. Beat the lowest survivor for +${PTS.beat}.</p>${hz}<p class="say">${q}</p><div class="knklist">${v.targets.map(t => `<button class="btn ${v.bet === t.name && !pickKind ? 'picked' : 'ghost'}" data-t="${esc(t.pid)}" ${pickKind ? (t.hit ? 'disabled' : '') : v.bet ? 'disabled' : ''}>${esc(t.name)}${pickKind && t.hit ? ' · already hit' : ''}</button>`).join('')}</div>`;
  el.querySelectorAll('[data-kind]').forEach(b => (b.onclick = () => { hzPick.kind = hzPick.kind === b.dataset.kind ? '' : b.dataset.kind; renderPhone(v, el, send); }));
  el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { if (pickKind) { const kind = pickKind; hzPick.kind = ''; send({ type: 'haz', target: b.dataset.t, kind }); } else send({ type: 'bet', target: b.dataset.t }); }));
}
