import * as G from '../js/games/sketch.js';
import assert from 'node:assert';
assert.equal(new Set(G.PROMPTS).size, G.PROMPTS.length);
// stroke cleaning caps and clamps
const big = G.cleanStrokes([{ c: 99, w: -3, p: Array(20000).fill(999) }, 'junk', { c: 1, w: 1, p: [1] }]);
assert.equal(big.length, 1); assert.equal(big[0].c, 7); assert.equal(big[0].w, 0); assert.ok(big[0].p.length <= 6000 && big[0].p.every(x => x === 255));
assert.ok(!G.cleanText('x').ok);
let fails = 0;
for (let g = 0; g < 600; g++) {
  const nP = 3 + (g % 8);
  const players = Array.from({ length: nP }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players);
  let t = Date.now(), guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (const p of players) { if (Math.random() < 0.9) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); } }
    t += 3000; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; continue; }
  // every chain complete, alternating kinds, and each player handled each step once
  assert.equal(s.chains.length, Math.min(nP, G.BIG));   // from nine players the reveal keeps eight chains
  for (const ch of s.chains) { assert.equal(ch.length, s.steps); ch.forEach((e, k) => assert.equal(e.kind, k % 2 ? 'draw' : 'text')); }
  for (let k = 0; k < s.steps; k++) assert.equal(new Set(s.chains.map(ch => ch[k].by)).size, s.chains.length);
  // the owner picks the idea and draws it; after that nobody draws or guesses the entry they made just before
  for (const ch of s.chains) { assert.equal(ch[1].by, ch[0].by); for (let k = 2; k < s.steps; k++) assert.notEqual(ch[k].by, ch[k - 1].by); assert.equal(new Set(ch.slice(1).map(e => e.by)).size, ch.length - 1); }
  G.tvView(s); players.forEach(p => G.phoneView(s, p.pid));
}
// timeouts: nobody acts -> drafts or fallbacks fill everything
const ps = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(ps); let t = Date.now();
G.act(s, 'p0', { type: 'draft', text: 'A half typed idea' }, t);
for (let i = 0; i < 400 && s.phase !== 'over'; i++) { t += 5000; G.tick(s, t); }
assert.equal(s.phase, 'over');
assert.ok(s.chains.some(ch => ch[0].text === 'A half typed idea'));
// guessers see the drawing but never the words before it (humans)
const s2 = G.setup(ps); ps.forEach(p => G.act(s2, p.pid, { type: 'text', text: 'Secret phrase ' + p.pid }));
ps.forEach(p => G.act(s2, p.pid, { type: 'draw', strokes: [{ c: 1, w: 1, p: [1, 2, 3, 4] }] }));
assert.equal(s2.phase, 'guess');
ps.forEach(p => assert.ok(!JSON.stringify(G.phoneView(s2, p.pid)).includes('Secret phrase')));
console.log('fails', fails);
// The twists: "from memory" is pick, draw, then drawings copied from a look, then one final guess.
{
  const G = await import('../js/games/sketch.js');
  for (const mode of ['memory', 'ink', 'squiggle']) for (let n = 3; n <= 8; n++) {
    const ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), s = G.setup(ps, Math.random, null, { mode }); let t = Date.now(), guard = 0;
    while (!['reveal', 'over'].includes(s.phase) && guard++ < 500) {
      for (const p of ps) { const v = G.phoneView(s, p.pid);
        if (mode === 'memory' && v.phase === 'draw' && !v.done) { if (s.step === 1) { if (!v.task || v.look) throw new Error('first drawing is from words'); } else if (!v.look || v.task) throw new Error('later drawings are from a look'); }
        if (mode === 'squiggle' && v.phase === 'draw' && !v.done && !(v.start?.length >= 2)) throw new Error('no squiggle');
        if (mode === 'ink' && v.phase === 'draw' && !v.done && !v.ink) throw new Error('no ink flag');
        const a = G.botAct(v); if (a) G.act(s, p.pid, a, t); }
      t += 1000; G.tick(s, t);
    }
    if (s.phase !== 'reveal') throw new Error(mode + ' did not reach the reveal');
    if (mode === 'memory') { const kinds = s.chains[0].map(e => e.kind).join(); if (kinds !== ['text', ...Array(s.steps - 2).fill('draw'), 'text'].join()) throw new Error('memory chain was ' + kinds); }
  }
  if (JSON.stringify(G.squiggle(5)) !== JSON.stringify(G.squiggle(5))) throw new Error('squiggle should repeat for a seed');
  console.log('twists ok');
}
// Tom's flag 161 (14 Dec): anyone taps Next; hearts only once a chain is complete (one per chain); "Did it make it?"
// stamps its verdict before the next chain and pays everyone on a chain that made it.
{
  const G = await import('../js/games/sketch.js');
  const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps); let t = Date.now();
  for (let k = 0; k < s.steps; k++) ps.forEach(p => G.act(s, p.pid, s.phase === 'draw' ? { type: 'draw', strokes: [{ c: 1, w: 1, p: [1, 2, 3, 4] }] } : { type: 'text', text: 'thing ' + p.pid }, t));
  assert.equal(s.phase, 'reveal');
  const c = s.show.c, notOwner = ps.map(p => p.pid).find(pid => s.chains[c][0].by !== pid);
  G.act(s, notOwner, { type: 'next' }, s.minAt + 1); assert.equal(s.show.k, 1, 'anyone can tap Next');
  const who = ps.map(p => p.pid).find(pid => s.chains[c][1].by !== pid && s.chains[c][2].by !== pid);
  G.act(s, who, { type: 'heart', c, k: 1 }, t); assert.equal(Object.keys(s.hearts).length, 0, 'no hearts before the chain is complete');
  s.show.k = s.steps - 1;
  G.act(s, who, { type: 'heart', c, k: 1 }, t); G.act(s, who, { type: 'heart', c, k: 2 }, t);
  assert.equal(Object.entries(s.hearts).filter(([k, l]) => k.startsWith(c + '.') && l.includes(who)).length, 1, 'one heart per chain');
  assert.ok(s.hearts[c + '.2'].includes(who), 'the heart moved');
  ps.forEach(p => G.act(s, p.pid, { type: 'made', c, yes: p.pid !== 'a' }, t));
  assert.equal(G.phoneView(s, 'a').madeIt, false);
  t = s.minAt + 1; G.hostAct(s, 'next', t);
  assert.ok(s.show.verdict && s.show.c === c, 'the verdict is its own beat');
  const vd = G.tvView(s, t).verdict; assert.equal(vd.ok, true); assert.equal(vd.yes, 3); assert.equal(vd.no, 1);
  G.act(s, 'b', { type: 'made', c, yes: false }, t); assert.equal(G.tvView(s, t).verdict.yes, 3, 'no answers after the stamp');
  const on = [...new Set(s.chains[c].map(e => e.by))]; assert.ok(on.every(pid => G.phoneView(s, pid).pay?.pts === G.MADE_PTS), 'everyone on it scores');
  G.hostAct(s, 'next', t + 1); assert.equal(s.show.c, c, 'waits a moment on the stamp');
  G.hostAct(s, 'next', s.minAt + 1); assert.ok(s.phase === 'over' || s.show.c === c + 1, 'then the next chain');
  console.log('hearts and made it ok');
}
// Tom, 23 Dec: whoever started a chain reads it out loud. One reader per chain, everyone gets a turn, and the host keeps quiet between steps.
{
  const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() })), s = G.setup(ps); let t = Date.now();
  for (let k = 0; k < s.steps; k++) ps.forEach(p => G.act(s, p.pid, s.phase === 'draw' ? { type: 'draw', strokes: [{ c: 1, w: 1, p: [1, 2, 3, 4] }] } : { type: 'text', text: 'thing ' + p.pid }, t));
  assert.ok(G.narration(s).includes('Read them out loud.'));
  const readers = new Set();
  while (s.phase === 'reveal') {
    const on = ps.filter(p => G.phoneView(s, p.pid).myChain); assert.equal(on.length, 1); readers.add(on[0].pid);
    assert.equal(G.tvView(s, t).owner, on[0].name);
    if (s.show.k > 0) assert.ok(!G.cueEvent(s)?.say, 'the host does not talk over the reader');
    t = s.minAt + 1; G.hostAct(s, 'next', t);
  }
  assert.equal(readers.size, 4);
}
assert.equal(G.meta.noBots, true);

