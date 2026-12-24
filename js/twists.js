// Twists: one shared kit of ways to mix up a round in the quiz games, so they look, sound and play the same everywhere.
// The rules, kept short enough to say out loud:
//   ONE twist per player per round. Playing one is final and public: the TV stops the clock and announces it,
//   and it shows on that player's character until the round is over.
//   Double down   stake your round: beat the bar (the game says what that is) and your points double; miss and
//                 you lose a unit.
//   Steal         name a rival: beat the bar this round when they don't, and you take a unit from them.
//                 (19 Dec, Tom: "let's not overcomplicate it". The kit is Double down and Steal; Freeze, Side bet and
//                 Revenge are kept below but off by default: a game has to ask for them in cfg.kinds.)
//   Freeze        name a rival: they sit out the first five seconds of the next round.
//   Side bet      back a rival to top the round: a unit if they do (ties count), half a unit lost if not. A bet
//                 can also be placed after your own answer is in.
//   Double round  now and then a round pays double to everyone (never the first).
//   Revenge       steal from someone who stole from you earlier and the steal takes double.
//   Underdog      just past halfway, whoever is alone in last place gets one more Double down and one more Steal.
// A game calls twInit in setup, twRound when a round opens, twAct for phone actions, twFrozen before taking an answer,
// and twSettle once the round's own points are in s.scores. Steal and Freeze can be switched off (opts.sharp === false),
// and the whole kit with opts.twists === false; then s.tw is never created and every helper does nothing.
// A game can take only some of the kit (cfg.kinds) and leave out double rounds (cfg.doubles === false). DOWN_ONLY is
// the double down on its own, for games where you stake your own answer on the room's vote (8 Dec, C073/C077/C102):
// the game opens the window by calling twRound and passing answered = false, and shuts it with twClose before the
// votes are counted. res[pid].right is whatever the game's bar is (won your matchup, fooled someone…).
// A game that reveals answers one at a time can stake one answer (the phone sends { kind: 'down', on: <the game's id
// for it> }; t.use[pid].on keeps it) and settle each stake as its answer comes up with twSettleOne. cfg.each (ms) then
// tells the TV to announce each outcome that long after it settles, once the game's own reveal beats are done.
import { esc } from './ui.js';

export const TW = { downs: 2, steals: 1, freezes: 1, bets: 2, jams: 1, chance: 0.2, freezeMs: 5000, jamMs: 9000 };   // jamMs counts from the play: about 5 s of TV banner, then about 4 s on the target's phone
export const TW_ICON = { down: '⚡', steal: '🎯', freeze: '🧊', bet: '🎲', jam: '🌀' };
export const DOWN_ONLY = { kinds: ['down'], doubles: false };
// 19 Dec (Tom): two twists a game: Double down, and the game's own jam (cfg.jam). Steal, Freeze, Side bet and Revenge
// are off unless a game asks for them in cfg.kinds.
//   Jam           name a rival who hasn't answered yet: their phone is jammed straight away, in the game's own way
//                 (cfg.jam: { name, icon, verb, look, what }; look is fog | dark | grey | shuffle), and they can't answer
//                 until it wears off. The game calls twDone(s, pid) when it takes a player's answer.
export const DEFAULT_KINDS = ['down', 'jam'];
// The jam on its own, for a game with a stake of its own in place of Double down (24 Dec: Deep Cut, Sort It Out).
export const JAM_ONLY = { kinds: ['jam'] };
export const ALL_KINDS = ['down', 'steal', 'freeze', 'bet', 'jam'];

