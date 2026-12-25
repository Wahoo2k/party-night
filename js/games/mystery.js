// The Moon Diamond: a whole-evening whodunit in 15 minutes. Everyone gets a character. One of you secretly took the
// Moon Diamond from its glass case during dinner and hid it. Over three acts, the TV reveals clues to everyone, and each
// phone gets private clues and a notebook. Talk, question, accuse. Then vote: who took it, what they hid it in, and when
// (8 Dec, C048: who / what / when, and rooms of our own). Points are in hundreds like other games (C137). The thief
// wins by not getting caught.
import { pick2 } from '../pick2.js';
import { esc } from '../ui.js';

// Phones fetch the TV's copy when this changes (js/games/lazy.js): 8 Dec, the accusation is who / what / when and the
// phone sends notebook marks.
export const REV = 4;   // 19 Dec: private questions (ask/answer)
export const meta = {
  noBots: true,   // this game is about talking it over, which a bot can't do (Tom, 22 Dec)
  id: 'mystery',
  name: 'The Moon Diamond',
  min: 4,
  max: 10,
  blurb: 'Someone at the party stole the diamond. Three acts of clues. Who did it?',
  // Everyone taps Ready and the act ends early (review pick #6, 19 Dec: acts dragged once the room was done talking).
  readyPhases: ['act'], readyLabel: '✋ Done with this act',
};

export const CHARACTERS = [
  ['The Butler', '🤵', 'Knows every secret passage in the manor.'], ['The Chef', '👩‍🍳', 'Was in and out of the kitchen all night.'],
  ['The Gardener', '🧑‍🌾', 'Has muddy boots and a key to the boathouse.'], ['The Duchess', '👸', 'Owes a lot of money to someone.'],
  ['The Opera Singer', '🎤', 'Sang a very long song at dinner.'], ['The Mechanic', '🧑‍🔧', 'Fixed the fuse box earlier that day.'],
  ['The Librarian', '📚', 'Was looking for an old map of the manor.'], ['The Pilot', '🧑‍✈️', 'Has a plane waiting at the airfield.'],
  ['The Magician', '🎩', 'Did a disappearing trick at dinner.'], ['The Detective\'s Cousin', '🕵️', 'Claims to be "helping" with the case.'],
];
// When it was taken (a moment of the dinner), what it was hidden in, and the manor's rooms (only for alibis and the
// thief's cover story; the accusation names no room).
export const WHENS = ['Soup', 'Toast', 'Song', 'Magic trick', 'Dessert', 'Fireworks'];
export const WHATS = ['Teapot', 'Hatbox', 'Flowerpot', 'Birthday cake', 'Piano', 'Fishbowl'];
export const ROOMS = ['Boathouse', 'Music Room', 'Attic', 'Sun Porch', 'Map Room', 'Boot Room'];
export const during = i => (WHENS[i] === 'Dessert' ? 'dessert' : 'the ' + WHENS[i].toLowerCase());
const inThe = i => 'the ' + WHATS[i].toLowerCase();
export const ACTS = ['The empty case', 'Footprints and whispers', 'The final clue'];
export const TIMES = { roles: 25000, act: 150000, accuse: 60000, reveal: 20000 };
export const PTS = { thief: 500, who: 300, what: 100, when: 100 };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function setup(players, rnd = Math.random) {
  const order = shuffle(players.map(p => ({ pid: p.pid, name: p.name })), rnd);
  const chars = shuffle([...CHARACTERS.keys()], rnd);
  const s = { game: 'mystery', players: order, char: {}, asks: [], round: 0, act: 0, clues: {}, know: {}, notes: {}, pub: [], outWhen: [], outWhat: [], votes: {}, phase: 'roles', deadline: Date.now() + TIMES.roles };
  order.forEach((p, i) => { s.char[p.pid] = chars[i % chars.length]; s.clues[p.pid] = []; s.know[p.pid] = { when: [], what: [], clear: [] }; s.notes[p.pid] = []; });
  s.thief = order[Math.floor(rnd() * order.length)].pid;
  s.when = Math.floor(rnd() * WHENS.length); s.what = Math.floor(rnd() * WHATS.length);
  // Everything that isn't the answer can be ruled out by a clue, in a shuffled order.
  s.falseWhens = shuffle(WHENS.map((_, i) => i).filter(i => i !== s.when), rnd);
  s.falseWhats = shuffle(WHATS.map((_, i) => i).filter(i => i !== s.what), rnd);
  s.innocents = shuffle(order.map(p => p.pid).filter(p => p !== s.thief), rnd);
  s.alibied = [];
  s.rooms = shuffle(ROOMS.map((_, i) => i), rnd);
  const buddy = s.innocents[0];
  s.clues[s.thief].push(`🤫 You are the thief! You took it during ${during(s.when)} and hid it in ${inThe(s.what)}.`, `Your cover story: say you were in the ${ROOMS[s.rooms[0]]} with ${who(s, buddy)} for most of the evening.`);
  return s;
}
// The private questions this act: one about a moment, one about a hiding place, one about the other guests.
const QS = [0, 1, 2];
const qText = (s, q, act = s.act) => q === 0 ? `Were you watching the glass case during ${during(act % WHENS.length)}?` : q === 1 ? `Did you look inside ${inThe((act * 2 + 1) % WHATS.length)}?` : 'Can you vouch for anyone here?';
const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const who = (s, pid) => `${nameOf(s, pid)} (${CHARACTERS[s.char[pid]][0]})`;