// 25 Dec (Tom's flags 219 to 221): the count waits for the drawing, the last card for the votes, and people's votes beat the bots'.
{
  const ps = [{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }, { pid: 'bot-1', name: 'Bot 1' }, { pid: 'bot-2', name: 'Bot 2' }], s = G.setup(ps, Math.random, null, {});
  let now = 1000; while (s.phase !== 'reveal') G.hostAct(s, 'next', now);
  const long = Array.from({ length: 30 }, () => ({ c: 1, w: 1, p: Array(40).fill(50) })); s.chains[0][1].strokes = long;
  now = s.minAt; G.hostAct(s, 'next', now); assert.equal(s.show.k, 1);
  const a = G.autoAt(s); assert.ok(a.from >= now + 8000, 'a long drawing takes its time'); assert.ok(a.at >= a.from + 8000); assert.ok(s.showAt > a.at);
  while (s.show.k < s.steps - 1) { now = s.minAt; G.hostAct(s, 'next', now); }
  const last = G.autoAt(s); assert.ok(last.at - last.from >= 15000);
  for (const [p, yes] of [['a', true], ['b', true]]) G.act(s, p, { type: 'made', c: 0, yes }, now);
  s.made[0]['bot-1'] = false; s.made[0]['bot-2'] = false;
  assert.ok(G.autoAt(s).at < last.at, 'everyone has voted'); assert.deepEqual(G.madeOf(s, 0), { yes: 2, no: 0, ok: true });
}
process.exit(fails ? 1 : 0);
