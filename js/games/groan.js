// Groan Town (21 Dec; admin-linked TVs only): one small town, one long night. Everybody secretly picks to stay put or
// go one street over, then the whole town moves at once on the TV. End up with a zombie, or walk straight into one on
// the same street, and you are a zombie too: from the next hour you hunt. Nobody is ever out.
//   Survivors: 25 an hour, 50 for supplies, 100 for seeing the sunrise (or for being the last one caught).
//   Zombies: 100 a bite, shared by the zombies who were there.
// Three nights of up to six hours, each with a different starting zombie (two from 8 players). Rooms of 7 or fewer get
// a smaller town: some places are boarded up, different ones each night (groan-town.js, tuned with bots).
// Art: Blender stills from tools/clips/town.py, drawn on one <canvas> that is kept across redraws.
import { esc, payCard, nameList } from '../ui.js';
import { winnerLine, topNames, nth } from './say.js';
import { quote } from '../reel.js';
import { avatarUrl } from '../avatars.js';
import { PLACES, STREETS, HOURS, PTS, zombiesFor, openFor, suppliesFor, links, boardUp, startAt, dropSupplies, resolve, share, along, think } from './groan-town.js';
export const REV = '2026-12-21-groan';
if (typeof document !== 'undefined' && !document.querySelector('link[data-game-css=groan]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../../css/groan.css?v=' + REV, import.meta.url).href; l.dataset.gameCss = 'groan'; document.head.append(l); }

export const meta = {
  id: 'groan',
  name: 'Groan Town',
  min: 4,
  max: 12,
  kids: true,
  blurb: 'One of the neighbors is a zombie. Pick where to run, then the whole town moves at once.',
};
export const CAST = true;   // phones get everyone's character, for the little map
export const NIGHTS = 3, SHORT_NIGHTS = 2;
export const TIMES = { firstIntro: 9500, intro: 6500, firstPick: 35000, pick: 20000, allIn: 700, result: 3300, dawn: 6500 };
export const WALK = { lead: 800, walk: 1900, gap: 800, after: 1000 };    // the TV's timing for one hour, in ms
export const TIMESUP_CLIP = [], TIMESUP = ['pick'];

const nameOf = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
const THE = i => 'the ' + PLACES[i].name;
const alive = s => s.players.filter(p => !s.z[p.pid]);
const hourNo = s => s.rd * HOURS + s.hour;
export const clockAt = h => `${h + 1} AM`;

export function setup(players, rnd = Math.random, prev = null, opts = {}) {
  const s = { game: 'groan', players: players.map(p => ({ pid: p.pid, name: p.name })), rd: 0, rounds: opts.short ? SHORT_NIGHTS : NIGHTS, hour: 0, round: 0, scores: {}, stat: {}, been: {}, seed: Math.floor(rnd() * 100000), shut: [], supplies: [] };
  s.players.forEach(p => { s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); });
  nightfall(s, Date.now(), rnd);
  return s;
}
const stat0 = () => ({ bites: 0, hours: 0, crates: 0, dawns: 0, turned: 0 });
function nightfall(s, now, rnd = Math.random) {
  s.phase = 'site'; s.round++;   // never 'intro': the shell's Ready screen has that name, and phones would show Start again
  s.hour = 0; s.deadline = now + (s.rd ? TIMES.intro : TIMES.firstIntro); s.go = s.res = s.end = null; s.to = {}; s.lock = {}; s.z = {};
  const n = s.players.length, k = zombiesFor(n);
  // Whoever has started as a zombie least often goes next; ties are random.
  s.first = s.players.map(p => ({ pid: p.pid, k: (s.been[p.pid] || 0) + rnd() * 0.9 })).sort((a, b) => a.k - b.k).slice(0, k).map(p => p.pid);
  s.first.forEach(p => { s.been[p] = (s.been[p] || 0) + 1; s.z[p] = 1; });
  s.shut = boardUp(openFor(n), rnd, s.shut); s.at = startAt(s.players.map(p => p.pid), s.first, s.shut, rnd); s.supplies = [];
}
function pick(s, now, rnd = Math.random) {
  s.phase = 'pick'; s.round++; s.to = {}; s.lock = {}; s.go = s.res = null;
  s.supplies = dropSupplies(suppliesFor(s.players.length), s.at, s.shut, rnd, s.supplies);
  s.deadline = now + (hourNo(s) === 0 ? TIMES.firstPick : TIMES.pick);
}
// Everyone moves, worked out in one go; the TV then plays it. Bites on a street come first, then place by place.
function go(s, now) {
  const people = s.players.map(p => ({ pid: p.pid, z: !!s.z[p.pid], at: s.at[p.pid], to: s.to[p.pid] ?? s.at[p.pid] })), r = resolve(people, s.supplies);
  const key = b => (b.street ? 's' + b.street : 'p' + b.place), bites = r.bites.sort((a, b) => !a.street - !b.street || key(a).localeCompare(key(b)));
  let t = 0, was = ''; const spots = new Set(bites.map(key)).size, gap = Math.min(WALK.gap, 3600 / Math.max(1, spots));
  for (const b of bites) {
    const k = key(b); if (k !== was) { t = Math.max(t + gap, b.street ? WALK.lead + WALK.walk * 0.5 + 200 : Math.max(WALK.lead + WALK.walk + 250, was[0] === 's' ? t + WALK.walk * 0.5 + 500 : 0)); was = k; } else t += 130;   // a crowd bitten in one place goes down one by one, before the next place starts
    b.t = Math.round(t);
  }
  s.go = { mv: Object.fromEntries(people.map(p => [p.pid, [p.at, p.to]])), bites, got: r.got, ms: Math.max(WALK.lead + WALK.walk, bites.length ? bites[bites.length - 1].t + 500 : 0) };
  s.phase = 'go'; s.round++; s.deadline = now + s.go.ms + WALK.after;
}
function score(s, now) {
  const rows = {}, bit = Object.fromEntries(s.go.bites.map(b => [b.pid, b]));
  s.players.forEach(p => { rows[p.pid] = { pid: p.pid, z: !!s.z[p.pid], got: 0, bit: [], by: [], crate: false, at: s.go.mv[p.pid]?.[1] ?? s.at[p.pid] }; });
  s.go.bites.forEach(b => b.by.forEach(z => { if (!rows[z]) return; rows[z].got += share(b.by.length); rows[z].bit.push(b.pid); s.stat[z].bites++; }));
  s.players.forEach(p => {
    const r = rows[p.pid]; s.at[p.pid] = r.at; if (r.z) return;
    if (bit[p.pid]) { r.by = bit[p.pid].by; r.street = !!bit[p.pid].street; s.stat[p.pid].turned++; return; }
    r.got += PTS.hour; s.stat[p.pid].hours++;
    if (s.go.got[p.pid] !== undefined) { r.crate = true; r.got += PTS.supply; s.stat[p.pid].crates++; }
  });
  s.go.bites.forEach(b => { s.z[b.pid] = 1; });
  Object.values(rows).forEach(r => { s.scores[r.pid] += r.got; });
  { const b = Object.values(rows).sort((x, y) => y.bit.length - x.bit.length)[0]; if (b?.bit.length > 1) (s.reel ||= []).push({ kind: 'bite', by: b.pid, got: b.bit, rd: s.rd, hour: s.hour }); }   // for the highlight reel
  s.res = Object.values(rows); s.supplies = []; s.phase = 'result'; s.round++; s.deadline = now + TIMES.result;
}
// The night is over: the sun is up, or there is nobody left to bite. The last ones caught get the same bonus as a sunrise.
const nightDone = s => s.hour >= HOURS - 1 || !alive(s).length;
function dawn(s, now) {
  const up = alive(s).map(p => p.pid), who = up.length ? up : s.res.filter(r => r.by.length).map(r => r.pid);
  who.forEach(p => { s.scores[p] += PTS.dawn; if (up.length) s.stat[p].dawns++; });
  if (up.length && up.length <= 2) (s.reel ||= []).push({ kind: 'sun', by: up, rd: s.rd, got: s.players.map(p => p.pid).filter(p => !up.includes(p)) });
  s.end = { sun: up.length > 0, who }; s.phase = 'dawn'; s.round++; s.deadline = now + TIMES.dawn;
}
export function hostAct(s, a, now = Date.now()) {
  if (a !== 'next') return s;
  if (s.phase === 'site') pick(s, now);
  else if (s.phase === 'pick') go(s, now);
  else if (s.phase === 'go') score(s, now);
  else if (s.phase === 'result') { if (nightDone(s)) dawn(s, now); else { s.hour++; pick(s, now); } }
  else if (s.phase === 'dawn') { s.rd++; if (s.rd >= s.rounds) { s.phase = 'over'; s.round++; s.deadline = 0; } else nightfall(s, now); }
  return s;
}
export function tick(s, now = Date.now()) { return s.deadline && now >= s.deadline ? hostAct(s, 'next', now) : s; }

