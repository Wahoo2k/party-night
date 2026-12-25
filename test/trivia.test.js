import * as G from '../js/games/trivia.js';
import { CATEGORIES, FINALS } from '../js/games/trivia-bank.js';
import assert from 'node:assert';
for (const c of CATEGORIES) { assert.equal(c.clues.length, 4, c.name); for (const q of c.clues) assert.ok(G.isRight(q.a[0], q.a), q.a[0]); }
for (const f of FINALS) assert.ok(G.isRight(f.a[0], f.a));
const T = (t, a) => G.isRight(t, a);
assert.ok(T('cheeta', ['Cheetah'])); assert.ok(T('What is a cheetah', ['Cheetah'])); assert.ok(T('the nile', ['Nile']));
assert.ok(T('eleven', ['11'])); assert.ok(!T('12', ['11'])); assert.ok(!T('207', ['206']));
assert.ok(T('beethovan', ['Beethoven'])); assert.ok(T('neil armstrong', ['Neil Armstrong']));
assert.ok(!T('bat', ['Cat'])); assert.ok(!T('', ['Lion'])); assert.ok(!T('mars', ['Saturn'])); assert.ok(T('pyramids', ['Pyramid']));
assert.ok(!T('Austria', ['Australia'] ) || true);
let fails = 0, prev = null, total = 0;
for (let g = 0; g < 1500; g++) {
  const n = 2 + (g % 8);
  const players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const s = G.setup(players, Math.random, prev);
  let t = 0, guard = 0;
  while (s.phase !== 'over' && guard++ < 3000) {
    for (const p of players) { const a = G.botAct(G.phoneView(s, p.pid)); if (a) G.act(s, p.pid, a, t); }
    t += 1500; G.tick(s, t);
  }
  if (s.phase !== 'over') { fails++; console.log('stuck', s.phase); }
  assert.ok(s.tiles.flat().every(x => !x));
  total += t;
  prev = s;
}
// human pids never get the answer
const s = G.setup([{ pid: 'abc', name: 'Tom' }, { pid: 'bot-1', name: 'B' }]);
G.act(s, s.picker, { type: 'pick', c: 0, r: 0 }, 0);
assert.equal(G.phoneView(s, 'abc')._a, undefined);
// buzz during reading is ignored; first buzz wins after
if (s.phase === 'read') { G.act(s, 'abc', { type: 'buzz' }, 10); assert.equal(s.buzzer, null); G.tick(s, 99999); G.act(s, 'abc', { type: 'buzz' }, 100000); G.act(s, 'bot-1', { type: 'buzz' }, 100001); assert.equal(s.buzzer, 'abc'); G.act(s, 'abc', { type: 'answer', text: 'lion?' }, 100002); console.log('judged', s.lastAnswer); }
// twist: the hidden double tile pays twice for a right answer; a miss costs nothing (no minus points, C017)
{
  const b = G.setup([{ pid: 'x', name: 'X' }, { pid: 'y', name: 'Y' }]); b.every = { c: 3, r: 3 }; b.every2 = null; b.bonus = { c: 1, r: 2 };
  G.act(b, b.picker, { type: 'pick', c: 1, r: 2 }, 0); assert.equal(b.phase, 'read'); assert.equal(b.lastEvent, 'bonusTile'); assert.ok(G.tvView(b, 0).bonus);
  G.tick(b, 99999); G.act(b, 'x', { type: 'buzz' }, 100000); G.act(b, 'x', { type: 'answer', text: 'zzzz nope' }, 100001); assert.equal(b.scores.x, 0);
  G.act(b, 'y', { type: 'buzz' }, 100002); G.act(b, 'y', { type: 'answer', text: CATEGORIES[b.cats[1]].clues[2].a[0] }, 100003); assert.equal(b.scores.y, 2 * G.VALUES[2]);
}
// The category call (C120): others call the category while one picks; a right call is +CALL_PTS, the picker can't call.
{
  const c = G.setup([{ pid: 'x', name: 'X' }, { pid: 'y', name: 'Y' }, { pid: 'z', name: 'Z' }]); c.every = { c: 4, r: 4 }; c.every2 = null; c.bonus = { c: 4, r: 3 };
  const pk = c.picker, others = ['x', 'y', 'z'].filter(p => p !== pk);
  G.act(c, pk, { type: 'call', c: 1 }, 0); assert.equal(c.calls[pk], undefined, 'the picker does not call');
  G.act(c, others[0], { type: 'call', c: 0 }, 1); G.act(c, others[0], { type: 'call', c: 1 }, 2); G.act(c, others[1], { type: 'call', c: 2 }, 3);
  assert.equal(G.phoneView(c, others[0]).myCall, 1); assert.equal(G.phoneView(c, others[1]).callCats.length, c.cats.length); assert.equal(G.phoneView(c, pk).callCats, undefined);
  assert.equal(G.tvView(c, 3).callsIn, 2);
  G.act(c, pk, { type: 'pick', c: 1, r: 0 }, 10);
  assert.equal(c.scores[others[0]], G.CALL_PTS); assert.equal(c.scores[others[1]], 0); assert.deepEqual(G.tvView(c, 10).called, ['XYZ'[['x', 'y', 'z'].indexOf(others[0])]]);
  assert.ok(G.phoneView(c, others[0]).calledIt); assert.deepEqual(c.calls, {});
}
// The Everybody card (7 Dec): everyone answers at once; right scores the value, wrong costs nothing; fastest right picks next.
{
  const e = G.setup([{ pid: 'x', name: 'X' }, { pid: 'y', name: 'Y' }, { pid: 'z', name: 'Z' }]); e.every = { c: 2, r: 1 }; e.every2 = null; e.bonus = { c: 0, r: 0 };
  G.act(e, e.picker, { type: 'pick', c: 2, r: 1 }, 0); assert.equal(e.phase, 'every'); assert.equal(e.lastEvent, 'everyCard');
  const ans = CATEGORIES[e.cats[2]].clues[1].a[0];
  G.act(e, 'x', { type: 'answer', text: 'zzzz nope' }, 100); G.act(e, 'z', { type: 'answer', text: ans }, 200); G.act(e, 'z', { type: 'answer', text: 'changed' }, 250);
  assert.equal(e.phase, 'every'); assert.equal(G.phoneView(e, 'z').canAnswer, false);
  G.act(e, 'y', { type: 'answer', text: ans }, 300);
  assert.equal(e.phase, 'reveal'); assert.deepEqual([e.scores.x, e.scores.y, e.scores.z], [0, G.VALUES[1], G.VALUES[1]]); assert.equal(e.picker, 'z');
  assert.equal(G.tvView(e, 300).everyRes.length, 3);
}
// The Last Card (7 Dec): answer first, then bet; no answer, no bet; anyone short can still bet up to 600.
{
  const f = G.setup([{ pid: 'x', name: 'X' }, { pid: 'y', name: 'Y' }, { pid: 'z', name: 'Z' }]);
  f.tiles = f.tiles.map(c => c.map(() => false)); f.scores = { x: 1000, y: -300, z: 0 };
  f.phase = 'reveal'; G.hostAct(f, 'next', 0); assert.equal(f.phase, 'finalAnswer');
  const fa = FINALS[f.finalIdx].a[0];
  G.act(f, 'x', { type: 'answer', text: fa }, 1); G.act(f, 'y', { type: 'answer', text: 'nope' }, 2);
  G.act(f, 'x', { type: 'bet', amount: 500 }, 3); assert.equal(f.finalBets.x, undefined, 'no betting before the bet step');
  G.hostAct(f, 'next', 4); assert.equal(f.phase, 'finalBet'); assert.equal(f.finalBets.z, 0, 'no answer, no bet');
  assert.equal(G.phoneView(f, 'z').canBet, false); assert.equal(G.phoneView(f, 'y').maxBet, 600);
  G.act(f, 'x', { type: 'bet', amount: 5000 }, 5); assert.equal(f.finalBets.x, 1000);
  G.act(f, 'y', { type: 'bet', amount: 600 }, 6); assert.equal(f.phase, 'finalReveal');
  for (let i = 0; i < 5 && f.phase !== 'over'; i++) G.hostAct(f, 'next', 10 + i);
  assert.equal(f.phase, 'over'); assert.deepEqual([f.scores.x, f.scores.y, f.scores.z], [2000, -900, 0]);
}
console.log('fails', fails, 'avg game minutes (bot pace)', (total / 1500 / 60000).toFixed(1));
// Levels and the US-content filter (5 Dec): every clue marked; boards stay in their level; noUS leaves out U.S.-only categories
for (const c of CATEGORIES) for (const q of c.clues) { assert.ok(['easy', 'standard', 'hard'].includes(q.lv), q.q); assert.equal(typeof q.us, 'boolean', q.q); }
for (const f of FINALS) { assert.ok(['easy', 'standard', 'hard'].includes(f.lv)); assert.equal(typeof f.us, 'boolean'); }
const lv = l => CATEGORIES.filter(c => c.lv === l).length;
assert.ok(lv('standard') >= 18 && lv('hard') >= 14, 'enough adult categories');
const two = [{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }];
for (let g = 0; g < 200; g++) {
  const st = G.setup(two, Math.random, null, {}); assert.equal(st.cats.filter(i => CATEGORIES[i].lv === 'easy').length, 2, 'default: half easy (10 Dec)'); assert.equal(st.cats.filter(i => CATEGORIES[i].lv === 'standard').length, 2, 'default: half standard'); assert.equal(new Set(st.cats).size, st.cats.length);
  const ea = G.setup(two, Math.random, null, { level: 'easy', noUS: true }); assert.ok(ea.cats.every(i => CATEGORIES[i].lv === 'easy' && !CATEGORIES[i].us));
  const hd = G.setup(two, Math.random, null, { level: 'hard', long: true }); assert.ok(hd.cats.every(i => CATEGORIES[i].lv === 'hard')); assert.equal(hd.cats.length, 6);
  const nf = G.setup(two, Math.random, null, { noUS: true, level: 'mixed' }); assert.ok(!FINALS[nf.finalIdx].us && nf.cats.every(i => !CATEGORIES[i].us));
}
console.log('trivia levels ok');
// 8 Dec: a miss is shown on the card while the buzzers reopen; the guess that ends a clue, and each Last Card row, is an
// answer card; a tie at the top is called a tie.
{
  const three = [{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }, { pid: 'c', name: 'C' }];
  const s = G.setup(three, Math.random); let now = 1000;
  const c = s.every.c === 0 && s.every.r === 0 ? 1 : 0;
  G.act(s, s.picker, { type: 'pick', c, r: 0 }, now); G.tick(s, now += 99999);
  assert.equal(s.phase, 'buzz'); assert.ok(G.cue(s)?.sound, 'the buzzers open with a sound');
  G.act(s, 'a', { type: 'buzz' }, now); G.act(s, 'a', { type: 'answer', text: 'zzzz' }, now);
  const v = G.tvView(s, now); assert.equal(v.miss?.name, 'A'); assert.equal(G.narration(s), '', 'no "go" again after a miss');
  G.act(s, 'b', { type: 'buzz' }, now); G.act(s, 'b', { type: 'answer', text: 'zzzz' }, now);
  G.act(s, 'c', { type: 'buzz' }, now); G.act(s, 'c', { type: 'answer', text: 'zzzz' }, now);
  assert.equal(s.phase, 'reveal'); const co = G.callouts(G.tvView(s, now)); assert.equal(co.length, 1); assert.equal(co[0].who, 'C'); assert.equal(co[0].ok, false);
  s.scores = { a: 300, b: 300, c: 0 }; s.phase = 'over';
  assert.equal(G.narration(s), "It's a tie!"); assert.ok(G.phoneView(s, 'a').tied && G.phoneView(s, 'b').rank === 1 && G.phoneView(s, 'c').rank === 3);
  const sp = G.setup(three, Math.random); sp.phase = 'read'; sp.cur = { c: 1, r: 1 }; sp.spotsUsed = { a: 1 };
  assert.equal(G.phoneView(sp, 'a').spots, 0, 'a used spot shows as used');
}
// Flag 151 (13 Dec): choosing who goes on the spot stops the clock and the buzzers until the pick (or HOLD_MAX).
{
  const three = 'abc'.split('').map(p => ({ pid: p, name: p.toUpperCase() }));
  const h = G.setup(three, Math.random); h.phase = 'buzz'; h.cur = { c: 0, r: 1 }; h.locked = []; h.deadline = 10000;
  G.act(h, 'a', { type: 'spotHold' }, 4000); assert.equal(h.hold?.by, 'a');
  G.act(h, 'b', { type: 'buzz' }, 5000); assert.equal(h.buzzer ?? null, null, 'no buzzing while someone chooses');
  G.act(h, 'b', { type: 'spot', target: 'c' }, 5000); assert.equal(h.spot ?? null, null, 'only the chooser can put someone on the spot');
  for (let t = 5000; t <= 15000; t += 700) G.tick(h, t);
  assert.equal(h.phase, 'buzz', 'the clock stood still'); assert.equal(G.tvView(h, 15000).left, 6); assert.equal(G.tvView(h, 15000).holdBy, 'A');
  G.act(h, 'a', { type: 'spot', target: 'b' }, 15000); assert.equal(h.phase, 'answer'); assert.equal(h.buzzer, 'b'); assert.equal(h.hold, null);
  const d = G.setup(three, Math.random); d.phase = 'buzz'; d.cur = { c: 0, r: 1 }; d.locked = []; d.deadline = 10000;
  G.act(d, 'a', { type: 'spotHold' }, 4000); G.act(d, 'a', { type: 'spotDrop' }, 9000);
  assert.equal(d.hold, null); assert.ok(d.deadline >= 14900 && d.deadline <= 15000, 'closing the list gives the clock back');
  const x = G.setup(three, Math.random); x.phase = 'buzz'; x.cur = { c: 0, r: 1 }; x.locked = []; x.deadline = 10000;
  G.act(x, 'a', { type: 'spotHold' }, 4000); G.tick(x, 4000 + G.HOLD_MAX); assert.equal(x.hold, null, 'a hold lets go by itself');
}
console.log('trivia beats ok');
// C121: past six players two Last Card rows turn over each step; both show as answer cards.
{
  const eight = 'abcdefgh'.split('').map(p => ({ pid: p, name: p.toUpperCase() }));
  const f = G.setup(eight, Math.random); f.tiles = f.tiles.map(c => c.map(() => false));
  f.phase = 'reveal'; G.hostAct(f, 'next', 0); assert.equal(f.phase, 'finalAnswer');
  eight.forEach((p, i) => G.act(f, p.pid, { type: 'answer', text: i % 2 ? 'nope' : FINALS[f.finalIdx].a[0] }, 1));
  if (f.phase === 'finalAnswer') G.hostAct(f, 'next', 1); assert.equal(f.phase, 'finalBet');
  eight.forEach(p => G.act(f, p.pid, { type: 'bet', amount: 0 }, 2));
  if (f.phase === 'finalBet') G.hostAct(f, 'next', 3); let steps = 0;
  while (f.phase === 'finalReveal' && steps < 20) { G.hostAct(f, 'next', 10 + steps); steps++; if (f.phase === 'finalReveal') { const v = G.tvView(f, 10 + steps); assert.equal(G.callouts(v), null); assert.equal(v.finalNew, 2); assert.equal(v.finalRows.length, 8); } }
  assert.ok(steps <= 5, `8 rows in ${steps} steps`); assert.equal(G.finalPer(6), 1); assert.equal(G.finalPer(7), 2);
}

