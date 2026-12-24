// Control Room (5 Dec): every phone is a panel of silly controls (switches, buttons, levers, dials). Every player also
// gets orders, but each order is for a control on someone else's panel, so everyone shouts at once: "Somebody set the
// Gravy Cam to three!" Done in time: points for both. Too slow: a blooper goes out live and the ratings drop. Three
// shifts, each busier than the last. Everyone plays all the time; works over a call too.
// 8 Dec (Tom): the story is a live TV show's control room, not a ship (C059); the one who called the order scores 100
// and the one who did it 50, so two players don't always tie (C152).
import { esc } from '../ui.js';
import { winnerLine } from './say.js';

export const meta = {
  noBots: true,   // this game is about moving, miming or talking aloud, which a bot can't do (Tom, 22 Dec)
  id: 'control',
  name: 'Control Room',
  min: 2,
  max: 10,   // review pick 40 (was 8): louder is better
  blurb: 'Everyone\'s phone is a control panel. The orders are for someone else\'s. Shout!',
};
export const REV = '2026-12-08-studio';   // 8 Dec: the studio, ratings in place of the ship
export const SHIFTS = [{ controls: 4, order: 15000 }, { controls: 5, order: 12500 }, { controls: 6, order: 10500 }];
export const TIMES = { shift: 60000, brief: 7000, firstBrief: 12500, debrief: 7000 };
// "Time's up" only when a shift runs out, not when the short look at your panel ends (18 Dec: it played as the
// first shift began).
export const TIMESUP = ['shift'];
export const PTS = { caller: 100, doer: 50 };
export const KINDS = { switch: 2, button: 1, lever: 3, dial: 5 };
export const NAMES = ['Laugh Track', 'Applause Sign', 'Fog Machine', 'Confetti Cannon', 'Boom Mic', 'Spotlight Wobble', 'Gravy Cam', 'Llama Spotlight', 'Sneeze Filter', 'Teleprompter',
  'Drum Roll', 'Cue Card Fan', 'Weather Map', 'Studio Goose', 'Wind Machine', 'Glitter Drop', 'Crowd Murmur', 'Hiccup Delay', 'Kazoo Jingle', 'Disco Ball',
  'Sad Trombone', 'Bubble Machine', 'Camera Three', 'Zoom Lever', 'Toupee Fan', 'Gasp Button', 'Snore Filter', 'Pancake Cam', 'Blooper Reel', 'Sponsor Jingle',
  'Echo Knob', 'Mute Switch', 'Ad Break Timer', 'Rain Effect', 'Cheese Lighting', 'Squeak Damper', 'Dramatic Zoom', 'Puppet Strings', 'Mood Lights', 'Cowbell',
  'Fake Snow', 'Pigeon Cam', 'Smoke Puff', 'Cheer Meter', 'Yodel Mic', 'Waffle Cam', 'Thunder Sheet', 'Wobble Set', 'Banana Filter', 'Spin Stage',
  // 10 players x 6 controls needs 60 names, none twice in a room
  'Hamster Wheel', 'Clap Machine', 'Noodle Cam', 'Siren Light', 'Pie Launcher', 'Tuba Horn', 'Duck Caller', 'Jelly Lights', 'Bongo Pad', 'Sock Puppet', 'Robot Voice', 'Goat Cam',
  // 23 Dec: more names, so a night's panels change more
  'Pickle Alarm', 'Echo Chamber', 'Balloon Pump', 'Trumpet Boost', 'Fancy Curtain', 'Meatball Cam', 'Moonwalk Floor', 'Slow Motion', 'Static Shock',
  'Fan Mail Chute', 'Ferret Tunnel', 'Spaghetti Mic', 'Tap Shoe Track', 'Lava Lamp', 'Rubber Chicken', 'Popcorn Vent', 'Ticker Tape', 'Whisper Boost',
  'Trap Door', 'Wig Dispenser', 'Neon Mustache', 'Polka Pedal', 'Yawn Detector', 'Penguin Slide', 'Marching Band', 'Turbo Gong', 'Doughnut Dolly',
  'Rainbow Beam', 'Howler Horn', 'Giggle Gate', 'Bee Buzzer', 'Magnet Boots', 'Velvet Rope', 'Cricket Sound', 'Snack Hatch', 'Hot Air Vent',
  'Laser Llama', 'Toast Timer'];