function deal(s) {
  const a = s.act;
  // Public clues: one moment and one hiding place ruled out each act.
  const w = s.falseWhens.shift(), x = s.falseWhats.shift();
  if (w !== undefined) { s.outWhen.push(w); s.pub.push(`🕰️ Every guest was at the table during ${during(w)}. Nobody took it then.`); }
  if (x !== undefined) { s.outWhat.push(x); s.pub.push(`🔎 ${WHATS[x]}: searched. No diamond.`); }
  // Private clues: some innocents learn that someone else is innocent, others learn a moment or hiding place that's ruled out.
  const pool = s.innocents.filter(p => !s.alibied.includes(p));
  s.innocents.forEach((pid, i) => {
    const k = s.know[pid];
    if ((i + a) % 2 === 0 && pool.length > 1) {
      const other = pool.find(o => o !== pid && !s.alibied.includes(o));
      if (other && s.alibied.length < s.innocents.length - 1) { s.alibied.push(other); k.clear.push(other); s.clues[pid].push(`👀 Act ${a + 1}: you were with ${who(s, other)} in the ${ROOMS[s.rooms[1 + ((i + a) % (ROOMS.length - 1))]]} for most of the evening. They couldn't have done it.`); return; }
    }
    // A moment or hiding place this player hasn't heard about yet (never the real one).
    const when = s.falseWhens.find(r => !k.when.includes(r)), what = s.falseWhats.find(r => !k.what.includes(r));
    if (when !== undefined && (i % 2 === 0 || what === undefined)) { k.when.push(when); s.clues[pid].push(`🗝️ Act ${a + 1}: you watched the glass case all through ${during(when)}. The diamond was still there.`); }
    else if (what !== undefined) { k.what.push(what); s.clues[pid].push(`🧤 Act ${a + 1}: you looked inside ${inThe(what)} yourself. Empty.`); }
  });
  s.clues[s.thief].push(a === 2 ? `⚠️ Act 3: ${s.alibied.length ? `${who(s, s.alibied[0])} has a solid alibi. Point suspicion somewhere else!` : 'Nobody has a solid alibi yet. Stay calm.'}` : (a === 0 ? '🗣️ Act 1: tell your cover story early, before anyone asks.' : `🗣️ Act 2: ${who(s, s.innocents[s.innocents.length - 1])} looks nervous. Maybe point that out?`));
}

