// Game review simulator (Tom, 19 Dec: "a comprehensive internal review ... each game as multiple skill level players").
// Plays every game many times with no browser: the real game code, a fake clock, and four kinds of player.
//   regular   plays like today's bots (botAct), thinking 2–8 s like the TV's bots, always beating the clock
//   newcomer  slow (5–16 s), sometimes misses the clock, now and then does nothing on a screen
//   sharp     quick (1.5–4 s); when it has a real choice, tries each option ahead in a copy of the game and keeps the
//             one that ends best for it. It peeks at the whole game while looking ahead, so read its edge as an upper
//             bound on how much choices matter (in hidden-role games it is cheating).
//   chaos     taps at once, sends junk and repeated moves, and drops off for 45 s mid-game
// The clock and host follow js/tv.js: title cards push the clock back 2.6 s, Next comes by itself 6.5 s after a step
// settles (later for the game's minAt), hold steps wait for a press (counted as "host presses"). Narration follows the
// recorded clips: each line starts after its cue's wait, a new line cuts the one playing, and a line still playing
// when its screen has gone is an overrun.
//   node tools/gamesim.mjs <outdir> [ids...]     env: RUNS=24 MIX=16 REPLAY=10 DUR=<durations.txt> SIZES=min,5,max
// Writes <outdir>/<id>.json and <outdir>/summary.json. No server, no browser. Clip lengths: a file of "<clipId> <secs>"
// lines (ffprobe over audio/voice); without it lengths are estimated from file size.
import fs from 'node:fs';
import path from 'node:path';
import { GAMES } from '../js/games/index.js';
import { loadBots, botView } from '../js/games/bot-brain.js';
import { sentences, clipId, voiceFor, rec } from '../js/recorded.js';

await loadBots();
const out = process.argv[2] || '/tmp/gamesim';
let ids = process.argv.slice(3); if (!ids.length) ids = Object.keys(GAMES);
const RUNS = +process.env.RUNS || 24, MIX = +process.env.MIX || 16, REPLAY = +process.env.REPLAY || 10;
const SIZES = (process.env.SIZES || 'min,5,max').split(',');
const CAP_MS = 90 * 60000, DT = 250;
// Some games read Date.now() directly (cue waits, setup clocks), so the whole run lives on the fake clock.
const realNow = Date.now.bind(Date); let simNow = null; Date.now = () => simNow ?? realNow();
fs.mkdirSync(out, { recursive: true });
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const man = JSON.parse(fs.readFileSync(path.join(root, 'audio/manifest.json'), 'utf8'));
rec.have = new Set(man.have || []);
const DUR = new Map();
if (process.env.DUR && fs.existsSync(process.env.DUR)) for (const l of fs.readFileSync(process.env.DUR, 'utf8').split('\n')) { const [k, v] = l.trim().split(/\s+/); if (k && +v) DUR.set(k, +v * 1000); }
const clipMs = id => { if (DUR.has(id)) return DUR.get(id); try { const b = fs.statSync(path.join(root, 'audio/voice', id + '.mp3')).size; const ms = b * 8 / 97.8; DUR.set(id, ms); return ms; } catch { return 0; } };
const HOLD = /turn|ready|brief|setup|choose|talk|day|discuss|pass|lobby|roles/i;
const NAMES = ['Ava', 'Ben', 'Cleo', 'Dax', 'Eli', 'Fay', 'Gus', 'Hana', 'Ivo', 'Jo', 'Kit', 'Lu', 'Max', 'Nia', 'Oz', 'Pip', 'Quin', 'Rey', 'Sol', 'Tam'];

// js/tv.js shiftTimes: every clock in the state moves back.
function shiftAll(x, ms) { if (!x || typeof x !== 'object') return; for (const k of Object.keys(x)) { if (typeof x[k] === 'number' && x[k] > 1e12 && x[k] < 1e13) x[k] += ms; else if (typeof x[k] === 'object') shiftAll(x[k], ms); } }
function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clone = s => { try { return structuredClone(s); } catch { return JSON.parse(JSON.stringify(s)); } };
const keyOf = s => [s.phase, s.round, s.n, s.step, s.turn, s.idx, s.q, s.m, s.i, s.k].join('|');