// cfg.bar: what a player must do for a Double down to pay, worded to follow "if you …" and "they had to …" ("solve it",
// "drop a pin worth 800 or more"). cfg.barAny: the same for the How-to, in a game whose bar changes from round to round.
// TWIST_GAMES: the games that hand out twists, so the How-to can say so before a game is set up (test/twists.test.js
// keeps it true).
export const TWIST_GAMES = new Set(['fib', 'deepcut', 'lineup', 'pindrop', 'shade', 'rebus', 'alibi', 'quick', 'funny', 'fairpoint', 'whosaid', 'clock']);
export function twInit(s, opts = {}, rnd = Math.random, rounds = 8, unit = 100, cfg = {}) {
  if (opts.twists === false) return;
  const kinds = cfg.kinds || (cfg.jam ? DEFAULT_KINDS : ['down']), has = k => kinds.includes(k) && (k !== 'jam' || !!cfg.jam);
  const gentle = opts.sharp === false, sharp = !gentle && has('steal'), each = n => Object.fromEntries(s.players.map(p => [p.pid, n]));
  s.tw = {
    unit, rounds, kinds, each: cfg.each || 0, n: 0, at: 0, double: false, sharp: sharp && s.players.length > 1, canFreeze: sharp && has('freeze') && s.players.length > 2, bar: cfg.bar || 'get it right', barAny: cfg.barAny || cfg.bar || 'get it right', downs: has('down') ? cfg.downs ?? TW.downs : 0,
    doubles: cfg.doubles === false ? [] : Array.from({ length: rounds }, (_, i) => i + 1).filter(n => n > 1 && rnd() < TW.chance),
    down: each(has('down') ? cfg.downs ?? TW.downs : 0), steal: each(sharp ? TW.steals : 0), freeze: each(sharp && has('freeze') && s.players.length > 2 ? TW.freezes : 0), bet: each(cfg.bets !== false && has('bet') && s.players.length > 2 ? TW.bets : 0),   // cfg.bets false: no side bets in this game
    jam: each(has('jam') && !gentle && s.players.length > 1 ? cfg.jams ?? TW.jams : 0), jamCfg: has('jam') && !gentle ? cfg.jam : null,
    jammed: {},   // this round: targetPid -> { by, at } (at is a string so the TV's pause doesn't move it: the jam runs on real time)
    done: {},     // this round: who has answered (twDone), so they can't be jammed
    grudge: {},   // victim pid -> { thief pid: true }: a steal the other way takes double
    underdog: null, boosted: false, rights: null, closed: false,
    use: {},      // this round: pid -> { kind, target }. One per player, and it cannot be taken back.
    plays: [],    // the same, in the order they were played, for the TV to announce
    next: {},     // freezes set this round, for the next one: targetPid -> byPid
    frozen: {},   // who starts this round frozen: targetPid -> byPid
    events: [],   // what the twists did when the round was settled
  };
  const one = s.players[0]?.pid, w = s.tw; w.dealt = { down: w.down[one] || 0, steal: w.steal[one] || 0, freeze: w.freeze[one] || 0, bet: w.bet[one] || 0, jam: w.jam[one] || 0 };   // for a late arrival (js/games/seat.js)
}

export function twRound(s, n, now) {
  const t = s.tw; if (!t) return;
  t.n = n; t.at = now; t.double = t.doubles.includes(n); t.use = {}; t.plays = []; t.frozen = t.next; t.next = {}; t.events = []; t.underdog = null; t.rights = null; t.closed = false; if (t.jammed) { t.jammed = {}; t.done = {}; }
  // The underdog boost: once, on the first round of the second half, for a player who is alone at the bottom.
  if (!t.boosted && t.kinds.includes('down') && s.players.length > 2 && t.rounds > 3 && n === Math.floor(t.rounds / 2) + 1 && s.scores) {
    const by = [...s.players].sort((a, b) => (s.scores[a.pid] || 0) - (s.scores[b.pid] || 0));
    if ((s.scores[by[0].pid] || 0) < (s.scores[by[1].pid] || 0)) { t.boosted = true; t.underdog = by[0].pid; t.down[by[0].pid]++; if (t.sharp) t.steal[by[0].pid]++; if (t.jamCfg && t.jam) t.jam[by[0].pid]++; }
  }
}

// A phone's twist action. Returns true when the action was a twist (handled or refused), false when it is the game's.
// The game took this player's answer: they can't be jammed any more this round.
export function twDone(s, pid) { if (s.tw?.done) s.tw.done[pid] = true; }

