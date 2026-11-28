// The shared twist kit: double rounds, double down, steal, freeze.
import assert from 'node:assert';
import { twInit, twRound, twAct, twFrozen, twSettle, twPhone, twTv, TW } from '../js/twists.js';
const mk = (n = 4, opts = {}) => { const s = { players: Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), scores: {} }; s.players.forEach(p => (s.scores[p.pid] = 500)); twInit(s, opts, () => 0.99, 8, 100); return s; };
const res = (s, right, pts = 100) => { const r = Object.fromEntries(s.players.map(p => [p.pid, { right: right.includes(p.pid), pts: right.includes(p.pid) ? pts : 0 }])); s.players.forEach(p => (s.scores[p.pid] += r[p.pid].pts)); return r; };
// off switches
assert.equal(mk(4, { twists: false }).tw, undefined);
{ const s = mk(4, { sharp: false }); assert.equal(s.tw.steal.p0, 0); assert.equal(s.tw.freeze.p0, 0); assert.equal(s.tw.down.p0, TW.downs); }
assert.equal(mk(2).tw.freeze.p0, 0, 'no freeze with two players');
// double round
{ const s = mk(); s.tw.doubles = [1]; twRound(s, 1, 0); const x = twSettle(s, res(s, ['p0'])); assert.equal(x.p0, 100); assert.equal(s.scores.p0, 700); assert.equal(s.scores.p1, 500); }
// double down: right doubles, wrong costs a unit (never below zero), toggles off, runs out
{ const s = mk(); twRound(s, 1, 0);
  twAct(s, 'p0', { type: 'twist', kind: 'down' }); twAct(s, 'p1', { type: 'twist', kind: 'down' }); twAct(s, 'p2', { type: 'twist', kind: 'down' }); twAct(s, 'p2', { type: 'twist', kind: 'down' });
  s.scores.p1 = 40; twSettle(s, res(s, ['p0']));
  assert.equal(s.scores.p0, 700); assert.equal(s.scores.p1, 0); assert.equal(s.scores.p2, 500); assert.equal(s.tw.down.p0, 1); assert.equal(s.tw.down.p2, 2);
  twRound(s, 2, 0); twAct(s, 'p0', { type: 'twist', kind: 'down' }); twSettle(s, res(s, []));
  twRound(s, 3, 0); twAct(s, 'p0', { type: 'twist', kind: 'down' }); assert.ok(!s.tw.use.p0?.down, 'none left'); }
// steal: pays only when the thief is right and the target wrong; spent either way; cannot target yourself; locked after answering
{ const s = mk(); twRound(s, 1, 0);
  twAct(s, 'p0', { type: 'twist', kind: 'steal', target: 'p0' }); assert.ok(!s.tw.use.p0?.steal);
  twAct(s, 'p0', { type: 'twist', kind: 'steal', target: 'p1' }); twAct(s, 'p2', { type: 'twist', kind: 'steal', target: 'p3' }); twAct(s, 'p3', { type: 'twist', kind: 'steal', target: 'p0' }, true);
  twSettle(s, res(s, ['p0', 'p3']));
  assert.equal(s.scores.p0, 700); assert.equal(s.scores.p1, 400); assert.equal(s.scores.p2, 500); assert.equal(s.scores.p3, 600);
  assert.equal(s.tw.steal.p0, 0); assert.equal(s.tw.steal.p2, 0); assert.equal(s.tw.steal.p3, 1);
  assert.equal(twTv(s, 0).events.length, 2); assert.ok(twPhone(s, 'p1', 0).mine[0].includes('stole 100 from you')); }
// freeze: takes effect next round for five seconds, one freeze per target
{ const s = mk(); twRound(s, 1, 1000);
  twAct(s, 'p0', { type: 'twist', kind: 'freeze', target: 'p1' }); twAct(s, 'p2', { type: 'twist', kind: 'freeze', target: 'p1' });
  assert.equal(s.tw.freeze.p0, 0); assert.equal(s.tw.freeze.p2, 1); assert.ok(!twFrozen(s, 'p1', 1500));
  twRound(s, 2, 10000); assert.ok(twFrozen(s, 'p1', 10000 + TW.freezeMs - 1)); assert.ok(!twFrozen(s, 'p1', 10000 + TW.freezeMs)); assert.ok(!twFrozen(s, 'p0', 10001));
  assert.equal(twPhone(s, 'p1', 12000).frozenMs, 3000); assert.equal(twTv(s, 12000).frozen[0].name, 'P1');
  twRound(s, 3, 20000); assert.ok(!twFrozen(s, 'p1', 20001)); }
console.log('ok twists');
