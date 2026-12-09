// Call it (9 Dec): a player who is out calls who goes next. A to Boom: +100 for calling the next boom before the bomb
// reached that player. GOAT Toss: +5 for calling who butts heads next. Bots play whole games with it.
import * as P from '../js/games/potato.js';
import * as D from '../js/games/ducks.js';
import { ocHtml } from '../js/outcall.js';
import assert from 'node:assert';

// A to Boom, four players: one goes out, then calls the next boom.
{
  const ps = ['a', 'b', 'c', 'd'].map(pid => ({ pid, name: pid.toUpperCase() }));
  const s = P.setup(ps); let t = Date.now(); P.hostAct(s, 'next', t);
  const first = s.alive[s.turn];
  t = s.deadline + 1; P.tick(s, t); assert.equal(s.phase, 'boom'); assert.ok(!s.alive.includes(first));
  const v = P.phoneView(s, first, t);
  assert.ok(v.oc && v.oc.open.length === 3, 'the player who is out gets the call card');
  assert.ok(!P.phoneView(s, s.alive[0], t).oc, 'players still in have no call card');
  assert.match(ocHtml(v.oc), /who goes boom next/);
  // call the player who will hold the bomb two turns from now (picked well before it reaches them)
  t = s.deadline + 1; P.tick(s, t); assert.equal(s.phase, 'live');
  const next = s.alive[(s.turn + 1) % s.alive.length];
  P.act(s, first, { type: 'ocall', target: next }, t + 10);
  assert.equal(s.oc.picks[first].target, next);
  const before = s.scores[first];
  P.act(s, s.alive[s.turn], { type: 'answer', text: 'Apple' }, t + 100);   // a word on the list: the bomb moves to `next`
  assert.equal(s.alive[s.turn], next);
  t = s.deadline + 1; P.tick(s, t); assert.equal(s.phase, 'boom');
  assert.equal(s.scores[first], before + P.CALL, 'a right call scores');
  assert.ok(P.tvView(s, t).out.called?.who.includes(first.toUpperCase()), 'the TV says who called it');
  assert.ok(P.phoneView(s, first, t).oc.lastRight);
  // a call switched to the player already holding the bomb earns nothing
  const s2 = P.setup(ps); let u = Date.now(); P.hostAct(s2, 'next', u);
  const out = s2.alive[s2.turn]; u = s2.deadline + 1; P.tick(s2, u); u = s2.deadline + 1; P.tick(s2, u);
  const holding = s2.alive[s2.turn], b2 = s2.scores[out];
  P.act(s2, out, { type: 'ocall', target: holding }, u + 500);
  u = s2.deadline + 1; P.tick(s2, u);
  assert.equal(s2.scores[out], b2, 'a call on the player already holding the bomb does not count');
  // players still in can't call
  P.act(s2, s2.alive[0], { type: 'ocall', target: s2.alive[1] }, u);
  assert.ok(!s2.oc.picks[s2.alive[0]]);
}
// Whole games with bots, one table and two: they end, and some calls land.
let calls = 0;
for (let g = 0; g < 60; g++) {
  const n = 3 + (g % 10), ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = P.setup(ps); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 20000) {
    for (const p of ps) { const a = P.botAct(P.phoneView(s, p.pid, t)); if (a) P.act(s, p.pid, a, t); }
    t += 500; P.tick(s, t);
  }
  assert.equal(s.phase, 'over', 'A to Boom ends');
  calls += Object.values(s.oc.right).reduce((a, b) => a + b, 0);
}
assert.ok(calls > 0, 'bots who are out make calls that land');

// GOAT Toss, everyone at once: whoever banked or butted heads calls who butts heads next.
{
  let landed = 0;
  for (let g = 0; g < 40; g++) {
    const ps = Array.from({ length: 5 }, (_, i) => ({ pid: 'bot-' + i, name: 'G' + i }));
    const s = D.setup(ps); let t = Date.now(), guard = 0, saw = false;
    while (s.phase !== 'over' && guard++ < 20000) {
      for (const p of ps) { const v = D.phoneView(s, p.pid, t); if (v.tg?.oc) { saw = true; assert.ok(v.tg.state !== 'in'); } const a = D.botAct(v); if (a) D.act(s, p.pid, a, t); }
      t += 500; D.tick(s, t);
    }
    assert.equal(s.phase, 'over', 'GOAT Toss ends');
    assert.ok(saw, 'someone out got the call card');
    landed += Object.values(s.oc?.right || {}).reduce((a, b) => a + b, 0);
  }
  assert.ok(landed > 0, 'GOAT Toss calls land');
}
console.log('outcall ok');