export function twAct(s, pid, a, answered, now = Date.now()) {
  if (!a || a.type !== 'twist') return false;
  const t = s.tw; if (!t || t.rights || t.closed || (answered && a.kind !== 'bet') || !s.players.some(p => p.pid === pid)) return true;
  if (t.use[pid]) return true;                                   // one a round, and no taking it back
  const rival = a.target !== pid && s.players.some(p => p.pid === a.target), left = { down: t.down, steal: t.steal, freeze: t.freeze, bet: t.bet, jam: t.jam }[a.kind];
  if (!left || !(left[pid] > 0)) return true;
  if (a.kind !== 'down' && !rival) return true;
  if (a.kind === 'freeze' && t.next[a.target]) return true;      // already frozen for next round by someone else
  if (a.kind === 'jam' && (!t.jamCfg || t.done?.[a.target] || t.jammed?.[a.target])) return true;   // already answered, or already jammed
  left[pid]--;
  t.use[pid] = { kind: a.kind, target: a.kind === 'down' ? null : a.target, ...(a.kind === 'down' && a.on !== undefined && a.on !== null ? { on: a.on } : {}) };
  t.plays.push({ pid, ...t.use[pid] });
  if (a.kind === 'freeze') t.next[a.target] = pid;
  if (a.kind === 'jam') t.jammed[a.target] = { by: pid, at: String(now) };
  return true;
}

// Shut this round's window (a vote game: the votes are about to be counted). Nothing more can be played until twRound.
export function twClose(s) { if (s.tw) s.tw.closed = true; }

const jamLeft = (t, pid, now) => { const j = t?.jammed?.[pid]; return j ? Math.max(0, +j.at + TW.jamMs - now) : 0; };
export const twFrozen = (s, pid, now) => !!(s.tw && ((s.tw.frozen[pid] && now < s.tw.at + TW.freezeMs) || jamLeft(s.tw, pid, now) > 0));

// Settle the round. res: pid -> { right, pts } with pts already added to s.scores by the game. Changes s.scores and
// returns the extra each player gained or lost on top of pts.
export function twSettle(s, res) {
  const t = s.tw, extra = Object.fromEntries(s.players.map(p => [p.pid, 0]));
  if (!t) return extra;
  const add = (pid, n) => { s.scores[pid] += n; extra[pid] += n; }, pts = pid => res[pid]?.pts || 0;
  const best = Math.max(0, ...s.players.map(p => pts(p.pid)));
  for (const { pid } of s.players) if (t.double && pts(pid)) add(pid, pts(pid));
  for (const { pid, kind, target } of t.plays) {
    if (kind === 'down') {
      if (res[pid]?.right) { const n = pts(pid) * (t.double ? 2 : 1); add(pid, n); t.events.push({ kind, pid, ok: true, n }); }
      else { const n = Math.min(t.unit, Math.max(0, s.scores[pid])); add(pid, -n); t.events.push({ kind, pid, ok: false, n }); }
    } else if (kind === 'steal') {
      const revenge = t.kinds.includes('revenge') && !!t.grudge[pid]?.[target], ok = !!res[pid]?.right && !res[target]?.right, n = ok ? Math.min(t.unit * (revenge ? 2 : 1), Math.max(0, s.scores[target])) : 0;
      if (n) { add(pid, n); add(target, -n); }
      if (ok) { (t.grudge[target] = t.grudge[target] || {})[pid] = true; if (revenge) delete t.grudge[pid][target]; }
      t.events.push({ kind, pid, target, ok, n, ...(revenge && ok ? { revenge: true } : {}) });
    } else if (kind === 'bet') {
      const ok = best > 0 && pts(target) === best, n = ok ? t.unit : Math.min(Math.round(t.unit / 2), Math.max(0, s.scores[pid]));
      add(pid, ok ? n : -n);
      t.events.push({ kind, pid, target, ok, n });
    }
  }
  t.rights = { right: s.players.filter(p => res[p.pid]?.right).length, of: s.players.length, scored: s.players.filter(p => (res[p.pid]?.pts || 0) > 0).length };
  return extra;
}

// Settle one player's double down as its answer comes up (r: { right, pts }, pts already in s.scores). Once only.
export function twSettleOne(s, pid, r) {
  const t = s.tw, u = t?.use[pid]; if (!u || u.kind !== 'down' || u.done) return 0;
  u.done = true;
  if (r?.right) { const n = r.pts || 0; s.scores[pid] += n; t.events.push({ kind: 'down', pid, ok: true, n }); return n; }
  const n = Math.min(t.unit, Math.max(0, s.scores[pid])); s.scores[pid] -= n; t.events.push({ kind: 'down', pid, ok: false, n }); return -n;
}