function standings(G, s, t) {
  let sc; try { sc = G.tvView(s, t).scores; } catch { return null; }
  if (!Array.isArray(sc) || !sc.length || !sc[0]?.name) return null;
  const rows = sc.map(p => { const k = ['score', 'chips', 'hearts', 'books', 'pts', 'points'].find(x => typeof p[x] === 'number'); return { name: p.name, score: k ? p[k] : 0 }; });
  return rows;
}
// Best first. Hearts (and any game listing lowest first) keeps its own order on the end screen.
function ranked(G, rows) { if (!rows) return null; const low = G.meta.id === 'hearts'; return [...rows].sort((a, b) => low ? a.score - b.score : b.score - a.score); }

// One game. players: [{ pid, name, kind }]. Returns measurements.
function playOne(G, id, players, opts = {}) {
  const rnd = prng(opts.seed || 1), voice = voiceFor(id);
  rec.names = players.map(p => p.name);
  const r = { len: 0, over: false, errs: [], hostNext: 0, phases: {}, lines: 0, silent: [], cut: [], over_: [], quiet: 0, wait: {}, snaps: [], content: new Set(), junkErr: 0, junkSent: 0, missed: 0, firstAct: null };
  let s; try { s = G.setup(players.map(({ pid, name }) => ({ pid, name })), rnd, opts.prev || null, opts.opts || {}); } catch (e) { r.errs.push('setup: ' + e.message); return r; }
  simNow = null; let t = Date.now(); const t0 = t; simNow = t;   // setup() stamps clocks with the real time, so the fake clock starts there
  const wait = {}, gone = {}, lastAct = {}, idleRun = {}, idleMax = {}, idleTot = {};
  for (const p of players) { idleRun[p.pid] = 0; idleMax[p.pid] = 0; idleTot[p.pid] = 0; }
  const chaosDrop = players.find(p => p.kind === 'chaos') ? { at: t + 60000 + rnd() * 120000, until: 0 } : null;
  let key = '', annKey = '', annAt = t, keyAt = t, autoAt = 0, holdSince = 0, lastEv = null, speaking = null, lastChange = t, phaseKey = '';
  const safe = (f, tag) => { try { return f(); } catch (e) { if (r.errs.length < 8) r.errs.push(tag + ': ' + String(e.message).slice(0, 140)); return undefined; } };
  const startLine = (text, at, low, kindTag) => {
    if (!text || typeof text !== 'string') return;
    const sents = sentences(text, rec.names).filter(x => !x.includes('{name}'));
    const ids = sents.map(x => clipId(voice, x)), have = ids.map(i => rec.have.has(i));
    sents.forEach((x, i) => { if (!have[i] && r.silent.length < 400) r.silent.push(x); });
    const ms = ids.reduce((a, i, k) => a + (have[k] ? clipMs(i) + 120 : 0), 0);
    if (!ms) return;
    if (low) { if (speaking && speaking.end > at) return; }
    else if (speaking && speaking.keep && speaking.end > at && at - speaking.start < 14000) at = speaking.end + 300;   // the opener finishes first (js/ui.js say keep)
    else if (speaking && speaking.end > at + 400) r.cut.push({ text: speaking.text.slice(0, 90), lost: Math.round(speaking.end - at), by: text.slice(0, 50), phase: speaking.phase, cause: t - lastActT < 3000 ? 'players' : 'clock' });
    speaking = { text, start: at, end: at + ms, phase: s.phase, key: annKey, ms, overNoted: false, keep: !r.lines++ };
  };
  let guard = 0, cause = 'start', lastActT = -1e9, openHold = null;
  const by = (f, c) => { const b = keyOf(s); f(); if (keyOf(s) !== b) cause = c; };
  while (s.phase !== 'over' && t - t0 < CAP_MS && guard++ < 1e6) {
    simNow = t;
    // A new step: title card, narration, the TV's own Next count.
    const k = keyOf(s), ak = s.phase + '|' + s.round;   // the TV announces (cue, narration) on a new phase or round only
    if (k !== key) { key = k; keyAt = t; autoAt = 0; holdSince = 0; lastChange = t;
        const tv = safe(() => G.tvView(s, t), 'tvView');
      if (tv) for (const f of ['prompt', 'q', 'question', 'clue', 'word', 'topic', 'category', 'fact', 'statement', 'title', 'card', 'pic']) { const v = tv[f]; if (typeof v === 'string' && v.length > 3 && !rec.names.some(n => v.includes(n))) r.content.add(v); else if (v && typeof v === 'object' && typeof v.text === 'string') r.content.add(v.text); }
    }
    if (ak !== annKey) {
      if (speaking && !speaking.overNoted && speaking.end > t + 400 && speaking.key === annKey) { speaking.overNoted = true; r.over_.push({ text: speaking.text.slice(0, 90), past: Math.round(speaking.end - t), phase: speaking.phase, cause: t - lastActT < 3000 ? 'players' : 'clock' }); }
      if (phaseKey) { const ph = r.phases[phaseKey] || (r.phases[phaseKey] = { n: 0, ms: 0 }); ph.n++; ph.ms += t - annAt; }
      annKey = ak; annAt = t; phaseKey = s.phase;
      const c = safe(() => G.cue?.(s), 'cue') || null;
      if (c?.title && s.deadline > t) s.deadline += 2600;
      if (c?.listen && s.deadline > t) s.deadline += c.listen;   // the clock waits for the line (js/tv.js announce)
      const firstLine = openHold === null;
      startLine(safe(() => G.narration(s), 'narration'), t + Math.max(150, c?.wait || 0, +c?.sayAt || 0), !!c?.waitTurn);
      // Listen first (js/tv.js openHold): on the first screen taps and the clock wait until the opener is done (25 s at most), then a short countdown.
      if (firstLine) openHold = !r.lines ? false : { at: t, until: Math.min(t0 + 25000, Math.max(speaking.end, t + (c?.wait || 0) + 1500)) + 900 };
      r.snaps.push({ t: t - t0, rows: ranked(G, standings(G, s, t)) });
    }
    if (openHold) { if (t < openHold.until) { t += DT; continue; } shiftAll(s, t - openHold.at); openHold = false; }
    const ce = safe(() => G.cueEvent?.(s, t), 'cueEvent');
    if (ce && ce.id != null && ce.id !== lastEv) { lastEv = ce.id; if (ce.say) startLine(ce.say, t + (ce.delay || 0), !!ce.low, 'event'); }
    // Players.
    let anyWants = false, anyActed = false;
    const views = {};
    for (const p of players) {
      if (chaosDrop && p.kind === 'chaos' && t >= chaosDrop.at && !chaosDrop.until) chaosDrop.until = t + 45000;
      const away = chaosDrop && p.kind === 'chaos' && chaosDrop.until && t < chaosDrop.until;
      const v = safe(() => botView(G, s, p.pid, t), 'phoneView'); views[p.pid] = v;
      let a = v ? safe(() => G.botAct?.(v, rnd), 'botAct') : null;
      if (a) anyWants = true;
      const wk = s.phase + '|' + s.round + '|' + k;
      if (!a || away) { if (wait[p.pid] && wait[p.pid].key !== wk) delete wait[p.pid]; continue; }
      if (a._now) { const { _now, ...act } = a; by(() => safe(() => G.act(s, p.pid, act, t, rnd), 'act'), 'players'); anyActed = true; r.firstAct ??= t - t0; continue; }
      if (!wait[p.pid] || wait[p.pid].key !== wk) {
        const dl = s.deadline > t ? s.deadline : 0;
        let at;
        if (p.kind === 'newcomer') { at = t + 5000 + rnd() * 11000; if (rnd() < 0.1) at = Infinity; }
        else if (p.kind === 'sharp') at = t + 1500 + rnd() * 2500;
        else if (p.kind === 'chaos') at = t + 400 + rnd() * 1000;
        else { at = t + 2000 + rnd() * 6000 + (typeof a.text === 'string' ? a.text.length * 120 : 0); if (dl) at = Math.max(t, Math.min(at, dl - 1500 - rnd() * 1000)); }
        wait[p.pid] = { key: wk, at };
      }
      if (t >= wait[p.pid].at) {
        if (p.kind === 'sharp') a = choose(G, s, p.pid, v, t, rnd, players) || a;
        const before = keyOf(s);
        by(() => safe(() => G.act(s, p.pid, a, t, rnd), 'act'), 'players'); anyActed = true; r.firstAct ??= t - t0; lastAct[p.pid] = a;
        delete wait[p.pid];
        if (p.kind === 'chaos') { // junk: the same move again, a move with nonsense in it, someone else's move
          for (const junk of [a, { ...a, pick: 'nobody', text: '', i: 999, m: -1 }, { type: 'vote', pick: players[0].pid }, { type: 'zzz' }, null]) {
            r.junkSent++; try { G.act(s, p.pid, junk, t, rnd); } catch (e) { r.junkErr++; if (r.errs.length < 8) r.errs.push('junk ' + JSON.stringify(junk)?.slice(0, 40) + ': ' + String(e.message).slice(0, 100)); }
          }
        }
        if (before !== keyOf(s)) break;
      } else if (s.deadline && s.deadline <= t + DT && wait[p.pid].at > s.deadline) r.missed++;
    }
    // Who has nothing to do while someone else does.
    if (anyWants) for (const p of players) { const has = views[p.pid] && safe(() => G.botAct?.(views[p.pid], () => 0.5), 'botAct'); if (!has) { idleRun[p.pid] += DT; idleTot[p.pid] += DT; idleMax[p.pid] = Math.max(idleMax[p.pid], idleRun[p.pid]); } else idleRun[p.pid] = 0; }
    else for (const p of players) idleRun[p.pid] = 0;
    if (anyActed) { lastChange = t; lastActT = t; }
    by(() => safe(() => G.tick(s, t, rnd), 'tick'), 'clock');
    if (keyOf(s) !== key) { t += DT; continue; }
    // The TV's own Next (autoNext): not while a clock runs, someone still has a move, or on a hold step.
    const holdStep = G.meta.hold ? G.meta.hold.includes(s.phase) : HOLD.test(s.phase);
    if (!(s.deadline > t) && !anyWants && s.phase !== 'over') {
      if (holdStep) { holdSince ||= t; if (t - holdSince > 8000) { by(() => safe(() => G.hostAct?.(s, 'next', t, rnd), 'hostAct'), 'host'); r.hostNext++; holdSince = 0; } }
      else {
        if (!autoAt) autoAt = t + 6500;
        if (typeof s.minAt === 'number') autoAt = Math.max(autoAt, s.minAt + 500);
        if (speaking && speaking.key === annKey) autoAt = Math.max(autoAt, Math.min(speaking.end, t + 4000));
        if (t >= autoAt) { by(() => safe(() => G.hostAct?.(s, 'next', t, rnd), 'hostAct'), 'host'); autoAt = 0; }
      }
    }
    if (t - lastChange > 40000) { by(() => safe(() => G.hostAct?.(s, 'next', t, rnd), 'hostAct'), 'host'); r.hostNext++; lastChange = t; r.stuckNudge = (r.stuckNudge || 0) + 1; }
    const quietFor = t - Math.max(lastChange, keyAt, speaking?.end || 0);
    if (quietFor > r.quiet) r.quiet = quietFor;
    t += DT;
  }
  if (phaseKey) { const ph = r.phases[phaseKey] || (r.phases[phaseKey] = { n: 0, ms: 0 }); ph.n++; ph.ms += t - annAt; }
  simNow = null; r.over = s.phase === 'over'; r.len = t - t0;
  r.final = ranked(G, standings(G, s, t));
  r.state = s;
  for (const p of players) r.wait[p.pid] = { max: idleMax[p.pid], share: idleTot[p.pid] / Math.max(1, r.len) };
  return r;
}