// A phone's move: { type: 'move', n: the hour it is for, to: which place, lock }. Not locked in still counts when time
// runs out; no move at all is staying put.
function setMove(s, pid, a) {
  if (s.phase !== 'pick' || s.at[pid] === undefined || s.lock[pid] || a.n !== hourNo(s) || !links(s.shut)[s.at[pid]].includes(a.to)) return false;
  s.to[pid] = a.to; return true;
}
export function act(s, pid, a, now = Date.now()) {
  if (a?.type === 'undo' && s.phase === 'pick' && a.n === hourNo(s) && s.lock[pid]) { delete s.lock[pid]; return s; }
  if (a?.type !== 'move' || !setMove(s, pid, a)) return s;
  if (a.lock) { s.lock[pid] = 1; if (s.players.every(p => s.lock[p.pid])) s.deadline = Math.min(s.deadline, now + TIMES.allIn); }
  return s;
}
// A pick that isn't locked in changes nothing anybody else can see, so it skips the full update.
export function liveAct(s, pid, a) { if (a?.type !== 'move' || a.lock) return false; setMove(s, pid, a); return true; }

const ranking = s => s.players.map(p => ({ pid: p.pid, name: p.name, score: s.scores[p.pid] })).sort((a, b) => b.score - a.score);
export function endAwards(s) {
  if (hourNo(s) < 3) return [];
  const out = [], top = (k, min) => { const r = [...s.players].sort((a, b) => s.stat[b.pid][k] - s.stat[a.pid][k]), n = s.stat[r[0].pid][k]; return n >= min && s.stat[r[1].pid][k] < n ? [r[0].name, n] : null; };
  let t; if ((t = top('bites', 3))) out.push(['🧟 Hungriest Neighbor', t[0], `bit ${t[1]} people`]);
  if ((t = top('hours', 5))) out.push(['👟 Light Sleeper', t[0], `stayed human for ${t[1]} hours`]);
  if ((t = top('crates', 2))) out.push(['🔦 Midnight Shopper', t[0], `grabbed ${t[1]} crates`]);
  if ((t = top('dawns', 2))) out.push(['🌅 Early Bird', t[0], `saw ${t[1]} sunrises`]);
  return out;
}

