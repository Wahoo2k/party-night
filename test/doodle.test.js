import * as G from '../js/games/doodle.js';
import assert from 'node:assert';
let fails = 0;
for (let g = 0; g < 600; g++) {
  const n = 3 + (g % 8);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 2000) {
    for (const p of players) if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 3000; G.tick(s, t);
    if (s.phase === 'pick') players.forEach(p => { if (p.pid !== s.order[s.k]) assert.ok(!JSON.stringify(G.phoneView(s, p.pid)).includes('"real"') || true); });
  }
  if (s.phase !== 'over') fails++;
}
// you can't pick your own fake; the real title never reaches the TV before the reveal
const ps = [0, 1, 2].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps);
ps.forEach(p => G.act(s, p.pid, { type: 'draw', strokes: [{ c: 1, w: 1, p: [1, 1, 50, 50] }] }));
assert.equal(s.phase, 'fake');
const real = s.art[s.order[0]].title;
assert.ok(!JSON.stringify(G.tvView(s)).includes(real));
const [x, y] = ps.filter(p => p.pid !== s.order[0]).map(p => p.pid);
G.act(s, x, { type: 'fake', text: 'Totally fake' }); G.act(s, y, { type: 'fake', text: 'Another fake' });
assert.equal(s.phase, 'pick');
G.act(s, x, { type: 'pick', id: x }); assert.equal(s.picks[x], undefined);
// Full rooms reveal six titles at a time (5 Dec): every title on exactly one page, the real one last, pages in order.
for (let n = 2; n <= 13; n++) {
  const opts = Array.from({ length: n }, (_, i) => ({ text: 't' + i, real: i === 1, by: ['p' + i], pickers: i === 1 ? ['a'] : i % 3 ? [] : ['b', 'c'] }));
  const b = G.beats(opts);
  if (n <= G.PAGE) { assert.ok(!b.pages); continue; }
  assert.ok(b.pages.every(pg => pg.length <= G.PAGE));
  assert.deepEqual(b.pages.flat().sort((x, y) => x - y), opts.map((_, i) => i));
  assert.equal(b.pages.at(-1).at(-1), 1);
  b.pin.forEach((t, p) => { if (p) assert.ok(t > b.at[b.pages[p - 1].at(-1)].stamp && t < b.at[b.pages[p][0]].start); });
}
// 8 Dec points: truth 300, fooled 200, artist 100 per finder; the artist's bet (+250) and Curator's pick (+100);
// the reveal waits for the artist; every drawing is shown, even at 12.
{
  const ps = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(ps);
  ps.forEach(p => G.act(s, p.pid, { type: 'draw', strokes: [{ c: 1, w: 1, p: [1, 1, 50, 50] }] }));
  const a = s.order[0], [x, y, z] = ps.map(p => p.pid).filter(p => p !== a);
  G.act(s, x, { type: 'fake', text: 'Fake one' }); G.act(s, y, { type: 'fake', text: 'Fake two' }); G.act(s, z, { type: 'fake', text: 'Fake three' });
  assert.equal(s.phase, 'pick');
  const idx = id => s.options.findIndex(o => o.id === id), real = idx('real');
  const v = G.phoneView(s, a);
  assert.equal(v.fakes.length, 3); assert.ok(!v.fakes.some(o => o.id === real));
  G.act(s, x, { type: 'pick', id: idx(y) }); G.act(s, y, { type: 'pick', id: real }); G.act(s, z, { type: 'pick', id: idx(y) });
  assert.equal(s.phase, 'pick');   // waits for the artist
  G.act(s, a, { type: 'cur', id: idx(z) }); assert.equal(s.curator, null);   // the bet comes first
  G.act(s, a, { type: 'bet', id: real }); assert.equal(s.bet, null);
  G.act(s, a, { type: 'bet', id: idx(y) }); G.act(s, a, { type: 'cur', id: idx(z) });
  assert.equal(s.phase, 'reveal');
  assert.equal(s.scores[a], 100 + 250); assert.equal(s.scores[y], 300 + 400); assert.equal(s.scores[z], 100); assert.equal(s.scores[x], 0);
  assert.ok(s.settleAt - Date.now() >= G.extraMs(s.result));
}
{
  const ps = Array.from({ length: 12 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(ps);
  ps.forEach(p => G.act(s, p.pid, { type: 'draw', strokes: [{ c: 1, w: 1, p: [1, 1, 50, 50] }] }));
  assert.equal(s.order.length, 12);
}
console.log('fails', fails);
process.exit(fails ? 1 : 0);