// Sharp: the distinct moves botAct offers, each tried ahead in copies of the game; the best average finish wins.
function choose(G, s, pid, v, t, rnd, players) {
  const cands = new Map();
  for (let i = 0; i < 6; i++) { const a = (() => { try { return G.botAct(v, prng(i * 7919 + 13)); } catch { return null; } })(); if (a) { const k = JSON.stringify(a); if (!cands.has(k)) cands.set(k, a); } }
  if (cands.size < 2) return null;
  choose.real = (choose.real || 0) + 1;
  let best = null, bestV = -Infinity;
  for (const a of cands.values()) {
    let tot = 0;
    for (let rr = 0; rr < 2; rr++) {
      const c = clone(s), rr2 = prng(rr * 31 + 7); let tt = t;
      try { G.act(c, pid, a, tt, rr2); } catch { continue; }
      let g = 0, last = '', stuck = 0;
      while (c.phase !== 'over' && g++ < 250) {
        for (const p of players) { try { const b = G.botAct?.(G.phoneView(c, p.pid, tt), rr2); if (b) { const { _now, ...x } = b; G.act(c, p.pid, x, tt, rr2); } } catch {} }
        tt += 1500; simNow = tt; try { G.tick(c, tt, rr2); } catch {}
        const kk = keyOf(c); if (kk === last) { if (++stuck > 6) { try { G.hostAct?.(c, 'next', tt, rr2); } catch {} stuck = 0; } } else { last = kk; stuck = 0; }
      }
      const rows = ranked(G, standings(G, c, tt)); if (!rows) continue;
      const me = players.find(p => p.pid === pid).name, i = rows.findIndex(x => x.name === me);
      const mean = rows.reduce((a2, x) => a2 + x.score, 0) / rows.length, spread = Math.max(1, Math.abs(rows[0].score - rows[rows.length - 1].score));
      tot += (rows.length - i) / rows.length + 0.25 * ((rows[i]?.score || 0) - mean) / spread * (G.meta.id === 'hearts' ? -1 : 1);
    }
    simNow = t;
    if (tot > bestV) { bestV = tot; best = a; }
  }
  return best;
}

