// Werewolf: pure game engine (runs on the TV/host) plus TV and phone renderers.
// The host owns the state. Phones only send actions and render the view they are sent.
import { revealStage } from '../reveal.js';
import { esc } from '../ui.js';
import { quote } from '../reel.js';

// Phones fetch the TV's copy when this changes (js/games/lazy.js): the review fixes of 8 Dec changed what phones get.
export const REV = 3;
export const meta = {
  noBots: true,   // this game is about talking it over, which a bot can't do (Tom, 22 Dec)
  readyPhases: ['day'],   // phones get Ready to vote in the day talk (js/tv.js)
  teamEnd: true,   // ends on the team podium, after "Who were the wolves?" and the story (8 Dec, Tom: decision C143)
  id: 'werewolf',
  name: 'Werewolf',
  min: 5,
  max: 16,
  blurb: 'Secret roles, night attacks and a village vote. Find the wolves before they find you.',
  // The walkthrough: a sample round on the real screens (see walkStart in js/tv.js). Each step stops at a phase.
};

export const ROLES = {
  W: { name: 'Werewolf', color: '#e2483d', text: 'Each night, pick a villager to eliminate with your pack. By day, act innocent.' },
  S: { name: 'Seer', color: '#a9b8ff', text: 'Each night, check one player to learn if they are a werewolf.' },
  D: { name: 'Doctor', color: '#7fc8a9', text: 'Each night, protect one player from the wolves. You can protect yourself.' },
  V: { name: 'Villager', color: '#f3ecd2', text: 'Find the werewolves. Talk, accuse and vote them out by day.' },
};

const DEATH_LINES = [
  'The village wakes to find {n} gone. Claw marks lead into the forest.',
  'A scream at midnight. By morning, {n} is no more.',
  'The rooster crows, but {n} does not answer.',
  'Muddy paw prints stop at {n}\'s door.',
  'The wolves feasted well. {n} has been taken.',
];

// nightFirst: the first night's directions run about 20 s, so that night never ends under them (review 8 Dec: the
// morning came while the narrator was still saying who taps what).
export const TIMES = { nightMin: 15000, nightFirst: 26000, discuss: 180000, verdict: 15000 };

const wolfCount = n => (n <= 6 ? 1 : n <= 10 ? 2 : 3);

export function setup(players, rnd = Math.random) {
  const n = players.length;
  const deck = [];
  for (let i = 0; i < wolfCount(n); i++) deck.push('W');
  deck.push('S');
  if (n >= 6) deck.push('D');
  while (deck.length < n) deck.push('V');
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return {
    game: 'werewolf',
    phase: 'roles',
    round: 0,
    players: players.map((p, i) => ({ pid: p.pid, name: p.name, role: deck[i], alive: true })),
    ready: {},
    night: null,
    votes: {},
    morning: '',
    verdict: null,
    winner: null,
    deadline: 0,
    log: [],
  };
}

const P = (s, pid) => s.players.find(p => p.pid === pid);
const alive = s => s.players.filter(p => p.alive);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';

function winner(s) {
  const a = alive(s);
  const w = a.filter(p => p.role === 'W').length;
  if (w === 0) return 'V';
  if (w >= a.length - w) return 'W';
  return null;
}

function startNight(s, now) {
  s.phase = 'night';
  s.round++;
  s.night = { picks: {}, seerSaw: null, start: now };
  s.votes = {};
  s.verdict = null;
}

function nightDone(s, now) {
  const everyone = alive(s).every(p => s.night.picks[p.pid] !== undefined);
  return everyone && now - s.night.start >= (s.round === 1 ? TIMES.nightFirst : TIMES.nightMin);
}

function resolveNight(s, now, rnd) {
  const n = s.night;
  const wolfPicks = alive(s).filter(p => p.role === 'W').map(p => n.picks[p.pid]).filter(Boolean);
  const count = {};
  wolfPicks.forEach(t => (count[t] = (count[t] || 0) + 1));
  const top = Math.max(0, ...Object.values(count));
  const tied = Object.keys(count).filter(k => count[k] === top);
  const victim = tied.length ? tied[Math.floor(rnd() * tied.length)] : null;
  const doc = alive(s).find(p => p.role === 'D');
  const saved = doc ? n.picks[doc.pid] : null;
  if (victim && victim !== saved) {
    const v = P(s, victim);
    v.alive = false;
    const line = DEATH_LINES[(s.round - 1) % DEATH_LINES.length];
    s.morning = `${line.replace('{n}', v.name)} They were a ${ROLES[v.role].name}.`;
    s.died = true;
    s.reveal = { name: v.name, role: v.role };
  } else {
    if (victim) (s.reel ||= []).push({ saved: victim, doc: doc.pid });   // for the highlight reel
    s.morning = victim ? 'Howls echoed through the night, but the Doctor got there first. Everyone survived!' : 'Everyone survived!';   // recorded ("A quiet night." had no clip)
    s.died = false;
    s.reveal = null;
  }
  s.log.push(`Night ${s.round}: ${s.morning}`);
  s.night = null;
  s.winner = winner(s);
  if (s.winner) return (s.phase = 'over');
  s.phase = 'day';
  s.deadline = now + TIMES.discuss;
}

