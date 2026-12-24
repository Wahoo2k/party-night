// Top of the List: loose matching, one floor per answer per player, strikes, double for a solo find, the reveal from the
// tenth floor, and many bot games that always finish.
import assert from 'node:assert';
import * as G from '../js/games/tower.js';
import { LISTS } from '../js/games/tower-bank.js';
for (const l of LISTS) { assert.equal(l.items.length, 10, l.id); for (const it of l.items) assert.equal(G.floorFor(l, it[0]), l.items.indexOf(it), l.id + ' ' + it[0]); }
const pres = LISTS.find(l => l.id === 'presidents');
assert.equal(G.floorFor(pres, 'adams'), 1); assert.equal(G.floorFor(pres, 'Adams', [1]), 5); assert.equal(G.floorFor(pres, 'adams', [1, 5]), -2);
assert.equal(G.floorFor(pres, 'Jeferson'), 2);     // one slip
assert.equal(G.floorFor(LISTS.find(l => l.id === 'primes'), 'seventeen'), 6);
assert.equal(G.floorFor(LISTS.find(l => l.id === 'moons'), 'the moon'), 4);
assert.equal(G.floorFor(pres, 'Lincoln'), -1);
const players = ['a', 'b'].map(p => ({ pid: p, name: p }));
const s = G.setup(players); let t = Date.now();
const l = LISTS[s.lists[0]];
G.act(s, 'a', { type: 'guess', text: l.items[9][0] }, t);
G.act(s, 'b', { type: 'guess', text: l.items[9][0] }, t);
G.act(s, 'a', { type: 'guess', text: l.items[0][0] }, t);
assert.deepEqual(s.found.a, [9, 0]);
for (let i = 0; i < 3; i++) G.act(s, 'b', { type: 'guess', text: 'zzzzz' + i }, t);
assert.equal(s.misses.b, 3);
G.act(s, 'b', { type: 'guess', text: l.items[5][0] }, t); assert.deepEqual(s.found.b, [9], 'out after three strikes');
assert.ok(G.tvView(s, t).floors.every(f => typeof f === 'number'), 'answers stay hidden on the TV while typing');
assert.deepEqual(G.phoneView(s, 'b').myAnswers.map(x => x.k), [9], 'a phone sees only its own answers'); assert.ok(!('all' in G.phoneView(s, 'b')));
assert.equal(G.phoneView(s, 'a').keep, 3 * G.KEPT); G.act(s, 'a', { type: 'done' }, t); assert.equal(s.phase, 'reveal');
for (let i = 0; i < 20 && s.phase === 'reveal'; i++) { t += 1500; G.tick(s, t); }
assert.equal(s.phase, 'result');
assert.equal(s.scores.a, G.worth(9) + G.worth(0) * 2 + 3 * G.KEPT, 'strikes kept by tapping Done pay'); assert.equal(s.scores.b, G.worth(9));
// Done with nothing found pays nothing; running out the clock pays nothing; the last list doubles it (24 Dec).
{ const st = G.setup(['a', 'b', 'c'].map(p => ({ pid: p, name: p }))), t0 = Date.now(), last = st.lists.length - 1; st.i = last; const one = LISTS[st.lists[last]].items[0][0];
  G.act(st, 'a', { type: 'done' }, t0); for (const p of ['b', 'c']) G.act(st, p, { type: 'guess', text: one }, t0); G.act(st, 'b', { type: 'guess', text: 'zzzzz' }, t0); G.act(st, 'b', { type: 'done' }, t0); G.hostAct(st, 'next', t0);
  assert.equal(st.result.gain.a, 0); assert.equal(st.result.gain.b - st.result.gain.c, 2 * G.KEPT * G.FINAL); }
let fails = 0;
for (let g = 0; g < 250; g++) {
  const n = 1 + (g % 12), ps = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  const st = G.setup(ps, Math.random, null, { short: g % 3 === 0, long: g % 3 === 1 }); let tt = Date.now(), guard = 0;
  while (st.phase !== 'over' && guard++ < 4000) {
    for (const p of ps) { const v = G.phoneView(st, p.pid); const a = G.botAct(v); if (a) G.act(st, p.pid, a, tt); }
    JSON.stringify(G.tvView(st, tt)); G.narration(st); G.cue(st); G.cueEvent(st);
    tt += 1000; G.tick(st, tt);
  }
  if (st.phase !== 'over') fails++;
}
// one climber left (three or more playing): the clock drops to fifteen seconds, once, and the TV names them
{ const ps = ['a', 'b', 'c'].map(x => ({ pid: x, name: x.toUpperCase() })), st = G.setup(ps), t0 = st.deadline - G.TIMES.type;
  G.act(st, 'a', { type: 'done' }, t0 + 5000); assert.equal(G.tvView(st, t0 + 5000).left, 55);
  G.act(st, 'b', { type: 'done' }, t0 + 6000); assert.equal(st.deadline, t0 + 6000 + G.TIMES.last); assert.equal(G.tvView(st, t0 + 6000).solo, 'C'); assert.equal(G.phoneView(st, 'c').solo, true);
  G.act(st, 'c', { type: 'guess', text: LISTS[st.lists[0]].items[0][0] }, t0 + 9000); assert.equal(st.deadline, t0 + 6000 + G.TIMES.last); }
console.log('tower fails', fails); process.exit(fails ? 1 : 0);
// US-content filter: no U.S.-only lists when opts.noUS
for (let g = 0; g < 50; g++) { const s2 = G.setup([{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], Math.random, null, { noUS: true, long: true }); assert.ok(s2.lists.every(i => !LISTS[i].us)); assert.equal(s2.lists.length, 7); }
