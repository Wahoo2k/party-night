// A to Boom, 8 Dec: a letter that has gone off twice is skipped (C079); at 7+ players two bombs go round two tables at
// once, and the players already out judge the words put to the room (C080).
import assert from 'node:assert/strict';
import * as G from '../js/games/potato.js';
await G.loadWords();
const mk = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
const hold = L => L.alive[L.turn % L.alive.length];

{ // one table: two booms on D and the bomb moves on to E
  const s = G.setup(mk(5)); s.cats[0] = G.CATEGORIES.indexOf('Food & drink'); let t = 1000; G.hostAct(s, 'next', t);
  for (const w of ['Apple', 'Banana', 'Carrot']) G.act(s, hold(s), { type: 'answer', text: w }, t += 100);
  assert.equal(s.li, 3);
  G.tick(s, s.deadline + 1); assert.equal(s.phase, 'boom'); G.tick(s, s.deadline + 1);
  assert.equal(s.phase, 'live'); assert.equal(s.li, 3, 'one boom: same letter');
  G.tick(s, s.deadline + 1); assert.equal(s.phase, 'boom'); G.tick(s, s.deadline + 1);
  assert.equal(s.phase, 'live'); assert.equal(s.li, 4, 'two booms on D: on to E'); assert.deepEqual(s.skips, [3]);
  assert.equal(G.cueEvent(s).say, 'Letter E.', 'the skip calls the next letter (a line already recorded)');
  assert.deepEqual(G.tvView(s).skips, [3]);
  G.act(s, hold(s), { type: 'answer', text: 'Eggplant' }, s.since + 100); assert.equal(s.li, 5);
  G.tick(s, s.deadline + 1); G.tick(s, s.deadline + 1); assert.equal(s.li, 5, 'the count starts again on the next letter');
}

{ // under 7: one table; 7 and over: two
  assert.equal(G.setup(mk(6)).lanes, undefined);
  const s = G.setup(mk(9)); s.cats[0] = G.CATEGORIES.indexOf('Animals'); assert.equal(s.lanes.length, 2);
  assert.deepEqual(s.lanes.flatMap(L => L.order).sort(), mk(9).map(p => p.pid).sort(), 'everyone at one table');
  assert.ok(Math.abs(s.lanes[0].order.length - s.lanes[1].order.length) <= 1, 'even tables');
  let t = 1000; G.hostAct(s, 'next', t);
  assert.equal(s.phase, 'live'); assert.ok(s.lanes.every(L => L.phase === 'live'), 'both bombs lit');
  const [A, B] = s.lanes, a0 = hold(A), b0 = hold(B);
  G.act(s, a0, { type: 'answer', text: 'Ant' }, t += 100);
  assert.equal(A.li, 1); assert.equal(B.li, 0, 'each table has its own ladder');
  G.act(s, b0, { type: 'answer', text: 'Ant' }, t += 100); assert.equal(B.li, 1, 'a word said at the other table is fine');
  G.act(s, hold(A), { type: 'answer', text: 'Cat' }, t += 100); assert.match(A.reject[hold(A)].why, /start with B/);
  G.act(s, hold(B), { type: 'answer', text: 'Bear' }, t += 100); assert.equal(B.li, 2);
  // A's clock runs out; B's doesn't: only A booms
  const out = hold(A); B.deadline = A.deadline + 5000; G.tick(s, A.deadline + 1);
  assert.equal(A.phase, 'boom'); assert.equal(B.phase, 'live'); assert.equal(s.phase, 'live'); assert.ok(!A.alive.includes(out));
  const pv = G.phoneView(s, out, A.deadline + 1); assert.equal(pv.phase, 'boom'); assert.equal(pv.out, true);
  assert.equal(G.phoneView(s, hold(B), A.deadline + 1).holding, true, 'the other table plays on');
  const tv = G.tvView(s, t); assert.equal(tv.lanes.length, 2); assert.equal(tv.lanes[0].phase, 'boom'); assert.equal(tv.lanes[1].phase, 'live');
}

{ // the players already out judge an unknown word, when there are two of them
  const s = G.setup(mk(8)); s.cats[0] = G.CATEGORIES.indexOf('Animals'); let t = 1000; G.hostAct(s, 'next', t);
  const [A, B] = s.lanes; B.deadline = 1e12;   // table B holds still while A loses two players
  // two out at table A
  const o1 = hold(A); G.tick(s, A.deadline + 1); G.tick(s, A.deadline + 1);
  const o2 = hold(A); G.tick(s, A.deadline + 1); G.tick(s, A.deadline + 1);
  assert.equal(A.alive.length, 2); assert.equal(A.li, 1, 'A skipped after two booms');
  const sayer = hold(B); t = B.since + 100;
  G.act(s, sayer, { type: 'answer', text: 'Apple' }, t);
  assert.equal(B.phase, 'check'); assert.equal(A.phase, 'live', 'the other table plays on while one word is judged');
  assert.equal(G.phoneView(s, o1, t).phase, 'check'); assert.equal(G.phoneView(s, o1, t).check.k, 1);
  assert.equal(G.phoneView(s, B.alive.find(p => p !== sayer), t).check, null, 'players still in leave the judging to those out');
  G.act(s, B.alive.find(p => p !== sayer), { type: 'fit', ok: true, k: 1 }, t + 10); assert.equal(B.check.yes.length, 0);
  G.act(s, o1, { type: 'fit', ok: false, k: 1 }, t + 20); assert.equal(B.phase, 'check');
  G.act(s, o2, { type: 'fit', ok: false, k: 1 }, t + 30);
  assert.equal(B.phase, 'boom', 'both judges said no: struck and out'); assert.ok(!B.alive.includes(sayer));
}

{ // a table finishes, the other plays on; the round ends when both are done and each survivor gets the bonus
  const s = G.setup(mk(7)); let t = 1000; G.hostAct(s, 'next', t);
  const [A, B] = s.lanes;
  B.deadline = 1e12;
  while (A.phase !== 'done') G.tick(s, A.deadline + 1);
  assert.equal(A.phase, 'done'); assert.equal(s.phase, 'live'); assert.ok(s.scores[A.survivor] >= G.SURVIVE);
  assert.equal(G.phoneView(s, A.survivor, t).done, true);
  while (s.phase === 'live') G.tick(s, Math.max(...s.lanes.map(L => L.deadline)) + 1);
  assert.equal(s.phase, 'roundEnd'); assert.equal(s.survivors.length, 2); assert.ok(s.scores[B.survivor] >= G.SURVIVE);
  assert.match(G.tvView(s).survivor, / & /);
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'ready'); assert.ok(s.lanes.every(L => L.li === 0 && L.phase === 'wait'));
}

{ // whole games at 7 to 12 bots finish
  for (let g = 0; g < 40; g++) {
    const bots = Array.from({ length: 7 + (g % 6) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(bots); let t = Date.now(), n = 0;
    while (s.phase !== 'over' && n++ < 40000) { t += 300; for (const p of bots) { const a = G.botAct(G.phoneView(s, p.pid, t), Math.random); if (a) G.act(s, p.pid, a, t); } G.tick(s, t); }
    assert.equal(s.phase, 'over');
  }
}
console.log('ok potato-lanes');