export function act(s, pid, a, now = Date.now()) {
  if (!a || !s.char.hasOwnProperty(pid)) return s;
  // The notebook (C140): a private mark against a guest you have ruled out, any time before you accuse.
  if (a.type === 'note' && (s.phase === 'roles' || s.phase === 'act') && s.char.hasOwnProperty(a.pid) && a.pid !== pid) {
    const n = s.notes[pid] || (s.notes[pid] = []), k = n.indexOf(a.pid);
    if (k >= 0) n.splice(k, 1); else n.push(a.pid);
    return s;
  }
  // A private question (review pick #5, 19 Dec): once an act, ask one guest a yes-or-no question; only you see the
  // answer. Anyone can lie, the thief most of all.
  if (a.type === 'ask' && s.phase === 'act' && s.char.hasOwnProperty(a.to) && a.to !== pid && QS.includes(a.q) && !(s.asks ||= []).some(x => x.from === pid && x.act === s.act)) {
    s.asks.push({ from: pid, to: a.to, q: a.q, act: s.act, ans: null }); return s;
  }
  if (a.type === 'answer' && s.phase === 'act') { const x = s.asks?.[a.i]; if (x && x.to === pid && x.ans === null) { x.ans = !!a.yes; } return s; }
  if (s.phase !== 'accuse' || a.type !== 'accuse') return s;
  if (!s.char.hasOwnProperty(a.suspect) || a.suspect === pid || !WHATS[a.what] || !WHENS[a.when]) return s;
  s.votes[pid] = { suspect: a.suspect, what: a.what, when: a.when };
  if (s.players.every(p => s.votes[p.pid])) reveal(s, now);
  return s;
}

function reveal(s, now) {
  const count = {};
  Object.values(s.votes).forEach(v => (count[v.suspect] = (count[v.suspect] || 0) + 1));
  const top = Math.max(0, ...Object.values(count));
  const most = Object.keys(count).filter(k => count[k] === top);
  const caught = top > 0 && most.length === 1 && most[0] === s.thief;
  s.points = {};
  s.players.forEach(p => {
    const v = s.votes[p.pid]; let pts = 0;
    if (p.pid === s.thief) pts = caught ? 0 : PTS.thief;
    else if (v) pts = (v.suspect === s.thief ? PTS.who : 0) + (v.what === s.what ? PTS.what : 0) + (v.when === s.when ? PTS.when : 0);
    s.points[p.pid] = pts;
  });
  s.caught = caught; s.count = count;
  s.phase = 'reveal'; s.round++; s.deadline = now + 12000;   // the answer holds for a moment, then the game ends like every other (podium choices, tonight's tally)
}

export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'roles' || (s.phase === 'act' && s.act < ACTS.length - 1)) {
    if (s.phase === 'act') s.act++;
    s.phase = 'act'; s.half = false; deal(s); s.round++; s.deadline = now + TIMES.act;
  } else if (s.phase === 'act') { s.phase = 'accuse'; s.round++; s.deadline = now + TIMES.accuse; }
  else if (s.phase === 'accuse') reveal(s, now);
  else if (s.phase === 'reveal') { s.phase = 'over'; s.round++; }
  return s;
}
export function tick(s, now = Date.now()) {
  // A nudge from the host a minute before each act ends (review #41: two silent minutes). A new round number brings the line.
  if (s.phase === 'act' && !s.half && s.deadline - now < 60000 && s.deadline - now > 8000) { s.half = true; s.round++; return s; }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s;
}

export function narration(s) {
  if (s.phase === 'roles') return 'Some time during dinner, the Moon Diamond vanished from its glass case. One of you took it. Check your phone for your character. Keep it secret if you are the thief!';
  if (s.phase === 'act' && s.half) return ['One minute left in this act. Compare your clues.', 'One minute to go. Who is acting suspicious?', 'Last minute of this act. Say what you know.'][s.act % 3];
  if (s.phase === 'act') return [`Act one. ${ACTS[0]}. Read your clues, then share what you know. Or what you want people to think you know.`, `Act two. ${ACTS[1]}. New clues are on your phones and on the TV.`, `Act three. ${ACTS[2]}. This is your last chance to question each other.`][s.act];
  if (s.phase === 'accuse') return 'Time to accuse! On your phone, choose who took it, what they hid it in, and when.';
  if (s.phase === 'reveal') return `It was taken during ${during(s.when)}, and hidden in ${inThe(s.what)}. The thief was ${who(s, s.thief)}! ${s.caught ? 'And you caught them!' : 'And they got away with it!'}`;   // the moment and the hiding place are their own sentence, so the host can say them (a sentence with a player's name has no recording)
  return '';
}
export function cue(s) {
  if (s.phase === 'roles') return { sound: 'night', wait: 1800, title: 'The Moon Diamond', sub: 'The Moon Diamond is missing', tone: 'night', ambient: 'crickets' };
  if (s.phase === 'act' && s.half) return { sound: 'tick', wait: 300 };
  if (s.phase === 'act') return { sound: 'drumroll', wait: 1200, title: `Act ${s.act + 1}`, sub: ACTS[s.act], tone: 'night' };
  if (s.phase === 'accuse') return { sound: 'vote', wait: 500, title: 'Accuse!', tone: 'blood' };
  // Neither the outcome nor a name on the title card (review 8 Dec: "Case closed!" and the thief's name came before
  // the accusations and the truth had been shown). The answer lands on the TV's beats.
  if (s.phase === 'reveal') return { sound: 'drumroll', wait: 1500, title: 'The truth', sub: 'Who took the Moon Diamond?', tone: 'night' };
  return null;
}

