// Warmer Colder: the Host knows a secret word and answers yes/no questions with taps on their phone.
// Everyone else asks questions out loud to find it before time runs out. But one player, the Mole,
// secretly knows the word too and steers the group. Find the word, then find the Mole. 
import { esc } from '../ui.js';
import { quote } from '../reel.js';
import { freshFirst, remember } from './cards.js';
import { WORDS } from './imposter.js';
import { deal, winnerLine, winnerSay } from './say.js';
import { knock } from '../knock.js';

export const meta = {
  noBots: true,   // this game is about talking it over, which a bot can't do (Tom, 22 Dec)
  id: 'wordhunt',
  name: 'Warmer Colder',
  min: 5,
  max: 12,
  blurb: 'Yes-or-no questions to find the word. Someone already knows it…',
};

// The Host's four answers (8 Dec, C052): yes and no for the question, warmer and colder for where the room is heading.
export const TOKENS = { yes: 'Yes', no: 'No', warmer: 'Warmer', colder: 'Colder' };
export const REV = '2026-12-24-ask';   // 19 Dec: private guesses (type 'pguess')   // the Host's phone sends the new answers
export const TIMES = { pick: 30000, ask: 240000, vote: 45000, end: 10000 };
const POOL = Object.entries(WORDS).flatMap(([cat, w]) => Object.keys(w).map(word => ({ cat, word })));
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random, prev = null) {
  const order = shuffle(players.map(p => ({ pid: p.pid, name: p.name })), rnd);
  const s = { game: 'wordhunt', players: order, rounds: Math.min(order.length, 4), usedOptions: (prev?.usedOptions || []).filter(i => i < POOL.length), r: 0, round: 0, scores: Object.fromEntries(order.map(p => [p.pid, 0])) };
  start(s, Date.now(), rnd);
  return s;
}

function start(s, now, rnd) {
  s.host = s.players[s.r % s.players.length].pid;
  const others = s.players.filter(p => p.pid !== s.host);
  s.mole = others[Math.floor(rnd() * others.length)].pid;
  // Words this TV hasn't offered come first (23 Dec: they were picked at random every time).
  const ids = freshFirst(POOL.map((_, i) => i), s.usedOptions, rnd).slice(0, 3); s.usedOptions = remember(s.usedOptions, ids, POOL.length);
  s.options = ids.map(i => POOL[i]);
  s.word = null; s.tokens = { yes: 0, no: 0, warmer: 0, colder: 0 }; s.log = [];
  s.found = null; s.votes = {}; s.result = null;
  s.phase = 'pick'; s.round++; s.deadline = now + TIMES.pick;
}

