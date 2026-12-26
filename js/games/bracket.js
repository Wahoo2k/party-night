// Bracket Battle: everyone answers one prompt, the answers go into a knockout bracket, and the room votes match by
// match until one answer is champion. Before the first match, everyone predicts the winner.
import { seat } from './seat.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { isRude } from '../names.js';
import { audPick, audMine, audFav, audCount } from './aud.js';
import { winnerLine, winnerSay, topNames, line } from './say.js';
import { freshFirst, remember } from './cards.js';
import { pick2 } from '../pick2.js';
import { bank, fresh } from './bot-brain.js';

// The game's own stylesheet (css/bracket.css) and rendered pieces (art/bracket/), added once on any page that loads the game.
const CSS_V = '2026-12-23-half';
if (typeof document !== 'undefined' && !document.getElementById('css-bracket')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-bracket', rel: 'stylesheet', href: new URL('../../css/bracket.css?v=' + CSS_V, import.meta.url).href }));

export const REV = '2026-12-23-shared';   // the same answer from two people is one entry that pays both (was '2026-12-19-two')
export const meta = {
  id: 'bracket', name: 'Bracket Battle', min: 4, max: 16, blurb: 'Your answers fight it out in a knockout bracket. The room votes every match.' };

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
  // 23 Dec
  'The worst thing to find in a sandwich',
  'The best way to end an awkward silence',
  'The worst thing to order for the whole table',
  'The best thing to find in a coat you forgot about',
  'The worst thing to hear through a hotel wall',
  'The best thing to do with a day off',
  'The worst thing to lose on a camping trip',
  'The best sign to hang on your bedroom door',
  'The worst thing to say to a new neighbor',
  'The best thing about being a cat',
  'The worst thing to run out of',
  'The best thing to bring to a boring meeting',
  'The worst thing to be stuck behind in line',
  'The worst place to hold a birthday party',
  'The best thing to put in a vending machine',
  'The worst thing to do on a first day at school',
  'The best thing to have a lifetime supply of',
  'The worst thing to put on wheels',
  'The best thing to do when the power goes out',
  'The worst thing to be known for in a small town',
  'The best new Olympic sport',
  'The worst thing to use as a pillow',
  'The best thing to say when you forget someone\'s name',
  'The worst thing to pack in a lunch box',
  'The best thing about winter',
  'The worst thing to sit on',
  'The worst thing to spill on a white couch',
  'The best thing to teach a robot',
  'The worst thing to hear from your barber',
  'The best thing to hide in a secret room',
];
export const TIMES = { write: 60000, predict: 30000, vote: 22000, result: 9000, settle: 4900, coin: 1100, champ: 9000 };   // coin: a tie's coin flip, one more beat before the punch
export const TIMESUP_CLIP = ['write'];   // no ringing clock over a match's result, up to fifteen times a game (26 Dec)
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || (String(pid).startsWith('house#') ? 'The house' : 'Someone');
// Entries (19 Dec review picks): at 3 to 4 players everyone writes two answers (the second is '<pid>#2'), and house
// answers ('house#<k>') fill the tree so nobody gets a bye. An entry's points go to its owner; the house scores nothing.
export const TWO_UPTO = 4, HOUSE_UPTO = 8;   // house answers only in brackets of up to 8 (a 16-slot bracket filled up ran past 9 minutes)
const ownerOf = eid => (String(eid).startsWith('house#') ? null : String(eid).split('#')[0]);
// The same answer from two people goes in once and belongs to both (Tom, 23 Dec): s.co[entry] = the others who wrote it.
const ownersOf = (s, eid) => (ownerOf(eid) ? [ownerOf(eid), ...(s.co?.[eid] || [])] : []);
const owns = (s, pid, eid) => ownersOf(s, eid).includes(pid);
const andList = a => (a.length < 3 ? a.join(' & ') : `${a.slice(0, -1).join(', ')} & ${a[a.length - 1]}`);
const byOf = (s, eid) => andList(ownerOf(eid) ? ownersOf(s, eid).map(p => nameOf(s, p)) : [nameOf(s, eid)]);
const sameAs = t => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/^(a|an|the) /, '') || String(t).trim();   // "The moon!" is "moon"
const needOf = s => (s.two ? 2 : 1);
const mineOf = (s, pid) => [pid, pid + '#2'].slice(0, needOf(s));
const wrote = (s, pid) => mineOf(s, pid).every(e => s.answers[e]);
const addPts = (s, eid, n) => ownersOf(s, eid).forEach(o => { if (s.scores[o] !== undefined) s.scores[o] += n; });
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
function startRound(s, now) { s.two = s.players.length <= TWO_UPTO; s.answers = {}; s.co = {}; s.picks = {}; s.slots = null; s.entrants = null; s.m = 0; s.champ = null; s.phase = 'write'; s.round++; s.deadline = now + TIMES.write; }
// The bracket is a real tree (C123, C124, 8 Dec): 4, 8 or 16 slots (16 above 8 players, so nobody misses the draw).
// Empty slots are byes, spread over both halves; the tree's left half and right half meet in the final.
const spread = h => { let o = [0]; while (o.length < h) o = o.flatMap(x => [x, x + o.length]); return o; };   // 0,2,1,3…
export const sizeFor = n => (n <= 4 ? 4 : n <= 8 ? 8 : 16);
export const UNDERDOG = 250;   // C034: an answer fewer people backed to win it all beats the favorite
function build(s, now, rnd) {
  // Only what people wrote is theirs. A blank used to get a stock answer that scored for them, so somebody who had left did
  // better than the people playing (play-test, 23 Dec).
  // House answers fill every empty slot, so there are no byes.
  const own = [], firstOf = new Map(); s.co = {};
  for (const e of s.players.flatMap(p => mineOf(s, p.pid)).filter(e => s.answers[e])) {
    const k = sameAs(s.answers[e]), first = firstOf.get(k);
    if (!first) { firstOf.set(k, e); own.push(e); } else if (!owns(s, ownerOf(e), first)) (s.co[first] ||= []).push(ownerOf(e));
  }
  const size0 = sizeFor(Math.min(16, own.length)), free = l => shuffle(l.filter(t => !firstOf.has(sameAs(t))), rnd);
  const spare = [...free(bank().BRACKET?.[PROMPTS[s.prompts[s.r]]] || []), ...free(FILL)];   // answers to this very prompt first (22 Dec)
  for (let k = 0; size0 <= HOUSE_UPTO && own.length + k < size0; k++) s.answers['house#' + k] = spare[k % spare.length];
  const all = [...own, ...Object.keys(s.answers).filter(e => e.startsWith('house#'))];
  const ids = shuffle(all, rnd).slice(0, 16);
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
// Nobody votes on their own answer. When every player wrote one of the two, everybody votes, or the match would have no votes.
const voters = (s, m) => { const all = s.players.map(p => p.pid), free = all.filter(p => !owns(s, p, m.a) && !owns(s, p, m.b)); return free.length ? free : all; };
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
  if (m.under && ownerOf(m.win)) (s.reel ||= []).push({ kind: 'under', q: s.prompts[s.r], text: s.answers[m.win], over: s.answers[lose], by: ownerOf(m.win), bys: ownersOf(s, m.win), got: Object.keys(m.votes).filter(p => m.votes[p] === m.win), gap: backers(s, lose) - backers(s, m.win), n: n[m.win] });   // for the highlight reel
  s.slots[s.rd + 1][m.k] = m.win;
  s.live = s.live.filter(p => p !== lose);
  const coin = m.tie ? TIMES.coin : 0; s.settled = false; s.settleAt = now + TIMES.settle + coin;   // phones say how it went once the TV has shown it
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result + coin;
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
  for (const e of s.entrants) if (ownerOf(e) && reach(e) > 1) ownersOf(s, e).forEach(pid => (s.cinders ||= []).push({ pid, text: s.answers[e], reach: reach(e), backers: backers(s, e) }));
  s.right = Object.entries(s.picks).filter(([, v]) => v === s.champ).map(([p]) => p);
  s.right.forEach(p => (s.scores[p] += 1000));
  (s.reel ||= []).push({ kind: 'champ', q: s.prompts[s.r], text: s.answers[s.champ], by: ownerOf(s.champ), bys: ownersOf(s, s.champ), got: s.right.slice() });   // for the highlight reel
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
  } else if (s.phase === 'predict' && a.type === 'pick' && s.entrants.includes(a.pick) && !owns(s, pid, a.pick)) {
    s.picks[pid] = a.pick;
    if (s.players.every(p => s.picks[p.pid] || s.entrants.every(e => owns(s, p.pid, e)))) openVote(s, now);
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
export function tick(s, now = Date.now(), rnd = Math.random) { if (s.phase === 'result' && s.settled === false && now >= s.settleAt) { s.settled = true; return s; } return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const prompt = s => PROMPTS[s.prompts[Math.min(s.r, s.prompts.length - 1)]];
export function narration(s) {
  if (s.phase === 'write') return `${s.r === 0 ? 'Bracket Battle! ' : 'Next bracket. '}${prompt(s)}. Type your answer.`;
  if (s.phase === 'predict') return 'The bracket is set. Which answer will win it all? Pick one that is not yours.';
  if (s.phase === 'vote') { const m = cur(s); return `${s.stage}. ${s.answers[m.a]}, or ${s.answers[m.b]}?`; }
  // A recorded line opens each result (review 8 Dec: every match result was silent; the answers are typed, so unvoiced).
  if (s.phase === 'result') { const m = cur(s); return `${line('in')} ${s.answers[m.win]} moves on${m.tie ? ', on a coin flip' : ''}.`; }
  if (s.phase === 'champ') return `The champion is ${s.answers[s.champ]}, by ${byOf(s, s.champ)}!${s.right.length ? ` ${s.right.map(p => nameOf(s, p)).join(' and ')} called it.` : ' Nobody saw that coming.'}`;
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
  if (v.phase === 'write' && !v.mine) return { type: 'answer', text: fresh(v, v.prompt + v.got, bank().BRACKET?.[v.prompt], FILL, rnd) };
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
// Sixteen answers are too small to read across a room when the whole bracket stands under a match (Tom, 23 Dec: show half at
// a time). Round one shows the half its match is in, drawn as a bracket of eight that ends at the final's door; from the
// quarter-finals on, round one is over and its column goes. The prediction screen shows everything.
function treeNow(s) {
  const t = tree(s);
  if (t.size !== 16 || s.phase === 'predict') return t;
  if (s.rd === 0 && cur(s)) { const right = cur(s).k >= 4; return { size: 8, half: right ? 2 : 1, cols: t.cols.slice(0, 4).map(c => (right ? c.slice(c.length / 2) : c.slice(0, c.length / 2))) }; }
  return { size: 8, late: 1, cols: t.cols.slice(1) };
}
export function endAwards(s) {
  const c = (s.cinders || []).filter(x => x.backers === 0).sort((a, b) => b.reach - a.reach)[0];
  return c ? [['👠 Cinderella', nameOf(s, c.pid), `“${c.text}” went far with nobody backing it`]] : [];
}
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, round: s.round, r: s.r + 1, of: s.prompts.length, prompt: prompt(s), scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (s.phase === 'write') { v.done = s.players.filter(p => wrote(s, p.pid)).map(p => p.name); v.two = !!s.two; v.total = s.players.length; }
  if (s.entrants) { v.tree = treeNow(s); v.stage = s.stage; }
  if (s.phase === 'predict') { v.n = Object.keys(s.picks).length; v.total = s.players.length; }
  if (s.phase === 'vote' || s.phase === 'result') {
    const m = cur(s), done = s.phase === 'result';
    v.match = [m.a, m.b].map(p => ({ text: s.answers[p], name: done ? byOf(s, p) : null, shared: done && ownersOf(s, p).length > 1, votes: done ? m.count[p] : null, won: done && m.win === p, house: !ownerOf(p), voters: done ? Object.entries(m.votes).filter(([, x]) => x === p).map(([q]) => nameOf(s, q)) : [] }));   // who voted which way (Tom, 3 Dec)
    // The favorite is the answer more players picked to win it all (C034); beating it pays the underdog bonus.
    const fa = backers(s, m.a), fb = backers(s, m.b);
    v.match.forEach((x, i) => { x.picks = i ? fb : fa; x.fav = (i ? fb > fa : fa > fb); x.under = done && m.under && m.win === (i ? m.b : m.a); });
    v.tie = done && m.tie; v.n = Object.keys(m.votes).length; v.total = voters(s, m).length; v.mi = s.m + 1; v.mof = s.queue.length;
  }
  if (s.phase === 'champ' || s.phase === 'over') { v.champ = s.champ ? { text: s.answers[s.champ], name: byOf(s, s.champ), shared: ownersOf(s, s.champ).length > 1, house: !ownerOf(s.champ) } : null; v.right = (s.right || []).map(p => nameOf(s, p)); }
  return v;
}
const withOf = (s, pid, eid) => andList(ownersOf(s, eid).filter(p => p !== pid).map(p => nameOf(s, p)));
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, prompt: prompt(s), score: s.scores[pid] };
  if (s.phase === 'write') { v.mine = wrote(s, pid) ? mineOf(s, pid).map(e => s.answers[e]).join(' · ') : null; v.need = needOf(s); v.got = mineOf(s, pid).filter(e => s.answers[e]).length; }
  if (s.phase === 'predict') { v.options = s.entrants.filter(p => !owns(s, pid, p)).map(p => ({ id: p, text: s.answers[p] })); v.picked = s.picks[pid] || null; const sh = s.entrants.find(e => owns(s, pid, e) && ownersOf(s, e).length > 1); if (sh) v.shared = { text: s.answers[sh], with: withOf(s, pid, sh) }; }
  if (s.phase === 'vote') { const m = cur(s); v.canVote = voters(s, m).includes(pid); v.voted = m.votes[pid] || null; v.a = { id: m.a, text: s.answers[m.a] }; v.b = { id: m.b, text: s.answers[m.b] }; }
  // Your own part of what the TV just showed (22 Dec): your answer's votes and points, or whether your vote went through.
  if (s.phase === 'result' && s.settled) { const m = cur(s), me = [m.a, m.b].find(e => owns(s, pid, e)), won = me === m.win; if (me) v.mineUp = { text: s.answers[me], votes: m.count[me], won, pts: m.count[me] * 100 + (won && m.under ? UNDERDOG : 0), under: won && m.under, with: withOf(s, pid, me) }; else if (m.votes[pid]) v.backed = m.votes[pid] === m.win; }
  if (s.phase === 'champ') { v.called = (s.right || []).includes(pid); v.champMine = owns(s, pid, s.champ); v.guess = s.picks[pid] ? s.answers[s.picks[pid]] : null; }
  if (s.phase === 'over') { const r = ranking(s); v.winLine = winnerLine(r); v.first = r[0].score === s.scores[pid]; v.tied = v.first && topNames(r).length > 1; }
  return v;
}