const sizeOf = (G, w) => { const { min, max } = G.meta; if (w === 'min') return min; if (w === 'max') return Math.min(max, 12); return Math.max(min, Math.min(max, +w)); };
const pct = (a, b) => (b ? Math.round(100 * a / b) : null);
const med = a => { if (!a.length) return null; const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };

function analyse(G, runs) {
  const done = runs.filter(r => r.over && r.final?.length > 1);
  let halfLead = 0, lastThirdLead = 0, comeback = 0, ties = 0, margins = [], lockN = 0;
  for (const r of done) {
    const win = r.final[0].name, at = f => { const sn = r.snaps.filter(x => x.rows && x.t <= r.len * f).pop(); return sn?.rows; };
    const h = at(0.5), l = at(0.75), e = at(0.25);
    if (h && h[0].score !== h[1]?.score) { lockN++; if (h[0].name === win) halfLead++; if (l && l[0].name === win) lastThirdLead++; }
    if (e && e.length > 2 && e[e.length - 1].name === win && e[0].score !== e[e.length - 1].score) comeback++;
    if (r.final[0].score === r.final[1].score) ties++;
    const top = Math.abs(r.final[0].score) || 1; margins.push(Math.abs(r.final[0].score - r.final[1].score) / top);
  }
  const waits = runs.flatMap(r => Object.values(r.wait));
  const cut = runs.flatMap(r => r.cut), ov = runs.flatMap(r => r.over_);
  const tally = list => { const m = {}; for (const x of list) { const k = x.text.replace(/\b(Ava|Ben|Cleo|Dax|Eli|Fay|Gus|Hana|Ivo|Jo|Kit|Lu|Max|Nia|Oz|Pip|Quin|Rey|Sol|Tam)\b/g, '{name}'); (m[k] ||= { text: k, phase: x.phase, n: 0, ms: [], causes: {}, by: x.by }).n++; m[k].ms.push(x.lost ?? x.past); m[k].causes[x.cause] = (m[k].causes[x.cause] || 0) + 1; } return Object.values(m).sort((a, b) => b.n - a.n).slice(0, 12).map(x => ({ text: x.text, phase: x.phase, times: x.n, medMs: med(x.ms), causes: x.causes, ...(x.by ? { cutBy: x.by } : {}) })); };
  const phases = {}; for (const r of runs) for (const [k, v] of Object.entries(r.phases)) { (phases[k] ||= { n: 0, ms: 0 }); phases[k].n += v.n; phases[k].ms += v.ms; }
  return {
    games: runs.length, finished: done.length, stalled: runs.filter(r => !r.over).length,
    minutes: med(runs.map(r => r.len / 60000)), minutesRange: [Math.min(...runs.map(r => r.len)) / 60000, Math.max(...runs.map(r => r.len)) / 60000].map(x => +x.toFixed(1)),
    hostPressesPerGame: +(runs.reduce((a, r) => a + r.hostNext, 0) / runs.length).toFixed(1),
    stuckNudges: runs.reduce((a, r) => a + (r.stuckNudge || 0), 0),
    halfwayLeaderWins: pct(halfLead, lockN), threeQuarterLeaderWins: pct(lastThirdLead, lockN), lastAtQuarterThenWon: pct(comeback, done.length),
    ties: pct(ties, done.length), medianMarginPct: margins.length ? Math.round(100 * med(margins)) : null,
    longestWaitSec: Math.round(Math.max(0, ...waits.map(w => w.max)) / 1000), medianLongestWaitSec: Math.round((med(waits.map(w => w.max)) || 0) / 1000),
    idleSharePct: Math.round(100 * (med(waits.map(w => w.share)) || 0)),
    quietestSec: Math.round(Math.max(...runs.map(r => r.quiet)) / 1000), firstTapSec: Math.round((med(runs.map(r => r.firstAct ?? 0)) || 0) / 1000),
    linesPerGame: Math.round(runs.reduce((a, r) => a + r.lines, 0) / runs.length),
    cutOffPerGame: +(cut.length / runs.length).toFixed(2), cutOffNotPlayersPerGame: +(cut.filter(x => x.cause !== 'players').length / runs.length).toFixed(2), cutOff: tally(cut),
    overrunPerGame: +(ov.length / runs.length).toFixed(2), overrunNotPlayersPerGame: +(ov.filter(x => x.cause !== 'players').length / runs.length).toFixed(2), overrun: tally(ov),
    silentLines: [...new Set(runs.flatMap(r => r.silent))].slice(0, 40), silentCount: new Set(runs.flatMap(r => r.silent)).size,
    errors: [...new Set(runs.flatMap(r => r.errs))].slice(0, 10), missedClock: runs.reduce((a, r) => a + r.missed, 0),
    phaseSec: Object.fromEntries(Object.entries(phases).map(([k, v]) => [k, +(v.ms / v.n / 1000).toFixed(1)])),
  };
}