// The vote has no clock: it ends when everyone has voted, or when the host closes it (review 8 Dec: the phones showed
// the day's leftover 2:33 counting down to nothing).
function startVote(s) { s.phase = 'vote'; s.votes = {}; s.deadline = 0; }

function resolveVote(s, now) {
  const count = {};
  Object.values(s.votes).forEach(t => (count[t] = (count[t] || 0) + 1));
  const ranked = Object.entries(count).sort((a, b) => b[1] - a[1]);
  const tally = ranked.map(([pid, c]) => ({ name: pid === 'skip' ? 'Skip' : nameOf(s, pid), count: c }));
  let out = null;
  let text;
  if (ranked.length && ranked[0][0] !== 'skip' && !(ranked[1] && ranked[1][1] === ranked[0][1])) {
    out = P(s, ranked[0][0]);
    out.alive = false;
    text = `The village voted out ${out.name}. They were a ${ROLES[out.role].name}.`;
  } else {
    text = ranked.length ? 'The vote was split, so nobody was voted out.' : 'Nobody voted, so nobody was voted out.';
  }
  s.log.push(`Day ${s.round}: ${text}`);
  s.verdict = { text, tally, role: out ? out.role : null, name: out ? out.name : null, pid: out ? out.pid : null };
  if (out) (s.reel ||= []).push({ pid: out.pid, role: out.role, got: Object.keys(s.votes).filter(p => s.votes[p] === out.pid) });   // for the highlight reel
  s.winner = winner(s);
  s.phase = 'verdict';
  s.deadline = now + TIMES.verdict;
}

// A phone did something.
export function act(s, pid, a, now = Date.now()) {
  const me = P(s, pid);
  if (!me || !a) return s;
  // Ghosts keep playing: dead villagers guess a wolf, dead wolves guess the Seer (C142). Right guesses are shown at the
  // end and earn a night point.
  if (!me.alive && a.type === 'ghost' && s.phase !== 'over') {
    const t = P(s, a.target);
    if (t && t.alive && t.pid !== pid && !(me.role === 'W' && t.role === 'W')) { s.ghost = s.ghost || {}; s.ghost[pid] = a.target; }
    return s;
  }
  if (s.phase === 'roles' && a.type === 'ready') s.ready[pid] = true;
  else if (s.phase === 'night' && me.alive && a.type === 'pick') {
    const t = P(s, a.target);
    if (!t || !t.alive) return s;
    if (me.role === 'W' && t.role === 'W') return s;
    if (me.role === 'S') {
      if (s.night.picks[pid] || t.pid === pid) return s; // one look per night
      s.night.seerSaw = { name: t.name, wolf: t.role === 'W' };
    }
    s.night.picks[pid] = t.pid;
  } else if (s.phase === 'vote' && me.alive && a.type === 'vote') {
    if (a.target !== 'skip' && !(P(s, a.target) || {}).alive) return s;
    s.votes[pid] = a.target;
    if (alive(s).every(p => s.votes[p.pid])) resolveVote(s, now);
  }
  if (s.phase === 'roles' && s.players.every(p => s.ready[p.pid])) startNight(s, now);
  return s;
}

// A button on the TV.
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a === 'next' && s.phase === 'roles') startNight(s, now);
  else if (a === 'next' && s.phase === 'day') startVote(s);
  else if (a === 'next' && s.phase === 'vote') resolveVote(s, now);
  else if (a === 'next' && s.phase === 'verdict') s.winner ? (s.phase = 'over') : startNight(s, now);
  else if (a === 'next' && s.phase === 'night') resolveNight(s, now, rnd); // stuck night: force it
  return s;
}

// Called every second on the host.
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'night' && nightDone(s, now)) resolveNight(s, now, rnd);
  else if (s.phase === 'day' && now >= s.deadline) startVote(s);
  else if (s.phase === 'verdict' && now >= s.deadline) s.winner ? (s.phase = 'over') : startNight(s, now);
  return s;
}