// What the host says. Name-free, so every line can be recorded.
// The twists of a game in one How-to step (t: a game's s.tw).
export const times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
export const twHow = t => !t.downs ? (t.jamCfg ? `One twist, a button on your phone: ${t.jamCfg.name} (once a game). Pick a rival who is still answering. ${t.jamCfg.what}` : '') : `Twists, if you want them: buttons on your phone, one a round. Double down (${times(t.downs)} a game): if you ${t.barAny}, those points double. If not, you lose ${t.unit}.${t.jamCfg ? ` ${t.jamCfg.name} (once a game): pick a rival who is still answering. ${t.jamCfg.what}` : ''}`;
export const twSayAsk = s => (!s.tw ? '' : s.tw.underdog ? 'Last place gets a little help. Use it well.' : s.tw.double ? 'Double points on this one!' : Object.keys(s.tw.frozen).length ? 'Somebody starts this one frozen!' : '');
export function twSayReveal(s) {
  const e = s.tw?.events || [];
  if (e.some(x => x.revenge)) return 'Revenge! That one takes double.';
  if (e.some(x => x.kind === 'steal' && x.ok)) return 'A steal!';
  if (e.some(x => x.kind === 'steal')) return 'The steal comes up empty!';
  if (e.some(x => x.kind === 'down' && !x.ok)) return 'Somebody doubled down and paid for it.';
  if (e.some(x => x.kind === 'down')) return 'The double down pays off!';
  if (e.some(x => x.kind === 'bet' && !x.ok)) return 'Somebody backed the wrong horse.';
  if (e.some(x => x.kind === 'bet')) return 'A side bet comes in!';
  return '';
}

// ---------- views ----------
const nm = (s, pid) => (s.players.find(p => p.pid === pid) || {}).name || 'Someone';
export function twTv(s, now = Date.now()) {
  const t = s.tw; if (!t) return null;
  return {
    double: t.double, sharp: !!t.sharp,
    frozen: Object.entries(t.frozen).map(([pid, by]) => ({ name: nm(s, pid), by: nm(s, by), left: Math.max(0, Math.ceil((t.at + TW.freezeMs - now) / 1000)) })),
    jam: t.jamCfg || null, plays: t.plays.map(x => ({ name: nm(s, x.pid), kind: x.kind, target: x.target ? nm(s, x.target) : '' })), underdog: t.underdog ? nm(s, t.underdog) : '',
    events: t.events.map(e => e.kind === 'bet' ? { cls: e.ok ? 'win' : 'lose', text: e.ok ? `🎲 ${nm(s, e.pid)} backed ${nm(s, e.target)}: +${e.n}` : (e.n ? `🎲 ${nm(s, e.pid)} backed ${nm(s, e.target)} and lost ${e.n}` : `🎲 ${nm(s, e.pid)} backed ${nm(s, e.target)}. Wrong horse, but nothing was riding on it`) }
      : e.revenge ? { cls: 'win', text: `🔥 Revenge! ${nm(s, e.pid)} took ${e.n} back from ${nm(s, e.target)}` }
      : e.kind === 'down' ? { cls: e.ok ? 'win' : 'lose', text: e.ok ? `⚡ ${nm(s, e.pid)} doubled down: +${e.n}` : `⚡ ${nm(s, e.pid)} ${e.n ? `doubled down and lost ${e.n}` : 'doubled down, with nothing to lose'}` }
      : { cls: e.ok ? 'win' : 'lose', text: e.ok && !e.n ? `🎯 ${nm(s, e.pid)} beat ${nm(s, e.target)}, who had nothing to steal` : e.ok ? `🎯 ${nm(s, e.pid)} stole ${e.n} from ${nm(s, e.target)}` : `🎯 ${nm(s, e.pid)}'s steal on ${nm(s, e.target)} missed` }),
  };
}
export function twPhone(s, pid, now = Date.now(), answered = false) {
  const t = s.tw; if (!t || !s.players.some(p => p.pid === pid)) return null;
  const u = t.use[pid] || null, open = !t.rights && !t.closed;
  return {
    n: t.n, double: t.double, down: t.down[pid], steal: t.steal[pid], freeze: t.freeze[pid], bet: t.bet[pid], open, unit: t.unit, half: Math.round(t.unit / 2), bar: t.bar, boost: t.underdog === pid, locked: !!answered, sharp: !!t.sharp, bets: t.kinds.includes('bet'), canFreeze: !!t.canFreeze,
    used: u ? { kind: u.kind, name: u.target ? nm(s, u.target) : '', on: u.on ?? null, done: !!u.done } : null,
    // Steady for the whole freeze or jam (a ticking number redrew the phone every send); the phone counts it down itself.
    ...(jamLeft(t, pid, now) > 0 ? { frozenMs: TW.jamMs, frozenBy: nm(s, t.jammed[pid].by), frozenKey: 'j' + t.n + '.' + t.jammed[pid].at, jamLook: t.jamCfg.look, jamIcon: t.jamCfg.icon, jamVerb: t.jamCfg.verb }
      : { frozenMs: t.frozen[pid] ? (now - t.at < TW.freezeMs ? TW.freezeMs : 0) : 0, frozenBy: t.frozen[pid] ? nm(s, t.frozen[pid]) : '' }),
    dealt: Object.values(t.dealt || {}).some(n => n > 0), hasDown: t.downs > 0, jam: t.jam?.[pid] || 0, jamCfg: t.jamCfg || null,
    targets: s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name, frozenNext: !!t.next[p.pid], done: !!(t.done?.[p.pid] || t.jammed?.[p.pid]), grudge: t.kinds.includes('revenge') && !!t.grudge[pid]?.[p.pid] })),
    mine: t.events.filter(e => e.pid === pid || (e.target === pid && e.kind !== 'bet')).map(e => e.kind === 'bet' ? (e.ok ? `🎲 Your bet on ${nm(s, e.target)} paid: +${e.n}` : (e.n ? `🎲 Your bet on ${nm(s, e.target)} lost ${e.n}` : `🎲 Your bet on ${nm(s, e.target)} missed (nothing was riding on it)`)) : e.kind === 'down' ? (e.ok ? `⚡ Double down paid: +${e.n}` : `⚡ Double down lost ${e.n}`)
      : e.pid === pid ? (e.ok ? `🎯 You stole ${e.n} from ${nm(s, e.target)}` : `🎯 Your steal on ${nm(s, e.target)} missed`) : e.ok ? `🎯 ${nm(s, e.pid)} stole ${e.n} from you!` : `🎯 ${nm(s, e.pid)} tried to steal from you and missed`),
  };
}