const N_WORD = ['zero', 'one', 'two', 'three', 'four', 'five'];

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'control', players: players.map(p => ({ pid: p.pid, name: p.name })), shifts: opts.short ? 2 : 3, sh: 0, round: 0, scores: Object.fromEntries(players.map(p => [p.pid, 0])), log: { done: 0, fail: 0, last: null }, total: { done: 0, fail: 0 }, called: {}, did: {}, bloopers: [] };
  brief(s, Date.now(), rnd);
  return s;
}
// A fresh panel for everyone, with no name used twice in the room.
function brief(s, now, rnd = Math.random) {
  const cfg = SHIFTS[Math.min(s.sh, SHIFTS.length - 1)], names = shuffle([...NAMES], rnd), kinds = Object.keys(KINDS);
  s.panels = {}; let k = 0;
  for (const p of s.players) s.panels[p.pid] = Array.from({ length: cfg.controls }, (_, i) => { const kind = i === 0 ? 'switch' : i === 1 ? 'button' : kinds[Math.floor(rnd() * kinds.length)]; return { id: `c${k}`, name: names[k++ % names.length], kind, v: kind === 'switch' ? 0 : kind === 'button' ? 0 : 1 }; });
  s.orders = {}; s.hull = 4 + s.players.length; s.maxHull = s.hull; s.shiftDone = 0; s.shiftFail = 0; s.busy = {}; s.broke = false;   // the ratings, full again each shift (hull in the code)
  s.phase = 'brief'; s.round++; s.deadline = now + (s.sh === 0 ? TIMES.firstBrief : TIMES.brief); // 19 Dec review: the first briefing line runs about 10.5 s
}
const cfgOf = s => SHIFTS[Math.min(s.sh, SHIFTS.length - 1)];
const allControls = s => Object.entries(s.panels).flatMap(([owner, cs]) => cs.map(c => ({ ...c, owner })));
// What an order asks for, in words that can be shouted.
export function orderText(c, want) {
  if (c.kind === 'button') return `Press the ${c.name}!`;
  if (c.kind === 'switch') return `Turn ${want ? 'on' : 'off'} the ${c.name}!`;
  if (c.kind === 'lever') return `Pull the ${c.name} to ${N_WORD[want]}!`;
  return `Set the ${c.name} to ${N_WORD[want]}!`;
}
// Somebody who let two orders in a row go by without touching a control has probably left (23 Dec play-test: the room lost
// ratings on orders nobody could do). No new orders point at them and theirs cost nothing; one tap and they are back.
const quiet = (s, pid) => (s.missed?.[pid] || 0) >= 2;
function newOrder(s, pid, now, rnd = Math.random) {
  const free = allControls(s).filter(c => c.owner !== pid && !Object.values(s.orders).some(o => o.id === c.id)), here = free.filter(c => !quiet(s, c.owner)), others = here.length ? here : free;
  if (!others.length) { delete s.orders[pid]; return; }
  const c = others[Math.floor(rnd() * others.length)];
  let want = 1;
  if (c.kind === 'switch') want = c.v ? 0 : 1;
  else if (c.kind === 'lever' || c.kind === 'dial') { const opts = Array.from({ length: KINDS[c.kind] }, (_, i) => i + 1).filter(x => x !== c.v); want = opts[Math.floor(rnd() * opts.length)]; }
  s.seq = (s.seq || 0) + 1;
  s.orders[pid] = { id: c.id, owner: c.owner, want, text: orderText(c, want), at: now, ms: cfgOf(s).order, n: s.seq };
}
function startShift(s, now, rnd) { for (const p in s.missed) s.missed[p] = Math.min(s.missed[p], 1);   // one fresh chance each shift
  s.phase = 'shift'; s.before = { ...s.scores }; s.round++; s.deadline = now + TIMES.shift; for (const p of s.players) newOrder(s, p.pid, now, rnd); }