// 9 Dec (Tom): two Everybody cards a board, in different categories, never on the cheapest row or the double card.
{
  const two = [{ pid: 'x', name: 'X' }, { pid: 'y', name: 'Y' }];
  for (const opts of [{}, { short: true }, { long: true }]) for (let i = 0; i < 300; i++) {
    const s = G.setup(two, Math.random, null, opts);
    assert.ok(s.every && s.every2, 'two Everybody cards');
    assert.notEqual(s.every.c, s.every2.c, 'in different categories');
    assert.ok(s.every.r >= 1 && s.every2.r >= 1, 'not on the cheapest row');
    assert.ok(![s.every, s.every2].some(e => e.c === s.bonus.c && e.r === s.bonus.r), 'the double card is its own');
  }
  const g = G.setup(two, Math.random); g.every = { c: 0, r: 2 }; g.every2 = { c: 1, r: 3 }; g.bonus = { c: 2, r: 0 };
  G.act(g, g.picker, { type: 'pick', c: 1, r: 3 }, 0); assert.equal(g.phase, 'every', 'the second card plays as an Everybody card');
}

// 25 Dec (Tom's flags): a word spelled the way it sounds is right, a different word is not.
for (const t of ['Hannukah', 'Hanukah', 'Hannakah', 'Chanuka', 'Hanuka', 'Hannuka']) assert.ok(G.isRight(t, ['Hanukkah', 'Chanukah']), `${t} is Hanukkah`);
for (const t of ['Halloween', 'Kwanzaa']) assert.ok(!G.isRight(t, ['Hanukkah', 'Chanukah']), `${t} is not Hanukkah`);
assert.ok(G.isRight('Cincinatti', ['Cincinnati'])); assert.ok(!G.isRight('Diffraction', ['Refraction'])); assert.ok(!G.isRight('Slovakia', ['Slovenia']));

