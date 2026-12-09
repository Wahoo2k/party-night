// Rope a Point: pairs cover everyone, lines and pulls move the rope, the crowd scores for backing the winner, and bot
// games always finish.
import assert from 'node:assert';
import * as G from '../js/games/debate.js';
for (const n of [3, 4, 5, 7, 10, 11, 15, 16]) {   // C150: everyone debates, up to 16, with the default settings
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), s = G.setup(ps, Math.random, null, {});
  const seen = new Set(s.pairs.flat()); assert.equal(seen.size, n, 'everyone debates'); assert.ok(s.pairs.every(([a, b]) => a !== b));
}
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() }));
const s = G.setup(ps); let t = Date.now();
const [x, y] = s.pairs[0], crowd = ps.map(p => p.pid).filter(p => p !== x && p !== y);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'write');
G.act(s, crowd[0], { type: 'line', text: 'not me' }, t); assert.equal(s.cur[0], undefined);
G.act(s, x, { type: 'line', text: 'Cereal is cold soup.' }, t); G.act(s, y, { type: 'line', text: 'Soup is hot cereal.' }, t);
assert.equal(s.phase, 'pull');
G.act(s, x, { type: 'pull', l: 50, r: 0 }, t); assert.equal(s.pulls[x], undefined, 'debaters do not pull');
G.act(s, crowd[0], { type: 'pull', l: 0, r: 30 }, t); G.act(s, crowd[1], { type: 'pull', l: 10, r: 0 }, t);
G.audienceAct(s, 'z', { type: 'aud', pick: 'r' });
G.hostAct(s, 'next', t);
assert.ok(s.rope > 0); assert.equal(s.scores[y], G.PTS.line); assert.equal(s.scores[crowd[0]], G.PTS.crowd); assert.equal(s.scores[crowd[1]], 0);
assert.ok(!('aud:z' in s.scores));
let fails = 0;
for (let g = 0; g < 250; g++) {
  const n = 3 + (g % 10), pl = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(pl, Math.random, null, { short: g % 3 === 0, long: g % 3 === 1 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 4000) {
    for (const p of pl) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    JSON.stringify(G.tvView(st, tt)); G.narration(st); G.cue(st); G.audienceView(st, 'q');
    tt += 1000; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
  assert.ok(Object.values(st.scores).every(v => Number.isFinite(v) && v >= 0));
}
console.log('debate fails', fails); process.exit(fails ? 1 : 0);
