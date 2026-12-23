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
console.log('absent: ok');
