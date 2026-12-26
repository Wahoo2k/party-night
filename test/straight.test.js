// Stone Face rules: claims, calls, the scoring of caught liars and wrong calls, double final round, bots finish games.
import assert from 'node:assert';
import * as G from '../js/games/straight.js';
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p })), now = Date.now();
const s = G.setup(ps);
assert.equal(s.phase, 'claim'); assert.ok(Object.values(s.cards).every(c => c >= 1 && c <= 9));
// phones see only their own number
assert.equal(G.phoneView(s, 'a').card, s.cards.a); assert.ok(!JSON.stringify(G.tvView(s, now)).includes('"card"'));
s.cards = { a: 2, b: 5, c: 9, d: 4 }; s.special = null;
G.act(s, 'a', { type: 'claim', n: 9 }, now); G.act(s, 'a', { type: 'claim', n: 1 }, now); assert.equal(s.claims.a, 9, 'one claim each');
G.act(s, 'b', { type: 'claim', n: 0 }, now); assert.equal(s.claims.b, undefined, 'claims are 1 to 9');
G.act(s, 'b', { type: 'claim', n: 5 }, now); G.act(s, 'c', { type: 'claim', n: 9 }, now);
assert.equal(s.phase, 'claim'); G.hostAct(s, 'next', now); assert.equal(s.phase, 'call'); assert.equal(s.claims.d, 4, 'no claim: the truth');
G.act(s, 'a', { type: 'call', who: 'a' }, now); assert.equal(s.calls.a, undefined, 'no calling yourself');
G.act(s, 'b', { type: 'call', who: 'a' }, now); G.act(s, 'c', { type: 'call', who: 'a' }, now); G.act(s, 'd', { type: 'call', who: 'c' }, now);
G.act(s, 'a', { type: 'call', who: 'none' }, now); assert.equal(s.phase, 'reveal');
// a lied (9 on a 2) and was called by b and c: a gets 0, b and c +900 each. c was honest (9) and called by d: c +900 +600, d -300.
const g = s.result.gain; assert.deepEqual([g.a, g.b, g.c, g.d], [0, 900 + 500, 900 + 900 + 600, -300 + 400]);
assert.deepEqual([s.scores.a, s.scores.b, s.scores.c, s.scores.d], [0, 1400, 2400, 100]);
// scores never go below zero
const t = G.setup(ps); t.cards = { a: 5, b: 5, c: 5, d: 5 }; t.special = null; ps.forEach(p => G.act(t, p.pid, { type: 'claim', n: 5 }, now));
['b', 'c', 'd'].forEach(p => G.act(t, p, { type: 'call', who: 'a' }, now)); G.act(t, 'a', { type: 'call', who: 'b' }, now);
assert.ok(Object.values(t.scores).every(x => x >= 0));
// the last round pays double
const u = G.setup(ps, Math.random, null, { short: true }); u.i = u.rounds - 1; u.cards = { a: 3, b: 3, c: 3, d: 3 }; u.special = null;
ps.forEach(p => G.act(u, p.pid, { type: 'claim', n: 3 }, now)); ps.forEach(p => G.act(u, p.pid, { type: 'call', who: 'none' }, now));
assert.equal(u.result.gain.a, 600); G.hostAct(u, 'next', now); assert.equal(u.phase, 'over');
// bots and the clock finish whole games
for (let k = 0; k < 200; k++) {
  const bots = Array.from({ length: 3 + (k % 8) }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), x = G.setup(bots); let tt = Date.now(), n = 0;
  while (x.phase !== 'over' && n++ < 2000) { for (const b of bots) { const a = G.botAct(G.phoneView(x, b.pid)); if (a) G.act(x, b.pid, a, tt); } tt += 3000; G.tick(x, tt); }
  assert.equal(x.phase, 'over'); assert.ok(G.narration(x));
}
// 1 Dec extras: a wild card can't be caught, double doubles, the poker-face bonus, the showdown.
{
  const w = G.setup(ps); w.i = 1; w.cards = { a: 2, b: 5, c: 5, d: 5 }; w.special = { pid: 'b', kind: 'double' };
  G.act(w, 'a', { type: 'claim', n: 9 }, now); G.act(w, 'b', { type: 'claim', n: 5, quick: true }, now); G.act(w, 'c', { type: 'claim', n: 5 }, now); G.act(w, 'd', { type: 'claim', n: 5 }, now);
  G.act(w, 'b', { type: 'call', who: 'a' }, now); G.act(w, 'c', { type: 'call', who: 'd' }, now); G.act(w, 'd', { type: 'call', who: 'none' }, now); G.act(w, 'a', { type: 'call', who: 'none' }, now);
  // b: claim 500 + quick 100 + caught a 900 = 1500, doubled 3000. c: claim 500 - wrong call 300 = 200. d: 500 + 600 = 1100.
  assert.deepEqual([w.result.gain.a, w.result.gain.b, w.result.gain.c, w.result.gain.d], [0, 3000, 200, 1100]);
  const x = G.setup(ps); x.cards = { a: 1, b: 5, c: 5, d: 5 }; x.special = { pid: 'a', kind: 'wild' };
  ps.forEach(p => G.act(x, p.pid, { type: 'claim', n: p.pid === 'a' ? 9 : 5 }, now));
  ['b', 'c', 'd'].forEach(p => G.act(x, p, { type: 'call', who: 'a' }, now)); G.act(x, 'a', { type: 'call', who: 'none' }, now);
  assert.equal(x.result.gain.a, 900 + 3 * G.HONEST_BONUS, 'a wild card is never caught'); assert.equal(x.result.gain.b, 500 - G.WRONG);
  const y = G.setup(ps); y.i = y.rounds - 1; y.special = null; y.cards = { a: 1, b: 5, c: 5, d: 5 };
  ps.forEach(p => G.act(y, p.pid, { type: 'claim', n: p.pid === 'a' ? 9 : 5 }, now));
  assert.equal(y.showdown, 'a'); assert.equal(y.calls.a, 'none');
  G.act(y, 'b', { type: 'call', who: 'c' }, now); assert.equal(y.calls.b, undefined, 'only the showdown claim can be called');
  ['b', 'c', 'd'].forEach(p => G.act(y, p, { type: 'call', who: 'a' }, now)); assert.equal(y.phase, 'reveal');
}
// Fast flips (C115): tiles nobody called take FAST, called ones STEP; 12 players with nobody called is short.
{
  const rows = Array.from({ length: 12 }, (_, i) => ({ callers: i === 11 ? ['x'] : [] }));
  const st = G.steps(rows);
  assert.equal(st[11].at, 11 * G.FAST); assert.equal(st[11].dur, G.STEP);
  assert.ok(G.revealMs(rows) < 20000, 'a quiet 12-player reveal is under 20 s');
  assert.ok(G.revealMs(rows.map(() => ({ callers: ['x'] }))) > 30000);
}
console.log('ok straight');

