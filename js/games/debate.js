// Point Taken (5 Dec, from the "Hot Takes" idea; renamed because Hot Takes is already a pack): two players argue a
// silly topic one typed line at a time, both writing at once. After each pair of lines, everyone else pulls a tug-of-war
// rope toward the line they liked, tapping as fast as they like. The rope's position after three lines decides it.
// Every player debates once; while two debate, everyone else is pulling, so nobody just watches.
import { esc } from '../ui.js';
import { isRude } from '../names.js';
import { versusStage } from '../reveal.js';

export const meta = {
  id: 'debate',
  name: 'Point Taken',
  min: 3,
  max: 16,
  blurb: 'Two players argue something silly. Everyone else pulls the rope.',
  walk: [
    { text: 'Point Taken. Two players argue something silly, like whether cereal is soup.' },
    { phase: 'write', text: 'The two debaters type one line each, at the same time. Short and punchy wins.' },
    { phase: 'pull', text: 'Then everyone else picks a side and taps as fast as they can to pull the rope. Three lines each, then the rope decides.' },
  ],
};
export const REV = '2026-12-05';
export const LINES = 3;
export const TIMES = { topic: 6000, write: 40000, pull: 8000, after: 4000, verdict: 7000 };
export const PTS = { line: 200, win: 500, crowd: 100 };

