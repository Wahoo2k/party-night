// Odd Hand Out: every phone shows the same instruction except one. On "GO!" everyone does it at once, for real,
// in the room: hands up, point at someone, hold up fingers. The faker has to guess and blend in. Then vote.
import { esc, resultBeat, peekChip } from '../ui.js';
import { voterFaces } from '../reveal.js';
import { line, winnerLine, winnerSay } from './say.js';

export const meta = { id: 'faker', name: 'Odd Hand Out', min: 4, max: 12, readyPhases: ['talk'], blurb: 'Everyone gets an instruction except one. Hands up, point, hold up fingers. Spot the faker!' };

// kind, what the TV calls it, what the faker is told, and the real instructions.
export const TASKS = {
  hands: { name: 'Hands Up', icon: '🙋', faker: 'Raise your hand… or don\'t. Guess!', list: ['Raise your hand if you have ever fallen asleep in a movie theater', 'Raise your hand if you have eaten dessert before dinner this week', 'Raise your hand if you can whistle', 'Raise your hand if you have ever broken a bone', 'Raise your hand if you sing in the shower', 'Raise your hand if you have been on TV', 'Raise your hand if you are a morning person', 'Raise your hand if you have ever locked yourself out', 'Raise your hand if you can touch your toes', 'Raise your hand if you have re-gifted a present', 'Raise your hand if you talk to your pets', 'Raise your hand if you have cried at a cartoon', 'Raise your hand if you like pineapple on pizza', 'Raise your hand if you have ever forgotten your own phone number',
  'Raise your hand if you have ever sent a text to the wrong person', 'Raise your hand if you have ever eaten a whole pizza alone',
  'Raise your hand if you can roll your tongue', 'Raise your hand if you have ever been on a roller coaster',
  'Raise your hand if you have ever won a trophy', 'Raise your hand if you drink coffee every day',
  'Raise your hand if you have ever walked into a glass door', 'Raise your hand if you know all the words to at least one song',
  'Raise your hand if you have ever fallen asleep in class or a meeting', 'Raise your hand if you have ever been camping',
  'Raise your hand if you can ride a bike with no hands', 'Raise your hand if you have ever cooked a meal that went badly wrong',
  'Raise your hand if you have ever met someone famous', 'Raise your hand if you still sleep with a nightlight or the TV on',
  'Raise your hand if you have ever lost a phone', 'Raise your hand if you can say hello in three languages',
  'Raise your hand if you have ever had a pet fish', 'Raise your hand if you have ever cried laughing',
  'Raise your hand if you have ever been stung by a bee', 'Raise your hand if you would eat a bug for a hundred dollars',
  'Raise your hand if you have ever built a snowman', 'Raise your hand if you have ever forgotten someone\'s name right after hearing it',
  'Raise your hand if you have ever stayed up all night', 'Raise your hand if you like the crust more than the pizza',
  'Raise your hand if you have ever worn two different socks by mistake', 'Raise your hand if you have ever been lost in a store as a kid'] },
  point: { name: 'Point', icon: '👉', faker: 'Point at somebody. Anybody. Look sure about it.', list: ['Point at the person most likely to survive in the wild', 'Point at the person who would be the worst spy', 'Point at the person with the best laugh', 'Point at the person most likely to talk their way out of a ticket', 'Point at the person who takes the longest to get ready', 'Point at the person most likely to win a game show', 'Point at the person who would last longest without their phone', 'Point at the best cook in the room', 'Point at the person most likely to get lost', 'Point at the person who gives the best advice', 'Point at the person most likely to adopt ten cats', 'Point at the loudest person in the room', 'Point at the person most likely to become famous', 'Point at the best dancer in the room',
  'Point at the person who would win a staring contest', 'Point at the person most likely to laugh first',
  'Point at the person who tells the longest stories', 'Point at the person who would survive longest on a desert island',
  'Point at the person most likely to be early', 'Point at the person most likely to be late',
  'Point at the person who has the best poker face', 'Point at the person who would make the best teacher',
  'Point at the person who would eat the strangest thing on a dare', 'Point at the person most likely to start singing for no reason',
  'Point at the person who would be the best at a talent show', 'Point at the person who knows the most useless facts',
  'Point at the person most likely to fall asleep first tonight', 'Point at the person who would be the best superhero',
  'Point at the person who would be the funniest villain', 'Point at the person who takes the most photos',
  'Point at the person most likely to win an argument', 'Point at the person who has the neatest handwriting',
  'Point at the person most likely to lose their phone tonight', 'Point at the person who would be the best boss',
  'Point at the person most likely to cry at a movie', 'Point at the person who is the pickiest eater here',
  'Point at the person who would be the best detective', 'Point at the person most likely to go skydiving',
  'Point at the person who gives the best hugs', 'Point at the person most likely to win this whole game'] },
  number: { name: 'Fingers', icon: '🖐️', faker: 'Hold up some fingers, 1 to 5. Pick a number that feels safe.', list: ['Hold up 1 to 5 fingers: how many hours of sleep you got last night (5 means 5 or more)', 'Hold up 1 to 5 fingers: how spicy you like your food', 'Hold up 1 to 5 fingers: how many cups of coffee or tea you have a day', 'Hold up 1 to 5 fingers: how much you like scary movies', 'Hold up 1 to 5 fingers: how many countries you have visited (5 means 5 or more)', 'Hold up 1 to 5 fingers: how good a driver you are', 'Hold up 1 to 5 fingers: how many siblings you have', 'Hold up 1 to 5 fingers: how much you like camping', 'Hold up 1 to 5 fingers: how messy your room is right now', 'Hold up 1 to 5 fingers: how many times you hit snooze', 'Hold up 1 to 5 fingers: how good you are at keeping secrets', 'Hold up 1 to 5 fingers: how much you like karaoke',
  'Hold up 1 to 5 fingers: how much you like mornings', 'Hold up 1 to 5 fingers: how many pets you have had (5 means 5 or more)',
  'Hold up 1 to 5 fingers: how good you are at cooking', 'Hold up 1 to 5 fingers: how much you like roller coasters',
  'Hold up 1 to 5 fingers: how many languages you can say hello in (5 means 5 or more)', 'Hold up 1 to 5 fingers: how brave you are with spiders',
  'Hold up 1 to 5 fingers: how tidy your phone\'s home screen is', 'Hold up 1 to 5 fingers: how much you like board games',
  'Hold up 1 to 5 fingers: how late you stayed up last night (5 means very late)', 'Hold up 1 to 5 fingers: how good you are at remembering names',
  'Hold up 1 to 5 fingers: how many times you have moved house (5 means 5 or more)', 'Hold up 1 to 5 fingers: how much you like the cold',
  'Hold up 1 to 5 fingers: how good your sense of direction is', 'Hold up 1 to 5 fingers: how much you like surprises',
  'Hold up 1 to 5 fingers: how many snacks you have had today (5 means 5 or more)', 'Hold up 1 to 5 fingers: how good a singer you are',
  'Hold up 1 to 5 fingers: how competitive you are', 'Hold up 1 to 5 fingers: how much you like to dance',
  'Hold up 1 to 5 fingers: how patient you are in a long line', 'Hold up 1 to 5 fingers: how well you can keep a straight face',
  'Hold up 1 to 5 fingers: how many alarms you set in the morning (5 means 5 or more)', 'Hold up 1 to 5 fingers: how much you like pineapple on pizza',
  'Hold up 1 to 5 fingers: how good you are at wrapping presents', 'Hold up 1 to 5 fingers: how often you lose your keys',
  'Hold up 1 to 5 fingers: how fast you walk', 'Hold up 1 to 5 fingers: how much you like puzzles',
  'Hold up 1 to 5 fingers: how good you are at parallel parking', 'Hold up 1 to 5 fingers: how many books you read last year (5 means 5 or more)'] },
};
const KINDS = Object.keys(TASKS);
export const REV = '2026-12-08-beats';   // GO comes with the TV's GO; results after the TV's beats
export const TIMES = { read: 9000, go: 5000, talk: 30000, vote: 22000, result: 8000 };   // 30 Nov: talk 45→30 s, vote 30→22 s (a full game ran past 20 minutes)
export const MAX_TASKS = 3;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'faker', players: players.map(p => ({ pid: p.pid, name: p.name })), rounds: Math.min(players.length, opts.short ? 3 : opts.long ? 6 : 4), r: 0, round: 0, scores: {}, seen: (prev?.seen || []).slice(-90), fakers: shuffle(players.map(p => p.pid), rnd) };
  s.players.forEach(p => (s.scores[p.pid] = 0));
  newRound(s, Date.now(), rnd);
  return s;
}
// With four or fewer players, one wrong vote already narrows it down too much, so each faker gets a single task
// (Tom, 3 Dec: "the same faker with only 4 people probably isn't good").
const tasksFor = s => (s.players.length <= 4 ? 1 : MAX_TASKS);
function newRound(s, now, rnd) { s.faker = s.fakers[s.r % s.fakers.length]; s.t = 0; s.caught = false; s.pend = {}; task(s, now, rnd); }
function task(s, now, rnd) {
  const kind = KINDS[Math.floor(rnd() * KINDS.length)], list = TASKS[kind].list;
  let i = 0; for (let n = 0; n < 30; n++) { i = Math.floor(rnd() * list.length); if (!s.seen.includes(kind + i)) break; }
  s.seen.push(kind + i); s.kind = kind; s.text = list[i]; s.votes = {}; s.result = null;
  s.phase = 'read'; s.round++; s.deadline = now + TIMES.read;
}
// The result plays in beats on the TV (rule 1): each suspect with who voted for them, fewest votes first; then the top
// suspect's verdict; then who scored and the points. The phones and the narrator wait for it (s.result.at).
export const BEAT_FIRST = 900, BEAT_GAP = 1100;
// Suspects with the same number of votes land together (a 12-player room had 11 one-vote suspects, 1.1 s each).
const levels = r => [...new Set(r.counts.map(c => c.n))].sort((a, b) => a - b);
export const beatsOf = r => (r.counts.length ? levels(r).length + 1 : 0) + (r.last ? (r.pts ? 3 : 2) : 1);
const pay = (s, pid, n) => { s.pend[pid] = (s.pend[pid] || 0) + n; };
function tally(s, now) {
  const n = {}; Object.values(s.votes).forEach(v => (n[v] = (n[v] || 0) + 1));
  const top = Math.max(0, ...Object.values(n)), leaders = Object.keys(n).filter(k => n[k] === top);
  const caught = leaders.length === 1 && leaders[0] === s.faker, last = caught || s.t >= tasksFor(s) - 1;
  const right = Object.entries(s.votes).filter(([, v]) => v === s.faker).map(([p]) => p);
  // Points are kept aside until the faker's last try (review 7 Dec: a chip that jumped after a try gave the faker away,
  // and a right vote's +1 told the voter they were right). A faker nobody voted on earns nothing for that try.
  s.pend ||= {};
  right.forEach(p => pay(s, p, caught ? 2 : 1));
  if (!caught && Object.keys(s.votes).length) pay(s, s.faker, 2 + (last ? 3 : 0));
  const pts = last ? (caught ? 2 : s.pend[s.faker] || 0) : 0;
  if (last) { for (const [pid, k] of Object.entries(s.pend)) s.scores[pid] = (s.scores[pid] || 0) + k; s.pend = {}; }
  s.caught = caught;
  const by = pid => Object.entries(s.votes).filter(([, v]) => v === pid).map(([p]) => nameOf(s, p));
  s.result = { caught, counts: s.players.map(p => ({ name: p.name, n: n[p.pid] || 0, by: by(p.pid), top: !!n[p.pid] && n[p.pid] === top, faker: p.pid === s.faker && caught })).filter(x => x.n).sort((a, b) => a.n - b.n), tie: leaders.length > 1, right: right.map(p => nameOf(s, p)), rightIds: right, last, pts };
  s.result.at = now + BEAT_FIRST + (beatsOf(s.result) - 1) * BEAT_GAP + 500;
  s.result.shown = false;
  s.phase = 'result'; s.round++; s.deadline = s.result.at + TIMES.result - 2000;
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || s.scores[pid] === undefined) return s;
  if (s.phase === 'vote' && a.type === 'vote' && a.pick !== pid && s.scores[a.pick] !== undefined) {
    s.votes[pid] = a.pick;
    if (s.players.every(p => s.votes[p.pid])) tally(s, now);
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'read') { s.phase = 'go'; s.round++; s.goAt = now + 3000; s.goNow = false; s.deadline = now + TIMES.go; }
  else if (s.phase === 'go') { s.phase = 'talk'; s.round++; s.deadline = now + TIMES.talk; }
  else if (s.phase === 'talk') { s.phase = 'vote'; s.round++; s.deadline = now + TIMES.vote; }
  else if (s.phase === 'vote') tally(s, now);
  else if (s.phase === 'result') {
    if (!s.result.last) { s.t++; task(s, now, rnd); }
    else { s.r++; if (s.r >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else newRound(s, now, rnd); }
  }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  // Phones say GO with the TV (review 7 Dec: they said "Do it NOW" during the TV's 3 s of "Ready…").
  if (s.phase === 'go' && !s.goNow && now >= s.goAt) { s.goNow = true; return s; }
  if (s.phase === 'result' && s.result && !s.result.shown && now >= s.result.at) { s.result.shown = true; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function narration(s) {
  const T = TASKS[s.kind];
  if (s.phase === 'read') return `${s.r === 0 && s.t === 0 ? 'Odd Hand Out! One of you is faking. ' : s.t === 0 ? 'New round, new faker. ' : 'Same faker. Try again. '}${T.name}. ${s.r === 0 && s.t === 0 ? 'Read your phone, and keep it secret.' : line('secret')}`;
  if (s.phase === 'go') return 'Three. Two. One. Go!';
  if (s.phase === 'talk') return `Hold it! The instruction was: ${s.text}. Who looked unsure?`;
  if (s.phase === 'vote') return 'Vote for the faker.';
  if (s.phase === 'result') return s.result.caught ? `Caught! ${nameOf(s, s.faker)} was faking it.` : s.result.last ? `The faker got away with it all round. It was ${nameOf(s, s.faker)}!` : 'The faker is still hiding. One more try.';   // said on the last beat (cue sayAt)
  if (s.phase === 'over') return winnerSay(ranking(s), undefined, 'We have a winner.');
  return '';
}
export function cue(s) {
  const T = TASKS[s.kind];
  if (s.phase === 'read') return { sound: 'join', wait: 700, title: s.r === 0 && s.t === 0 ? 'Odd Hand Out' : T.name, sub: s.t === 0 ? `Round ${s.r + 1}: a new faker` : 'Same faker, new task' };
  if (s.phase === 'go') return { sound: 'drumroll', after: 'stamp', wait: 3000, flash: 'gold', flashAt: 3000 };
  if (s.phase === 'talk') return { sound: 'whoosh', wait: 500 };   // rule 8: the vote's own sound comes next
  if (s.phase === 'vote') return { sound: 'vote', wait: 400, title: 'Vote!', sub: 'Who is faking?' };
  if (s.phase === 'result') { const at = BEAT_FIRST + (beatsOf(s.result) - 1) * BEAT_GAP; return s.result.caught ? { sound: 'drumroll', after: 'win', wait: at + 500, fx: 'confetti', fxAt: at, sayAt: at } : { sound: 'drumroll', after: s.result.last ? 'lose' : 'gasp', wait: at + 500, sayAt: at }; }
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) { return v.phase === 'vote' && !v.voted ? { type: 'vote', pick: v.others[Math.floor(rnd() * v.others.length)].pid } : null; }

export function tvView(s, now = Date.now()) {
  const T = TASKS[s.kind];
  const v = { phase: s.phase, r: s.r + 1, of: s.rounds, t: s.t + 1, tasks: tasksFor(s), kind: T.name, icon: T.icon, scores: ranking(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)) };
  if (['talk', 'vote', 'result'].includes(s.phase)) v.text = s.text;
  if (s.phase === 'vote') { v.n = Object.keys(s.votes).length; v.total = s.players.length; }
  if (s.phase === 'result') { const r = s.result; v.result = { caught: r.caught, counts: r.counts, tie: r.tie, right: r.right, last: r.last, pts: r.pts }; if (r.last) v.faker = nameOf(s, s.faker); if (!r.shown) v.busyUntil = r.at; }   // the points wait for the reveal: phones showed +2 under "Here it comes…" (8 Dec)
  if (s.phase === 'go') v.goNow = !!s.goNow;
  return v;
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const T = TASKS[s.kind], fake = pid === s.faker;
  const v = { phase: s.phase, round: s.round, kind: T.name, icon: T.icon, fake, score: s.scores[pid] };
  if (['read', 'go'].includes(s.phase)) v.text = fake ? T.faker : s.text;
  if (s.phase === 'go') v.goNow = !!s.goNow;
  if (s.phase === 'vote') { v.voted = s.votes[pid] || null; v.others = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name })); }
  if (s.phase === 'result') { v.shown = !!s.result.shown; if (v.shown) { v.caught = s.result.caught; v.last = s.result.last; v.spotted = s.result.last && s.result.rightIds.includes(pid); v.pts = s.result.last ? (fake ? (s.result.caught ? 0 : s.result.pts) : 0) : 0; } }
  return v;
}

