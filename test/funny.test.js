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
    if (s.phase === 'result' && s.matchups[s.m].dd) staked += Object.keys(s.matchups[s.m].dd).length;
    t += 7000; G.tick(s, t);
  }
  if (s.phase !== 'over') { if (!fails) console.log('stuck', s.phase); fails++; }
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
    if (s.phase === 'write' && !G.isPairRound(s)) s.matchups.forEach((m, i) => m.w.forEach(pid => G.act(s, pid, { type: 'answer', m: i, text: 'line ' + i + pid })));
    else if (s.phase === 'vote' && !s.matchups[s.m].pair) { const m = s.matchups[s.m]; for (const p of s.players) { const ch = m.w.filter(w => w !== p.pid); G.act(s, p.pid, { type: 'vote', pick: ch[0] }); } }
    else G.hostAct(s, 'next'); }
  assert.equal(s.phase, 'finalWrite'); assert.ok(s.final.encore && s.final.encore.text && G.ENCORE.includes(s.final.encore.follow));
  assert.ok(!G.narration(s).includes(s.final.encore.text), 'the host never reads a player\'s answer');
  assert.equal(G.phoneView(s, 'p0').encore.text, s.final.encore.text);
  assert.ok(G.phoneView(s, 'p0').prompt.includes(s.final.encore.text), 'the phone\'s question names the answer it is about'); }
// ...and each suits the kind of answer it is asked about.
{ const used = new Set(); for (const p of [...G.PROMPTS, 'Pair-up round', '']) for (const e of G.encoreFits(p)) { assert.ok(G.ENCORE.includes(e), e); used.add(e); }
  assert.deepEqual(G.ENCORE.filter(e => !used.has(e)), [], 'every follow-up is used');
  for (const [p, k] of [['A terrible name for a soccer team', 'name'], ['A bad name for a hamster', 'who'], ['A bad name for a bakery', 'place'], ['The worst thing to yell in a library', 'said'], ['A rejected ice cream flavor', 'food'], ['The worst thing to find in your shoe', 'thing'], ['Pair-up round', 'any']]) assert.equal(G.encoreKind(p), k, p);
  assert.ok(!G.encoreFits('A terrible name for a soccer team').some(e => /dog|cat/.test(e)), 'no dog on a team name'); }
// Every follow-up has its on-screen wording with the answer in it, and ideas for "Stuck? Give me one" (Tom, 25 Dec)
{ const { BOT_ANSWERS } = await import('../js/games/funny-bots.js');
  for (const e of G.ENCORE) {
    assert.ok(G.encoreAsk(e, 'Own goals').includes('“Own goals”'), e); assert.ok(!/\{x\}|“/.test(G.encoreAsk(e, 'x'.repeat(60))), e);
    assert.ok(BOT_ANSWERS[e]?.length >= 3, 'ideas: ' + e); for (const x of BOT_ANSWERS[e]) assert.ok(G.cleanAnswer(x).ok && x.length <= 45, x); } }
assert.ok(!G.cleanAnswer('shit happens').ok);
// The pair-up round (11 Dec): round two; everyone fills two blanks, never two of one card; a card's votes pay both
// writers; you can't vote for a card you wrote half of; no stakes; no clean-sweep bonus anywhere.
for (const n of [4, 5, 6, 7, 8, 9, 10]) {
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(ps, Math.random);
  while (s.round === 0) { if (s.phase === 'write') s.matchups.forEach((m, i) => m.w.forEach(pid => G.act(s, pid, { type: 'answer', m: i, text: 'x' + pid }))); else G.hostAct(s, 'next'); }
  assert.ok(G.isPairRound(s) && s.phase === 'write');
  const cards = s.matchups.flatMap(m => m.cards);
  assert.equal(cards.length, n);
  assert.ok(s.matchups.every(m => m.cards.length >= 2 && m.cards.length <= 3));
  for (const p of ps) { const v = G.phoneView(s, p.pid); assert.equal(v.mine.length, 2); assert.equal(v.stakes.length, 0); }
  assert.ok(cards.every(c => c.w[0] !== c.w[1]));
  for (const p of ps) { const v = G.phoneView(s, p.pid); for (const b of v.mine) G.act(s, p.pid, { type: 'answer', m: b.i, c: b.c, slot: b.slot, text: 'The ' + p.pid + '.' }); }
  assert.equal(s.phase, 'vote');
  const m = s.matchups[0];
  assert.ok(m.cards.every(c => /^[^_]*$/.test(c.text) && !/\.\./.test(c.text) && !/ The p/.test(c.text)), 'two halves make one sentence');
  const [w0] = m.cards[0].w; G.act(s, w0, { type: 'vote', pick: '0' }); assert.ok(!m.votes[w0], 'not a card you wrote half of');
  for (const p of ps) { const ch = G.phoneView(s, p.pid).options || []; if (ch.length) G.act(s, p.pid, { type: 'vote', pick: ch[0].pid }); }
  if (s.phase === 'vote') G.hostAct(s, 'next');
  assert.equal(s.phase, 'result');
  m.cards.forEach((c, ci) => { assert.equal(c.pts, m.count[ci] * 100 + (m.crowd === ci ? 50 : 0)); });
  const tv = G.tvView(s); assert.ok(tv.pair && tv.answers.every(a => a.name.includes(' & ')));
}
{ const src = (await import('node:fs')).readFileSync(new URL('../js/games/funny.js', import.meta.url), 'utf8'); assert.ok(!/sweep/i.test(src), 'no clean-sweep bonus'); }
for (const t of G.PAIRS) assert.equal(t.split('___').length, 3, t);
assert.ok(G.PAIRS.length >= 60);
{
  // A prompt nobody wrote for is dropped, unless nobody wrote anything at all (23 Dec).
  const ps = Array.from({ length: 6 }, (_, i) => ({ pid: 'q' + i, name: 'Q' + i })), s = G.setup(ps, () => 0.3), n = s.matchups.length;
  const last = s.matchups[n - 1]; s.matchups.forEach((m, i) => { if (m !== last && !m.pair) m.w.forEach(p => G.act(s, p, { type: 'answer', m: i, text: 'words ' + p })); });
  G.hostAct(s, 'next'); if (s.phase !== 'vote' || s.matchups.length !== n - 1) { console.log('FAIL empty prompt kept', s.phase, n, s.matchups.length); process.exit(1); }
  const z = G.setup(ps, () => 0.3); G.hostAct(z, 'next'); if (!z.matchups.length) { console.log('FAIL all prompts dropped'); process.exit(1); }
  console.log('empty prompts dropped ok');
}
console.log('fails', fails, 'sample', JSON.stringify(prev.scores));
process.exit(fails ? 1 : 0);
