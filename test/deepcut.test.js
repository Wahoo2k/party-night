// Deep Cut: one answer per category; rarer answers score more; the same answer twice is halved.
import * as G from '../js/games/deepcut.js';
import { PROMPTS, TIERS, POINTS } from '../js/games/deepcut-bank.js';
import assert from 'node:assert';
// the bank: six lists per prompt, nothing listed twice in a prompt, every answer finds itself
assert.equal(TIERS.length, 5); assert.equal(POINTS.length, 5); assert.deepEqual(TIERS, ['Topsoil', 'Clay', 'Bones', 'Fossils', 'Gems']); assert.ok(PROMPTS.length >= 24);
for (const [pi, p] of PROMPTS.entries()) {
  assert.equal(p.t.length, 6, p.q); assert.ok(p.q.startsWith('Name '), p.q);
  const seen = new Map();
  p.t.forEach((list, tier) => list.forEach(entry => entry.split('|').forEach(n => { const k = n.toLowerCase(); assert.ok(!seen.has(k), `${p.q}: "${n}" is listed twice`); seen.set(k, tier); })));
  for (const list of p.t) for (const entry of list) { const names = entry.split('|'); for (const n of names) { const hit = G.lookup(pi, n); assert.ok(hit, `${p.q}: ${n} not found`); assert.equal(hit.name, names[0], `${p.q}: "${n}" found ${hit.name}`); } }
  assert.ok(p.t[0].length >= 3 && p.t.flat().length >= 20, p.q + ' is thin');
}
const bird = PROMPTS.findIndex(p => p.q === 'Name a bird'), state = PROMPTS.findIndex(p => p.q === 'Name a US state');
// matching: case, articles, plurals, a typo in a longer word; not a typo in a short one; not nonsense
assert.equal(G.lookup(bird, 'An Eagle').name, 'eagle'); assert.equal(G.lookup(bird, 'eagles').name, 'eagle'); assert.equal(G.lookup(bird, 'flamigno').name, 'flamingo');
assert.equal(G.lookup(bird, 'Blue-Jay').name, 'blue jay'); assert.equal(G.lookup(bird, 'budgie').name, 'parakeet'); assert.equal(G.lookup(state, 'new  york').name, 'New York');
assert.equal(G.lookup(bird, 'cow'), null); assert.equal(G.lookup(bird, 'banana phone'), null); assert.equal(G.lookup(bird, ''), null);
// a round
const ps = ['a', 'b', 'c', 'd'].map(p => ({ pid: p, name: p.toUpperCase() })); const s = G.setup(ps, Math.random, null, { twists: false }); let t = Date.now() + 5000;
s.order[0] = bird; assert.equal(G.tvView(s, t).q, 'Name a bird');
G.act(s, 'a', { type: 'answer', text: 'cow' }, t); assert.ok(!s.answers.a); assert.equal(G.phoneView(s, 'a', t).miss.text, 'cow');
G.act(s, 'a', { type: 'answer', text: 'Eagle' }, t); G.act(s, 'a', { type: 'answer', text: 'hoopoe' }, t); assert.equal(s.answers.a.name, 'eagle', 'one answer only');
G.act(s, 'b', { type: 'answer', text: 'eagles' }, t); G.act(s, 'c', { type: 'answer', text: 'hoopoe' }, t);
assert.equal(G.phoneView(s, 'c', t).tier, undefined, 'how rare it is stays secret until the reveal');
G.hostAct(s, 'next', t); assert.equal(s.phase, 'reveal');
assert.equal(s.scores.a, 5); assert.equal(s.scores.b, 5); assert.equal(s.scores.c, 100); assert.equal(s.scores.d, 0);
const held = G.tvView(s, t); assert.ok(!held.settled); assert.ok(held.scores.every(x => x.score === 0), 'scores wait for the reveal'); assert.equal(held.rows[held.rows.length - 1].answer, 'Hoopoe'); assert.equal(held.missed[0], 'D');
G.tick(s, s.settleAt + 1); assert.ok(s.settled); const done = G.tvView(s, s.settleAt + 1); assert.equal(done.scores[0].score, 100); assert.ok(done.deep.length >= 1);
assert.equal(G.phoneView(s, 'c', t).label, 'Gems'); assert.ok(!/ ft\b|feet/.test(JSON.stringify(G.tvView(s, s.settleAt + 1))));
// bots finish games of every size, twists on
let fails = 0;
for (let g = 0; g < 200; g++) {
  const n = 2 + (g % 9), players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i })), st = G.setup(players, Math.random, null, { short: g % 2 === 0 }); let now = Date.now(), k = 0;
  while (st.phase !== 'over' && k++ < 3000) { for (const p of players) { const a = G.botAct(G.phoneView(st, p.pid, now)); if (a) G.act(st, p.pid, a, now); } now += 1500; G.tick(st, now); G.tvView(st, now); G.narration(st); G.cue(st); }
  if (st.phase !== 'over' || Object.values(st.scores).some(x => !Number.isFinite(x) || x < 0)) fails++;
}
assert.equal(fails, 0);
console.log('ok deepcut', PROMPTS.length, 'prompts', PROMPTS.reduce((n, p) => n + p.t.flat().length, 0), 'answers');