export function botAct(v, rnd = Math.random) {
  // Bots keep a notebook too: they mark a guest their clues cleared, now and then.
  if (v.phase === 'act' && v.incoming) return { type: 'answer', i: v.incoming.i, yes: rnd() < 0.5 };
  if (v.phase === 'act' && v.ask?.qs && v.suspects?.length && rnd() < 0.05) return { type: 'ask', to: v.suspects[Math.floor(rnd() * v.suspects.length)].pid, q: Math.floor(rnd() * v.ask.qs.length) };   // its one private question this act
  if (v.phase === 'act' && v.suspects) { const c = v.suspects.find(x => x.clear && !x.noted); return c && rnd() < 0.3 ? { type: 'note', pid: c.pid } : null; }
  if (v.phase !== 'accuse' || v.voted) return null;
  const sus = v.suspects.filter(x => !x.clear && !x.noted);
  const t = (sus.length ? sus : v.suspects)[Math.floor(rnd() * (sus.length || v.suspects.length))];
  const whats = v.whats.filter(r => !r.out), whens = v.whens.filter(r => !r.out);
  return { type: 'accuse', suspect: t.pid, what: whats[Math.floor(rnd() * whats.length)].i, when: whens[Math.floor(rnd() * whens.length)].i };
}

const boards = s => ({
  whats: WHATS.map((r, i) => ({ i, name: r, out: s.outWhat.includes(i) })),
  whens: WHENS.map((r, i) => ({ i, name: r, out: s.outWhen.includes(i) })),
});
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, act: s.act + 1, actName: ACTS[s.act], pub: s.pub, ...boards(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), cast: s.players.map(p => ({ name: p.name, char: CHARACTERS[s.char[p.pid]] })), n: Object.keys(s.votes).length, total: s.players.length };
  if (s.phase === 'reveal' || s.phase === 'over') v.truth = { thief: nameOf(s, s.thief), char: CHARACTERS[s.char[s.thief]], what: WHATS[s.what], when: WHENS[s.when], during: during(s.when), inThe: inThe(s.what), caught: s.caught, votes: s.players.map(p => ({ name: p.name, n: s.count[p.pid] || 0, pts: s.points[p.pid] })),
    acc: s.players.filter(p => s.votes[p.pid]).map(p => ({ name: p.name, suspect: nameOf(s, s.votes[p.pid].suspect), what: WHATS[s.votes[p.pid].what], when: WHENS[s.votes[p.pid].when] })) };
  // The shared end screen's podium reads these (review 8 Dec: with no scores listed the game ended with no podium, rule 27).
  if (s.phase === 'over') v.scores = s.players.map(p => ({ pid: p.pid, name: p.name, score: s.points[p.pid] || 0 })).sort((a, b) => b.score - a.score);
  return v;
}
// Each guest's accusation as an answer card before the truth (review 8 Dec: ten result rows came at once; rule 23, six
// at a time). The cards don't say right or wrong: the truth lands after them, on the TV's first beat.
export function callouts(v) {
  if (v.phase !== 'reveal' || !v.truth?.acc?.length) return null;
  return v.truth.acc.map(a => ({ who: a.name, text: a.suspect, ok: null, res: `${a.what} · ${a.when}`, pts: 0 }));
}
export function phoneView(s, pid) {
  if (!s.char.hasOwnProperty(pid)) return { phase: 'spectate' };
  const thief = pid === s.thief, k = s.know[pid], notes = s.notes[pid] || [];
  const v = { phase: s.phase, round: s.round, char: CHARACTERS[s.char[pid]], thief, clues: s.clues[pid], act: s.act + 1, ...boards(s) };
  // Also grey out what this player's own clues rule out.
  if (!thief) { v.whens.forEach(r => { if (k.when.includes(r.i)) r.out = true; }); v.whats.forEach(r => { if (k.what.includes(r.i)) r.out = true; }); }
  // The notebook (act) and the accusation (accuse) list the other guests; a cleared or crossed-off guest is dimmed.
  if (s.phase === 'act' || s.phase === 'accuse') v.suspects = s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name, char: CHARACTERS[s.char[p.pid]][0], clear: !thief && k.clear.includes(p.pid), noted: notes.includes(p.pid) }));
  if (s.phase === 'accuse') v.voted = !!s.votes[pid];
  if (s.phase === 'act') {
    const mine = (s.asks || []).find(x => x.from === pid && x.act === s.act), i = (s.asks || []).findIndex(x => x.to === pid && x.ans === null && x.act === s.act);
    v.ask = mine ? { to: nameOf(s, mine.to), q: qText(s, mine.q), ans: mine.ans } : { qs: QS.map(q => qText(s, q)) };
    if (i >= 0) v.incoming = { i, from: nameOf(s, s.asks[i].from), q: qText(s, s.asks[i].q) };
  }
  // The phone waits while the TV shows the accusations and the truth (review 8 Dec: "+3" and the answer were on the phones first).
  if (s.phase === 'over') { v.points = s.points[pid]; v.caught = s.caught; { const m = s.votes[pid]; if (!thief && m) v.got = [m.suspect === s.thief, m.what === s.what, m.when === s.when]; } v.truth = `${who(s, s.thief)}, ${WHATS[s.what]}, ${WHENS[s.when]}`; }
  return v;
}

