// The Cookie Jar: promises are public and not binding, takes are secret until the count, the jar smashes only when the
// room takes more than it holds, leftovers carry over, the last jar counts double, and many bot games always finish.
import assert from 'node:assert';
import * as G from '../js/games/cookiejar.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'N' + i }));
const run = (s, t) => { for (let i = 0; i < 60 && s.phase === 'count'; i++) { t += 4000; G.tick(s, t); } return t; };
{
  const s = G.setup(P(4)); let t = Date.now();
  assert.equal(s.phase, 'talk'); assert.equal(s.jars.length, 6); assert.ok(s.jars.at(-1).double); assert.ok(!s.jars[0].mystery && !s.jars.at(-1).mystery);
  assert.equal(s.jars.filter(j => j.mystery).length, 1);
  s.jars[0] = { size: 16, base: 16 }; s.jars[1] = { size: 16, base: 16 };
  G.act(s, 'p0', { type: 'promise', n: 2 }, t); G.act(s, 'p0', { type: 'promise', n: 3 }, t); G.act(s, 'p1', { type: 'promise', n: 99 }, t);
  assert.equal(s.promises.p0, 3); assert.equal(s.promises.p1, undefined);
  assert.equal(G.tvView(s, t).players[0].promise, 3, 'a promise shows on the TV');
  G.act(s, 'p0', { type: 'take', n: 5 }, t); assert.equal(s.takes.p0, undefined, 'no taking while the room talks');
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'pick');
  G.act(s, 'p0', { type: 'take', n: 5 }, t); G.act(s, 'p0', { type: 'take', n: 1 }, t); assert.equal(s.takes.p0, 5, 'a take is final');
  G.act(s, 'p1', { type: 'take', n: 11 }, t); G.act(s, 'p1', { type: 'take', n: 2.5 }, t); assert.equal(s.takes.p1, undefined);
  { const v = G.tvView(s, t); assert.ok(v.players.every(p => p.take === null), 'takes stay hidden on the TV'); assert.ok(!JSON.stringify(G.phoneView(s, 'p1')).includes('"takes"')); assert.equal(G.phoneView(s, 'p1').take, null); }
  G.act(s, 'p1', { type: 'take', n: 4 }, t); G.act(s, 'p2', { type: 'take', n: 3 }, t); G.act(s, 'p3', { type: 'take', n: 2 }, t);
  assert.equal(s.phase, 'count'); assert.equal(G.tvView(s, t).players.filter(p => p.take !== null).length, 0);
  t += 3000; G.tick(s, t); assert.equal(G.tvView(s, t).players.filter(p => p.take !== null).length, 1, 'one player at a time');
  t = run(s, t); assert.equal(s.phase, 'result'); assert.ok(!s.result.smashed);
  assert.deepEqual(s.scores, { p0: 500, p1: 400, p2: 300, p3: 200 }); assert.equal(s.carry, 2); assert.equal(s.broke.p0, 1);
  G.hostAct(s, 'next', t); assert.equal(s.n, 2); assert.equal(s.jars[1].size, 18, 'leftovers go into the next jar');
  // over the limit: nobody scores, nothing carries, the count stops at the take that breaks it
  G.hostAct(s, 'next', t); for (const p of ['p0', 'p1', 'p2', 'p3']) G.act(s, p, { type: 'take', n: 5 }, t);
  t = run(s, t); assert.ok(s.result.smashed); assert.deepEqual(s.scores, { p0: 500, p1: 400, p2: 300, p3: 200 }); assert.equal(s.carry, 0);
  // exactly the limit is safe; someone who never takes gets none
  G.hostAct(s, 'next', t); s.jars[2] = { size: 12, base: 12 }; G.hostAct(s, 'next', t);
  for (const p of ['p0', 'p1', 'p2']) G.act(s, p, { type: 'take', n: 4 }, t);
  G.hostAct(s, 'next', t); t = run(s, t); assert.ok(!s.result.smashed); assert.equal(s.takes.p3, 0); assert.equal(s.scores.p0, 900);
}
// the last jar counts double; a mystery jar hides its size until it is opened
{
  const s = G.setup(P(3), Math.random, null, { short: true }); let t = Date.now();
  assert.equal(s.max, 4); const mi = s.jars.findIndex(j => j.mystery); assert.equal(mi, 2);
  while (s.n < 3) { G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); t = run(s, t); G.hostAct(s, 'next', t); }
  assert.ok(G.tvView(s, t).jar.mystery); assert.equal(G.tvView(s, t).jar.size, null); assert.equal(G.phoneView(s, 'p0').jar.size, null);
  const j = s.jars[2]; assert.ok(j.lo <= j.size && j.size <= j.hi); j.size = 20;
  G.hostAct(s, 'next', t); for (const p of ['p0', 'p1', 'p2']) G.act(s, p, { type: 'take', n: 10 }, t);
  for (let i = 0; i < 3; i++) { t += 4000; G.tick(s, t); assert.equal(G.tvView(s, t).jar.size, null, 'still covered during the count'); }
  assert.equal(s.stage, 'lid'); t = run(s, t); assert.ok(s.result.smashed); assert.equal(G.tvView(s, t).jar.size, j.size);
  while (s.n < 4) { G.hostAct(s, 'next', t); if (s.phase === 'count') t = run(s, t); }
  s.jars[3].size = 30; G.hostAct(s, 'next', t); for (const p of ['p0', 'p1', 'p2']) G.act(s, p, { type: 'take', n: 3 }, t);
  const before = s.scores.p0; t = run(s, t); assert.equal(s.scores.p0 - before, 3 * G.UNIT * G.FINAL);
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
}
// Payback: take more than you promised and you wear crumbs; whoever promised and kept it swipes one cookie from you
// before the next jar. Staying quiet earns no swipe, a swipe never takes more than the marked player has.
{
  const s = G.setup(P(4)); let t = Date.now(); s.jars[0] = { size: 40, base: 40 }; s.scores.p0 = 100;
  G.act(s, 'p0', { type: 'promise', n: 2 }, t); G.act(s, 'p1', { type: 'promise', n: 3 }, t); G.act(s, 'p2', { type: 'promise', n: 3 }, t);
  G.hostAct(s, 'next', t); G.act(s, 'p0', { type: 'take', n: 0 }, t); s.takes.p0 = 4; G.act(s, 'p1', { type: 'take', n: 3 }, t); G.act(s, 'p2', { type: 'take', n: 2 }, t); G.act(s, 'p3', { type: 'take', n: 9 }, t);
  s.takes.p0 = 4; t = run(s, t); assert.equal(s.phase, 'result'); assert.deepEqual(s.result.marked, ['p0']); assert.deepEqual(s.result.honest, ['p1', 'p2']);
  { const v = G.tvView(s, t); assert.ok(v.players[0].crumb && !v.players[3].crumb); assert.equal(v.players[3].score, 900, 'running totals on the TV'); }
  const p0 = s.scores.p0;
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'payback'); assert.equal(s.stage, 'choose');
  G.act(s, 'p3', { type: 'swipe', i: 0 }, t); assert.equal(s.swipes.p3, undefined, 'no promise, no swipe');
  G.act(s, 'p0', { type: 'swipe', i: 0 }, t); assert.equal(s.swipes.p0, undefined);
  G.act(s, 'p1', { type: 'swipe', i: 5 }, t); assert.equal(s.swipes.p1, undefined);
  assert.ok(G.phoneView(s, 'p1').pay.can && !G.phoneView(s, 'p3').pay.can && G.phoneView(s, 'p0').pay.crumb);
  G.act(s, 'p1', { type: 'swipe', i: 0 }, t); assert.ok(G.tvView(s, t).players[1].swiped); assert.equal(G.tvView(s, t).players[1].got, undefined, 'who swiped whom waits for the reveal');
  G.act(s, 'p2', { type: 'swipe', i: 0 }, t); assert.equal(s.stage, 'show');
  assert.equal(s.scores.p0, p0 - 200); assert.equal(s.scores.p1, 400); assert.equal(s.scores.p2, 300);
  assert.equal(G.tvView(s, t).players[0].lost, 200); assert.equal(G.phoneView(s, 'p0').pay.hits, 2);
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'talk'); assert.equal(s.n, 2);
  { // one extra cookie costs at most two swipes, however many kept their word
    const q = G.setup(P(6)); q.jars[0] = { size: 60, base: 60 }; for (const p of q.players) G.act(q, p.pid, { type: 'promise', n: 3 }, t);
    G.hostAct(q, 'next', t); for (const p of q.players) G.act(q, p.pid, { type: 'take', n: p.pid === 'p0' ? 4 : 3 }, t);
    let u = run(q, t); G.hostAct(q, 'next', u); for (const p of q.players.slice(1)) G.act(q, p.pid, { type: 'swipe', i: 0 }, u);
    assert.equal(q.stage, 'show'); assert.equal(q.scores.p0, 200); assert.equal(q.pay.moves.filter(m => m.amt).length, 2); assert.equal(Object.values(q.scores).reduce((a, b) => a + b, 0), 1900);
  }
  // a marked player with nothing has nothing to lose; time running out swipes nothing
  s.jars[1] = { size: 12, base: 12 }; s.scores.p0 = 0;
  G.act(s, 'p0', { type: 'promise', n: 1 }, t); G.act(s, 'p1', { type: 'promise', n: 1 }, t); G.hostAct(s, 'next', t);
  G.act(s, 'p0', { type: 'take', n: 9 }, t); for (const p of ['p1', 'p2', 'p3']) G.act(s, p, { type: 'take', n: 1 }, t);
  t = run(s, t); assert.ok(!s.result.smashed); s.scores.p0 = 0; G.hostAct(s, 'next', t); assert.equal(s.phase, 'talk', 'nothing to swipe: no payback');
}
let fails = 0, smashes = 0, jars = 0;
for (let g = 0; g < 400; g++) {
  const n = 3 + (g % 10), ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(ps, Math.random, null, { short: g % 3 === 0, long: g % 3 === 1 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 4000) {
    for (const p of ps) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    const v = G.tvView(st, tt); JSON.stringify(v); G.narration(st); G.cue(st); G.cueEvent(st); G.audienceView(st, 'x'); G.audienceTv(st);
    if (v.jar) G.jarSvg(v.jar.size, v.jar.size);
    const was = st.phase; tt += 1000; G.tick(st, tt);
    if (was === 'count' && st.phase === 'result') { jars++; if (st.result.smashed) smashes++; }
  }
  if (st.phase !== 'over') fails++;
  assert.ok(Object.values(st.scores).every(x => x >= 0 && x % 100 === 0));
}
const rate = smashes / jars;
console.log('cookiejar fails', fails, 'smash rate', rate.toFixed(2));
assert.ok(rate > 0.2 && rate < 0.6, 'bots smash some jars, not most');
process.exit(fails ? 1 : 0);