// What the TV narrator says when a phase begins.
export function narration(s) {
  switch (s.phase) {
    case 'roles': return 'Welcome to the village. Something is hunting among you. Check your phone for your secret role, and keep it hidden.';
    case 'night': return s.round === 1
      ? 'Night falls on the village. Look only at your own phone, and stay silent. Werewolves, choose your victim. Seer, choose someone to investigate. Doctor, choose someone to protect. Everyone else, pick who you suspect.'
      : `Night ${s.round}. The village sleeps. Make your choice on your phone, and not a sound.`;
    case 'day': return `Good morning, village. ${s.morning} Now talk it over. Who do you suspect?`;
    case 'vote': return 'Time to vote. Choose who leaves the village on your phone.';
    case 'verdict': return s.verdict.text;
    case 'over': return s.winner === 'V' ? 'The village wins! Every werewolf has been found.' : 'The werewolves win! They now outnumber the village.';
  }
  return '';
}

// Sound effect to play when a phase begins, and how long to wait before the narrator speaks.
export function cue(s) {
  switch (s.phase) {
    case 'roles': return { sound: 'join', wait: 600, title: 'Werewolf', sub: 'Check your phone for your secret role' };
    case 'night': return { sound: 'night', wait: 2600, ambient: true, title: `Night ${s.round}`, sub: 'The village sleeps', tone: 'night' };
    case 'day': return { sound: 'dawn', after: s.died ? 'death' : 'safe', wait: 2400, title: `Morning ${s.round}`, sub: s.died ? 'Someone didn\'t wake up…' : 'Everyone made it through', tone: 'dawn' };
    case 'vote': return { sound: 'vote', wait: 500, title: 'The Vote', sub: 'Choose on your phone' };
    case 'verdict': return { sound: 'drumroll', after: s.verdict.role ? 'death' : 'safe', wait: 2300, sayAt: 3300 };   // the line with its beat (the tally, then the verdict)
    case 'over': return s.winner === 'V'
      ? { sound: 'win', wait: 1600, title: 'The Village Wins', sub: 'Every wolf has been found', tone: 'dawn', fx: 'confetti' }
      : { sound: 'lose', wait: 1600, title: 'The Wolves Win', sub: 'The village has fallen', tone: 'blood', fx: 'claws' };
  }
  return null;
}

// What each person should be doing right now, by role.
const HINTS = {
  day: {
    W: 'Blend in. Act like a worried villager and steer suspicion toward someone else, but don\'t push too hard.',
    S: 'You know something. Hint at it carefully. If the wolves work out you\'re the Seer, you\'re their next target.',
    D: 'Keep a low profile. If the wolves learn you\'re the Doctor, they\'ll come for you first.',
    V: 'Ask questions. Who\'s too quiet? Who\'s accusing too fast? Who changed their story?',
  },
};
// The vote screen says the same to everyone: a wolf's own advice there could be read off the phone at a glance (review 8 Dec).
const VOTE_HINT = 'Most votes is out. A tie means nobody leaves.';

// ---------- views ----------
export function tvView(s, now = Date.now()) {
  const a = alive(s);
  const base = {
    phase: s.phase, round: s.round,
    // The player just voted out stays in the roster as they were until the role card turns (review 8 Dec: the chip went
    // grey with "Villager" under it while the card was still face down).
    players: s.players.map(p => ({ name: p.name, alive: p.alive, role: s.phase === 'over' || !p.alive ? p.role : null, late: s.phase === 'verdict' && s.verdict?.pid === p.pid })),
    left: Math.max(0, Math.ceil(((s.deadline || 0) - now) / 1000)),
  };
  if (s.phase === 'roles') base.done = Object.keys(s.ready).length;
  if (s.phase === 'night') base.done = a.filter(p => s.night.picks[p.pid] !== undefined).length;
  if (s.phase === 'vote') base.done = a.filter(p => s.votes[p.pid]).length;
  base.total = s.phase === 'roles' ? s.players.length : a.length;
  if (s.phase === 'day') { base.morning = s.morning; base.reveal = s.reveal || null; }
  if (s.phase === 'verdict') { base.verdict = s.verdict; base.reveal = s.verdict.name ? { name: s.verdict.name, role: s.verdict.role } : null; }
  base.ghosts = s.players.filter(p => !p.alive).length;
  if (s.phase === 'over') {
    base.winner = s.winner; base.log = s.log;
    // The two sides for the team podium (js/tv.js teamPods): the village is everyone who isn't a wolf.
    base.teams = [{ name: 'Village', members: s.players.filter(p => p.role !== 'W').map(p => p.name) }, { name: 'Wolves', members: s.players.filter(p => p.role === 'W').map(p => p.name) }];
    base.teamWin = s.winner === 'V' ? 0 : 1;
    // Everyone on the winning side gets tonight's points (js/tv.js countNight; review 8 Dec: nobody did).
    base.winners = s.players.filter(p => (p.role === 'W') === (s.winner === 'W')).map(p => p.name);
    base.ghostRight = s.players.filter(p => !p.alive && p.role !== 'W' && (P(s, (s.ghost || {})[p.pid]) || {}).role === 'W').map(p => p.name);
    base.ghostSeer = s.players.filter(p => !p.alive && p.role === 'W' && (P(s, (s.ghost || {})[p.pid]) || {}).role === 'S').map(p => p.name);
    base.nightBonus = [...base.ghostRight, ...base.ghostSeer];   // a right ghost guess is worth a night point (js/tv.js countNight)
  }
  return base;
}