// A question to ask out loud on every guesser's phone, the Mole's too, a different one each and new every minute
// (24 Dec: with four minutes on the clock, rooms ran out of things to ask and quiet players never started).
export const ASKS = {
  Animals: ['Could you keep it as a pet?', 'Is it bigger than a person?', 'Does it live in water?', 'Can it fly?', 'Does it have fur?', 'Would you see it on a farm?', 'Is it dangerous?', 'Does it have four legs?', 'Would you see it at a zoo?', 'Does it eat meat?', 'Is it slow?'],
  Food: ['Is it sweet?', 'Do you eat it hot?', 'Do you eat it with your hands?', 'Is it a whole meal?', 'Is it healthy?', 'Is it crunchy?', 'Would you have it for breakfast?', 'Is there cheese in it?', 'Would a kid ask for it?', 'Can you make it at home?', 'Does it grow?'],
  Places: ['Is it indoors?', 'Do you pay to get in?', 'Would you go there on vacation?', 'Is it loud?', 'Do people work there?', 'Is there one in most towns?', 'Would kids like it?', 'Is it outdoors?', 'Could you sleep there?', 'Would you dress up for it?', 'Is it hot there?'],
  Jobs: ['Do they wear a uniform?', 'Do they work outside?', 'Do they work with their hands?', 'Is it dangerous?', 'Do they help people?', 'Do they need years of school?', 'Would you call one to your house?', 'Do they work at night?', 'Do they use a vehicle?', 'Do kids want to be one?', 'Do they work with an audience?'],
  Sports: ['Is there a ball?', 'Is it a team sport?', 'Do you play it indoors?', 'Do you need a racket, a bat or a stick?', 'Is it in the Olympics?', 'Do you get wet?', 'Could you do it alone?', 'Is there a lot of running?', 'Do people get hurt?', 'Do you need special shoes?', 'Is there a net?'],
  'Around the house': ['Is it in the kitchen?', 'Does it plug in?', 'Can one person lift it?', 'Do you use it every day?', 'Is it in the bathroom?', 'Is it soft?', 'Does it make a noise?', 'Is it bigger than a chair?', 'Do you use it to clean?', 'Does it have a door?', 'Could you break it by dropping it?'],
  Things: ['Would it fit in a pocket?', 'Does it use electricity?', 'Is it a toy?', 'Do you use it outside?', 'Is it made of metal?', 'Is it heavy?', 'Would you find one in most homes?', 'Do you use it with your hands?', 'Does it make a noise?', 'Does it move?', 'Is it expensive?'],
  Holidays: ['Is it in winter?', 'Do you get presents?', 'Is there special food?', 'Do kids get the day off school?', 'Do you dress up?', 'Is it the same date every year?', 'Does the whole country celebrate it?', 'Is there music?', 'Are there decorations?', 'Is it about one person?', 'Do you stay up late?'],
  Weather: ['Is it cold?', 'Is it wet?', 'Is it dangerous?', 'Would you stay home?', 'Does it make a noise?', 'Can you see it?', 'Is it windy?', 'Does it happen in summer?', 'Is it pretty?', 'Would you need an umbrella?', 'Is it over quickly?'],
  Movies: ['Is it scary?', 'Is it for kids?', 'Is it set in the past?', 'Is there fighting?', 'Could it be a cartoon?', 'Could it happen in real life?', 'Is it set in space?', 'Is there singing?', 'Would you dress up as one?', 'Is it funny?', 'Does somebody get chased?'],
  Music: ['Can you hold it in one hand?', 'Do you blow into it?', 'Does it have strings?', 'Do you hit it?', 'Is it loud?', 'Does it plug in?', 'Would you see it in an orchestra?', 'Do kids learn it?', 'Does it need more than one person?', 'Is it bigger than a person?', 'Is there singing?'],
  School: ['Is it a person?', 'Is it something you carry?', 'Do kids look forward to it?', 'Is it in the classroom?', 'Does it happen every day?', 'Is it made of paper?', 'Do teachers use it?', 'Does it make you nervous?', 'Is it outside?', 'Do you do it with friends?', 'Is it a place?'],
  Vehicles: ['Does it have wheels?', 'Does it have an engine?', 'Does it fly?', 'Does it go on water?', 'Can a kid ride it?', 'Does it carry more than two people?', 'Do you need a license?', 'Is it fast?', 'Would you see one in a city?', 'Is it for work?', 'Do you have to steer it?'],
  Clothes: ['Do you wear it in winter?', 'Do you wear it on your feet?', 'Do you wear it to bed?', 'Is it dressy?', 'Does it have sleeves?', 'Do you wear it on your head?', 'Would you wear it at the beach?', 'Does it have buttons?', 'Do kids wear it?', 'Do you wear it in the rain?', 'Would you wear it to work?'],
};
const askFor = (s, pid) => { const L = ASKS[s.word?.cat] || ASKS.Things, i = s.players.filter(p => p.pid !== s.host).findIndex(p => p.pid === pid); return L[(i + 3 * (s.pmin || 0)) % L.length]; };

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const voters = s => s.players.map(p => p.pid);