// A bot uses a twist now and then, so the screens can be seen without people.
export function twBot(tw, rnd = Math.random) {
  if (!tw || tw.frozenMs > 0 || tw.used || !tw.open) return null;
  const pickT = list => list[Math.floor(rnd() * list.length)]?.pid;
  if (tw.bet > 0 && tw.targets.length && rnd() < 0.02) return { type: 'twist', kind: 'bet', target: pickT(tw.targets) };
  if (tw.locked) return null;
  if (tw.down > 0 && rnd() < 0.03) return { type: 'twist', kind: 'down' };
  if (tw.steal > 0 && tw.targets.length && rnd() < 0.02) return { type: 'twist', kind: 'steal', target: pickT(tw.targets) };
  const fresh = tw.targets.filter(x => !x.done);
  if (tw.jam > 0 && fresh.length && rnd() < 0.02) return { type: 'twist', kind: 'jam', target: pickT(fresh) };
  const open = tw.targets.filter(x => !x.frozenNext);
  if (tw.freeze > 0 && open.length && rnd() < 0.02) return { type: 'twist', kind: 'freeze', target: pickT(open) };
  return null;
}

// ---------- drawing ----------
// TV: a chip row while the round is open, and the list of what happened once it is settled.
export function twTvHtml(tw, settled) {
  if (!tw) return '';
  if (settled) return tw.events.length ? `<div class="twev">${tw.events.map((e, i) => `<span class="${e.cls}" style="animation-delay:${i * 0.25}s">${esc(e.text)}</span>`).join('')}</div>` : '';
  const f = tw.frozen.filter(x => x.left > 0);
  const said = { down: x => `⚡ ${esc(x.name)} doubled down`, steal: x => `🎯 ${esc(x.name)} is stealing from ${esc(x.target)}`, freeze: x => `🧊 ${esc(x.name)} froze ${esc(x.target)} for next round`, bet: x => `🎲 ${esc(x.name)} is backing ${esc(x.target)}`, jam: x => `${tw.jam?.icon || '🌀'} ${esc(x.name)} ${esc(tw.jam?.verb || 'jammed')} ${esc(x.target)}` };
  return tw.double || f.length || tw.plays.length || tw.underdog ? `<div class="twchips">${tw.underdog ? `<span class="gtwist dog">🎁 Underdog boost: ${esc(tw.underdog)} gets an extra Double down${tw.jam ? ` and ${esc(tw.jam.name)}` : tw.sharp ? ' and Steal' : ''}</span>` : ''}${tw.double ? '<span class="gtwist dbl">✨ Double points</span>' : ''}${f.map(x => `<span class="gtwist ice">🧊 ${esc(x.name)} is frozen: ${x.left}</span>`).join('')}${tw.plays.map(x => `<span class="gtwist dare">${said[x.kind](x)}</span>`).join('')}</div>` : '';
}

