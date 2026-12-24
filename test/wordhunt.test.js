import * as G from '../js/games/wordhunt.js';
import assert from 'node:assert';
let fails = 0, caught = 0, escaped = 0, lost = 0;
for (let g = 0; g < 800; g++) {
  const n = 4 + (g % 9);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (const p of players) if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    if (s.phase === 'ask') for (const p of players) { const v = G.phoneView(s, p.pid); assert.equal(v.word !== undefined, p.pid === s.host || p.pid === s.mole); }
    t += 3000; G.tick(s, t);
    if (s.phase === 'end' && s.result) { s.result.found ? (s.result.caught ? caught++ : escaped++) : lost++; }
  }
  if (s.phase !== 'over') fails++;
}
const ps = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps);
assert.notEqual(s.host, s.mole);
assert.equal(JSON.stringify(G.tvView(s)).includes(s.options[0].word), false);
// the Host answers Yes, No, Warmer or Colder; the old answers are not taken; the TV log is newest first
{ const ps = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i })), t = G.setup(ps), now = Date.now();
  assert.deepEqual(Object.keys(G.TOKENS), ['yes', 'no', 'warmer', 'colder']);
  G.act(t, t.host, { type: 'word', i: 0 }, now);
  for (const k of ['yes', 'maybe', 'warmer', 'off', 'colder', 'close', 'warmer']) G.act(t, t.host, { type: 'token', t: k }, now);
  assert.deepEqual(t.log, ['yes', 'warmer', 'colder', 'warmer']); assert.equal(t.tokens.warmer, 2);
  G.act(t, ps.find(p => p.pid !== t.host).pid, { type: 'token', t: 'yes' }, now); assert.equal(t.log.length, 4, 'only the Host answers'); }
// every guesser (the Mole too) has a question of their own to ask, new each minute; the Host has none
{ const ps = Array.from({ length: 12 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), now = Date.now();
  const { WORDS } = await import('../js/games/imposter.js');
  for (const c of Object.keys(WORDS)) { assert.ok(G.ASKS[c]?.length >= 11, c); assert.equal(new Set(G.ASKS[c]).size, G.ASKS[c].length, c); }
  const t = G.setup(ps); G.act(t, t.host, { type: 'word', i: 0 }, now);
  const asks = () => ps.filter(p => p.pid !== t.host).map(p => G.phoneView(t, p.pid).ask), a = asks(); assert.equal(new Set(a).size, 11);
  assert.equal(G.phoneView(t, t.host).ask, undefined); G.tick(t, now + 61000); assert.notDeepEqual(asks(), a); }
console.log('fails', fails, { caught, escaped, lost });
process.exit(fails ? 1 : 0);
