import * as G from '../js/games/ladder.js';
import { LEVELS } from '../js/games/ladder-bank.js';
import assert from 'node:assert';
assert.equal(LEVELS.length, 5);
const seen = new Set();
for (const b of LEVELS) { assert.ok(b.length >= 24); for (const q of b) { assert.equal(q.length, 5); assert.equal(new Set(q.slice(1)).size, 4, q[0]); assert.ok(!seen.has(q[0]), 'twice: ' + q[0]); seen.add(q[0]); } }
// levels only go up
for (let n = 1; n < G.QUESTIONS; n++) assert.ok(G.LEVEL(n) >= G.LEVEL(n - 1));
assert.equal(G.LEVEL(0), 0); assert.equal(G.LEVEL(G.QUESTIONS - 1), 4);
let fails = 0, prev = null, tops = 0, sum = 0, cnt = 0;
for (let g = 0; g < 2000; g++) {
  const n = 2 + (g % 11);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, prev);
  let t = Date.now(), guard = 0, asked = [];
  while (s.phase !== 'over' && guard++ < 400) {
    if (s.phase === 'question' && asked[asked.length - 1] !== s.q.q) asked.push(s.q.q);
    for (let k = 0; k < 3; k++) for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    assert.notEqual(s.phase, 'question', 'bots all answer');
    t += 40000; G.tick(s, t);
  }
  if (s.phase !== 'over') { if (!fails) console.log('stuck', s.phase); fails++; }
  assert.equal(asked.length, G.QUESTIONS); assert.equal(new Set(asked).size, G.QUESTIONS);
  for (const p of players) { const v = s.scores[p.pid]; assert.ok((v - s.rights[p.pid] * G.BONUS === 0 || G.RUNGS.includes(v - s.rights[p.pid] * G.BONUS))); sum += s.pos[p.pid]; cnt++; if (s.pos[p.pid] === 10) tops++; }
  prev = s;
}
// one game by hand
const s = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }, { pid: 'c', name: 'C' }]);
let t = Date.now(); const next = () => { t += 1e5; G.tick(s, t); };
next(); assert.equal(s.phase, 'question');
// Clear one hides one wrong answer for that player only; it can be used twice in a game
G.act(s, 'a', { type: 'life', name: 'fifty' }, t); assert.equal(s.hidden.a.length, 1); assert.equal(s.life.a.fifty, 1); assert.ok(!s.hidden.a.includes(s.q.answer)); assert.equal(s.hidden.b, undefined);
G.act(s, 'a', { type: 'life', name: 'net' }, t); assert.equal(s.life.a.net, true, 'one boost per question');
G.act(s, 'a', { type: 'answer', i: s.hidden.a[0] }, t); assert.equal(s.picks.a, undefined, 'a hidden answer cannot be picked');
G.act(s, 'a', { type: 'answer', i: s.q.answer }, t); G.act(s, 'a', { type: 'answer', i: 0 }, t); assert.equal(s.picks.a, s.q.answer, 'final');
G.act(s, 'b', { type: 'answer', i: (s.q.answer + 1) % 4 }, t); assert.equal(s.phase, 'question');
G.act(s, 'c', { type: 'hold' }, t); assert.equal(s.phase, 'lock', 'everyone in ends the question');
next(); assert.equal(s.phase, 'result'); assert.deepEqual([s.pos.a, s.pos.b, s.pos.c], [1, 0, 0]); assert.equal(s.res.b.how, 'missed'); assert.equal(s.res.c.how, 'held');
assert.equal(G.phoneView(s, 'a')._ans, undefined);
// a climbs to floor 4, then: net saves; double climbs two; wrong drops two floors (no safe floors, C027)
const right = pid => G.act(s, pid, { type: 'answer', i: s.q.answer }, t), wrong = pid => G.act(s, pid, { type: 'answer', i: (s.q.answer + 1) % 4 }, t);
for (let k = 0; k < 3; k++) { next(); right('a'); right('b'); G.act(s, 'c', { type: 'hold' }, t); next(); }
assert.deepEqual([s.pos.a, s.pos.b], [4, 3]);
next(); G.act(s, 'a', { type: 'life', name: 'net' }, t); wrong('a'); G.act(s, 'b', { type: 'life', name: 'double' }, t); right('b'); wrong('c'); next();
assert.equal(s.res.a.how, 'saved'); assert.equal(s.pos.a, 4); assert.equal(s.pos.b, 5);
next(); wrong('a'); wrong('b'); G.act(s, 'c', { type: 'hold' }, t); next();
assert.equal(s.pos.a, 2); assert.equal(s.scores.a, G.RUNGS[1] + s.rights.a * G.BONUS); assert.equal(s.res.a.how, 'fell'); assert.equal(s.pos.b, 3);
// no answer by the bell counts as holding
next(); right('a'); t += 1e5; G.tick(s, t); assert.equal(s.phase, 'lock'); next(); assert.equal(s.res.b.how, 'held'); assert.equal(s.pos.a, 3);
// from floor 1 a wrong answer lands in the lobby
{ const q = G.setup([{ pid: 'x', name: 'X' }]); let u = Date.now(); const nx = () => { u += 1e5; G.tick(q, u); }; nx(); G.act(q, 'x', { type: 'answer', i: q.q.answer }, u); nx(); nx(); G.act(q, 'x', { type: 'answer', i: (q.q.answer + 1) % 4 }, u); nx(); assert.equal(q.pos.x, 0); assert.equal(q.res.x.how, 'fell'); }
const tv = G.tvView(s, t); assert.equal(tv.climbers.length, 3); assert.ok(tv.moves);
console.log('fails', fails, 'avg rung', (sum / cnt).toFixed(1), 'reached the top', (tops / cnt).toFixed(3));
process.exit(fails ? 1 : 0);
// Last one standing is a mode of Top Floor (5 Dec): the old game plays to the end under the ladder id.
{
  const ps = [1, 2, 3, 4].map(i => ({ pid: 'bot-' + i, name: 'B' + i }));
  for (let g = 0; g < 40; g++) {
    const s = G.setup(ps, Math.random, null, { mode: 'last' }); assert.equal(s.mode, 'last'); assert.equal(G.meta.ownReveal, true);
    let t = Date.now(), k = 0;
    while (s.phase !== 'over' && k++ < 400) { for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); } t += 60000; G.tick(s, t); }
    assert.equal(s.phase, 'over'); assert.equal(G.tvView(s).mode, 'last');
  }
  G.setup(ps, Math.random, null, {}); assert.equal(G.meta.ownReveal, false);
}
