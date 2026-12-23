// Rope a Point: pairs cover everyone, the crowd picks in secret and then pulls, the crowd scores for backing the winner, and bot
// games always finish.
import assert from 'node:assert';
import * as G from '../js/games/debate.js';
for (const n of [3, 4, 5, 7, 9, 10, 11, 15, 16]) {   // up to ten players everyone debates; five debates at most (Tom, 23 Dec)
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), s = G.setup(ps, Math.random, null, {});
  const seen = new Set(s.pairs.flat()); assert.equal(seen.size, Math.min(n, 10), 'everyone debates, up to ten'); assert.ok(s.pairs.length <= 5); assert.ok(s.pairs.every(([a, b]) => a !== b));
}
{   // whoever sat out debates in the next game
  const pl = Array.from({ length: 16 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), one = G.setup(pl), out = pl.map(p => p.pid).filter(p => !one.pairs.flat().includes(p)), two = G.setup(pl, Math.random, one);
  assert.equal(out.length, 6); assert.ok(out.every(p => two.pairs.flat().includes(p)));
}
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() }));
const s = G.setup(ps); let t = Date.now();
const [x, y] = s.pairs[0], crowd = ps.map(p => p.pid).filter(p => p !== x && p !== y);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'write');
G.act(s, crowd[0], { type: 'line', text: 'not me' }, t); assert.equal(s.cur[0], undefined);
G.act(s, x, { type: 'line', text: 'Cereal is cold soup.' }, t); G.act(s, y, { type: 'line', text: 'Soup is hot cereal.' }, t);
assert.equal(s.phase, 'pick');
G.act(s, crowd[0], { type: 'pull', l: 0, r: 30 }, t); assert.equal(s.pulls[crowd[0]], undefined, 'no pulling before the pick is over');
G.act(s, x, { type: 'side', side: 0 }, t); assert.equal(s.sides[x], undefined, 'debaters do not pick');
G.act(s, crowd[0], { type: 'side', side: 1 }, t); G.act(s, crowd[0], { type: 'side', side: 0 }, t); assert.equal(s.sides[crowd[0]], 1, 'a pick is final');
assert.deepEqual(G.tvView(s, t).players.map(p => p.done).sort(), [false, true]); assert.equal(G.phoneView(s, crowd[1]).pick, null);
assert.ok(!/"live"|"pulls"/.test(JSON.stringify(G.tvView(s, t))), 'the TV says who has picked, not which side');
G.act(s, crowd[1], { type: 'side', side: 0 }, t); assert.equal(s.phase, 'pull', 'starts once everyone has picked');
G.act(s, x, { type: 'pull', l: 50, r: 0 }, t); assert.equal(s.pulls[x], undefined, 'debaters do not pull');
G.act(s, crowd[0], { type: 'pull', l: 0, r: 30 }, t); G.act(s, crowd[1], { type: 'pull', l: 10, r: 99 }, t); assert.deepEqual(s.pulls[crowd[1]], { l: 10, r: 0 }, 'only your own side counts');
G.audienceAct(s, 'z', { type: 'aud', pick: 'r' });
G.hostAct(s, 'next', t);
assert.ok(s.rope > 0); assert.equal(s.scores[y], G.PTS.line); assert.equal(s.scores[crowd[0]], G.PTS.crowd); assert.equal(s.scores[crowd[1]], 0);
assert.ok(!('aud:z' in s.scores)); assert.equal(G.phoneView(s, crowd[0]).paid, G.PTS.crowd);
// Picking once the rope is moving still pulls, but doesn't score.
G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); assert.equal(s.phase, 'pick'); G.hostAct(s, 'next', t); assert.equal(s.phase, 'pull');
{ const was = s.scores[crowd[1]]; G.act(s, crowd[1], { type: 'side', side: 1 }, t); G.act(s, crowd[1], { type: 'pull', l: 0, r: 20 }, t); G.hostAct(s, 'next', t); assert.equal(s.lastLine.side, 1); assert.equal(s.scores[crowd[1]], was); }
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