export function phoneView(s, pid) {
  const me = P(s, pid);
  if (!me) return { phase: 'spectate' };
  // Voted out a moment ago: the phone waits for the TV's card to turn before it says so (review 8 Dec).
  const v = { phase: s.phase, round: s.round, role: me.role, alive: me.alive || (s.phase === 'verdict' && s.verdict?.pid === pid) };
  const others = alive(s).filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name }));
  if (me.role === 'W') v.pack = s.players.filter(p => p.role === 'W' && p.pid !== pid).map(p => p.name);
  if (!v.alive && s.phase !== 'over') {
    v.ghostOptions = me.role === 'W' ? others.filter(o => P(s, o.pid).role !== 'W') : others; v.ghostPick = (s.ghost || {})[pid] || null;
    v.ghostAsk = me.role === 'W' ? 'S' : 'W';
  }
  if (s.phase === 'roles') v.ready = !!s.ready[pid];
  if (s.phase === 'night' && me.alive) {
    v.picked = s.night.picks[pid] || null;
    if (me.role === 'W') {
      v.prompt = 'Choose who the pack attacks.';
      v.options = others.filter(o => P(s, o.pid).role !== 'W');
      v.packPicks = alive(s).filter(p => p.role === 'W' && p.pid !== pid && s.night.picks[p.pid]).map(p => ({ who: p.name, target: nameOf(s, s.night.picks[p.pid]) }));
    } else if (me.role === 'S') {
      v.prompt = 'Choose one player to look into.';
      v.options = others;
      v.saw = v.picked ? s.night.seerSaw : null;
    } else if (me.role === 'D') {
      v.prompt = 'Choose one player to protect tonight.';
      v.options = alive(s).map(p => ({ pid: p.pid, name: p.pid === pid ? p.name + ' (you)' : p.name }));
    } else {
      v.prompt = 'Who do you suspect? (Everyone taps something at night, so nobody can tell who has a power.)';
      v.options = others;
    }
  }
  if (s.phase === 'vote' && me.alive) { v.options = others; v.voted = s.votes[pid] || null; }
  if (s.phase === 'day') { v.morning = s.morning; v.hint = HINTS.day[me.role]; v.sheet = 'WSDV'.split('').map(r => [r, s.players.filter(p => p.role === r).length]).filter(x => x[1]); }
  if (s.phase === 'vote') v.hint = VOTE_HINT;
  if (s.phase === 'over') v.won = s.winner === (me.role === 'W' ? 'W' : 'V');
  return v;
}

// What a bot player does with its phone view. Returns an action or null. Bots pick at random.
export function botAct(v, rnd = Math.random) {
  const any = list => list[Math.floor(rnd() * list.length)];
  if (!v.alive) return v.ghostOptions?.length && !v.ghostPick && rnd() < 0.5 ? { type: 'ghost', target: any(v.ghostOptions).pid } : null;   // test games: ghosts guess too
  if (v.phase === 'roles' && !v.ready) return { type: 'ready' };
  if (v.phase === 'night' && v.options && v.options.length && !v.picked) return { type: 'pick', target: any(v.options).pid };
  if (v.phase === 'vote' && v.options && v.options.length && !v.voted) return { type: 'vote', target: any(v.options).pid };
  return null;
}

// ---------- renderers ----------
const roleIcon = r => ({
  W: '<path d="M20 78 30 24 44 44 52 40 60 44 74 24 82 78Q51 96 20 78Z" fill="#e2483d"/><circle cx="40" cy="58" r="4" fill="#fff"/><circle cx="62" cy="58" r="4" fill="#fff"/>',
  S: '<ellipse cx="50" cy="50" rx="40" ry="22" fill="none" stroke="#a9b8ff" stroke-width="6"/><circle cx="50" cy="50" r="12" fill="#a9b8ff"/>',
  D: '<rect x="40" y="14" width="20" height="72" rx="4" fill="#7fc8a9"/><rect x="14" y="40" width="72" height="20" rx="4" fill="#7fc8a9"/>',
  V: '<path d="M16 86V46L50 18 84 46V86Z" fill="#f3ecd2"/><rect x="42" y="58" width="16" height="28" fill="#171c44"/>',
})[r];

