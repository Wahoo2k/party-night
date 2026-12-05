import * as G from '../js/games/letters.js';
import assert from 'node:assert';
const players = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(players);
const L = s.letters[0];
const words = c => s.cats.map(() => c);
G.act(s, 'p0', { type: 'answers', list: [L + 'pple', L + 'xx', 'zzz', '', L + 'og', 'the ' + L + 'og'], final: true }, Date.now());
G.act(s, 'p1', { type: 'answers', list: [L.toLowerCase() + 'pples', L + 'yy', '', '', L + 'at', L + 'og'], final: true }, Date.now());
G.act(s, 'p2', { type: 'answers', list: ['', '', '', '', '', ''], final: true }, Date.now());
assert.equal(s.phase, 'write');
G.act(s, 'p3', { type: 'answers', list: ['', '', '', '', '', ''], final: true }, Date.now());
assert.equal(s.phase, 'review');
assert.equal(G.judge(s, 0, 'p0'), 'dupe');      // Apple vs apples
assert.equal(G.judge(s, 1, 'p0'), 'ok');
assert.equal(G.judge(s, 2, 'p0'), L === 'Z' ? 'ok' : 'letter');
assert.equal(G.judge(s, 3, 'p0'), 'blank');
assert.equal(G.judge(s, 5, 'p0'), 'dupe');      // "the Xog" vs "Xog"
// veto: majority of the 3 other players, any category while the whole board is up
G.act(s, 'p1', { type: 'veto', c: 1, who: 'p0' }); assert.equal(G.judge(s, 1, 'p0'), 'ok');
G.act(s, 'p2', { type: 'veto', c: 1, who: 'p0' }); assert.equal(G.judge(s, 1, 'p0'), 'veto');
G.act(s, 'p2', { type: 'veto', c: 1, who: 'p0' }); assert.equal(G.judge(s, 1, 'p0'), 'ok');   // toggles off
G.act(s, 'p2', { type: 'veto', c: 3, who: 'p0' }); assert.equal((s.vetoes['3|p0'] || []).length, 0);   // a blank can't be vetoed
// the starred category counts double; the round's score lands once
s.star = 1; G.hostAct(s, 'next'); assert.equal(s.phase, 'scores'); assert.equal(s.gained.p0, 2 + (G.judge(s, 4, 'p0') === 'ok' ? 1 : 0) + (G.judge(s, 2, 'p0') === 'ok' ? 1 : 0));
// play to the target: someone at the target ends the game after the scores
s.scores.p3 = s.target; G.hostAct(s, 'next'); assert.equal(s.phase, 'over');
// the board shows every player's row and every category at once
{ const t = G.setup(players); t.phase = 'review'; const v = G.tvView(t); assert.equal(v.rows.length, 4); assert.equal(v.rows[0].cells.length, 6); assert.ok(v.star >= 0 && v.star < 6); }
let fails = 0;
for (let g = 0; g < 1500; g++) {
  const n = 2 + (g % 11);
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(ps);
  let t = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 1000) {
    for (const p of ps) { const a = G.botAct(G.phoneView(st, p.pid)); if (a) G.act(st, p.pid, a, t); }
    t += 5000; G.tick(st, t);
  }
  if (st.phase !== 'over') { if (!fails) console.log('stuck', st.phase); fails++; }
}
console.log('fails', fails);
process.exit(fails ? 1 : 0);
