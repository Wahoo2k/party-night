import * as G from '../js/games/bluff.js';
import { FACTS } from '../js/games/bluff-facts.js';
import { isRude } from '../js/names.js';
import assert from 'node:assert';
for (const f of FACTS) { assert.equal((f.q.match(/____/g) || []).length, 1, f.q); assert.ok(f.decoys.length >= 3, f.q); for (const d of f.decoys) assert.ok(G.cleanLie(d, f).ok, 'decoy rejected: ' + d + ' / ' + f.q); assert.ok(!G.cleanLie(f.a, f).ok, 'truth accepted ' + f.a); assert.ok(!isRude(f.a), 'rude answer ' + f.a); }
let fails = 0, prev = null;
for (let g = 0; g < 1500; g++) {
  const n = 3 + (g % 8);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i }));
  const s = G.setup(players, Math.random, prev);
  let t = 0, guard = 0;
  while (s.phase !== 'over' && guard++ < 400) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    if (s.phase === 'pick') for (const p of players) { const v = G.phoneView(s, p.pid); assert.ok(v.options.length >= 2); assert.ok(v.options.every(o => !s.options.find(x => x.id === o.id).authors.includes(p.pid))); }
    t += 4000; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; console.log('stuck', s.phase); }
  const total = Object.values(s.scores).reduce((a, b) => a + b, 0);
  assert.ok(total >= 0);
  prev = s;
}
// truth check variants
const f = FACTS.find(x => x.a === 'cubes');
assert.ok(!G.cleanLie('Cube', f).ok); assert.ok(!G.cleanLie('squares', f).ok); assert.ok(G.cleanLie('triangles', f).ok);
const s = G.setup([0,1,2].map(i => ({ pid: 'p'+i, name: 'P'+i })));
assert.ok(!JSON.stringify(G.tvView(s)).includes('"answer"'));
assert.ok(!JSON.stringify(G.phoneView(s, 'p0')).includes(FACTS[s.facts[0]].a) || FACTS[s.facts[0]].q.includes(FACTS[s.facts[0]].a));
console.log('facts', FACTS.length, 'fails', fails, 'sample scores', prev.scores);
// Bet the Tale (8 Dec, C008): 6 facts; truth 300, each fooled 200, hearts 50; in the last one a bet of 0-3 chips
// (200 each) rides on the pick. The reveal is timed; hearts open only for lies already stamped.
{
  const G = await import('../js/games/bluff.js');
  const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
  const s = G.setup(ps, Math.random, null, {}); assert.equal(s.facts.length, 6);
  assert.equal(G.setup(ps, Math.random, null, { short: true }).facts.length, 4);
  s.n = 5; s.phase = 'write'; s.lies = { a: 'zebra stripes', b: 'moon dust', c: 'old socks' }; G.hostAct(s, 'next', 0);
  assert.equal(s.phase, 'pick');
  assert.equal(G.phoneView(s, 'a').betting, true);
  const T = s.options.find(o => o.truth).id, liesNotMine = pid => s.options.filter(o => !o.truth && !o.authors.includes(pid));
  G.act(s, 'a', { type: 'bet', n: 3 }, 0); assert.equal(s.bets?.a, undefined, 'pick before you bet');
  G.act(s, 'a', { type: 'pick', id: T }, 0); G.act(s, 'a', { type: 'bet', n: 3 }, 0);
  G.act(s, 'b', { type: 'pick', id: s.options.find(o => o.authors.includes('c')).id }, 0); G.act(s, 'b', { type: 'bet', n: 2 }, 0);
  G.act(s, 'c', { type: 'pick', id: s.options.find(o => o.authors.includes('b')).id }, 0);
  assert.equal(s.phase, 'pick', 'waits for the last bet');
  G.act(s, 'c', { type: 'bet', n: 9 }, 0); assert.equal(s.phase, 'pick', 'no bet past 3');
  G.act(s, 'c', { type: 'bet', n: 0 }, 0);
  assert.equal(s.phase, 'reveal');
  assert.equal(s.gained.a, 300 * G.FINAL_X + 3 * 200, 'truth (double in the final) plus three chips');
  assert.equal(s.scores.b, 0, 'fooled C for 400 (double), lost 400 on the bet: stops at zero');
  assert.equal(s.betWon.b, -400);
  const tv = G.tvView(s, 0); assert.equal(tv.items.length, s.options.length, 'every answer is on the TV');
  assert.ok(!JSON.stringify(G.phoneView(s, 'a')).includes('foundTruth'), 'phones wait for the stamps');
  const bLie = s.options.find(o => o.authors.includes('b')).id;
  G.act(s, 'a', { type: 'like', id: bLie }, 0); assert.equal(s.likes?.a, undefined, 'no heart before the card is stamped');
  const plan = G.beats(s.options.map(o => ({ truth: o.truth, pickers: Object.entries(s.picks).filter(([, x]) => x.includes(o.id)).map(([p]) => p) })));
  const when = plan.at[s.options.findIndex(o => o.id === bLie)].stamp;
  G.tick(s, when + 1); assert.ok(s.reveal.slice(0, s.step + 1).includes(bLie));
  G.act(s, 'a', { type: 'like', id: bLie }, when + 1); G.act(s, 'c', { type: 'like', id: bLie }, when + 1);
  G.act(s, 'b', { type: 'like', id: bLie }, when + 1); assert.equal(s.likes.b, undefined, 'no heart for your own lie');
  const before = s.scores.b;
  G.tick(s, s.deadline + 1); assert.equal(s.phase, 'scores');
  assert.equal(s.scores.b - before, 2 * 50, 'two hearts'); assert.equal(s.bestLie?.n, 2);
  assert.equal(G.phoneView(s, 'a').betWon, 600);
  G.hostAct(s, 'next', 0); assert.equal(s.phase, 'over');
}
// Paging: a full room never shows more than six answers on one page.
{
  const G = await import('../js/games/bluff.js');
  const opts = Array.from({ length: 13 }, (_, i) => ({ truth: i === 4, pickers: i % 3 ? ['x'] : [] }));
  const b = G.beats(opts); assert.ok(b.pages.every(p => p.length <= 6)); const unpicked = opts.map((o, i) => i).filter(i => i !== 4 && !opts[i].pickers.length);
  assert.equal(b.seq[b.seq.length - 1 - unpicked.length], 4, 'truth last of the picked'); assert.deepEqual(b.seq.slice(-unpicked.length).sort((x, y) => x - y), unpicked, 'unpicked answers after the truth (flag 154)');
  assert.equal(new Set(b.seq).size, 13);
}
console.log('ok final tale');
// Typing the truth (flag 153): refused, the phone knows at once, the room hears it, a low clock gets time back once.
{
  const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
  const s = G.setup(ps, Math.random, null, {}); const f = FACTS[s.facts[0]];
  s.deadline = 5000; G.act(s, 'a', { type: 'lie', text: f.a }, 0);
  assert.equal(s.lies.a, undefined); assert.equal(G.phoneView(s, 'a').tooTrue, 1); assert.equal(G.tvView(s, 0).truthHits, 1);
  assert.equal(s.deadline, G.TRUTH_LOW, 'time back');
  s.deadline = 1000; G.act(s, 'a', { type: 'lie', text: f.a }, 0); assert.equal(s.deadline, 1000, 'only once each');
  assert.equal(G.LC.n, 3, 'Last Call is three facts (flag 155)');
}
// Double down (8 Dec, C102, the shared kit): stake your own lie once it is in; it pays its fooled points again, or
// costs 200 if it fooled nobody. Not in Bet the Tale; public on the TV.
{
  const ps = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
  const s = G.setup(ps, Math.random, null, {}); s.scores.b = 1000;
  G.act(s, 'c', { type: 'twist', kind: 'down' }, 0); assert.equal(s.tw.use.c, undefined, 'no stake before your lie');
  G.act(s, 'a', { type: 'lie', text: 'zebra stripes' }, 0); G.act(s, 'a', { type: 'twist', kind: 'down' }, 0);
  assert.equal(G.phoneView(s, 'a').tw.used.kind, 'down'); assert.equal(G.tvView(s, 0).tw.plays[0].name, 'A');
  G.act(s, 'b', { type: 'lie', text: 'moon dust' }, 0); G.act(s, 'c', { type: 'lie', text: 'old socks' }, 0);
  assert.equal(s.phase, 'pick'); G.act(s, 'b', { type: 'twist', kind: 'down' }, 0); assert.equal(s.tw.use.b.kind, 'down', 'still open while picking');
  const T = s.options.find(o => o.truth).id, lieOf = p => s.options.find(o => o.authors.includes(p)).id;
  G.act(s, 'a', { type: 'pick', id: T }, 0); G.act(s, 'b', { type: 'pick', id: lieOf('a') }, 0); G.act(s, 'c', { type: 'pick', id: T }, 0);
  assert.equal(s.phase, 'reveal'); assert.ok(s.tw.closed);
  assert.equal(s.scores.a, 300 + 200 + 200, 'truth + fooled b + the stake paid'); assert.equal(s.scores.b, 1000 - 200, 'fooled nobody: −200');
  assert.ok(G.tvView(s, 0).items.find(it => it.text.toLowerCase() === 'zebra stripes').dd);   // lies take the truth's capitals (matchCase), so the case varies with the fact
  const f = G.setup(ps, Math.random, null, {}); f.n = 4; f.phase = 'scores'; G.hostAct(f, 'next', 0);
  assert.equal(f.n, 5); assert.equal(f.phase, 'write');
  G.act(f, 'a', { type: 'lie', text: 'zebra stripes' }, 0); G.act(f, 'a', { type: 'twist', kind: 'down' }, 0); assert.equal(f.tw.use.a, undefined, 'no double down in Bet the Tale');
}
console.log('ok double down');
// Last Call (12 Dec): after the last fact, quick statements from tonight's facts; right calls score, a lie of yours that
// fools people again pays you, and you sit out your own lie.
{
  const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() }));
  let lcSeen = 0;
  for (let g = 0; g < 30; g++) {
    const s = G.setup(ps, Math.random, null, {}); let t = 0, guard = 0;
    while (s.phase !== 'over' && guard++ < 2000) {
      if (s.phase === 'lastCall') {
        lcSeen++;
        const it = s.lc.items[s.lc.i], v = G.tvView(s, t);
        assert.ok(v.lc.fill && v.lc.q.includes('____'), 'a statement with its blank');
        assert.equal(v.lc.truth, undefined, 'the TV keeps the answer until the reveal');
        for (const a of it.authors) assert.ok(G.phoneView(s, a).lc.mine, 'your own lie: you sit it out');
      }
      for (const p of ps) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
      if (s.phase === 'lastCallReveal') {
        const it = s.lc.items[s.lc.i];
        for (const p of ps) { const c = s.lc.calls[p.pid]; if (c === undefined) continue; assert.ok((s.gained[p.pid] || 0) >= (c === it.truth ? G.LC_PTS : 0), "a right call scores"); }
        if (!it.truth && s.lc.res.wrong.length) for (const a of it.authors) assert.ok(s.gained[a] >= G.LC_FOOL * s.lc.res.wrong.length, 'fooled again pays the liar');
        assert.ok(G.phoneView(s, 'a').pay, 'a result card on the phone');
      }
      t += 1000; G.tick(s, t);
    }
    assert.equal(s.phase, 'over', 'the game ends after Last Call');
    if (s.lc) { assert.ok(s.lc.items.length >= 3 && s.lc.items.length <= G.LC.n); assert.ok(s.lc.items.some(x => x.truth)); assert.ok(s.lc.items.some(x => !x.truth), 'at least one fake');
      // 13 Dec (flag 150): facts nobody played tonight, so it is judging, not remembering.
      for (const it of s.lc.items) { assert.ok(!s.facts.some(fi => FACTS[fi].q === it.q), 'a fresh fact'); assert.equal(it.authors.length, 0); if (!it.truth) assert.notEqual(it.fill, it.answer); } }
  }
  assert.ok(lcSeen > 0, 'Last Call was played');
  // Under three facts or three players: no Last Call.
  const s2 = G.setup(ps.slice(0, 3), Math.random, null, { short: true }); assert.ok(s2.facts.length >= 3);
}
console.log('ok last call');
process.exit(fails ? 1 : 0);
