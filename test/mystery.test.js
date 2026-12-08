import * as G from '../js/games/mystery.js';
import assert from 'node:assert';
// 8 Dec (C048, C137, C140): the accusation is who / what / when, points are in hundreds, and every phone has a notebook.
let fails = 0, caught = 0, games = 0, noted = 0;
for (let g = 0; g < 1000; g++) {
  const n = 4 + (g % 7);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players); let t = Date.now(), guard = 0;
  while (s.phase !== 'reveal' && guard++ < 500) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 10000; G.tick(s, t);
    // public clues never rule out the true moment or hiding place; no innocent alibi ever clears the thief
    assert.ok(!s.outWhen.includes(s.when) && !s.outWhat.includes(s.what));
    assert.ok(!s.pub.some(c => c.includes(G.during(s.when) + '.') || c.startsWith('🔎 ' + G.WHATS[s.what] + ':')));
    assert.ok(!s.alibied.includes(s.thief));
    for (const p of players) if (p.pid !== s.thief) { const k = s.know[p.pid]; assert.ok(!k.when.includes(s.when) && !k.what.includes(s.what) && !k.clear.includes(s.thief)); }
    // no room is ever part of a public clue or the accusation
    assert.ok(!s.pub.some(c => G.ROOMS.some(r => c.includes(r))));
  }
  if (s.phase !== 'reveal') fails++; else { games++; if (s.caught) caught++; }
  noted += Object.values(s.notes).reduce((a, x) => a + x.length, 0);
  for (const p of players) assert.equal(new Set(s.clues[p.pid].map(c => c.replace(/Act \d: /, ''))).size, s.clues[p.pid].length);
  for (const p of players) if (p.pid !== s.thief) assert.ok(!s.clues[p.pid].some(c => c.includes('You are the thief')));
  for (const v of Object.values(s.points)) assert.ok([0, 100, 200, 300, 400, 500].includes(v), 'points in hundreds: ' + v);
}
assert.ok(noted > 0, 'bots use the notebook');
// by hand: the notebook toggles, stays private, dims on the accuse screen; scores
{
  const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() }));
  const s = G.setup(ps, Math.random); let t = Date.now();
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'act');
  const other = ps.find(p => p.pid !== 'a').pid;
  G.act(s, 'a', { type: 'note', pid: other }, t); assert.deepEqual(s.notes.a, [other]);
  assert.ok(G.phoneView(s, 'a').suspects.find(x => x.pid === other).noted);
  assert.ok(!G.phoneView(s, 'b').suspects.some(x => x.noted), 'the notebook is private');
  assert.ok(!JSON.stringify(G.tvView(s, t)).includes('noted'), 'the TV shows no notebook');
  G.act(s, 'a', { type: 'note', pid: 'a' }, t); assert.deepEqual(s.notes.a, [other], 'not yourself');
  G.act(s, 'a', { type: 'note', pid: other }, t); G.act(s, 'a', { type: 'note', pid: other }, t); assert.deepEqual(s.notes.a, [other], 'tap twice: off and on');
  G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); assert.equal(s.phase, 'accuse');
  assert.ok(G.phoneView(s, 'a').suspects.find(x => x.pid === other).noted, 'the accuse screen reads the notebook');
  G.act(s, 'a', { type: 'note', pid: other }, t); assert.deepEqual(s.notes.a, [other], 'no marks once accusing starts');
  G.act(s, 'a', { type: 'accuse', suspect: 'a', what: 0, when: 0 }, t); assert.ok(!s.votes.a, 'not yourself');
  for (const p of ps) { const sus = p.pid === s.thief ? ps.find(x => x.pid !== p.pid).pid : s.thief; G.act(s, p.pid, { type: 'accuse', suspect: sus, what: s.what, when: s.when }, t); }
  assert.equal(s.phase, 'reveal'); assert.ok(s.caught); assert.equal(s.points[s.thief], 0);
  for (const p of ps) if (p.pid !== s.thief) assert.equal(s.points[p.pid], 500);
  const nar = G.narration(s); assert.ok(nar.startsWith(`It was taken during ${G.during(s.when)}, and hidden in the ${G.WHATS[s.what].toLowerCase()}.`));
  assert.equal(G.callouts(G.tvView(s, t)).length, 4);
}
console.log('fails', fails, 'bots caught the thief', (caught / games).toFixed(2));
process.exit(fails ? 1 : 0);
