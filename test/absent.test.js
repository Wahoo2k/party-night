// Players who left (js/absent.js, 23 Dec): the room moves on once only they are left to play, and never cuts short anyone
// who is still thinking.
import assert from 'node:assert/strict';
import { absentWait } from '../js/absent.js';
import { GAMES } from '../js/games/index.js';
const mk = (id, n) => { const ps = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'N' + i })); return [GAMES[id], GAMES[id].setup(ps, () => 0.42, null, {}), ps]; };

// A step everyone answers: Closest Wins waits for the person still thinking, not for the one who left.
{
  const [G, s, ps] = mk('estimate', 4), now = Date.now(), room = ps.map(p => ({ ...p, away: p.pid === 'p3' })), go = pid => { G.act(s, pid, { type: 'guess', n: 100 }, now); assert(G.phoneView(s, pid, now).guessed, pid); };
  assert.equal(absentWait(G, s, room, now), 'none', 'three people still to answer');
  go('p0'); go('p1');
  assert.equal(absentWait(G, s, room, now), 'none', 'one person still to answer');
  go('p2');
  assert.equal(absentWait(G, s, room, now), 'clock', 'only the absent player is left');
  assert.equal(absentWait(G, s, ps, now), 'none', 'nobody is marked away');
  assert.equal(s.scores?.p3 ?? 0, 0, 'asking changes nothing in the real game');
}
// A turn that belongs to someone who left, with nothing for the others to do.
{
  const [G, s, ps] = mk('agents', 4), cap = s.captain[s.turn];
  assert.equal(absentWait(G, s, ps.map(p => ({ ...p, away: p.pid === cap }))), 'clock');
  assert.equal(absentWait(G, s, ps.map(p => ({ ...p, away: p.pid !== cap }))), 'none');
}
// Word Turf: a captain who gives no clue hands the job on, so a team whose captain left still plays.
{
  const [G, s] = mk('agents', 6), t = s.turn, cap = s.captain[t];
  G.tick(s, s.deadline + 1); assert.notEqual(s.captain[t], cap, 'the next captain');
}
// Medal Rush: joining while the medals are up used to break the phone.
{
  const [G, s] = mk('medals', 2); let t = Date.now(), k = 0;
  while (s.phase !== 'result' && k++ < 4000) { t += 500; G.tick(s, t, () => 0.5); if (!(s.deadline > t)) G.hostAct(s, 'next', t, () => 0.5); }
  assert.equal(s.phase, 'result'); G.addPlayer(s, { pid: 'late', name: 'Late' });
  assert.equal(G.phoneView(s, 'late', t).phase, 'wait');
}
// Somebody who left for good must not do well on automatic answers (play-test, 23 Dec: 120% of an average player in Bracket
// Battle, and a win in Stone Face). Whole games with bots, the last player never taps; first rounds may still count.
{
  const { loadBots, botView } = await import('../js/games/bot-brain.js'); await loadBots(); const real = Date.now;
  for (const id of ['bracket', 'straight', 'sound', 'faker', 'ducks']) {
    let sum = 0, ended = 0;
    for (let r = 1; r <= 10; r++) {
      let q = r * 7919; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, [G, s] = mk(id, 6), pids = s.players.map(p => p.pid), gone = pids[5], w = {}; let t = real(), key = '', at = t, did = t; const t0 = t; Date.now = () => t;
      while (s.phase !== 'over' && t - t0 < 5.4e6) {
        const kf = () => [s.phase, s.round, s.turn, s.m, s.tg?.step, s.tg?.wave].join(); if (kf() !== key) { key = kf(); at = t; } let any = false;
        for (const pid of pids) { if (pid === gone) continue; const a = G.botAct?.(botView(G, s, pid, t), rnd); if (!a) continue; any = true; const { _now, ...m } = a; if (!_now) { w[pid] ??= t + 1500 + rnd() * 5000; if (t < w[pid]) continue; delete w[pid]; } G.act(s, pid, m, t, rnd); did = t; if (kf() !== key) break; }
        if (kf() === key) G.tick(s, t, rnd);
        if (kf() === key && !(s.deadline > t) && !any && t - Math.max(at, did) > 6500) { G.hostAct(s, 'next', t, rnd); did = t; }
        t += 500;
      }
      Date.now = real; if (s.phase === 'over') ended++; const o = pids.slice(0, 5).reduce((a, p) => a + s.scores[p], 0) / 5; sum += o ? s.scores[gone] / o : 0;
    }
    assert.equal(ended, 10, id + ' ends'); assert.ok(sum / 10 < 0.5, `${id}: somebody who left scores ${Math.round(sum * 10)}% of a player`);
  }
}
console.log('absent: ok');
