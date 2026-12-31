// Flashlight Tag (31 Dec; admin-linked TVs only): a dark mansion, a stolen ruby, and everybody has a flashlight. Each turn
// you secretly pick a square to sneak to and which way to point your light. Then the house goes dark, everyone moves,
// and all the lights snap on at once. Whoever is in your beam is caught. Nobody is ever out.
//   100 for each person you light up, 200 if your beam got there off a mirror, 50 for not being caught at all.
//   The ruby starts on its cushion. Hold it when a turn ends for 100 (double on the last floor). It is heavy, so you sneak
//   one square less, and whoever lights you up takes it.
// Furniture and walls stop light, mirrors bounce it, and it carries twelve squares. Everybody can see where everybody ended up,
// so the next turn is about guessing where they will go from there. That, the aimed beams and the cover are what make this
// a different game from Tucked Away (find a hidden critter in a picture) and Groan Town (pick a place).
// Three floors of four turns. The rules, the light and the bots are in flashlight-map.js, which the phones and the art use too.
// Art: Blender stills from tools/clips/mansion.py. Every floor has a moonlit picture and a lit one: a beam shows the lit one.
import { esc, payCard, nameList } from '../ui.js';
import { winnerLine, topNames, nth } from './say.js';
import { avatarUrl } from '../avatars.js';
import { W, H, FLOORS, PTS, spread, reachFor, reachable, walk, free, fan, sees, startAt, lights, think } from './flashlight-map.js';
export const REV = '2026-12-31-flash';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=flashlight]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/flashlight.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'flashlight'; document.head.append(l); }

export const meta = {
  id: 'flashlight',
  name: 'Flashlight Tag',
  min: 3,
  max: 12,
  kids: true,
  blurb: 'A dark mansion, a stolen ruby, and everyone has a flashlight. Sneak, aim, then all the lights snap on at once.',
};
export const CAST = true;   // phones get everyone's character and colour
export const TURNS = 4;
export const TIMES = { firstIntro: 9000, intro: 6500, firstPick: 50000, pick: 28000, allIn: 700, result: 4200 };
export const SHOW = { on: 2700, first: 800, gap: 650, most: 4200, swap: 1500, after: 700 };   // the TV's timing for one turn, in ms
export const TIMESUP = ['pick'], TIMESUP_CLIP = [];

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const turnNo = s => s.rd * TURNS + s.turn;
const lastFloor = s => s.rounds > 1 && s.rd === s.rounds - 1;
const rubyPays = s => PTS.ruby * (lastFloor(s) ? 2 : 1);
const stat0 = () => ({ got: 0, hid: 0, ruby: 0, trick: 0, lit: 0 });

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'flashlight', players: players.map(p => ({ pid: p.pid, name: p.name })), rd: 0, rounds: opts.short ? 2 : FLOORS.length, turn: 0, round: 0, scores: {}, stat: {}, seed: Math.floor(rnd() * 100000) };
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); });
  enter(s, Date.now(), rnd); return s;
}
function enter(s, now, rnd = Math.random) {
  s.phase = 'site'; s.round++;   // never 'intro': the shell's Ready screen has that name, and phones would show Start again
  s.turn = 0; s.deadline = now + (s.rd ? TIMES.intro : TIMES.firstIntro); s.go = s.res = null; s.mv = {}; s.lock = {}; s.still = {};
  s.at = startAt(s.rd, s.players.map(p => p.pid), rnd); s.gem = { at: FLOORS[s.rd].gem };
  s.dir = Object.fromEntries(s.players.map(p => [p.pid, toward(s.at[p.pid], FLOORS[s.rd].gem)]));   // everybody starts with their light on the ruby
}
const toward = (a, b) => +Math.atan2(b[1] - a[1], b[0] - a[0]).toFixed(3);
function pick(s, now) { s.phase = 'pick'; s.round++; s.mv = {}; s.lock = {}; s.go = s.res = null; s.deadline = now + (turnNo(s) === 0 ? TIMES.firstPick : TIMES.pick); }

