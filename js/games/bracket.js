// Bracket Battle: everyone answers one prompt, the answers go into a knockout bracket, and the room votes match by
// match until one answer is champion. Before the first match, everyone predicts the winner.
import { esc } from '../ui.js';
import { isRude } from '../names.js';
import { audPick, audMine, audFav, audCount } from './aud.js';
import { winnerLine, winnerSay, topNames, line } from './say.js';
import { freshFirst, remember } from './cards.js';

export const REV = '2026-12-19-two';   // two answers each at 3 to 4 players, house answers (was '2026-12-08-tree')
export const meta = {
  id: 'bracket', name: 'Bracket Battle', min: 3, max: 16, blurb: 'Your answers fight it out in a knockout bracket. The room votes every match.' };

export const PROMPTS = [
  'The best thing to bring to a deserted island', 'The worst possible pizza topping', 'The best excuse for being late', 'The greatest snack of all time', 'The worst name for a boat',
  'The best superpower for a lazy person', 'The scariest thing in the kitchen', 'The best pet that is not a dog or cat', 'The worst thing to hear from a dentist', 'The best job for a dragon',
  'The most useless invention', 'The best thing about Mondays', 'The worst gift to get twice', 'The best name for a band of grandparents', 'The silliest thing to be afraid of',
  'The best way to wake someone up', 'The worst ice cream flavor', 'The best rule for a treehouse', 'The most annoying sound', 'The best thing to yell when you win',
  'The worst place to lose your phone', 'The best movie snack that is not popcorn', 'The weirdest thing to collect', 'The best secret talent', 'The worst theme for a wedding',
  'The worst thing to say on a first date', 'The best name for a pet rock', 'The worst superhero weakness', 'The best thing to find in your pocket', 'The worst song to get stuck in your head',
  'The best use for a cardboard box', 'The worst advice for a job interview', 'The best thing to put on toast', 'The worst place to fall asleep', 'The best excuse for not doing the dishes',
  'The worst flavor of toothpaste', 'The best title for your life story', 'The worst thing to forget on vacation', 'The best animal to ride to work', 'The worst slogan for an airline',
  'The best thing to say after a burp', 'The worst name for a restaurant', 'The best invention for lazy mornings', 'The worst thing to step on barefoot', 'The best reason to cancel plans',
  'The worst thing to hear from a pilot', 'The best snack at midnight', 'The worst mascot for a sports team', 'The best thing to do in an elevator', 'The worst item to bring to a potluck',
  'The best new rule for the office', 'The worst thing to say at a haircut', 'The best name for a grumpy cat', 'The worst smell to wake up to', 'The best thing to shout from a mountain top',
  'The worst costume for a wedding guest', 'The best cure for boredom', 'The worst thing to write on a birthday cake', 'The best thing to train a parrot to say', 'The worst thing to autocorrect',
  'The best dance move name', 'The worst prize on a game show', 'The best sandwich nobody has invented yet', 'The worst thing to whisper in a library', 'The best job title to put on a business card',
  'The worst thing a GPS could say', 'The best name for a boat owned by a dentist', 'The worst ride at a theme park', 'The best thing about being a grown-up', 'The worst thing about being a grown-up',
  'The best warning label', 'The worst New Year\'s resolution', 'The best thing to bury in a time capsule', 'The worst holiday to invent', 'The best last words in a movie',
];
export const TIMES = { write: 60000, predict: 30000, vote: 22000, result: 8000, champ: 9000 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || (String(pid).startsWith('house#') ? 'The house' : 'Someone');
// Entries (19 Dec review picks): at 3 to 4 players everyone writes two answers (the second is '<pid>#2'), and house
// answers ('house#<k>') fill the tree so nobody gets a bye. An entry's points go to its owner; the house scores nothing.
export const TWO_UPTO = 4, HOUSE_UPTO = 8;   // house answers only in brackets of up to 8 (a 16-slot bracket filled up ran past 9 minutes)
const ownerOf = eid => (String(eid).startsWith('house#') ? null : String(eid).split('#')[0]);
const needOf = s => (s.two ? 2 : 1);
const mineOf = (s, pid) => [pid, pid + '#2'].slice(0, needOf(s));
const wrote = (s, pid) => mineOf(s, pid).every(e => s.answers[e]);
const addPts = (s, eid, n) => { const o = ownerOf(eid); if (o && s.scores[o] !== undefined) s.scores[o] += n; };
const clean = t => String(t || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}]/gu, '').replace(/[<>{}\[\]\\`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
// What bots type (test games and the website demo). 3 Dec (Tom: bots gave the same answers): a much bigger list.
const FILL = ['A very confused goose', 'Glitter', 'My uncle', 'Soup', 'The moon', 'A tiny hat', 'Regret', 'Seventeen bees',
  'A suspicious casserole', 'Group chat drama', 'Socks with sandals', 'A haunted printer', 'Taxes', 'A raccoon with a plan',
  'Wet socks', 'The neighbor\'s leaf blower', 'Reply all', 'A participation trophy', 'Cold pizza', 'A dramatic llama',
  'Monday', 'An unskippable ad', 'Grandma\'s fruitcake', 'The last slice', 'A sneeze in church', 'Low battery',
  'A treadmill used as a coat rack', 'Stepping on a toy brick', 'Small talk', 'A motivational poster', 'The self checkout',
  'An inflatable dinosaur', 'A whole wheel of cheese', 'Dad jokes', 'Pineapple on pizza', 'A loud chewer', 'Buffering',
  'A golf cart', 'Burnt toast', 'The wrong meeting link'];

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const used = prev?.used || [];
  const s = { game: 'bracket', players: players.map(p => ({ pid: p.pid, name: p.name })), prompts: freshFirst(PROMPTS.map((_, i) => i), used, rnd).slice(0, opts.short ? 1 : opts.long ? 3 : 2), r: 0, round: 0, scores: {} };
  s.players.forEach(p => (s.scores[p.pid] = 0));
  s.used = remember(used, s.prompts, PROMPTS.length);
  startRound(s, Date.now());
  return s;
}
function startRound(s, now) { s.two = s.players.length <= TWO_UPTO; s.answers = {}; s.picks = {}; s.slots = null; s.entrants = null; s.m = 0; s.champ = null; s.phase = 'write'; s.round++; s.deadline = now + TIMES.write; }
// The bracket is a real tree (C123, C124, 8 Dec): 4, 8 or 16 slots (16 above 8 players, so nobody misses the draw).
// Empty slots are byes, spread over both halves; the tree's left half and right half meet in the final.
const spread = h => { let o = [0]; while (o.length < h) o = o.flatMap(x => [x, x + o.length]); return o; };   // 0,2,1,3…
export const sizeFor = n => (n <= 4 ? 4 : n <= 8 ? 8 : 16);
export const UNDERDOG = 250;   // C034: an answer fewer people backed to win it all beats the favorite
function build(s, now, rnd) {
  // Everyone who didn't answer gets a stock one, so the bracket is always full.
  let f = s.r * 3;
  s.players.forEach(p => mineOf(s, p.pid).forEach(e => { if (!s.answers[e]) s.answers[e] = FILL[f++ % FILL.length]; }));
  // House answers fill every empty slot, so there are no byes.
  const own = s.players.flatMap(p => mineOf(s, p.pid)), size0 = sizeFor(Math.min(16, own.length)), taken = new Set(own.map(e => String(s.answers[e]).trim().toLowerCase()));
  const spare = shuffle(FILL.filter(t => !taken.has(t.toLowerCase())), rnd);
  for (let k = 0; size0 <= HOUSE_UPTO && own.length + k < size0; k++) s.answers['house#' + k] = spare[k % spare.length];
  const all = [...own, ...Object.keys(s.answers).filter(e => e.startsWith('house#'))];
  // Same answer twice: the copies go last, so they land far apart in the tree (16 players drew "Glitter" twice).
  const seen = new Set(), mixed = shuffle(all, rnd), key = pid => String(s.answers[pid]).trim().toLowerCase();
  const first = mixed.filter(pid => !seen.has(key(pid)) && seen.add(key(pid)));
  const ids = [...first, ...mixed.filter(pid => !first.includes(pid))].slice(0, 16);
  const size = sizeFor(ids.length), P = size / 2, h = P / 2;
  // Pairs that get a bye alternate left half / right half, spread out inside each half.
  const L = spread(h), order = L.flatMap((x, i) => [x, P - 1 - L[i]]);
  const byePairs = new Set(order.slice(0, size - ids.length));
  const slots = []; let i = 0;
  for (let k = 0; k < P; k++) { slots.push(ids[i++]); slots.push(byePairs.has(k) ? null : ids[i++]); }
  s.size = size; s.entrants = ids; s.slots = [slots]; s.rd = 0; s.live = [...ids];
  nextMatches(s);
  s.phase = 'predict'; s.round++; s.deadline = now + TIMES.predict;
}
const STAGES = { 2: 'Final', 4: 'Semi-final', 8: 'Quarter-final', 16: 'Round one' };
function nextMatches(s) {
  // Byes go through at once; every pair with two answers is a match, voted left to right.
  const row = s.slots[s.rd], up = [];
  s.queue = [];
  for (let k = 0; k < row.length; k += 2) {
    if (row[k] && row[k + 1]) s.queue.push({ k: k / 2, a: row[k], b: row[k + 1], votes: {}, win: null });
    up.push(row[k] && row[k + 1] ? null : row[k] || row[k + 1]);
  }
  s.slots.push(up);
  s.stage = STAGES[row.length];
  s.m = 0;
}
const cur = s => s.queue?.[s.m];
const voters = (s, m) => s.players.map(p => p.pid).filter(p => p !== ownerOf(m.a) && p !== ownerOf(m.b));
const backers = (s, pid) => Object.values(s.picks || {}).filter(v => v === pid).length;
function openVote(s, now) { s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote; }
function closeVote(s, now, rnd) {
  const m = cur(s), n = { [m.a]: 0, [m.b]: 0 };
  Object.values(m.votes).forEach(v => n[v]++);
  const af = audFav(s, `m${s.round}`); if (af === 'a') n[m.a]++; else if (af === 'b') n[m.b]++;   // the audience's favorite counts as one more vote
  m.count = n; m.crowd = af;
  m.win = n[m.a] === n[m.b] ? (rnd() < 0.5 ? m.a : m.b) : n[m.a] > n[m.b] ? m.a : m.b;
  m.tie = n[m.a] === n[m.b];
  addPts(s, m.a, n[m.a] * 100); addPts(s, m.b, n[m.b] * 100);
  const lose = m.win === m.a ? m.b : m.a;
  m.under = backers(s, m.win) < backers(s, lose);
  if (m.under) addPts(s, m.win, UNDERDOG);
  s.slots[s.rd + 1][m.k] = m.win;
  s.live = s.live.filter(p => p !== lose);
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
function afterResult(s, now) {
  s.m++;
  if (s.m < s.queue.length) return openVote(s, now);
  s.rd++;
  if (s.slots[s.rd].length > 1) { nextMatches(s); return openVote(s, now); }
  s.champ = s.slots[s.rd][0];
  addPts(s, s.champ, 500);
  // Cinderella (19 Dec review): the player's answer that went furthest while the fewest people backed it to win.
  const reach = e => s.slots.filter(row => row.includes(e)).length;
  for (const e of s.entrants) if (ownerOf(e) && reach(e) > 1) (s.cinders ||= []).push({ pid: ownerOf(e), text: s.answers[e], reach: reach(e), backers: backers(s, e) });
  s.right = Object.entries(s.picks).filter(([, v]) => v === s.champ).map(([p]) => p);
  s.right.forEach(p => (s.scores[p] += 1000));
  s.phase = 'champ'; s.round++; s.deadline = now + TIMES.champ;
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || s.scores[pid] === undefined) return s;
  if (s.phase === 'write' && a.type === 'answer') {
    const t = clean(a.text);
    if (!t || isRude(t)) return s;
    const slot = mineOf(s, pid).find(e => !s.answers[e]); if (!slot) return s;
    s.answers[slot] = t;
    if (s.players.every(p => wrote(s, p.pid))) build(s, now, rnd);
  } else if (s.phase === 'predict' && a.type === 'pick' && s.entrants.includes(a.pick) && ownerOf(a.pick) !== pid) {
    s.picks[pid] = a.pick;
    if (s.players.every(p => s.picks[p.pid] || s.entrants.every(e => ownerOf(e) === p.pid))) openVote(s, now);
  } else if (s.phase === 'vote' && a.type === 'vote') {
    const m = cur(s);
    if (!voters(s, m).includes(pid) || (a.pick !== m.a && a.pick !== m.b)) return s;
    m.votes[pid] = a.pick;
    if (voters(s, m).every(v => m.votes[v])) closeVote(s, now, rnd);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') build(s, now, rnd);
  else if (s.phase === 'predict') openVote(s, now);
  else if (s.phase === 'vote') closeVote(s, now, rnd);
  else if (s.phase === 'result') afterResult(s, now);
  else if (s.phase === 'champ') { s.r++; if (s.r >= s.prompts.length) { s.phase = 'over'; s.round++; s.deadline = 0; } else startRound(s, now); }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const prompt = s => PROMPTS[s.prompts[Math.min(s.r, s.prompts.length - 1)]];
export function narration(s) {
  if (s.phase === 'write') return `${s.r === 0 ? 'Bracket Battle! ' : 'Next bracket. '}${prompt(s)}. Type your answer.`;
  if (s.phase === 'predict') return 'The bracket is set. Which answer will win it all? Pick one that is not yours.';
  if (s.phase === 'vote') { const m = cur(s); return `${s.stage}. ${s.answers[m.a]}, or ${s.answers[m.b]}?`; }
  // A recorded line opens each result (review 8 Dec: every match result was silent; the answers are typed, so unvoiced).
  if (s.phase === 'result') { const m = cur(s); return `${line('in')} ${s.answers[m.win]} moves on${m.tie ? ', on a coin flip' : ''}.`; }
  if (s.phase === 'champ') return `The champion is ${s.answers[s.champ]}, by ${nameOf(s, ownerOf(s.champ) || s.champ)}!${s.right.length ? ` ${s.right.map(p => nameOf(s, p)).join(' and ')} called it.` : ' Nobody saw that coming.'}`;
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');   // a line with a name is never recorded
  return '';
}
export function cue(s) {
  if (s.phase === 'write') return { sound: 'join', wait: 700, title: s.r === 0 ? 'Bracket Battle' : 'New Bracket', sub: prompt(s) };
  if (s.phase === 'predict') return { sound: 'vote', wait: 400 };
  if (s.phase === 'vote') return s.m === 0 ? { sound: 'stamp', wait: 600, title: s.stage, tone: s.stage === 'Final' ? 'dawn' : '' } : { sound: 'stamp', after: 'stamp', wait: 700 };
  if (s.phase === 'result') return { sound: 'drumroll', after: 'safe', wait: 1200, react: cur(s).tie ? 'gasp' : 'cheer' };
  if (s.phase === 'champ') return { sound: 'win', wait: 1400, title: 'Champion!', sub: s.answers[s.champ], tone: 'dawn', fx: 'confetti', flash: 'gold' };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'write' && !v.mine) return { type: 'answer', text: FILL[Math.floor(rnd() * FILL.length)] };
  if (v.phase === 'predict' && !v.picked && v.options.length) return rnd() < 0.5 ? { type: 'pick', pick: v.options[Math.floor(rnd() * v.options.length)].id } : null;
  if (v.phase === 'vote' && v.canVote && !v.voted) return rnd() < 0.5 ? { type: 'vote', pick: rnd() < 0.5 ? v.a.id : v.b.id } : null;
  return null;
}

function tree(s) {
  // Every slot of every round, for the drawing: text, and whether it lost, is playing now, or won it all. While a
  // result is being revealed the winner's next slot and the loser's cross-out wait for the last beat (rule 2).
  const m = cur(s), live = (s.phase === 'vote' || s.phase === 'result') && m, hold = s.phase === 'result' && m;
  const cols = s.slots.map((row, r) => row.map((pid, i) => {
    if (!pid) return { e: r === 0 ? 'bye' : '' };
    const nxt = s.slots[r + 1]?.[i >> 1], o = { t: s.answers[pid] };
    if (hold && r === s.rd + 1 && i === m.k) o.late = 1;
    else if (hold && r === s.rd && (i >> 1) === m.k && pid !== m.win) o.lose = 1;
    else if (nxt && nxt !== pid) o.out = 1;
    if (live && r === s.rd && (i >> 1) === m.k) o.now = 1;
    if (pid === s.champ && r === s.slots.length - 1) o.champ = 1;
    return o;
  }));
  while (cols.length <= Math.log2(s.size)) cols.push(Array(s.size >> cols.length).fill({ e: '' }));   // rounds not played yet
  return { size: s.size, cols };
}
export function endAwards(s) {
  const c = (s.cinders || []).filter(x => x.backers === 0).sort((a, b) => b.reach - a.reach)[0];
  return c ? [['👠 Cinderella', nameOf(s, c.pid), `“${c.text}” went far with nobody backing it`]] : [];
}
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, round: s.round, r: s.r + 1, of: s.prompts.length, prompt: prompt(s), scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (s.phase === 'write') { v.done = s.players.filter(p => wrote(s, p.pid)).map(p => p.name); v.two = !!s.two; v.total = s.players.length; }
  if (s.entrants) { v.tree = tree(s); v.stage = s.stage; }
  if (s.phase === 'predict') { v.n = Object.keys(s.picks).length; v.total = s.players.length; }
  if (s.phase === 'vote' || s.phase === 'result') {
    const m = cur(s), done = s.phase === 'result';
    v.match = [m.a, m.b].map(p => ({ text: s.answers[p], name: done ? nameOf(s, ownerOf(p) || p) : null, votes: done ? m.count[p] : null, won: done && m.win === p, voters: done ? Object.entries(m.votes).filter(([, x]) => x === p).map(([q]) => nameOf(s, q)) : [] }));   // who voted which way (Tom, 3 Dec)
    // The favorite is the answer more players picked to win it all (C034); beating it pays the underdog bonus.
    const fa = backers(s, m.a), fb = backers(s, m.b);
    v.match.forEach((x, i) => { x.picks = i ? fb : fa; x.fav = (i ? fb > fa : fa > fb); x.under = done && m.under && m.win === (i ? m.b : m.a); });
    v.tie = done && m.tie; v.n = Object.keys(m.votes).length; v.total = voters(s, m).length; v.mi = s.m + 1; v.mof = s.queue.length;
  }
  if (s.phase === 'champ' || s.phase === 'over') { v.champ = s.champ ? { text: s.answers[s.champ], name: nameOf(s, ownerOf(s.champ) || s.champ) } : null; v.right = (s.right || []).map(p => nameOf(s, p)); }
  return v;
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, prompt: prompt(s), score: s.scores[pid] };
  if (s.phase === 'write') { v.mine = wrote(s, pid) ? mineOf(s, pid).map(e => s.answers[e]).join(' · ') : null; v.need = needOf(s); v.got = mineOf(s, pid).filter(e => s.answers[e]).length; }
  if (s.phase === 'predict') { v.options = s.entrants.filter(p => ownerOf(p) !== pid).map(p => ({ id: p, text: s.answers[p] })); v.picked = s.picks[pid] || null; }
  if (s.phase === 'vote') { const m = cur(s); v.canVote = voters(s, m).includes(pid); v.voted = m.votes[pid] || null; v.a = { id: m.a, text: s.answers[m.a] }; v.b = { id: m.b, text: s.answers[m.b] }; }
  if (s.phase === 'champ') v.called = (s.right || []).includes(pid);
  if (s.phase === 'over') { const r = ranking(s); v.winLine = winnerLine(r); v.first = r[0].score === s.scores[pid]; v.tied = v.first && topNames(r).length > 1; }
  return v;
}

// The bracket drawn in code (C124): two halves meet in the middle. Columns hold the rounds from the outside in; the
// lines are one SVG stretched over the grid (column widths are known, and slots sit at the centres of equal rows).
function drawTree(t, mini, key) {
  const D = Math.log2(t.size), W = [], cols = [];
  // Later rounds a little wider than before (14 Dec, flag 173): they hold the same answers and were cut off.
  for (let r = 0; r < D; r++) { cols.push({ r, side: 'l' }); W.push(r ? 1.2 : 2); }
  cols.push({ r: D, side: 'c' }); W.push(1.2);
  for (let r = D - 1; r >= 0; r--) { cols.push({ r, side: 'r' }); W.push(r ? 1.2 : 2); }
  const sum = W.reduce((a, b) => a + b, 0), x0 = []; W.reduce((a, w, i) => ((x0[i] = (100 * a) / sum), a + w), 0);
  const wd = i => (100 * W[i]) / sum, PAD = 0.07;
  const slotsOf = c => { const row = t.cols[c.r]; if (c.side === 'c') return row; const h = row.length / 2; return c.side === 'l' ? row.slice(0, h) : row.slice(h); };
  const yOf = (j, m) => (100 * (j + 0.5)) / m;
  let path = '', hot = '';
  cols.forEach((c, ci) => {
    if (c.side === 'c') return;
    const sl = slotsOf(c), m = sl.length, toward = c.side === 'l' ? 1 : -1, ni = ci + toward;
    const edge = c.side === 'l' ? x0[ci] + wd(ci) * (1 - PAD) : x0[ci] + wd(ci) * PAD;
    const mid = c.side === 'l' ? x0[ni] : x0[ci];   // the border between this column and the next one in
    const into = c.side === 'l' ? x0[ni] + wd(ni) * PAD : x0[ni] + wd(ni) * (1 - PAD);
    if (c.r === D - 1) { const y = 50; path += `M${edge} ${y}H${into}`; if (sl[0].now) hot += `M${edge} ${y}H${into}`; return; }
    for (let j = 0; j < m; j += 2) {
      if (sl[j].e === 'bye' && sl[j + 1].e === 'bye') continue;
      const y1 = yOf(j, m), y2 = yOf(j + 1, m), ym = (y1 + y2) / 2;
      const one = sl[j].e === 'bye' || sl[j + 1].e === 'bye';
      const d = one ? `M${edge} ${sl[j].e === 'bye' ? y2 : y1}H${mid}V${ym}H${into}` : `M${edge} ${y1}H${mid}V${y2}M${edge} ${y2}H${mid}M${mid} ${ym}H${into}`;
      path += d; if (sl[j].now || sl[j + 1].now) hot += d;
    }
  });
  // The final's empty slot holds a trophy, so the middle of the bracket reads as the prize (Tom, 14 Dec, flag 173).
  const slot = (o, c, j) => o.e !== undefined ? `<i class="bk-${o.e || 'tbd'}${c.side === 'c' && !o.e ? ' bk-cup' : ''}">${c.side === 'c' && !o.e ? '🏆' : ''}</i>`
    : o.late ? `<i class="bk-tbd"></i><b class="bk-new" data-beat="3">${esc(o.t)}</b>`
    : `<b class="${o.out ? 'out' : ''}${o.now ? ' now' : ''}${o.champ ? ' champ' : ''}" ${o.lose ? 'data-beat="3" data-beat-class="out"' : ''} data-pop="${key}-${c.side}${c.r}-${j}">${esc(o.t)}</b>`;
  return `<div class="bkdraw ${mini ? 'mini' : ''} s${t.size}" style="--rows:${t.size / 2};grid-template-columns:${W.map(w => w + 'fr').join(' ')}">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path}"/>${hot ? `<path class="hot" d="${hot}"/>` : ''}</svg>
    ${cols.map(c => `<div class="bkcol ${c.side}">${slotsOf(c).map((o, j) => `<div class="bkcell">${slot(o, c, j)}</div>`).join('')}</div>`).join('')}</div>`;
}

export function renderTV(v, el) {
  document.body.classList.toggle('day', ['result', 'champ', 'over'].includes(v.phase));
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const tree = v.tree ? drawTree(v.tree, v.phase === 'vote' || v.phase === 'result', `bk${v.r}`) : '';
  let h = `<p class="cat">Bracket ${v.r} of ${v.of}${v.stage && v.phase !== 'write' ? ` · ${esc(v.stage)}` : ''}</p><div class="cq">${esc(v.prompt)}</div>`;
  if (v.phase === 'write') h += `<p class="say">${v.two ? 'Type two answers on your phone. Both go into the bracket.' : 'Type your answer on your phone. It goes into the bracket.'}</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</p><div class="roster">${v.done.map(n => `<div class="chip skdone" data-pop="in-${v.r}-${esc(n)}">✓ ${esc(n)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Build the bracket</button>
    <div class="how"><h3>How to play</h3><ol><li>Everyone answers the same prompt.</li><li>Predict which answer will win the whole bracket (not your own).</li><li>Answers face off two at a time and the room votes. Winners move on.</li><li>Points for every vote your answer gets, +250 for an underdog that beats the favorite, a bonus for the champion, and a big bonus for predicting it.</li></ol></div>`;
  if (v.phase === 'predict') h += `<p class="say">Which answer wins it all? Predict on your phone. <span class="clock">${v.left}</span></p>${tree}<div class="meter"><span style="width:${(100 * v.n) / v.total}%"></span></div><button class="btn ghost" data-host="next">Start the matches</button>`;
  if (v.phase === 'vote' || v.phase === 'result') h += `<div class="faceoff ${v.phase}">${v.match.map((a, i) => `<div class="fa" ${v.phase === 'result' ? `data-beat="3" data-beat-class="${a.won ? 'won' : 'lost'}"` : ''}>${a.fav ? '<div class="fa-tag fav">🔮 Favorite</div>' : v.match[1 - i].fav ? '<div class="fa-tag dog">Underdog</div>' : ''}<div class="fa-text">${esc(a.text)}</div>${v.phase === 'result' ? `<div class="fa-by" data-beat="1">${esc(a.name)}</div><div class="fa-votes" data-beat="2" ${a.votes ? `data-gain="+${(a.votes * 100).toLocaleString()}" data-gain-key="bk${v.round}-${i}"` : ''}><b>${a.votes}</b> vote${a.votes === 1 ? '' : 's'}</div><div class="fa-voters" data-beat="2">${(a.voters || []).map((n, j) => `<i class="sfmini fa-slam" style="--j:${j}" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('')}</div>${a.won ? `<div class="fa-adv" data-beat="3"><b class="win">ADVANCES</b></div>${a.under ? `<div class="fa-under" data-beat="3" data-gain="+${UNDERDOG}" data-gain-key="bku${v.round}">Underdog bonus +${UNDERDOG}</div>` : ''}` : ''}` : ''}</div>${i === 0 ? '<div class="vs">vs</div>' : ''}`).join('')}</div>${v.phase === 'vote' ? `<p class="say center">Match ${v.mi} of ${v.mof}: vote on your phone! <span class="clock">${v.left}</span></p><div class="meter"><span style="width:${v.total ? (100 * v.n) / v.total : 0}%"></span></div>` : v.tie ? '<p class="say center" data-beat="3">A tie! Settled by a coin flip.</p>' : ''}${tree}<button class="btn ghost" data-host="next">${v.phase === 'vote' ? 'Close voting' : 'Next'}</button>`;
  if (v.phase === 'champ') h += `<div class="bkchamp" data-gain="+500" data-gain-key="bkc${v.round}" data-gain-delay="2800"><small>Champion</small><b>${esc(v.champ.text)}</b><span>by ${esc(v.champ.name)}</span></div><p class="say center">${v.right.length ? `🔮 Called it: <b class="win">${v.right.map(esc).join(', ')}</b> (+1,000)` : 'Nobody predicted that one!'}</p>${v.tree ? drawTree(v.tree, true, `bk${v.r}`) : ''}<button class="btn" data-host="next">Next</button>`;
  // The shared end screen draws the podium (review 8 Dec: the game's own sat hidden underneath and crowned one of a tie).
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = v.phase === 'over' ? '' : `<p class="muted">${esc(v.prompt)}</p>`;   // the end screen isn't about the last prompt
  if (v.phase === 'write') h += v.mine ? `<h2>Sent in!</h2><p class="say">“${esc(v.mine)}”</p>` : `${v.need > 1 ? `<p class="say">${v.got ? 'Now your second answer.' : 'Two answers each this time: both go in the bracket.'}</p>` : ''}<form id="bf"><input id="ba" maxlength="40" autocomplete="off" placeholder="${v.need > 1 ? (v.got ? 'Your second answer' : 'Your first answer') : 'Your answer'}" required><button class="btn">Send it in</button></form>`;
  else if (v.phase === 'predict') h += v.picked ? '<h2>Prediction locked 🔮</h2><p class="say">Answers nobody picked are underdogs: beating a favorite pays +250.</p>' : `<h2>Who wins it all?</h2><div class="bkpicks ${v.options.length > 7 ? 'two' : ''}">${v.options.map(o => `<button class="btn ghost" data-pick="${esc(o.id)}">${esc(o.text)}</button>`).join('')}</div>`;
  else if (v.phase === 'vote') h += !v.canVote ? '<h2>Your answer is up!</h2><p class="say">Fingers crossed.</p>' : v.voted ? '<h2>Voted ✓</h2>' : `<h2>Which is better?</h2><button class="btn" data-vote="${esc(v.a.id)}">${esc(v.a.text)}</button><button class="btn" data-vote="${esc(v.b.id)}">${esc(v.b.text)}</button>`;
  else if (v.phase === 'champ') h += `<h2 class="${v.called ? 'win' : ''}">${v.called ? 'You called it! +1,000' : 'We have a champion'}</h2>`;
  else if (v.phase === 'over') h += `<h2 class="${v.first ? 'win' : ''}">${v.first ? (v.tied ? 'Tied for first!' : 'You won!') : esc(v.winLine || '')}</h2>`;
  else h += '<h2>Watch the TV</h2>';
  el.innerHTML = h + `<p class="muted small">Score: ${v.score.toLocaleString()}</p>`;
  el.querySelector('#bf')?.addEventListener('submit', e => { e.preventDefault(); const t = el.querySelector('#ba').value.trim(); if (t) send({ type: 'answer', text: t }); });
  // The choice lights up and the others go dim at once, so one tap is clearly enough (Tom, 3 Dec).
  const choose = (sel, type, key) => el.querySelectorAll(sel).forEach(b => (b.onclick = () => { el.querySelectorAll(sel).forEach(x => { x.disabled = true; x.classList.toggle('picked', x === b); }); send({ type, pick: b.dataset[key] }); }));
  choose('[data-pick]', 'pick', 'pick'); choose('[data-vote]', 'vote', 'vote');
}

// The bar at the top of the phone (DESIGN rule 7).
export function phoneHelp(v) {
  if (v.phase === 'write') return v.mine ? { wait: true } : { now: 'Type an answer for the bracket.' };
  if (v.phase === 'predict') return v.picked ? { wait: true } : { now: 'Tap the answer you think wins it all.' };
  if (v.phase === 'vote') return v.canVote && !v.voted ? { now: 'Tap the better answer.' } : { wait: true };
  return v.phase === 'champ' || v.phase === 'result' ? { wait: true } : null;
}

// The audience (5 Dec): people beyond the player limit vote in each matchup; their favorite counts as one more vote.
export function audienceView(s, pid) { const m = cur(s); if (s.phase !== 'vote' || !m) return null; return { q: 'Which answer wins this matchup?', options: [{ v: 'a', label: s.answers[m.a] }, { v: 'b', label: s.answers[m.b] }], picked: audMine(s, `m${s.round}`, pid) }; }
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && (a.pick === 'a' || a.pick === 'b')) audPick(s, `m${s.round}`, pid, a.pick); }
export function audienceTv(s) { const n = audCount(s, `m${s.round}`); return s.phase === 'vote' ? (n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones') : ''; }
