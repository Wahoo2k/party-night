// Slow Getaway rules: one thief to a space, same card = only the one furthest back gets through, nobody is ever stuck
// twice running, cards stay secret until everyone goes, and bots finish every room size in a sensible number of turns.
import assert from 'node:assert';
import * as G from '../js/games/getaway.js';
import { SPOTS, VENTS, SWAPS, WAX, LAST, HAND, BACK, resolve, kindOf } from '../js/games/getaway-rules.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), t0 = 1e6;

// The board: no two marks on one space, no vent leads onto another, and there is room for a thief on every space.
const marks = [...VENTS.flat(), ...SWAPS, ...WAX]; assert.equal(new Set(marks).size, marks.length); assert.ok(marks.every(i => i > 0 && i < LAST));
for (let i = 1; i < SPOTS.length; i++) assert.ok(Math.hypot((SPOTS[i][0] - SPOTS[i - 1][0]) * 1.6, SPOTS[i][1] - SPOTS[i - 1][1]) > 9, 'spaces are apart');
for (let n = 1; n <= 8; n++) { const at = Array.from({ length: n }, (_, k) => G.slot(k, n)); for (const [i, a] of at.entries()) { assert.ok(a[0] > 2); for (const b of at.slice(i + 1)) assert.ok(Math.hypot((a[0] - b[0]) * 1.6, a[1] - b[1]) > 5, 'room at the start'); } }

// Turns by hand.
const go = (pos, plays, more = {}) => resolve({ pos, wax: {}, keys: [], shut: [], ...more }, plays, () => 0.5);
let r = go({ a: 1, b: 5 }, { a: 4, b: 4 }); assert.deepEqual(r.keys, ['b'], 'the one in front is stuck'); assert.equal(r.pos.a, 5); assert.equal(r.pos.b, 2, 'and gets landed on');
r = go({ a: 1, b: 5 }, { a: 5, b: 5 }, { keys: ['b'] }); assert.deepEqual(r.keys, ['a'], 'a key beats being further back'); assert.equal(r.pos.b, 10);
r = go({ a: 1, b: 5 }, { a: 1, b: 1 }, { keys: ['a', 'b'] }); assert.deepEqual(r.keys, [], 'two keys, both through'); assert.deepEqual(r.pos, { a: 2, b: 6 });
r = go({ a: 1, b: 2, c: 5 }, { a: 4, b: 3, c: 6 }); assert.deepEqual(r.steps.filter(s => s.t === 'go').map(s => s.pid), ['b', 'a', 'c'], 'lowest card first');
r = go({ a: 4, b: 8, c: 5 }, { a: 4 }); assert.equal(r.pos.b, 4, 'three back is taken, so the first free space behind it');
r = go({ a: 2 }, { a: 5 }); assert.equal(r.pos.a, 11, 'the vent'); r = go({ a: 2, b: 11 }, { a: 5 }); assert.equal(r.pos.b, 8, 'out of a vent, onto somebody');
r = go({ a: 5, b: 20, c: 12 }, { a: 4 }); assert.deepEqual([r.pos.a, r.pos.b, r.shut], [20, 9, [9]], 'trade with whoever is in front'); r = go({ a: 5, b: 20 }, { a: 4 }, { shut: [9] }); assert.equal(r.pos.a, 9, 'once each');
r = go({ a: 1 }, { a: 3 }); assert.deepEqual(r.wax, { 4: 'a' }); r = go({ a: 1, b: 9 }, { a: 5 }, { wax: { 4: 'b' } }); assert.equal(r.pos.a, 1, 'slips on the way past'); assert.deepEqual(r.wax, {}); r = go({ a: 1 }, { a: 5 }, { wax: { 4: 'a' } }); assert.equal(r.pos.a, 6, 'not in your own');
r = go({ a: 28, b: 27 }, { a: 5, b: 3 }); assert.equal(r.win, 'b', 'the lower card gets there first'); assert.equal(r.pos.a, 28);