// Host lines: whole sentences, no names. Silent until recorded.
export const SAY = {
  site: ['It is after midnight, and one of the neighbors is not feeling well. Pick where to run on your phone, and then the whole town moves at once.', 'A new night. A new neighbor with a funny look in their eyes.', 'Last night. Lock your doors. It will not help.'],
  pick: ['Stay put, or make a run for it?', 'Where would you hide? Now, where would they think you would hide?', 'Pick a street. Any street. Not that one.', 'There are snacks out there. There are also teeth.', 'Slippers on. Where to?'],
  last: ['One more hour until sunrise.'],
  go: ['Everybody move!', 'Off they shuffle.', 'Here we go. Mind the hedges.', 'Slippers, do not fail me now.'],
  many: ['Well, that was a buffet.', 'The neighborhood is really going downhill.', 'That is a lot of new zombies.'],
  one: ['Somebody is not feeling themselves.', 'Bitten. In a bathrobe, too.', 'And the zombies get a new friend.', 'That is going to leave a mark.'],
  none: ['Everybody made it. For now.', 'Nobody bitten. The zombies are getting hungry.', 'Not a single nibble.'],
  sun: ['Sunrise! The rest of you can go back to bed.', 'Good morning! Some of us still have a pulse.'],
  gone: ['And that is everybody. Lovely little town. Used to be.', 'Nobody left to bite. The zombies look a bit lost.'],
};
const mood = s => { const n = s.go?.bites.length || 0; return n >= Math.max(3, s.players.length * 0.35) ? 'many' : n ? 'one' : 'none'; };
export function narration(s) {
  if (s.phase === 'site') return SAY.site[s.rd === 0 ? 0 : s.rd === s.rounds - 1 ? 2 : 1];
  if (s.phase === 'pick') return s.hour === HOURS - 1 ? SAY.last[0] : hourNo(s) ? nth(SAY.pick, hourNo(s)) : '';
  if (s.phase === 'go') return nth(SAY.go, hourNo(s));
  if (s.phase === 'result') return nth(SAY[mood(s)], hourNo(s));
  if (s.phase === 'dawn') return nth(SAY[s.end.sun ? 'sun' : 'gone'], s.rd);
  if (s.phase === 'over') return topNames(ranking(s)).length > 1 ? "It's a tie!" : 'We have a winner, and they need a shower.';
  return '';
}
export function cue(s) {
  if (s.phase === 'site') return { sound: 'night', wait: 300, title: `Night ${s.rd + 1}`, sub: `🌙 of ${s.rounds}` };
  if (s.phase === 'go') return { sound: 'lockin', wait: 100 };
  if (s.phase === 'result') return { sound: 'points', wait: 300 };
  if (s.phase === 'dawn') return { sound: s.end.sun ? 'dawn' : 'groan', wait: 300 };
  if (s.phase === 'over') return { sound: 'win', wait: 1200, title: 'Good morning, Groan Town!', sub: winnerLine(ranking(s), undefined, n => `${n} wins`), tone: 'dawn', fx: 'confetti' };
  return null;
}
export function moments(v) {
  if (v.phase === 'result') return v.res.flatMap(r => (r.bit.length > 1 ? [[r.name, 'wow', 1]] : r.bit.length ? [[r.name, 'happy', 0]] : r.by.length ? [[r.name, 'sad', 0]] : []));
  if (v.phase === 'dawn') return v.end.who.map(n => [n, v.end.sun ? 'happy' : 'sad', 0]);
  return [];
}
export function botAct(v, rnd = Math.random) {
  if (v.phase !== 'pick' || v.lock) return null;
  const to = think(v, rnd); return to === null ? null : { type: 'move', n: v.n, to, lock: 1 };
}

// ---------- views ----------
const floorOf = s => s.players.map(p => ({ pid: p.pid, name: p.name, at: s.at[p.pid], ...(s.z[p.pid] ? { z: 1 } : {}) }));
export function tvView(s) {
  return {
    phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, hour: s.hour, hours: HOURS, n: hourNo(s), seed: s.seed, shut: s.shut, supplies: s.supplies, left: alive(s).length, first: s.first.map(p => nameOf(s, p)),
    floor: floorOf(s).map(p => ({ ...p, ...(s.phase === 'pick' && s.lock[p.pid] ? { in: 1 } : {}) })),
    go: s.phase === 'go' ? s.go : null,
    res: s.phase === 'result' ? s.res.map(r => ({ ...r, name: nameOf(s, r.pid), bit: r.bit.map(q => nameOf(s, q)), by: r.by.map(q => nameOf(s, q)) })) : null,
    end: s.phase === 'dawn' ? { sun: s.end.sun, who: s.end.who.map(q => nameOf(s, q)) } : null,
    scores: ranking(s),
  };
}
export function phoneView(s, pid) {
  if (s.scores[pid] === undefined) return { phase: 'spectate' };
  const v = { phase: s.phase, rd: Math.min(s.rd + 1, s.rounds), of: s.rounds, hour: s.hour, hours: HOURS, n: hourNo(s), z: !!s.z[pid], score: s.scores[pid], me: pid, key: s.seed + '.' + hourNo(s) };
  if (s.phase === 'site') Object.assign(v, { first: s.first.includes(pid), who: s.first.filter(p => p !== pid).map(p => nameOf(s, p)), place: THE(s.at[pid]) });
  if (s.phase === 'pick') Object.assign(v, { floor: floorOf(s), shut: s.shut, supplies: s.supplies, lock: !!s.lock[pid], ...(s.lock[pid] ? { to: s.to[pid] } : {}) });
  if (s.phase === 'result') { const r = s.res.find(q => q.pid === pid), nm = l => l.map(q => nameOf(s, q)); Object.assign(v, r ? { was: r.z, bit: nm(r.bit), by: nm(r.by), street: !!r.street, crate: r.crate, got: r.got, place: THE(r.at) } : { was: v.z, bit: [], by: [], got: 0, place: '' }); }
  if (s.phase === 'dawn') Object.assign(v, { sun: s.end.sun, mine: s.end.who.includes(pid), got: s.end.who.includes(pid) ? PTS.dawn : 0 });
  if (s.phase === 'over') { const k = ranking(s); v.place = k.findIndex(q => q.pid === pid) + 1; if (v.place > 1 && k[v.place - 1].score === k[0].score) v.place = 1; v.tied = topNames(k).length > 1; v.winLine = winnerLine(k); v.stat = s.stat[pid]; }
  return v;
}
export function phoneHelp(v) {
  if (v.phase === 'pick') return v.lock ? { wait: true, now: 'Waiting for the others.' } : { now: v.z ? 'Hunt! Where will they run?' : 'Stay put, or run?' };
  return v.phase === 'over' || v.phase === 'spectate' ? null : { wait: true, calm: true };
}

