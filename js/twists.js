// Twists: one shared kit of ways to mix up a round in the quiz games, so they look, sound and play the same everywhere.
//   Double round  now and then a round pays double to everyone (never the first).
//   Double down   twice a game, stake your answer: right pays double, wrong costs one unit.
//   Steal         once a game, name a rival: if you are right and they are wrong, you take a unit from them.
//   Freeze        once a game, name a rival: they sit out the first five seconds of the next round.
//   Side bet      three a game, back a rival: if they are right you win half a unit, if not you lose it. A bet can
//                 be placed after your own answer is in, so there is something to do while the others think.
//   Revenge       steal from someone who stole from you earlier and the steal takes double.
//   Underdog      just past halfway, whoever is alone in last place gets one more Double down and one more Steal.
// A game calls twInit in setup, twRound when a round opens, twAct for phone actions, twFrozen before taking an answer,
// and twSettle once the round's own points are in s.scores. Steal and Freeze can be switched off (opts.sharp === false),
// and the whole kit with opts.twists === false; then s.tw is never created and every helper does nothing.
import { esc } from './ui.js';

export const TW = { downs: 2, steals: 1, freezes: 1, bets: 3, chance: 0.2, freezeMs: 5000 };

export function twInit(s, opts = {}, rnd = Math.random, rounds = 8, unit = 100) {
  if (opts.twists === false) return;
  const sharp = opts.sharp !== false, each = n => Object.fromEntries(s.players.map(p => [p.pid, n]));
  s.tw = {
    unit, rounds, n: 0, at: 0, double: false, sharp: sharp && s.players.length > 1, canFreeze: sharp && s.players.length > 2,
    doubles: Array.from({ length: rounds }, (_, i) => i + 1).filter(n => n > 1 && rnd() < TW.chance),
    down: each(TW.downs), steal: each(sharp ? TW.steals : 0), freeze: each(sharp && s.players.length > 2 ? TW.freezes : 0), bet: each(s.players.length > 1 ? TW.bets : 0),
    grudge: {},   // victim pid -> { thief pid: true }: a steal the other way takes double
    underdog: null, boosted: false, rights: null,
    use: {},      // this round: pid -> { down, steal: targetPid }
    next: {},     // freezes set this round, for the next one: targetPid -> byPid
    frozen: {},   // who starts this round frozen: targetPid -> byPid
    events: [],   // what the twists did when the round was settled
  };
}

export function twRound(s, n, now) {
  const t = s.tw; if (!t) return;
  t.n = n; t.at = now; t.double = t.doubles.includes(n); t.use = {}; t.frozen = t.next; t.next = {}; t.events = []; t.underdog = null; t.rights = null;
  // The underdog boost: once, on the first round of the second half, for a player who is alone at the bottom.
  if (!t.boosted && s.players.length > 2 && t.rounds > 3 && n === Math.floor(t.rounds / 2) + 1 && s.scores) {
    const by = [...s.players].sort((a, b) => (s.scores[a.pid] || 0) - (s.scores[b.pid] || 0));
    if ((s.scores[by[0].pid] || 0) < (s.scores[by[1].pid] || 0)) { t.boosted = true; t.underdog = by[0].pid; t.down[by[0].pid]++; if (t.sharp) t.steal[by[0].pid]++; }
  }
}

// A phone's twist action. Returns true when the action was a twist (handled or refused), false when it is the game's.
export function twAct(s, pid, a, answered) {
  if (!a || a.type !== 'twist') return false;
  const t = s.tw; if (!t || (answered && a.kind !== 'bet') || !s.players.some(p => p.pid === pid)) return true;
  const u = (t.use[pid] = t.use[pid] || {}), rival = a.target !== pid && s.players.some(p => p.pid === a.target);
  if (a.kind === 'bet') { if (u.bet === a.target || !a.target) delete u.bet; else if (t.bet[pid] > 0 && rival) u.bet = a.target; return true; }
  if (a.kind === 'down') { if (u.down) delete u.down; else if (t.down[pid] > 0) u.down = true; }
  else if (a.kind === 'steal') { if (u.steal === a.target || !a.target) delete u.steal; else if (t.steal[pid] > 0 && rival) u.steal = a.target; }
  else if (a.kind === 'freeze') { if (t.freeze[pid] > 0 && rival && !t.next[a.target]) { t.freeze[pid]--; t.next[a.target] = pid; } }
  return true;
}

