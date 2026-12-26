// Mix-Up Monster (5 Dec): everyone draws a head, then a body, then legs, each on its own and all at the same time,
// without seeing anyone else's. The TV stitches parts from three different players into one monster each. Everyone
// names a monster they had no hand in, then the parade: every monster walks out with its name, and the room votes for a
// favorite. Votes score for the namer and for each of the three artists.
import { audPick, audMine, audFav, audCount } from './aud.js';
import { esc } from '../ui.js';
import { isRude } from '../names.js';
import { svgFor, cleanStrokes, mountPad, botDoodle } from './sketch.js';
import { voterFaces } from '../reveal.js';
import { winnerLine, nth } from './say.js';

export const meta = {
  noBots: true,   // this game is about drawing, which a bot can't do (Tom, 22 Dec)
  id: 'monster',
  name: 'Mix-Up Monster',
  min: 4,
  max: 10,
  blurb: 'Draw a head, a body and some legs. The TV stitches the monsters together.',
};
export const REV = '2026-12-08-ties';   // 8 Dec: phones show a tie at the end
export const PARTS = ['head', 'body', 'legs'];
export const TIMES = { head: 50000, body: 50000, legs: 50000, name: 30000, vote: 25000, result: 9000 };
export const PTS = { namer: 100, artist: 50 };
// Ten monsters in one row were tiny (23 Dec, Tom: five at a time). A bigger parade comes out in groups that take turns on
// the TV until the vote ends; every group is seen at least once, and the results show the five the room liked best.
export const ROW = 5, GROUP_MS = 8000;
export const groupsOf = n => { const g = Math.ceil(n / ROW), out = []; let at = 0; for (let i = 0; i < g; i++) { const k = Math.ceil((n - at) / (g - i)); out.push([at, at + k]); at += k; } return out; };
const voteMs = n => TIMES.vote + (groupsOf(n).length - 1) * GROUP_MS;
// Where each part joins the next: two little marks on the edges of the drawing pad, so necks and waists line up.
const JOIN = { top: [[96, 6], [160, 6]], bottom: [[96, 250], [160, 250]] };
const marks = edges => edges.flatMap(e => JOIN[e].map(([x, y]) => ({ c: 7, w: 2, p: [x, y, x + 0.1, y] })));
export const GUIDE = { head: marks(['bottom']), body: marks(['top', 'bottom']), legs: marks(['top']) };

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Two rounds (review pick #19, 19 Dec: one round was over fast), the second with a theme everyone draws to.
export const THEMES = ['Sea monsters', 'Robots', 'Space aliens', 'Bugs', 'Dinosaurs', 'Snow monsters', 'Party animals', 'Spooky ghosts'];
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'monster', players: players.map(p => ({ pid: p.pid, name: p.name })), rounds: opts.short ? 1 : 2, r: 0, round: 0, scores: Object.fromEntries(players.map(p => [p.pid, 0])) };
  s.theme = THEMES[Math.floor(rnd() * THEMES.length)]; s.say = Math.floor(rnd() * 20);   // where tonight's host lines start
  begin(s, Date.now(), rnd);
  return s;
}
const themeOf = s => (s.r > 0 ? s.theme : '');
function begin(s, now, rnd = Math.random) {
  s.order = shuffle(s.players.map(p => p.pid), rnd);
  s.art = { head: {}, body: {}, legs: {} }; s.done = { head: {}, body: {}, legs: {} }; s.names = {}; s.votes = {}; s.result = null;
  draw(s, 'head', now);
}
function draw(s, part, now) { s.phase = part; s.round++; s.deadline = now + TIMES[part]; }
// Monster k: head from player k, body from k+1, legs from k+2 (in shuffled order). Named by player k+3, who drew none
// of it, when there are four or more players; with three, everyone drew a part of every monster, so player k names it.
export function monsters(s) {
  const n = s.order.length, at = k => s.order[((k % n) + n) % n];
  return s.order.map((_, k) => ({ k, head: at(k), body: at(k + 1), legs: at(k + 2), namer: n >= 4 ? at(k + 3) : at(k) }));
}
const P = (s, pid) => s.players.find(p => p.pid === pid);
const nameOf = (s, pid) => (P(s, pid) || {}).name || 'Someone';
function toName(s, now) {
  // Anyone who drew nothing for a part gets a squiggle so every monster has all three parts.
  for (const part of PARTS) for (const pid of s.order) if (!s.art[part][pid]?.length) s.art[part][pid] = botDoodle(() => ((pid.length * 7 + part.length * 13) % 97) / 97);
  s.phase = 'name'; s.round++; s.deadline = now + TIMES.name;
}
function toVote(s, now) {
  for (const m of monsters(s)) if (!s.names[m.k]) s.names[m.k] = { text: `Monster ${m.k + 1}`, auto: true };
  s.phase = 'vote'; s.round++; s.deadline = now + voteMs(s.order.length); s.voteAt = now;
}
function settle(s, now) {
  const ms = monsters(s), tally = Object.fromEntries(ms.map(m => [m.k, 0])), gain = {};
  for (const k of Object.values(s.votes)) tally[k]++;
  const ak = audFav(s, 'mm' + s.voteAt), crowd = ak !== null && tally[Number(ak)] !== undefined ? Number(ak) : null; if (crowd !== null) tally[crowd]++;   // the audience's favorite is one more vote
  for (const m of ms) {
    const n = tally[m.k];
    if (!s.names[m.k].auto) gain[m.namer] = (gain[m.namer] || 0) + n * PTS.namer;
    for (const part of PARTS) gain[m[part]] = (gain[m[part]] || 0) + n * PTS.artist;
  }
  for (const [pid, g] of Object.entries(gain)) s.scores[pid] += g;
  for (const m of ms) if (!s.names[m.k].auto) (s.namerVotes ||= {})[m.namer] = (s.namerVotes[m.namer] || 0) + tally[m.k];
  s.result = { tally, gain, crowd };
  (s.gallery ||= []).push(...ms.map(m => ({ ...monsterView(s, m), votes: tally[m.k] })));   // the end gallery (review 19 Dec)
  s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
const myVotable = (s, pid) => monsters(s).filter(m => m.namer !== pid && !PARTS.every(p => m[p] === pid));
export function act(s, pid, a, now = Date.now()) {
  if (!a || !P(s, pid)) return s;
  if (PARTS.includes(s.phase) && (a.type === 'draw' || a.type === 'draft') && !s.done[s.phase][pid]) {
    s.art[s.phase][pid] = cleanStrokes(a.strokes);
    if (a.type === 'draw') s.done[s.phase][pid] = true;
    if (s.order.every(p => s.done[s.phase][p])) hostAct(s, 'next', now);
  } else if (s.phase === 'name' && a.type === 'name') {
    const m = monsters(s).find(x => x.namer === pid && !s.names[x.k]); if (!m) return s;
    let t = String(a.text || '').normalize('NFKC').replace(/[\p{Cc}\p{Cf}<>{}\[\]\\`]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 32);
    if (!t || isRude(t)) return s;
    // Two monsters with one name can't be told apart in the parade: a bot takes one nobody has used this game.
    const same = x => (s.nameLog || []).includes(x.toLowerCase());
    if (String(pid).startsWith('bot-') && same(t)) t = BOT_NAMES.find(x => !same(x)) || t;
    (s.nameLog ||= []).push(t.toLowerCase());
    s.names[m.k] = { text: t };
    if (monsters(s).every(x => s.names[x.k])) toVote(s, now);
  } else if (s.phase === 'vote' && a.type === 'vote' && s.votes[pid] === undefined) {
    const k = Math.round(Number(a.k)); if (!myVotable(s, pid).some(m => m.k === k)) return s;
    s.votes[pid] = k;
    if (s.players.every(p => s.votes[p.pid] !== undefined || !myVotable(s, p.pid).length)) {
      const seen = groupsOf(s.order.length), all = s.voteAt + (seen.length > 1 ? seen.length * GROUP_MS : 0);   // everyone voted by name: still show every group once
      if (now >= all) settle(s, now); else s.deadline = Math.min(s.deadline, all);
    }
  }
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'head') draw(s, 'body', now);
  else if (s.phase === 'body') draw(s, 'legs', now);
  else if (s.phase === 'legs') toName(s, now);
  else if (s.phase === 'name') toVote(s, now);
  else if (s.phase === 'vote') settle(s, now);
  else if (s.phase === 'result') { if (s.r + 1 < s.rounds) { s.r++; begin(s, now, rnd); } else { tieBreak(s); s.phase = 'over'; s.round++; s.deadline = 0; } }
  return s;
}
// A tie at the top goes to whoever's monster names won the most votes (review pick #20, 19 Dec: a third of games ended
// in a three-way tie): +10 to them, so the podium shows one winner.
function tieBreak(s) {
  const top = Math.max(...Object.values(s.scores)), tied = Object.keys(s.scores).filter(p => s.scores[p] === top);
  if (tied.length < 2) return;
  const nv = p => s.namerVotes?.[p] || 0, best = Math.max(...tied.map(nv)), win = tied.filter(p => nv(p) === best);
  if (win.length === 1) { s.scores[win[0]] += 10; s.tieBreak = win[0]; }
}
export function tick(s, now = Date.now(), rnd = Math.random) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
// What the host says over each part (Tom, 26 Dec: a few more lines for drawing each section). A game starts at a random one
// and moves on each round; a wording is used only once it is recorded (nth in say.js).
const AT_NECK = 'Join the neck at the top and the waist at the bottom.', TOP = 'Start at the marks at the top.';
export const LINES_M = {
  head: ['Round two. First, everyone draws a head.', 'Heads again! Make this one stranger than the last.', 'New monsters. Start with a head nobody asked for.', 'Back to the top. Draw a head. Three eyes is a good start.'],
  body: [`Now a body. ${AT_NECK} Don't worry about the head. You can't see it anyway.`, `Now a body. ${AT_NECK}`, `Now the middle bit. ${AT_NECK} Wings count.`, `Somebody needs a body. ${AT_NECK} Arms are optional.`, `Time for a tummy. ${AT_NECK} Give it a snack to hold.`],
  legs: [`And finally, legs. Or tentacles. Or wheels. ${TOP}`, `And finally, legs. ${TOP}`, `Now some legs. ${TOP} Nobody said there had to be two.`, `What does it stand on? ${TOP} Springs are fine.`, `It needs something to walk on. ${TOP} Big shoes never hurt.`],
  name: ['The monsters have been stitched together. Give yours a name.', 'It\'s alive! Give yours a name.', 'Three artists, one very confused monster. Give yours a name.', 'Look what you all made. Now it needs a name.'],
  vote: ['Here comes the parade! Vote for your favorite.', 'Here comes the parade! Vote for the best one.', 'The monsters are on the move. Vote for your favorite.'],
  result: ['A worthy champion.', 'And the results!', 'Here is how you did.'],
};
export function narration(s) {
  const i = (s.say || 0) + s.r;
  if (s.phase === 'head' && s.r) return nth(LINES_M.head, i);
  if (LINES_M[s.phase]) return nth(LINES_M[s.phase], i);
  if (s.phase === 'head') return 'Welcome to Mix-Up Monster! First, everyone draws a head. Any kind of head. Line the neck up with the marks at the bottom.';
  if (s.phase === 'over') return 'That\'s Mix-Up Monster. Please don\'t feed them after midnight.';
  return '';
}
export function cue(s) {
  if (s.phase === 'head') return { sound: s.r === 0 ? 'fanfare' : 'join', wait: 1300, title: s.r === 0 ? 'Mix-Up Monster' : 'Round 2', sub: themeOf(s) ? `Theme: ${themeOf(s)}` : 'Draw a head' };
  if (s.phase === 'body') return { sound: 'join', wait: 800, title: 'Now a body', sub: 'Neck at the top, waist at the bottom' };
  if (s.phase === 'legs') return { sound: 'join', wait: 800, title: 'Now some legs', sub: 'Start at the marks' };
  if (s.phase === 'name') return { sound: 'twist', wait: 600 };
  if (s.phase === 'vote') return { sound: 'fanfare', wait: 400 };
  if (s.phase === 'result') return { sound: 'applause', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
const BOT_NAMES = ['Gary', 'Sir Wobbles', 'The Thing From Tuesday', 'Big Kevin', 'Noodle Knees', 'Captain Lumps', 'Mrs. Fangs', 'Trevor the Terrible', 'Snorkel', 'Duchess Drool', 'Professor Drip', 'Uncle Tentacle', 'Lady Grumble', 'Pickles', 'Count Hiccup', 'Wobbleton', 'Auntie Claw', 'Doctor Mumbles', 'Barnaby', 'Princess Stomp', 'Old Gregor', 'Toothy Steve', 'Madame Blink', 'Kevin Two', 'Lumpy Joe'];
export function botAct(v, rnd = Math.random) {
  if (PARTS.includes(v.phase) && !v.done && rnd() < 0.2) return { type: 'draw', strokes: [...GUIDE[v.phase], ...botDoodle(rnd)] };
  if (v.phase === 'name' && v.toName && !v.named && rnd() < 0.3) return { type: 'name', text: BOT_NAMES[Math.floor(rnd() * BOT_NAMES.length)] };
  if (v.phase === 'vote' && v.votable?.length && v.voted === null && rnd() < 0.4) return { type: 'vote', k: v.votable[Math.floor(rnd() * v.votable.length)] };
  return null;
}

const monsterView = (s, m) => ({ k: m.k, head: s.art.head[m.head], body: s.art.body[m.body], legs: s.art.legs[m.legs], name: s.names[m.k]?.text || '', by: PARTS.map(p => nameOf(s, m[p])), namer: nameOf(s, m.namer) });
export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, r: s.r + 1, rounds: s.rounds, theme: themeOf(s), left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s) };
  if (PARTS.includes(s.phase)) { v.part = s.phase; v.players = s.order.map(pid => ({ name: nameOf(s, pid), done: !!s.done[s.phase][pid] })); }
  if (s.phase === 'name') v.waiting = monsters(s).filter(m => !s.names[m.k]).map(m => nameOf(s, m.namer));
  if (s.phase === 'vote' || s.phase === 'result') {
    v.monsters = monsters(s).map(m => ({ ...monsterView(s, m), ...(s.phase === 'result' ? { votes: s.result.tally[m.k], voters: Object.entries(s.votes).filter(([, k]) => k === m.k).map(([pid]) => nameOf(s, pid)) } : {}) }));
    v.monsters.forEach((m, i) => (m.no = i + 1));   // the number on the phones
    const g = groupsOf(v.monsters.length);
    if (s.phase === 'vote') {
      v.voted = Object.keys(s.votes).length;
      if (g.length > 1) { const k = Math.floor(Math.max(0, now - s.voteAt) / GROUP_MS) % g.length; v.group = k + 1; v.groups = g.length; v.monsters = v.monsters.slice(...g[k]); }
    } else if (g.length > 1) { v.more = v.monsters.length - ROW; v.monsters = v.monsters.sort((a, b) => b.votes - a.votes || a.no - b.no).slice(0, ROW); }
  }
  if (s.phase === 'over') v.gallery = (s.gallery || []).map((m, i) => ({ ...m, i })).sort((a, b) => b.votes - a.votes || a.i - b.i).slice(0, 8);
  return v;
}
export function phoneView(s, pid) {
  if (!P(s, pid)) return { phase: 'spectate' };
  const v = { phase: s.phase, r: s.r + 1, score: s.scores[pid], theme: themeOf(s) };
  if (PARTS.includes(s.phase)) { v.done = !!s.done[s.phase][pid]; v.key = `m${s.r}${s.phase}`; v.guide = GUIDE[s.phase]; }
  if (s.phase === 'name') { const m = monsters(s).find(x => x.namer === pid); v.toName = m ? monsterView(s, m) : null; v.named = m ? !!s.names[m.k] : true; }
  if (s.phase === 'vote') { v.votable = myVotable(s, pid).map(m => m.k); v.list = monsters(s).map(m => ({ k: m.k, name: s.names[m.k].text })); v.voted = s.votes[pid] ?? null; }
  if (s.phase === 'result') v.gain = s.result.gain[pid] || 0;
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); }
  return v;
}

// ---------- renderers ----------
// One monster: the three drawings stacked so the join marks meet.
export const monsterHtml = (m, cls = '') => `<div class="mmon ${cls}">${PARTS.map(p => `<div class="mpart ${p}">${svgFor(m[p] || [], 'mm')}</div>`).join('')}</div>`;
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  const what = { head: 'a head', body: 'a body', legs: 'some legs' };
  if (v.part) h = `<p class="cat">${v.rounds > 1 ? `Round ${v.r} of ${v.rounds} · ` : ''}part ${PARTS.indexOf(v.part) + 1} of 3</p>${v.theme ? `<p class="mmtheme">Theme: <b>${esc(v.theme)}</b></p>` : ''}<h2>Everyone draw ${what[v.part]}!</h2><div class="mmsteps">${PARTS.map(p => `<div class="${p === v.part ? 'on' : PARTS.indexOf(p) < PARTS.indexOf(v.part) ? 'done' : ''}">${{ head: '🙂', body: '👕', legs: '🦵' }[p]}<small>${p}</small></div>`).join('')}</div><p class="clock ${v.left <= 8 ? 'hurry' : ''}">${v.left}</p><div class="roster">${v.players.map(p => `<div class="chip ${p.done ? '' : 'waiting'}">${esc(p.name)}${p.done ? ' ✓' : ' ✏️'}</div>`).join('')}</div><button class="btn ghost" data-host="next">Pencils down</button>`;
  if (v.phase === 'name') h = `<h2>The monsters are being stitched…</h2><p class="say">Name the monster on your phone.</p><div class="mmstitch">${'<i></i>'.repeat(5)}</div><p class="muted">${v.waiting.length ? `Waiting for ${v.waiting.map(esc).join(', ')}` : 'All named!'} <span class="clock inline">${v.left}</span></p><button class="btn ghost" data-host="next">Start the parade</button>`;
  if (v.phase === 'vote' || v.phase === 'result') {
    const top = v.phase === 'result' ? Math.max(0, ...v.monsters.map(m => m.votes)) : -1;
    h = `<h2>${v.phase === 'vote' ? `The monster parade${v.groups ? ` <small>${v.group} of ${v.groups}</small>` : ''}` : v.more ? 'The room\'s top five' : 'The crowd favorite'}</h2><div class="mmparade" style="--n:${v.monsters.length}">${v.monsters.map((m, i) => `<div class="mmslot ${v.phase === 'result' && m.votes === top && top > 0 ? 'best' : ''}" style="--i:${i}"><span class="dwnum">${m.no}</span>${monsterHtml(m, v.phase === 'vote' ? 'walk' : '')}<b>${esc(m.name)}</b><small>${v.phase === 'result' ? `${m.votes} vote${m.votes === 1 ? '' : 's'} · named by ${esc(m.namer)}` : `by ${m.by.map(esc).join(', ')}`}</small>${v.phase === 'result' ? voterFaces(m.voters, `${0.3 + i * 0.12}s`) : ''}</div>`).join('')}</div>
      ${v.phase === 'vote' ? `<p class="muted">Vote for your favorite on your phone. ${v.voted} voted. <span class="clock inline ${v.left <= 5 ? 'hurry' : ''}">${v.left}</span></p><button class="btn ghost" data-host="next">Count the votes</button>` : `<p class="muted">Each vote: +${PTS.namer} for the name, +${PTS.artist} for each artist.</p><button class="btn" data-host="next">${v.r < v.rounds ? 'Next round' : 'Finish'}</button>`}`;
  }
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel mm mo-${v.phase}">${h}</div>${scores}</div>`;
}
// The end gallery (review 19 Dec): every monster of the night, most loved first, before the podium.
export function endBeat(v) {
  if (v.phase !== 'over' || !v.gallery?.length) return null;
  return { title: 'The monster gallery', ms: 7000, html: `<div class="mmparade mmgallery" style="--n:${v.gallery.length > 8 ? Math.ceil(v.gallery.length / 2) : v.gallery.length};--mh:${v.gallery.length > 8 ? 26 : 56}">${v.gallery.map((m, i) => `<div class="mmslot ${i === 0 && m.votes > 0 ? 'best' : ''}" style="--i:${i}">${monsterHtml(m)}<b>${esc(m.name)}</b><small>${m.votes} vote${m.votes === 1 ? '' : 's'}</small></div>`).join('')}</div>` };
}
let nameDraft = { key: '', t: '' };
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (PARTS.includes(v.phase)) {
    if (v.done) { el.innerHTML = `<h2>Nice ${v.phase}!</h2><p class="say">Waiting for the others…</p>`; return; }
    const tip = { head: 'Draw a head. The neck goes between the two marks at the bottom.', body: 'Draw a body. Neck between the top marks, waist between the bottom marks.', legs: 'Draw legs (or anything that walks). Start between the two marks at the top.' };
    mountPad(el, v.key, `${v.theme ? `<p class="pkick">Theme: ${esc(v.theme)}</p>` : ''}<p class="muted">${tip[v.phase]}</p>`, send, { start: v.guide });
    return;
  }
  if (v.phase === 'name') {
    if (!v.toName || v.named) { el.innerHTML = '<h2>Named!</h2><p class="say">Get ready for the parade.</p>'; return; }
    if (nameDraft.key !== 'n' + v.r) nameDraft = { key: 'n' + v.r, t: '' };
    el.innerHTML = `<h2>Name this monster</h2>${monsterHtml(v.toName, 'phone')}<form id="mmf"><input id="mmn" maxlength="32" autocomplete="off" autocapitalize="words" placeholder="Its name is…" value="${esc(nameDraft.t)}"><button class="btn">Name it</button></form>`;
    const i = el.querySelector('#mmn'); i.oninput = () => (nameDraft.t = i.value);
    el.querySelector('#mmf').onsubmit = e => { e.preventDefault(); const t = i.value.trim(); if (!t) return; e.target.querySelector('button').disabled = true; send({ type: 'name', text: t }); };
    return;
  }
  if (v.phase === 'vote') {
    if (v.voted !== null) { el.innerHTML = '<h2>Vote in</h2><p class="say">Watch the parade.</p>'; return; }
    el.innerHTML = `<h2>Vote for your favorite</h2><p class="muted">Numbers match the TV. Not the one you named.</p><div class="opts">${v.list.map((m, i) => `<button class="opt" data-k="${m.k}" ${v.votable.includes(m.k) ? '' : 'disabled'}>${i + 1}. ${esc(m.name)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => { el.querySelectorAll('[data-k]').forEach(x => (x.disabled = true)); b.classList.add('picked'); send({ type: 'vote', k: +b.dataset.k }); }));
    return;
  }
  if (v.phase === 'result') el.innerHTML = `<h2 class="${v.gain ? 'win' : ''}">${v.gain ? `+${v.gain}` : 'No votes this time'}</h2><p class="muted">${v.score.toLocaleString()} points</p>`;
}

// The audience votes too (5 Dec, review item 31); their favorite monster counts as one more vote.
export function audienceView(s, pid) {
  if (s.phase !== 'vote') return null;
  return { q: 'Which monster is best?', options: monsters(s).map(m => ({ v: String(m.k), label: s.names[m.k]?.text || `Monster ${m.k + 1}` })), picked: audMine(s, 'mm' + s.voteAt, pid) };
}
export function audienceAct(s, pid, a) { if (s.phase === 'vote' && a?.type === 'aud' && monsters(s).some(m => m.k === Number(a.pick))) audPick(s, 'mm' + s.voteAt, pid, Number(a.pick)); }
export function audienceTv(s) {
  if (s.phase === 'vote') { const n = audCount(s, 'mm' + s.voteAt); return n ? `${n} audience vote${n === 1 ? '' : 's'} in` : 'Audience: vote on your phones'; }
  return s.phase === 'result' && s.result?.crowd != null ? `The audience picked "${s.names[s.result.crowd]?.text}": one more vote` : '';
}