// Private guesses (review pick #8, 19 Dec: guessers' phones sat quiet for up to four minutes): once a minute, a guesser
// can lock in a secret guess. Each guesser's first right one scores +1, if it came before the word was found out loud.
const PG_MS = 60000;
const normW = w => String(w || '').toLowerCase().replace(/[^a-z]/g, '').replace(/(es|s)$/, '');
function toAsk(s, word, now) { s.word = word; s.phase = 'ask'; s.round++; s.deadline = now + TIMES.ask; s.askAt = now; s.pmin = 0; s.pg = {}; }
function finish(s, now) {
  const early = s.players.filter(p => p.pid !== s.host && p.pid !== s.mole && (s.pg?.[p.pid] || []).some(g => normW(g.text) === normW(s.word?.word)));
  early.forEach(p => (s.scores[p.pid] += 1));
  let caught = false;
  if (s.found) {
    const count = {};
    Object.values(s.votes).forEach(v => (count[v] = (count[v] || 0) + 1));
    const top = Math.max(0, ...Object.values(count));
    const most = Object.keys(count).filter(k => count[k] === top);
    caught = top > 0 && most.length === 1 && most[0] === s.mole;
    if (caught) s.players.forEach(p => { if (p.pid !== s.mole) s.scores[p.pid] += 1; });
    else s.scores[s.mole] += 3;
    if (s.found !== s.mole) s.scores[s.found] += 1;   // bonus for actually saying the word
  }
  if (s.found && s.word) (s.reel ||= []).push({ w: s.word.word, mole: s.mole, caught, found: s.found, wrong: Object.entries(s.votes).filter(([, v]) => v !== s.mole).map(([p]) => p).filter(p => p !== s.mole), right: Object.entries(s.votes).filter(([, v]) => v === s.mole).map(([p]) => p) });   // for the highlight reel
  s.result = { caught, found: !!s.found, early: early.map(p => p.pid) };
  s.phase = 'end'; s.round++; s.deadline = now + TIMES.end;
}

function next(s, now, rnd) {
  s.r++;
  if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; return; }
  start(s, now, rnd);
}