// ---------- the TV ----------
const E = { cv: null, ctx: null, raf: 0, v: null, A: new Map(), key: '', t0: 0, done: new Set(), shake: 0 };
const scoresHtml = v => `<div class="scores"><h3>Points</h3>${v.scores.map(p => `<div class="srow"><span>${esc(p.name)}</span><b>${p.score}</b></div>`).join('')}</div>`;
// The story of the hour in one line.
export function headline(v) {
  if (v.phase === 'site') return `${nameList(v.first)} ${v.first.length > 1 ? 'are the zombies' : 'is the zombie'} tonight!`;
  if (v.phase === 'pick') return v.n === 0 ? 'Pick where to go on your phone!' : v.hour === v.hours - 1 ? 'Last hour before sunrise!' : v.left === 1 ? 'One survivor left!' : 'Stay put, or run?';
  if (v.phase === 'go') return 'Everybody moves!';
  if (v.phase === 'dawn') return v.end.sun ? `Sunrise! ${nameList(v.end.who)} made it!` : v.end.who.length === 1 ? `Everyone's a zombie. ${v.end.who[0]} lasted longest!` : `Everyone's a zombie. ${nameList(v.end.who)} lasted longest!`;
  const r = v.res || [], gone = r.filter(x => x.by.length), best = [...r].sort((a, b) => b.bit.length - a.bit.length)[0];
  if (best?.bit.length > 1) return `${best.name} bit ${best.bit.length > 3 ? best.bit.length + ' people' : nameList(best.bit)}!`;
  if (gone.length === 1) return `${nameList(gone[0].by)} got ${gone[0].name}!`;
  if (gone.length) return `${gone.length} more zombies!`;
  const c = r.filter(x => x.crate); return c.length === 1 ? `${c[0].name} grabbed the supplies!` : 'Nobody got bitten!';
}
const headHtml = v => `<div class="gthead"><p class="gtchip">Night ${v.rd} of ${v.of}</p>${v.phase === 'site' || v.phase === 'dawn' ? '' : `<p class="gtchip gthour"><i style="--q:${(v.hour + 1) / v.hours}"></i>${clockAt(v.hour)}</p>`}${v.phase === 'site' ? '' : `<p class="gtchip"><em>${v.left}</em> still human</p>`}<h2 class="gtcall">${esc(headline(v))}</h2></div>`;
const panelKey = v => `${v.seed}.${v.floor.length}`;
export function renderTV(v, el) {
  if (v.phase === 'over') {
    stopTown();
    el.innerHTML = `<div class="stage ${v.fresh ? 'enter' : ''}"><div class="panel"><h2 class="win">${esc(winnerLine(v.scores))}</h2><div class="row"><button class="btn" data-host="again">Play again</button><button class="btn ghost" data-host="lobby">Back to lobby</button></div></div>${scoresHtml(v)}</div>`;
    return;
  }
  el.innerHTML = `<div class="stage gtstage ${v.fresh ? 'enter' : ''}"><div class="panel gtpanel" data-gt="${panelKey(v)}" data-scorewait="900"><div class="gttown" id="gttown"></div>${headHtml(v)}<div class="gtfaces" aria-hidden="true">${v.floor.map(f => `<i data-face="${esc(f.name)}" data-pid="${esc(f.pid)}"></i>`).join('')}</div></div>${scoresHtml(v)}</div>`;
  const host = el.querySelector('#gttown');
  if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.className = 'gtcanvas'; E.ctx = E.cv.getContext('2d', { alpha: false }); }
  if (E.seed !== v.seed) { E.seed = v.seed; E.A.clear(); }
  host.append(E.cv); setView(v); loadArt(); if (!E.raf) E.raf = requestAnimationFrame(frame);
}
// One game keeps one canvas: only the words over it and the points change.
export function keepTV(v, el) {
  const p = el.querySelector('.gtpanel');
  if (v.fresh || v.phase === 'over' || !p || !E.cv?.isConnected || p.dataset.gt !== panelKey(v)) return false;
  const h = headHtml(v), hd = p.querySelector('.gthead'); if (hd && hd.outerHTML !== h) hd.outerHTML = h;
  setView(v); return true;
}
function setView(v) { const key = `${v.seed}.${v.n}.${v.phase}`; if (key !== E.key) { E.done.clear(); E.key = key; E.t0 = performance.now(); } E.v = v; }
function stopTown() { if (E.raf) cancelAnimationFrame(E.raf); E.raf = 0; E.key = ''; }

