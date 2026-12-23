// Players who have left (23 Dec, play-test of the unreleased games). The TV used to wait for them: every step ran its whole
// clock, and a step with no clock sat there until someone pressed Next. Now the room moves on once only absent players are
// left to play (js/tv.js skipAbsent).
//
// How it knows: in a copy of the game the absent players make their moves. If that ends the step, the game itself was
// waiting for nobody else, so the real one can end too, the way it does when time runs out. If someone here is still
// thinking, their missing move keeps the copy where it is, and nothing is cut short.
const stepOf = s => [s.phase, s.round, s.n, s.step, s.turn, s.idx, s.q, s.m, s.i, s.k].join('|');
const ROLLS = [0.01, 0.5, 0.99, 0.3, 0.7];

// players: [{ pid, away }]. 'none' (keep waiting), 'clock' (only absent players are left and a clock is running) or
// 'next' (only absent players are left and the step waits for Next).
export function absentWait(G, s, players, now = Date.now()) {
  if (!s || s.phase === 'over' || !G.botAct || !players.some(p => p.away) || players.every(p => p.away)) return 'none';
  // The copy has everyone as a bot: games give a bot's view the answer, and without it a bot has no move to offer.
  let c; try { let j = JSON.stringify(s); players.forEach((p, i) => { if (!/^bot-/.test(p.pid)) j = j.split(JSON.stringify(p.pid)).join(`"bot-as${i}"`); }); c = JSON.parse(j); } catch { return 'none'; }
  const pidOf = p => (/^bot-/.test(p.pid) ? p.pid : 'bot-as' + players.indexOf(p));
  const gone = players.filter(p => p.away).map(pidOf), here = players.filter(p => !p.away).map(pidOf);
  const move = (pid, r) => { try { const a = G.botAct(G.phoneView(c, pid, now), () => r); return a?.opt ? null : a; } catch { return null; } };   // opt: a side guess, nobody waits for it
  if (here.some(pid => ROLLS.some(r => move(pid, r)))) return 'none';   // someone here can still do something
  if (!gone.some(pid => ROLLS.some(r => move(pid, r)))) return 'none';
  const from = stepOf(c), dl = c.deadline || 0, ended = () => stepOf(c) !== from || (dl > now && !(c.deadline > now)) || (dl > now + 3000 && c.deadline < dl - 2000);
  try {
    for (let k = 0; k < 10 && !ended(); k++) for (const pid of gone) {
      const r = ROLLS[k % ROLLS.length], a = move(pid, r); if (!a) continue;
      const { _now, ...act } = a; G.act(c, pid, act, now, () => r);
      if (ended()) break;
    }
    if (!ended()) G.tick?.(c, now, () => 0.5);
  } catch { return 'none'; }
  return !ended() ? 'none' : dl > now ? 'clock' : 'next';
}
