// House Divided (once called Split the Room; renamed because another company's game has that name): finish a what-if question so the room splits as close to 50/50 as possible.
// "You can fly, but ____. Do you take the power?" Everyone votes; the closer to a tie, the more you score.
import { askSpelling } from '../tidy.js';
import { voterFaces } from '../reveal.js';
import { esc } from '../ui.js';
import { isRude } from '../names.js';

import { freshOrder } from './cards.js';
import { audPick, audMine, audMark, audQuiz, audQuizLine, audCount, audFav, audTally } from './aud.js';
export const meta = {
  id: 'split',
  name: 'House Divided',
  min: 3,
  max: 16,
  blurb: 'Finish the what-if so the room splits right down the middle.',
};

export const PROMPTS = [
  'You can fly, but ____. Do you take the power?', 'You win a free vacation, but ____. Do you go?', 'You can eat any food without gaining weight, but ____. Deal?',
  'You get a pet dragon, but ____. Do you keep it?', 'You can read minds, but ____. Do you want it?', 'You get $10,000 right now, but ____. Do you take it?',
  'You can talk to animals, but ____. Do you accept?', 'You never have to sleep again, but ____. Do you sign up?', 'You can be invisible whenever you want, but ____. Yes or no?',
  'You get the best seats at any game, forever, but ____. Do you take them?', 'You can live in a castle for free, but ____. Do you move in?', 'You get to meet your hero, but ____. Do you go?',
  'You can time travel once, but ____. Do you do it?', 'You get unlimited pizza for life, but ____. Deal?', 'You become famous overnight, but ____. Do you want it?',
  'You can teleport anywhere, but ____. Do you use it?', 'You get a robot that does all your chores, but ____. Do you buy it?', 'You can speak every language, but ____. Yes or no?',
  'You can retire tomorrow with plenty of money, but ____. Do you do it?', 'You get to be a kid again for a week, but ____. Do you go back?', 'You can breathe underwater, but ____. Do you take it?',
  'You get a lifetime supply of your favorite candy, but ____. Deal?', 'You can control the weather, but ____. Do you want the job?', 'You get to live on the Moon for a year, but ____. Do you go?',
  'You get a personal chef, but ____. Do you hire them?', 'You can pause time whenever you like, but ____. Do you take it?', 'You never get stuck in traffic again, but ____. Deal?', 'You get a free house, but ____. Do you move in?', 'You can eat dessert for every meal, but ____. Deal?', 'You win front-row concert tickets for life, but ____. Do you take them?', 'You never have to do chores again, but ____. Do you accept?', 'You get a robot that does your work, but ____. Do you keep it?', 'You can teleport anywhere, but ____. Do you want it?', 'You always find a parking spot, but ____. Deal?', 'You get to be on your favorite TV show, but ____. Do you go?', 'You can breathe underwater, but ____. Yes or no?', 'You get an extra hour every day, but ____. Do you take it?', 'You never lose your keys or phone again, but ____. Deal?', 'You get free flights forever, but ____. Do you sign up?', 'You can remember everything you read, but ____. Do you want it?', 'You get to be the boss tomorrow, but ____. Do you accept?', 'You win a year off work, paid, but ____. Do you take it?', 'You get a puppy that never grows up, but ____. Do you keep it?', 'You can always tell when someone is lying, but ____. Do you want it?', 'You get the perfect singing voice, but ____. Deal?', 'You never feel cold again, but ____. Yes or no?', 'You get a treehouse mansion, but ____. Do you move in?',
  // 5 Dec, content depth run
  'You can fly, but only ____. Do you take the power?', 'You get a private jet, but ____. Do you keep it?', 'You can eat anything and it is always delicious, but ____. Deal?',
  'You get a butler for life, but ____. Do you hire him?', 'You win a mansion, but ____. Do you move in?', 'You get a talking dog, but ____. Do you keep it?',
  'You are the best in the world at one sport, but ____. Do you want it?', 'You never have to wait in line again, but ____. Deal?', 'You get a second home at the beach, but ____. Do you take it?',
  'You can see one day into the future, but ____. Do you look?', 'You get a week off every month, but ____. Deal?', 'You can run as fast as a car, but ____. Do you want it?',
  'You get free groceries for life, but ____. Deal?', 'You become the world\'s best cook, but ____. Do you take it?', 'You can stop aging at any age you pick, but ____. Do you do it?',
  'You get a theme park all to yourself for a day, but ____. Do you go?', 'You can instantly learn any instrument, but ____. Yes or no?', 'You get a car that drives itself, but ____. Do you keep it?',
  'You get a swimming pool in the backyard, but ____. Do you say yes?', 'You can redo one day of your life, but ____. Do you do it?', 'You get a dinosaur as a pet, but ____. Do you keep it?',
  'You always win at rock paper scissors, but ____. Deal?', 'You get every streaming service free forever, but ____. Deal?', 'You can grow or shrink to any size, but ____. Do you want it?',
  'You get to name a new country, but ____. Do you accept?', 'You never need to charge your phone again, but ____. Deal?', 'You get a rocket trip to space, but ____. Do you go?',
  'You are given a restaurant of your own, but ____. Do you run it?', 'You can make anyone laugh on command, but ____. Do you want it?', 'You get a closet that restocks with new clothes every week, but ____. Deal?',
  'You never get a cold again, but ____. Yes or no?', 'You get your own island, but ____. Do you move there?', 'You can talk to your younger self for one hour, but ____. Do you do it?',
  'You find a genie with one wish, but ____. Do you make the wish?', 'You get a horse, but ____. Do you keep it?', 'You win a lifetime of free haircuts, but ____. Deal?',
  'You get to host your own TV show, but ____. Do you do it?', 'You can always find the thing you lost, but ____. Do you want it?', 'You get a bed that is always the perfect temperature, but ____. Deal?',
  'You can skip every Monday, but ____. Do you skip them?', 'You get a magic fridge that is always full, but ____. Do you keep it?', 'You become ten years younger, but ____. Do you take it?',
  'You get an elephant-sized allowance of ice cream, but ____. Deal?', 'You can understand babies, but ____. Do you want it?', 'You win a cruise around the world, but ____. Do you go?',
  'You get paid double, but ____. Do you take the job?', 'You get a new kitchen, but ____. Do you say yes?', 'You can jump as high as a house, but ____. Do you want it?',
  'You get a personal driver, but ____. Do you hire them?', 'You are never late again, but ____. Deal?', 'You get a trampoline room, but ____. Do you build it?',
  'You can change your hair just by thinking, but ____. Yes or no?', 'You get a lifetime pass to every museum and zoo, but ____. Do you take it?', 'You wake up fluent in one new language, but ____. Deal?',
  'You get to design your dream house, but ____. Do you build it?', 'You can make it snow whenever you want, but ____. Do you want it?', 'You get a monkey as a helper, but ____. Do you keep it?',
  'You always get the window seat, but ____. Deal?', 'You win a year of free restaurant meals, but ____. Do you accept?', 'You can turn any food into your favorite food, but ____. Deal?',
  'You get a hot tub, but ____. Do you keep it?', 'You become a famous singer, but ____. Do you want it?', 'You can nap anywhere and wake up fresh, but ____. Yes or no?',
  'You get a giant treehouse, but ____. Do you live in it?', 'You never have to cook again, but ____. Deal?', 'You get a camper van and a year to travel, but ____. Do you go?',
  'You get a statue of yourself in the town square, but ____. Do you allow it?', 'You can walk through walls, but ____. Do you take it?', 'You get a front-row parking space everywhere, but ____. Deal?',
  'You get a pet penguin, but ____. Do you keep it?', 'You get to live in any year you choose, but ____. Do you go?', 'You can always pick the fastest checkout line, but ____. Deal?',
  'You get to swap lives with a celebrity for a week, but ____. Do you swap?', 'You get a game room with every game ever made, but ____. Do you take it?', 'You get a never-ending birthday cake, but ____. Deal?',
  'You win a boat, but ____. Do you keep it?', 'You can hear any song just by thinking of it, but ____. Do you want it?', 'You never have to fold laundry again, but ____. Deal?',
];
const FILL = ['you have to wear a clown nose every day', 'you can only eat soup', 'you must sing everything you say', 'a goose follows you everywhere', 'you lose your sense of taste', 'you have to move to Antarctica', 'your phone only plays polka music', 'you sneeze glitter', 'you have to wear socks on your hands', 'every Tuesday you turn into a frog', 'you can never use the internet again', 'your hair turns bright green'];
// Read a friend (Tom, 30 Nov): after voting, guess how one other voter voted (a different one each question). Right: +READ.
export const READ = 200;
export const REV = '2026-11-30-read';
const voters = s => s.players.filter(p => p.pid !== item(s).pid).map(p => p.pid);
export function friendOf(s, pid) {
  const v = voters(s), i = v.indexOf(pid);
  if (v.length < 3 || i < 0) return null;
  return v[(i + 1 + (s.round % (v.length - 1))) % v.length];
}
const doneFor = (s, pid) => s.votes[pid] !== undefined && (!friendOf(s, pid) || s.reads[pid] !== undefined);
export const TIMES = { write: 70000, vote: 20000, result: 6500 };
const ROUNDS = 2;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const splitScore = (yes, no) => (yes + no ? Math.round((2000 * Math.min(yes, no)) / (yes + no)) : 0);
export function cleanFill(t) {
  const x = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  if (x.length < 2) return { ok: false, why: 'Fill in the blank.' };
  if (isRude(x)) return { ok: false, why: 'Keep it family-friendly.' };
  return { ok: true, text: x };
}

