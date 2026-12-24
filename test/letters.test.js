import * as G from '../js/games/letters.js';
import assert from 'node:assert';
const players = [0, 1, 2, 3].map(i => ({ pid: 'p' + i, name: 'P' + i }));
const s = G.setup(players);
const L = s.letters[0];
const words = c => s.cats.map(() => c);
G.act(s, 'p0', { type: 'answers', list: [L + 'pple', L + 'xx', 'zzz', '', L + 'og', 'the ' + L + 'og'], final: true }, Date.now());
G.act(s, 'p1', { type: 'answers', list: [L.toLowerCase() + 'pples', L + 'yy', '', '', L + 'at', L + 'og'], final: true }, Date.now());
G.act(s, 'p2', { type: 'answers', list: ['', '', '', '', '', ''], final: true }, Date.now());
assert.equal(s.phase, 'write');
G.act(s, 'p3', { type: 'answers', list: ['', '', '', '', '', ''], final: true }, Date.now());
// pencils down: whoever wrote something stars one answer of their own; an empty box or somebody with nothing written can't
assert.equal(s.phase, 'star'); assert.ok(G.phoneView(s, 'p0').toStar.length === 5 && !G.phoneView(s, 'p2').toStar);
G.act(s, 'p0', { type: 'star', c: 3 }); G.act(s, 'p2', { type: 'star', c: 0 }); assert.deepEqual(s.stars, {});
G.act(s, 'p0', { type: 'star', c: 1 }); G.act(s, 'p0', { type: 'star', c: 4 }); assert.equal(s.stars.p0, 1, 'one star a round'); assert.equal(s.phase, 'star');
G.act(s, 'p1', { type: 'star', c: 0 });
assert.equal(s.phase, 'review');
assert.equal(G.judge(s, 0, 'p0'), 'dupe');      // Apple vs apples
assert.equal(G.judge(s, 1, 'p0'), 'ok');
assert.equal(G.judge(s, 2, 'p0'), L === 'Z' ? 'ok' : 'letter');
assert.equal(G.judge(s, 3, 'p0'), 'blank');
assert.equal(G.judge(s, 5, 'p0'), 'dupe');      // "the Xog" vs "Xog"
// veto: majority of the 3 other players, any category while the whole board is up
G.act(s, 'p1', { type: 'veto', c: 1, who: 'p0' }); assert.equal(G.judge(s, 1, 'p0'), 'ok');
G.act(s, 'p2', { type: 'veto', c: 1, who: 'p0' }); assert.equal(G.judge(s, 1, 'p0'), 'veto');
G.act(s, 'p2', { type: 'veto', c: 1, who: 'p0' }); assert.equal(G.judge(s, 1, 'p0'), 'ok');   // toggles off
G.act(s, 'p2', { type: 'veto', c: 3, who: 'p0' }); assert.equal((s.vetoes['3|p0'] || []).length, 0);   // a blank can't be vetoed
// your own starred answer counts double, nobody else's in that category does; the round's score lands once
assert.equal(G.worth(s, 1, 'p0'), 2); assert.equal(G.worth(s, 1, 'p1'), 1); G.hostAct(s, 'next'); assert.equal(s.phase, 'scores'); assert.equal(s.gained.p0, 2 + (G.judge(s, 4, 'p0') === 'ok' ? 1 : 0) + (G.judge(s, 2, 'p0') === 'ok' ? 1 : 0));
// play to the target: someone at the target ends the game after the scores
s.scores.p3 = s.target; G.hostAct(s, 'next'); assert.equal(s.phase, 'over');
// the board shows every player's row and every category at once
{ const t = G.setup(players); t.phase = 'review'; const v = G.tvView(t); assert.equal(v.rows.length, 4); assert.equal(v.rows[0].cells.length, 6); }
// the clock running out with no star given just means nothing is doubled
{ const t = G.setup(players); G.act(t, 'p0', { type: 'answers', list: [t.letters[0] + 'aa', '', '', '', '', ''] }); G.tick(t, t.deadline + 1); assert.equal(t.phase, 'star'); G.tick(t, t.deadline + 1); assert.equal(t.phase, 'review'); G.hostAct(t, 'next'); assert.equal(t.gained.p0, 1); }
// our own letter set with Y, and a wild round of two letters in the third round
assert.ok(G.LETTERS.includes('Y'));
{ const w = G.setup(players); assert.equal(w.letters[G.WILD_ROUND].length, 2); assert.equal(new Set(w.letters.join('')).size, w.letters.join('').length, 'no letter twice in a game');
  w.round = G.WILD_ROUND; const [a, b] = w.letters[G.WILD_ROUND]; w.answers = { p0: [a + 'xa', b + 'xb', 'q', '', '', ''] };
  assert.equal(G.judge(w, 0, 'p0'), 'ok'); assert.equal(G.judge(w, 1, 'p0'), 'ok'); assert.equal(G.tvView(w).letter, a + b); }
// the board's type: whole words, never wider than the slip, and short answers get the full size
assert.equal(G.typeFont('Mango', 170, 70, 31), 31);
for (const t of ['Marshmallow Peeps', 'Mary Poppins Returns', 'Supercalifragilisticexpialidoc', 'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW']) for (const h of [70, 31]) { const f = G.typeFont(t, 170, h, 31); assert.ok(f >= 8 && f <= 31); assert.ok(f === 8 || Math.max(...t.split(' ').map(w => w.length)) * 0.62 * f <= 170.5, t); }
// every category has bot answers for most letters, and bots on one letter give varied answers
for (const c of G.CATEGORIES) {
  const have = [...G.LETTERS].filter(L => G.botWords(c, L).length);
  assert.ok(have.length >= 10, `${c}: bot answers for only ${have.length} letters`);
  for (const L of have) for (const w of G.botWords(c, L)) assert.ok(w.toLowerCase().startsWith(L.toLowerCase()), `${c}: ${w} for ${L}`);
}
let fails = 0;
for (let g = 0; g < 1500; g++) {
  const n = 2 + (g % 11);
  const ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(ps);
  let t = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 1000) {
    for (const p of ps) { const a = G.botAct(G.phoneView(st, p.pid)); if (a) G.act(st, p.pid, a, t); }
    t += 5000; G.tick(st, t);
  }
  if (st.phase !== 'over') { if (!fails) console.log('stuck', st.phase); fails++; }
}
// Three bots at one table: most boxes score. They used to cancel each other in four boxes out of five (24 Dec). Asked every
// second, as the TV does, a bot keeps its list.
{ const pl = [0, 1, 2].map(i => ({ pid: 'bot-' + i, name: 'B' + i })); let ok = 0, n = 0;
  for (let g = 0; g < 120; g++) { const st = G.setup(pl), t = Date.now(), lists = {};
    for (let k = 0; k < 4; k++) for (const p of pl) { const v = G.phoneView(st, p.pid, t); v._seed = p.pid + g; const a = JSON.stringify(G.botAct(v).list); if (lists[p.pid] && lists[p.pid] !== a) { fails++; console.log('a bot changed its list'); } lists[p.pid] = a; }
    const all = pl.map(p => JSON.parse(lists[p.pid])); all[0].forEach((_, c) => { const col = all.map(l => l[c]).filter(Boolean); n += 3; ok += col.filter(w => col.filter(x => x === w).length === 1).length; }); }
  if (ok / n < 0.37) { fails++; console.log('bots cancel each other', ok / n); } }
console.log('fails', fails);
process.exit(fails ? 1 : 0);