export const twFrozen = (s, pid, now) => !!(s.tw && s.tw.frozen[pid] && now < s.tw.at + TW.freezeMs);

// Settle the round. res: pid -> { right, pts } with pts already added to s.scores by the game. Changes s.scores and
// returns the extra each player gained or lost on top of pts.
export function twSettle(s, res) {
  const t = s.tw, extra = Object.fromEntries(s.players.map(p => [p.pid, 0]));
  if (!t) return extra;
  const add = (pid, n) => { s.scores[pid] += n; extra[pid] += n; };
  for (const { pid } of s.players) {
    const r = res[pid] || { right: false, pts: 0 }, u = t.use[pid] || {};
    if (t.double && r.pts) add(pid, r.pts);
    if (u.down) {
      t.down[pid]--;
      if (r.right) { const n = r.pts * (t.double ? 2 : 1); add(pid, n); t.events.push({ kind: 'down', pid, ok: true, n }); }
      else { const n = Math.min(t.unit, Math.max(0, s.scores[pid])); add(pid, -n); t.events.push({ kind: 'down', pid, ok: false, n }); }
    }
  }
  for (const { pid } of s.players) {
    const target = t.use[pid]?.steal; if (!target) continue;
    t.steal[pid]--;
    const revenge = !!t.grudge[pid]?.[target];
    const ok = !!res[pid]?.right && !res[target]?.right, n = ok ? Math.min(t.unit * (revenge ? 2 : 1), Math.max(0, s.scores[target])) : 0;
    if (n) { add(pid, n); add(target, -n); }
    if (ok) { (t.grudge[target] = t.grudge[target] || {})[pid] = true; if (revenge) delete t.grudge[pid][target]; }
    t.events.push({ kind: 'steal', pid, target, ok, n, ...(revenge && ok ? { revenge: true } : {}) });
  }
  const stake = Math.round(t.unit / 2);
  for (const { pid } of s.players) {
    const target = t.use[pid]?.bet; if (!target) continue;
    t.bet[pid]--;
    const ok = !!res[target]?.right, n = ok ? stake : Math.min(stake, Math.max(0, s.scores[pid]));
    add(pid, ok ? n : -n);
    t.events.push({ kind: 'bet', pid, target, ok, n });
  }
  t.rights = { right: s.players.filter(p => res[p.pid]?.right).length, of: s.players.length };
  return extra;
}

// What the host says. Name-free, so every line can be recorded.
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
    double: t.double,
    frozen: Object.entries(t.frozen).map(([pid, by]) => ({ name: nm(s, pid), by: nm(s, by), left: Math.max(0, Math.ceil((t.at + TW.freezeMs - now) / 1000)) })),
    armed: Object.values(t.use).filter(u => u.down || u.steal || u.bet).length, underdog: t.underdog ? nm(s, t.underdog) : '',
    events: t.events.map(e => e.kind === 'bet' ? { cls: e.ok ? 'win' : 'lose', text: e.ok ? `🎲 ${nm(s, e.pid)} backed ${nm(s, e.target)}: +${e.n}` : `🎲 ${nm(s, e.pid)} backed ${nm(s, e.target)} and lost ${e.n}` }
      : e.revenge ? { cls: 'win', text: `🔥 Revenge! ${nm(s, e.pid)} took ${e.n} back from ${nm(s, e.target)}` }
      : e.kind === 'down' ? { cls: e.ok ? 'win' : 'lose', text: e.ok ? `⚡ ${nm(s, e.pid)} doubled down: +${e.n}` : `⚡ ${nm(s, e.pid)} doubled down and lost ${e.n}` }
      : { cls: e.ok ? 'win' : 'lose', text: e.ok ? `🎯 ${nm(s, e.pid)} stole ${e.n} from ${nm(s, e.target)}` : `🎯 ${nm(s, e.pid)}'s steal on ${nm(s, e.target)} missed` }),
  };
}
export function twPhone(s, pid, now = Date.now(), answered = false) {
  const t = s.tw; if (!t || !s.players.some(p => p.pid === pid)) return null;
  const u = t.use[pid] || {};
  return {
    n: t.n, double: t.double, down: t.down[pid], steal: t.steal[pid], freeze: t.freeze[pid], bet: t.rights ? 0 : t.bet[pid], open: !t.rights, stake: Math.round(t.unit / 2), boost: t.underdog === pid, locked: !!answered, sharp: !!t.sharp, canFreeze: !!t.canFreeze,
    using: { down: !!u.down, steal: u.steal || null, stealName: u.steal ? nm(s, u.steal) : '', bet: u.bet || null, betName: u.bet ? nm(s, u.bet) : '' },
    frozenMs: t.frozen[pid] ? Math.max(0, t.at + TW.freezeMs - now) : 0, frozenBy: t.frozen[pid] ? nm(s, t.frozen[pid]) : '',
    targets: s.players.filter(p => p.pid !== pid).map(p => ({ pid: p.pid, name: p.name, frozenNext: !!t.next[p.pid], grudge: !!t.grudge[pid]?.[p.pid] })),
    mine: t.events.filter(e => e.pid === pid || (e.target === pid && e.kind !== 'bet')).map(e => e.kind === 'bet' ? (e.ok ? `🎲 Your bet on ${nm(s, e.target)} paid: +${e.n}` : `🎲 Your bet on ${nm(s, e.target)} lost ${e.n}`) : e.kind === 'down' ? (e.ok ? `⚡ Double down paid: +${e.n}` : `⚡ Double down lost ${e.n}`)
      : e.pid === pid ? (e.ok ? `🎯 You stole ${e.n} from ${nm(s, e.target)}` : `🎯 Your steal on ${nm(s, e.target)} missed`) : e.ok ? `🎯 ${nm(s, e.pid)} stole ${e.n} from you!` : `🎯 ${nm(s, e.pid)} tried to steal from you and missed`),
  };
}

