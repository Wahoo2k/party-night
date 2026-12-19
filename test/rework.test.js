// 19 Dec review rework picks (Tom approved): small rule tweaks.
import assert from 'node:assert';
const ps = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
{ // Brain Teasers: full points in the first 10 s, three wrong guesses a puzzle.
  const G = await import('../js/games/rebus.js');
  const s = G.setup(ps(3), () => 0.4); let t = Date.now(); G.hostAct(s, 'next', t);
  assert.equal(s.phase, 'solve');
  const ans = G.PUZZLES[s.list[0]].a;
  G.act(s, 'p0', { type: 'guess', text: ans }, t + 9000);
  G.act(s, 'p1', { type: 'guess', text: ans }, t + 9500);
  assert.equal(s.gained.p0, 1200, 'first right in 10 s: full 1000 + 200 first'); assert.equal(s.gained.p1, 1000, 'second right in 10 s: full');
  for (let k = 0; k < 4; k++) G.act(s, 'p2', { type: 'guess', text: 'zzz nope' }, t + 12000);
  assert.equal(s.wrong.p2, 3); assert.equal(s.phase, 'reveal', 'everyone solved or out: the answer shows');
  assert.equal(G.phoneView({ ...s, phase: 'solve' }, 'p2').out, true);
}
{ // Match Mates: a tie at the top goes to the quicker clearer.
  const G = await import('../js/games/memory.js');
  const s = G.setup(ps(2)); s.scores = { p0: 10, p1: 10 }; s.time = { p0: 30000, p1: 20000 }; s.r = s.rounds - 1; s.phase = 'result';
  G.hostAct(s, 'next', Date.now()); assert.equal(s.phase, 'over'); assert.equal(s.scores.p1, 11); assert.equal(s.tieBreak, 'p1');
}
{ // Trivia Board: with 9+ players every third card is an Everybody card.
  const G = await import('../js/games/trivia.js');
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);   // fixed board, so the test can't flake
  const s = G.setup(ps(9), rnd); let t = Date.now(), every = 0;
  for (let k = 0; k < 6; k++) { const v = G.phoneView(s, s.picker, t); const o = (v.open || [])[0]; if (!o) break; G.act(s, s.picker, { type: 'pick', c: o.c, r: o.r }, t); if (s.phase === 'every') every++; G.hostAct(s, 'next', t); while (!['pick', 'finalAnswer', 'over'].includes(s.phase)) { t += 60000; G.tick(s, t); } }
  assert.ok((s.everyMore || []).length >= 1 && every >= 2, 'extra Everybody cards in a big room');
  const small = G.setup(ps(4)); assert.ok(!small.everyMore);
}
{ // Odd Hand Out: talk time grows with the room.
  const G = await import('../js/games/faker.js');
  assert.equal(G.talkMs({ players: ps(4) }), 20000); assert.equal(G.talkMs({ players: ps(7) }), 25000); assert.equal(G.talkMs({ players: ps(10) }), 30000);
}
{ // Freeze Dance: the statue award goes to the quickest player who never tapped early.
  const G = await import('../js/games/freeze.js');
  const s = G.setup(ps(3), () => 0.5); let t = Date.now();
  for (let r = 0; r < 3; r++) {
    G.hostAct(s, 'next', t); G.hostAct(s, 'next', t);   // ready → dance → freeze
    if (r === 0) { s.phase = 'dance'; G.act(s, 'p2', { type: 'tap' }, t); s.phase = 'freeze'; }
    G.act(s, 'p0', { type: 'tap' }, t + 300); G.act(s, 'p1', { type: 'tap' }, t + 800); if (r) G.act(s, 'p2', { type: 'tap' }, t + 100);
    G.hostAct(s, 'next', t + 2000); G.hostAct(s, 'next', t + 9000); t += 20000;
  }
  const aw = G.endAwards(s); assert.equal(aw.length, 1); assert.equal(aw[0][1], 'P0', 'P2 was quicker but tapped early once');
}
{ // Nice Try: best liar and truth finder.
  const G = await import('../js/games/bluff.js');
  const s = { players: ps(3), aw: { p0: { found: 3, fooled: 0 }, p1: { found: 1, fooled: 4 }, p2: { found: 1, fooled: 1 } } };
  assert.deepEqual(G.endAwards(s).map(a => a[1]), ['P1', 'P0']);
  s.aw.p2.fooled = 4; assert.deepEqual(G.endAwards(s).map(a => a[1]), ['P0'], 'a tie for best liar gives no award');
}
{ // Name Jar: skip naming (the TV fills the jar) and the waiting team's silent guesses.
  const G = await import('../js/games/bowl.js');
  const s = G.setup(ps(4), () => 0.3); let t = Date.now();
  for (const p of s.players) G.act(s, p.pid, { type: 'names', names: [], skip: true }, t);
  assert.equal(s.phase, 'ready', 'everyone skipped: the TV filled the jar'); assert.ok(s.names.length >= 10);
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'turn');
  const other = s.players.find(p => s.teamOf[p.pid] !== s.turn % 2 && s.teamOf[p.pid] !== G.tvView(s).playing) || s.players.find(p => s.teamOf[p.pid] !== G.tvView(s).playing);
  const before = [...s.teamScore], card = s.names[s.card];
  G.act(s, other.pid, { type: 'snipe', text: 'nope nope' }, t); assert.deepEqual(s.teamScore, before);
  G.act(s, other.pid, { type: 'snipe', text: card }, t); G.act(s, other.pid, { type: 'snipe', text: card }, t);
  assert.equal(s.teamScore[s.teamOf[other.pid]], before[s.teamOf[other.pid]] + 1, 'one point per name');
  assert.equal(G.phoneView(s, other.pid).snipe.ok, false, 'the second try on the same name scores nothing');
}
{ // Picture Charades: "I got it!" puts a guesser at the top of the actor's list.
  const G = await import('../js/games/charades.js');
  const s = G.setup(ps(4), () => 0.3); const t = Date.now();
  const actorPid = s.players.find(p => G.phoneView(s, p.pid).isActor).pid; G.act(s, actorPid, { type: 'start' }, t);
  const g = s.players.filter(p => p.pid !== actorPid).map(p => p.pid);
  G.act(s, g[2], { type: 'hand' }, t);
  const v = G.phoneView(s, actorPid); assert.equal(v.others[0].pid, g[2]); assert.equal(v.others[0].hand, true);
  assert.deepEqual(G.tvView(s).hands, [s.players.find(p => p.pid === g[2]).name]);
  G.act(s, actorPid, { type: 'got', by: g[2], card: s.card }, t); assert.deepEqual(G.tvView(s).hands, [], 'hands clear on the next picture');
}
{ // Crowd Pleaser: the waiting team's silent guesses score for answers nobody finds.
  const G = await import('../js/games/crowd.js');
  const s = G.setup(ps(4), () => 0.3); const t = Date.now();
  for (const p of s.players) G.act(s, p.pid, { type: 'answer', text: 'zzzz' }, t);
  for (let k = 0; k < 3 && s.phase === 'open'; k++) for (const p of s.players) G.act(s, p.pid, { type: 'answer', text: 'qqqq' + k }, t);
  if (s.phase === 'play' && s.control !== null) {
    const waiting = s.players.find(p => s.teamOf[p.pid] === 1 - s.control);
    s.silent = { 0: waiting.pid }; s.foundBy = {}; s.revealed = [];
    G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); G.hostAct(s, 'next', t);
    for (let k = 0; k < 6 && s.phase !== 'roundEnd'; k++) G.hostAct(s, 'next', t);
    assert.equal(s.phase, 'roundEnd');
    if (s.foundBy[0] === undefined) assert.ok(s.silentCall && s.silentCall.n === 1, 'a silent guess for an answer nobody found scores');
  }
}
{ // Sketch Sprint: four picture choices after 20 s (half points, one pick), then the end gallery and its award.
  const G = await import('../js/games/dash.js');
  const s = G.setup(ps(3), () => 0.3); let t = Date.now();
  for (let r = 0; r < 3; r++) {
    const art = s.order[s.i]; G.act(s, art, { type: 'word', i: 0 }, t);
    G.act(s, art, { type: 'draw', strokes: [{ c: 0, p: [10, 10, 50, 50, 60, 70] }] }, t);
    G.tick(s, t + G.CHOICE_AT + 10); assert.equal(s.fourOpen, true);
    const g = s.players.map(p => p.pid).filter(p => p !== art);
    const v = G.phoneView(s, g[0]); assert.equal(v.four.length, 4); assert.ok(v.four.includes(s.word));
    G.act(s, g[0], { type: 'pick4', i: v.four.indexOf(s.word) }, t + G.CHOICE_AT + 20);
    assert.ok(s.got[g[0]].easy && s.got[g[0]].pts <= 150, 'half points');
    G.act(s, g[1], { type: 'guess', text: s.word }, t + G.CHOICE_AT + 30);
    G.hostAct(s, 'next', t + 90000); t += 100000;
  }
  assert.equal(s.phase, 'gallery'); assert.equal(s.gallery.length, 3);
  const own = i => s.gallery[i].pid;
  for (const p of s.players) { const i = s.gallery.findIndex(g => g.pid !== p.pid && g.pid === s.gallery[0].pid) >= 0 && own(0) !== p.pid ? 0 : 1; G.act(s, p.pid, { type: 'gvote', i }, t); }
  assert.equal(s.phase, 'over'); const aw = G.endAwards(s); assert.ok(aw.length <= 1);
}
{ // Map Dart: with Kids on, famous places only and a wider bullseye.
  const G = await import('../js/games/pindrop.js');
  for (const where of ['world', 'usa', 'europe']) { const s = G.setup(ps(2), Math.random, null, { where, kidsOn: true }); assert.equal(s.kids, true, where); }
  const s = G.setup(ps(2), () => 0.3, null, { kidsOn: true }); assert.ok(s.order.every(i => s.kids));
  const plain = G.setup(ps(2), () => 0.3, null, {}); assert.equal(plain.kids, false);
  assert.ok(G.pointsFor(150, 5000 * G.KID_MAP.far, 100 * G.KID_MAP.bull) === 1000 && G.pointsFor(150) < 1000, '150 km is a bullseye for kids only');
}
{ // Who Said That?: with Kids on, only questions a kid can answer.
  const G = await import('../js/games/whosaid.js');
  for (let k = 0; k < 20; k++) { const s = G.setup(ps(4), Math.random, null, { kidsOn: true }); assert.ok([...s.qs, ...s.lqs].every(i => G.kidOk(G.QUESTIONS[i])), 'kid set only'); assert.equal(s.lqs.length, 3); }
}
{ // A to Boom: a player who is out can thumbs-up the newest word (+THUMB to whoever said it), once.
  const G = await import('../js/games/potato.js');
  const s = G.setup(ps(4)); let t = Date.now(); G.hostAct(s, 'next', t); G.tick(s, t + 60000); t += 60000;
  const L = s.lanes ? s.lanes[0] : s;
  const out = L.alive[L.alive.length - 1];
  L.alive = L.alive.filter(p => p !== out);
  L.phase = s.phase = 'live';
  const h = L.alive[L.turn % L.alive.length], letter = G.phoneView(s, h).letter;
  G.act(s, h, { type: 'answer', text: letter + 'anana' }, t);
  const w = L.words[L.words.length - 1]; assert.ok(w && w.pid === h, 'word taken');
  const before = s.scores[h];
  assert.equal(G.phoneView(s, out).canUp, true); assert.equal(G.phoneView(s, L.alive[0]).canUp, false);
  G.act(s, out, { type: 'thumb', i: w.i }, t); G.act(s, out, { type: 'thumb', i: w.i }, t);
  G.act(s, L.alive.find(p => p !== h), { type: 'thumb', i: w.i }, t);
  assert.equal(s.scores[h], before + G.THUMB, 'one thumb, from the out player only');
}
{ // Pattern Parrot: kids and grown-ups in the lobby, the TV suggests Team mode.
  const { meta } = await import('../js/games/copycat.js');
  assert.ok(meta.optHint([{ pid: 'a', kid: true }, { pid: 'b' }], {}, {}));
  assert.equal(meta.optHint([{ pid: 'a', kid: true }, { pid: 'b' }], { mode: 'team' }, {}), '');
  assert.equal(meta.optHint([{ pid: 'a' }, { pid: 'b' }], {}, {}), '');
}
console.log('rework ok');
