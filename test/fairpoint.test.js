// Fair Point: everyone defends one opinion and answers one, the room's votes pay the right writer, the two writers'
// calls score, a double down settles on its card, the house fills gaps, and bot games always finish.
import assert from 'node:assert';
import * as G from '../js/games/fairpoint.js';

const ps = ['a', 'b', 'c', 'd', 'e'].map(p => ({ pid: p, name: p.toUpperCase() }));
let s = G.setup(ps, Math.random, null, {}), t = Date.now();
assert.equal(s.phase, 'write'); assert.equal(s.cards.length, 5); assert.equal(s.rounds, 2);
assert.equal(new Set(s.cards.map(c => c.def)).size, 5, 'everyone defends one');
assert.equal(new Set(s.cards.map(c => c.atk)).size, 5, 'everyone answers one');
assert.ok(s.cards.every(c => c.def !== c.atk));
assert.equal(new Set(s.cards.map(c => c.op)).size, 5, 'five different opinions');
// A comeback can't be written before the case it answers.
const c0 = s.cards[0];
G.act(s, c0.atk, { type: 'back', text: 'Too early' }, t); assert.equal(c0.back, null);
assert.equal(G.phoneView(s, c0.atk).task, 'case');
G.act(s, c0.def, { type: 'case', text: 'It just makes sense.' }, t);
G.act(s, c0.atk, { type: 'case', text: 'Mine is better.' }, t);
assert.equal(G.phoneView(s, c0.atk).task, 'back', 'their case is in, so the comeback opens');
G.act(s, c0.atk, { type: 'back', text: 'No it does not.' }, t); assert.equal(c0.back, 'No it does not.');
G.act(s, c0.def, { type: 'case', text: 'second try' }, t); assert.equal(c0.case, 'It just makes sense.', 'one case each');
// Everyone writes: the hearing starts by itself.
for (const c of s.cards) if (c.case === null) G.act(s, c.def, { type: 'case', text: 'Case of ' + c.def }, t);
for (const c of s.cards) if (c.back === null) G.act(s, c.atk, { type: 'back', text: 'Back of ' + c.atk }, t);
assert.equal(s.phase, 'hear'); assert.equal(s.k, 0);
// Votes: only the other three; the two writers call it.
const c = s.cards[0], vs = ps.map(p => p.pid).filter(p => p !== c.def && p !== c.atk);
G.act(s, c.def, { type: 'vote', pick: 'y' }, t); assert.equal(c.votes[c.def], undefined, 'no voting on your own card');
G.act(s, c.def, { type: 'guess', pick: 'y' }, t); G.act(s, c.atk, { type: 'guess', pick: 'n' }, t);
G.act(s, vs[0], { type: 'vote', pick: 'y' }, t); G.act(s, vs[1], { type: 'vote', pick: 'y' }, t); G.act(s, vs[2], { type: 'vote', pick: 'n' }, t);
assert.ok(s.deadline <= t + G.TIMES.hearMin + 1, 'all tapped: closes soon');
const before = { ...s.scores };
G.hostAct(s, 'next', t);
assert.equal(s.phase, 'result'); assert.equal(c.verdict, 'fair');
assert.equal(s.scores[c.def] - before[c.def], 2 * G.PTS.vote + G.PTS.guess, 'two Fair points and a right call');
assert.equal(s.scores[c.atk] - before[c.atk], 1 * G.PTS.vote, 'one Not buying it, wrong call');
assert.ok(vs.every(p => s.scores[p] === before[p]), 'voters score nothing');
const tv = G.tvView(s, t); assert.equal(tv.landed.length, 3); assert.equal(tv.verdict, 'fair');
assert.ok(G.phoneView(s, c.def).pay.good);
G.hostAct(s, 'next', t); assert.equal(s.phase, 'hear'); assert.equal(s.k, 1);

// Double down: stake a case before it comes up; it pays double if the room buys it, else costs 100.
s = G.setup(ps, Math.random, null, {}); t = Date.now();
for (const x of s.cards) G.act(s, x.def, { type: 'case', text: 'Case ' + x.def }, t);
const target = s.cards[2];
G.act(s, target.def, { type: 'twist', kind: 'down', on: 2 }, t);
assert.equal(s.tw.use[target.def]?.on, 2);
for (const x of s.cards) G.act(s, x.atk, { type: 'back', text: 'Back ' + x.atk }, t);
while (s.k < 2) { G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); }
assert.equal(s.phase, 'hear');
const tv2 = ps.map(p => p.pid).filter(p => p !== target.def && p !== target.atk);
s.scores[target.def] = 500;
for (const p of tv2) G.act(s, p, { type: 'vote', pick: 'n' }, t);
G.hostAct(s, 'next', t);
assert.equal(target.verdict, 'nope'); assert.equal(s.scores[target.def], 400, 'double down lost 100');