const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// "How it happened" on the end screen. A long game (a dozen nights at 16 players) made it 25 lines and shrank the whole
// screen to unreadable (review 8 Dec): past 8 lines the nights and days where nothing happened go, and it splits in two.
// The end (8 Dec, Tom: decision C143): once "Who were the wolves?" has turned, the story gets its own beat before the
// podium (js/tv.js endBeat), so the ceremony no longer covers it.
export function endBeat(v) {
  if (v.phase !== 'over' || !v.log?.length) return null;
  const ghosts = (v.ghostRight?.length ? `<p class="say">👻 Ghosts who guessed a wolf: <b>${v.ghostRight.map(esc).join(', ')}</b> (+1 night point)</p>` : '') +
    (v.ghostSeer?.length ? `<p class="say">👻 Wolf ghosts who found the Seer: <b>${v.ghostSeer.map(esc).join(', ')}</b> (+1 night point)</p>` : '');
  return { title: v.winner === 'V' ? 'The village wins' : 'The werewolves win', ms: 9000, html: `<div class="wwend">${story(v.log)}${ghosts}</div>` };
}
const story = log => {
  const keep = log.length > 8 ? log.filter(l => !/nobody was voted out|Everyone survived/.test(l)) : log;
  return `<div class="wwstory ${keep.length > 8 ? 'two' : ''}"><h3>How it happened</h3>${keep.map(l => `<p>${esc(l)}</p>`).join('')}</div>`;
};
export function renderTV(v, el) {
  document.body.classList.toggle('day', ['day', 'vote', 'verdict'].includes(v.phase));
  const roster = `<div class="roster">${v.players.map(p => `<div class="chip ${p.alive || p.late ? '' : 'out'}" ${p.late ? 'data-beat="3" data-beat-class="out"' : ''} ${p.role ? `style="--rc:${ROLES[p.role].color}"` : ''}><i class="lchip wwf" data-face="${esc(p.name)}"></i><span class="nm">${esc(p.name)}</span>${p.role ? `<small class="${p.late ? 'late' : ''}">${ROLES[p.role].name}</small>` : ''}</div>`).join('')}</div>`;
  const progress = `<div class="meter"><span style="width:${v.total ? (100 * v.done) / v.total : 0}%"></span></div><p class="muted">${v.done} of ${v.total}</p>`;
  let h = '';
  if (v.phase === 'roles') h = `<h2>Check your phone</h2><p class="say">Press and hold your card to see your secret role. Don't let anyone see it. Then tap <b>I've seen it</b>.</p>${progress}
    <div class="how"><h3>How to play</h3><ol>
      <li><b>Night:</b> everyone looks only at their own phone. The <span style="color:${ROLES.W.color}">Werewolves</span> pick a victim, the <span style="color:${ROLES.S.color}">Seer</span> checks one player, the <span style="color:${ROLES.D.color}">Doctor</span> protects one player. Villagers pick a suspect, so nobody can tell who's tapping what.</li>
      <li><b>Morning:</b> the TV reveals who was taken. Everyone talks: accuse, defend, bluff.</li>
      <li><b>Vote:</b> everyone votes on their phone. Most votes is out, and their role is revealed.</li>
      <li><b>Win:</b> the village wins by voting out every wolf. The wolves win when they equal the villagers.</li>
    </ol></div>
    <button class="btn" data-host="next">Everyone's ready, start the night</button>`;
  if (v.phase === 'night') h = `<h2>Night ${v.round}</h2><p class="say">Shh. Eyes on your own phone only. Everyone makes a choice.</p>${progress}<p class="muted">Tip: tap at the same pace as everyone else, and keep a straight face.</p><button class="btn ghost" data-host="next">Force the night to end</button>`;
  if (v.phase === 'day') h = `<h2>Morning ${v.round}</h2><p class="say">${esc(v.morning)}</p><p class="clock">${mmss(v.left)}</p><p class="muted">Talk it over. Who's been too quiet? Who's pointing fingers? Your phone has tips for your role. Voting starts when the clock runs out.</p><button class="btn" data-host="next">Start the vote now</button>`;
  if (v.phase === 'vote') h = `<h2>Vote</h2><p class="say">Vote on your phone for who leaves the village. Most votes is out. A tie means nobody leaves.</p>${progress}<button class="btn ghost" data-host="next">Close the vote</button>`;
  // The verdict in beats (DESIGN rule 1): the votes, then who leaves as the role card turns over (its flip runs 2.2–3.6 s).
  if (v.phase === 'verdict') h = `<h2>The verdict</h2><div class="tally" data-beat="1">${v.verdict.tally.map(t => `<div><b>${t.count}</b> ${esc(t.name)}</div>`).join('') || '<div>No votes</div>'}</div><p class="say" data-beat="3">${esc(v.verdict.text)}</p><button class="btn" data-host="next">Continue</button>`;
  if (v.phase === 'over') h = `${revealStageQ(v.players.filter(p => p.role === 'W').map(p => p.name), v.winner === 'V' ? 'Caught' : 'Got away', v.winner === 'V', '<span class="ipemoji">🐺</span>', 'were the werewolves')}<img class="endscene" src="art/werewolf-${v.winner === 'V' ? 'village' : 'wolves'}.jpg" alt="" onerror="this.remove()"><h2 class="${v.winner === 'V' ? 'win' : 'lose'}">${v.winner === 'V' ? 'The village wins' : 'The werewolves win'}</h2>${v.ghostRight?.length ? `<p class="say">👻 Ghosts who guessed a wolf: <b>${v.ghostRight.map(esc).join(', ')}</b></p>` : ''}${story(v.log)}<div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  const reveal = v.reveal ? `<div class="reveal-card ${v.fresh ? 'flip' : 'shown'}" style="--rc:${ROLES[v.reveal.role].color}"><div class="rc-inner"><div class="rc-back"></div><div class="rc-front"><svg viewBox="0 0 100 100">${roleIcon(v.reveal.role)}</svg><b>${esc(v.reveal.name)}</b><span>${ROLES[v.reveal.role].name}</span></div></div><span class="kostamp rcko">Out</span></div>` : '';
  const hasStory = h.includes('class="wwstory ');
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''} ${hasStory ? 'hasstory' : ''}"><div class="panel ${v.phase === 'night' ? 'dim' : ''} ${hasStory ? 'hasstory' : ''} ${h.includes('class="wwstory two"') ? 'hastwo' : ''} ${reveal ? 'hascard' : ''}">${reveal}${h}</div>${roster}</div>`;
}