// Whole bot games at every room size.
const sum = {};
for (let g = 0; g < 180; g++) {
  const n = 3 + (g % 6), ps = P(n), s = G.setup(ps); let t = Date.now(), k = 0, stuck = []; const S = sum[n] ||= { games: 0, turns: 0, long: 0, ms: 0 };
  while (s.phase !== 'over' && k++ < 200) {
    assert.notEqual(s.phase, 'intro'); const on = Object.values(s.pos).filter(Boolean); assert.equal(new Set(on).size, on.length, 'one thief to a space'); assert.ok(on.every(i => i <= LAST));
    if (s.phase === 'pick') {
      assert.deepEqual(s.keys.filter(p => stuck.includes(p)), [], 'never stuck twice running'); stuck = s.keys; assert.ok(ps.every(p => s.hands[p.pid].length));
      for (const p of ps) { const v = G.phoneView(s, p.pid), a = G.botAct(v); assert.ok(a && s.hands[p.pid].includes(a.card)); G.act(s, p.pid, a, t); } assert.ok(s.deadline <= t + G.TIMES.allIn);
    }
    if (s.phase === 'go') {
      let was = 0; for (const st of s.go.steps) { assert.ok(st.at >= was, 'one thing at a time'); was = st.at + st.ms; assert.ok(G.stepLine(G.tvView(s), st)); } assert.ok(was <= s.go.ms && s.go.ms < 18000, 'a turn stays short'); S.long = Math.max(S.long, s.go.ms); S.ms += s.go.ms;
      const v = G.tvView(s), end = G.scene(v, 1e6); for (let q = 0; q < s.go.ms; q += 333) assert.ok(G.scene(v, q).pub.every(p => Number.isFinite(p.x + p.y + p.size))); end.pub.forEach(p => assert.equal(p.i, s.go.end.pos[p.f.pid], 'the TV ends the turn where the rules do')); assert.deepEqual(Object.keys(end.wax), Object.keys(s.go.end.wax));
    }
    const v = G.tvView(s); JSON.stringify(v); assert.ok(typeof G.narration(s) === 'string' && (s.phase === 'over' || G.headline(v))); G.cue(s); G.moments(v); ps.forEach(p => G.phoneHelp(G.phoneView(s, p.pid)));
    t = Math.max(t + 1, s.deadline); G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); S.games++; S.turns += s.turn; G.endAwards(s); assert.equal(s.scores[s.win], LAST); assert.ok(ps.every(p => p.pid === s.win || s.scores[p.pid] < LAST)); assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
for (const [n, S] of Object.entries(sum)) assert.ok(S.turns / S.games > 9 && S.turns / S.games < 18, `${n} players: ${S.turns / S.games} turns`);

// Secrets, changing your mind, and no card at all.
const s = G.setup(P(4)); G.hostAct(s, 'next', t0); const say = pid => JSON.stringify([G.tvView(s), ...s.players.filter(p => p.pid !== pid).map(p => G.phoneView(s, p.pid))]).replaceAll('"in":1', ''), b4 = say('bot-0').replaceAll('{,', '{').replaceAll(',}', '}');
G.act(s, 'bot-0', { type: 'play', n: 1, card: 4 }, t0); assert.equal(say('bot-0').replaceAll(',}', '}'), b4, 'nobody else sees a card, only that there is one'); assert.equal(G.phoneView(s, 'bot-0').card, 4);
G.act(s, 'bot-0', { type: 'play', n: 1, card: 2 }, t0); assert.equal(s.play['bot-0'], 2); for (const bad of [0, 7, '3', null]) G.act(s, 'bot-1', { type: 'play', n: 1, card: bad }, t0); G.act(s, 'bot-1', { type: 'play', n: 2, card: 3 }, t0); assert.ok(!('bot-1' in s.play));
G.act(s, 'bot-1', { type: 'play', n: 1, card: 3 }, t0); G.act(s, 'bot-2', { type: 'play', n: 1, card: 5 }, t0); G.hostAct(s, 'next', t0); assert.equal(s.go.plays['bot-3'], 1, 'no card: the lowest goes'); assert.deepEqual(s.go.auto, ['bot-3']);
G.hostAct(s, 'next', t0); assert.deepEqual(s.hands['bot-0'], HAND.filter(c => c !== 2), 'a used card is gone'); assert.match(s.last['bot-3'], /Time ran out/);
s.hands['bot-0'] = [6]; s.pos = { 'bot-0': 1, 'bot-1': 2, 'bot-2': 3, 'bot-3': 0 }; s.keys = []; s.wax = {}; G.act(s, 'bot-0', { type: 'play', n: 2, card: 6 }, t0); G.act(s, 'bot-1', { type: 'play', n: 2, card: 6 }, t0); s.hands['bot-1'] = [6]; G.hostAct(s, 'next', t0); G.hostAct(s, 'next', t0);
assert.deepEqual(s.hands['bot-0'], HAND, 'six played, six back'); assert.deepEqual(s.hands['bot-1'], [6], 'stuck keeps the card'); assert.ok(G.phoneView(s, 'bot-1').free);
// Somebody joining at any point gets a place, and the game still finishes.
for (let stop = 0; stop < 14; stop++) { const q = G.setup(P(5)); for (let i = 0; i < stop; i++) G.hostAct(q, 'next', t0); if (q.phase === 'over') continue; G.addPlayer(q, { pid: 'z', name: 'Z' }); JSON.stringify([G.tvView(q), G.phoneView(q, 'z')]); for (let i = 0; i < 300 && q.phase !== 'over'; i++) { if (q.phase === 'pick') q.players.forEach(p => G.act(q, p.pid, { type: 'play', n: q.turn, card: q.hands[p.pid][Math.floor(Math.random() * q.hands[p.pid].length)] }, t0)); if (q.phase === 'go') G.scene(G.tvView(q), 5000); G.hostAct(q, 'next', t0); } assert.equal(q.phase, 'over'); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion|Slow Getaway/.test(l), l);
console.log('ok getaway', Object.entries(sum).map(([n, S]) => `${n}: ${(S.turns / S.games).toFixed(1)} turns, ${(S.ms / S.turns / 1000).toFixed(1)}s (max ${(S.long / 1000).toFixed(1)})`).join(' | '));
