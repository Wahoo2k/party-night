// Control Room (5 Dec): every phone is a panel of silly controls (switches, buttons, levers, dials). Every player also
// gets orders, but each order is for a control on someone else's panel, so everyone shouts at once: "Somebody set the
// Gravy Pump to three!" Done in time: points for both. Too slow: the ship takes a hit. Three shifts, each busier than
// the last. Everyone plays all the time; best in the same room.
import { esc } from '../ui.js';
import { winnerLine } from './say.js';

export const meta = {
  id: 'control',
  name: 'Control Room',
  min: 2,
  max: 8,
  blurb: 'Everyone\'s phone is a control panel. The orders are for someone else\'s. Shout!',
  walk: [
    { text: 'Control Room. Your phone is a panel of very important controls.' },
    { phase: 'shift', text: 'You also get orders, but they are for controls on other people\'s phones. Shout them out! If you hear your control, do it fast.' },
    { phase: 'shift', text: 'Every order done in time scores for you both. Too slow, and the ship takes a hit. Three shifts, each one busier.' },
  ],
};
export const REV = '2026-12-08-ties';   // 8 Dec: phones show a tie at the end
export const SHIFTS = [{ controls: 4, order: 15000 }, { controls: 5, order: 12500 }, { controls: 6, order: 10500 }];
export const TIMES = { shift: 60000, brief: 7000, debrief: 7000 };
export const PTS = { done: 100 };
export const KINDS = { switch: 2, button: 1, lever: 3, dial: 5 };
export const NAMES = ['Wobble Valve', 'Gravy Pump', 'Llama Brake', 'Sneeze Guard', 'Spaghetti Coil', 'Banana Throttle', 'Turbo Kazoo', 'Pickle Sensor', 'Moon Spatula', 'Disco Fan',
  'Noodle Gate', 'Sock Compressor', 'Jelly Hatch', 'Goose Alarm', 'Waffle Iron', 'Snore Filter', 'Pudding Drive', 'Chicken Radar', 'Bubble Lock', 'Crumb Vacuum',
  'Toast Cannon', 'Squeak Damper', 'Glitter Tank', 'Hiccup Relay', 'Sprinkle Duct', 'Tickle Beam', 'Potato Clock', 'Yodel Booster', 'Burrito Wrap', 'Fizz Regulator',
  'Muffin Shield', 'Wiggle Stick', 'Cheese Gauge', 'Gerbil Wheel', 'Kettle Ray', 'Jiggle Fuse', 'Taco Tuner', 'Mitten Heater', 'Honk Horn', 'Pancake Flipper',
  'Rubber Duck Bay', 'Burp Exhaust', 'Marshmallow Plug', 'Doodle Engine', 'Sardine Tray', 'Bouncy Spring', 'Sprout Sprayer', 'Lasagna Layer', 'Zigzag Wire', 'Grumble Box'];