// Silly topics with two sides. Nothing political, religious or mean; both sides should be fun to argue.
export const TOPICS = [
  ['Cereal is soup', 'It is soup', 'It is not soup'], ['A hot dog is a sandwich', 'Sandwich', 'Not a sandwich'],
  ['Pineapple belongs on pizza', 'It belongs', 'It does not'], ['Socks with sandals', 'Fashion', 'Crime'],
  ['Cats are better than dogs', 'Cats', 'Dogs'], ['Breakfast for dinner', 'Best meal ever', 'Wrong all along'],
  ['Toilet paper over or under', 'Over', 'Under'], ['Is a straw one hole or two?', 'One hole', 'Two holes'],
  ['Mornings are the best part of the day', 'Mornings', 'Nights'], ['Ketchup on eggs', 'Delicious', 'Disgusting'],
  ['Summer beats winter', 'Summer', 'Winter'], ['Naps are for quitters', 'Quitters', 'Champions'],
  ['Board games beat video games', 'Board games', 'Video games'], ['Sharks would win against dinosaurs', 'Sharks', 'Dinosaurs'],
  ['Robots will make better chefs than people', 'Robots', 'People'], ['The middle seat gets both armrests', 'It does', 'It doesn\'t'],
  ['Is water wet?', 'Wet', 'Not wet'], ['Unicorns vs. dragons', 'Unicorns', 'Dragons'],
  ['Should pets be allowed to vote on dinner?', 'Pets vote', 'Humans decide'], ['Cake is better than pie', 'Cake', 'Pie'],
  ['Crunchy peanut butter', 'Crunchy', 'Smooth'], ['Waffles beat pancakes', 'Waffles', 'Pancakes'],
  ['A taco is a sandwich', 'Sandwich', 'Not a sandwich'], ['The floor is a valid place to keep clothes', 'Valid', 'Never'],
  ['Spoons are better than forks', 'Spoons', 'Forks'], ['Is a pop-tart a ravioli?', 'Ravioli', 'Not ravioli'],
  ['Aliens have already visited', 'They have', 'They haven\'t'], ['Mint chocolate chip is the best ice cream', 'Best', 'Toothpaste'],
  ['Elevators should have a no-talking rule', 'Silence', 'Chat away'], ['Clapping when the plane lands', 'Clap', 'Stay quiet'],
  ['It\'s fine to eat pizza with a knife and fork', 'Fine', 'Never'], ['Would you rather fight one horse-sized duck?', 'The duck', 'A hundred duck-sized horses'],
  ['Every house needs a slide', 'Every house', 'Use the stairs'], ['Sandcastles are real architecture', 'Real', 'Just sand'],
  ['Socks are a gift you should be happy to get', 'Happy', 'Disappointed'], ['The car radio belongs to the driver', 'Driver', 'Passenger'],
  ['Penguins are just tuxedo ducks', 'Tuxedo ducks', 'Majestic birds'], ['Popcorn is a breakfast food', 'Breakfast', 'Movie only'],
  ['Brushing your teeth before breakfast', 'Before', 'After'], ['Thumb wars should be an Olympic sport', 'Olympic', 'Backyard only'],
  // 5 Dec, second batch
  ['Is cereal better with or without milk?', 'With milk', 'Dry'], ['Hot dogs: ketchup or mustard?', 'Ketchup', 'Mustard'],
  ['A burrito is a wrap', 'It\'s a wrap', 'It\'s its own thing'], ['Snow days are the best days', 'Best days', 'Overrated'],
  ['The best seat is the window seat', 'Window', 'Aisle'], ['Shower in the morning or at night?', 'Morning', 'Night'],
  ['Pizza crusts should be eaten', 'Eat them', 'Leave them'], ['Should socks have a left and a right?', 'Yes', 'No'],
  ['Would you rather have a pet dragon or a pet dinosaur?', 'Dragon', 'Dinosaur'], ['Jelly beans are the best candy', 'Best', 'Worst'],
  ['Superpower: flying or invisibility?', 'Flying', 'Invisible'], ['Fruit counts as dessert', 'Dessert', 'Not dessert'],
  ['Is a cheeseburger a sandwich?', 'Sandwich', 'Burger'], ['Ghosts would be fun roommates', 'Fun', 'No thanks'],
  ['The ocean is scarier than space', 'Ocean', 'Space'], ['Puns are the highest form of humor', 'Highest', 'Lowest'],
  ['Halloween beats birthdays', 'Halloween', 'Birthdays'], ['Bedtime should be optional', 'Optional', 'Rules are rules'],
  ['Would you rather talk to animals or speak every language?', 'Animals', 'Every language'], ['Is a cookie just a flat cake?', 'Flat cake', 'Its own thing'],
];
// Lines the bots type, by nothing in particular. Generic enough to fit any topic.
const BOT_LINES = ['My opponent clearly hasn\'t thought this through.', 'I have done the research. It took four minutes.', 'Ask anyone. Literally anyone.', 'That is exactly what someone who is wrong would say.', 'Science agrees with me. Probably.', 'My grandma said so and she is never wrong.', 'I rest my case. Then I pick it back up.', 'Next you\'ll tell me the moon is cheese.', 'Facts don\'t care about your snacks.', 'This is the hill I am happy to stand on.', 'Bold words from someone on the wrong side.', 'The people have spoken. Mostly me.'];

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const ps = shuffle(players.map(p => p.pid), rnd), pairs = [];
  for (let i = 0; i < ps.length; i += 2) pairs.push([ps[i], ps[i + 1] ?? ps[(i + 2) % ps.length] ?? ps[0]]);
  if (pairs.length && pairs[pairs.length - 1][0] === pairs[pairs.length - 1][1]) pairs[pairs.length - 1][1] = ps.find(p => p !== pairs[pairs.length - 1][0]);
  const cap = opts.short ? 2 : opts.long ? 8 : 5;
  const seen = new Set(prev?.usedTopic || []);
  const order = shuffle([...TOPICS.keys()], rnd).sort((a, b) => seen.has(TOPICS[a][0]) - seen.has(TOPICS[b][0]));
  const s = {
    game: 'debate', players: players.map(p => ({ pid: p.pid, name: p.name })), pairs: pairs.slice(0, cap), topics: order.slice(0, cap), i: 0, round: 0,
    scores: Object.fromEntries(players.map(p => [p.pid, 0])),
  };
  s.usedTopic = [...seen, ...s.topics.map(k => TOPICS[k][0])].slice(-200);
  begin(s, Date.now());
  return s;
}
const T = s => TOPICS[s.topics[s.i]];
const pair = s => s.pairs[s.i];
const last = s => s.i === s.pairs.length - 1;
const isDebater = (s, pid) => pair(s).includes(pid);
function begin(s, now) { s.phase = 'topic'; s.line = 0; s.lines = []; s.rope = 0; s.pulls = {}; s.cur = {}; s.won = [0, 0]; s.result = null; s.round++; s.deadline = now + TIMES.topic; }
function toWrite(s, now) { s.phase = 'write'; s.cur = {}; s.round++; s.deadline = now + TIMES.write; }
function toPull(s, now) {
  const [a, b] = pair(s);
  for (const [k, pid] of [[0, a], [1, b]]) if (!s.cur[k]) s.cur[k] = { text: BOT_LINES[(s.i * 3 + s.line + k) % BOT_LINES.length], late: true, by: pid };
  s.lines.push([s.cur[0], s.cur[1]]);
  s.pulls = {}; s.phase = 'pull'; s.round++; s.pullAt = now; s.deadline = now + TIMES.pull;
}
// Rope: −100 is all the way to the left debater, +100 to the right. Each line moves it by the share of pulls.
function settleLine(s, now) {
  let l = 0, r = 0; for (const p of Object.values(s.pulls)) { l += p.l; r += p.r; }
  const move = l + r ? Math.round(((r - l) / (l + r)) * 34) : 0;
  s.rope = Math.max(-100, Math.min(100, s.rope + move));
  const side = l === r ? -1 : r > l ? 1 : 0, gain = {};
  if (side >= 0) { const w = pair(s)[side]; gain[w] = PTS.line; s.won[side]++; }
  for (const [pid, p] of Object.entries(s.pulls)) if (side >= 0 && !pid.startsWith('aud:') && (side ? p.r : p.l) > (side ? p.l : p.r)) gain[pid] = (gain[pid] || 0) + PTS.crowd;
  for (const [pid, g] of Object.entries(gain)) s.scores[pid] = (s.scores[pid] || 0) + g;
  s.lastLine = { l, r, side, gain, move };
  s.line++;
  if (s.line < LINES) { s.phase = 'after'; s.round++; s.deadline = now + TIMES.after; }
  else {
    const side2 = s.rope === 0 ? (s.won[0] === s.won[1] ? -1 : s.won[1] > s.won[0] ? 1 : 0) : s.rope > 0 ? 1 : 0;
    if (side2 >= 0) s.scores[pair(s)[side2]] += PTS.win;
    s.result = { side: side2 }; s.phase = 'verdict'; s.round++; s.deadline = now + TIMES.verdict;
  }
}
export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.players.some(p => p.pid === pid)) return s;
  if (s.phase === 'write' && a.type === 'line' && isDebater(s, pid)) {
    const k = pair(s).indexOf(pid);
    if (s.cur[k]) return s;
    const t = String(a.text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}<>{}\[\]\\`]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 90);
    if (!t || isRude(t)) return s;
    s.cur[k] = { text: t, by: pid };
    if (s.cur[0] && s.cur[1]) toPull(s, now);
  } else if (s.phase === 'pull' && a.type === 'pull' && !isDebater(s, pid)) {
    // Phones send a running count of taps for each side, about once a second; the newest count wins.
    const l = Math.max(0, Math.min(120, Math.round(Number(a.l) || 0))), r = Math.max(0, Math.min(120, Math.round(Number(a.r) || 0)));
    s.pulls[pid] = { l, r };
  }
  return s;
}
// The audience pulls too: a pick counts as five taps for that side.
export function audienceView(s, pid) { if (s.phase !== 'pull') return null; const [a, b] = s.lines[s.lines.length - 1]; const m = s.pulls['aud:' + pid]; return { q: 'Which line wins?', options: [{ v: 'l', label: `${nameOf(s, pair(s)[0])}: ${a.text}` }, { v: 'r', label: `${nameOf(s, pair(s)[1])}: ${b.text}` }], picked: m ? (m.l ? 'l' : 'r') : null }; }
export function audienceAct(s, pid, a) { if (s.phase === 'pull' && a?.type === 'aud' && (a.pick === 'l' || a.pick === 'r')) s.pulls['aud:' + pid] = a.pick === 'l' ? { l: 5, r: 0 } : { l: 0, r: 5 }; }
export function audienceTv(s) { return s.phase === 'pull' ? 'Audience: pick a side on your phones' : ''; }
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'topic') toWrite(s, now);
  else if (s.phase === 'write') toPull(s, now);
  else if (s.phase === 'pull') settleLine(s, now);
  else if (s.phase === 'after') toWrite(s, now);
  else if (s.phase === 'verdict') { if (last(s)) { s.phase = 'over'; s.round++; s.deadline = 0; } else { s.i++; begin(s, now); } }
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const pick = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];
export function narration(s) {
  // The topic is on the screen; the host doesn't read it (one recorded line per topic would be 60+ clips).
  if (s.phase === 'topic') return s.i === 0 ? 'Welcome to Point Taken! Two debaters, one silly topic. Here it is.' : last(s) ? 'Final debate. Here\'s the topic.' : pick(['Next debate. New topic, new victims.', 'Fresh debaters. Fresh topic.'], s.i);
  if (s.phase === 'write') return s.line === 0 ? 'Debaters, your opening line. Everyone else, get ready to pull.' : s.line === LINES - 1 ? 'Closing arguments. Make it count.' : pick(['Next line. Fight back.', 'Your rebuttal, please.'], s.line + s.i);
  if (s.phase === 'pull') return pick(['Pull!', 'Pick a side and pull!', 'Tap, tap, tap!'], s.line + s.i);
  if (s.phase === 'verdict') return s.result.side < 0 ? 'Dead even. The rope refuses to choose.' : pick(['Point taken!', 'And the rope has spoken.', 'The room has decided.'], s.i);
  if (s.phase === 'over') return 'That\'s Point Taken. Thank you, debaters. Nobody changed their mind.';
  return '';
}
export function cue(s) {
  if (s.phase === 'topic') return { sound: s.i === 0 ? 'fanfare' : 'gavel', wait: 1200, title: s.i === 0 ? 'Point Taken' : `Debate ${s.i + 1}`, sub: T(s)[0] };
  if (s.phase === 'pull') return { sound: 'whoosh', wait: 300 };
  if (s.phase === 'after') return { sound: s.lastLine?.side >= 0 ? 'cheer' : 'groan', wait: 200 };
  if (s.phase === 'verdict') return { sound: 'gavel', wait: 400, react: 'applause' };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: `${ranking(s)[0].name} wins!`, fx: 'confetti' };
  return null;
}
export function botAct(v, rnd = Math.random) {
  if (v.phase === 'write' && v.debater && !v.sent && rnd() < 0.3) return { type: 'line', text: BOT_LINES[Math.floor(rnd() * BOT_LINES.length)] };
  if (v.phase === 'pull' && !v.debater && rnd() < 0.6) { const n = 3 + Math.floor(rnd() * 10), side = rnd() < 0.5; return { type: 'pull', l: (v.myPull?.l || 0) + (side ? 0 : n), r: (v.myPull?.r || 0) + (side ? n : 0) }; }
  return null;
}

export function tvView(s, now = Date.now()) {
  const t = T(s), [a, b] = pair(s), v = { phase: s.phase, n: s.i + 1, of: s.pairs.length, topic: t[0], sides: [t[1], t[2]], names: [nameOf(s, a), nameOf(s, b)], line: Math.min(s.line + (s.phase === 'write' || s.phase === 'pull' ? 1 : 0), LINES), lines: LINES, rope: s.rope, won: s.won, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  v.said = s.lines.map(([x, y]) => [x.text, y.text]);
  if (s.phase === 'write') v.ready = [!!s.cur[0], !!s.cur[1]];
  if (s.phase === 'pull') { let l = 0, r = 0; for (const p of Object.values(s.pulls)) { l += p.l; r += p.r; } v.live = { l, r }; v.pullers = Object.keys(s.pulls).length; v.crowd = s.players.length - 2; }
  if (s.phase === 'after') v.lastLine = s.lastLine;
  if (s.phase === 'verdict') v.winner = s.result.side;
  return v;
}
export function phoneView(s, pid) {
  if (!s.players.some(p => p.pid === pid)) return { phase: 'spectate' };
  const t = T(s), [a, b] = pair(s), k = pair(s).indexOf(pid);
  const v = { phase: s.phase, topic: t[0], sides: [t[1], t[2]], names: [nameOf(s, a), nameOf(s, b)], line: Math.min(s.line + 1, LINES), lines: LINES, debater: k >= 0, side: k, score: s.scores[pid] };
  if (s.phase === 'write') { v.sent = k >= 0 && !!s.cur[k]; v.mine = k >= 0 ? s.cur[k]?.text || '' : ''; v.said = s.lines.map(([x, y]) => [x.text, y.text]); }
  if (s.phase === 'pull') { v.said = s.lines[s.lines.length - 1].map(x => x.text); if (String(pid).startsWith('bot-')) v.myPull = s.pulls[pid] || null; v.key = `${s.i}.${s.line}`; }
  if (s.phase === 'after') v.lastLine = s.lastLine;
  if (s.phase === 'verdict') { v.winner = s.result.side; v.rope = s.rope; }
  if (s.phase === 'over') { const r = ranking(s); v.place = r.findIndex(x => x.pid === pid) + 1; v.winnerName = r[0].name; }
  return v;
}

// ---------- renderers ----------
const ropeHtml = (rope, live) => {
  // live: the rope moves toward where this line's pulls are heading, on top of where it already is.
  const extra = live && live.l + live.r ? ((live.r - live.l) / (live.l + live.r)) * 34 : 0, x = Math.max(-100, Math.min(100, rope + extra));
  return `<div class="ptrope"><div class="ptzone l"></div><div class="ptzone r"></div><div class="ptline"></div><div class="ptknot" style="--x:${(x / 2).toFixed(1)}%"></div></div>`;
};
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const sideCard = (k, text, cls = '') => `<div class="ptside s${k} ${cls}"><div class="ptwho"><i class="sfmini" data-face="${esc(v.names[k])}"></i><b>${esc(v.names[k])}</b><small>${esc(v.sides[k])}</small></div>${text !== undefined ? `<p class="ptsay">${text ? `“${esc(text)}”` : '<span class="muted">writing…</span>'}</p>` : ''}</div>`;
  const head = `<p class="cat">Debate ${v.n} of ${v.of} · line ${v.line} of ${v.lines}</p><div class="cq ptq">${esc(v.topic)}</div>`;
  let h = '';
  if (v.phase === 'topic') h = `${versusStage(v.names[0], v.names[1], v.topic)}<p class="cat">Debate ${v.n} of ${v.of}</p><div class="cq ptq ptbig">${esc(v.topic)}</div><div class="ptvs">${sideCard(0)}<b class="ptvsx">VS</b>${sideCard(1)}</div><p class="muted">Debaters write on their phones. Everyone else pulls.</p>`;
  if (v.phase === 'write') h = `${head}${ropeHtml(v.rope)}<div class="ptpair">${sideCard(0, '', v.ready[0] ? 'ready' : '')}${sideCard(1, '', v.ready[1] ? 'ready' : '')}</div><p class="muted">${v.ready.map((r, k) => `${esc(v.names[k])} ${r ? '✓ ready' : 'is writing…'}`).join(' · ')} <span class="clock inline ${v.left <= 8 ? 'hurry' : ''}">${v.left}</span></p>${v.said.length ? `<div class="pthist">${v.said.map((p, i) => `<div><small>${i + 1}</small><span>“${esc(p[0])}”</span><span>“${esc(p[1])}”</span></div>`).join('')}</div>` : ''}<button class="btn ghost" data-host="next">Time's up</button>`;
  if (v.phase === 'pull') { const [a, b] = v.said[v.said.length - 1]; h = `${head}${ropeHtml(v.rope, v.live)}<div class="ptpair">${sideCard(0, a, 'say')}${sideCard(1, b, 'say')}</div><p class="ptpull">PULL! <small>${v.live.l} ⟵ taps ⟶ ${v.live.r}</small> <span class="clock inline ${v.left <= 3 ? 'hurry' : ''}">${v.left}</span></p>`; }
  if (v.phase === 'after') { const L2 = v.lastLine; h = `${head.replace(/line \d+/, `line ${v.line}`)}${ropeHtml(v.rope)}<div class="ptpair">${sideCard(0, v.said[v.said.length - 1][0], L2.side === 0 ? 'won' : 'lost')}${sideCard(1, v.said[v.said.length - 1][1], L2.side === 1 ? 'won' : 'lost')}</div><p class="say center">${L2.side < 0 ? 'A dead heat!' : `${esc(v.names[L2.side])} takes that line (${L2.side ? L2.r : L2.l} taps to ${L2.side ? L2.l : L2.r})`}</p>`; }
  if (v.phase === 'verdict') h = `<p class="cat">Debate ${v.n} of ${v.of}</p><div class="cq ptq">${esc(v.topic)}</div>${ropeHtml(v.rope)}<div class="ptvs verdict">${sideCard(0, undefined, v.winner === 0 ? 'won' : 'lost')}<b class="ptvsx">VS</b>${sideCard(1, undefined, v.winner === 1 ? 'won' : 'lost')}</div><h2 class="win center">${v.winner < 0 ? 'A tie!' : `Point taken: ${esc(v.names[v.winner])}!`}</h2><button class="btn" data-host="next">${v.n < v.of ? 'Next debate' : 'Finish'}</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(v.scores[0].name)} wins!</h2><div class="podium">${v.scores.slice(0, 3).map((p, i) => `<div class="pod p${i + 1}"><b>${esc(p.name)}</b><span>${p.score.toLocaleString()}</span></div>`).join('')}</div><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel pt">${h}</div>${scores}</div>`;
}
// Taps are counted on the phone and sent about once a second, so the TV and the server aren't flooded.
let pull = { key: '', l: 0, r: 0, sentL: 0, sentR: 0, timer: 0 }, draft = { key: '', t: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? 'You won! 🏆' : `${esc(v.winnerName)} wins`}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'} with ${v.score.toLocaleString()} points.</p>`; return; }
  const topic = `<p class="tq small">${esc(v.topic)}</p>`;
  if (v.phase === 'topic') { el.innerHTML = `${topic}${v.debater ? `<h2>You're debating!</h2><p class="say">You argue: <b>${esc(v.sides[v.side])}</b>. Against ${esc(v.names[1 - v.side])}.</p>` : `<p class="say">${esc(v.names[0])} (${esc(v.sides[0])}) vs. ${esc(v.names[1])} (${esc(v.sides[1])}). Get ready to pull!</p>`}`; return; }
  if (v.phase === 'write') {
    if (!v.debater) { el.innerHTML = `${topic}<p class="say">The debaters are writing line ${v.line} of ${v.lines}. Get your thumbs ready…</p>`; return; }
    if (v.sent) { el.innerHTML = `${topic}<h2>Line sent</h2><p class="say">“${esc(v.mine)}”</p><p class="muted">Waiting for ${esc(v.names[1 - v.side])}…</p>`; return; }
    const key = v.topic + v.line; if (draft.key !== key) draft = { key, t: '' };
    el.innerHTML = `${topic}<p class="muted">You argue <b>${esc(v.sides[v.side])}</b> · line ${v.line} of ${v.lines}${v.line === v.lines ? ' (closing)' : ''}</p>${v.said.length ? `<p class="muted small">They said: “${esc(v.said[v.said.length - 1][1 - v.side])}”</p>` : ''}<form id="ptf"><textarea id="ptt" maxlength="90" rows="3" placeholder="${v.line === 1 ? 'Your opening line…' : 'Hit back…'}">${esc(draft.t)}</textarea><button class="btn">Send line</button></form>`;
    const f = el.querySelector('#ptf'), t = el.querySelector('#ptt');
    t.oninput = () => (draft.t = t.value);
    f.onsubmit = e => { e.preventDefault(); const x = t.value.trim(); if (!x) return; f.querySelector('button').disabled = true; send({ type: 'line', text: x }); };
    return;
  }
  if (v.phase === 'pull') {
    if (v.debater) { el.innerHTML = `${topic}<h2>The room is pulling!</h2><p class="say">Watch the rope on the TV.</p>`; return; }
    if (pull.key !== v.key) { clearInterval(pull.timer); pull = { key: v.key, l: v.myPull?.l || 0, r: v.myPull?.r || 0, sentL: 0, sentR: 0, timer: 0 }; }
    el.innerHTML = `<p class="muted">Tap the side you liked, as fast as you can</p><div class="ptbtns"><button class="ptbtn l" data-pl="l"><small>${esc(v.names[0])}</small><span>“${esc(v.said[0])}”</span><b id="ptl">${pull.l}</b></button><button class="ptbtn r" data-pl="r"><small>${esc(v.names[1])}</small><span>“${esc(v.said[1])}”</span><b id="ptr">${pull.r}</b></button></div>`;
    const flush = () => { if (pull.l !== pull.sentL || pull.r !== pull.sentR) { pull.sentL = pull.l; pull.sentR = pull.r; send({ type: 'pull', l: pull.l, r: pull.r }); } };
    el.querySelectorAll('[data-pl]').forEach(b => (b.onpointerdown = e => { e.preventDefault(); const k = b.dataset.pl; pull[k] = Math.min(120, pull[k] + 1); el.querySelector(k === 'l' ? '#ptl' : '#ptr').textContent = pull[k]; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); try { navigator.vibrate?.(8); } catch {} }));
    clearInterval(pull.timer); pull.timer = setInterval(() => { if (!el.isConnected || !el.querySelector('.ptbtns')) { clearInterval(pull.timer); flush(); return; } flush(); }, 900);
    return;
  }
  clearInterval(pull.timer);
  if (v.phase === 'after') { const L2 = v.lastLine; el.innerHTML = `${topic}<h2>${L2.side < 0 ? 'Dead heat!' : `${esc(v.names[L2.side])} takes it`}</h2>${v.debater ? '' : `<p class="say">${(v.myPull && ((L2.side === 1 && v.myPull.r > v.myPull.l) || (L2.side === 0 && v.myPull.l > v.myPull.r))) ? 'You pulled for the winner: +100' : 'Next line coming up.'}</p>`}`; return; }
  if (v.phase === 'verdict') el.innerHTML = `${topic}<h2 class="${v.debater && v.winner === v.side ? 'win' : ''}">${v.winner < 0 ? 'A tie!' : v.debater ? (v.winner === v.side ? 'You won the debate!' : 'The rope went the other way') : `Point taken: ${esc(v.names[v.winner])}`}</h2><p class="muted">${v.score.toLocaleString()} points</p>`;
}