export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.scores.hasOwnProperty(pid)) return s;
  if (s.phase === 'pick' && pid === s.host && a.type === 'word' && s.options[a.i]) {
    toAsk(s, s.options[a.i], now);
  } else if (s.phase === 'ask' && pid === s.host) {
    if (a.type === 'token' && TOKENS[a.t]) { s.tokens[a.t]++; s.log.push(a.t); s.log = s.log.slice(-14); s.eventId = (s.eventId || 0) + 1; }
    if (a.type === 'found' && a.by !== s.host && s.scores.hasOwnProperty(a.by)) { s.found = a.by; s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote; }
  } else if (s.phase === 'ask' && a.type === 'pguess' && pid !== s.mole) {
    const mine = (s.pg ||= {})[pid] ||= [], text = String(a.text || '').replace(/[<>{}\[\]\\`]/g, '').trim().slice(0, 24);
    if (text && !mine.some(g => g.m === s.pmin)) mine.push({ m: s.pmin, text });
  } else if (s.phase === 'vote' && a.type === 'vote' && a.target !== pid && s.scores.hasOwnProperty(a.target)) {
    s.votes[pid] = a.target;
    if (voters(s).every(v => s.votes[v])) finish(s, now);
  }
  return s;
}

export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'pick') toAsk(s, s.options[0], now);
  else if (s.phase === 'ask') finish(s, now);   // time's up: the word wasn't found
  else if (s.phase === 'vote') finish(s, now);
  else if (s.phase === 'end') next(s, now, rnd);
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'ask' && s.askAt) { const m = Math.floor((now - s.askAt) / PG_MS); if (m !== s.pmin) s.pmin = m; }   // a new private guess unlocks
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  if (s.phase === 'pick') return s.r === 0 ? `Welcome to Warmer Colder! The Host picks a secret word. Careful: one of you is the Mole and already knows it. Check your phones! ${nameOf(s, s.host)} is the Host.` : `New round, new Host. Check your phones. ${nameOf(s, s.host)} is the Host this round.`;
  if (s.phase === 'ask') return `The category is ${s.word.cat}. ${s.r === 0 ? 'Ask the Host yes or no questions. You have four minutes!' : deal('wordhunt:ask', ['Ask the Host yes or no questions.', 'You have four minutes!', 'Yes or no questions only.', 'Four minutes on the clock.', 'Ask away.', 'Start asking.'])}`;
  if (s.phase === 'vote') return `Found it! The word was ${s.word.word}. Now, who was the Mole? It was too easy... Vote!`;
  if (s.phase === 'end') return !s.result.found ? `Time's up! The word was ${s.word.word}. Everyone loses this round.` : s.result.caught ? `You caught the Mole! It was ${nameOf(s, s.mole)}.` : `The Mole got away with it! It was ${nameOf(s, s.mole)}.`;
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');   // a line with a name is never recorded
  return '';
}
export function cue(s) {
  if (s.phase === 'pick') return { sound: 'join', wait: 700, title: s.r === 0 ? 'Warmer Colder' : `Round ${s.r + 1}`, sub: `${nameOf(s, s.host)} is the Host`, tone: 'night' };
  if (s.phase === 'ask') return { sound: 'vote', wait: 300, waitTurn: true };   // a quick Host pick waits for 'New round, new Host'
  if (s.phase === 'vote') return { sound: 'win', wait: 800, title: s.word.word, sub: 'Now find the Mole!', fx: 'confetti' };
  if (s.phase === 'end') return { sound: s.result.caught ? 'win' : 'death', wait: s.result.found ? 2700 : 900, title: s.result.found ? (s.result.caught ? 'Mole caught!' : 'Mole escaped!') : "Time's up!", sub: `The Mole was ${nameOf(s, s.mole)}`, tone: s.result.caught ? 'dawn' : 'blood', waitTurn: true };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function cueEvent(s) {
  if (s.phase !== 'ask' || !s.eventId) return null;
  const t = s.log[s.log.length - 1];
  return { id: s.eventId, sound: t === 'yes' || t === 'warmer' ? 'safe' : 'tick', say: '' };
}

export function botAct(v, rnd = Math.random) {
  if (v.phase === 'pick' && v.role === 'host') return { type: 'word', i: Math.floor(rnd() * 3) };
  if (v.phase === 'ask' && v.role === 'host') { if (v.asked > 6 && rnd() < 0.25) return { type: 'found', by: v.others[Math.floor(rnd() * v.others.length)].pid }; return { type: 'token', t: ['yes', 'no', 'no', 'warmer', 'colder'][Math.floor(rnd() * 5)] }; }
  if (v.phase === 'vote' && !v.voted) { const c = v.others.filter(o => o.pid !== v.found || rnd() < 0.5); const pick = (c.length ? c : v.others)[Math.floor(rnd() * (c.length || v.others.length))]; return { type: 'vote', target: pick.pid }; }
  return null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, rounds: s.rounds, host: nameOf(s, s.host), scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), tokens: s.tokens, log: s.log };
  if (s.word) v.cat = s.word.cat;
  if (s.phase === 'vote' || s.phase === 'end') { v.word = s.word.word; v.found = s.found ? nameOf(s, s.found) : null; v.n = Object.keys(s.votes).length; v.total = s.players.length; }
  if (s.phase === 'end') { v.mole = nameOf(s, s.mole); v.result = s.result; v.earlyNames = (s.result.early || []).map(p => nameOf(s, p)); v.tally = s.players.map(p => ({ name: p.name, n: Object.values(s.votes).filter(x => x === p.pid).length })).filter(x => x.n).sort((a, b) => b.n - a.n); }
  return v;
}
export function phoneView(s, pid) {
  if (!s.scores.hasOwnProperty(pid)) return { phase: 'spectate' };
  const role = pid === s.host ? 'host' : pid === s.mole ? 'mole' : 'player';
  const v = { phase: s.phase, round: s.round, role, host: nameOf(s, s.host), score: s.scores[pid], cat: s.word?.cat || null };
  if (s.phase === 'pick' && role === 'host') v.options = s.options;
  if ((s.phase === 'ask' && role !== 'player') || s.phase === 'vote' || s.phase === 'end') v.word = s.word?.word;
  if (s.phase === 'ask' && role === 'host') { v.others = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name })); v.tokens = s.tokens; v.asked = s.log.length; }
  if (s.phase === 'vote') { v.others = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name })); v.voted = s.votes[pid] || null; v.found = s.found; }
  if (s.phase === 'ask' && role === 'player') { const mine = s.pg?.[pid] || []; v.pg = mine.map(g => g.text); v.pgLocked = mine.some(g => g.m === s.pmin); }
  if (s.phase === 'ask' && role !== 'host') v.ask = askFor(s, pid);
  if (s.phase === 'end') { v.early = (s.result.early || []).includes(pid); v.caught = s.result.caught; v.foundIt = s.result.found; v.mole = nameOf(s, s.mole); }
  if (s.phase === 'over') { const me = s.scores[pid]; v.place = s.players.filter(p => s.scores[p.pid] > me).length + 1; v.tied = s.players.filter(p => s.scores[p.pid] === me).length > 1; }
  return v;
}