export function renderTV(v, el) {
  document.body.classList.toggle('day', ['talk', 'vote', 'result', 'over'].includes(v.phase));
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
  let h = `<p class="cat">Round ${v.r} of ${v.of}${v.tasks > 1 ? ` · try ${v.t} of ${v.tasks}` : ''}</p>`;
  if (v.phase === 'read') h += `<div class="huntbig ready"><span>${v.icon}</span><b>${esc(v.kind)}</b></div><p class="say center">Read your phone. Keep it hidden. Do NOT do it yet!</p><p class="center"><span class="clock">${v.left}</span></p>
    <div class="how"><h3>How to play</h3><p class="inperson">👀 Same room only: you need to see each other.</p><ol><li>Every phone shows the same instruction, except the faker's.</li><li>On GO, everyone does it at the same time, out in the open.</li><li>The faker has to guess what to do and blend in.</li><li>Then the TV shows the instruction. Talk it over and vote. The faker gets up to three tries to stay hidden.</li></ol></div>`;
  if (v.phase === 'go') h += `<div class="huntbig fkgo"><span>${v.icon}</span><b>${v.goNow ? 'GO! Hold it!' : 'Ready…'}</b></div>`;
  if (v.phase === 'talk') h += `<div class="cq">${esc(v.text)}</div><p class="say">Keep holding! Look around. Who hesitated? Who copied?</p><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</p><button class="btn ghost" data-host="next">Vote now</button>`;
  if (v.phase === 'vote') h += `<div class="cq">${esc(v.text)}</div><p class="say">Vote for the faker on your phone. <span class="clock">${v.left}</span></p><div class="meter"><span style="width:${(100 * v.n) / v.total}%"></span></div><button class="btn ghost" data-host="next">Close the vote</button>`;
  if (v.phase === 'result') {
    // In beats (rule 1): each suspect lands with the characters who voted for them, fewest votes first; then the top
    // suspect gets its stamp; then who scored and the points, large (resultBeat). The chips land after the last beat.
    const r = v.result, lv = levels(r), m = lv.length, stamp = () => (r.caught ? 'FAKER!' : r.tie ? 'TIE: NO CATCH' : 'NOT THE FAKER');
    const rows = m ? `<div class="tally fksus${r.tie ? ' tied' : ''}">${r.counts.map((c, i) => `<div data-beat="${lv.indexOf(c.n) + 1}" style="--i:${i}" class="${c.top ? `fktop ${r.caught ? 'fkis' : 'fknot'}` : ''}"><i class="lchip" data-face="${esc(c.name)}"></i><span><b>${c.n}</b> ${esc(c.name)}</span>${voterFaces(c.by, '0.15s').replace('class="vslam"', 'class="vslam fa-voters"')}${c.top ? `<em class="fkstamp" data-beat="${m + 1}">${stamp()}</em>` : ''}</div>`).join('')}</div>` : '<p class="say">No votes!</p>';
    const at = m ? m + 1 : 0;
    const beat = !r.last ? resultBeat({ at, line: 'The faker is still hiding…' })
      : r.caught ? resultBeat({ at, who: r.right, line: `Caught! It was ${v.faker}`, pts: r.pts })
      : resultBeat({ at, who: [v.faker], line: `Got away! It was ${v.faker}`, pts: r.pts });
    h += `<div class="fkres">${rows}${beat}</div><button class="btn" data-host="next">Next</button>`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel">${h}</div>${scores}</div>`;
}
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  let h = '';
  // Every card is the same colour (review 7 Dec: the faker's maroon card could be spotted across the couch).
  // The card sits under a hold (C129): every phone shows the same chip, so the faker's card can't be read over a shoulder.
  if (v.phase === 'read' || v.phase === 'go') h = `<p class="muted">${v.icon} ${esc(v.kind)}</p>${peekChip(v.phase === 'read' ? 'Hold to read your card' : 'Hold to see it again', `<div class="fkcard">${v.fake ? '<b>🤫 You are the faker</b>' : ''}<p>${esc(v.text)}</p></div>`, 'fkpeek')}<p class="muted">${v.goNow ? 'Do it NOW and hold it!' : 'Wait for GO on the TV.'}</p>`;
  // From here every phone reads the same until the TV shows the result (8 Dec: the faker's own line, and a green "Still
  // hidden…" after a missed vote, gave them away to anyone glancing at their phone).
  else if (v.phase === 'talk') h = '<h2>Hold it!</h2><p class="say">Look around. Who is faking?</p>';
  else if (v.phase === 'vote') h = v.voted ? '<h2>Voted ✓</h2>' : `<h2>Who is the faker?</h2><div class="opts fkvote">${v.others.map(o => `<button class="opt" data-v="${esc(o.pid)}">${esc(o.name)}</button>`).join('')}</div>`;
  else if (v.phase === 'result') h = !v.shown ? '<h2>Here it comes…</h2>' : `<h2 class="${!v.caught && !v.last ? '' : v.fake ? (v.caught ? 'lose' : 'win') : v.caught || v.spotted ? 'win' : ''}">${!v.caught && !v.last ? 'Not yet… one more try' : v.fake ? (v.caught ? 'You got caught!' : 'You got away with it!') : v.spotted ? 'You spotted the faker! 🎯' : v.caught ? 'Faker caught!' : v.last ? 'The faker escaped' : 'Not yet… one more try'}</h2>`;
  else if (v.phase === 'over') h = '<h2>Thanks for playing!</h2>';
  el.innerHTML = h + `<p class="muted small">Score: ${v.score}</p>`;
  el.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => send({ type: 'vote', pick: b.dataset.v })));
}
// The line at the top of the phone (DESIGN rule 7): what to do now.
export function phoneHelp(v) {
  if (v.phase === 'read') return { wait: true, calm: true, now: 'Keep it secret. Wait for GO.' };
  if (v.phase === 'go') return { wait: true, calm: true, now: v.goNow ? 'Do it now, and hold it!' : 'Get ready…' };
  if (v.phase === 'talk') return { wait: true, now: 'Look around. Who is faking?' };
  if (v.phase === 'vote') return v.voted ? { wait: true } : { now: 'Tap who you think is faking.' };
  return v.phase === 'result' ? { wait: true } : null;
}
