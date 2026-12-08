import * as G from '../js/games/funny.js';
import { isRude } from '../js/names.js';
import assert from 'node:assert';
for (const p of [...G.PROMPTS, ...G.FINALS, ...G.ENCORE]) assert.ok(!isRude(p), p);
assert.ok(G.ENCORE.length >= 40, '40+ Encore follow-ups (C072)');
assert.equal(G.meta.min, 4, 'four players at least (C071)');
let fails = 0, prev = null, staked = 0;
for (let g = 0; g < 1500; g++) {
  const n = 4 + (g % 7);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, prev);
  // trios: three different writers a prompt, three prompts each
  s.matchups.forEach(m => assert.equal(new Set(m.w).size, 3));
  players.forEach(p => assert.equal(s.matchups.filter(m => m.w.includes(p.pid)).length, 3));
  let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 1000) {
    for (const p of players) for (let k = 0; k < 2; k++) { const a = G.botAct(G.phoneView(s, p.pid, t)); if (a) G.act(s, p.pid, a, t); }
    t += 7000; G.tick(s, t);
  }
  if (s.phase !== 'over') { if (!fails) console.log('stuck', s.phase); fails++; }
  staked += s.tw.events.length;
  prev = s;
}
assert.ok(staked > 0, 'bots double down now and then');
// writers vote too, never for their own answer; every vote is 100, every round the same (no ×2/×3)
{ const s = G.setup([0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i })), () => 0.3);
  s.matchups.forEach((m, i) => m.w.forEach(pid => G.act(s, pid, { type: 'answer', m: i, text: pid + ' says ' + i })));
  assert.equal(s.phase, 'vote');
  const m = s.matchups[0], [a, b, c] = m.w, out = ['p0', 'p1', 'p2', 'p3'].find(p => !m.w.includes(p));
  G.act(s, a, { type: 'vote', pick: a }); assert.equal(Object.keys(m.votes).length, 0, 'not your own');
  // b stakes their answer on prompt 0 during the vote? Too late: it is up. On a later prompt: fine.
  const later = s.matchups.findIndex((x, i) => i > 0 && x.w.includes(b));
  G.act(s, b, { type: 'twist', kind: 'down', on: 0 }); assert.ok(!s.tw.use[b], 'an answer already up cannot be staked');
  G.act(s, b, { type: 'twist', kind: 'down', on: later }); assert.equal(s.tw.use[b].on, later);
  G.act(s, a, { type: 'vote', pick: b }); G.act(s, b, { type: 'vote', pick: a }); G.act(s, c, { type: 'vote', pick: b }); G.act(s, out, { type: 'vote', pick: b });
  assert.equal(s.phase, 'result'); assert.equal(m.count[b], 3); assert.deepEqual(m.win, [b]); assert.equal(m.gained[b], 300); assert.equal(m.gained[a], 100); assert.equal(m.gained[c], 0);
  // the stake settles when its own prompt comes up
  while (s.m < later) { G.hostAct(s, 'next'); if (s.phase === 'vote') G.hostAct(s, 'next'); }
  const L = s.matchups[later]; assert.ok(L.dd && b in L.dd, 'settled on its own prompt');
  // round two pays the same per vote
  while (s.round === 0) G.hostAct(s, 'next');
  assert.equal(s.phase, 'write'); assert.equal(G.cue(s).sub.includes('Double'), false);
}
// the Encore: the night's top answer comes back as the setup
{ const s = G.setup([0, 1, 2, 3, 4].map(i => ({ pid: 'p' + i, name: 'P' + i })));
  let guard = 0; while (!s.phase.startsWith('final') && guard++ < 200) {
    if (s.phase === 'write') s.matchups.forEach((m, i) => m.w.forEach(pid => G.act(s, pid, { type: 'answer', m: i, text: 'line ' + i + pid })));
    else if (s.phase === 'vote') { const m = s.matchups[s.m]; for (const p of s.players) { const ch = m.w.filter(w => w !== p.pid); G.act(s, p.pid, { type: 'vote', pick: ch[0] }); } }
    else G.hostAct(s, 'next'); }
  assert.equal(s.phase, 'finalWrite'); assert.ok(s.final.encore && s.final.encore.text && G.ENCORE.includes(s.final.encore.follow));
  assert.ok(!G.narration(s).includes(s.final.encore.text), 'the host never reads a player\'s answer');
  assert.equal(G.phoneView(s, 'p0').encore.text, s.final.encore.text); }
assert.ok(!G.cleanAnswer('shit happens').ok);
console.log('fails', fails, 'sample', JSON.stringify(prev.scores));
process.exit(fails ? 1 : 0);
