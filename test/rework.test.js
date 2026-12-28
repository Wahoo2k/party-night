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
  let seed = 15; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);   // fixed board, so the test can't flake (15 since the question banks grew: 176 of 200 boards show it, the rest hide the cards further down)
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
  for (let r = 0; r < 6; r++) {   // three players draw twice each (24 Dec)
    const art = s.order[s.i]; G.act(s, art, { type: 'word', i: 0 }, t);
    G.act(s, art, { type: 'draw', strokes: [{ c: 0, p: [10, 10, 50, 50, 60, 70] }] }, t);
    G.tick(s, t + G.CHOICE_AT + 10); assert.equal(s.fourOpen, true);
    const g = s.players.map(p => p.pid).filter(p => p !== art);
    let v = G.phoneView(s, g[0]); assert.ok(v.offer && !v.four && !JSON.stringify(v).includes(`"${s.word}"`), 'hidden until the player agrees to half points');
    G.act(s, g[0], { type: 'pick4', i: s.four.indexOf(s.word) }, t + G.CHOICE_AT + 15); assert.ok(!s.got[g[0]], 'no pick before agreeing');
    G.act(s, g[0], { type: 'half' }, t + G.CHOICE_AT + 16);
    assert.ok(!G.phoneView(s, g[1]).four, 'only for the player who agreed');
    v = G.phoneView(s, g[0]); assert.equal(v.four.length, 4); assert.ok(v.four.includes(s.word));
    G.act(s, g[0], { type: 'pick4', i: v.four.indexOf(s.word) }, t + G.CHOICE_AT + 20);
    assert.ok(s.got[g[0]].easy && s.got[g[0]].pts <= 150, 'half points');
    G.act(s, g[1], { type: 'guess', text: s.word }, t + G.CHOICE_AT + 30);
    G.hostAct(s, 'next', t + 90000); t += 100000;
  }
  assert.equal(s.phase, 'gallery'); assert.equal(s.gallery.length, 6);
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
{ // The Moon Diamond: one private yes/no question an act; only the asker sees the answer.
  const G = await import('../js/games/mystery.js');
  const ps4=['a','b','c','d'].map(p=>({pid:p,name:p.toUpperCase()}));
  const s=G.setup(ps4); G.hostAct(s,'next',Date.now());
  assert.equal(s.phase,'act');
  let v=G.phoneView(s,'a'); assert.equal(v.ask.qs.length,3);
  G.act(s,'a',{type:'ask',to:'b',q:0}); G.act(s,'a',{type:'ask',to:'c',q:1});
  assert.equal(s.asks.length,1);
  v=G.phoneView(s,'b'); assert.ok(v.incoming && v.incoming.from==='A');
  G.act(s,'b',{type:'answer',i:v.incoming.i,yes:true});
  v=G.phoneView(s,'a'); assert.equal(v.ask.ans,true); assert.equal(G.phoneView(s,'b').incoming,undefined);
  assert.equal(G.phoneView(s,'c').ask.to,undefined);
  assert.deepEqual(G.meta.readyPhases, ['act']);
}
{ // Warmer Colder: one secret guess a minute; a right one scores +1.
  const G = await import('../js/games/wordhunt.js');
  const s = G.setup(ps(5)); let t = Date.now(); G.hostAct(s, 'next', t);
  assert.equal(s.phase, 'ask');
  const g = s.players.map(p => p.pid).find(p => p !== s.host && p !== s.mole), h = s.players.map(p => p.pid).find(p => p !== s.host && p !== s.mole && p !== g);
  G.act(s, g, { type: 'pguess', text: 'zzz' }, t); G.act(s, g, { type: 'pguess', text: s.word.word }, t);
  assert.equal(s.pg[g].length, 1, 'one a minute');
  G.tick(s, s.askAt + 61000); G.act(s, g, { type: 'pguess', text: s.word.word.toUpperCase() }, t);
  assert.equal(s.pg[g].length, 2);
  const before = s.scores[g];
  G.act(s, s.host, { type: 'found', by: h }, t);
  for (const p of s.players) G.act(s, p.pid, { type: 'vote', target: p.pid === s.mole ? h : s.mole }, t);
  assert.equal(s.phase, 'end'); assert.ok(s.result.early.includes(g)); assert.equal(s.scores[g], before + 1 + 1, 'secret guess +1 and the catch +1');
}
{ // Letter Lists: from 7 players an answer two people share scores half (points count 2 each, target doubles).
  const G = await import('../js/games/letters.js');
  const s = G.setup(ps(7)); assert.equal(s.unit, 2); assert.equal(s.target, G.TARGET * 2);
  const L = G.phoneView(s, 'p0').letter[0];
  s.players.forEach((p, i) => (s.answers[p.pid] = [i < 2 ? L + 'pair' : i === 2 ? L + 'solo' : L + 'trio', '', '', '', '', '']));
  s.answers.p5[0] = L + 'trio'; s.answers.p6[0] = L + 'trio'; s.answers.p3[0] = L + 'trio'; s.answers.p4[0] = L + 'trio';
  assert.equal(G.judge(s, 0, 'p0'), 'pair'); assert.equal(G.judge(s, 0, 'p2'), 'ok'); assert.equal(G.judge(s, 0, 'p3'), 'dupe');
  const small = G.setup(ps(4)); assert.equal(small.unit, 1);
}
{ // Sketch Telephone: from 9 players each chain shows whole at once (one card per chain), and the game still ends.
  const G = await import('../js/games/sketch.js');
  const players = Array.from({ length: 10 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, () => 0.3); assert.ok(s.whole); assert.ok(!G.setup(players.slice(0, 8)).whole);
  let t = Date.now(), cards = 0, last = '', guard = 0;
  while (s.phase !== 'over' && guard++ < 4000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid), () => 0.3); if (a) G.act(s, p.pid, a, t); }
    if (s.phase === 'reveal') { assert.equal(s.show.k, s.steps - 1); const key = s.show.c + (s.show.verdict ? 'v' : ''); if (key !== last) { last = key; cards++; } if (s.show.c === 0 && !s.show.verdict) assert.ok(G.narration(s).startsWith('Time for the big reveal')); }
    t += 3000; G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.ok(cards >= G.BIG && cards <= G.BIG * 2, 'one card (plus verdict) per chain: ' + cards);
}
{ // Control Room: up to 10 players with no control name twice; blooper reel and awards at the end.
  const G = await import('../js/games/control.js');
  const players = Array.from({ length: 10 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  assert.equal(G.meta.max, 10);
  const s = G.setup(players, () => 0.4); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    if (s.phase === 'shift') { const names = Object.values(s.panels).flat().map(c => c.name); assert.equal(new Set(names).size, names.length, 'no name twice'); }
    for (const p of players.slice(0, 6)) { const a = G.botAct(G.phoneView(s, p.pid), Math.random); if (a) G.act(s, p.pid, a, t); }
    t += 1500; G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.ok(s.bloopers.length > 0, 'four idle players make bloopers');
  const v = G.tvView(s, t); assert.ok(v.reel.length >= 1 && v.reel.length <= 3); assert.ok(G.endBeat(v).html.includes('MISSED'));
  const aw = G.endAwards(s); assert.ok(aw.every(a => a.length === 3));
}
{ // House Divided: above 8 players two writers share an offer and the room votes on both catches at once.
  const G = await import('../js/games/split.js');
  const players = Array.from({ length: 10 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, () => 0.2); assert.ok(s.pairs); assert.ok(!G.setup(players.slice(0, 8)).pairs);
  const byPrompt = {}; s.items.forEach(it => (byPrompt[it.g] = (byPrompt[it.g] || new Set()).add(it.prompt)));
  assert.ok(Object.values(byPrompt).every(x => x.size === 1), 'a pair shares its offer');
  let t = Date.now(), g = 0, seen = 0;
  while (s.phase !== 'over' && g++ < 3000) {
    if (s.phase === 'vote') { const v = G.tvView(s, t); assert.ok(v.pair && v.sides.length === 2); }
    if (s.phase === 'result') { assert.equal(s.result.sides.length, 2); seen++; }
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid), Math.random); if (a) G.act(s, p.pid, a, t); }
    t += 1000; G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.ok(seen > 0);
}
{ // Silly Story: from 4 players one sneak a story gets a secret word; the others guess who; planting it pays.
  const G = await import('../js/games/story.js');
  const players = Array.from({ length: 5 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, () => 0.1); assert.ok(!G.setup(players.slice(0, 3)).sneak);
  let t = Date.now(), g = 0;
  while (s.phase !== 'vote' && g++ < 500) { for (const p of players) { const v = G.phoneView(s, p.pid); const a = G.botAct(v, () => 0.1); if (a && a.type === 'word' && v.secret) a.text = 'big ' + v.secret; if (a) G.act(s, p.pid, a, t); } t += 1000; G.tick(s, t); }
  const sneak = s.sneak; assert.ok(sneak); assert.ok(G.phoneView(s, players.find(p => p.pid !== sneak).pid).suspects);
  for (const p of players) G.act(s, p.pid, { type: 'vote', blank: s.owner.findIndex(o => o !== p.pid) }, t);
  assert.equal(s.phase, 'vote', 'waits for the guesses');
  players.filter(p => p.pid !== sneak).forEach((p, i) => G.act(s, p.pid, { type: 'guess', pid: i === 0 ? sneak : players.find(x => x.pid !== sneak && x.pid !== p.pid).pid }, t));
  assert.equal(s.phase, 'result'); assert.equal(s.result.sneak.planted, true); assert.equal(s.result.sneak.caught, 1); assert.equal(s.result.sneak.got, 2 * G.PLANT);
}
{ // Fill in the Funny: the first round mixes in pictures to caption (every third prompt); later rounds don't.
  const G = await import('../js/games/funny.js'), P = await import('../js/packs.js');
  assert.ok(P.SHELVED.includes('caption'));
  const players = Array.from({ length: 6 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random);
  const pics = s.matchups.filter(m => G.picOf(m.prompt)); assert.equal(pics.length, 2);
  const pid = pics[0].w[0]; assert.ok(G.phoneView(s, pid).mine.some(m => m.pic));
  let t = Date.now(), g = 0, seenPic = false;
  while (s.round === 0 && g++ < 500) {
    if (s.phase === 'vote' && G.picOf(s.matchups[s.m].prompt)) { seenPic = true; assert.ok(G.tvView(s, t).pic); assert.equal(G.narration(s), ''); }
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid), Math.random); if (a) G.act(s, p.pid, a, t); }
    t += 1000; G.tick(s, t);
  }
  assert.ok(seenPic); assert.ok(!s.matchups.some(m => !m.pair && G.picOf(m.prompt)), 'pictures only in round one');
}
{ // The Cookie Jar: from 8 players two jars go round at once, each with its own line, spare cookies and clock.
  const G = await import('../js/games/cookiejar.js');
  const players = Array.from({ length: 9 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random); let t = Date.now();
  assert.equal(s.phase, 'pass'); assert.equal(s.lanes.length, 2); assert.deepEqual(s.lanes.map(l => l.size), [18, 15]);
  const at = s.lanes.map(l => l.order[0]); assert.equal(G.tvView(s, t).ats.length, 2);
  at.forEach(pid => assert.ok(G.phoneView(s, pid).mine, 'both jars take a hand at once'));
  G.act(s, at[1], { type: 'take', n: 5 }, t); assert.equal(G.phoneView(s, s.lanes[1].order[1]).jarLeft, 10);
  t += 16000; G.tick(s, t); assert.equal(s.takes[at[0]], 3, "Jar A's clock ran out");
  while (s.phase === 'pass') for (const p of players) { const v = G.phoneView(s, p.pid); if (v.mine) G.act(s, p.pid, { type: 'take', n: v.takes[0] }, t); }
  assert.equal(s.phase, 'claim'); assert.ok(G.phoneView(s, at[0]).cleared, 'nothing is missing from Jar A');
  assert.ok(G.tvView(s, t).players.filter(p => p.cleared).every(p => p.jar === 'Jar A')); G.hostAct(s, 'next', t);
  assert.equal(G.phoneView(s, at[0]).suspects.length, 4, 'only the short jar has suspects');
  assert.equal(G.setup(players.slice(0, 7), Math.random).lanes.length, 1);
}
console.log('rework ok');
