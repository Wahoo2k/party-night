// The Cookie Jar (fair share): three cookies each and three spare, one or two extra to sneak, everyone says what they
// found, and every vote for a thief costs the thief what they sneaked.
import assert from 'node:assert';
import * as G from '../js/games/cookiejar.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'N' + i }));
const idx = (s, pid) => s.players.findIndex(p => p.pid === pid);
const run = (s, t) => { for (let i = 0; i < 80 && s.phase === 'count'; i++) { t += 6000; G.tick(s, t); } return t; };
const inOrder = (s, order) => { s.lanes[0].order = order; s.order = order; s.found = { [order[0]]: s.lanes[0].size }; };
const take = (s, t, takes) => { for (const p of [...s.order]) { const n = Math.min(takes[p] ?? 3, s.lanes[0].left); G.act(s, p, { type: 'take', n }, t); } };
{
  const s = G.setup(P(4)); let t = Date.now(); inOrder(s, ['p0', 'p1', 'p2', 'p3']);
  assert.equal(s.phase, 'pass'); assert.equal(s.max, 5); assert.equal(s.lanes[0].size, 15);
  // only the player at the jar learns what is left
  assert.equal(G.phoneView(s, 'p0').jarLeft, 15); assert.equal(G.phoneView(s, 'p1').jarLeft, undefined);
  assert.ok(!/jarLeft|missing/.test(JSON.stringify(G.tvView(s, t))), 'the TV does not know what is left while the jar goes round');
  G.act(s, 'p1', { type: 'take', n: 3 }, t); assert.equal(s.takes.p1, undefined, 'wait your turn');
  for (const n of [0, 2, 6]) G.act(s, 'p0', { type: 'take', n }, t); assert.equal(s.takes.p0, undefined, 'a share, or one or two extra');
  G.act(s, 'p0', { type: 'take', n: 3 }, t); G.act(s, 'p1', { type: 'take', n: 5 }, t);
  const v2 = G.phoneView(s, 'p2'); assert.equal(v2.jarLeft, 7); assert.equal(v2.should, 9);
  t += 60000; G.tick(s, t); assert.equal(s.takes.p2, 3, 'time out at the jar: a fair share');
  G.act(s, 'p3', { type: 'take', n: 3 }, t); assert.equal(s.phase, 'claim'); assert.equal(s.lanes[0].left, 1);
  assert.equal(s.claims.p0, 15, 'everyone knows the first player found a full jar'); assert.equal(G.phoneView(s, 'p0').claims, undefined);
  { const v = G.tvView(s, t); assert.equal(v.missing, 2); assert.ok(v.players.every(p => p.take === null && p.claim === null), 'takes and numbers stay hidden'); }
  assert.deepEqual(G.phoneView(s, 'p1').claims, [9, 10, 11, 12]); assert.deepEqual(G.phoneView(s, 'p2').claims, [4, 5, 6, 7, 8, 9]);
  G.act(s, 'p1', { type: 'claim', n: 10 }, t);   // the thief says two were gone already
  G.act(s, 'p2', { type: 'claim', n: 7 }, t); G.act(s, 'p3', { type: 'claim', n: 4 }, t); assert.equal(s.phase, 'vote');
  assert.deepEqual(G.breaks(s).map(b => [b.from, b.to, b.off]), [['p0', 'p1', 2]], 'the numbers stop adding up between the thief and the player before');
  G.act(s, 'p1', { type: 'vote', i: 1 }, t); assert.equal(s.votes.p1, undefined, 'no voting for yourself');
  G.act(s, 'p2', { type: 'vote', i: 0 }, t); G.act(s, 'p2', { type: 'vote', i: 1 }, t); assert.equal(s.votes.p2, 'p1', 'a vote can move');
  G.act(s, 'p0', { type: 'vote', i: 1 }, t); G.act(s, 'p3', { type: 'vote', i: 0 }, t); G.act(s, 'p1', { type: 'vote', i: 0 }, t);
  assert.equal(s.phase, 'vote', 'the room gets time to argue'); t += G.TIMES.voteMin; G.tick(s, t); assert.equal(s.phase, 'count'); assert.equal(s.thief, null, 'a tie names nobody');
  t = run(s, t); assert.equal(s.phase, 'result');
  assert.deepEqual(s.scores, { p0: 500, p1: 100, p2: 500, p3: 300 }, 'each right vote takes the two sneaked; a wrong one costs nothing');
}
{ // nobody sneaks: no claims, no vote. A thief never loses more than the jar gave them. The last jar doubles.
  const s = G.setup(P(6)); let t = Date.now(); take(s, t, {}); assert.equal(s.phase, 'count'); assert.ok(G.tvView(s, t).verdict.clean);
  t = run(s, t); assert.ok(s.result.clean); assert.ok(Object.values(s.scores).every(x => x === 300)); G.hostAct(s, 'next', t);
  while (s.n < s.max) { G.hostAct(s, 'next', t); }
  assert.equal(s.phase, 'pass'); const b = { ...s.scores }; inOrder(s, ['p0', 'p1', 'p2', 'p3', 'p4', 'p5']); take(s, t, { p5: 5 });
  assert.equal(s.phase, 'claim'); G.hostAct(s, 'next', t); assert.equal(s.phase, 'vote');
  assert.deepEqual(G.breaks(s).map(x => [x.from, x.to, x.off]), [['p0', null, 2]], 'players who said nothing are passed over');
  for (const p of ['p0', 'p1', 'p2', 'p3', 'p4']) G.act(s, p, { type: 'vote', i: 5 }, t); G.hostAct(s, 'next', t); assert.equal(s.thief, 'p5');
  t = run(s, t); assert.ok(s.result.guilty); assert.equal(s.scores.p5 - b.p5, 0); assert.equal(s.scores.p0 - b.p0, (3 + 2) * G.UNIT * G.FINAL);
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
  assert.deepEqual([G.jarsFor(3), G.jarsFor(6), G.jarsFor(6, { short: true }), G.jarsFor(6, { long: true })], [5, 4, 3, 6]);
}
{ // the guess while you wait: about the player at the jar, once, never at your own turn, and it pays at the result
  const s = G.setup(P(4)); let t = Date.now(); inOrder(s, ['p0', 'p1', 'p2', 'p3']);
  G.act(s, 'p0', { type: 'hunch', at: 0, sneak: 1 }, t); assert.equal(s.hunch.p0, undefined, 'not about yourself');
  G.act(s, 'p1', { type: 'hunch', at: 0, sneak: 1 }, t); G.act(s, 'p1', { type: 'hunch', at: 0, sneak: 0 }, t); assert.equal(s.hunch.p1.p0, 1, 'one guess');
  G.act(s, 'p2', { type: 'hunch', at: 0, sneak: 0 }, t); assert.ok(!/hunch/.test(JSON.stringify(G.tvView(s, t))), 'the TV never shows guesses');
  G.act(s, 'p0', { type: 'take', n: 5 }, t); G.act(s, 'p3', { type: 'hunch', at: 0, sneak: 1 }, t); assert.equal(s.hunch.p3, undefined, 'too late once they have taken');
  G.act(s, 'p3', { type: 'hunch', at: 1, sneak: 0 }, t); take(s, t, {}); while (s.phase !== 'result') { t += 60000; G.tick(s, t); }
  assert.deepEqual([s.result.hunch.p1, s.result.hunch.p2, s.result.hunch.p3], [G.HUNCH.sneak, 0, G.HUNCH.fair]); assert.equal(s.scores.p1, 300 + G.HUNCH.sneak);
}
let fails = 0, caught = 0, jars = 0, clean = 0;
for (let g = 0; g < 300; g++) {
  const n = 3 + (g % 10), ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(ps, Math.random, null, { short: g % 3 === 0, long: g % 3 === 1 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 6000) {
    for (const p of ps) { const a = G.botAct(G.phoneView(st, p.pid)); if (a) G.act(st, p.pid, a, tt); }
    const v = G.tvView(st, tt); JSON.stringify(v); G.narration(st); G.cue(st); G.cueEvent(st); G.audienceView(st, 'x'); G.audienceTv(st); G.moments(v);
    const was = st.phase; tt += 1000; G.tick(st, tt);
    // every sneaked cookie shows as a missing one
    if (was === 'pass' && st.phase !== 'pass') assert.equal(st.phase === 'claim', ps.some(p => st.takes[p.pid] > G.SHARE));
    if (was === 'count' && st.phase === 'result') { jars++; if (st.result.guilty) caught++; if (st.result.clean) clean++; }
  }
  if (st.phase !== 'over') fails++;
  assert.ok(Object.values(st.scores).every(x => x >= 0 && x % 10 === 0));
}
{ // Tom, 22 Dec: "why they would not just bet max". Always sneaking two must not be the way to win, even at a table that
  // votes at random; and playing fair must stay a real choice. Everyone else sneaks two in three jars of ten.
  const N = 1500, win = kind => { let w = 0; for (let g = 0; g < N; g++) {
    const ps = P(4), s = G.setup(ps); let t = 1e6;
    while (s.phase !== 'over') {
      if (s.phase === 'pass') { const p = s.order[s.turn], left = s.lanes[0].left, o = G.takesFor(left); G.act(s, p, { type: 'take', n: (p === 'p0' ? kind === 'max' : Math.random() < 0.3) ? o.at(-1) : o[0] }, t); }
      else if (s.phase === 'vote') { for (const p of ps) { let i; do i = Math.floor(Math.random() * 4); while (i === idx(s, p.pid)); G.act(s, p.pid, { type: 'vote', i }, t); } G.hostAct(s, 'next', t); }
      else G.hostAct(s, 'next', t);
    }
    const top = Math.max(...Object.values(s.scores)), tied = Object.values(s.scores).filter(x => x === top).length; if (s.scores.p0 === top) w += 1 / tied;
  } return w / N; };
  const max = win('max'), fair = win('fair'); console.log('always max wins', max.toFixed(2), 'always fair wins', fair.toFixed(2), '(an even game is 0.25)');
  assert.ok(max < 0.3, 'always sneaking the max must not pay'); assert.ok(fair > 0.18, 'a fair player can win');
}
console.log('cookiejar fails', fails, 'thief caught', (caught / jars).toFixed(2), 'clean jars', (clean / jars).toFixed(2));
process.exit(fails ? 1 : 0);
