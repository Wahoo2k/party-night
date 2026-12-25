import * as G from '../js/games/bowl.js';
import assert from 'node:assert';
let fails = 0, prev = null;
for (let g = 0; g < 1200; g++) {
  const n = 4 + (g % 17);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, prev); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 4000) {
    for (const p of players) if (Math.random() < 0.95) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 2500; G.tick(s, t);
  }
  if (s.phase !== 'over') { if (!fails) console.log('stuck', s.phase, s.round); fails++; }
  // every name got guessed once per round
  else assert.equal(s.teamScore[0] + s.teamScore[1] - (s.callPts?.[0] || 0) - (s.callPts?.[1] || 0), s.names.length * 3);   // plus points for calling it right
  prev = s;
}
// guessers never see the card; stale taps are ignored
const ps = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps); ps.forEach(p => G.act(s, p.pid, { type: 'names', names: ['Santa Claus', 'santa claus', 'A Pirate'] }));
assert.equal(s.phase, 'ready'); assert.ok(s.names.length >= 10);
assert.equal(s.names.filter(x => x.toLowerCase().includes('santa')).length, 1);
G.hostAct(s, 'next');
for (const p of ps) { const v = G.phoneView(s, p.pid); assert.equal(v.card !== undefined, v.isGiver); }
const giver = ps.find(p => G.phoneView(s, p.pid).isGiver).pid;
const c = s.card; G.act(s, giver, { type: 'got', card: c }); G.act(s, giver, { type: 'got', card: c });
assert.equal(s.teamScore[0] + s.teamScore[1], 1);
// C105: with people on a team, a bot is never its clue-giver (bots only make the call); C104: the most-skipped names
// come as the last round's recap.
{
  const mix = [{ pid: 'h0', name: 'Ann' }, { pid: 'bot-1', name: 'B1' }, { pid: 'h2', name: 'Cy' }, { pid: 'bot-3', name: 'B3' }];
  const s = G.setup(mix, Math.random, null, { teams: { h0: 0, 'bot-1': 0, h2: 1, 'bot-3': 1 } });
  mix.forEach(p => G.act(s, p.pid, { type: 'names', names: ['Santa Claus', 'A pirate', 'A ninja'] }));
  let t = Date.now(), guard = 0, sawTough = null;
  while (s.phase !== 'over' && guard++ < 6000) {
    if (s.phase === 'turn') { const g = mix.find(p => G.phoneView(s, p.pid).isGiver); assert.ok(!g.pid.startsWith('bot-'), 'a bot gave clues to people');
      G.act(s, g.pid, { type: Math.random() < 0.6 ? 'got' : 'skip', card: s.card }, t); }
    for (const p of mix) { const a = G.botAct(G.phoneView(s, p.pid)); if (a && p.pid.startsWith('bot-')) { assert.ok(a.type === 'names' || a.type === 'call', 'bots only call: ' + a.type); G.act(s, p.pid, a, t); } }
    if (s.phase === 'roundEnd' && s.round === 2) sawTough = G.tvView(s, t).tough;
    t += 1500; G.tick(s, t);
  }
  assert.equal(s.phase, 'over');
  const top = Math.max(...Object.values(s.skipped || { x: 0 }));
  if (top) { assert.ok(sawTough?.length && sawTough[0].n === top, 'most-skipped first'); }
}
console.log('fails', fails);
// 25 Dec (Tom's flags 224 and 225): the Over/Under number fits the round and the jar, and a name skipped in One word stays out for the turn.
{
  const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps, () => 0.4);
  G.hostAct(s, 'next', 0); assert.equal(s.phase, 'ready'); assert.equal(s.line, 2.5, 'starts at 2 and a half');
  s.round = 1; s.turnLog = [{ round: 0, got: 6 }]; assert.equal(G.lineFor(s), 3.5, 'six when describing is about three with one word');
  s.turnLog.push({ round: 1, got: 1 }); assert.equal(G.lineFor(s), 2.5, 'turns of this round count more');
  s.bowl = s.bowl.slice(0, 2); assert.equal(G.lineFor(s), 1.5, 'never more than the jar holds'); s.bowl = s.bowl.slice(0, 1); assert.equal(G.lineFor(s), 0.5);
  for (const round of [1, 2]) {
    const t = G.setup(ps, () => 0.4); G.hostAct(t, 'next', 0); t.round = round; G.hostAct(t, 'next', 1); assert.equal(t.phase, 'turn');
    const who = ps.find(p => G.phoneView(t, p.pid).isGiver).pid, first = t.card, total = t.bowl.length + 1; let back = false;
    G.act(t, who, { type: 'skip', card: first }, 2);
    assert.equal(G.tvView(t, 2).inBowl, total, 'the jar still holds it');
    while (t.phase === 'turn' && G.phoneView(t, who).canSkip) { G.act(t, who, { type: 'got', card: t.card }, 3); if (t.card === first) back = true; }
    if (t.phase === 'turn' && !back) G.act(t, who, { type: 'got', card: t.card }, 4);
    assert.equal(back, round !== 1);
    if (round === 1) { assert.equal(t.phase, 'turnEnd', 'the turn is over, not the round'); assert.deepEqual(t.bowl, [first], 'back in the jar for the next team'); }
  }
}
process.exit(fails ? 1 : 0);