const summary = fs.existsSync(path.join(out, 'summary.json')) ? JSON.parse(fs.readFileSync(path.join(out, 'summary.json'), 'utf8')) : {};
for (const id of ids) {
  const G = GAMES[id]; if (!G) { console.log('no game', id); continue; }
  const T = Date.now(), res = { id, name: G.meta.name, min: G.meta.min, max: G.meta.max, sizes: {}, mix: null, replay: null };
  const sizes = [...new Set(SIZES.map(w => sizeOf(G, w)))];
  for (const n of sizes) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) { const ps = NAMES.slice(0, n).map((name, j) => ({ pid: 'bot-' + j, name, kind: 'regular' })); const r = playOne(G, id, ps, { seed: 1000 * n + i }); delete r.state; runs.push(r); }
    res.sizes[n] = analyse(G, runs);
  }
  // A mixed room: one of each kind plus regulars, seats rotated, so each kind's win rate can be compared with a fair share.
  const n = Math.max(G.meta.min, Math.min(G.meta.max, 5));
  if (n >= 2) {
    const kinds = ['sharp', 'newcomer', 'chaos', 'regular', 'regular', 'regular'].slice(0, n), wins = {}, place = {}, seats = {}, errs = new Set(); let done = 0, junk = 0, junkErr = 0; choose.real = 0;
    while (kinds.length < n) kinds.push('regular');
    for (let i = 0; i < MIX; i++) {
      const rot = kinds.map((_, j) => kinds[(j + i) % n]);
      const ps = rot.map((kind, j) => ({ pid: 'bot-' + j, name: NAMES[j], kind }));
      const r = playOne(G, id, ps, { seed: 77 + i }); r.errs.forEach(e => errs.add(e)); junk += r.junkSent; junkErr += r.junkErr;
      if (!r.final?.length) continue; done++;
      ps.forEach(p => { const at = r.final.findIndex(x => x.name === p.name); seats[p.kind] = (seats[p.kind] || 0) + 1; place[p.kind] = (place[p.kind] || 0) + (at < 0 ? n : at + 1); if (at === 0) wins[p.kind] = (wins[p.kind] || 0) + 1; });
    }
    const fair = Math.round(100 / n);
    res.mix = { players: n, games: done, fairSharePct: fair, sharpRealChoicesPerGame: +(choose.real / Math.max(1, MIX)).toFixed(1),
      winPct: Object.fromEntries(Object.keys(seats).map(k => [k, pct(wins[k] || 0, seats[k] * done / MIX * 1) ])),
      avgPlace: Object.fromEntries(Object.keys(seats).map(k => [k, +(place[k] / seats[k]).toFixed(2)])), chaosJunkSent: junk, chaosJunkCrashes: junkErr, errors: [...errs].slice(0, 8) };
    // winPct per kind: wins over games that kind sat in (each kind sits once per game; regulars sit several times)
    for (const k of Object.keys(seats)) res.mix.winPct[k] = pct(wins[k] || 0, seats[k]);
  }
  // Replay: the same TV playing again and again; when does a question, prompt or word come back?
  { const n2 = Math.max(G.meta.min, Math.min(G.meta.max, 5)); let prev = null; const seenIn = new Map(), per = [];
    for (let g = 0; g < REPLAY; g++) { const ps = NAMES.slice(0, n2).map((name, j) => ({ pid: 'bot-' + j, name, kind: 'regular' })); const r = playOne(G, id, ps, { seed: 5000 + g, prev }); prev = r.state; per.push(r.content); for (const c of r.content) { if (!seenIn.has(c)) seenIn.set(c, []); seenIn.get(c).push(g); } }
    const fixed = new Set([...seenIn].filter(([, gs]) => gs.length >= Math.ceil(REPLAY * 0.7)).map(([c]) => c));
    let firstRepeat = null; const earlier = new Set();
    per.forEach((set, g) => { const rep = [...set].filter(c => !fixed.has(c) && earlier.has(c)); if (rep.length && firstRepeat == null) firstRepeat = { game: g + 1, example: rep[0].slice(0, 80), count: rep.length }; for (const c of set) earlier.add(c); });
    res.replay = { games: REPLAY, itemsPerGame: Math.round(per.reduce((a, s2) => a + s2.size, 0) / REPLAY), fixedItems: fixed.size, firstRepeat };
  }
  res.secs = Math.round((Date.now() - T) / 1000);
  fs.writeFileSync(path.join(out, id + '.json'), JSON.stringify(res, null, 1));
  const m = res.sizes[sizes[Math.min(1, sizes.length - 1)]];
  summary[id] = { name: res.name, secs: res.secs, minutes: m?.minutes, stalled: Object.values(res.sizes).reduce((a, x) => a + x.stalled, 0), errors: Object.values(res.sizes).reduce((a, x) => a + x.errors.length, 0), cut: m?.cutOffPerGame, cutClock: m?.cutOffNotPlayersPerGame, overrun: m?.overrunPerGame, overClock: m?.overrunNotPlayersPerGame, silent: m?.silentCount, halfLead: m?.halfwayLeaderWins, wait: m?.medianLongestWaitSec, sharp: res.mix?.winPct?.sharp, newcomer: res.mix?.winPct?.newcomer, fair: res.mix?.fairSharePct, repeat: res.replay.firstRepeat?.game ?? '>' + REPLAY };
  fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify(summary, null, 1));
  console.log(JSON.stringify({ id, ...summary[id] }));
}