// 9 Dec: numbers come off a deck, so no number is dealt more than COPIES times (12 players fit in an 18-card deck).
for (let n = 3; n <= 12; n++) for (let t = 0; t < 200; t++) {
  const hand = G.dealCards(n); assert.equal(hand.length, n);
  const count = {}; hand.forEach(c => { assert.ok(c >= 1 && c <= 9); count[c] = (count[c] || 0) + 1; });
  assert.ok(Object.values(count).every(k => k <= G.COPIES), `no number more than ${G.COPIES} times`);
}
{ const big = G.setup(Array.from({ length: 12 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })));
  const count = {}; Object.values(big.cards).forEach(c => (count[c] = (count[c] || 0) + 1));
  assert.ok(Object.values(count).every(k => k <= G.COPIES)); }
// Tom's flag 166 (14 Dec): a lie nobody calls pays more than the same honest claim, more the bigger the stretch.
{ const s = G.setup(['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }))); s.special = null; s.i = 0; s.quick = {};
  s.cards = { a: 2, b: 9, c: 5 }; s.claims = { a: 9, b: 9, c: 6 }; s.calls = {};
  const g = G.settle(s).gain; assert.equal(g.b, 9 * G.PTS); assert.equal(g.a, 9 * G.PTS + 7 * G.BLUFF); assert.equal(g.c, 6 * G.PTS + G.BLUFF);
  s.calls = { b: 'a' }; assert.equal(G.settle(s).gain.a, 0, 'caught: nothing'); }
console.log('ok bluff bonus');

// The moment to share reads the game's own TV view (22 Dec: a renamed field broke it and only a browser run noticed).
{ const { momentOf } = await import('../js/moments.js'), m = G.setup(ps); m.special = null; m.cards = { a: 2, b: 5, c: 5, d: 5 };
  ps.forEach(p => G.act(m, p.pid, { type: 'claim', n: p.pid === 'a' ? 9 : 5 }, now)); ps.forEach(p => G.act(m, p.pid, { type: 'call', who: p.pid === 'b' ? 'a' : 'none' }, now)); m.settled = true;
  assert.equal(momentOf('straight', 'Stone Face', G.tvView(m, now)).text, 'Busted!');
  // The TV draws the claims, the calls and the reveal from that same view.
  const cl = { toggle() {}, add() {}, remove() {} }; globalThis.document ??= { body: { classList: cl, append() {} }, getElementById: () => null, dispatchEvent() {}, createElement: () => ({ classList: cl, remove() {} }) };
  const el = {}; G.renderTV(G.tvView(m, now + 600000), el); assert.match(el.innerHTML, /b called it/); assert.match(el.innerHTML, /Caught!/); assert.ok(!/undefined|NaN/.test(el.innerHTML)); }
// 25 Dec (Tom: "a bit short"): seven rounds, three on Short and ten on Long, and every line the host says has a clip.
{ const count = opts => G.setup(ps, Math.random, null, opts).rounds; assert.deepEqual([count({ short: true }), count({}), count({ long: true })], [3, 7, 10]);
  const { readFileSync } = await import('node:fs'), { sentences, clipId, voiceFor } = await import('../js/recorded.js');
  const have = new Set(JSON.parse(readFileSync(new URL('../audio/manifest.json', import.meta.url), 'utf8')).have), rounds = 10;
  const row = (lied, called) => ({ pid: 'a', lied, callers: called ? ['b'] : [] }), said = new Set();
  for (let i = 0; i < rounds; i++) { const s = { rounds, i, players: ps, scores: {} };
    said.add(G.narration({ ...s, phase: 'claim' }));
    for (const claims of [{ a: 9 }, { a: 4 }]) said.add(G.narration({ ...s, phase: 'call', claims }));
    for (const rows of [[row(true, true)], [row(true, false)], [row(false, false)]]) said.add(G.narration({ ...s, phase: 'reveal', result: { rows } })); }
  for (const l of said) for (const x of sentences(l, [])) assert.ok(have.has(clipId(voiceFor('straight'), x)), 'no clip: ' + x); }
// 26 Dec (Tom's flag 233): no number and no five-second clock on the phone while the host is still explaining.
{ const s = G.setup(ps), el = { querySelector: () => null, querySelectorAll: () => [] }; G.renderPhone({ ...G.phoneView(s, 'a'), card: 7, _listen: true }, el, () => {}); assert.ok(!/7|claim in 5|data-n/.test(el.innerHTML)); G.renderPhone({ ...G.phoneView(s, 'a'), card: 7 }, el, () => {}); clearInterval(0); assert.match(el.innerHTML, /<b>7<\/b>/); assert.match(el.innerHTML, /claim in 5/); }