function endShift(s, now) { s.orders = {}; s.phase = 'debrief'; s.round++; s.deadline = now + TIMES.debrief; }
const met = (c, o) => (c.kind === 'button' ? c.pressed === o.n : c.v === o.want);
function check(s, now, rnd) {
  for (const [pid, o] of Object.entries(s.orders)) {
    const c = s.panels[o.owner]?.find(x => x.id === o.id); if (!c || !met(c, o)) continue;
    s.scores[pid] += PTS.caller; s.scores[o.owner] += PTS.doer; s.shiftDone++; s.total.done++;
    s.called[pid] = (s.called[pid] || 0) + 1; s.did[o.owner] = (s.did[o.owner] || 0) + 1;
    for (const x of [pid, o.owner]) (s.busy ||= {})[x] = (s.busy[x] || 0) + 1;
    s.log = { done: s.log.done + 1, fail: s.log.fail, last: 'done' };
    newOrder(s, pid, now, rnd);
  }
}
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.panels?.[pid] || s.phase !== 'shift' || a.type !== 'set') return s;
  const c = s.panels[pid].find(x => x.id === a.id); if (!c) return s;
  if (s.missed) s.missed[pid] = 0;
  if (c.kind === 'button') {
    // A press only counts for an order that is already open for this button.
    const o = Object.values(s.orders).find(x => x.id === c.id); c.pressed = o ? o.n : -1; c.v = (c.v + 1) % 1000;
  } else { const v = Math.round(Number(a.v)); if (c.kind === 'switch' ? v !== 0 && v !== 1 : !(v >= 1 && v <= KINDS[c.kind])) return s; c.v = v; }
  check(s, now, rnd);
  return s;
}
export function hostAct(s, a, now = Date.now(), rnd = Math.random) {
  if (a !== 'next') return s;
  if (s.phase === 'brief') startShift(s, now, rnd);
  else if (s.phase === 'shift') endShift(s, now);
  else if (s.phase === 'debrief') { if (s.sh + 1 < s.shifts) { s.sh++; brief(s, now, rnd); } else { s.phase = 'over'; s.round++; s.deadline = 0; } }
  return s;
}
export function tick(s, now = Date.now(), rnd = Math.random) {
  if (s.phase === 'shift') {
    const late = Object.entries(s.orders).filter(([, o]) => now >= o.at + o.ms), gone = new Set(s.players.map(p => p.pid).filter(p => quiet(s, p)));
    for (const owner of new Set(late.map(([, o]) => o.owner))) (s.missed ||= {})[owner] = (s.missed[owner] || 0) + 1;   // orders that run out together are one miss
    for (const [pid, o] of late) {
      if (gone.has(pid)) { newOrder(s, pid, now, rnd); continue; }
      s.hull--; s.shiftFail++; s.total.fail++; s.log = { done: s.log.done, fail: s.log.fail + 1, last: 'fail' };
      (s.bloopers ||= []).push({ text: o.text, caller: nameOf(s, pid), owner: nameOf(s, o.owner), sh: s.sh });
      newOrder(s, pid, now, rnd);
    }
    if (s.hull <= 0) { s.broke = true; endShift(s, now); return s; }
  }
  return s.deadline && now >= s.deadline ? hostAct(s, 'next', now, rnd) : s;
}

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
const pick = (lines, k) => lines[((k % lines.length) + lines.length) % lines.length];
export function narration(s) {
  if (s.phase === 'brief') return s.sh === 0 ? 'We are live in five minutes. Your phone is your panel. Your orders are for someone else\'s panel. Shout them out, and listen for yours.' : s.sh === s.shifts - 1 ? 'Final shift. More controls, faster orders. Good luck.' : 'Next shift. New controls. Don\'t panic.';
  if (s.phase === 'shift') return s.sh === 0 ? 'Shift starting. Shout!' : pick(['Go go go!', 'Here we go. Shout it out!'], s.sh);
  if (s.phase === 'debrief') return s.broke ? 'And we\'re off the air. Impressive, in a way.' : !s.shiftDone && !s.shiftFail ? '' : s.shiftFail === 0 ? 'A perfect shift! Not one order missed.' : s.shiftDone > s.shiftFail * 2 ? 'Good shift. Only a few bloopers.' : 'Still on the air. Barely.';
  if (s.phase === 'over') return 'And that\'s a wrap. Please return your thumbs to their upright position.';
  return '';
}
export function cue(s) {
  if (s.phase === 'brief') return { sound: s.sh === 0 ? 'fanfare' : 'join', wait: 1200, title: s.sh === 0 ? 'Control Room' : `Shift ${s.sh + 1}`, sub: `${cfgOf(s).controls} controls each` };
  if (s.phase === 'shift') return { sound: 'lockin', wait: 200 };
  if (s.phase === 'debrief') return { sound: s.broke ? 'lose' : 'safe', wait: 400 };
  if (s.phase === 'over') return { sound: 'win', wait: 1500, title: 'Game Over', sub: winnerLine(ranking(s)), fx: 'confetti' };
  return null;
}
export function cueEvent(s) { return s.phase === 'shift' && s.log.last ? { id: `cr${s.log.done}.${s.log.fail}`, sound: s.log.last === 'done' ? 'board-ding' : 'buzzer' } : null; }
// Bots act on orders for their own panel now and then (they "hear" the shout).
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'shift' || !v._wanted?.length || rnd() < 0.6) return null;
  const w = v._wanted[Math.floor(rnd() * v._wanted.length)];
  return { type: 'set', id: w.id, v: w.want };
}