export function setup(players, rnd = Math.random, prev = null) {
  const fo = freshOrder(PROMPTS.length, prev, 8, rnd);
  const s = { seenIdx: fo.seenIdx, game: 'split', players: players.map(p => ({ pid: p.pid, name: p.name })), scores: Object.fromEntries(players.map(p => [p.pid, 0])), r: 0, round: 0, deck: fo.order.slice().reverse() };
  startRound(s, Date.now(), rnd);
  return s;
}
function startRound(s, now, rnd) {
  s.items = s.players.map(p => { if (!s.deck.length) s.deck = shuffle([...PROMPTS.keys()], rnd); return { pid: p.pid, prompt: s.deck.pop(), fill: null }; });
  s.k = 0; s.votes = {}; s.result = null;
  s.phase = 'write'; s.round++; s.deadline = now + TIMES.write;
}
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const item = s => s.items[s.k];
const full = (s, it) => PROMPTS[it.prompt].replace('____', it.fill);

function toVote(s, now, rnd) {
  s.items.forEach(it => { if (!it.fill) { it.fill = FILL[Math.floor(rnd() * FILL.length)]; it.auto = true; } });
  s.items = shuffle(s.items, rnd); s.k = 0;
  vote(s, now);
}
function vote(s, now) { s.votes = {}; s.reads = {}; s.result = null; s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote; }
function result(s, now) {
  const af = audFav(s, 'h' + s.round);   // the audience's side counts as one more vote
  const yes = Object.values(s.votes).filter(Boolean).length + (af === 'y' ? 1 : 0), no = Object.values(s.votes).filter(v => v === false).length + (af === 'n' ? 1 : 0);
  const pts = splitScore(yes, no);
  s.scores[item(s).pid] += pts;
  const reads = voters(s).map(pid => { const f = friendOf(s, pid); return f && s.reads?.[pid] !== undefined && s.votes[f] !== undefined ? { pid, f, right: s.reads[pid] === s.votes[f] } : null; }).filter(Boolean);
  reads.forEach(r => { if (r.right) s.scores[r.pid] += READ; });
  s.result = { yes, no, pts, reads };
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
function next(s, now, rnd) {
  s.k++;
  if (s.k < s.items.length) return vote(s, now);
  s.r++;
  if (s.r >= ROUNDS) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  startRound(s, now, rnd);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.scores.hasOwnProperty(pid)) return s;
  if (s.phase === 'write' && a.type === 'fill') {
    const it = s.items.find(x => x.pid === pid);
    const r = cleanFill(a.text);
    if (!it || it.fill || !r.ok) return s;
    it.fill = r.text;
    if (s.items.every(x => x.fill)) toVote(s, now, rnd);
  } else if (s.phase === 'vote' && a.type !== 'read' && pid !== item(s).pid && typeof a.yes === 'boolean') {
    s.votes[pid] = a.yes;
    if (s.players.every(p => p.pid === item(s).pid || doneFor(s, p.pid))) result(s, now);
  } else if (s.phase === 'vote' && a.type === 'read' && friendOf(s, pid) && s.votes[pid] !== undefined && typeof a.yes === 'boolean') {
    (s.reads ||= {})[pid] = a.yes;
    if (s.players.every(p => p.pid === item(s).pid || doneFor(s, p.pid))) result(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'write') toVote(s, now, rnd);
  else if (s.phase === 'vote') result(s, now);
  else if (s.phase === 'result') next(s, now, rnd);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  if (s.phase === 'write') return s.r === 0 ? 'Welcome to House Divided! Finish your what-if question so the room splits right down the middle. A perfect fifty-fifty scores the most!' : 'Round two! Points count double. Just kidding. Same rules.';
  if (s.phase === 'vote') return full(s, item(s));
  if (s.phase === 'result') return s.result.yes === s.result.no && s.result.yes ? 'A perfect split!' : s.result.yes && s.result.no ? '' : 'Everyone agreed. No points!';
  if (s.phase === 'over') return `${ranking(s)[0].name} splits the room best!`;
  return '';
}
export function cue(s) {
  if (s.phase === 'write') return { sound: 'join', wait: 700, title: s.r === 0 ? 'House Divided' : 'Round 2', sub: 'Aim for 50/50' };
  if (s.phase === 'vote') return { sound: 'vote', wait: 400 };
  if (s.phase === 'result') return { sound: s.result.pts >= 1600 ? 'win' : s.result.pts ? 'safe' : 'lose', wait: 500, fx: s.result.yes && s.result.yes === s.result.no ? 'confetti' : null };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: `${ranking(s)[0].name} wins`, tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'write' && !v.sent) return { type: 'fill', text: FILL[Math.floor(rnd() * FILL.length)] };
  if (v.phase === 'vote' && !v.mine && v.voted === null) return { type: 'vote', yes: rnd() < 0.5 };
  if (v.phase === 'vote' && !v.mine && v.friend && v.read === null) return { type: 'read', yes: rnd() < 0.5 };
  return null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (s.phase === 'write') { v.done = s.items.filter(i => i.fill).map(i => nameOf(s, i.pid)); v.waiting = s.items.filter(i => !i.fill).map(i => nameOf(s, i.pid)); }
  if (s.phase === 'vote' || s.phase === 'result') { const it = item(s); v.parts = PROMPTS[it.prompt].split('____'); v.fill = it.fill; v.by = nameOf(s, it.pid); v.k = s.k + 1; v.of = s.items.length; v.n = Object.keys(s.votes).length; v.total = s.players.length - 1; }
  if (s.phase === 'result') { v.yesBy = s.players.filter(p => s.votes[p.pid] === true || s.votes[p.pid] === 'yes').map(p => p.name); v.noBy = s.players.filter(p => s.votes[p.pid] === false || s.votes[p.pid] === 'no').map(p => p.name); v.result = s.result; v.reads = (s.result.reads || []).map(r => ({ name: nameOf(s, r.pid), friend: nameOf(s, r.f), right: r.right })); }
  return v;
}
export function phoneView(s, pid) {
  if (!s.scores.hasOwnProperty(pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, round: s.round, score: s.scores[pid] };
  if (s.phase === 'write') { const it = s.items.find(x => x.pid === pid); v.parts = PROMPTS[it.prompt].split('____'); v.sent = !!it.fill; }
  if (s.phase === 'vote') { v.mine = item(s).pid === pid; v.text = full(s, item(s)); v.voted = s.votes[pid] ?? null; const f = friendOf(s, pid); if (f) { v.friend = nameOf(s, f); v.read = s.reads?.[pid] ?? null; } }
  if (s.phase === 'result') { v.mine = item(s).pid === pid; v.result = s.result; const r = (s.result.reads || []).find(x => x.pid === pid); if (r) v.myRead = { friend: nameOf(s, r.f), right: r.right }; }
  if (s.phase === 'over') v.place = ranking(s).findIndex(x => x.pid === pid) + 1;
  return v;
}

export function renderTV(v, el) {
  document.body.classList.toggle('day', v.phase === 'result' || v.phase === 'over');
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Round ${Math.min(v.r, ROUNDS)} of ${ROUNDS}</p>`;
  if (v.phase === 'write') h += `<h2>Finish your what-if</h2><p class="say">Make it a tough call! A perfect 50/50 split of the room scores 1,000.</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p><div class="roster">${v.done.map(n => `<div class="chip skdone">✓ ${esc(n)}</div>`).join('')}${v.waiting.map(n => `<div class="chip">✏️ ${esc(n)}</div>`).join('')}</div><button class="btn ghost" data-host="next">Start voting</button>`;
  if (v.phase === 'vote' || v.phase === 'result') {
    h += `<p class="muted">${v.k} of ${v.of} · by ${esc(v.by)}</p><div class="cq">${esc(v.parts[0])}<span class="spfill">${esc(v.fill)}</span>${esc(v.parts[1] || '')}</div>`;
    if (v.phase === 'vote') h += `<p class="say center">Vote on your phone! <span class="clock">${v.left}</span></p><div class="meter"><span style="width:${v.total ? (100 * v.n) / v.total : 0}%"></span></div><button class="btn ghost" data-host="next">Close voting</button>`;
    else { const t = v.result.yes + v.result.no || 1; h += `<div class="spbar" data-beat="1"><div class="yes" style="flex:${v.result.yes || 0.001}">YES ${v.result.yes}</div><div class="no" style="flex:${v.result.no || 0.001}">NO ${v.result.no}</div></div><div class="spwho"><div>${voterFaces(v.yesBy, '1.3s')}</div><div>${voterFaces(v.noBy, '1.3s')}</div></div><h2 class="center ${v.result.pts ? 'win' : 'lose'}" data-beat="2">${esc(v.by)} +${v.result.pts.toLocaleString()}${v.result.yes === v.result.no && v.result.yes ? ' · Perfect split!' : ''}</h2><p class="muted center">${Math.round((100 * v.result.yes) / t)}% yes</p><button class="btn" data-host="next">Next</button>`; }
  }
  if (v.phase === 'result' && v.reads?.length) h += `<div class="reads">${v.reads.map(r => `<span class="read ${r.right ? 'win' : 'miss'}">${r.right ? '✓' : '✗'} ${esc(r.name)} read ${esc(r.friend)}</span>`).join('')}</div>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0].name)} splits the room best!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}