// The house: a missing case is written at the halfway mark (so the comeback writer can answer), a card with both lines
// from the house is left out, and house lines earn their player nothing.
s = G.setup(ps, Math.random, null, {}); t = Date.now();
const lazy = s.cards[0];
for (const x of s.cards) if (x !== lazy) G.act(s, x.def, { type: 'case', text: 'Case ' + x.def }, t);
G.tick(s, t + G.TIMES.caseBy + 10);
assert.ok(lazy.houseCase && lazy.case, 'house case');
assert.equal(G.phoneView(s, lazy.atk).task, 'back');
const empty = s.cards[1];
for (const x of s.cards) if (x !== empty) G.act(s, x.atk, { type: 'back', text: 'Back ' + x.atk }, t);
assert.equal(s.phase, 'write');
G.tick(s, t + G.TIMES.write + 10);
assert.equal(s.phase, 'hear');
assert.ok(empty.houseBack);
const lazyAt = s.cards.indexOf(lazy);
while (s.k < lazyAt) { G.hostAct(s, 'next', t); G.hostAct(s, 'next', t); }
const sc = s.scores[lazy.def];
for (const p of ps.map(q => q.pid).filter(p => p !== lazy.def && p !== lazy.atk)) G.act(s, p, { type: 'vote', pick: 'y' }, t);
G.hostAct(s, 'next', t); assert.equal(s.scores[lazy.def], sc, 'house case earns nothing');

// Rounds by room size; the final pays its votes and the winner.
assert.equal(G.roundsFor(6), 2); assert.equal(G.roundsFor(7), 1); assert.equal(G.roundsFor(10, { long: true }), 2); assert.equal(G.roundsFor(4, { short: true }), 1);
s = G.setup(ps, Math.random, null, { short: true }); t = Date.now();
for (const x of s.cards) G.act(s, x.def, { type: 'case', text: 'C' }, t);
for (const x of s.cards) G.act(s, x.atk, { type: 'back', text: 'B' }, t);
while (s.phase !== 'finalWrite') G.hostAct(s, 'next', t);
for (const p of ps) G.act(s, p.pid, { type: 'case', text: 'Final ' + p.pid }, t);
assert.equal(s.phase, 'finalVote');
G.act(s, 'a', { type: 'vote', pick: 'a' }, t); assert.equal(s.final.votes.a, undefined, 'not your own');
const pre = { ...s.scores };
for (const p of ['a', 'c', 'd']) G.act(s, p, { type: 'vote', pick: 'b' }, t); G.act(s, 'b', { type: 'vote', pick: 'c' }, t); G.act(s, 'e', { type: 'vote', pick: 'c' }, t);
G.hostAct(s, 'next', t);
assert.equal(s.phase, 'finalResult');
assert.equal(s.scores.b - pre.b, 3 * G.PTS.final + G.PTS.finalWin); assert.equal(s.scores.c - pre.c, 2 * G.PTS.final);
const ftv = G.tvView(s, t); assert.equal(ftv.wins.length, 1); assert.equal(ftv.wins[0].name, 'B');
G.hostAct(s, 'next', t); assert.equal(s.phase, 'over'); assert.ok(G.tvView(s, t).quote);

// Rude lines are refused; long ones are cut.
assert.equal(G.cleanLine('').ok, false); assert.equal(G.cleanLine('x'.repeat(200)).text.length, G.MAXLEN);

// Bot games at every size finish, with finite scores and steady views.
let fails = 0;
for (let g = 0; g < 120; g++) {
  const n = 4 + (g % 7), pl = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(pl, Math.random, null, { short: g % 4 === 0, long: g % 4 === 1 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 6000) {
    for (const p of pl) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    JSON.stringify(G.tvView(st, tt)); G.narration(st); G.cue(st); G.audienceView(st, 'q'); if (st.phase === 'result') G.moments(G.tvView(st, tt));
    tt += 1000; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
  assert.ok(Object.values(st.scores).every(v => Number.isFinite(v)));
}
console.log('fairpoint fails', fails, 'opinions', G.OPINIONS.length, 'finals', G.FINALS.length); process.exit(fails ? 1 : 0);