// Who had a hand in the most orders this shift, called or carried out. Nobody when three or more share it.
export function starOf(s) {
  const n = Math.max(0, ...Object.values(s.busy || {})), who = s.players.filter(p => n && s.busy[p.pid] === n);
  return n > 1 && who.length < 3 ? { who: who.map(p => p.name), n } : null;
}

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, sh: s.sh + 1, of: s.shifts, controls: cfgOf(s).controls, hull: s.hull, maxHull: s.maxHull, done: s.shiftDone, fail: s.shiftFail, total: s.total, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s), broke: !!s.broke };
  // Points wait for the end of the shift and land together. One at a time, ten players score nearly every second, and the
  // coins, bouncing faces and changing places never stopped (34 frames a second on the onn, 23 Dec).
  if (s.phase === 'shift' && s.before) v.scores = ranking({ ...s, scores: { ...s.scores, ...s.before } });
  if (s.phase === 'debrief') { v.star = starOf(s); v.blooper = reelOf({ bloopers: (s.bloopers || []).filter(b => b.sh === s.sh) })[0] || null; }
  if (s.phase === 'over') v.reel = reelOf(s);
  if (s.phase === 'shift') v.crew = s.players.map(p => { const o = s.orders[p.pid]; return { name: p.name, n: o?.n || 0, at: o?.at || 0, ms: o?.ms || 1, target: o ? nameOf(s, o.owner) : '' }; });
  return v;
}
export function phoneView(s, pid) {
  if (!s.panels?.[pid]) return { phase: 'spectate' };
  const v = { phase: s.phase, sh: s.sh + 1, of: s.shifts, score: s.scores[pid], hull: s.hull, maxHull: s.maxHull };
  if (s.phase === 'brief' || s.phase === 'shift') v.panel = s.panels[pid].map(c => ({ id: c.id, name: c.name, kind: c.kind, v: c.kind === 'button' ? 0 : c.v }));
  if (s.phase === 'shift') { const o = s.orders[pid]; v.order = o ? { text: o.text, n: o.n, ms: o.ms } : null; if (String(pid).startsWith('bot-')) v._wanted = Object.values(s.orders).filter(o => o.owner === pid).map(o => ({ id: o.id, want: o.want })); }
  if (s.phase === 'debrief') { v.done = s.shiftDone; v.fail = s.shiftFail; v.broke = !!s.broke; }
  if (s.phase === 'over') { const r = ranking(s), me = s.scores[pid]; v.place = r.filter(x => x.score > me).length + 1; v.tied = r.filter(x => x.score === me).length > 1; v.winner = winnerLine(r); }
  return v;
}

// The blooper reel (review pick 38): three missed orders at the end, the silliest first: dials and levers (a number to
// shout) beat switches and buttons, no control twice, spread over the shifts.
const WEIGHT = t => (/ to (two|three|four|five)!$/.test(t) ? 3 : / to one!$/.test(t) ? 2 : 1);
export function reelOf(s) {
  const seen = new Set(), out = [];
  for (const b of [...(s.bloopers || [])].sort((a, c) => WEIGHT(c.text) - WEIGHT(a.text) || c.sh - a.sh)) {
    const key = b.text.replace(/ to \w+!$|^(Press|Turn on|Turn off|Pull|Set) (the )?/g, ''); if (seen.has(key)) continue;
    seen.add(key); out.push(b); if (out.length === 3) break;
  }
  return out;
}
export function endBeat(v) {
  if (v.phase !== 'over' || !v.reel?.length) return null;
  return { title: 'Blooper reel', ms: 7000, html: `<div class="crreel">${v.reel.map((b, i) => `<div class="crreelrow" style="--i:${i}"><span class="cronair">MISSED</span><b>“${esc(b.text)}”</b><small>${esc(b.caller)} needed ${esc(b.owner)}</small></div>`).join('')}</div>` };
}
// Awards (review pick 39): who did the most orders on their own panel, and who got the most of theirs done.
export function endAwards(s) {
  const top = m => { const v = Object.values(m || {}), best = Math.max(0, ...v), who = Object.keys(m || {}).filter(p => m[p] === best); return best >= 2 && who.length === 1 ? [who[0], best] : null; };
  const out = [], ears = top(s.did), loud = top(s.called);
  if (ears) out.push(['👂 Best ears', nameOf(s, ears[0]), `${ears[1]} orders done`]);
  if (loud) out.push(['📣 Loudest', nameOf(s, loud[0]), `${loud[1]} orders called and done`]);
  return out;
}