// The Host's answers as tiles (8 Dec, C146): the newest big, the ones before it smaller and fainter, each numbered.
const tokenRow = (t, log) => {
  const total = Object.values(t).reduce((a, b) => a + b, 0), recent = [...log].reverse();
  if (!recent.length) return `<div class="whlog2 empty"><div class="wht big none"><b>?</b><small>The Host's answers land here</small></div></div>`;
  return `<div class="whlog2">${recent.map((k, i) => `<div class="wht ${k} ${i === 0 ? 'big' : ''}" style="--o:${Math.max(0.35, 1 - i * 0.06).toFixed(2)}"><b>${TOKENS[k]}</b><small>#${total - i}</small></div>`).join('')}</div>
    <p class="whcount">${Object.entries(TOKENS).map(([k, label]) => `<span class="${k}">${label} <b>${t[k]}</b></span>`).join('')}</p>`;
};
// The TV's thermometer (css/plates.css): up a step for every "Warmer", down for every "Colder", full once the word is found.
let lastHeat = 0.3;
function thermometer(v) {
  const heat = v.phase === 'pick' ? 0.3 : v.phase === 'ask' ? Math.min(0.94, Math.max(0.08, 0.3 + 0.09 * (v.tokens.warmer - v.tokens.colder))) : v.found || v.result?.found ? 1 : lastHeat, px = h => `${Math.round((1 - h) * 400)}px`;
  const html = `<div class="whtherm" aria-hidden="true"><span><i style="--f:${px(lastHeat)};--t:${px(heat)}"></i></span></div>`;
  lastHeat = heat; return html;
}
export function renderTV(v, el) {
  const big = document.body.classList.contains('world') && !document.body.classList.contains('phone') && v.phase !== 'over';
  if (v.phase === 'vote') knock('mound', 'mound-b', 'mallet');
  document.body.classList.toggle('day', v.phase === 'vote' || v.phase === 'over' || (v.phase === 'end' && v.result?.caught));
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  const face = n => (big && n ? `<i class="sfmini whface" data-face="${esc(n)}"></i>` : '');
  let h = `<p class="cat">Round ${v.r} of ${v.rounds}</p>`;
  if (v.phase === 'pick') h += `${face(v.host)}<h2>${esc(v.host)} is the Host</h2><p class="say">Everyone, check your phone. One of you is secretly the <b>Mole</b> and will see the word too. Act natural!</p><button class="btn ghost" data-host="next">Pick a word for them</button><div class="how"><h3>How to play</h3><ol><li>The Host picks a secret word and answers your questions by tapping Yes or No, and Warmer or Colder as you get nearer or further.</li><li>Ask yes-or-no questions out loud. Find the word before time runs out!</li><li>The Mole knows the word too. They want you to find it, without getting caught.</li><li>When someone says the word, vote on who the Mole was.</li></ol></div>`;
  if (v.phase === 'ask') h += `<p class="cat">Category</p><div class="cq">${esc(v.cat)}</div><p class="clock ${v.left <= 30 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p><p class="say center">Ask <b>${esc(v.host)}</b> yes-or-no questions out loud!</p>${tokenRow(v.tokens, v.log)}<button class="btn ghost" data-host="next">Give up</button>`;
  if (v.phase === 'vote') h += `${face(v.found)}<h2 class="win">${esc(v.found)} found it: ${esc(v.word)}!</h2><p class="say">Who was the Mole? Who steered you there a little too well? Talk it over, then vote on your phone. <span class="clock">${v.left}</span></p><div class="meter"><span style="width:${(100 * v.n) / v.total}%"></span></div><button class="btn ghost" data-host="next">Close the vote</button>`;
  if (v.phase === 'end' && v.result.found) h += moleStage(v.mole, v.result.caught);
  if (v.phase === 'end') h += `${v.result.found ? face(v.mole) : ''}<h2 class="${v.result.caught ? 'win' : 'lose'}">${!v.result.found ? `Time's up! The word was ${esc(v.word)}` : v.result.caught ? `Caught! ${esc(v.mole)} was the Mole` : `${esc(v.mole)} was the Mole and got away!`}</h2>${v.result.found ? '' : `<p class="say">The Mole was <b>${esc(v.mole)}</b>.</p>`}${v.earlyNames?.length ? `<p class="say">🔒 Secret guess right: <b>${v.earlyNames.map(esc).join(', ')}</b> +1</p>` : ''}${v.tally.length ? `<div class="shres">${v.tally.map(t => `<span>${esc(t.name)}: ${t.n}</span>`).join('')}</div>` : ''}<button class="btn" data-host="next">Next round</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel ${big ? `bare wh${v.phase}` : ''}">${big ? thermometer(v) : ''}${h}</div>${scores}</div>`;
}