// Everybody moves and every light comes on, worked out in one go; the TV then plays it. Each person caught gets a moment, the ruby's last.
function go(s, now) {
  const n = s.players.length, was = { ...s.at }, held = s.gem.by || '', r = lights(s.rd, s.players.map(p => ({ pid: p.pid, at: s.at[p.pid], to: s.mv[p.pid]?.to || s.at[p.pid], a: s.mv[p.pid]?.a ?? s.dir[p.pid] })), s.gem, spread(n));
  const hits = []; for (const c of r.catches) { let h = hits.find(q => q.pid === c.pid); if (!h) hits.push(h = { pid: c.pid, by: [], m: [] }); h.by.push(c.by); if (c.m === 2) h.m.push(c.by); }
  hits.sort((a, b) => (a.pid === r.got?.[0]) - (b.pid === r.got?.[0]) || a.by.length - b.by.length);
  const gap = Math.min(SHOW.gap, SHOW.most / Math.max(1, hits.length)); hits.forEach((h, i) => { h.t = Math.round(SHOW.on + SHOW.first + i * gap); });
  const D = held && s.at[held] ? reachable(s.rd, s.at[held], reachFor(n, true)) : null, path = D ? walk(D, r.at[held]) : null;
  s.go = { was, at: r.at, a: Object.fromEntries(s.players.map(p => [p.pid, s.mv[p.pid]?.a ?? s.dir[p.pid]])), hits, held, took: r.took, got: r.got, gem: r.gem, ...(path?.length ? { path } : {}), ms: Math.round((hits.length ? hits[hits.length - 1].t + gap : SHOW.on + 1300) + (r.got ? SHOW.swap : 0)) };
  s.phase = 'go'; s.round++; s.deadline = now + s.go.ms + SHOW.after;
}
function score(s, now) {
  const G = s.go, rows = {};
  s.players.forEach(p => { rows[p.pid] = { pid: p.pid, got: 0, hit: [], trick: 0, by: [], hid: false, ruby: 0, stole: '', lost: '' }; });
  for (const h of G.hits) {
    if (rows[h.pid]) { rows[h.pid].by = h.by; s.stat[h.pid].lit++; }
    for (const b of h.by) if (rows[b]) { const t = h.m.includes(b); rows[b].hit.push(h.pid); rows[b].got += t ? PTS.trick : PTS.catch; s.stat[b].got++; if (t) { rows[b].trick++; s.stat[b].trick++; } }
  }
  for (const r of Object.values(rows)) {
    if (!r.by.length && G.at[r.pid]) { r.hid = true; r.got += PTS.hid; s.stat[r.pid].hid++; }
    if (G.gem.by === r.pid) { r.ruby = rubyPays(s); r.got += r.ruby; s.stat[r.pid].ruby++; if (G.got) r.stole = G.got[0]; }
    if (G.got?.[0] === r.pid) r.lost = G.got[1];
    const at = G.at[r.pid]; if (at) { s.still[r.pid] = at.join() === s.at[r.pid].join() ? 1 : 0; s.at[r.pid] = at; s.dir[r.pid] = G.a[r.pid]; }
    s.scores[r.pid] += r.got;
  }
  s.gem = G.gem; s.res = Object.values(rows); s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'site') pick(s, now);
  else if (s.phase === 'pick') go(s, now);
  else if (s.phase === 'go') score(s, now);
  else if (s.phase === 'result') { s.turn++; if (s.turn < TURNS) pick(s, now); else { s.rd++; if (s.rd >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else enter(s, now); } }
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

// A phone's move: { type: 'move', n: the turn it is for, to: [x, y], a: which way the light points, lock }. Not locked in still
// counts when time runs out; no move at all is staying put with the light where it was.
function setMove(s, pid, a) {
  if (s.phase !== 'pick' || !s.at[pid] || s.lock[pid] || a.n !== turnNo(s) || !Array.isArray(a.to)) return false;
  const x = a.to[0], y = a.to[1], dir = Number(a.a); if (!Number.isFinite(dir) || !free(s.rd, x, y) || !reachable(s.rd, s.at[pid], reachFor(s.players.length, s.gem.by === pid)).has(x + ',' + y)) return false;
  s.mv[pid] = { to: [x, y], a: +dir.toFixed(3) }; return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'undo' && s.phase === 'pick' && a.n === turnNo(s) && s.lock[pid]) { delete s.lock[pid]; return s; }
  if (a?.type !== 'move' || !setMove(s, pid, a)) return s;
  if (a.lock) { s.lock[pid] = 1; if (s.players.every(p => s.lock[p.pid])) s.deadline = Math.min(s.deadline, now + TIMES.allIn); }
  return s;
}
// A pick that isn't locked in changes nothing anybody else can see, so it skips the full update.
export function liveAct(s, pid, a) { if (a?.type !== 'move' || a.lock) return false; setMove(s, pid, a); return true; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function endAwards(s) {
  if (turnNo(s) < 3) return [];
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[r[0].pid][k]; return n >= min && s.stat[r[1].pid][k] < n ? [r[0].name, n] : null; };
  let t; if ((t = top('got', 4))) out.push(['🔦 Sharpest Light', t[0], `caught people ${t[1]} times`]);
  if ((t = top('ruby', 2))) out.push(['💎 Sticky Fingers', t[0], `held the ruby for ${t[1]} turns`]);
  if ((t = top('hid', 4))) out.push(['🌑 Human Shadow', t[0], `stayed in the dark ${t[1]} times`]);
  if ((t = top('trick', 1))) out.push(['🪞 Trick Shot', t[0], t[1] > 1 ? `landed ${t[1]} catches off a mirror` : 'caught somebody off a mirror']);
  if ((t = top('lit', 5))) out.push(['🦋 Drawn to the Light', t[0], `got caught ${t[1]} times`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  site: ['Dinner is over, the lights are out, and somebody has had their eye on that ruby all evening. Pick where to sneak and where to point your flashlight.', 'Up to the library. Careful of the mirrors. Light bounces.', 'The attic. The last floor, and the ruby is worth double.'],
  pick: ['Where will they be? Point your light there.', 'Hide behind something large. Not someone.', 'Somebody is about to point a light at you. Move.', 'Think like a thief. Some of you will not need to try.', 'Pick a spot. Pick a direction. Try to look innocent.'],
  go: ['Lights out!', 'Off they creep.', 'Nobody move. Well, everybody move.', 'Shh. Mind the floorboards.'],
  many: ['Well, that is most of you.', 'That was not so much hiding as standing.', 'Caught, caught and caught.'],
  one: ['Caught in the act.', 'Hello there.', 'Somebody was not as hidden as they thought.', 'Smile! You are very well lit.'],
  none: ['Nobody! Just some very startled furniture.', 'Lovely lighting. Shame there was no one in it.', 'All those flashlights, and not one person.'],
  ruby: ['And the ruby changes hands!', 'Thank you, I will be taking that.', 'Easy come, easy go.'],
  trick: ['Off the mirror! Show off.', 'A bank shot! In this house!'],
};
const mood = s => { const h = s.go?.hits || []; return s.go?.got ? 'ruby' : h.some(q => q.m.length) ? 'trick' : h.length >= Math.max(3, s.players.length * 0.6) ? 'many' : h.length ? 'one' : 'none'; };
export function narration(s) {
  if (s.phase === 'site') return SAY.site[s.rd === 0 ? 0 : s.rd === s.rounds - 1 && s.rd === 2 ? 2 : 1];
  if (s.phase === 'pick') return s.turn || s.rd ? nth(SAY.pick, turnNo(s)) : '';
  if (s.phase === 'go') return nth(SAY.go, turnNo(s));
  if (s.phase === 'result') return nth(SAY[mood(s)], turnNo(s));
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a winner, and they were hiding in plain sight.';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') return { sound: 'night', wait: 300, title: FLOORS[s.rd].name, sub: `🔦 Floor ${s.rd + 1} of ${s.rounds}` };
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'result') return { sound: 'points', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'And the lights are back on!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) {
  if (v.phase !== 'result') return [];
  return v.res.flatMap(r => (r.stole || r.trick || r.hit.length > 1 ? [[r.name, 'wow', 1]] : r.hit.length ? [[r.name, 'happy', 0]] : r.by.length ? [[r.name, 'sad', 0]] : []));
}
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'pick' || v.lock) return null;
  const m = think(v, rnd, { tries: 6 }); return m ? { type: 'move', n: v.n, to: m.to, a: m.a + (rnd() + rnd() - 1) * 0.18, lock: 1 } : null;
}

// ---------- views ----------
const floorOf = s => s.players.map(p => ({ pid: p.pid, name: p.name, x: s.at[p.pid][0], y: s.at[p.pid][1], a: s.dir[p.pid], ...(s.still[p.pid] ? { still: 1 } : {}) }));
const base = s => ({ phase: s.phase, fl: Math.min(s.rd, s.rounds - 1), rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, turn: Math.min(s.turn + 1, TURNS), turns: TURNS, n: turnNo(s), half: spread(s.players.length), pays: rubyPays(s), double: lastFloor(s) });
export function tvView(s) {
  const G = s.phase === 'go' || s.phase === 'result' ? s.go : null, v = { ...base(s), seed: s.seed, gem: s.gem, thief: s.gem.by ? nameOf(s, s.gem.by) : '' };
  return {
    ...v, floor: floorOf(s).map(p => ({ ...p, ...(s.phase === 'pick' && s.lock[p.pid] ? { in: 1 } : {}) })), go: G,
    res: s.phase === 'result' ? s.res.map(r => ({ ...r, name: nameOf(s, r.pid), hit: r.hit.map(q => nameOf(s, q)), by: r.by.map(q => nameOf(s, q)), stole: r.stole && nameOf(s, r.stole), lost: r.lost && nameOf(s, r.lost) })) : null,
    scores: ranking(s),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { ...base(s), score: s.scores[pid], me: pid, name: FLOORS[Math.min(s.rd, s.rounds - 1)].name, ruby: s.gem.by === pid, key: s.seed + '.' + turnNo(s) };
  if (s.phase === 'pick') Object.assign(v, { floor: floorOf(s), gem: s.gem, thief: s.gem.by ? nameOf(s, s.gem.by) : '', lock: !!s.lock[pid], ...(s.lock[pid] ? { to: s.mv[pid].to, a: s.mv[pid].a } : {}) });
  if (s.phase === 'result') { const r = s.res.find(q => q.pid === pid), nm = l => l.map(q => nameOf(s, q)); Object.assign(v, r ? { hit: nm(r.hit), trick: r.trick, by: nm(r.by), hid: r.hid, got: r.got, pay: r.ruby, stole: r.stole && nameOf(s, r.stole), lost: r.lost && nameOf(s, r.lost) } : { hit: [], by: [], got: 0 }); }
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(q => q.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); v.stat = s.stat[pid]; }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'pick') return v.lock ? { wait: true, now: 'Waiting for the others.' } : { now: v.ruby ? 'You have the ruby! Sneak, then point your light.' : v.thief ? `${v.thief.length > 12 ? 'Get the ruby!' : v.thief + ' has the ruby.'} Sneak, then point your light.` : 'Pick a spot, then point your light.' };
  return v.phase === 'over' || v.phase === 'spectate' ? null : { wait: true, calm: true };
}

