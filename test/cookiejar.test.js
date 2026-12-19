// The Cookie Jar (pass-the-jar): everyone promises, the jar goes round smallest promise first and only the player at the jar
// learns what is left, the room votes for a Cookie Thief, and the truth comes out in the count.
import assert from 'node:assert';
import * as G from '../js/games/cookiejar.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'N' + i }));
const run = (s, t) => { for (let i = 0; i < 80 && s.phase === 'count'; i++) { t += 6000; G.tick(s, t, () => 0.5); } return t; };
const idx = (s, pid) => s.players.findIndex(p => p.pid === pid);
// plays one jar: promises, takes (by pid), votes (pid -> pid or '')
function jar(s, t, promises, takes, votes) {
  for (const [p, n] of Object.entries(promises)) G.act(s, p, { type: 'promise', n }, t);
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'pass');
  while (s.phase === 'pass') { const p = s.order[s.turn]; G.act(s, p, { type: 'take', n: Math.min(takes[p] ?? 0, s.left) }, t); }
  assert.equal(s.phase, 'vote');
  for (const [p, to] of Object.entries(votes)) G.act(s, p, { type: 'vote', i: to ? idx(s, to) : -1 }, t);
  if (s.phase === 'vote') G.hostAct(s, 'next', t);
  return run(s, t);
}
{
  const s = G.setup(P(4)); let t = Date.now();
  assert.equal(s.phase, 'talk'); assert.equal(s.jars.length, 5); assert.ok(s.jars.at(-1).double);
  s.jars[0] = { size: 16, base: 16 }; s.left = 16;
  assert.equal(G.capOf(s), 8, 'nobody may take more than double an even share');
  G.act(s, 'p0', { type: 'promise', n: 9 }, t); assert.equal(s.promises.p0, undefined);
  G.act(s, 'p0', { type: 'promise', n: 3 }, t); G.act(s, 'p1', { type: 'promise', n: 4 }, t);
  assert.equal(G.tvView(s, t).players[0].promise, 3, 'a promise shows on the TV');
  G.act(s, 'p0', { type: 'take', n: 2 }, t); assert.equal(s.takes.p0, undefined, 'no taking while the room talks');
  G.hostAct(s, 'next', t, () => 0.99); assert.equal(s.phase, 'pass');
  assert.equal(s.promises.p2, 4, 'nobody skips the promise: an even share');
  assert.equal(s.order[0], 'p0', 'smallest promise goes to the jar first');
  for (let i = 1; i < s.order.length; i++) assert.ok(s.promises[s.order[i - 1]] <= s.promises[s.order[i]], 'order runs smallest promise to biggest');
  // only the player at the jar learns what is left
  const first = s.order[0], second = s.order[1];
  assert.equal(G.phoneView(s, first).jarLeft, 16); assert.equal(G.phoneView(s, second).jarLeft, undefined);
  assert.ok(!JSON.stringify(G.tvView(s, t)).includes('jarLeft'), 'the TV does not know what is left while the jar goes round');
  G.act(s, second, { type: 'take', n: 1 }, t); assert.equal(s.takes[second], undefined, 'wait your turn');
  G.act(s, first, { type: 'take', n: 9 }, t); assert.equal(s.takes[first], undefined, 'over the cap');
  G.act(s, first, { type: 'take', n: 8 }, t); assert.equal(s.left, 8); assert.equal(G.phoneView(s, second).jarLeft, 8);
  assert.equal(G.phoneView(s, first).jarLeft, undefined); assert.equal(G.phoneView(s, first).saw, 16);
  G.act(s, second, { type: 'take', n: 8 }, t); const third = s.order[2];
  G.act(s, third, { type: 'take', n: 1 }, t); assert.equal(s.takes[third], undefined, 'the jar is empty');
  t += 60000; G.tick(s, t); assert.equal(s.takes[third], 0, 'time out at the jar: no cookies');
  G.act(s, s.order[3], { type: 'take', n: 0 }, t); assert.equal(s.phase, 'vote');
  { const v = G.tvView(s, t); assert.equal(v.jarLeft, 0); assert.equal(v.gone, 16); assert.ok(v.players.every(p => p.take === null), 'takes stay hidden until the count'); }
  G.act(s, first, { type: 'vote', i: idx(s, first) }, t); assert.equal(s.votes[first], undefined, 'no voting for yourself');
}
{ // guilty: the thief's cookies from this jar go round the players who voted for them
  const s = G.setup(P(4)); let t = Date.now(); s.jars[0] = { size: 16, base: 16 }; s.left = 16;
  t = jar(s, t, { p0: 3, p1: 3, p2: 3, p3: 3 }, { p0: 6, p1: 3, p2: 3, p3: 3 }, { p1: 'p0', p2: 'p0', p3: '', p0: 'p1' });
  assert.equal(s.phase, 'result'); assert.equal(s.thief, 'p0'); assert.ok(s.result.guilty);
  assert.deepEqual(s.scores, { p0: 0, p1: 600, p2: 600, p3: 300 }); assert.equal(s.carry, 1);
  assert.equal(G.phoneView(s, 'p0').result.me, true);
  G.hostAct(s, 'next', t); assert.equal(s.n, 2); assert.equal(s.jars[1].size, s.jars[1].base + 1, 'leftovers go into the next jar');
  // innocent: each accuser pays the accused a cookie, and the real thief keeps the lot
  s.jars[1] = { size: 16, base: 16 }; s.left = 16;
  t = jar(s, t, { p0: 3, p1: 3, p2: 3, p3: 3 }, { p0: 3, p1: 3, p2: 3, p3: 5 }, { p1: 'p0', p2: 'p0', p3: 'p0', p0: 'p3' });
  assert.equal(s.thief, 'p0'); assert.equal(s.result.guilty, false);
  assert.deepEqual(s.scores, { p0: 0 + 300 + 300, p1: 600 + 300 - 100, p2: 600 + 300 - 100, p3: 300 + 500 - 100 });
  G.hostAct(s, 'next', t);
  // an honest room: no thief, a cookie for everyone; a tie or too few votes convicts nobody
  s.jars[2] = { size: 16, base: 16 }; s.left = 16; const b = { ...s.scores };
  t = jar(s, t, { p0: 3, p1: 3, p2: 3, p3: 3 }, { p0: 3, p1: 2, p2: 3, p3: 3 }, { p0: 'p1', p1: 'p0', p2: '', p3: '' });
  assert.equal(s.thief, null); assert.ok(s.result.honest); assert.equal(s.scores.p1 - b.p1, 300); assert.equal(s.scores.p0 - b.p0, 400);
  while (s.n < s.max) { G.hostAct(s, 'next', t); if (s.phase === 'count') t = run(s, t); }
  s.jars[s.max - 1].size = 20; s.left = 20; const c = s.scores.p0;
  t = jar(s, t, { p0: 2, p1: 2, p2: 2, p3: 2 }, { p0: 2, p1: 2, p2: 2, p3: 3 }, {});
  assert.equal(s.scores.p0 - c, 2 * G.UNIT * G.FINAL, 'the last jar counts double'); assert.ok(!s.result.honest);
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
}
let fails = 0, caught = 0, jars = 0, honest = 0;
for (let g = 0; g < 400; g++) {
  const n = 3 + (g % 10), ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(ps, Math.random, null, { short: g % 3 === 0, long: g % 3 === 1 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 6000) {
    for (const p of ps) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    const v = G.tvView(st, tt); JSON.stringify(v); G.narration(st); G.cue(st); G.cueEvent(st); G.audienceView(st, 'x'); G.audienceTv(st); G.moments(v);
    const was = st.phase; tt += 1000; G.tick(st, tt);
    if (was === 'count' && st.phase === 'result') { jars++; if (st.result.guilty) caught++; if (st.result.honest) honest++; assert.equal(Object.values(st.takes).reduce((a, b) => a + b, 0), st.result.taken); assert.ok(st.result.left >= 0); }
  }
  if (st.phase !== 'over') fails++;
  assert.ok(Object.values(st.scores).every(x => x >= 0 && x % 100 === 0));
}
console.log('cookiejar fails', fails, 'thief caught', (caught / jars).toFixed(2), 'honest rooms', (honest / jars).toFixed(2));
process.exit(fails ? 1 : 0);
{ // Tom's flags 19 Dec: fewer jars in bigger rooms; live accusations on the TV; tiles in jar order
  assert.equal(G.jarsFor(3), 5); assert.equal(G.jarsFor(6), 4); assert.equal(G.jarsFor(6, { short: true }), 3); assert.equal(G.jarsFor(6, { long: true }), 6);
  const s = G.setup(P(5)); let t = Date.now();
  for (const [i, p] of s.players.entries()) G.act(s, p.pid, { type: 'promise', n: [3, 0, 2, 1, 2][i] }, t);
  G.hostAct(s, 'next', t);
  const pv = G.tvView(s, t); assert.deepEqual(pv.players.map(p => p.pos), [1, 2, 3, 4, 5], 'tiles stand in jar order'); assert.equal(pv.players[0].name, s.players[1].name);
  while (s.phase === 'pass') G.act(s, s.order[s.turn], { type: 'take', n: 0 }, t);
  G.act(s, 'p0', { type: 'vote', i: 2 }, t); G.act(s, 'p1', { type: 'vote', i: 2 }, t);
  const vv = G.tvView(s, t); assert.equal(vv.players.find(p => p.name === s.players[2].name).votes, 2, 'live accusations'); assert.equal(vv.players.find(p => p.name === s.players[0].name).votes, 0);
}