const grid = v => `<div class="mmboards"><div><h3>Hidden in</h3>${v.whats.map(r => `<span class="${r.out ? 'out' : ''}">${esc(r.name)}</span>`).join('')}</div><div><h3>When</h3>${v.whens.map(r => `<span class="${r.out ? 'out' : ''}">${esc(r.name)}</span>`).join('')}</div></div>`;
export function renderTV(v, el) {
  document.body.classList.toggle('night', v.phase !== 'reveal' && v.phase !== 'over');
  const cast = `<div class="mmcast">${v.cast.map(c => `<div><span>${c.char[1]}</span><b>${esc(c.name)}</b><small>${esc(c.char[0])}</small></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'roles') h = `<h2>💎 The Moon Diamond is missing!</h2><p class="say">Some time during dinner, the diamond vanished from its glass case. One of you took it and hid it. Check your phone to meet your character.</p>${cast}<button class="btn" data-host="next">Begin Act 1</button><div class="how"><h3>How to play</h3><ol><li>Everyone plays a character. One of you is secretly the thief.</li><li>Each act, the TV shows clues for everyone, and your phone shows clues only you know.</li><li>Share what you know. The thief will lie! Rule guests out in the notebook on your phone.</li><li>At the end, accuse: who took it, what they hid it in, and when. The thief wins if the group gets it wrong.</li></ol></div>`;
  if (v.phase === 'act') h = `<p class="cat">Act ${v.act} of 3</p><h2>${esc(v.actName)}</h2><div class="mmclues">${v.pub.map((c, i) => `<p style="animation-delay:${i * 0.1}s">${esc(c)}</p>`).join('')}</div>${grid(v)}<p class="clock ${v.left <= 20 ? 'hurry' : ''}">${Math.floor(v.left / 60)}:${String(v.left % 60).padStart(2, '0')}</p>${cast}<button class="btn ghost" data-host="next">${v.act < 3 ? 'Next act' : 'Time to accuse'}</button>`;
  if (v.phase === 'accuse') h = `<h2>🔍 Accuse!</h2><p class="say">Who took it, what did they hide it in, and when? Vote on your phone.</p>${grid(v)}<div class="meter"><span style="width:${(100 * v.n) / v.total}%"></span></div><p class="muted center">${v.n} of ${v.total} <span class="clock">${v.left}</span></p><button class="btn ghost" data-host="next">Reveal the truth</button>`;
  // In beats (DESIGN rules 1 and 3; review 8 Dec: the answer, every vote and every point came in one frame): the truth,
  // then the votes against each guest, then the points landing.
  const bt = n => (v.phase === 'reveal' ? ` data-beat="${n}"` : '');
  if (v.phase === 'reveal' || v.phase === 'over') h = `<h2 class="mmend ${v.truth.caught ? 'win' : 'lose'}"${bt(1)}>${v.truth.caught ? 'Case closed!' : 'The thief got away!'}</h2><div class="mmtruth"${bt(1)}><span>${v.truth.char[1]}</span><p><b>${esc(v.truth.thief)}</b>, ${esc(v.truth.char[0])},<br>took it during <b>${esc(v.truth.during)}</b><br>and hid it in <b>${esc(v.truth.inThe)}</b>.</p></div><div class="mmvotes"${bt(2)}>${v.truth.votes.sort((a, b) => b.pts - a.pts).map(x => `<div class="mmv"><i data-face="${esc(x.name)}"></i><b>${esc(x.name)}</b><small>${x.n ? `${x.n} vote${x.n === 1 ? '' : 's'} against` : 'nobody accused them'}</small><em${bt(3)}${x.pts && v.phase === 'reveal' ? ` data-gain="+${x.pts}" data-gain-key="mm-${esc(v.truth.thief + v.truth.what + v.truth.when + x.name)}"` : ''}>+${x.pts}</em></div>`).join('')}</div>${v.phase === 'reveal' ? '<div class="row"><button class="btn ghost" data-host="next">Finish</button></div>' : ''}`;
  el.innerHTML = `<div class="stage solo ${v.fresh ? 'enter' : ''}"><div class="panel mmpanel">${h}</div></div>`;
}

