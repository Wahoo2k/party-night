// "Call it" for players who are out (9 Dec, Tom: nobody should sit and watch). A player knocked out of a round, or
// done for it, calls who goes next: the next to go boom in A to Boom, the next to butt heads in GOAT Toss. A right call
// scores a little. Shared here so every game with an out-and-wait stretch can use the same phone card and rules.
//
// The game keeps `s.oc` (made by ocFresh) and tells the kit three things: who may be called (still in), who is calling
// (out), and when somebody went out (ocSettle). A call counts only if it was made before `since` (the game passes the
// moment the outcome stopped being a guess, such as when the bomb reached that player), so switching to the player
// whose fuse is visibly running out earns nothing.
import { esc } from './ui.js';

export const ocFresh = () => ({ picks: {}, right: {}, last: null, n: 0 });

// A call from an out player's phone. `open`: the pids that can be called. `caller`: may this pid call right now?
export function ocAct(s, pid, a, open, caller, now) {
  if (!a || a.type !== 'ocall' || !caller || !open.includes(a.target) || a.target === pid) return false;
  s.oc = s.oc || ocFresh();
  const was = s.oc.picks[pid];
  if (was && was.target === a.target) return true;
  s.oc.picks[pid] = { target: a.target, at: now };
  return true;
}

// Somebody went out. Every call on them made before `since` scores `pts` (added through `award`). Calls on players who
// are still in stay; calls on the player who went out are used up, right or wrong.
export function ocSettle(s, outPids, since, pts, award) {
  s.oc = s.oc || ocFresh();
  const right = [];
  for (const [pid, p] of Object.entries(s.oc.picks)) {
    if (!outPids.includes(p.target)) continue;
    if (p.at <= since) { right.push(pid); award(pid, pts); s.oc.right[pid] = (s.oc.right[pid] || 0) + 1; }
    delete s.oc.picks[pid];
  }
  s.oc.n++;
  s.oc.last = { n: s.oc.n, targets: outPids, right, pts };
  return right;
}

// A new round: nobody is out any more, so the calls go.
export function ocClear(s) { if (s.oc) s.oc.picks = {}; }

// What one out player's phone needs. `names`: pid → name.
export function ocPhone(s, pid, open, names, pts, ask) {
  const oc = s.oc || ocFresh(), mine = oc.picks[pid], last = oc.last;
  return {
    ask, pts, pick: mine ? mine.target : null,
    open: open.filter(q => q !== pid).map(q => ({ pid: q, name: names(q) })),
    right: oc.right[pid] || 0,
    // the latest settle, as it touched this player: a right call shows for one beat
    lastN: last ? last.n : 0, lastRight: !!(last && last.right.includes(pid)), lastPts: last ? last.pts : 0,
  };
}

// The phone card. Taps are sent as { type: 'ocall', target }.
export function ocHtml(o) {
  if (!o || !o.open.length) return '';
  const head = o.lastRight ? `<p class="ocok">🎯 You called it! +${o.lastPts}</p>` : '';
  return `<div class="twlist ocall">${head}<small>🎯 ${esc(o.ask)} <b>+${o.pts}</b> if you're right.</small>${o.open.map(x => `<button class="twt ${o.pick === x.pid ? 'on' : ''}" data-ocall="${esc(x.pid)}">${o.pick === x.pid ? '✓ ' : ''}${esc(x.name)}</button>`).join('')}${o.right ? `<small class="ocright">Right calls so far: ${o.right}</small>` : ''}</div>`;
}
export function ocBind(el, send) {
  el.querySelectorAll('[data-ocall]').forEach(b => b.addEventListener('click', () => {
    el.querySelectorAll('[data-ocall]').forEach(x => { x.classList.toggle('on', x === b); });
    send({ type: 'ocall', target: b.dataset.ocall });
  }));
}
// A bot that is out makes a call now and then.
export function ocBot(o, rnd = Math.random) {
  if (!o || !o.open.length || o.pick || rnd() > 0.3) return null;
  return { type: 'ocall', target: o.open[Math.floor(rnd() * o.open.length)].pid };
}
// One line for the TV after a settle: who called it.
export function ocTv(s, names) {
  const l = s.oc?.last; if (!l || !l.right.length) return null;
  return { n: l.n, pts: l.pts, who: l.right.map(names) };
}