let draft = { round: -1, text: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = `<p class="muted">${v.score.toLocaleString()} points</p>`;
  if (v.phase === 'write') {
    if (v.sent) h += '<h2>Sent!</h2><p class="say">Waiting for the others…</p>';
    else {
      if (draft.round !== v.round) draft = { round: v.round, text: '' };
      h += `<h2>Make it a tough call</h2><p class="tq small">${esc(v.parts[0])}<b>______</b>${esc(v.parts[1] || '')}</p><form id="spf"><input id="spt" maxlength="70" autocomplete="off" placeholder="…the catch" value="${esc(draft.text)}"><p class="lose" id="err"></p><button class="btn" type="submit">Send</button></form><button class="btn ghost" id="safety" type="button">💡 Stuck? Give me one</button><p class="muted small">Aim for half the room saying yes and half saying no.</p>`;
    }
  }
  if (v.phase === 'vote') h += v.mine ? '<h2>That\'s yours!</h2><p class="say">Fingers crossed for 50/50.</p>' : `<p class="tq small">${esc(v.text)}</p><div class="row"><button class="btn ${v.voted === true ? '' : 'ghost'}" data-y="1">YES</button><button class="btn ${v.voted === false ? '' : 'ghost'}" data-y="0">NO</button></div>${v.friend && v.voted !== null ? `<h3>Did <span class="win">${esc(v.friend)}</span> say yes?</h3><div class="row"><button class="btn ${v.read === true ? '' : 'ghost'}" data-r="1">They said YES</button><button class="btn ${v.read === false ? '' : 'ghost'}" data-r="0">They said NO</button></div><p class="muted small">+${READ} if you read them right</p>` : ''}`;
  if (v.phase === 'result') h += `<h2>${v.result.yes} yes · ${v.result.no} no</h2>${v.mine ? `<p class="say win">+${v.result.pts.toLocaleString()}</p>` : ''}${v.myRead ? `<p class="say ${v.myRead.right ? 'win' : ''}">${v.myRead.right ? `+${READ}! You read ${esc(v.myRead.friend)}.` : `${esc(v.myRead.friend)} fooled you.`}</p>` : ''}`;
  if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'You won!' : `You came #${v.place}`}</h2>`;
  el.innerHTML = h;
  const f = el.querySelector('#spf');
  if (f) { const inp = f.querySelector('#spt'); inp.oninput = () => (draft.text = inp.value); el.querySelector('#safety').onclick = () => { inp.value = FILL[Math.floor(Math.random() * FILL.length)]; draft.text = inp.value; }; f.onsubmit = e => { e.preventDefault(); const r = cleanFill(inp.value); if (!r.ok) { f.querySelector('#err').textContent = r.why; return; } askSpelling(f, r.text, t => { f.querySelector('button').disabled = true; send({ type: 'fill', text: t }); }); }; }
  el.querySelectorAll('[data-y]').forEach(b => (b.onclick = () => send({ type: 'vote', yes: b.dataset.y === '1' })));
  el.querySelectorAll('[data-r]').forEach(b => (b.onclick = () => send({ type: 'read', yes: b.dataset.r === '1' })));
}

// The audience (5 Dec): they vote yes or no too; their majority counts as one more vote.
export function audienceView(s, pid) { return s.phase === 'vote' && item(s) ? { q: 'Would you take it?', options: [{ v: 'y', label: 'Yes' }, { v: 'n', label: 'No' }], picked: audMine(s, 'h' + s.round, pid) } : null; }
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && (a.pick === 'y' || a.pick === 'n')) audPick(s, 'h' + s.round, pid, a.pick); }
export function audienceTv(s) { const n = audCount(s, 'h' + s.round); return s.phase === 'vote' ? (n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones') : ''; }