// A bot uses a twist now and then, so the screens can be seen without people.
export function twBot(tw, rnd = Math.random) {
  if (!tw || tw.frozenMs > 0) return null;
  const pickT = () => tw.targets[Math.floor(rnd() * tw.targets.length)]?.pid;
  if (tw.bet > 0 && !tw.using.bet && tw.targets.length && rnd() < 0.03) return { type: 'twist', kind: 'bet', target: pickT() };
  if (tw.locked) return null;
  if (tw.down > 0 && !tw.using.down && rnd() < 0.05) return { type: 'twist', kind: 'down' };
  if (tw.steal > 0 && !tw.using.steal && tw.targets.length && rnd() < 0.03) return { type: 'twist', kind: 'steal', target: pickT() };
  if (tw.freeze > 0 && tw.targets.some(x => !x.frozenNext) && rnd() < 0.03) { const open = tw.targets.filter(x => !x.frozenNext); return { type: 'twist', kind: 'freeze', target: open[Math.floor(rnd() * open.length)].pid }; }
  return null;
}

// ---------- drawing ----------
// TV: a chip row while the round is open, and the list of what happened once it is settled.
export function twTvHtml(tw, settled) {
  if (!tw) return '';
  if (settled) return tw.events.length ? `<div class="twev">${tw.events.map((e, i) => `<span class="${e.cls}" style="animation-delay:${i * 0.25}s">${esc(e.text)}</span>`).join('')}</div>` : '';
  const f = tw.frozen.filter(x => x.left > 0);
  return tw.double || f.length || tw.armed || tw.underdog ? `<div class="twchips">${tw.underdog ? `<span class="gtwist dog">🎁 Underdog boost: ${esc(tw.underdog)} gets an extra Double down${tw.sharp === false ? '' : ' and Steal'}</span>` : ''}${tw.double ? '<span class="gtwist dbl">✨ Double points</span>' : ''}${f.map(x => `<span class="gtwist ice">🧊 ${esc(x.name)} is frozen: ${x.left}</span>`).join('')}${tw.armed ? `<span class="gtwist dare">${tw.armed} twist${tw.armed === 1 ? '' : 's'} in play…</span>` : ''}</div>` : '';
}

