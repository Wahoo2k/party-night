// Mix-Up Monster: every monster has parts from three different players (four or more), nobody names their own,
// votes score the namer and the artists, bots finish.
import assert from 'node:assert';
import * as G from '../js/games/monster.js';
for (const n of [4, 5, 8, 10]) {
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), s = G.setup(ps);
  for (const m of G.monsters(s)) { assert.equal(new Set([m.head, m.body, m.legs]).size, 3); assert.ok(![m.head, m.body, m.legs].includes(m.namer)); }
  assert.equal(new Set(G.monsters(s).map(m => m.namer)).size, n, 'everyone names one');
}
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() }));
const s = G.setup(ps); let t = Date.now();
for (const part of G.PARTS) { for (const p of ps) G.act(s, p.pid, { type: 'draw', strokes: [{ c: 1, w: 1, p: [10, 10, 50, 50] }] }, t); }
assert.equal(s.phase, 'name');
for (const p of ps) G.act(s, p.pid, { type: 'name', text: 'Gus ' + p.pid }, t);
assert.equal(s.phase, 'vote');
const ms = G.monsters(s), fav = ms[0];
for (const p of ps) { const ok = ms.find(m => m.k === fav.k && m.namer !== p.pid && ![m.head, m.body, m.legs].every(x => x === p.pid)); G.act(s, p.pid, { type: 'vote', k: ok ? fav.k : ms.find(m => m.namer !== p.pid).k }, t); }
assert.equal(s.phase, 'result');
assert.ok(s.scores[fav.namer] >= 100 * s.result.tally[fav.k]);
{   // a big parade comes out in groups of at most five; every group is seen before the count, and the results show the top five
  for (let n = 3; n <= 10; n++) { const g = G.groupsOf(n); assert.ok(g.every(([a, b]) => b - a <= G.ROW && b > a)); assert.equal(g.at(-1)[1], n); assert.equal(g.length, n > 5 ? 2 : 1); }
  const pl = Array.from({ length: 10 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), st = G.setup(pl); let t = Date.now();
  while (st.phase !== 'vote') G.hostAct(st, 'next', t);
  const one = G.tvView(st, t).monsters.map(m => m.no), two = G.tvView(st, t + G.GROUP_MS).monsters.map(m => m.no); assert.deepEqual([one, two], [[1, 2, 3, 4, 5], [6, 7, 8, 9, 10]]);
  for (const p of pl) G.act(st, p.pid, { type: 'vote', k: G.phoneView(st, p.pid).votable[0] }, t); assert.equal(st.phase, 'vote', 'the second group still gets its walk');
  G.tick(st, t + 2 * G.GROUP_MS); assert.equal(st.phase, 'result');
  const r = G.tvView(st, t); assert.equal(r.monsters.length, 5); assert.equal(r.monsters[0].votes, Math.max(...Object.values(st.result.tally)));
}
let fails = 0;
for (let g = 0; g < 200; g++) {
  const n = 3 + (g % 8), pl = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(pl, Math.random, null, { long: g % 3 === 0 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 3000) {
    for (const p of pl) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    JSON.stringify(G.tvView(st, tt)); G.narration(st); G.cue(st);
    tt += 2000; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
}
console.log('monster fails', fails); process.exit(fails ? 1 : 0);
