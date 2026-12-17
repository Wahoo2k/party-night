// Knockout Night rules: the bottom of each stage is knocked out, Hecklers bet and drop one hazard, pairs in Partner
// Pick, the best-of-three duel, the champion takes the jar. Whole bot games end at every player count.
import assert from 'node:assert';
import * as G from '../js/games/knockout.js';
import { CH, IDS, rng, pathPoints } from '../js/games/knockout-play.js';
const mk = n => Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
const done = (s, scores, now) => Object.entries(scores).forEach(([p, sc], i) => G.act(s, p, { type: 'done', score: sc, text: sc + ' pts' }, now + i));
let now = Date.now();
assert.deepEqual([3, 4, 5, 6, 8, 12].map(G.knockN), [1, 1, 1, 2, 2, 2]); assert.equal(G.knockN(2), 0);
assert.equal(IDS.length, 9);
// every challenge: a puzzle from its seed (the same for every phone), a sentence, and a sane bot result
for (const id of IDS) { const c = CH[id], p = c.params(rng(7)); assert.deepEqual(p, c.params(rng(7)), id + ' same puzzle from the same seed'); assert.ok(c.how(p).length > 10 && c.how(p).length < 90, id + ' how'); for (let i = 0; i < 50; i++) { const b = c.bot(p, Math.random); assert.ok(b.score >= 0 && b.score <= 1000 && b.text, id + ' bot'); } assert.ok(c.dur >= 15 && c.dur <= 30); }
{ const pts = pathPoints(CH.path.params(rng(3))); assert.equal(pts.length, 121); assert.ok(pts.every(([x, y]) => x > 20 && x < 280 && y > 10 && y < 370), 'the path stays inside its box'); }
{
  // six players: two leave after stage one, scores and the jar
  const s = G.setup(mk(6), Math.random, null, {}); assert.equal(s.phase, 'ready'); assert.equal(s.jar, G.PTS.jar0);
  G.act(s, 'p0', { type: 'bet', target: 'p1' }, now); assert.deepEqual(s.bets, {}, 'survivors cannot bet');
  G.act(s, 'p0', { type: 'done', score: 900 }, now); assert.deepEqual(s.res, {}, 'no results before the stage starts');
  G.hostAct(s, 'next', now); assert.equal(s.phase, 'play');
  const pv = G.phoneView(s, 'p0'); assert.ok(pv.key && pv.ch === s.ch && pv.seed === s.seed); assert.equal(JSON.stringify(pv), JSON.stringify(G.phoneView(s, 'p0')), 'steady');
  done(s, { p0: 900, p1: 800, p2: 700, p3: 600, p4: 200, p5: 100 }, now); assert.equal(s.phase, 'reveal');
  assert.deepEqual(s.alive, ['p0', 'p1', 'p2', 'p3']); assert.deepEqual(s.out, ['p5', 'p4']);
  assert.deepEqual(mk(6).map(p => s.scores[p.pid]), [200, 100, 100, 100, 0, 0]); assert.equal(s.jar, G.PTS.jar0 + G.PTS.jarStep);
  const tv = G.tvView(s, now); assert.deepEqual(tv.knocked, ['P4', 'P5']); assert.equal(tv.seats.length, 6); assert.equal(tv.order[0].names[0], 'P0');
  assert.equal(G.phoneView(s, 'p5').wasOut, true);
  // stage two: Hecklers bet once, drop one hazard each (one per survivor), and play along
  G.hostAct(s, 'next', now); assert.equal(s.phase, 'ready'); assert.equal(s.stage, 2);
  G.act(s, 'p4', { type: 'bet', target: 'p3' }, now); G.act(s, 'p4', { type: 'bet', target: 'p0' }, now); assert.equal(s.bets.p4, 'p3', 'a bet is final');
  G.act(s, 'p5', { type: 'bet', target: 'p0' }, now);
  G.act(s, 'p4', { type: 'haz', target: 'p0', kind: 'wobble' }, now); G.act(s, 'p5', { type: 'haz', target: 'p0', kind: 'shrink' }, now); assert.equal(s.hazards.p0.kind, 'wobble', 'one hazard per survivor'); assert.equal(s.hazLeft.p5, 1);
  G.act(s, 'p4', { type: 'haz', target: 'p1', kind: 'smudge' }, now); assert.equal(s.hazards.p1, undefined, 'one hazard a game'); G.act(s, 'p5', { type: 'haz', target: 'p1', kind: 'nope' }, now); assert.equal(s.hazards.p1, undefined);
  assert.equal(G.phoneView(s, 'p4').dropped.on, 'P0'); assert.equal(G.phoneView(s, 'p0').hazard, undefined, 'the hazard is a surprise until the stage starts');
  G.hostAct(s, 'next', now); assert.equal(G.phoneView(s, 'p0').hazard.kind, 'wobble'); assert.equal(G.phoneView(s, 'p0').hazard.by, 'P4');
  done(s, { p0: 500, p1: 800, p2: 700, p3: 100, p4: 300, p5: 50 }, now); assert.equal(s.phase, 'reveal');
  assert.deepEqual(s.alive, ['p0', 'p1', 'p2']); assert.equal(s.scores.p4, G.PTS.bet + G.PTS.beat, 'called it, and would have survived'); assert.equal(s.scores.p5, 0);
  // stage three, then the duel
  G.hostAct(s, 'next', now); G.hostAct(s, 'next', now); done(s, { p0: 500, p1: 800, p2: 5 }, now); G.hostAct(s, 'next', now); assert.equal(s.phase, 'reveal'); assert.deepEqual(s.alive, ['p0', 'p1']);
  G.hostAct(s, 'next', now); assert.ok(s.duel); assert.equal(s.duel.n, 1); assert.equal(G.cue(s).title, 'The Final Duel');
  G.act(s, 'p2', { type: 'bet', target: 'p0' }, now); G.hostAct(s, 'next', now); done(s, { p0: 900, p1: 100 }, now); G.hostAct(s, 'next', now);
  assert.equal(s.duel.wins.p0, 1); assert.equal(s.result.champ, null); assert.ok(s.result.called.includes('p2')); assert.deepEqual(s.alive, ['p0', 'p1']);
  G.hostAct(s, 'next', now); G.hostAct(s, 'next', now); done(s, { p0: 100, p1: 900 }, now); G.hostAct(s, 'next', now); assert.equal(s.result.champ, null);
  const before = s.scores.p1; G.hostAct(s, 'next', now); G.hostAct(s, 'next', now); done(s, { p0: 100, p1: 900 }, now); G.hostAct(s, 'next', now);
  assert.equal(s.result.champ, 'p1'); assert.equal(s.scores.p1, before + s.jar + G.PTS.top); assert.equal(G.tvView(s, now).champ, 'P1'); assert.equal(G.phoneView(s, 'p1').champ, true);
  G.hostAct(s, 'next', now); assert.equal(s.phase, 'over'); assert.equal(G.tvView(s, now).scores[0].name, 'P1'); assert.equal(G.phoneView(s, 'p1').place, 1);
}
{
  // a player who never plays finishes below everyone who did; ties go to the faster finisher
  const s = G.setup(mk(4), Math.random, null, {}); G.hostAct(s, 'next', now); G.act(s, 'p0', { type: 'done', score: 0 }, now + 9000); G.act(s, 'p1', { type: 'done', score: 500 }, now + 5000); G.act(s, 'p2', { type: 'done', score: 500 }, now + 2000);
  G.hostAct(s, 'next', now + 30000); assert.deepEqual(s.out, ['p3']); assert.equal(s.result.rows[0].m[0], 'p2');
}
{
  // Partner Pick: players who picked each other pair up with a bonus; nobody learns who picked whom one way
  const s = G.setup(mk(6), Math.random, null, { mode: 'partners' }); assert.ok(G.phoneView(s, 'p0').pickable.length === 5);
  G.act(s, 'p0', { type: 'pick', target: 'p1' }, now); G.act(s, 'p1', { type: 'pick', target: 'p0' }, now); G.act(s, 'p2', { type: 'pick', target: 'p0' }, now); G.act(s, 'p2', { type: 'pick', target: 'p2' }, now);
  assert.ok(!JSON.stringify(G.tvView(s, now)).includes('"pick"') && !JSON.stringify(G.phoneView(s, 'p0')).includes('P2'.concat(' picked')), 'picks stay private');
  G.hostAct(s, 'next', now); assert.equal(s.pairs.length, 3); assert.deepEqual(s.pairs[0], { m: ['p0', 'p1'], mutual: true }); assert.equal(G.phoneView(s, 'p0').mate, 'P1'); assert.equal(G.phoneView(s, 'p0').mutual, true);
  assert.ok(s.pairs.every(u => u.m.length === 2) && new Set(s.pairs.flatMap(u => u.m)).size === 6);
  const sc = { p0: 1000, p1: 900 }; s.pairs.slice(1).forEach((u, i) => { sc[u.m[0]] = 300 - i * 200; sc[u.m[1]] = 280 - i * 200; }); done(s, sc, now);
  assert.deepEqual([...s.out].sort(), [...s.pairs[2].m].sort(), 'the bottom pair goes together'); assert.equal(s.scores.p0, G.PTS.safe + G.PTS.top + G.PTS.mutual);
  assert.equal(G.tvView(s, now).partners, true);
  // odd number: one goes it alone
  const s3 = G.setup(mk(5), Math.random, null, { mode: 'partners' }); G.hostAct(s3, 'next', now); assert.deepEqual(s3.pairs.map(u => u.m.length).sort(), [1, 2, 2]);
}
// whole games with bots, both modes, every player count: they end, the champion is on top, scores are sane
for (const mode of ['solo', 'partners']) for (let n = 3; n <= 12; n++) for (let g = 0; g < 25; g++) {
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(players, Math.random, null, { mode }); let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 4000) { for (const p of players) { const v = G.phoneView(s, p.pid), a = G.botAct(v, Math.random); if (a) G.act(s, p.pid, a, t, Math.random); } JSON.stringify(G.tvView(s, t)); G.narration(s); G.cue(s); G.moments(G.tvView(s, t)); t += 1500; G.tick(s, t, Math.random); }
  assert.equal(s.phase, 'over', `${n} players ${mode}`); assert.equal(s.alive.length, 1); const k = G.tvView(s, t).scores; assert.equal(k[0].pid, s.alive[0], 'the champion is on top'); assert.ok(k.every(x => Number.isFinite(x.score) && x.score >= 0)); assert.ok(s.stage <= 9, 'no challenge twice');
  assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
// and on the clock alone (nobody touches a phone)
{ const s = G.setup(mk(5), Math.random); let t = Date.now(), n = 0; while (s.phase !== 'over' && n++ < 3000) { t += 700; G.tick(s, t, Math.random); } assert.equal(s.phase, 'over'); }
console.log('ok knockout');