// ---------- renderers ----------
// The ratings meter (C059): bars that go dark as bloopers go out live; the ON AIR lamp sits beside it.
const hullHtml = (h, m) => `<div class="crhull"><span class="cronair">ON AIR</span><span>Ratings</span><div>${Array.from({ length: m }, (_, i) => `<i class="${i < h ? 'ok' : ''}"></i>`).join('')}</div></div>`;
// A countdown bar starts once per order and then runs by itself. Written with a new delay on every redraw, all of them
// started over several times a second in a full room.
const barAt = new Map();
const barDelay = (c, now) => { const key = `${c.n}|${c.at}|${c.ms}`, had = barAt.get(c.name); if (had?.key === key) return had.ms; const ms = c.ms - Math.max(0, c.at + c.ms - now); barAt.set(c.name, { key, ms }); return ms; };
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  const big = document.body.classList.contains('world') && !document.body.classList.contains('phone');
  let h = '';
  if (v.phase === 'brief') h = `<p class="cat">Shift ${v.sh} of ${v.of}</p><h2>Check your panel</h2><p class="say">The show goes live in a moment. You have ${v.controls} controls. Orders on your phone are for someone else's controls: shout them out! Hear your control? Do it, fast.</p><div class="crmonitors" aria-hidden="true">${'<i></i>'.repeat(8)}</div>${big ? `<p class="crpart">${v.controls}<small>controls each</small></p>` : ''}<p class="clock">${v.left}</p><button class="btn" data-host="next">Start the shift</button>`;
  if (v.phase === 'shift') {
    const now = Date.now(), n = v.crew.length;
    h = `<p class="cat">Shift ${v.sh} of ${v.of}</p><div class="crtop">${hullHtml(v.hull, v.maxHull)}<div class="crcount"><b>${v.done}</b><small>done</small></div><div class="crcount bad"><b>${v.fail}</b><small>bloopers</small></div><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</p></div>
      <div class="crcrew ${n > 8 ? 'cr5' : n <= 3 ? 'crow1' : ''}" style="--n:${n <= 3 ? n : n <= 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5};--rows:${n <= 3 ? 1 : 2}">${v.crew.map(c => `<div class="crmate"><i class="sfmini" data-face="${esc(c.name)}"></i><b>${esc(c.name)}</b><small>${c.target ? `needs ${esc(c.target)}` : ''}</small><div class="crbar"><i style="animation-duration:${c.ms}ms;animation-delay:-${barDelay(c, now)}ms" data-k="${c.n}"></i></div></div>`).join('')}</div>
      <p class="crshout">SHOUT YOUR ORDERS!</p><button class="btn ghost" data-host="next">End the shift</button>`;
  }
  if (v.phase === 'debrief') h = `<p class="cat">Shift ${v.sh} of ${v.of}</p><h2 class="${v.broke ? 'lose' : 'win'}">${v.broke ? 'Off the air!' : v.fail === 0 && v.done ? 'Perfect shift!' : 'Shift over'}</h2>${v.star || v.blooper ? `<div class="crnotes">${v.star ? `<p>${v.star.who.map(n => `<i class="sfmini" data-face="${esc(n)}"></i>`).join('')}<span><b>${v.star.who.map(esc).join(' & ')}</b> helped with ${v.star.n} orders${v.star.who.length > 1 ? ' each' : ''}</span></p>` : ''}${v.blooper ? `<p class="bad"><span><small>MISSED</small> “${esc(v.blooper.text)}”</span></p>` : ''}</div>` : ''}<div class="crtop big"><div class="crcount"><b>${v.done}</b><small>orders done</small></div><div class="crcount bad"><b>${v.fail}</b><small>bloopers</small></div></div>${big ? `<div class="crmonitors" aria-hidden="true">${'<i></i>'.repeat(4)}</div>` : ''}<button class="btn" data-host="next">${v.sh < v.of ? 'Next shift' : 'Finish'}</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><p class="say">The crew did ${v.total.done} orders, with ${v.total.fail} bloopers on air.</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel cr ${big && v.phase !== 'over' ? `bare cr${v.phase} ${v.broke ? 'off' : ''}` : ''}">${h}</div>${scores}</div>`;
}
// The panel answers at once on the phone (the TV catches up), and the order's countdown runs on the phone's own clock.
let seenOrder = { n: -1, at: 0 };
const controlHtml = c => {
  if (c.kind === 'button') return `<button class="crbtn" data-id="${c.id}" data-v="1"><span></span></button>`;
  if (c.kind === 'switch') return `<button class="crsw ${c.v ? 'on' : ''}" data-id="${c.id}" data-v="${c.v ? 0 : 1}"><span>${c.v ? 'ON' : 'OFF'}</span></button>`;
  return `<div class="crsteps ${c.kind}">${Array.from({ length: KINDS[c.kind] }, (_, i) => `<button class="${c.v === i + 1 ? 'on' : ''}" data-id="${c.id}" data-v="${i + 1}">${i + 1}</button>`).join('')}</div>`;
};
export function renderPhone(v, el, send) {
  if (v.phase === 'spectate') { el.innerHTML = '<h2>Game in progress</h2><p>You\'ll join the next game.</p>'; return; }
  if (v.phase === 'over') { el.innerHTML = `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? 'Tied for first!' : 'You won! 🏆') : esc(v.winner)}</h2><p class="say">You finished ${['1st', '2nd', '3rd'][v.place - 1] || v.place + 'th'}${v.tied ? ' (tied)' : ''} with ${v.score.toLocaleString()} points.</p>`; return; }
  if (v.phase === 'debrief') { el.innerHTML = `<h2>${v.broke ? 'Off the air!' : 'Shift over'}</h2><p class="say">${v.done} done, ${v.fail} bloopers.</p><p class="muted">${v.score.toLocaleString()} points</p>`; return; }
  const panel = `<div class="crpanel">${v.panel.map(c => `<div class="crctl ${c.kind}"><small>${esc(c.name)}</small>${controlHtml(c)}</div>`).join('')}</div>`;
  if (v.phase === 'brief') { el.innerHTML = `<h2>Your panel</h2><p class="muted">Learn your controls. Orders will ask for these by name.</p>${panel}`; return; }
  if (v.order && seenOrder.n !== v.order.n) seenOrder = { n: v.order.n, at: Date.now() };
  const left = v.order ? Math.max(0, v.order.ms - (Date.now() - seenOrder.at)) : 0;
  el.innerHTML = `<div class="crorder">${v.order ? `<small>Shout this out:</small><b>${esc(v.order.text)}</b><div class="crbar"><i style="animation-duration:${v.order.ms}ms;animation-delay:-${v.order.ms - left}ms"></i></div>` : '<b>Stand by…</b>'}</div>${panel}`;
  el.querySelectorAll('[data-id]').forEach(b => (b.onpointerdown = e => {
    e.preventDefault();
    const id = b.dataset.id, val = +b.dataset.v;
    // Show the change straight away.
    if (b.classList.contains('crsw')) { b.classList.toggle('on', val === 1); b.dataset.v = val ? 0 : 1; b.querySelector('span').textContent = val ? 'ON' : 'OFF'; }
    else if (b.parentElement.classList.contains('crsteps')) b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    else { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
    try { navigator.vibrate?.(15); } catch {}
    send({ type: 'set', id, v: val });
  }));
}

// Characters react (18 Dec, brought up to the other games): the shift's best worker beams; a broken studio groans.
export function moments(v) {
  if (v.phase !== 'debrief') return [];
  if (v.fail > v.done) return v.scores.map(p => [p.name, 'sad', 0]);
  return v.scores[0]?.score > 0 ? [[v.scores[0].name, 'wow', 1]] : [];
}