const N_WORD = ['zero', 'one', 'two', 'three', 'four', 'five'];

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'control', players: players.map(p => ({ pid: p.pid, name: p.name })), shifts: opts.short ? 2 : 3, sh: 0, round: 0, scores: Object.fromEntries(players.map(p => [p.pid, 0])), log: { done: 0, fail: 0, last: null }, total: { done: 0, fail: 0 } };
  brief(s, Date.now(), rnd);
  return s;
}
// A fresh panel for everyone, with no name used twice in the room.
function brief(s, now, rnd = Math.random) {
  const cfg = SHIFTS[Math.min(s.sh, SHIFTS.length - 1)], names = shuffle([...NAMES], rnd), kinds = Object.keys(KINDS);
  s.panels = {}; let k = 0;
  for (const p of s.players) s.panels[p.pid] = Array.from({ length: cfg.controls }, (_, i) => { const kind = i === 0 ? 'switch' : i === 1 ? 'button' : kinds[Math.floor(rnd() * kinds.length)]; return { id: `c${k}`, name: names[k++ % names.length], kind, v: kind === 'switch' ? 0 : kind === 'button' ? 0 : 1 }; });
  s.orders = {}; s.hull = 4 + s.players.length; s.maxHull = s.hull; s.shiftDone = 0; s.shiftFail = 0; s.broke = false;   // a new ship each shift
  s.phase = 'brief'; s.round++; s.deadline = now + TIMES.brief;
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
function newOrder(s, pid, now, rnd = Math.random) {
  const others = allControls(s).filter(c => c.owner !== pid && !Object.values(s.orders).some(o => o.id === c.id));
  if (!others.length) { delete s.orders[pid]; return; }
  const c = others[Math.floor(rnd() * others.length)];
  let want = 1;
  if (c.kind === 'switch') want = c.v ? 0 : 1;
  else if (c.kind === 'lever' || c.kind === 'dial') { const opts = Array.from({ length: KINDS[c.kind] }, (_, i) => i + 1).filter(x => x !== c.v); want = opts[Math.floor(rnd() * opts.length)]; }
  s.seq = (s.seq || 0) + 1;
  s.orders[pid] = { id: c.id, owner: c.owner, want, text: orderText(c, want), at: now, ms: cfgOf(s).order, n: s.seq };
}
function startShift(s, now, rnd) { s.phase = 'shift'; s.round++; s.deadline = now + TIMES.shift; for (const p of s.players) newOrder(s, p.pid, now, rnd); }
function endShift(s, now) { s.orders = {}; s.phase = 'debrief'; s.round++; s.deadline = now + TIMES.debrief; }
const met = (c, o) => (c.kind === 'button' ? c.pressed === o.n : c.v === o.want);
function check(s, now, rnd) {
  for (const [pid, o] of Object.entries(s.orders)) {
    const c = s.panels[o.owner]?.find(x => x.id === o.id); if (!c || !met(c, o)) continue;
    s.scores[pid] += PTS.done; s.scores[o.owner] += PTS.done; s.shiftDone++; s.total.done++;
    s.log = { done: s.log.done + 1, fail: s.log.fail, last: 'done' };
    newOrder(s, pid, now, rnd);
  }
}
export function act(s, pid, a, now = Date.now(), rnd = Math.random) {
  if (!a || !s.panels?.[pid] || s.phase !== 'shift' || a.type !== 'set') return s;
  const c = s.panels[pid].find(x => x.id === a.id); if (!c) return s;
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
    for (const [pid, o] of Object.entries(s.orders)) if (now >= o.at + o.ms) {
      s.hull--; s.shiftFail++; s.total.fail++; s.log = { done: s.log.done, fail: s.log.fail + 1, last: 'fail' };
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
  if (s.phase === 'brief') return s.sh === 0 ? 'Welcome to the Control Room. Your phone is your panel. Your orders are for someone else\'s panel. Shout them out, and listen for yours.' : s.sh === s.shifts - 1 ? 'Final shift. More controls, faster orders. Good luck.' : 'Next shift. New controls. Don\'t panic.';
  if (s.phase === 'shift') return s.sh === 0 ? 'Shift starting. Shout!' : pick(['Go go go!', 'Here we go. Shout it out!'], s.sh);
  if (s.phase === 'debrief') return s.broke ? 'The ship fell apart. Impressive, in a way.' : s.shiftFail === 0 ? 'A perfect shift! Not one order missed.' : s.shiftDone > s.shiftFail * 2 ? 'Good shift. The ship is mostly in one piece.' : 'The ship is mostly in one piece. Barely.';
  if (s.phase === 'over') return 'That\'s the end of the shift. Please return your thumbs to their upright position.';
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

export function tvView(s, now = Date.now()) {
  const v = { phase: s.phase, sh: s.sh + 1, of: s.shifts, controls: cfgOf(s).controls, hull: s.hull, maxHull: s.maxHull, done: s.shiftDone, fail: s.shiftFail, total: s.total, left: Math.max(0, Math.ceil((s.deadline - now) / 1000)), scores: ranking(s), broke: !!s.broke };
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

// ---------- renderers ----------
const hullHtml = (h, m) => `<div class="crhull"><span>Ship</span><div>${Array.from({ length: m }, (_, i) => `<i class="${i < h ? 'ok' : ''}"></i>`).join('')}</div></div>`;
export function renderTV(v, el) {
  const scores = `<div class="scores"><h3>Scores</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score.toLocaleString()}</b></div>`).join('')}</div>`;
  let h = '';
  if (v.phase === 'brief') h = `<p class="cat">Shift ${v.sh} of ${v.of}</p><h2>Check your panel</h2><p class="say">You have ${v.controls} controls. Orders on your phone are for someone else's controls: shout them out! Hear your control? Do it, fast.</p><div class="crlights">${'<i></i>'.repeat(12)}</div><p class="clock">${v.left}</p><button class="btn" data-host="next">Start the shift</button>`;
  if (v.phase === 'shift') {
    const now = Date.now();
    h = `<p class="cat">Shift ${v.sh} of ${v.of}</p><div class="crtop">${hullHtml(v.hull, v.maxHull)}<div class="crcount"><b>${v.done}</b><small>done</small></div><div class="crcount bad"><b>${v.fail}</b><small>missed</small></div><p class="clock ${v.left <= 10 ? 'hurry' : ''}">${v.left}</p></div>
      <div class="crcrew">${v.crew.map(c => { const left = Math.max(0, c.at + c.ms - now); return `<div class="crmate"><i class="sfmini" data-face="${esc(c.name)}"></i><b>${esc(c.name)}</b><small>${c.target ? `needs ${esc(c.target)}` : ''}</small><div class="crbar"><i style="animation-duration:${c.ms}ms;animation-delay:-${(c.ms - left)}ms" data-k="${c.n}"></i></div></div>`; }).join('')}</div>
      <p class="crshout">SHOUT YOUR ORDERS!</p><button class="btn ghost" data-host="next">End the shift</button>`;
  }
  if (v.phase === 'debrief') h = `<p class="cat">Shift ${v.sh} of ${v.of}</p><h2 class="${v.broke ? 'lose' : 'win'}">${v.broke ? 'Hull breach!' : v.fail === 0 ? 'Perfect shift!' : 'Shift over'}</h2><div class="crtop big"><div class="crcount"><b>${v.done}</b><small>orders done</small></div><div class="crcount bad"><b>${v.fail}</b><small>missed</small></div></div><button class="btn" data-host="next">${v.sh < v.of ? 'Next shift' : 'Finish'}</button>`;
  if (v.phase === 'over') h = `<h2 class="win">${esc(winnerLine(v.scores))}</h2><p class="say">The crew did ${v.total.done} orders and missed ${v.total.fail}.</p><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div>`;
  el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel cr">${h}</div>${scores}</div>`;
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
  if (v.phase === 'debrief') { el.innerHTML = `<h2>${v.broke ? 'Hull breach!' : 'Shift over'}</h2><p class="say">${v.done} done, ${v.fail} missed.</p><p class="muted">${v.score.toLocaleString()} points</p>`; return; }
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