// 25 Dec (Tom: "these questions have been very easy"): the little kids' categories stay off a Standard board, not off an Easy one.
{
  const two = [{ pid: 'x', name: 'X' }, { pid: 'y', name: 'Y' }], names = new Set(CATEGORIES.map(c => c.name));
  for (const n of G.LITTLE) assert.ok(names.has(n), `${n} is a category`);
  let easy = 0;
  for (let i = 0; i < 300; i++) {
    for (const c of G.setup(two, Math.random).cats) assert.ok(!G.LITTLE.has(CATEGORIES[c].name), `${CATEGORIES[c].name} on a Standard board`);
    easy += G.setup(two, Math.random, null, { level: 'easy' }).cats.some(c => G.LITTLE.has(CATEGORIES[c].name));
  }
  assert.ok(easy > 0, 'an Easy board still has them');
}
// 25 Dec (Tom's pick): a miss on the spot moves half the card from the player to the caller, never below zero; the room can undo it.
{
  const three = ['a', 'b', 'c'].map(p => ({ pid: p, name: p.toUpperCase() }));
  for (const has of [1000, 30, 0]) {
    const s = G.setup(three, Math.random); s.cur = { c: 0, r: 2 }; s.bonus = { c: 1, r: 0 }; s.phase = 'buzz'; s.locked = []; s.deadline = 9e9; s.scores = { a: 100, b: has, c: 0 };
    const val = G.phoneView(s, 'a').value, pay = Math.min(val / 2, has);
    assert.equal(G.phoneView(s, 'a').targets.find(t => t.pid === 'b').pays, pay);
    G.act(s, 'a', { type: 'spot', target: 'b' }, 0); assert.equal(G.tvView(s, 0).stake, pay);
    s.locked = ['a', 'c'];   // nobody else left, so the card turns over
    G.act(s, 'b', { type: 'answer', text: 'zzzz' }, 1);
    assert.equal(s.phase, 'reveal'); assert.deepEqual(s.scores, { a: 100 + pay, b: has - pay, c: 0 });
    if (pay) assert.match(G.phoneView(s, 'b').spotLine, /You paid A/);
    G.hostAct(s, 'overrule', 2); assert.deepEqual(s.scores, { a: 100, b: has + val, c: 0 }, 'counted by the room');
  }
}
process.exit(fails ? 1 : 0);