// The notebook (C140): every other guest as a chip; tap to cross them off. Private, kept on the TV (so a reload keeps
// it), and the accuse screen dims whoever is crossed off. Everyone has one, the thief too, so it gives nothing away.
const notebook = v => `<h3 class="mmnoteh">Your notebook <small>tap to rule out</small></h3><div class="mmnote">${v.suspects.map(x => `<button class="${x.noted ? 'out' : ''}" data-note="${esc(x.pid)}" aria-pressed="${x.noted}">${esc(x.name)}<small>${esc(x.char)}</small></button>`).join('')}</div>`;
let pick = { round: -1, suspect: null, what: null, when: null }, askTo = null;
// Someone asked you a question: answer it (only they see it). Lying is allowed.
const incoming = v => v.incoming ? `<div class="mmask in"><small>🔒 ${esc(v.incoming.from)} asks you, privately:</small><b>${esc(v.incoming.q)}</b>${pick2([{ d: 'data-ans="1"', pic: 'tick', t: 'Yes', tone: 'good' }, { d: 'data-ans="0"', pic: 'cross', t: 'No', tone: 'bad' }])}</div>` : '';
// Your one private question this act: pick a guest, then a question.
const askBox = v => {
  const a = v.ask; if (!a) return '';
  if (a.to) return `<div class="mmask"><small>🔒 You asked ${esc(a.to)}: ${esc(a.q)}</small><b>${a.ans === null ? 'Waiting for an answer…' : `${esc(a.to)} says ${a.ans ? 'YES' : 'NO'}`}</b></div>`;
  return `<details class="mmask" ${askTo ? 'open' : ''}><summary>🔒 Ask one guest a private question</summary>${askTo ? `<div class="mmqs">${a.qs.map((q, i) => `<button class="opt small" data-askq="${i}">${esc(q)}</button>`).join('')}</div>` : `<div class="mmnote">${v.suspects.map(x => `<button data-askto="${esc(x.pid)}">${esc(x.name)}</button>`).join('')}</div>`}</details>`;
};
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2>'; return; }
  if (pick.round !== v.round) pick = { round: v.round, suspect: null, what: null, when: null };
  const me = `<div class="mmme"><span>${v.char[1]}</span><div><b>${esc(v.char[0])}</b><small>${esc(v.char[2])}</small></div></div>`;
  const clues = v.clues.length ? `<div class="mmmine">${v.clues.map(c => `<p>${esc(c)}</p>`).join('')}</div>` : '<p class="muted">No private clues yet.</p>';
  let h = me;
  if (v.phase === 'roles') h += v.thief ? clues : '<p class="say">You are innocent. Find the thief!</p>';
  else if (v.phase === 'act' && v.incoming) h += `${incoming(v)}<p class="muted small">Your clues come back once you answer.</p>`;   // one thing at a time, so a 10-player act never scrolls
  else if (v.phase === 'act') h += `<h3 class="mmnoteh">Your secret clues <small>share them out loud, or lie</small></h3>${clues}${notebook(v)}${askBox(v)}`;
  else if (v.phase === 'accuse' && v.voted) h += '<h2>Accusation in!</h2>';
  else if (v.phase === 'accuse') {
    const row = (key, list, label) => `<h3>${label}</h3><div class="mmpick">${list.map(x => `<button class="${pick[key] === (x.pid ?? x.i) ? 'on' : ''} ${x.out || x.clear || x.noted ? 'dim' : ''}" data-k="${key}" data-v="${esc(String(x.pid ?? x.i))}">${esc(x.name)}${x.char ? `<small>${esc(x.char)}</small>` : ''}</button>`).join('')}</div>`;
    // One screen, no scrolling (review 8 Dec: at 10 players it ran 260 px past the bottom of a 390×844 phone): the
    // character card steps aside, every list is three across, and the characters' titles give way on a short phone.
    h = '<div class="mmacc">' + row('suspect', v.suspects, 'Who?') + row('what', v.whats, 'Hidden in what?') + row('when', v.whens, 'When?') + '</div>' + `<div class="mmgo"><button class="btn" id="acc" ${pick.suspect !== null && pick.what !== null && pick.when !== null ? '' : 'disabled'}>Accuse!</button><details><summary>My clues</summary>${clues}</details></div>`;   // Accuse and My clues side by side (review 8 Dec: 10 players ran past a 375×667 phone)
  } else if (v.phase === 'reveal') h += '<h2>The truth is on the TV</h2>';
  else h += `<h2 class="${v.points ? 'win' : ''}">+${v.points}</h2><p class="say">${v.thief ? (v.caught ? 'The room worked out it was you. A thief who gets away scores 500.' : 'You got away with it: 500 points.') : v.got ? ['Who', 'Hidden in', 'When'].map((t, i) => `${v.got[i] ? '✓' : '✕'} ${t}${v.got[i] ? ` +${[PTS.who, PTS.what, PTS.when][i]}` : ''}`).join(' · ') : 'You made no accusation, so no points.'}</p><p class="muted">The truth: ${esc(v.truth)}</p>`;
  el.innerHTML = h;
  el.querySelectorAll('[data-note]').forEach(b => (b.onclick = () => { b.classList.toggle('out'); b.setAttribute('aria-pressed', b.classList.contains('out')); send({ type: 'note', pid: b.dataset.note }); }));
  el.querySelectorAll('[data-ans]').forEach(b => (b.onclick = () => send({ type: 'answer', i: v.incoming.i, yes: b.dataset.ans === '1' })));
  el.querySelectorAll('[data-askto]').forEach(b => (b.onclick = () => { askTo = b.dataset.askto; renderPhone(v, el, send); }));
  el.querySelectorAll('[data-askq]').forEach(b => (b.onclick = () => { send({ type: 'ask', to: askTo, q: Number(b.dataset.askq) }); askTo = null; }));
  el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { const k = b.dataset.k; pick[k] = k === 'suspect' ? b.dataset.v : Number(b.dataset.v); renderPhone(v, el, send); }));
  el.querySelector('#acc')?.addEventListener('click', e => { e.target.disabled = true; send({ type: 'accuse', suspect: pick.suspect, what: pick.what, when: pick.when }); });
}

// The bar at the top of the phone (DESIGN rule 7).
export function phoneHelp(v) {
  if (v.phase === 'roles') return { wait: true, bar: '🤫 Your secret card', now: 'Read it. Keep it to yourself.' };
  if (v.phase === 'act') return { wait: true, bar: '🗣️ Talk it out', now: 'Tell the room your clues. Someone is lying.' };   // the same for the thief, so nobody can read it off a neighbour's phone
  if (v.phase === 'accuse') return v.voted ? { wait: true } : { now: 'Pick who, what and when, then tap Accuse.' };
  return v.phase === 'reveal' ? { wait: true } : null;
}