// Who is in this game (review 19 Dec): the roles dealt and what each one does, so nobody has to ask mid-argument.
const SHORT = { W: 'remove one player each night', S: 'learns one player each night', D: 'protects one player each night', V: 'finds the wolves and votes' };
const sheetHtml = sh => sh?.length ? `<div class="wwsheet"><b>In this game</b>${sh.map(([r, n]) => `<p><i style="background:${ROLES[r].color}"></i>${n > 1 ? n + ' ' : ''}${ROLES[r].name}${n > 1 ? 's' : ''}<small> · ${SHORT[r]}</small></p>`).join('')}</div>` : '';
export function renderPhone(v, el, send) {
  const card = r => `<div class="card" id="card" tabindex="0" style="--rc:${ROLES[r].color}"><div class="face"><p class="say">Hold to see your role</p></div></div>`;
  const opts = (list, picked, type) => `<div class="opts">${list.map(o => `<button class="opt ${picked === o.pid ? 'on' : ''}" data-${type}="${esc(o.pid)}">${esc(o.name)}</button>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'spectate') h = `<h2>Game in progress</h2><p>You'll join the next round.</p>`;
  // The bar above says to watch quietly (one message, rule 13; review 8 Dec: 16 players ran 224 px past a 375×667 phone).
  else if (!v.alive && v.phase !== 'over') h = `<h2>You're out</h2>${v.ghostOptions ? `<h3>👻 Ghost guess: ${v.ghostAsk === 'S' ? "who's the Seer?" : "who's a wolf?"}</h3><p class="muted ghosthint">Change it any time. A right guess earns a night point at the end.</p><div class="opts ghostopts">${v.ghostOptions.map(o => `<button class="opt ${v.ghostPick === o.pid ? 'on' : ''}" data-ghost="${esc(o.pid)}">${esc(o.name)}</button>`).join('')}</div>` : ''}<div class="ghostcard">${card(v.role)}</div>`;
  else if (v.phase === 'roles') h = `<h2>Your secret role</h2><p class="muted">Press and hold the card. Keep your screen hidden from others.</p>${card(v.role)}<button class="btn" data-ready ${v.ready ? 'disabled' : ''}>${v.ready ? 'Waiting for others' : "I've seen it"}</button>`;
  else if (v.phase === 'night') {
    h = `<h2>Night ${v.round}</h2><p>${esc(v.prompt)}</p>`;
    if (v.saw) h += `<div class="reveal ${v.saw.wolf ? 'lose' : 'win'}">${esc(v.saw.name)} is ${v.saw.wolf ? 'a werewolf' : 'not a werewolf'}</div><p class="muted">Remember it. Waiting for the night to end.</p>`;
    else h += opts(v.options, v.picked, 'pick');
    if (v.packPicks && v.packPicks.length) h += `<p class="muted">Your pack picked: ${v.packPicks.map(p => esc(p.who) + ' → ' + esc(p.target)).join(', ')}</p>`;
    if (v.picked && !v.saw) h += `<p class="muted">Locked in. You can change it until the night ends.</p>`;
  } else if (v.phase === 'day') h = `<h2>Morning</h2><p class="say">${esc(v.morning)}</p><div class="hint wwtip" id="tip" tabindex="0"><b>Your tip</b><p class="muted">Hold to read it</p></div>${sheetHtml(v.sheet)}`;   // behind a hold like the role card: the role's colour, name and advice could be read off the phone (review 8 Dec)
  else if (v.phase === 'vote') h = `<h2>Vote someone out</h2><p class="muted">${esc(v.hint)}</p>${opts(v.options.concat([{ pid: 'skip', name: 'Skip vote' }]), v.voted, 'vote')}${v.voted ? '<p class="muted">Vote in. You can change it until everyone has voted.</p>' : ''}`;
  else if (v.phase === 'verdict') h = `<h2>The verdict</h2>`;   // the TV turns the card; the phone doesn't say it first (the bar above says to watch)
  else if (v.phase === 'over') h = `<h2 class="${v.won ? 'win' : 'lose'}">${v.won ? 'You won!' : 'You lost'}</h2><p>You were the ${ROLES[v.role].name}. Check the TV for everyone's roles.</p>`;
  el.innerHTML = h;

  const c = el.querySelector('#card');
  if (c) {
    const face = c.querySelector('.face');
    const show = e => { e && e.preventDefault(); c.classList.add('on'); face.innerHTML = `<img class="rolepic" src="art/werewolf-role-${v.role}.jpg" alt="" onerror="this.remove()"><svg viewBox="0 0 100 100">${roleIcon(v.role)}</svg><div class="rn">${ROLES[v.role].name}</div><p>${ROLES[v.role].text}</p>${v.pack ? `<p class="muted">${v.pack.length ? 'Your pack: ' + v.pack.map(esc).join(', ') : 'You hunt alone.'}</p>` : ''}`; };
    const hide = () => { c.classList.remove('on'); face.innerHTML = '<p class="say">Hold to see your role</p>'; };
    c.addEventListener('pointerdown', show);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => c.addEventListener(e, hide));
    c.addEventListener('keydown', e => (e.key === ' ' || e.key === 'Enter') && show(e));
    c.addEventListener('keyup', hide);
    c.addEventListener('contextmenu', e => e.preventDefault());
  }
  const tip = el.querySelector('#tip');
  if (tip) {
    const p = tip.querySelector('p'), on = e => { e && e.preventDefault(); tip.classList.add('on'); tip.style.setProperty('--rc', ROLES[v.role].color); p.className = ''; p.innerHTML = `<b>${ROLES[v.role].name}:</b> ${esc(v.hint)}${v.pack && v.pack.length ? `<br><span class="muted">Your pack: ${v.pack.map(esc).join(', ')}</span>` : ''}`; };
    const off = () => { tip.classList.remove('on'); tip.style.removeProperty('--rc'); p.className = 'muted'; p.textContent = 'Hold to read it'; };
    tip.addEventListener('pointerdown', on); ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => tip.addEventListener(e, off));
    tip.addEventListener('keydown', e => (e.key === ' ' || e.key === 'Enter') && on(e)); tip.addEventListener('keyup', off); tip.addEventListener('contextmenu', e => e.preventDefault());
  }
  el.querySelectorAll('[data-ghost]').forEach(b => (b.onclick = () => send({ type: 'ghost', target: b.dataset.ghost })));
  el.querySelectorAll('[data-ready]').forEach(b => (b.onclick = () => send({ type: 'ready' })));
  el.querySelectorAll('[data-pick]').forEach(b => (b.onclick = () => send({ type: 'pick', target: b.dataset.pick })));
  el.querySelectorAll('[data-vote]').forEach(b => (b.onclick = () => send({ type: 'vote', target: b.dataset.vote })));
}