// ---------- the TV ----------
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, done: new Set(), shake: 0 };
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
// The story of the turn in one line.
export function headline(v) {
  if (v.phase === 'site') return v.rd === 1 ? 'Somebody grab that ruby!' : v.double ? 'The ruby is worth double up here!' : 'Mirrors bounce your light!';
  if (v.phase === 'pick') return v.n === 0 ? 'Pick a spot and point your light!' : v.thief ? `${v.thief} has the ruby. Get it!` : 'The ruby is up for grabs!';
  if (v.phase === 'go') return 'Lights out…';
  const r = v.res || [], thief = r.find(q => q.stole), t = r.find(q => q.trick), best = [...r].sort((a, b) => b.hit.length - a.hit.length)[0], ruby = r.find(q => q.ruby);
  if (thief) return `${thief.name} took the ruby from ${thief.stole}!`;
  if (t) return `${t.name} got a catch off a mirror!`;
  if (best?.hit.length > 1) return `${best.name} caught ${best.hit.length > 2 ? best.hit.length + ' people' : nameList(best.hit)}!`;
  if (best?.hit.length) return `${best.name} caught ${best.hit[0]}!`;
  return ruby ? `${ruby.name} got away with the ruby!` : 'Nobody got caught!';
}
const headHtml = v => `<div class="fthead"><p class="ftchip">${esc(FLOORS[v.fl].name)}</p>${v.phase === 'site' ? '' : `<p class="ftchip">Turn ${v.turn} of ${v.turns}</p>`}<h2 class="ftcall">${esc(headline(v))}</h2></div>`;
const panelKey = v => `${v.seed}.${v.floor.length}`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopHouse();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  el.innerHTML = `<div class="stage ftstage ${v.fresh ? 'enter' : ''}"><div class="panel ftpanel" data-ft="${panelKey(v)}" data-scorewait="900"><div class="fthouse" id="fthouse"></div>${headHtml(v)}<div class="ftfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  const host = el.querySelector('#fthouse');
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'ftcanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); }
  host.append(E.cv); setView(v); loadArt(v.fl); if (!E.raf) E.raf = requestAnimationFrame(frame);
}
// One game keeps one canvas: only the words over it and the points change.
export function keepTV(v, el) {
  const p = el.querySelector('.ftpanel');
  if (v.fresh || v.phase === 'over' || !p || !E.cv?.isConnected || p.dataset.ft !== panelKey(v)) return false;
  const h = headHtml(v), hd = p.querySelector('.fthead'); if (hd && hd.outerHTML !== h) hd.outerHTML = h;
  setView(v); loadArt(v.fl); return true;
}
function setView(v) { const key = `${v.seed}.${v.n}.${v.phase}`; if (key !== E.key) { E.done.clear(); E.key = key; E.t0 = performance.now(); } E.v = v; }
function stopHouse() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; }

// ---- art ----
const ART = {}; let BODY = null;
const artUrl = n => new URL(`../../art/flashlight/${n}?v=${REV}`, import.meta.url).href;
const load = n => { if (ART[n] !== undefined || typeof Image === 'undefined') return; ART[n] = null; const im = new Image(); im.onload = () => { ART[n] = im; if (PH.cv?.isConnected) drawPad(); }; im.src = artUrl(n + '.webp'); };
export function loadArt(fl, small = '') {
  for (const k of ['-dark', '-lit']) load(FLOORS[fl].id + k + small);
  load('ruby'); if (small) return;
  if (FLOORS[fl + 1]) for (const k of ['-dark', '-lit']) load(FLOORS[fl + 1].id + k);   // the next floor, before it is needed
  load('body'); load('tint'); if (BODY === null) { BODY = 0; fetch(artUrl('body.json')).then(r => r.json()).then(j => { BODY = j; }).catch(() => { BODY = null; }); }
}
// Squares to picture: the same camera as tools/clips/mansion.py (34 squares across, looking down at 62 degrees).
const SE = Math.sin((62 * Math.PI) / 180), UP = Math.cos((62 * Math.PI) / 180), WIDE = 34, FOOT = 0.35, RATIO = 990 / 1600, TALL = WIDE * RATIO;
const spot = (w, h) => ({ u: w / WIDE, X: x => ((x + 1) / WIDE) * w, Y: y => h * (1 - (FOOT + (H - y) * SE) / TALL) });
// Every strip is redrawn once at the size it is shown, so a frame only copies pixels and never scales them.
const FIT = new Map();
function fit(id, im, cells, px) {
  const k = id + px, was = FIT.get(k); if (was) return was;
  const c = document.createElement('canvas'); c.width = cells * px; c.height = px; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, px);
  if (FIT.size > 60) FIT.clear(); FIT.set(k, c); return c;
}
const SHEETS = new Map();   // one player's strip of poses in their colour, F pixels a pose
function sheet(color, F) {
  if (!BODY || !ART.body || !ART.tint) return null;
  let c = SHEETS.get(color + F); if (c) return c;
  const w = F * BODY.poses.length, h = F, t = document.createElement('canvas'); t.width = w; t.height = h; const y = t.getContext('2d');
  y.drawImage(ART.tint, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, w, h);
  c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.drawImage(ART.body, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(ART.body, 0, 0, w, h);
  if (SHEETS.size > 24) SHEETS.clear(); SHEETS.set(color + F, c); return c;
}
const INK = '#0c0a1c', PLAIN = ['#ff5f57', '#ffd84a', '#2f8cff', '#7be36b', '#c79bff', '#ff9b3d', '#26c6b0', '#ff5fb0'];
function faceFor(pid) {
  let a = E.A.get(pid); if (!a) { a = { pid, i: E.A.size, bob: (E.A.size * 1.7) % 6 }; E.A.set(pid, a); }
  const i = document.querySelector(`.ftfaces [data-pid="${CSS.escape(pid)}"]`); if (!i || (i.innerHTML && i.innerHTML === a.html)) return a;
  const set = c => { a.face = c; a.rev = (a.rev || 0) + 1; };
  if (!i.innerHTML) {   // the sample round's players have no characters: a plain head in a colour of their own
    if (a.face || performance.now() - E.t0 < 300) return a;
    const c = document.createElement('canvas'), n = a.i; c.width = c.height = 128; const x = c.getContext('2d'); a.html = ''; a.color = PLAIN[n % PLAIN.length];
    x.fillStyle = PLAIN[(n + 3) % PLAIN.length]; x.beginPath(); x.arc(64, 64, 54, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const q of [44, 84]) { x.beginPath(); x.arc(q, 54, 15, 0, 7); x.fill(); } x.fillStyle = INK; for (const q of [46, 82]) { x.beginPath(); x.arc(q, 55, 7, 0, 7); x.fill(); } x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = INK; x.beginPath(); x.arc(64, 74, 18, 0.4, 2.74); x.stroke();
    set(c); return a;
  }
  a.html = i.innerHTML; a.color = i.style.getPropertyValue('--pc') || '#ffd84a';
  const img = i.querySelector('img'), svg = i.querySelector('svg'), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (img || svg) { const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, 128, 128); set(c); }; im.src = img ? img.src : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"')); }
  else { x.font = '100px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(i.textContent.trim() || '🙂', 64, 70); set(c); }
  return a;
}
const TAGS = new Map();
function tag(text, px, fill = '#fff') {
  const k = text + '|' + px + '|' + fill; let c = TAGS.get(k); if (c) return c;
  c = document.createElement('canvas'); const x = c.getContext('2d'), font = `900 ${px}px Outfit, system-ui, sans-serif`; x.font = font;
  const lw = Math.ceil(px * 0.26); c.width = Math.ceil(x.measureText(text).width + lw * 2 + 4); c.height = Math.ceil(px * 1.35 + lw * 2);
  x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = INK; x.fillStyle = fill;
  x.strokeText(text, c.width / 2, c.height / 2); x.fillText(text, c.width / 2, c.height / 2);
  if (TAGS.size > 400) TAGS.clear(); TAGS.set(k, c); return c;
}
const put = (x, c, cx, cy, k = 1, al = 1) => { x.globalAlpha = al; x.drawImage(c, cx - (c.width * k) / 2, cy - (c.height * k) / 2, c.width * k, c.height * k); x.globalAlpha = 1; };
const short = (n, m = 10) => (n.length > m ? n.slice(0, m - 1) + '…' : n);
const ease = q => 1 - (1 - q) ** 3, clamp = q => Math.max(0, Math.min(1, q));
let mod = null; const snd = n => { if (mod) { try { mod.play(n); } catch {} } else import('../sfx.js').then(m => { mod = m; m.play(n); }).catch(() => {}); };
const YELP = ['gasp', 'noise-uhoh', 'noise-scream', 'crowd-ooh'];

// ---- light ----
// A beam as shapes on the floor: the fan itself, then a strip for every pair of rays that came off the same mirror. Where a
// ray runs into something it is drawn a little further, so the light climbs the front of the furniture it hits.
function beamPath(x, F, P, fl) {
  const tip = r => { const [a, b] = r.slice(-2), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / L, dy = (b[1] - a[1]) / L, inside = free(fl, Math.floor(b[0] + dx * 0.2), Math.floor(b[1] + dy * 0.2)); const e = inside ? 0 : dy < -0.25 ? 0.9 : 0.25; return [b[0] + dx * e, b[1] + dy * e]; };
  const at = (r, k) => (k === r.length - 1 ? tip(r) : r[k]), go = p => x.lineTo(P.X(p[0]), P.Y(p[1]));
  x.beginPath(); x.moveTo(P.X(F[0][0][0]), P.Y(F[0][0][1])); for (const r of F) go(at(r, 1)); x.closePath();
  for (let i = 1; i < F.length; i++) for (let k = 2; k < Math.min(F[i].length, F[i - 1].length); k++) { const a = F[i - 1], b = F[i]; if (Math.hypot(a[k - 1][0] - b[k - 1][0], a[k - 1][1] - b[k - 1][1]) > 2) break; const q = at(a, k), z = at(b, k); x.moveTo(P.X(a[k - 1][0]), P.Y(a[k - 1][1])); go(q); go(z); go(b[k - 1]); x.closePath(); }
}
// One beam painted on a floor: the lit picture shows through it, washed in its owner's colour and fading as it goes.
function paintBeam(x, F, P, fl, lit, w, h, color) {
  x.save(); beamPath(x, F, P, fl); x.clip();
  if (lit) x.drawImage(lit, 0, 0, w, h); else { x.fillStyle = '#b98a4a'; x.fillRect(0, 0, w, h); }
  const X = P.X(F[0][0][0]), Y = P.Y(F[0][0][1]), g = x.createRadialGradient(X, Y, 0, X, Y, P.u * 12.5); g.addColorStop(0, '#fff4c8aa'); g.addColorStop(0.25, '#ffe9a840'); g.addColorStop(1, '#ffe9a800'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.globalAlpha = 0.16; x.fillStyle = color; x.fillRect(0, 0, w, h); x.restore();
  x.save(); x.globalAlpha = 0.75; x.strokeStyle = color; x.lineWidth = Math.max(1.5, P.u * 0.07); x.lineJoin = 'round'; const a = F[0], b = F[F.length - 1];
  for (const r of [a, b]) { x.beginPath(); r.forEach((p, i) => (i ? x.lineTo(P.X(p[0]), P.Y(p[1])) : x.moveTo(P.X(p[0]), P.Y(p[1])))); x.stroke(); } x.restore();
}
const canvasOf = (k, w, h) => { const c = E[k] || (E[k] = document.createElement('canvas')); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; };
// The two still pictures a turn needs, each made once: the house by moonlight, and the house in the dark with every beam in it.
function moon(v, w, h) {
  const im = ART[FLOORS[v.fl].id + '-dark'], key = `${v.fl}.${w}x${h}.${!!im}`; if (E.moonKey === key) return E.moon;
  const x = canvasOf('moon', w, h).getContext('2d', { alpha: false }); x.imageSmoothingQuality = 'high'; x.fillStyle = '#17162c'; x.fillRect(0, 0, w, h); if (im) x.drawImage(im, 0, 0, w, h); E.moonKey = key; return E.moon;
}
function beams(v, w, h, P) {
  const lit = ART[FLOORS[v.fl].id + '-lit'], G = v.go, key = `${v.seed}.${v.n}.${w}x${h}.${!!lit}.${!!ART[FLOORS[v.fl].id + '-dark']}.${v.floor.map(f => E.A.get(f.pid)?.color).join()}`; if (E.beamKey === key) return E.beam;
  const x = canvasOf('beam', w, h).getContext('2d', { alpha: false }); x.imageSmoothingQuality = 'high'; x.drawImage(moon(v, w, h), 0, 0); x.fillStyle = '#04030ca6'; x.fillRect(0, 0, w, h);
  for (const f of v.floor) if (G.at[f.pid]) paintBeam(x, fan(v.fl, G.at[f.pid], G.a[f.pid], v.half), P, v.fl, lit, w, h, E.A.get(f.pid)?.color || '#ffe08a'); E.beamKey = key; return E.beam;
}
// The ray of somebody's light that passes closest to the person it caught, stopped at them.
const TRAIL = new Map();
function trail(v, by, G, pid) {
  const key = `${v.seed}.${v.n}.${by}.${pid}`; if (TRAIL.has(key)) return TRAIL.get(key); if (TRAIL.size > 200) TRAIL.clear();
  const from = G.at[by], to = G.at[pid] && G.at[pid].map(q => q + 0.5); let best = null, low = 1.2;
  if (from && to) for (const r of fan(v.fl, from, G.a[by], v.half)) for (let i = 1; i < r.length; i++) {
    const [p, q] = [r[i - 1], r[i]], dx = q[0] - p[0], dy = q[1] - p[1], k = Math.max(0, Math.min(1, ((to[0] - p[0]) * dx + (to[1] - p[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(p[0] + dx * k - to[0], p[1] + dy * k - to[1]) + (i - 1) * 0.05;
    if (d < low) { low = d; best = [...r.slice(0, i), to]; }
  }
  const o = best && { pts: best, len: best.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - best[i][0], q[1] - best[i][1]), 0) }; TRAIL.set(key, o); return o;
}
// Furniture tall and square enough to stand in front of somebody (how high it is, in squares): that bit of the picture goes back over them.
const HIGH = { wall: 2.1, books: 2.2, mirror: 2.05, cabinet: 1.95, chimney: 2.4, sofa: 1.2, table: 1, dining: 0.95, desk: 1.05, trunk: 1.2, crate: 1.5, piano: 1.1 };
function cover(x, bg, v, P, gx, gy, h) {
  for (const t of FLOORS[v.fl].things) { const z = HIGH[t.k]; if (!z || t.y < gy || t.y > gy + 3 || t.x > gx + 1.4 || t.x + t.w < gx - 1.4) continue; const up = t.k === 'crate' && t.w < 2 && t.h < 2 ? 0.95 : z, X = Math.round(P.X(t.x)), Y = Math.round(P.Y(t.y) - up * UP * P.u), w = Math.round(t.w * P.u), H2 = Math.min(h - Y, Math.round(P.Y(t.y + t.h) - Y)); x.drawImage(bg, X, Y, w, H2, X, Y, w, H2); }
}
function gemAt(x, X, Y, S, ts, glow = 1) {
  const r = S * (0.95 + 0.08 * Math.sin(ts * 4)); x.globalAlpha = 0.5 * glow; x.fillStyle = '#ff2f4d'; x.beginPath(); x.arc(X, Y, r * 0.62, 0, 7); x.fill(); x.globalAlpha = 1;
  if (ART.ruby) { const c = fit('ruby', ART.ruby, 1, Math.round(S)); x.drawImage(c, Math.round(X - c.width / 2), Math.round(Y - c.height / 2)); }
  const q = (ts * 0.9) % 1, k = Math.sin(q * Math.PI) * S * 0.3; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(X - S * 0.16, Y - S * 0.18 - k); x.lineTo(X - S * 0.16 + k * 0.22, Y - S * 0.18); x.lineTo(X - S * 0.16, Y - S * 0.18 + k); x.lineTo(X - S * 0.16 - k * 0.22, Y - S * 0.18); x.fill();
}

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const lite = document.body.classList.contains('lite'), cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (lite ? 800 : 1100) / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  // Only gentle bobbing outside the lights, so every other frame is plenty there.
  const el = Math.max(0, t - E.t0), size = w + 'x' + h; if (v.phase !== 'go' && el > (v.phase === 'result' ? 600 : 2000) && E.size === size && t - (E.drew || 0) < 30) return;
  E.drew = t; E.size = size;
  const x = E.ctx, P = spot(w, h), ts = t / 1000, G = v.go, going = v.phase === 'go', once = (id, f) => { if (!E.done.has(id)) { E.done.add(id); f(); } };
  const crowd = v.floor.length > 8, F = Math.round(h * (crowd ? 0.155 : 0.175)), hs = Math.round((F / 3) * 1.3), np = Math.round(h * (crowd ? 0.028 : 0.032)), big = Math.round(h * 0.056), TOP = h * 0.13, ON = SHOW.on, on = !!G && (!going || el >= ON), T = el - ON;
  for (const f of v.floor) faceFor(f.pid);

  if (going) {
    once('off', () => snd('whoosh')); for (let i = 0; i < 4; i++) if (el >= 650 + i * 420 && el < ON) once('step' + i, () => snd(i % 2 ? 'noise-squeakyshoe' : 'noise-squeak'));
    for (const c of [3, 2, 1]) if (el >= ON - c * 600) once('c' + c, () => snd('tick'));
    if (el >= ON) once('on', () => { E.shake = 0.7; snd('stamp'); });
    G.hits.forEach((q, i) => { if (el >= q.t) once('h' + i, () => { E.shake = 0.6; snd(q.m.length ? 'ding' : YELP[(v.n + i) % YELP.length]); }); });
    if (G.got && el >= G.ms - SHOW.swap + 250) once('swap', () => snd('fanfare')); if (!G.hits.length && el >= ON + 700) once('none', () => snd('noise-crickets'));
    if (on) { const c = E.cv.closest('.ftpanel')?.querySelector('.ftcall'), say = G.hits.length ? 'Lights on!' : el > ON + 700 ? 'Nobody!' : 'Lights on!'; if (c && c.textContent !== say) c.textContent = say; }
  }
  E.shake *= 0.86; const sh = E.shake > 0.03 ? E.shake * h * 0.008 : 0;
  x.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh : 0, sh ? Math.cos(t * 0.11) * sh : 0);
  // The house: moonlit while people think, dark while they sneak, and then the beams.
  const dark = going && !on ? clamp(el / 500) : 0, bg = on ? beams(v, w, h, P) : moon(v, w, h); x.drawImage(bg, 0, 0);
  if (dark) { x.globalAlpha = dark * 0.8; x.fillStyle = '#04030c'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; }
  if (going && on && T < 130) { x.globalAlpha = 0.55 * (1 - T / 130); x.fillStyle = '#fff6d8'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; }

  const caught = Object.fromEntries((G?.hits || []).map(q => [q.pid, q])), rz = Math.round(P.u * 1.7), at = f => (on ? G.at[f.pid] || [f.x, f.y] : [f.x, f.y]);
  // The ruby on its cushion, until somebody has it.
  const lying = going ? (!G.held && !G.took ? G.gem.at : !G.held && el < ON * 0.72 ? FLOORS[v.fl].gem : null) : v.gem.at; if (lying) gemAt(x, P.X(lying[0] + 0.5), P.Y(lying[1] + 0.5) - rz * 0.42, rz, ts);
  // In the dark all anybody sees of the thief is a glint, creeping along.
  if (going && !on && G.path) { const q = clamp((el - 500) / (ON - 700)) * (G.path.length - 1), i = Math.floor(q), a = G.path[i], b = G.path[Math.min(G.path.length - 1, i + 1)], m = q - i; gemAt(x, P.X(a[0] + (b[0] - a[0]) * m + 0.5), P.Y(a[1] + (b[1] - a[1]) * m + 0.5) - F * 0.35 - Math.abs(Math.sin(ts * 6)) * h * 0.006, rz * 0.8, ts, 0.7); }

  const swap = G?.got && going ? clamp((el - (G.ms - SHOW.swap)) / 800) : 1, holder = going ? (on ? (G.got && swap < 1 ? '' : G.gem.by) : dark < 0.5 ? G.held : '') : v.gem.by, from = G?.got && going && on && swap < 1 ? G.got : null, marks = [], heads = {};
  const pub = going && !on && dark >= 1 ? [] : v.floor.map((f, k) => ({ f, k, p: at(f), a: faceFor(f.pid), r: v.res?.find(q => q.pid === f.pid) })).sort((p, q) => p.p[1] - q.p[1] || p.k - q.k);
  for (const q of pub) {
    const { f, a, r } = q, hit = on ? caught[f.pid] : null, since = hit ? (going ? el - hit.t : 1e6) : -1, dir = on ? G.a[f.pid] ?? f.a : f.a, X = P.X(q.p[0] + 0.5), Y0 = P.Y(q.p[1] + 0.5), left = Math.cos(dir) < 0, sx = left ? -1 : 1;
    const pose = since > 0 ? (r?.got && r.hit.length ? 'aim' : 'caught') : on ? (r?.got ? (r.ruby ? 'cheer' : 'aim') : 'aim') : 'idle', pi = BODY ? Math.max(0, BODY.poses.indexOf(pose)) : 0, by = since > 0 && since < 500 ? Math.sin((since / 500) * Math.PI) * 0.16 : Math.abs(Math.sin(ts * 2.1 + a.bob)) * 0.016, Y = Y0 - by * F, al = going && !on ? 1 - dark : 1;
    x.globalAlpha = 0.45 * al; x.fillStyle = '#04030c'; x.beginPath(); x.ellipse(X, Y0 + F * 0.01, F * 0.19, F * 0.075, 0, 0, 7); x.fill(); x.globalAlpha = al;
    x.strokeStyle = since > 0 ? '#fff' : a.color || '#ffe08a'; x.lineWidth = Math.max(2, F * 0.022); x.beginPath(); x.ellipse(X, Y0 + F * 0.01, F * 0.21, F * 0.09, 0, 0, 7); x.stroke();
    const S = sheet(a.color || '#ffd84a', F); let hx = X, hy = Y - F * 0.5;
    if (S) {
      const hd = BODY.head[pi], k = F / BODY.frame, top = Math.round(Y - BODY.ground * k); hx = X + (hd[0] - BODY.frame / 2) * k * sx; hy = Y + (hd[1] - BODY.ground) * k;
      if (left) { x.save(); x.translate(Math.round(X), 0); x.scale(-1, 1); x.drawImage(S, pi * F, 0, F, F, -F / 2, top, F, F); x.restore(); } else x.drawImage(S, pi * F, 0, F, F, Math.round(X - F / 2), top, F, F);
    }
    if (a.face) x.drawImage(fit(a.pid + '.' + a.rev, a.face, 1, hs), Math.round(hx - hs / 2), Math.round(hy - hs / 2));
    x.globalAlpha = 1; if (!(dark && dark < 1)) cover(x, bg, v, P, q.p[0], q.p[1] + 0.5, h);
    heads[f.pid] = [X, hy - hs * 0.72]; marks.push({ q, X, Y0, up: hy - hs * 0.72, since, hit });
  }
  if (holder && heads[holder]) gemAt(x, heads[holder][0], heads[holder][1] - rz * 0.15 - Math.abs(Math.sin(ts * 2.4)) * h * 0.007, rz * 0.9, ts);
  if (from && heads[from[0]] && heads[from[1]]) { const [A, B] = from.map(p => heads[p]), k = ease(swap); gemAt(x, A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k - Math.sin(k * Math.PI) * h * 0.14, rz * (1 + 0.5 * Math.sin(k * Math.PI)), ts); }
  // Whose light it was: a bright line from each lamp to whoever it found, by way of the mirror if that is how it got there.
  if (going && on) for (const m of marks) if (m.hit && m.since > 0 && m.since < 1000) for (const by of m.hit.by) {
    const l = trail(v, by, G, m.q.f.pid), k = ease(clamp(m.since / 160)), al = 1 - (m.since / 1000) ** 2; if (!l) continue;
    x.lineCap = x.lineJoin = 'round'; for (const [wd, c] of [[h * 0.012, INK], [h * 0.007, E.A.get(by)?.color || '#ffe27a']]) { x.globalAlpha = al; x.strokeStyle = c; x.lineWidth = wd; x.beginPath(); let left = l.len * k; x.moveTo(P.X(l.pts[0][0]), P.Y(l.pts[0][1])); for (let i = 1; i < l.pts.length && left > 0; i++) { const [p, q] = [l.pts[i - 1], l.pts[i]], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, f = Math.min(1, left / d); x.lineTo(P.X(p[0] + (q[0] - p[0]) * f), P.Y(p[1] + (q[1] - p[1]) * f)); left -= d; } x.stroke(); } x.globalAlpha = 1;
  }
  // Names, ticks, points and the big words, over everybody.
  const said = [], names = [], yell = [], stack = (l, X, y, wd, ht, step) => { while (l.some(a => Math.abs(a[0] - X) < (wd + a[2]) / 2 && Math.abs(a[1] - y) < ht)) y += step; l.push([X, y, wd]); return y; };
  for (const m of marks) {
    const { q, X, Y0, up } = m, gem = q.f.pid === holder ? rz * 0.75 : 0;
    if (!going || on) { const nm = tag(short(q.f.name, crowd ? 8 : 10), np); put(x, nm, X, Math.min(h - np * 1.5, stack(names, X, Y0 + np * 0.95, nm.width * 0.86, np * 0.95, np * 0.5)), 1, going && T < 300 ? 0 : 1); }
    if (q.r?.got) { const k = ease(clamp((el - 200) / 350)), tg = tag('+' + q.r.got, big, '#ffe27a'); if (k) put(x, tg, Math.max(tg.width / 2, Math.min(w - tg.width / 2, X)), Math.max(TOP, stack(said, X, up - gem - big * 0.3, tg.width * 0.9, big * 0.85, -big * 0.3)), 0.4 + 0.6 * k); }
    else if (v.phase === 'pick' && q.f.in) put(x, tag('✓', Math.round(big * 0.85), '#7bf08a'), X + (gem ? rz * 0.9 : 0), up);
    if (going && m.since > 0 && m.since < 1100) { const c = tag(m.hit.m.length ? 'OFF THE MIRROR!' : 'GOTCHA!', Math.round(h * 0.05), m.hit.m.length ? '#9fe6ff' : '#ffe27a'); put(x, c, Math.max(c.width / 2, Math.min(w - c.width / 2, X)), Math.max(TOP, stack(yell, X, up - gem, c.width * 0.9, c.height * 0.7, -c.height * 0.3) - (m.since / 1100) * h * 0.025), 0.6 + 0.4 * ease(clamp(m.since / 180)), 1 - (m.since / 1100) ** 3); }
  }
  if (going && !on) { const c = Math.ceil((ON - el) / 600), k = ((ON - el) % 600) / 600; if (c <= 3 && c >= 1) put(x, tag(String(c), Math.round(h * 0.2)), w / 2, h * 0.5, 0.9 + 0.3 * k, k < 0.2 ? k * 5 : 1); }
}

// ---------- the phone ----------
// The same floor, small. First tap a bright square to sneak to, then drag to point your light: the picture shows exactly what
// it will reach, round the furniture and off the mirrors. Everybody is drawn where they were last seen.
const PH = { key: '', v: null, cv: null, step: 'go', to: null, a: 0, send: null, faces: new Map(), down: false, D: null };
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🔦 Watch the house</h2><p class="say">You are watching this game.</p>'; return; }
  let h = `<p class="kidscore ftscore">⭐ ${v.score}<small>${v.phase === 'over' ? 'Flashlight Tag' : `${esc(v.name)}${v.phase === 'site' ? '' : ` · turn ${v.turn} of ${v.turns}`}`}</small></p>`;
  if (v.phase === 'site') h += `<div class="huntbig ready">🔦<b>${esc(v.name)}</b></div><p class="say center">${v.rd === 1 ? 'Sneak somewhere, point your light, and catch whoever is in it. Hold the ruby for even more.' : v.double ? `Last floor! The ruby is worth ${v.pays} a turn.` : 'Mirrors bounce your light. Catch somebody that way for double.'}</p>`;
  else if (v.phase === 'pick') h += `<div class="ftpad" id="ftpad" data-grow data-key="${esc(v.key)}"></div><div class="row fttabs" id="fttabs" role="group" aria-label="What to set"></div><div class="row ftrow" id="ftrow"></div>`;
  else if (v.phase === 'go') h += `<div class="huntbig">📺<b>Lights out!</b></div><p class="say center">Watch the TV.</p>`;
  else if (v.phase === 'result') h += resultCard(v);
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🔦 Good sneaking!'}</h2>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">You caught people ${v.stat?.got || 0} time${v.stat?.got === 1 ? '' : 's'} and stayed hidden ${v.stat?.hid || 0} time${v.stat?.hid === 1 ? '' : 's'}.</p>`;
  el.innerHTML = h; if (v.phase !== 'pick') return;
  loadArt(v.fl, '-s'); const me = v.floor.find(f => f.pid === v.me);
  if (PH.key !== v.key) { PH.key = v.key; PH.to = [me.x, me.y]; PH.a = me.a; PH.step = 'go'; PH.touched = false; PH.down = false; }
  if (v.lock) { PH.to = v.to; PH.a = v.a; } PH.D = reachable(v.fl, [me.x, me.y], reachFor(v.floor.length, v.ruby));
  if (!PH.cv) { PH.cv = document.createElement('canvas'); PH.cv.className = 'ftphcanvas'; bind(PH.cv); if ('ResizeObserver' in window) new ResizeObserver(() => drawPad()).observe(PH.cv); }
  el.querySelector('#ftpad').append(PH.cv); controls(el); requestAnimationFrame(drawPad);
}
// During one turn the pad stays put, so a thumb on it is never cut off by a redraw.
export function patchPhone(v, panel, send) {
  if (v.phase !== 'pick' || panel.querySelector('#ftpad')?.dataset.key !== v.key || !!v.lock !== !!PH.v?.lock || !PH.cv?.isConnected) return false;
  PH.send = send; PH.v = v; if (v.lock) { PH.to = v.to; PH.a = v.a; } controls(panel); drawPad(); return true;
}
function resultCard(v) {
  const n = v.hit.length, who = n > 2 ? `${n} people` : nameList(v.hit), by = v.by.length ? (v.by.length > 2 ? `${v.by.length} people` : nameList(v.by)) : '', more = v.lost ? `${v.lost} took the ruby from you.` : by ? `${by} caught you${n ? ', too' : ''}.` : v.hid ? 'Nobody caught you.' : '', pay = v.pay && !v.stole ? `The ruby paid you ${v.pay}.` : '';
  const text = [pay, more].filter(Boolean).join(' ');
  if (v.stole) return payCard(v.key, `You took the ruby from ${v.stole}!`, v.got, true, text);
  if (n) return payCard(v.key, v.trick ? `You caught ${who} off a mirror!` : `You caught ${who}!`, v.got, true, text);
  if (v.pay) return payCard(v.key, 'You have the ruby!', v.got, true, by ? text : 'And nobody caught you.');
  return by ? payCard(v.key, v.lost ? 'There goes the ruby!' : 'Caught!', v.got, false, more) : payCard(v.key, 'Safe in the dark', v.got, true, 'You caught nobody this time.');
}
const say2 = lock => PH.send({ type: 'move', n: PH.v.n, to: PH.to, a: +PH.a.toFixed(3), ...(lock ? { lock: 1 } : {}) });
function controls(el) {
  const v = PH.v, tabs = el.querySelector('#fttabs'), row = el.querySelector('#ftrow'); if (!row) return;
  const set = (box, html, on) => { if (box.dataset.h === html) return; box.dataset.h = html; box.innerHTML = html; box.querySelectorAll('button').forEach(b => (b.onclick = () => on(b))); };
  set(tabs, [['go', '👣 Sneak'], ['aim', '🔦 Light']].map(([k, t]) => `<button class="btn ghost fttab${PH.step === k && !v.lock ? ' on' : ''}" data-fts="${k}" aria-pressed="${PH.step === k}" ${v.lock ? 'disabled' : ''}>${t}</button>`).join(''), b => { PH.step = b.dataset.fts; controls(el); drawPad(); });
  set(row, v.lock ? '<button class="btn ghost" data-ft="undo">Change it</button>' : `<button class="btn" data-ft="lock" ${PH.touched ? '' : 'disabled'}>${PH.touched ? 'Ready!' : 'Pick a spot first'}</button>`, b => { if (b.dataset.ft === 'undo') PH.send({ type: 'undo', n: PH.v.n }); else say2(true); });
}
// The pad shows the house as tall as it fits, so squares are big enough for a thumb, and slides sideways to keep you in the middle.
function padBox(cv) {
  const b = cv.getBoundingClientRect(), w = Math.max(b.width, b.height / RATIO), h = w * RATIO, y0 = (b.height - h) / 2, me = PH.v.floor?.find(f => f.pid === PH.v.me), cx = PH.step === 'aim' || PH.v.lock ? PH.to[0] : me ? me.x : W / 2;
  return { b, w, h, x0: Math.max(b.width - w, Math.min(0, b.width / 2 - ((cx + 1.5) / WIDE) * w)), y0, P: spot(w, h) };
}
// Where the picture is right now: it glides over when the middle changes, and never while a thumb is on it.
function slide(B) {
  const now = performance.now(), key = PH.key + B.w; if (PH.at !== key) { PH.at = key; PH.x = B.x0; PH.goal = B.x0; }
  if (!PH.down && Math.abs(PH.goal - B.x0) > 0.5) { PH.from = PH.x; PH.goal = B.x0; PH.t0 = now; }
  if (PH.x !== PH.goal) { const k = clamp((now - PH.t0) / 260); PH.x = PH.from + (PH.goal - PH.from) * ease(k); if (k < 1) requestAnimationFrame(drawPad); else PH.x = PH.goal; }
  B.x0 = PH.x; return B;
}
function touch(e, cv, up) {
  const v = PH.v, B = slide(padBox(cv)), gx = ((e.clientX - B.b.left - B.x0) / B.w) * WIDE - 1, gy = H - ((1 - (e.clientY - B.b.top - B.y0) / B.h) * TALL - FOOT) / SE;
  if (PH.step === 'go') { let low = Infinity; for (const q of PH.D.values()) { const d = Math.hypot(q.x + 0.5 - gx, q.y + 0.5 - gy); if (d < low) { low = d; PH.to = [q.x, q.y]; } } }
  else { const dx = gx - PH.to[0] - 0.5, dy = gy - PH.to[1] - 0.5; if (Math.hypot(dx, dy) > 0.6) PH.a = Math.atan2(dy, dx); }
  const first = !PH.touched; PH.touched = true;
  if (up) { if (PH.step === 'go') PH.step = 'aim'; say2(); } if (up || first) controls(cv.closest('#ftpad').parentElement); drawPad(); if (v !== PH.v) drawPad();
}
function bind(cv) {
  const ok = () => PH.v?.phase === 'pick' && !PH.v.lock;
  cv.addEventListener('pointerdown', e => { if (!ok()) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} PH.down = e.pointerId; touch(e, cv); });
  cv.addEventListener('pointermove', e => { if (PH.down === e.pointerId && ok()) touch(e, cv); });
  const end = e => { if (PH.down !== e.pointerId) return; PH.down = false; if (ok()) touch(e, cv, true); }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', () => { PH.down = false; });
}
function phFace(code) { if (!code || code[0] !== '~') return null; let im = PH.faces.get(code); if (!im) { im = new Image(); im.onload = () => drawPad(); im.src = avatarUrl(+code.slice(1)); PH.faces.set(code, im); } return im.complete && im.naturalWidth ? im : null; }
function drawPad() {
  const cv = PH.cv, v = PH.v; if (!cv?.isConnected || v?.phase !== 'pick') return;
  const B = slide(padBox(cv)), dpr = Math.min(3, window.devicePixelRatio || 1); if (!B.w) return; const pw = Math.round(B.b.width * dpr), ph = Math.round(B.b.height * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  cv._box = [B.x0, B.y0, B.w, B.h];   // for test/flashlight-e2e.mjs
  const x = cv.getContext('2d'), { P, w, h } = B, id = FLOORS[v.fl].id, dark = ART[id + '-dark-s'], lit = ART[id + '-lit-s'], cast = v._cast || {}, col = p => String((cast[p] || [])[1] || '#8fa3c8');
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, B.b.width, B.b.height); x.translate(B.x0, B.y0); x.imageSmoothingQuality = 'high';
  if (dark) x.drawImage(dark, 0, 0, w, h); else { x.fillStyle = '#17162c'; x.fillRect(0, 0, w, h); for (const t of FLOORS[v.fl].things) { x.fillStyle = t.k === 'mirror' ? '#9fe6ff' : '#4a4368'; x.fillRect(P.X(t.x), P.Y(t.y), t.w * P.u, t.h * P.u * SE); } }
  if (!v.lock && PH.step === 'go') { x.fillStyle = '#ffe08a'; for (const q of PH.D.values()) { x.globalAlpha = (q.x + q.y) % 2 ? 0.34 : 0.26; x.fillRect(P.X(q.x), P.Y(q.y), P.u + 0.3, P.u * SE + 0.3); } x.globalAlpha = 1; }
  if (PH.step === 'aim' || v.lock) paintBeam(x, fan(v.fl, PH.to, PH.a, v.half), P, v.fl, lit, w, h, col(v.me));
  if (v.gem.at) { const S = P.u * 2.1; if (ART.ruby) x.drawImage(ART.ruby, P.X(v.gem.at[0] + 0.5) - S / 2, P.Y(v.gem.at[1] + 0.5) - S / 2, S, S); }
  const disc = (f, X, Y, r, al = 1) => { x.globalAlpha = al; x.fillStyle = '#f4efe2'; x.strokeStyle = col(f.pid); x.lineWidth = 2.5; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); x.stroke(); const im = phFace(String((cast[f.pid] || [])[0] || '')); if (im) x.drawImage(im, X - r * 0.88, Y - r * 0.88, r * 1.76, r * 1.76); else { x.fillStyle = INK; x.font = `900 ${r * 1.1}px Outfit, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText([...f.name][0].toUpperCase(), X, Y + 1); } if (v.gem.by === f.pid && ART.ruby) x.drawImage(ART.ruby, X + r * 0.15, Y - r * 1.75, r * 1.5, r * 1.5); x.globalAlpha = 1; };
  const r = Math.max(9.5, P.u * 0.85), me = v.floor.find(f => f.pid === v.me), moved = PH.to[0] !== me.x || PH.to[1] !== me.y;
  for (const f of [...v.floor].sort((a, b) => a.y - b.y)) if (f.pid !== v.me) { const X = P.X(f.x + 0.5), lo = 10 - B.x0, hi = B.b.width - B.x0 - 10; disc(f, Math.max(lo, Math.min(hi, X)), P.Y(f.y + 0.5), X < lo - 4 || X > hi + 4 ? r * 0.62 : r); }   // out of view: small, at the edge
  if (moved) { x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.setLineDash([2, 6]); x.lineCap = 'round'; x.beginPath(); walk(PH.D, PH.to).forEach((q, i) => (i ? x.lineTo(P.X(q[0] + 0.5), P.Y(q[1] + 0.5)) : x.moveTo(P.X(q[0] + 0.5), P.Y(q[1] + 0.5)))); x.stroke(); x.setLineDash([]); disc(me, P.X(me.x + 0.5), P.Y(me.y + 0.5), r * 0.8, 0.45); }
  const X = P.X(PH.to[0] + 0.5), Y = P.Y(PH.to[1] + 0.5); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(X, Y, r + 4, 0, 7); x.stroke(); disc(me, X, Y, r + 1);
  if (PH.step === 'aim' && !v.lock) { const d = P.u * 5, hx = X + Math.cos(PH.a) * d, hy = Y + Math.sin(PH.a) * d * SE; x.globalAlpha = 0.9; x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 2; x.beginPath(); x.arc(hx, hy, 7, 0, 7); x.fill(); x.stroke(); x.globalAlpha = 1; }   // something to take hold of
}

// A latecomer turns up at the edge of the floor being played.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  const fl = Math.min(s.rd, s.rounds - 1); s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); s.at[p.pid] = startAt(fl, [p.pid])[p.pid]; s.dir[p.pid] = toward(s.at[p.pid], FLOORS[fl].gem);
  if (s.res) s.res.push({ pid: p.pid, got: 0, hit: [], trick: 0, by: [], hid: false, ruby: 0, stole: '', lost: '' });
}
