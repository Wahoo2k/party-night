import * as G from '../js/games/copycat.js';
import assert from 'node:assert';
let fails = 0;
for (let g = 0; g < 500; g++) {
  const n = 1 + (g % 20);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (let k = 0; k < 3; k++) for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 1000; G.tick(s, t);
  }
  if (s.phase !== 'over') fails++;
}
const s = G.setup([{ pid: 'a', name: 'A' }]);
assert.equal(G.phoneView(s, 'a')._p, undefined);   // humans never get the pattern
G.hostAct(s, 'next'); G.act(s, 'a', { type: 'tap', k: (s.pattern[0] + 1) % G.PADS.length });
assert.equal(s.phase, 'input', 'waits for "your turn" to be said'); G.tick(s, Date.now() + 2500);
assert.equal(s.phase, 'result'); assert.equal(s.hearts.a, 2);
// C012: six pads; C096: kids get five hearts and a slower clock; an out player who copies it right gets a heart back
assert.equal(G.PADS.length, 6);
{ const k = G.setup([{ pid: 'a', name: 'A' }, { pid: 'kid', name: 'K' }], Math.random, null, { kids: ['kid'] });
  assert.equal(k.hearts.kid, 5); assert.equal(k.hearts.a, 3);
  const plain = G.setup([{ pid: 'a', name: 'A' }]); assert.ok(G.inputMs(k, 4) > G.inputMs(plain, 4));
  k.hearts.a = 0; G.hostAct(k, 'next');
  assert.equal(G.phoneView(k, 'a').copy, true);
  k.pattern.forEach(x => G.act(k, 'a', { type: 'tap', k: x })); G.act(k, 'kid', { type: 'tap', k: (k.pattern[0] + 1) % 6 });
  G.tick(k, Date.now() + 2500); assert.equal(k.phase, 'result'); assert.equal(k.hearts.a, 1); assert.equal(k.back.a, true); assert.equal(k.hearts.kid, 4);
  assert.equal(k.best.a, 0, 'a copy while out wins a heart, not a best'); }
console.log('fails', fails);
process.exit(fails ? 1 : 0);