// The Mole's phone says "Your move" like every other guesser's, so a glance at the bar gives nobody away (24 Dec).
export function phoneHelp(v) { return v.phase === 'ask' && v.role === 'mole' ? { must: true, calm: true } : null; }
const starter = v => (v.ask ? `<p class="whask"><small>One to ask</small>“${esc(v.ask)}”</p>` : '');
let picking = false;
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (v.phase !== 'ask') picking = false;
  let h = `<p class="muted">${v.score} point${v.score === 1 ? "" : "s"}</p>`;
  if (v.phase === 'pick') h += v.role === 'host' ? `<h2>You're the Host! Pick a secret word</h2><div class="opts">${v.options.map((o, i) => `<button class="opt" data-w="${i}"><b>${esc(o.word)}</b> <small class="muted">${esc(o.cat)}</small></button>`).join('')}</div>` : v.role === 'mole' ? '<div class="role mole"><h2>🤫 You are the Mole</h2><p>You\'ll see the secret word. Help the group find it, but don\'t get caught!</p></div>' : `<h2>${esc(v.host)} is picking a word…</h2><p class="say">You're a regular player. Get ready to ask questions.</p>`;
  else if (v.phase === 'ask' && v.role === 'host') h += picking ? `<h2>Who said it?</h2><div class="opts">${v.others.map(o => `<button class="opt" data-by="${esc(o.pid)}">${esc(o.name)}</button>`).join('')}</div><button class="btn ghost" id="back">Back</button>` : `<p class="muted">Secret word</p><div class="tcard2"><div class="tword">${esc(v.word)}</div></div><div class="whbtns">${Object.entries(TOKENS).map(([k, label]) => `<button class="wht ${k}" data-t="${k}">${label}</button>`).join('')}</div><button class="btn" id="got">🎉 Someone said it!</button>`;
  else if (v.phase === 'ask' && v.role === 'mole') h += `<div class="role mole"><h2>🤫 Mole</h2><p>The word is <b>${esc(v.word)}</b>. Nudge the group toward it, but blend in!</p></div>${starter(v)}`;
  else if (v.phase === 'ask') h += `<h2>Ask ${esc(v.host)} questions!</h2><p class="say">Category: <b>${esc(v.cat)}</b>. Yes-or-no questions, out loud.</p>${starter(v)}<div class="whpg"><p><b>🔒 Secret guess</b> · one a minute, +1 if you're right before anyone says it</p>${v.pgLocked ? `<p class="muted">Locked in. A new guess opens next minute.</p>` : `<form id="pgf"><input id="pgt" maxlength="24" autocomplete="off" placeholder="Your guess…"><button class="btn" type="submit">Lock it</button></form>`}${v.pg?.length ? `<p class="muted small">So far: ${v.pg.map(esc).join(', ')}</p>` : ''}</div>`;
  else if (v.phase === 'vote') h += v.voted ? '<h2>Vote in!</h2>' : `<h2>Who was the Mole?</h2><div class="opts">${v.others.map(o => `<button class="opt" data-v="${esc(o.pid)}">${esc(o.name)}</button>`).join('')}</div>`;
  else if (v.phase === 'end') h += `<h2>${v.role === 'mole' ? (v.caught ? 'You got caught!' : v.foundIt ? 'You got away with it!' : 'Nobody found it…') : v.caught ? 'Mole caught!' : v.foundIt ? `${esc(v.mole)} fooled you!` : "Time's up!"}</h2><p class="say">The word was <b>${esc(v.word)}</b>.</p>${v.early ? '<p class="win">🔒 Your secret guess was right! +1</p>' : ''}`;
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won!') : `You came #${v.place}${v.tied ? ' (tied)' : ''}`}</h2>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => send({ type: 'word', i: Number(b.dataset.w) })));
  el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { try { navigator.vibrate?.(15); } catch {} send({ type: 'token', t: b.dataset.t }); }));
  el.querySelector('#got')?.addEventListener('click', () => { picking = true; renderPhone(v, el, send); });
  el.querySelector('#back')?.addEventListener('click', () => { picking = false; renderPhone(v, el, send); });
  el.querySelectorAll('[data-by]').forEach(b => (b.onclick = () => { picking = false; send({ type: 'found', by: b.dataset.by }); }));
  el.querySelector('#pgf')?.addEventListener('submit', e => { e.preventDefault(); const t = el.querySelector('#pgt').value.trim(); if (t) send({ type: 'pguess', text: t }); });
  el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => send({ type: 'vote', target: b.dataset.v })));
}