// Phone: the twist bar above a round's answer buttons. Which list is open survives a redraw.
let open = '', frozeKey = '', frozeEnd = 0;
export function twFrozenLeft(tw) {   // ms this phone still has to wait; measured on the phone's own clock from when the round's view first arrived
  if (!tw || !tw.frozenMs) return 0;
  if (frozeKey !== 'r' + tw.n) { frozeKey = 'r' + tw.n; frozeEnd = Date.now() + tw.frozenMs; }
  return Math.max(0, frozeEnd - Date.now());
}
export function twPhoneHtml(tw) {
  if (!tw) return '';
  const dbl = tw.double ? '<p class="say win twd">✨ Double points on this one!</p>' : '';
  const left = twFrozenLeft(tw);
  if (left > 0) return `${dbl}<p class="twice">🧊 ${esc(tw.frozenBy)} froze you! <b>${Math.ceil(left / 1000)}</b></p>`;
  const list = (kind, label) => `<div class="twlist"><small>${label}</small>${tw.targets.map(x => `<button class="twt ${(kind === 'steal' && tw.using.steal === x.pid) || (kind === 'bet' && tw.using.bet === x.pid) ? 'on' : ''}" data-tw="${kind}" data-t="${esc(x.pid)}" ${kind === 'freeze' && x.frozenNext ? 'disabled' : ''}>${kind === 'steal' && x.grudge ? '🔥 ' : ''}${esc(x.name)}</button>`).join('')}</div>`;
  const betBtn = !tw.targets.length ? '' : tw.bet ? `<button class="twb ${tw.using.bet ? 'on' : ''}" data-twopen="bet">🎲 Side bet<i>${tw.bet}</i></button>` : '<button class="twb used" disabled>🎲 Side bet<i>0</i></button>';
  const betList = open === 'bet' && tw.bet ? list('bet', `Back someone: +${tw.stake} if they are right, −${tw.stake} if not. Who?`) : '';
  const boost = tw.boost ? '<p class="say win twd">🎁 Underdog boost: you have an extra Double down and Steal.</p>' : '';
  if (tw.locked) return dbl + (tw.using.down || tw.using.steal ? `<p class="muted center">${tw.using.down ? '⚡ Doubled down. ' : ''}${tw.using.steal ? `🎯 Stealing from ${esc(tw.using.stealName)}.` : ''}</p>` : '') + (tw.targets.length && tw.open ? `<div class="twbar after">${betBtn}</div>${betList}<p class="muted small center">${tw.using.bet ? `🎲 Backing ${esc(tw.using.betName)}.` : tw.bet ? 'While you wait: bet on who else got it.' : ''}</p>` : '');
  return `${dbl}${boost}<div class="twbar">
    ${tw.down ? `<button class="twb ${tw.using.down ? 'on' : ''}" data-tw="down">⚡ Double down<i>${tw.down}</i></button>` : '<button class="twb used" disabled>⚡ Double down<i>0</i></button>'}
    ${!tw.sharp ? '' : tw.steal ? `<button class="twb ${tw.using.steal ? 'on' : ''}" data-twopen="steal">🎯 Steal<i>${tw.steal}</i></button>` : '<button class="twb used" disabled>🎯 Steal<i>0</i></button>'}
    ${!tw.canFreeze ? '' : tw.freeze ? `<button class="twb" data-twopen="freeze">🧊 Freeze<i>${tw.freeze}</i></button>` : '<button class="twb used" disabled>🧊 Freeze<i>0</i></button>'}
    ${betBtn}
  </div>${betList}${open === 'steal' && tw.steal ? list('steal', tw.targets.some(x => x.grudge) ? 'You right, them wrong: take their points. 🔥 = revenge, takes double. Who?' : 'You right, them wrong: take their points. Who?') : open === 'freeze' && tw.freeze ? list('freeze', 'Freeze them for the start of the next round. Who?') : ''}
  <p class="muted small center">${tw.using.down ? 'Doubled down: right pays double, wrong costs you. ' : ''}${tw.using.steal ? `Stealing from ${esc(tw.using.stealName)}. ` : ''}${tw.using.bet ? `Backing ${esc(tw.using.betName)}. ` : ''}${!tw.using.down && !tw.using.steal && !tw.using.bet ? (tw.down || tw.steal || tw.freeze || tw.bet ? 'Twists are optional. The number is how many you have left.' : 'You have used all your twists.') : ''}</p>`;
}
// Wire the bar up. redraw() is called when only the open list changes; the game redraws itself for everything else.
export function twBind(el, send, redraw) {
  el.querySelectorAll('[data-twopen]').forEach(b => (b.onclick = () => { open = open === b.dataset.twopen ? '' : b.dataset.twopen; redraw?.(); }));
  el.querySelectorAll('[data-tw]').forEach(b => (b.onclick = () => { if (b.dataset.tw !== 'down') open = ''; send({ type: 'twist', kind: b.dataset.tw, target: b.dataset.t || null }); }));
  const ice = el.querySelector('.twice b');
  if (ice) { clearTimeout(twBind.t); twBind.t = setTimeout(() => redraw?.(), Math.min(1000, Math.max(50, frozeEnd - Date.now()))); }
}
