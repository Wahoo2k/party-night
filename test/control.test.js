// Control Room: orders are always for someone else's control, finishing one scores both players, a missed order costs
// hull, buttons only count when pressed for an open order, and bot games finish.
import assert from 'node:assert';
import * as G from '../js/games/control.js';
const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
const s = G.setup(ps); let t = Date.now();
G.hostAct(s, 'next', t); assert.equal(s.phase, 'shift');
for (const [pid, o] of Object.entries(s.orders)) assert.notEqual(o.owner, pid);
assert.equal(new Set(Object.values(s.orders).map(o => o.id)).size, 3, 'no two open orders for the same control');
const [pid, o] = Object.entries(s.orders)[0], c = s.panels[o.owner].find(x => x.id === o.id);
G.act(s, o.owner, { type: 'set', id: c.id, v: o.want }, t);
assert.equal(s.scores[pid], G.PTS.caller); assert.equal(s.scores[o.owner], G.PTS.doer); assert.equal(G.PTS.caller, 100); assert.equal(G.PTS.doer, 50);   // C152 assert.notEqual(s.orders[pid].n, o.n);
const hull = s.hull; t += 20000; G.tick(s, t); assert.equal(s.hull, hull - 3, 'three missed orders');
for (const n of [2, 5, 8]) for (let i = 0; i < 50; i++) { const st = G.setup(Array.from({ length: n }, (_, k) => ({ pid: 'p' + k, name: 'P' + k }))); const names = Object.values(st.panels).flat().map(x => x.name); assert.equal(new Set(names).size, names.length); }
// Somebody who has left stops costing the room ratings, and one tap brings them back.
{
  const pl = ['a', 'b', 'c', 'd'].map(pid => ({ pid, name: pid.toUpperCase() })), st = G.setup(pl); let t = Date.now();
  G.hostAct(st, 'next', t); st.hull = 1000; st.deadline = t + 1e9;
  const play = n => { for (let i = 0; i < n; i++) { t += 1000; for (const o of Object.values(st.orders)) if (o.owner !== 'd' && st.phase === 'shift') G.act(st, o.owner, { type: 'set', id: o.id, v: o.want }, t); G.tick(st, t); } };
  play(200); const lost = 1000 - st.hull; play(300);
  if (1000 - st.hull !== lost || Object.values(st.orders).some(o => o.owner === 'd')) throw new Error('orders still go to a player who left');
  G.act(st, 'd', { type: 'set', id: st.panels.d[0].id, v: 1 }, t);
  let back = false; for (let i = 0; i < 200 && !back; i++) { play(1); back = Object.values(st.orders).some(o => o.owner === 'd'); }
  if (!back) throw new Error('a tap should bring them back');
}
{
  // The TV keeps the points back until the shift ends (they land together); the phones show their own at once.
  const st = G.setup(ps); let t2 = Date.now(); G.hostAct(st, 'next', t2);
  const [p1, o1] = Object.entries(st.orders)[0]; G.act(st, o1.owner, { type: 'set', id: o1.id, v: o1.want }, t2);
  assert.ok(G.tvView(st, t2).scores.every(x => x.score === 0), 'no points on the TV during a shift');
  assert.equal(G.phoneView(st, p1).score, G.PTS.caller);
  G.hostAct(st, 'next', t2); assert.equal(st.phase, 'debrief');
  assert.equal(G.tvView(st, t2).scores.find(x => x.pid === p1).score, G.PTS.caller, 'they land when it ends');
}
// The end of a shift names whoever helped with the most orders; a three-way tie names nobody.
{ const f = { players: ['a', 'b', 'c'].map(x => ({ pid: x, name: x.toUpperCase() })), busy: { a: 4, b: 2 } };
  if (G.starOf(f).who.join() !== 'A' || G.starOf({ ...f, busy: { a: 3, b: 3, c: 3 } }) || G.starOf({ ...f, busy: {} })) { console.log('control star wrong'); process.exit(1); } }
let fails = 0;
for (let g = 0; g < 150; g++) {
  const n = 2 + (g % 7), pl = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(pl, Math.random, null, { short: g % 2 === 0 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 3000) {
    for (const p of pl) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    JSON.stringify(G.tvView(st, tt)); G.narration(st); G.cue(st); G.cueEvent(st);
    tt += 1000; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
}
console.log('control fails', fails); process.exit(fails ? 1 : 0);