// The Mole pops up and the mallet comes down (22 Dec, css/knock.css): caught, it lands; got away, the Mole ducks and turns up
// two holes along. Full screen, js/tv.js hoistStages plays it with these sounds.
const moleStage = (name, caught) => { const up = k => `<div class="mlup ${k}"><i class="ipbig" data-face="${esc(name)}"></i></div>`, hole = inner => `<div class="mlhole"><i class="mlback"></i><div class="mlclip">${inner}</div><i class="mlfront"></i></div>`;
  return `<div class="ipstage mlstage ${caught ? 'hit' : 'miss'}" data-ms="5200" data-snds="${caught ? 'pop@700,whoosh@1850,noise-punch@2130,stamp@2700' : 'pop@700,whoosh@1850,thud@2130,noise-evillaugh@2900'}"><p class="ipq">Who was the Mole?</p><div class="mlrow">${hole('')}${hole(up('a'))}${hole(caught ? '' : up('b'))}<i class="mlmallet"></i>${caught ? '<span class="mlstars"><i>★</i><i>★</i><i>★</i></span>' : ''}</div><p class="mlsay"><b>${esc(name)}</b><em>${caught ? 'Caught' : 'Got away'}</em></p></div>`; };

// The highlight reel (js/reel.js): the Mole the most players caught, then the one who fooled the most.
export function reelPicks(s) {
  const all = s.reel || [], got = all.filter(x => x.caught).sort((a, b) => b.right.length - a.right.length)[0], away = all.filter(x => !x.caught && x.wrong.length).sort((a, b) => b.wrong.length - a.wrong.length)[0];
  return [got && { kind: 'got', ...got }, away && { kind: 'away', ...away }].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.kind === 'got' ? quote({ kick: 'Caught in the act', ask: `The word was ${x.w}`, text: `${N(x.mole)} was the Mole`, by: [N(x.mole)], byLine: 'Nudging a little too hard:', crowd: x.right.map(N), foot: `${x.right.length} saw through it` })
    : quote({ kick: 'The perfect cover', ask: `The word was ${x.w}`, text: `${N(x.mole)} was the Mole`, by: [N(x.mole)], byLine: 'Kept a straight face:', crowd: x.wrong.map(N), mood: 'sad', foot: x.right.length ? `${x.wrong.length} blamed somebody else` : 'Nobody saw it coming', end: 'cheer' }));
}