// ---- art ----
const ART = {}, FW = 3.0; let BODY = null;
export function loadArt() {
  if (BODY !== null || typeof Image === 'undefined') return; BODY = 0;
  const at = n => new URL(`../../art/groan/${n}?v=${REV}`, import.meta.url).href;
  for (const n of ['night', 'dark', 'dawn', 'body', 'tint', 'hats', 'crate', 'puff']) { const im = new Image(); im.onload = () => { ART[n] = im; }; im.src = at(n + '.webp'); }
  fetch(at('body.json')).then(r => r.json()).then(j => { BODY = j; }).catch(() => { BODY = null; });
}
// Every strip is redrawn once at the size it is shown, so a frame only copies pixels and never scales them.
const FIT = new Map();
function fit(id, im, cells, px) {
  const k = id + px, was = FIT.get(k); if (was) return was;
  const c = document.createElement('canvas'); c.width = cells * px; c.height = px; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, px);
  if (FIT.size > 90) FIT.clear(); FIT.set(k, c); return c;
}
// One player's strip of poses in their colour, F pixels a pose.
const SHEETS = new Map();
function sheet(color, F) {
  if (!BODY || !ART.body || !ART.tint) return null;
  let c = SHEETS.get(color + F); if (c) return c;
  const w = F * BODY.poses.length, h = F, t = document.createElement('canvas'); t.width = w; t.height = h; const y = t.getContext('2d');
  y.drawImage(ART.tint, 0, 0, w, h); y.globalCompositeOperation = 'source-in'; y.fillStyle = color; y.fillRect(0, 0, w, h);
  c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.drawImage(ART.body, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.drawImage(t, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(ART.body, 0, 0, w, h);
  if (SHEETS.size > 24) SHEETS.clear(); SHEETS.set(color + F, c); return c;
}
const INK = '#0b1322', PLAIN = ['#ff5f57', '#ffd84a', '#2f8cff', '#7be36b', '#c79bff', '#ff9b3d', '#26c6b0', '#ff5fb0'];
// A zombie's face: the same character, gone green.
function sicken(face) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.drawImage(face, 0, 0, 128, 128); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#6f9a3ca6'; x.fillRect(0, 0, 128, 128); return c; }
function faceFor(pid) {
  let a = E.A.get(pid); if (!a) { a = { pid, i: E.A.size, bob: (E.A.size * 1.7) % 6 }; E.A.set(pid, a); }
  const i = document.querySelector(`.gtfaces [data-pid="${CSS.escape(pid)}"]`); if (!i || (i.innerHTML && i.innerHTML === a.html)) return a;
  const set = c => { a.face = c; a.sick = sicken(c); a.rev = (a.rev || 0) + 1; };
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
const ease = q => 1 - (1 - q) ** 3, clamp = q => Math.max(0, Math.min(1, q)), soft = q => q * q * (3 - 2 * q);
let mod = null; const snd = n => { if (mod) { try { mod.play(n); } catch {} } else import('../sfx.js').then(m => { mod = m; m.play(n); }).catch(() => {}); };
const CHOMP = ['noise-chewing', 'noise-gulp', 'noise-slurp', 'noise-burp'], YELP = ['noise-scream', 'gasp', 'noise-uhoh', 'noise-wilhelm'];

// The town with tonight's boarded-up places cut out of the dark picture: made once a night, so a frame only copies it.
function townPic(v, w, h, day) {
  const key = `${v.shut}.${w}x${h}.${day ? 'd' : 'n'}.${!!ART.night}${!!ART.dark}${!!ART.dawn}`, slot = day ? 'day' : 'bg'; if (E[slot + 'Key'] === key) return E[slot];
  const c = E[slot] || document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { alpha: false }); x.imageSmoothingQuality = 'high';
  const im = day ? ART.dawn : ART.night; x.fillStyle = day ? '#6d7a4c' : '#14241f'; x.fillRect(0, 0, w, h); if (im) x.drawImage(im, 0, 0, w, h);
  if (ART.dark && !day) for (const i of v.shut) {
    const p = PLACES[i], bw = Math.round(w * 0.235), bh = Math.round(h * 0.37), X = Math.round((p.x / 100) * w - bw / 2), Y = Math.round((p.y / 100) * h - bh * 0.68), t = document.createElement('canvas'); t.width = bw; t.height = bh; const y = t.getContext('2d');
    y.save(); y.scale(bw / 100, bh / 100); const g = y.createRadialGradient(50, 50, 34, 50, 50, 50); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); y.fillStyle = g; y.fillRect(0, 0, 100, 100); y.restore();
    y.globalCompositeOperation = 'source-in'; y.drawImage(ART.dark, (X / w) * ART.dark.width, (Y / h) * ART.dark.height, (bw / w) * ART.dark.width, (bh / h) * ART.dark.height, 0, 0, bw, bh); x.drawImage(t, X, Y);
  }
  E[slot] = c; E[slot + 'Key'] = key; return c;
}
// Where the k-th of n people stands at a place, in picture units: rows of up to four, the back row half a step over.
export function slot(k, n) {
  const row = n <= 4 ? n : Math.ceil(n / Math.ceil(n / 4)), r = Math.floor(k / row), inRow = Math.min(row, n - r * row), rows = Math.ceil(n / row), gap = [0, 0, 6.6, 6.2, 5.7][inRow] || 5.7;
  return [(k % row - (inRow - 1) / 2) * gap + (r % 2 ? 1.6 : 0), (r - (rows - 1) / 2) * 6.4];
}
function standing(floor, at) { const by = {}; floor.forEach(f => (by[at(f)] ||= []).push(f.pid)); const out = {}; for (const [i, l] of Object.entries(by)) l.forEach((pid, k) => { const [dx, dy] = slot(k, l.length); out[pid] = [PLACES[i].x + dx, PLACES[i].y + dy]; }); return out; }

function frame(t) {
  E.raf = 0; const v = E.v;
  if (!E.cv?.isConnected || !v || v.phase === 'over') return;
  E.raf = requestAnimationFrame(frame);
  const lite = document.body.classList.contains('lite'), cv = E.cv, box = cv.parentElement, dpr = Math.min(window.devicePixelRatio || 1, 1.5, (lite ? 800 : 1100) / Math.max(1, box.clientWidth)), w = Math.round(box.clientWidth * dpr), h = Math.round(box.clientHeight * dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = box.clientWidth + 'px'; cv.style.height = box.clientHeight + 'px'; }
  // Only gentle bobbing outside the moves, so every other frame is plenty there.
  const el = Math.max(0, t - E.t0), size = w + 'x' + h; if (v.phase !== 'go' && el > 2600 && E.size === size && t - (E.drew || 0) < 30) return;
  E.drew = t; E.size = size;
  const x = E.ctx, ts = t / 1000, G = v.phase === 'go' ? v.go : null, PX = q => (q / 100) * w, PY = q => (q / 100) * h, once = (id, f) => { if (!E.done.has(id)) { E.done.add(id); f(); } };
  const REVEAL = v.rd === 1 ? 2600 : 1900, TOP = h * 0.14, crowd = v.floor.length > 8, F = Math.round(h * (crowd ? 0.17 : 0.19)), np = Math.round(h * (crowd ? 0.03 : 0.034)), big = Math.round(h * 0.06);

  if (G) {
    if (el >= WALK.lead) once('off', () => snd('noise-wetsteps'));
    G.bites.forEach((b, i) => { if (el >= b.t) once('b' + b.t, () => { E.shake = 1; snd(CHOMP[(v.n + i) % CHOMP.length]); setTimeout(() => snd(YELP[(v.n * 3 + i) % YELP.length]), 170); }); });
    if (el >= WALK.lead + WALK.walk && Object.keys(G.got).length) once('crate', () => snd('coins'));
    if (el >= G.ms) once('end', () => snd(G.bites.length ? 'groan' : 'safe'));
  } else if (v.phase === 'site' && el >= REVEAL) once('turn', () => { E.shake = 1; snd('noise-spooky'); });
  E.shake *= 0.86; const sh = E.shake > 0.03 ? E.shake * h * 0.008 : 0;
  x.setTransform(1, 0, 0, 1, sh ? Math.sin(t * 0.09) * sh : 0, sh ? Math.cos(t * 0.11) * sh : 0);
  x.drawImage(townPic(v, w, h, false), 0, 0);
  if (v.phase === 'dawn' && v.end.sun) { const q = soft(clamp(el / 2200)); if (q >= 1) x.drawImage(townPic(v, w, h, true), 0, 0); else if (q > 0) { x.globalAlpha = q; x.drawImage(townPic(v, w, h, true), 0, 0); x.globalAlpha = 1; } }

  // Who is where. During the move everyone walks from their spot in one crowd to their spot in the next.
  const from = standing(v.floor, f => f.at), to = G ? standing(v.floor, f => G.mv[f.pid]?.[1] ?? f.at) : from, bite = {}, stop = {};
  if (G) for (const b of G.bites) { bite[b.pid] = b.t; if (b.street) for (const p of [b.pid, ...b.by]) stop[p] = Math.max(stop[p] || 0, b.t + 450); }
  const pub = v.floor.map((f, k) => {
    const a = faceFor(f.pid), [ax, ay] = from[f.pid]; let X = ax, Y = ay, going = false, left = ax > 50, sick = !!f.z, since = 1e9;
    if (G) {
      const [p, q] = G.mv[f.pid] || [f.at, f.at], [bx, by] = to[f.pid], half = WALK.walk / 2, T = el - WALK.lead; let g;
      if (stop[f.pid]) { const go2 = stop[f.pid] - WALK.lead; g = T < half ? (clamp(T / half) * 0.94) / 2 : T < go2 ? 0.47 : 0.47 + 0.53 * clamp((T - go2) / half); going = T > 0 && (T < half || (T >= go2 && g < 1)); }
      else { g = soft(clamp(T / WALK.walk)); going = T > 0 && T < WALK.walk; }
      const [cx, cy] = along(p, q, g), A = PLACES[p], B = PLACES[q]; X = cx + (ax - A.x) * (1 - g) + (bx - B.x) * g; Y = cy + (ay - A.y) * (1 - g) + (by - B.y) * g;
      if (p !== q) left = B.x < A.x || (B.x === A.x && left); else going = false;
      if (bite[f.pid] !== undefined) { since = el - bite[f.pid]; if (since > 0) sick = true; }
    } else if (v.phase === 'site' && f.z) { since = el - REVEAL; sick = since > 0; }
    return { f, a, k, X: PX(X), Y: PY(Y), going, left, sick, since, r: v.res?.find(q => q.pid === f.pid) };
  }).sort((p, q) => p.Y - q.Y || p.k - q.k);

  // Supplies sit at the right-hand edge of their place until somebody human gets there.
  const taken = G ? new Set(Object.values(G.got)) : new Set(), cs = Math.round(h * 0.085);
  for (const i of v.supplies || []) {
    const q = taken.has(i) ? clamp((el - WALK.lead - WALK.walk) / 350) : 0; if (q >= 1) continue;
    const X = PX(PLACES[i].x), Y = PY(PLACES[i].y) - (G ? 0 : Math.abs(Math.sin(ts * 2.4 + i)) * h * 0.008) - q * h * 0.05; x.globalAlpha = 1 - q;
    if (ART.crate) x.drawImage(fit('crate', ART.crate, 1, cs), Math.round(X - cs / 2), Math.round(Y - cs * 0.62)); if (!G) put(x, tag('+' + PTS.supply, np, '#ffe08a'), X, Y - cs * 0.72); x.globalAlpha = 1;
  }

  const S0 = BODY ? BODY.ground / BODY.frame : 0.83, hs = Math.round((F / FW) * 1.3), marks = [];
  x.fillStyle = '#05080f'; x.globalAlpha = 0.45; for (const p of pub) { x.beginPath(); x.ellipse(p.X, p.Y + F * 0.01, F * 0.19, F * 0.07, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
  x.strokeStyle = '#b9ef4f'; x.lineWidth = Math.max(2, F * 0.022); for (const p of pub) if (p.sick) { x.globalAlpha = 0.28; x.fillStyle = '#9ad445'; x.beginPath(); x.ellipse(p.X, p.Y + F * 0.01, F * 0.25, F * 0.1, 0, 0, 7); x.fill(); x.globalAlpha = 0.9; x.stroke(); } x.globalAlpha = 1;   // a green ring: zombie, from right across the room
  for (const p of pub) {
    const { a, sick, left } = p, sun = v.phase === 'dawn' && (v.end.sun ? !sick : sick), yay = (p.r && !!p.r.bit.length) || (sun && el > 700), step = Math.floor(ts * (sick ? 5 : 9) + p.k) % 2;
    const pose = (sick ? 'z' : '') + (yay ? 'cheer' : p.going ? (step ? 'walka' : 'walkb') : 'idle'), S = sheet(a.color || '#ffd84a', F), pi = BODY ? Math.max(0, BODY.poses.indexOf(pose)) : 0;
    const by = p.going ? Math.abs(Math.sin(ts * (sick ? 7 : 13) + a.bob)) * 0.05 : yay ? Math.abs(Math.sin(ts * 7 + a.bob)) * 0.1 : Math.abs(Math.sin(ts * (sick ? 1.5 : 2.2) + a.bob)) * 0.02, sx = left ? -1 : 1, Y = p.Y - by * F;
    let hx = p.X, hy = Y - F * 0.55;
    if (S) {
      const hd = BODY.head[pi], k = F / BODY.frame; hx = p.X + (hd[0] - BODY.frame / 2) * k * sx; hy = Y + (hd[1] - BODY.ground) * k;
      if (left) { x.save(); x.translate(Math.round(p.X), 0); x.scale(-1, 1); x.drawImage(S, pi * F, 0, F, F, -F / 2, Math.round(Y - S0 * F), F, F); x.restore(); } else x.drawImage(S, pi * F, 0, F, F, Math.round(p.X - F / 2), Math.round(Y - S0 * F), F, F);
    }
    const tip = sick ? (0.16 + Math.sin(ts * 1.6 + a.bob) * 0.08) * sx : 0, hp = Math.round(hs * 1.02), face = sick ? a.sick : a.face; x.save(); x.translate(hx, hy); if (tip) x.rotate(tip);
    if (face) x.drawImage(fit(a.pid + '.' + a.rev + (sick ? 'z' : ''), face, 1, hs), -hs / 2, -hs / 2);
    if (ART.hats) { const im = fit('hats', ART.hats, 3, hp); if (left) x.scale(-1, 1); x.drawImage(im, (a.i % 3) * hp, 0, hp, hp, -hp / 2, Math.round(-hs * 0.44 - hp * 0.6), hp, hp); } x.restore();
    if (p.since > -120 && p.since < 700) { const q = clamp((p.since + 120) / 820), z = F * (0.5 + 0.9 * ease(q)); if (ART.puff) { x.globalAlpha = 1 - q ** 3; x.drawImage(ART.puff, p.X - z / 2, p.Y - F * 0.42 - z / 2, z, z); x.globalAlpha = 1; } }
    marks.push({ p, up: hy - hs * 0.75 });
  }
  // Names, ticks, points and the big words, over everybody.
  const said = [], names = [], yell = [];
  for (const { p, up } of marks) {
    const nm = tag(short(p.f.name, crowd ? 8 : 10), np, p.sick ? '#b9ef6b' : '#fff'); let ny = p.Y + np * 0.95; while (names.some(q => Math.abs(q[0] - p.X) < (q[2] + nm.width) / 2.3 && Math.abs(q[1] - ny) < np * 0.95)) ny += np * 0.5;
    if (!G || !p.going) { names.push([p.X, ny, nm.width]); put(x, nm, p.X, ny); }
    const got = p.r?.got || (v.phase === 'dawn' && v.end.who.includes(p.f.name) ? PTS.dawn : 0);
    if (got) { const q = ease(clamp((el - 200 - (v.phase === 'dawn' ? 900 : 0)) / 350)); if (!q) continue; let py = up - big * 0.3; while (said.some(a => Math.abs(a[0] - p.X) < big * 2 && Math.abs(a[1] - py) < big * 0.85)) py -= big * 0.3; said.push([p.X, py]); const tg = tag('+' + got, big, p.sick ? '#b9ef6b' : '#ffe08a'); put(x, tg, Math.max(tg.width / 2, Math.min(w - tg.width / 2, p.X)), Math.max(TOP, py), 0.4 + 0.6 * q); }
    else if (v.phase === 'pick' && p.f.in) put(x, tag('✓', Math.round(big * 0.85), '#7bf08a'), p.X, up);
    if (G && p.since > 0 && p.since < 1000 && G.bites.some(b => b.pid === p.f.pid)) { const c = tag('CHOMP!', Math.round(h * 0.058), '#c6f06a'); let cy = up; while (yell.some(a => Math.abs(a[0] - p.X) < c.width * 0.9 && Math.abs(a[1] - cy) < c.height * 0.75)) cy -= c.height * 0.3; yell.push([p.X, cy]); put(x, c, p.X, Math.max(TOP, cy - (p.since / 1000) * h * 0.03), 0.6 + 0.4 * ease(clamp(p.since / 200)), 1 - (p.since / 1000) ** 3); }
  }
}

// ---------- the phone ----------
// The same town as a little map. Lit places are the ones you can get to; tap one, then lock it in.
const PH = { key: '', v: null, to: null, send: null };
const ROW = { 31: 15, 61: 49, 90: 83 }, spotAt = i => [PLACES[i].x, ROW[PLACES[i].y]];
export function renderPhone(v, el, send) {
  PH.send = send; PH.v = v;
  if (v.phase === 'spectate') { el.innerHTML = '<h2>🌙 Watch the town</h2><p class="say">You are watching this game.</p>'; return; }
  let h = `<p class="kidscore gtscore">⭐ ${v.score}<small>${v.phase === 'over' ? 'Groan Town' : `Night ${v.rd} of ${v.of}${v.phase === 'site' || v.phase === 'dawn' ? '' : ` · ${clockAt(v.hour)}`}`}</small></p>`;
  if (v.phase === 'site') h += v.first ? `<div class="huntbig gtz">🧟<b>You're the zombie!</b></div><p class="say center">${v.who.length ? `You and ${esc(nameList(v.who))} hunt together. ` : ''}Get to the same place as somebody to bite them. A bite is worth ${PTS.bite}.</p>` : `<div class="huntbig ready">🌙<b>You're at ${esc(v.place)}</b></div><p class="say center">Keep away from ${esc(nameList(v.who))}. If you end up in the same place, or meet on the street, you're a zombie too.</p>`;
  else if (v.phase === 'pick') h += `<p class="say center gtsay" id="gtsay"></p><div class="gtmap${v.z ? ' z' : ''}" id="gtmap" data-grow data-key="${esc(v.key)}" role="group" aria-label="The town"></div><div class="row gtrow" id="gtrow"></div>`;
  else if (v.phase === 'go') h += `<div class="huntbig">📺<b>Everybody moves!</b></div><p class="say center">Watch the TV.</p>`;
  else if (v.phase === 'result') h += resultCard(v);
  else if (v.phase === 'dawn') h += payCard(v.key + 'd', v.sun ? (v.mine ? 'You saw the sunrise!' : 'The sun came up.') : v.mine ? 'You lasted longest!' : 'The whole town is groaning.', v.got, v.mine, v.sun ? (v.mine ? 'Still human.' : 'The zombies missed a few.') : v.mine ? 'Bitten in the end, though.' : 'Everybody got bitten.');
  else if (v.phase === 'over') h += `<h2 class="${v.place === 1 ? 'win' : ''}">${v.place === 1 ? (v.tied ? '🏆 Tied for first!' : '🏆 You won!') : '🌅 Good morning!'}</h2>${v.place === 1 ? '' : `<p class="say">${esc(v.winLine)}</p>`}<p class="say center">You stayed human for ${v.stat?.hours || 0} hour${v.stat?.hours === 1 ? '' : 's'} and bit ${v.stat?.bites || 0} ${v.stat?.bites === 1 ? 'person' : 'people'}.</p>`;
  el.innerHTML = h;
  if (v.phase !== 'pick') return;
  if (PH.key !== v.key) { PH.key = v.key; PH.to = null; }
  if (v.lock) PH.to = v.to; drawMap(el);
}
export function patchPhone(v, panel, send) {
  if (v.phase !== 'pick' || panel.querySelector('#gtmap')?.dataset.key !== v.key) return false;
  PH.send = send; PH.v = v; if (v.lock) PH.to = v.to; drawMap(panel); return true;
}
function resultCard(v) {
  if (v.was) return v.bit.length ? payCard(v.key, `You bit ${nameList(v.bit)}!`, v.got, true, v.got < PTS.bite * v.bit.length ? 'Shared with the zombies who were there.' : '') : payCard(v.key, 'Nobody to bite', 0, false, `You went to ${v.place}. No luck this hour.`);
  if (v.by.length) return payCard(v.key, `${nameList(v.by)} bit you!`, 0, false, `${v.street ? 'You met on the street. ' : ''}You're a zombie now. Go get the others.`);
  return payCard(v.key, `Safe at ${v.place}`, v.got, true, v.crate ? 'And you got the supplies.' : 'Still human.');
}
const faceImg = (f, v) => { const c = (v._cast || {})[f.pid] || [], n = String(c[0] || ''); return `<i class="${f.z ? 'z' : ''}${f.pid === v.me ? ' me' : ''}" style="--pc:${esc(c[1] || '#8fa3c8')}">${n[0] === '~' ? `<img src="${avatarUrl(+n.slice(1))}" alt="">` : esc([...f.name][0].toUpperCase())}</i>`; };
function drawMap(el) {
  const v = PH.v, map = el.querySelector('#gtmap'), row = el.querySelector('#gtrow'), say = el.querySelector('#gtsay'); if (!map) return;
  const N = links(v.shut), me = v.floor.find(f => f.pid === v.me); if (!me) return;
  const can = N[me.at], line = ([a, b], c) => { const [x1, y1] = spotAt(a), [x2, y2] = spotAt(b); return `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; };
  const open = STREETS.filter(([a, b]) => N[a].includes(b)), mine = open.filter(e => e.includes(me.at)), on = PH.to !== null && PH.to !== me.at ? [[me.at, PH.to]] : [];
  let h = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${open.map(e => line(e, 'st')).join('')}${mine.map(e => line(e, 'near')).join('')}${on.map(e => line(e, 'on')).join('')}</svg>`;
  PLACES.forEach((p, i) => {
    const [X, Y] = spotAt(i); if (!N[i].length) { h += `<span class="gtshut" style="left:${X}%;top:${Y}%" aria-hidden="true">✕</span>`; return; }
    const who = v.floor.filter(f => f.at === i), go = can.includes(i), zs = who.filter(f => f.z).length, hs = who.length - zs, crate = v.supplies.includes(i), label = `${p.name}${i === me.at ? ', you are here' : ''}${zs ? `, ${zs} zombie${zs > 1 ? 's' : ''}` : ''}${hs ? `, ${hs} human` : ''}${crate ? ', supplies' : ''}`;
    h += `<button type="button" class="gtspot${go ? ' go' : ''}${PH.to === i ? ' on' : ''}${zs ? ' bad' : ''}" style="left:${X}%;top:${Y}%" data-to="${i}" aria-label="${esc(label)}" aria-pressed="${PH.to === i}" ${go && !v.lock ? '' : 'disabled'}><span class="pic" style="background-position:${(i / (PLACES.length - 1)) * 100}% 0"></span>${crate ? `<em>+${PTS.supply}</em>` : ''}<span class="who">${who.sort((a, b) => (b.pid === v.me) - (a.pid === v.me)).slice(0, who.length > 4 ? 3 : 4).map(f => faceImg(f, v)).join('')}${who.length > 4 ? `<b>+${who.length - 3}</b>` : ''}</span><small>${i === me.at ? 'You: ' : ''}${esc(p.short || p.name)}</small></button>`;
  });
  if (map.dataset.h !== h) { map.innerHTML = h; map.dataset.h = h; map.querySelectorAll('.gtspot:not([disabled])').forEach(b => (b.onclick = () => { PH.to = +b.dataset.to; PH.send({ type: 'move', n: PH.v.n, to: PH.to }); drawMap(el); })); }
  const stay = PH.to === me.at, r = v.lock ? '<button class="btn ghost" data-gt="undo">Change it</button>' : `<button class="btn" data-gt="lock" ${PH.to === null ? 'disabled' : ''}>${PH.to === null ? 'Tap a lit place' : stay ? 'Stay put' : `Go to ${esc(THE(PH.to))}`}</button>`;
  if (row.dataset.h !== r) { row.dataset.h = r; row.innerHTML = r; row.querySelector('button').onclick = e => (e.currentTarget.dataset.gt === 'undo' ? PH.send({ type: 'undo', n: PH.v.n }) : PH.to !== null && PH.send({ type: 'move', n: PH.v.n, to: PH.to, lock: 1 })); }
  const t = v.lock ? (stay ? 'Staying put. Fingers crossed.' : `Going to ${THE(PH.to)}!`) : v.z ? 'Go where somebody human will be.' : 'Keep away from the green faces.'; if (say.textContent !== t) say.textContent = t;
}

// A latecomer turns up as far from the zombies as they can get.
export function addPlayer(s, p) {
  if (s.players.some(q => q.pid === p.pid)) return;
  const N = links(s.shut), up = PLACES.map((_, i) => i).filter(i => N[i].length), Z = s.players.filter(q => s.z[q.pid]).map(q => s.at[q.pid]), far = i => Math.min(...Z.map(z => (z === i ? 0 : N[z].includes(i) ? 1 : 2)));
  s.players.push({ pid: p.pid, name: p.name }); s.scores[p.pid] = 0; s.stat[p.pid] = stat0(); s.at[p.pid] = up.sort((a, b) => far(b) - far(a))[0];
  if (s.phase === 'dawn') s.z[p.pid] = 1;     // the night is already over: they start fresh with the next one
  if (s.res) s.res.push({ pid: p.pid, z: false, got: 0, bit: [], by: [], crate: false, at: s.at[p.pid] });
}

// The highlight reel (js/reel.js): the hour one zombie bit the most people, and the night only one or two saw the sunrise.
export function reelPicks(s) {
  const all = s.reel || [], bite = all.filter(x => x.kind === 'bite').sort((a, b) => b.got.length - a.got.length)[0], sun = all.filter(x => x.kind === 'sun').sort((a, b) => a.by.length - b.by.length)[0];
  return [bite, sun].filter(Boolean);
}
export function reel(s) {
  const N = l => l.map(p => nameOf(s, p));
  return reelPicks(s).map(x => x.kind === 'bite'
    ? quote({ kick: 'The biggest bite of the game', ask: `Night ${x.rd + 1}, ${clockAt(x.hour)}`, text: `${x.got.length} at once!`, by: N([x.by]), byLine: 'Bitten by', crowd: N(x.got), mood: 'wow', tone: 'groan', end: 'laugh' })
    : quote({ kick: x.by.length === 1 ? 'The only one left' : 'The last two left', ask: `Night ${x.rd + 1}, sunrise`, text: 'Made it to morning!', by: N(x.by), byLine: '', crowd: N(x.got), mood: 'wow', foot: `${x.got.length} zombies, and not one of them got there`, tone: 'true', end: 'cheer' }));
}