// First-game coach lines, one per step.
export function guide(s) {
  return { roles: 'Look at your phone in secret. Wolves want to outnumber the village; everyone else wants to find the wolves.', night: 'Everyone keeps their eyes on their own phone. Wolves pick someone, the Seer checks someone, the Doctor protects someone. Everyone else taps too, so nobody can tell who has a power.', day: 'Talk it out! Who is acting odd? The Seer may want to hint at what they learned without painting a target on themselves.', vote: 'Vote on your phone for who to send away. The most votes goes. A tie means nobody goes.', verdict: s.verdict?.name ? 'Their role is revealed. Then night falls again. Keep going until one side wins.' : 'Nobody leaves this time. Night falls again. Keep going until one side wins.' }[s.phase] || '';
}

// What this player should be doing right now, and what they are trying to achieve, in plain words for the phone.
export function phoneHelp(v) {
  if (!v || !v.role || v.phase === 'spectate') return null;
  const goal = v.role === 'W' ? 'You win when the wolves are as many as the villagers. Stay hidden.' : 'You win when every werewolf has been voted out.';
  const role = v.phase === 'roles' && !v.ready ? null : { W: 'You are a WEREWOLF. At night you and your pack secretly pick someone to remove. By day, pretend to be a villager and steer the vote away from the wolves.', S: 'You are the SEER, on the village side. Each night you check one player and learn whether they are a werewolf. Use what you learn in the day talk, carefully: the wolves want you gone.', D: 'You are the DOCTOR, on the village side. Each night you pick one player to protect. If the wolves attack them, nothing happens. You may protect yourself.', V: 'You are a VILLAGER. You have no night power. You still tap a name at night so nobody can tell who has one. By day, talk, spot the liars and vote.' }[v.role];
  const steps = ['Night: everyone looks only at their own phone and taps a name, in silence.', 'Morning: the TV says who the wolves got. Everyone talks out loud about who seems suspicious.', 'Vote: tap who should leave. The most votes is out, and their role is shown.', 'Repeat until one side wins.'];
  if (!v.alive && v.phase !== 'over') return { wait: true, now: 'You are out. Watch quietly. No hints to the living!', goal, role, steps };
  const now = { roles: 'Press and HOLD the card to see your secret role. Hide your screen. Then tap “I’ve seen it”.', night: v.saw ? 'You have your answer. Remember it and wait for morning.' : { W: 'Tap who the wolves remove tonight. Agree with your pack.', S: 'Tap one player to find out if they are a werewolf.', D: 'Tap one player to protect tonight.', V: 'Tap who you suspect. Everyone taps, so your choice stays secret.' }[v.role], day: 'Talk out loud with everyone: who is lying? Tap Ready to vote when you are done talking.', vote: 'Tap the player you want voted out.', verdict: 'Watch the TV to see who was voted out.' }[v.phase];
  return { now, ...(v.phase === 'day' ? { bar: '🗣️ Talk it out' } : {}), wait: v.phase === 'day' || v.phase === 'verdict' || (v.phase === 'night' && !!v.saw), goal, role, steps };
}

