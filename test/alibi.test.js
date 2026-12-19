// Sketchy Alibi: draw the evidence against another player, write an alibi for the charge against you, and the room
// votes Guilty or Not guilty case by case. The final: everyone draws against the leader.
import assert from 'node:assert';
import * as G from '../js/games/alibi.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'N' + i }));
const LINE = [{ c: 1, w: 1, p: [10, 10, 200, 200] }];
{
  const s = G.setup(P(4)); let t = Date.now();
  assert.equal(s.phase, 'draw'); assert.equal(s.R, 2); assert.equal(s.cases.length, 4);
  // everyone draws one case and is accused in one, never their own
  assert.deepEqual(new Set(s.cases.map(c => c.artist)).size, 4); assert.deepEqual(new Set(s.cases.map(c => c.accused)).size, 4);
  assert.ok(s.cases.every(c => c.artist !== c.accused));
  const round1 = s.cases.map(c => c.artist + '>' + c.accused);
  // the alibi waits for your drawing; the charge shows on your phone, the evidence never does
  const a0 = s.cases.find(c => c.accused === 'p0');
  G.act(s, 'p0', { type: 'alibi', text: 'I was asleep' }, t); assert.equal(a0.alibi, '', 'draw first');
  const v0 = G.phoneView(s, 'p0'); assert.equal(v0.task, 'draw'); assert.ok(v0.charge);
  G.act(s, 'p0', { type: 'draw', strokes: LINE }, t);
  assert.equal(G.phoneView(s, 'p0').task, 'alibi'); assert.equal(G.phoneView(s, 'p0').charge, a0.charge);
  assert.ok(!JSON.stringify(G.phoneView(s, 'p0')).includes('"strokes"'), 'no evidence on the accused phone');
  G.act(s, 'p0', { type: 'alibi', text: 'I was at my aunt\'s house' }, t); assert.equal(a0.alibi, 'I was at my aunt\'s house'); assert.ok(a0.alibiDone);
  G.act(s, 'p1', { type: 'draw', strokes: LINE }, t); G.act(s, 'p2', { type: 'draw', strokes: LINE }, t);
  t += 61000; G.tick(s, t); assert.equal(s.phase, 'alibi', 'time: on to the alibis');
  assert.ok(s.cases.find(c => c.artist === 'p3').late, 'no drawing in time');
  G.act(s, 'p1', { type: 'adraft', text: 'half an alib' }, t);
  t += 41000; G.tick(s, t); assert.ok(['case', 'result'].includes(s.phase), 'the trials (a case with no evidence goes straight to its verdict)');
  assert.equal(s.cases.find(c => c.accused === 'p1').alibi, 'half an alib', 'a draft counts when time runs out');
  // vote: only the jury (not the accused, not the artist)
  while (s.phase !== 'case') G.hostAct(s, 'next', t);
  const c = s.cases[s.order[s.i]];
  const jury = G.voters(s, c); assert.equal(jury.length, 2);
  G.act(s, c.accused, { type: 'vote', v: 'n' }, t); G.act(s, c.artist, { type: 'vote', v: 'g' }, t);
  assert.equal(Object.keys(c.votes).length, 0, 'accused and artist do not vote');
  const before = { ...s.scores };
  G.act(s, jury[0], { type: 'vote', v: 'g' }, t); G.act(s, jury[1], { type: 'vote', v: 'g' }, t);
  assert.equal(s.phase, 'case', 'everyone voted, but the room gets a few seconds first');
  t += 7000; G.tick(s, t); assert.equal(s.phase, 'result'); assert.equal(c.result.verdict, 'guilty');
  assert.equal(s.scores[c.artist] - before[c.artist], 300, 'two guilty votes and the verdict'); assert.equal(s.scores[c.accused] - before[c.accused], 0);
  const tv = G.tvView(s, t); assert.equal(tv.result.artist, s.players.find(p => p.pid === c.artist).name, 'the artist is named at the verdict');
  // play out the round; round two pairs people differently
  while (s.r === 1) { t += 30000; G.tick(s, t); }
  assert.equal(s.phase, 'draw'); assert.notDeepEqual(s.cases.map(x => x.artist + '>' + x.accused), round1);
}
{ // a dismissed case (no evidence) and a hung jury
  const s = G.setup(P(3)); let t = Date.now();
  const [x, y, z] = s.cases; G.act(s, x.artist, { type: 'draw', strokes: LINE }, t); G.act(s, y.artist, { type: 'draw', strokes: LINE }, t); G.act(s, z.artist, { type: 'draw', strokes: [] }, t);
  for (const p of s.players) G.act(s, p.pid, { type: 'alibi', text: 'Not me' }, t);
  assert.ok(['case', 'result'].includes(s.phase), 'all alibis in: straight to the trials');
  let guard = 0, seen = new Set();
  while (s.r === 1 && guard++ < 50) {
    if (s.phase === 'result') { seen.add(s.cases[s.order[s.i]].result.verdict); }
    t += 21000; G.tick(s, t);
  }
  assert.ok(seen.has('dismissed')); assert.ok(seen.has('hung'), 'no votes: a hung jury');
}
{ // the final: everyone draws against the leader; exhibit picks and Not guilty votes pay
  const s = G.setup(P(4), Math.random, null, { short: true }); let t = Date.now();
  assert.equal(s.R, 1);
  s.scores = { p0: 0, p1: 900, p2: 100, p3: 0 };
  s.r = 1; s.cases = []; s.order = [0]; s.cases = [{ artist: 'p0', accused: 'p1', charge: 'x', strokes: LINE, done: true, alibi: 'a', alibiDone: true, votes: {}, result: null }]; s.i = 0; s.phase = 'result';
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'draw'); assert.ok(s.final); assert.equal(s.leader, 'p1');
  assert.equal(s.cases.length, 3); assert.ok(s.cases.every(c => c.accused === 'p1' && c.artist !== 'p1'));
  assert.equal(G.phoneView(s, 'p1').task, 'alibi', 'the leader writes the alibi straight away');
  G.act(s, 'p1', { type: 'alibi', text: 'I was busy winning' }, t);
  for (const c of s.cases) G.act(s, c.artist, { type: 'draw', strokes: LINE }, t);
  assert.equal(s.phase, 'case');
  const k = pid => s.cases.findIndex(c => c.artist === pid);
  G.act(s, 'p0', { type: 'pick', k: k('p0') }, t); assert.equal(s.fpicks.p0, undefined, 'not your own exhibit');
  G.act(s, 'p0', { type: 'pick', k: k('p2') }, t); G.act(s, 'p2', { type: 'pick', k: k('p0') }, t); G.act(s, 'p3', { type: 'pick', k: k('p0') }, t); G.act(s, 'p1', { type: 'pick', k: k('p3') }, t);
  G.act(s, 'p1', { type: 'vote', v: 'n' }, t); assert.equal(s.fvotes.p1, undefined, 'the leader does not vote');
  const b = { ...s.scores };
  G.act(s, 'p0', { type: 'vote', v: 'n' }, t); G.act(s, 'p2', { type: 'vote', v: 'g' }, t); G.act(s, 'p3', { type: 'vote', v: 'g' }, t);
  t += 10000; G.tick(s, t); assert.equal(s.phase, 'result'); assert.equal(s.fresult.verdict, 'guilty');
  assert.equal(s.scores.p0 - b.p0, 400, 'two picks'); assert.equal(s.scores.p1 - b.p1, 200, 'one Not guilty');
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'over');
}
{ // a double down on your evidence doubles a won case
  const s = G.setup(P(4)); let t = Date.now();
  const mine = s.cases.find(c => c.artist === 'p0');
  G.act(s, 'p0', { type: 'twist', kind: 'down' }, t); assert.equal(s.tw.use.p0.on, 'evidence');
  for (const c of s.cases) G.act(s, c.artist, { type: 'draw', strokes: LINE }, t);
  for (const p of s.players) G.act(s, p.pid, { type: 'alibi', text: 'Not me' }, t);
  while (s.cases[s.order[s.i]] !== mine) { t += 21000; G.tick(s, t); t += 11000; G.tick(s, t); }
  const b = s.scores.p0;
  for (const j of G.voters(s, mine)) G.act(s, j, { type: 'vote', v: 'g' }, t);
  t += 7000; G.tick(s, t); assert.equal(s.scores.p0 - b, 600, '300 for the case, doubled');
}
let fails = 0;
for (let g = 0; g < 200; g++) {
  const n = 3 + (g % 8), ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(ps, Math.random, null, { short: g % 4 === 0 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 8000) {
    for (const p of ps) { const v = G.phoneView(st, p.pid); JSON.stringify(v); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    const v = G.tvView(st, tt); JSON.stringify(v); G.narration(st); G.cue(st); G.cueEvent(st); G.audienceView(st, 'x'); G.audienceTv(st); G.moments(v);
    tt += 1000; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
  G.endBeat(G.tvView(st, tt)); G.endAwards(st);
  assert.ok(Object.values(st.scores).every(x => x >= 0 && x % 100 === 0), JSON.stringify(st.scores));
}
assert.equal(fails, 0);
console.log('alibi ok');
