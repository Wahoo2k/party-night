// Draw What I Say: pictures are drawable strokes, the picture never reaches a drawer's phone, votes score, bots finish.
import assert from 'node:assert';
import * as G from '../js/games/describe.js';
for (let i = 0; i < 200; i++) { const p = G.makePicture(Math.random); assert.ok(p.length >= 3 && p.length <= 5); const st = G.pictureStrokes(p, 30); assert.ok(st.length >= p.length); assert.ok(st.every(x => x.p.every(n => n >= 0 && n <= 255))); }
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() }));
const s = G.setup(ps); let t = Date.now();
const d = s.order[0], others = ps.map(p => p.pid).filter(p => p !== d);
assert.ok(G.phoneView(s, d).pic, 'the describer sees the picture');
for (const o of others) assert.ok(!G.phoneView(s, o).pic && !G.phoneView(s, o)._pic, 'drawers never get the picture');
for (const o of others) G.act(s, o, { type: 'draw', strokes: G.pictureStrokes(s.pic, 20) }, t);
assert.equal(s.phase, 'vote');
G.act(s, others[0], { type: 'vote', pick: others[0] }, t); assert.equal(s.votes[others[0]], undefined, 'no voting for yourself');
G.act(s, others[0], { type: 'vote', pick: others[1] }, t); G.act(s, others[1], { type: 'vote', pick: others[0] }, t);
G.act(s, others[2], { type: 'vote', pick: others[1] }, t); G.act(s, d, { type: 'vote', pick: others[1] }, t);
assert.equal(s.phase, 'result');
assert.equal(s.scores[others[1]], 300); assert.equal(s.scores[others[0]], 100); assert.equal(s.scores[d], 300);
// up to six players everyone describes; six pictures of 60 s from seven players (Tom, 23 Dec)
for (const n of [3, 6, 7, 10]) { const pl = Array.from({ length: n }, (_, i) => ({ pid: 'q' + i, name: 'Q' + i })), st = G.setup(pl); assert.equal(st.order.length, n <= G.TWICE_UPTO ? 2 * n : Math.min(n, 6));  /* 19 Dec: twice each at 3-4 */ assert.equal(new Set(st.order).size, Math.min(n, 6)); assert.equal(st.dtime, n >= 7 ? 60000 : 75000); assert.ok(st.deadline - Date.now() <= st.dtime + 50); }
{ const pl = Array.from({ length: 10 }, (_, i) => ({ pid: 'q' + i, name: 'Q' + i })), one = G.setup(pl), two = G.setup(pl, Math.random, one); assert.ok(pl.every(p => one.order.includes(p.pid) || two.order.includes(p.pid)), 'whoever missed out describes in the next game'); }
let fails = 0;
for (let g = 0; g < 200; g++) {
  const n = 3 + (g % 8), pl = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(pl, Math.random, null, { short: g % 2 === 0 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 3000) {
    for (const p of pl) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    JSON.stringify(G.tvView(st, tt)); G.narration(st); G.cue(st);
    tt += 1500; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
}
console.log('describe fails', fails); process.exit(fails ? 1 : 0);