// Who has to be Ready before the day's talk ends: the living.
export const readyWho = s => s.players.filter(p => p.alive).map(p => p.pid);

const revealStageQ = (n, st, g, art, sub) => revealStage(n, st, g, art, sub, 'Who were the wolves?');

// The highlight reel (js/reel.js): the innocent the village voted out, the night the Doctor got there first, and the wolf they caught.
export function reelPicks(s) {
  const all = s.reel || [], most = f => all.filter(f).sort((a, b) => b.got.length - a.got.length)[0];
  return [most(x => x.got && x.role !== 'W'), all.find(x => x.saved), most(x => x.got && x.role === 'W')].filter(Boolean);
}
export function reel(s) {
  const N = p => nameOf(s, p);
  return reelPicks(s).map(x => x.saved ? quote({ kick: 'Just in time', text: x.saved === x.doc ? 'Saved themselves' : `Saved ${N(x.saved)}`, by: [N(x.doc)], byLine: 'The Doctor was', foot: 'The wolves went hungry', end: 'cheer' })
    : x.role === 'W' ? quote({ kick: 'The village got one', text: 'It was a werewolf', by: [N(x.pid)], byLine: 'Voted out:', crowd: x.got.map(N), foot: x.got.length === 1 ? 'One vote did it' : `${x.got.length} votes`, end: 'cheer' })
    : quote({ kick: 'The village got it very wrong', text: x.role === 'S' || x.role === 'D' ? `They were the ${ROLES[x.role].name}` : `Just a ${ROLES[x.role].name}`, by: [N(x.pid)], byLine: 'Voted out:', crowd: x.got.map(N), mood: 'wow', foot: x.got.length === 1 ? 'One vote did it' : `${x.got.length} votes` }));
}