// How wide a letter is in the bold Outfit the plates use, in ems (measured by eye on the safe side), and the biggest
// size at which a text fits a plate w x h without being cut off. Everything here is in thousandths of the bracket's
// width, so the drawing is the same on every screen.
const wide = c => (/[ilj.,'!|:;]/.test(c) ? 0.3 : /[ftr ()-]/.test(c) ? 0.4 : /[mwMWQO@&%]/.test(c) ? 0.9 : /[A-Z0-9]/.test(c) ? 0.7 : c > '\u2e80' ? 1.05 : 0.6);
export function plateFont(text, w, h, max) {
  const words = String(text).split(/\s+/).map(x => [...x].reduce((a, c) => a + wide(c), 0));
  for (let f = max; f > 7; f -= 0.5) {
    let lines = 1, x = 0, ok = true;
    for (const len of words) { if (len * f > w) { ok = false; break; } if (x && x + (0.3 + len) * f > w) { lines++; x = len * f; } else x += (x ? 0.3 * f : 0) + len * f; }
    if (ok && lines * f * 1.08 <= h) return f;
  }
  return 7;
}
// A row's height for each size of bracket: [the big drawing, the one under a match].
const ROW = { 4: [128, 88], 8: [80, 49], 16: [40, 28] };
// The bracket (C124; the championship board, 21 Dec, Tom: "I want them to look fancier"): two halves meet at the trophy.
// Every slot is a rendered nameplate: the pair's first answer red, its second blue (the same corners as the big cards
// above), the two finalists gold, a brass-rimmed empty slot until somebody earns it. Lines are brass and light up
// gold behind every winner. Columns hold the rounds from the outside in; the lines are one SVG stretched over the grid.
// punch: the reveal beat the loser goes on: the third, or the fourth after a tie's coin (26 Dec, Tom: the wait before it was dead air).
function drawTree(t, mini, key, punch = 3) {
  const D = Math.log2(t.size), W = [], cols = [], row = ROW[t.size][mini ? 1 : 0], H = (row * t.size) / 2;
  const w0 = t.size === 16 ? 4.2 : t.half || t.late ? 2.3 : 1.75, w1 = t.size === 16 ? 0.7 : t.half || t.late ? 1.3 : 1.45;   // sixteen: only the prediction screen draws them all, so the names get the width
  for (let r = 0; r < D; r++) { cols.push({ r, side: 'l' }); W.push(r ? w1 : w0); }
  cols.push({ r: D, side: 'c' }); W.push(1.6);
  for (let r = D - 1; r >= 0; r--) { cols.push({ r, side: 'r' }); W.push(r ? w1 : w0); }
  const sum = W.reduce((a, b) => a + b, 0), x0 = []; W.reduce((a, w, i) => ((x0[i] = (100 * a) / sum), a + w), 0);
  const wd = i => (100 * W[i]) / sum, PAD = t.size === 16 ? 0.055 : 0.07;
  const slotsOf = c => { const rw = t.cols[c.r]; if (c.side === 'c') return rw; const h = rw.length / 2; return c.side === 'l' ? rw.slice(0, h) : rw.slice(h); };
  const yOf = (j, m) => (100 * (j + 0.5)) / m;
  let path = '', lit = '', late = '', hot = '';
  cols.forEach((c, ci) => {
    if (c.side === 'c') return;
    const sl = slotsOf(c), m = sl.length, ni = ci + (c.side === 'l' ? 1 : -1), up = slotsOf(cols[ni]);
    const edge = c.side === 'l' ? x0[ci] + wd(ci) * (1 - PAD) : x0[ci] + wd(ci) * PAD;
    const mid = c.side === 'l' ? x0[ni] : x0[ci];   // the border between this column and the next one in
    const into = c.side === 'l' ? x0[ni] + wd(ni) * PAD : x0[ni] + wd(ni) * (1 - PAD);
    sl.forEach((o, j) => {
      if (o.e === 'bye') return;
      const y = yOf(j, m), last = c.r === D - 1, ym = last ? 50 : yOf(j >> 1, m / 2), next = up[last ? 0 : j >> 1];
      const d = last ? `M${edge} 50H${into}` : `M${edge} ${y}H${mid}V${ym}H${into}`;
      path += d;
      if (o.t === undefined) return;
      if (next.late) { if (!o.lose) late += d; } else if (next.t !== undefined) { if (!o.out) lit += d; } else if (o.now) hot += d;
    });
  });
  const slot = (o, c, j) => {
    const cw = (1000 * W[c.side === 'c' ? D : c.side === 'l' ? c.r : 2 * D - c.r]) / sum, cell = c.side === 'c' ? H : H / slotsOf(c).length;
    // Later rounds have more room above and below, so their plates are taller and a long answer still fits.
    const ph = c.side === 'c' ? Math.min(H * 0.36, row * 1.5) : c.r === 0 ? row * 0.88 : Math.min(cell * 0.8, row * (t.size === 4 ? 1.1 : 1.4));
    const inner = [cw * (1 - 2 * PAD) - 22, ph - 9], size = x => `height:${ph.toFixed(1)}u;font-size:${plateFont(x, ...inner, c.side === 'c' ? 27 : mini ? 22 : 27)}u`.replace(/([\d.]+)u/g, (_, n) => (n / 10).toFixed(2) + 'cqw');
    const cup = c.side === 'c' && t.half ? '<small class="bk-door">To the final</small>' : c.side === 'c' ? `<em class="bk-cup${o.e === undefined && !o.late ? ' up' : ''}"></em>` : '';
    const col = c.side === 'c' ? 'gold champ' : c.r === D - 1 && D > 1 && !t.half ? 'gold' : (c.side === 'r' && slotsOf(c).length === 1 ? 1 : j % 2) ? 'blue' : 'red';
    if (o.e !== undefined) return o.e === 'bye' ? '' : c.side === 'c' && !t.half ? cup : `${cup}<i class="bk-tbd" style="${size('')}"></i>`;
    // The winner's plate slides in from the slot it just won (dx, dy: where that slot is).
    if (o.late) { const from = c.side === 'c' ? (t.cols[D - 1][0].lose ? 1 : -1) : c.side === 'l' ? -1 : 1, prev = t.cols[c.r - 1], base = c.side === 'r' ? prev.length / 2 : 0, dy = c.side === 'c' ? 0 : (prev[base + j * 2].lose ? 1 : -1) * cell / 4;
      return `${cup}${c.side === 'c' && !t.half ? '' : `<i class="bk-tbd" style="${size('')}"></i>`}<b class="bk-new ${col}" data-beat="${punch}" style="${size(o.t)};--dx:${from * 100}%;--dy:${(dy / 10).toFixed(2)}cqw">${esc(o.t)}</b>`; }
    return `${cup}<b class="${col}${o.out ? ' out' : ''}${o.now ? ' now' : ''}" style="${size(o.t)}" ${o.lose ? `data-beat="${punch}" data-beat-class="out"` : ''} data-pop="${key}-${c.side}${c.r}-${j}"><span>${esc(o.t)}</span></b>`;
  };
  const svg = (cls, d, extra = '') => (d ? `<path class="${cls}" d="${d}" ${extra}/>` : '');
  return `<div class="bkwrap"><div class="bkdraw s${t.size}${mini ? ' mini' : ''}" style="--pad:${100 * PAD}%;height:${(H / 10).toFixed(2)}cqw;grid-template-columns:${W.map(w => w + 'fr').join(' ')}">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${svg('bed', path)}${svg('brass', path)}${svg('hot', hot)}${svg('lit', lit)}${svg('lit', late, `data-beat="${punch}"`)}</svg>
    ${cols.map(c => `<div class="bkcol ${c.side}">${slotsOf(c).map((o, j) => `<div class="bkcell">${slot(o, c, j)}</div>`).join('')}</div>`).join('')}</div></div>`;
}

// The two fight cards (21 Dec): red corner and blue corner. In a result the names land, then the votes, then the
// winner's glove comes out from behind its card and knocks the loser off the screen (Tom: "have the punching animation
// knock the losing card off the top large cards"). An empty mount with the loser's name stays, so a late look still
// tells who lost. A tie spins a coin, red one side and blue the other, before the punch.
function faceOff(v) {
  const res = v.phase === 'result', punch = v.tie ? 4 : 3, w = v.match.findIndex(a => a.won);
  const card = (a, i) => {
    const o = v.match[1 - i], tag = a.fav ? '<div class="bk-tag fav">🔮 Favorite</div>' : o.fav ? '<div class="bk-tag">Underdog</div>' : '';
    const votes = `${a.votes} vote${a.votes === 1 ? '' : 's'}`;
    return `<div class="bkside ${i ? 'blue' : 'red'}">${res && !a.won ? `<div class="bkmount" data-beat="${punch}" data-beat-class="on"><b>${esc(a.text)}</b><span>${esc(a.name)} · ${votes}</span></div>` : ''}
      <div class="bkcard" ${res ? `data-beat="${punch}" data-beat-class="${a.won ? 'won' : 'lost'}"` : ''}>${tag}<div class="bk-text" style="--f:${plateFont(a.text, 540, res ? 80 : 96, res ? 46 : 50)}px">${esc(a.text)}</div>
      ${res ? `<div class="bk-by" data-beat="1">${esc(a.name)}</div><div class="bk-votes" data-beat="2"><span><b>${a.votes}</b> vote${a.votes === 1 ? '' : 's'}</span>${a.votes && !a.house ? `<em>+${(a.votes * 100).toLocaleString()}${a.shared ? '<small> each</small>' : ''}</em>` : ''}<div class="fa-voters">${(a.voters || []).map((n, j) => `<i class="sfmini fa-slam" style="--j:${j}" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('')}</div></div>` : ''}
      ${a.won ? `<div class="bk-adv" data-beat="${punch}"><b>${v.stage === 'Final' ? 'CHAMPION' : 'ADVANCES'}</b>${a.under && !a.house ? `<span>Underdog +${UNDERDOG}</span>` : ''}</div>` : ''}</div></div>`;
  };
  return `<div class="bkface ${v.phase}">${card(v.match[0], 0)}<div class="bkvs">${v.tie ? `<div class="bkcoin ${w ? 'blue' : 'red'}" data-beat="3"><i></i><i></i></div>` : ''}</div>${card(v.match[1], 1)}${res ? `<div class="bkpunch ${w ? 'blue' : 'red'}" data-beat="${punch}" data-beat-class="go" data-beat-snd="noise-punch@430"><i class="glove"></i><i class="hit"></i></div>` : ''}</div>`;
}

export function renderTV(v, el) {
  document.body.classList.toggle('day', ['result', 'champ', 'over'].includes(v.phase));
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const tree = v.tree ? drawTree(v.tree, v.phase !== 'predict', `bk${v.r}${v.tree.half || ''}${v.tree.late ? 'l' : ''}`, v.tie ? 4 : 3) : '';
  let h = `<div class="bkhead"><p class="cat">Bracket ${v.r} of ${v.of}${v.stage && v.phase !== 'write' ? ` · ${esc(v.stage)}${v.tree?.half ? `, ${v.tree.half === 1 ? 'first' : 'second'} half` : ''}` : ''}</p><div class="cq">${esc(v.prompt)}</div></div>`;
  const foot = (say, meter, btn) => `<div class="bkfoot"><p class="say">${say}</p>${meter === null ? '' : `<div class="meter"><span style="width:${meter}%"></span></div>`}<button class="btn ghost" data-host="next">${btn}</button></div>`;
  if (v.phase === 'write') h += `<p class="say">${v.two ? 'Type two answers on your phone. Both go into the bracket.' : 'Type your answer on your phone. It goes into the bracket.'}</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</p><div class="roster">${v.done.map(n => `<div class="chip skdone" data-pop="in-${v.r}-${esc(n)}">✓ ${esc(n)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Build the bracket</button>
    <div class="how"><h3>How to play</h3><ol><li>Everyone answers the same prompt.</li><li>Predict which answer will win the whole bracket (not your own).</li><li>Answers face off two at a time and the room votes. Winners move on.</li><li>Points for every vote your answer gets, +250 for an underdog that beats the favorite, a bonus for the champion, and a big bonus for predicting it.</li></ol></div>`;
  if (v.phase === 'predict') h += tree + foot(`Which answer wins it all? Predict on your phone. <span class="clock">${v.left}</span>`, (100 * v.n) / v.total, 'Start the matches');
  if (v.phase === 'vote') h += faceOff(v) + tree + foot(`Match ${v.mi} of ${v.mof}: vote on your phone! <span class="clock">${v.left}</span>`, v.total ? (100 * v.n) / v.total : 0, 'Close voting');
  if (v.phase === 'result') h += faceOff(v) + tree + foot(v.tie ? '<span data-beat="3">A tie! A coin flip settles it.</span>' : '', null, 'Next');
  if (v.phase === 'champ') h += `<div class="bkchamp"><i class="bk-cup"></i><div><small>Champion</small><b style="--f:${plateFont(v.champ.text, 760, 130, 92)}px">${esc(v.champ.text)}</b><span>by ${esc(v.champ.name)}${v.champ.house ? '' : ` <em>+500${v.champ.shared ? ' each' : ''}</em>`}</span></div></div>${tree}${foot(v.right.length ? `🔮 Called it: <b class="win">${v.right.map(esc).join(', ')}</b> (+1,000)` : 'Nobody predicted that one!', null, 'Next')}`;
  // The shared end screen draws the podium (review 8 Dec: the game's own sat hidden underneath and crowned one of a tie).
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage bkgame ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = v.phase === 'over' ? '' : `<p class="muted">${esc(v.prompt)}</p>`;   // the end screen isn't about the last prompt
  if (v.phase === 'write') h += v.mine ? `<h2>Sent in!</h2><p class="say">“${esc(v.mine)}”</p>` : `${v.need > 1 ? `<p class="say">${v.got ? 'Now your second answer.' : 'Two answers each this time: both go in the bracket.'}</p>` : ''}<form id="bf"><input id="ba" maxlength="40" autocomplete="off" placeholder="${v.need > 1 ? (v.got ? 'Your second answer' : 'Your first answer') : 'Your answer'}" required><button class="btn">Send it in</button></form>`;
  else if (v.phase === 'predict') h += v.picked ? `<h2>Prediction locked 🔮</h2><p class="say">Answers nobody picked are underdogs: beating a favorite pays +250.</p>${v.shared ? `<p class="muted">${esc(v.shared.with)} also wrote “${esc(v.shared.text)}”. You each get its points.</p>` : ''}` : `<h2>Who wins it all?</h2><div class="bkpicks ${v.options.length > 7 ? 'two' : ''}">${v.options.map(o => `<button class="btn ghost" data-pick="${esc(o.id)}">${esc(o.text)}</button>`).join('')}</div>`;
  else if (v.phase === 'vote') h += !v.canVote ? '<h2>Your answer is up!</h2><p class="say">Fingers crossed.</p>' : v.voted ? '<h2>Voted ✓</h2>' : `<h2>Which is better?</h2>${pick2([{ d: `data-vote="${esc(v.a.id)}"`, pic: 'art/bracket/glove-red.webp', t: esc(v.a.text), tone: 'red' }, { d: `data-vote="${esc(v.b.id)}"`, pic: 'art/bracket/glove-blue.webp', t: esc(v.b.text), tone: 'blue' }])}`;
  else if (v.phase === 'champ') h += `<h2 class="${v.called || v.champMine ? 'win' : ''}">${v.champMine ? 'Your answer is the champion! +500' : v.called ? 'You called it! +1,000' : 'We have a champion'}</h2>${v.champMine && v.called ? '<p class="say">And you called it: +1,000 more.</p>' : !v.called && v.guess ? `<p class="say">You had picked “${esc(v.guess)}”.</p>` : ''}`;
  else if (v.phase === 'result' && v.mineUp) h += `<h2 class="${v.mineUp.won ? 'win' : ''}">${v.mineUp.won ? 'You go through!' : 'Knocked out'} +${v.mineUp.pts}</h2><p class="say">“${esc(v.mineUp.text)}” got ${v.mineUp.votes} vote${v.mineUp.votes === 1 ? '' : 's'}, 100 points each${v.mineUp.under ? ', plus 250 for beating a favorite' : ''}.${v.mineUp.with ? ` ${esc(v.mineUp.with)} wrote it too and gets the same.` : ''}</p>`;
  else if (v.phase === 'result' && v.backed !== undefined) h += `<h2>${v.backed ? 'Your pick goes through' : 'Your pick is out'}</h2><p class="say">Next matchup coming up.</p>`;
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

// The highlight reel (js/reel.js): the biggest upset, then the champions (the one more people saw coming goes last).
export function reelPicks(s) {
  const all = s.reel || [], champs = all.filter(x => x.kind === 'champ' && x.by).sort((a, b) => a.got.length - b.got.length).slice(-2), up = all.filter(x => x.kind === 'under' && !champs.some(c => c.q === x.q && c.by === x.by && c.text === x.text)).sort((a, b) => b.gap - a.gap || b.n - a.n)[0];
  return [up, ...champs].filter(Boolean);
}
export function reel(s) {
  return reelPicks(s).map(x => x.kind === 'under'
    ? quote({ kick: 'The upset of the game', ask: PROMPTS[x.q], text: x.text, by: (x.bys || [x.by]).map(p => nameOf(s, p)), crowd: x.got.map(p => nameOf(s, p)), foot: `It beat “${x.over}”`, end: 'cheer' })
    : quote({ kick: 'Nothing could beat this', ask: PROMPTS[x.q], text: x.text, by: (x.bys || [x.by]).map(p => nameOf(s, p)), crowd: x.got.map(p => nameOf(s, p)), foot: x.got.length ? (x.got.length === 1 ? 'One player saw it coming' : `${x.got.length} players saw it coming`) : 'Nobody saw it coming', end: 'cheer' }));
}

// Somebody arriving mid-game (js/games/seat.js).
export const seatNow = s => s.phase === 'write' && !!s.two === (s.players.length + 1 <= TWO_UPTO);
export function addPlayer(s, p) { seat(s, p); }
