// Odd Hand Out: points wait for the faker's last try (review 7 Dec: a chip that moved after a try gave the faker away),
// phones hear the result only after the TV's beats, and GO comes to the phones with the TV's GO.
import * as G from '../js/games/faker.js';
import assert from 'node:assert';
for (let g = 0; g < 300; g++) {
  const n = 4 + (g % 9);
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(ps, Math.random, null, {}); let t = Date.now(), guard = 0, before = { ...s.scores };
  while (s.phase !== 'over' && guard++ < 2000) {
    if (s.phase === 'go') { assert.equal(G.phoneView(s, 'p0').goNow, t >= s.goAt ? s.goNow : false); }
    if (s.phase === 'vote') for (const p of ps) { const v = G.phoneView(s, p.pid); const a = G.botAct(v); if (a) G.act(s, p.pid, a, t); }
    if (s.phase === 'result') {
      if (!s.result.last) assert.deepEqual(s.scores, before, 'no points before the last try');
      if (!s.result.shown) assert.equal(G.phoneView(s, 'p0').caught, undefined, 'phones wait for the beats');
      before = { ...s.scores };
    }
    t += 700; G.tick(s, t);
  }
  assert.equal(s.phase, 'over', 'game ends');
}
console.log('ok faker');
// A round per player up to 8 (C110), each faker a different player; our own three kinds (C010).
for (const n of [4, 6, 8, 12]) {
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(ps, Math.random, null, {});
  assert.equal(s.rounds, Math.min(n, 8));
  assert.equal(new Set(s.fakers.slice(0, s.rounds)).size, s.rounds, 'no one fakes twice');
}
assert.deepEqual(Object.keys(G.TASKS).sort(), ['look', 'sit', 'thumbs']);
for (const t of Object.values(G.TASKS)) assert.ok(t.list.length >= 30 && t.list.every(x => x.length === 2 && x[0] !== x[1] && x.every(y => !/raise your hand|point at|fingers/i.test(y))));
// Nobody knows (11 Dec): before the TV shows the room's instruction no phone is told who is odd; the odd one reads the
// twin, everyone else the room's; from the talk on, only the odd one's phone holds a different line; one try a round.
for (let g = 0; g < 50; g++) {
  const ps = Array.from({ length: 6 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(ps, Math.random, null, {});
  for (const p of ps) { const v = G.phoneView(s, p.pid); assert.equal(v.fake, undefined); assert.equal(v.text, p.pid === s.faker ? s.twin : s.text); }
  assert.notEqual(s.text, s.twin);
  let t = Date.now(); G.hostAct(s, 'next', t); G.hostAct(s, 'next', t);
  assert.equal(s.phase, 'talk');
  for (const p of ps) { const v = G.phoneView(s, p.pid); assert.equal(v.fake, undefined); assert.equal(v.mine, p.pid === s.faker ? s.twin : null); }
  G.hostAct(s, 'next', t); for (const p of ps) G.act(s, p.pid, G.botAct(G.phoneView(s, p.pid)), t);
  assert.equal(s.phase, 'result'); assert.ok(s.result.last, 'one try a round');
}
console.log('ok faker rounds and kinds');
// The final round (Tom, 11 Dec): the last round gives the twin to two phones; every point in it counts double.
for (let g = 0; g < 200; g++) {
  const n = 5 + (g % 8), ps = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(ps, Math.random, null, {}); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    if (s.phase === 'read') {
      const fin = s.r === s.rounds - 1;
      assert.equal(G.isFinal(s), fin && s.rounds >= 3);
      assert.equal(s.odd.length, G.isFinal(s) ? 2 : 1);
      assert.equal(new Set(s.odd).size, s.odd.length, 'two different odd ones');
      for (const p of ps) assert.equal(G.phoneView(s, p.pid).text, s.odd.includes(p.pid) ? s.twin : s.text);
    }
    if (s.phase === 'vote') {
      const before = { ...s.scores };
      // Everyone (but the odd ones) votes for the first odd one: that one is caught, a right vote pays 2 × 2 in the final.
      for (const p of ps) G.act(s, p.pid, { type: 'vote', pick: p.pid === s.odd[0] ? s.odd[s.odd.length - 1] === p.pid ? ps.find(q => q.pid !== p.pid).pid : s.odd[s.odd.length - 1] : s.odd[0] }, t);
      if (s.phase === 'result') {
        const x = s.result.final ? 2 : 1, voter = ps.find(p => !s.odd.includes(p.pid)).pid;
        assert.equal(s.scores[voter] - before[voter], 2 * x, 'a right vote on a caught odd one');
        assert.ok(s.result.caughtN >= 1);
      }
    }
    t += 700; G.tick(s, t);
  }
  assert.equal(s.phase, 'over');
}
console.log('ok faker final');

// A player who isn't in the room poses on the phone (Tom, 25 Dec): nothing shows before everyone is frozen, the card waits
// for them, and the pose never says whose card was odd. Bots pose the same way.
for (const kind of ['sit', 'look', 'thumbs', 'sit', 'look', 'thumbs']) {
  const ps = ['a', 'b', 'c', 'bot-1'].map(p => ({ pid: p, name: p.toUpperCase() })); let t = Date.now();
  const s = G.setup(ps, Math.random, null, {}); s.kind = kind; [s.text, s.twin] = G.TASKS[kind].list[0];
  assert.deepEqual(s.remote, { 'bot-1': true });
  G.act(s, 'a', { type: 'remote', on: true }, t); assert.ok(G.phoneView(s, 'a').remote);
  G.act(s, 'b', { type: 'remote', on: true }, t); G.act(s, 'b', { type: 'remote', on: false }, t); assert.ok(!G.phoneView(s, 'b').remote);
  G.hostAct(s, 'next', t); G.act(s, 'a', { type: 'pose', pose: 'up' }, t); assert.deepEqual(s.pose, {}, 'not before GO');
  t = s.goAt; G.tick(s, t); assert.equal(s.goNow, true);
  G.act(s, 'c', { type: 'pose', pose: 'up' }, t); assert.deepEqual(s.pose, {}, 'only somebody remote');
  G.act(s, 'a', { type: 'pose', pose: kind === 'look' ? 'a' : 'zzz' }, t); assert.deepEqual(s.pose, {}, 'only a real pose');
  G.act(s, 'c', { type: 'show' }, t); assert.equal(s.phase, 'go', 'the card waits for the remote players'); assert.match(G.tvView(s, t).waitFor, /A.*BOT-1/);
  G.act(s, 'bot-1', G.botAct(G.phoneView(s, 'bot-1')), t); assert.ok(s.pose['bot-1']);
  G.act(s, 'a', { type: 'pose', pose: kind === 'look' ? 'c' : 'down' }, t); assert.equal(G.tvView(s, t).poses, undefined, 'hidden while people are still moving');
  assert.equal(G.phoneView(s, 'c').waitFor, undefined);
  G.act(s, 'c', { type: 'show' }, t); assert.equal(s.phase, 'talk');
  assert.deepEqual(G.tvView(s, t).poses[0], { name: 'A', did: { sit: '🪑 stayed seated', look: '👀 C', thumbs: '👎 down' }[kind] }); assert.equal(G.tvView(s, t).poses.length, 2);
  assert.equal(G.setup(ps, Math.random, s, {}).remote.a, true, 'the next game remembers');
}
{ // a whole table of remote players needs nobody to tap Show the card; a remote player who never taps doesn't hold it past the clock
  const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), s = G.setup(ps, Math.random, { remote: { a: 1, b: 1, c: 1, d: 1 } }, {}); let t = Date.now();
  G.hostAct(s, 'next', t); t = s.goAt; G.tick(s, t); for (const p of ps) G.act(s, p.pid, G.botAct(G.phoneView(s, p.pid)), t); assert.equal(s.phase, 'talk');
  const q = G.setup(ps, Math.random, { remote: { a: 1 } }, {}); t = Date.now(); G.hostAct(q, 'next', t); G.tick(q, q.goAt); G.tick(q, q.deadline); assert.equal(q.phase, 'talk'); assert.equal(G.tvView(q).poses[0].did, 'no pose');
}
console.log('ok faker remote');