// One twist's button: its name, and under it how many are left. Shared with the games that draw their own.
export const twBtn = (icon, label, n, attrs = '', on = false) => `<button data-opt class="twb ${n ? (on ? 'on' : '') : 'spent'}" ${n ? attrs : 'disabled'}>${icon} ${esc(label)}<small>${n ? `${n} left` : 'none left'}</small></button>`;
export const twLeftLine = (kind, n, jamCfg) => { const name = { down: 'Double down', steal: 'Steal', freeze: 'Freeze', bet: 'Side bet', jam: jamCfg?.name || 'Jam' }[kind]; return n ? `${n} more ${name} left.` : `That was your last ${name}.`; };

// Phone: the twist bar above a round's answer buttons. Which list is open survives a redraw.
let open = '', frozeKey = '', frozeEnd = 0;
export function twFrozenLeft(tw) {   // ms this phone still has to wait; measured on the phone's own clock from when the round's view first arrived
  if (!tw || !tw.frozenMs) return 0;
  const k = tw.frozenKey || 'r' + tw.n; if (frozeKey !== k) { frozeKey = k; frozeEnd = Date.now() + tw.frozenMs; }
  return Math.max(0, frozeEnd - Date.now());
}
export function twPhoneHtml(tw) {
  if (!tw) return '';
  const dbl = tw.double ? '<p class="say win twd">✨ Double points on this one!</p>' : '';
  const left = twFrozenLeft(tw);
  if (left > 0 && tw.jamLook) return `${dbl}<i class="twjam" data-look="${esc(tw.jamLook)}" hidden></i><p class="twice jam">${tw.jamIcon} ${esc(tw.frozenBy)} ${esc(tw.jamVerb)} you! <b>${Math.ceil(left / 1000)}</b></p>`;
  if (left > 0) return `${dbl}<p class="twice">🧊 ${esc(tw.frozenBy)} froze you! <b>${Math.ceil(left / 1000)}</b></p>`;
  const boost = tw.boost ? `<p class="say win twd">🎁 Underdog boost: you have an extra Double down${tw.jamCfg ? ` and ${esc(tw.jamCfg.name)}` : tw.sharp ? ' and Steal' : ''}.</p>` : '';
  // Played: say so plainly, and say it was seen.
  if (tw.used) { const u = tw.used, line = { jam: `${tw.jamCfg?.icon || ''} You ${esc(tw.jamCfg?.verb || 'jammed')} ${esc(u.name)}. ${esc(tw.jamCfg?.what || '')}`, down: `You doubled down. If you ${esc(tw.bar)}, your points double. If not, you lose ${tw.unit}.`, steal: `🎯 You are stealing from ${esc(u.name)}. If you ${esc(tw.bar)} and they don't, you take ${tw.unit} of their points.`, freeze: `🧊 You froze ${esc(u.name)} for the start of the next round.`, bet: `🎲 You are backing ${esc(u.name)} to top this round: +${tw.unit} if they do, −${tw.half} if not.` }[u.kind]; return `${dbl}<p class="twused">${line}<small>${twLeftLine(u.kind, tw[u.kind], tw.jamCfg)}</small></p>`; }
  if (!tw.open) return dbl;
  const list = (kind, label) => `<div class="twlist"><small>${label}</small>${tw.targets.map(x => `<button data-opt class="twt" data-tw="${kind}" data-t="${esc(x.pid)}" ${kind === 'jam' && x.done ? 'disabled' : ''} ${kind === 'freeze' && x.frozenNext ? 'disabled' : ''}>${kind === 'steal' && x.grudge ? '🔥 ' : ''}${esc(x.name)}</button>`).join('')}</div>`;
  const ic = kind => (kind === 'jam' && tw.jamCfg ? tw.jamCfg.icon : TW_ICON[kind]);
  const btn = (kind, label, n) => twBtn(ic(kind), label, n, `data-twopen="${kind}"`, open === kind);
  const betBtn = tw.targets.length > 1 ? btn('bet', 'Side bet', tw.bet) : '';
  const lists = open === 'down' && tw.down ? `<div class="twlist"><small>If you ${esc(tw.bar)}, your points this round double. If not, you lose ${tw.unit}. No taking it back.</small><button data-opt class="twt go" data-tw="down">Double down this round</button></div>`
    : open === 'steal' && tw.steal ? list('steal', `If you ${tw.bar} and they don't, you take ${tw.unit} of their points.${tw.targets.some(x => x.grudge) ? ' 🔥 = revenge, takes double.' : ''} Who?`)
    : open === 'freeze' && tw.freeze ? list('freeze', 'They sit out the first five seconds of the next round. Who?')
    : open === 'jam' && tw.jam ? list('jam', `${esc(tw.jamCfg.what)} Pick a rival who is still answering:`)
    : open === 'bet' && tw.bet ? list('bet', `Back someone to top this round: +${tw.unit} if they do, −${tw.half} if not. Who?`) : '';
  if (tw.locked) return dbl + (betBtn && tw.bet ? `<div class="twbar after">${betBtn}</div>${lists}<p class="muted small center">While you wait: bet on who tops the round.</p>` : '');
  const any = tw.down || tw.steal || tw.freeze || tw.bet || tw.jam;
  // Compact (sweep, 1 Dec: the twist row and its note took a third of the phone): a slim row, and the note shows on the
  // first round only. Every button says how many are left; a spent one stays, greyed out (DESIGN rule 25), until all
  // are gone and one small line takes the row's place (22 Dec, Tom: "very obvious … how many they have to use/left").
  if (!any) return tw.dealt === false ? dbl : `${dbl}${boost}<p class="muted small center twnote">You have no twists left this game.</p>`;
  return `${dbl}${boost}<div class="twbar slim">${tw.hasDown === false ? '' : btn('down', 'Double down', tw.down)}${tw.jamCfg && tw.targets.length ? btn('jam', tw.jamCfg.name, tw.jam) : ''}${tw.sharp ? btn('steal', 'Steal', tw.steal) : ''}${tw.canFreeze ? btn('freeze', 'Freeze', tw.freeze) : ''}${tw.bets && tw.targets.length > 1 ? btn('bet', 'Side bet', tw.bet) : ''}</div>${lists}${tw.n <= 1 && !lists ? `<p class="muted small center twnote">${tw.hasDown === false ? 'Tap it to see what it does.' : 'Tap a twist to see what it does. One a round.'}</p>` : ''}`;
}
// Wire the bar up. redraw() is called when only the open list changes; the game redraws itself for everything else.
export function twBind(el, send, redraw) {
  // A jam's look goes on the box around its mark (css .jam-fog…; see the note there about :has()).
  [el, ...el.querySelectorAll('[class*="jam-"]')].forEach(x => x.classList.remove('jam-fog', 'jam-dark', 'jam-grey', 'jam-shuffle'));
  el.querySelectorAll('.twjam').forEach(j => j.parentElement.classList.add('jam-' + j.dataset.look));
  el.querySelectorAll('[data-twopen]').forEach(b => (b.onclick = () => { open = open === b.dataset.twopen ? '' : b.dataset.twopen; redraw?.(); }));
  el.querySelectorAll('[data-tw]').forEach(b => (b.onclick = () => { open = ''; send({ type: 'twist', kind: b.dataset.tw, target: b.dataset.t || null }); }));
  const ice = el.querySelector('.twice b');
  if (ice) { clearTimeout(twBind.t); twBind.t = setTimeout(() => redraw?.(), Math.min(1000, Math.max(50, frozeEnd - Date.now()))); }
}
