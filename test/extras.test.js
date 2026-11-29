import assert from 'node:assert/strict';
import { newStats, bump, noteTwist, noteRound, pickAwards, hatsFor } from '../js/extras.js';
import { twInit, twRound, twAct, twSettle, twTv, twPhone, twPhoneHtml, TW } from '../js/twists.js';

// ----- awards -----
{
  const st = newStats();
  noteRound(st, [{ name: 'A', score: 100 }, { name: 'B', score: 50 }, { name: 'C', score: 0 }], { A: 100, B: 50 });
  noteTwist(st, { kind: 'steal', ok: true, n: 100, from: 'C', to: 'A' });
  noteTwist(st, { kind: 'down', ok: false, from: 'B' }); noteTwist(st, { kind: 'down', ok: false, from: 'B' });
  noteRound(st, [{ name: 'C', score: 300 }, { name: 'A', score: 200 }, { name: 'B', score: 50 }], { C: 300, A: 100 });
  for (let i = 0; i < 7; i++) bump(st, 'B', 'reacts');
  const aw = pickAwards(st, ['C', 'A', 'B']);
  assert.equal(aw.length, 3);
  assert.deepEqual(aw.map(a => a[1]).sort(), ['A', 'B', 'C'], 'one award each');
  assert.match(aw[0][0], /Comeback/); assert.equal(aw[0][1], 'C');
  assert.ok(aw.some(a => /Most robbed/.test(a[0]) && a[1] === 'A' && /100/.test(a[2])));
  assert.ok(aw.some(a => /folded/.test(a[0]) && a[1] === 'B'));
  assert.deepEqual(pickAwards(newStats(), ['A', 'B']), [], 'nothing happened, no awards');
  assert.deepEqual(pickAwards(st, ['A']), []);
  const fan = newStats(); fan.fans = { x: 'B', y: 'B', z: 'A' };
  assert.ok(pickAwards(fan, ['A', 'B']).some(a => /Crowd favourite/.test(a[0]) && a[1] === 'B'));
}
// ----- hats -----
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 2 }, { name: 'C', val: 1 }]), { crown: 'A', cap: 'C' });
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 3 }, { name: 'C', val: 1 }]), { crown: null, cap: 'C' });
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 1 }]), { crown: 'A', cap: null }, 'two players: no cap');
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 1 }, { name: 'C', val: 1 }]), { crown: 'A', cap: null });
assert.deepEqual(hatsFor(null, ['Z']), { crown: 'Z', cap: null });

// ----- side bets, revenge, underdog in the twist kit -----
const mk = (n = 3, rounds = 6) => { const s = { players: Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'N' + i })), scores: {} }; s.players.forEach(p => (s.scores[p.pid] = 0)); twInit(s, {}, () => 0.99, rounds, 100); return s; };
{
  const s = mk(); s.scores = { p0: 300, p1: 300, p2: 300 }; twRound(s, 1, 0);
  assert.equal(twAct(s, 'p0', { type: 'twist', kind: 'bet', target: 'p1' }, true), true, 'a bet can go in after your own answer');
  assert.equal(s.tw.use.p0.bet, 'p1');
  twAct(s, 'p2', { type: 'twist', kind: 'bet', target: 'p0' }, false);
  twAct(s, 'p1', { type: 'twist', kind: 'bet', target: 'p1' }, false); assert.ok(!s.tw.use.p1?.bet, 'not on yourself');
  const ex = twSettle(s, { p0: { right: false, pts: 0 }, p1: { right: true, pts: 0 }, p2: { right: true, pts: 0 } });
  assert.equal(ex.p0, 50); assert.equal(ex.p2, -50); assert.equal(s.tw.bet.p0, TW.bets - 1);
  assert.ok(twTv(s).events.some(e => /backed N1: \+50/.test(e.text)));
  assert.equal(twPhone(s, 'p0', 0, true).open, false, 'no betting once the round is scored');
  assert.deepEqual(s.tw.rights, { right: 2, of: 3 });
}
{
  const s = mk(); s.scores = { p0: 500, p1: 500, p2: 500 }; s.tw.steal = { p0: 2, p1: 2, p2: 2 };
  twRound(s, 1, 0); twAct(s, 'p0', { type: 'twist', kind: 'steal', target: 'p1' }, false);
  twSettle(s, { p0: { right: true, pts: 0 }, p1: { right: false, pts: 0 } });
  assert.equal(s.scores.p0, 600); assert.ok(s.tw.grudge.p1.p0);
  twRound(s, 2, 0); assert.ok(twPhone(s, 'p1', 0).targets.find(t => t.pid === 'p0').grudge);
  assert.match(twPhoneHtml(twPhone(s, 'p1', 0)), /Side bet/);
  twAct(s, 'p1', { type: 'twist', kind: 'steal', target: 'p0' }, false);
  twSettle(s, { p1: { right: true, pts: 0 }, p0: { right: false, pts: 0 } });
  assert.equal(s.scores.p1, 600, 'revenge takes double'); assert.equal(s.scores.p0, 400);
  assert.ok(s.tw.events[0].revenge); assert.ok(!s.tw.grudge.p1.p0, 'the grudge is settled');
}
{
  const s = mk(4, 6); s.scores = { p0: 300, p1: 200, p2: 100, p3: 0 };
  twRound(s, 3, 0); assert.equal(s.tw.underdog, null);
  twRound(s, 4, 0); assert.equal(s.tw.underdog, 'p3'); assert.equal(s.tw.down.p3, TW.downs + 1); assert.equal(s.tw.steal.p3, TW.steals + 1);
  assert.ok(twPhone(s, 'p3', 0).boost); assert.equal(twTv(s).underdog, 'N3');
  twRound(s, 5, 0); assert.equal(s.tw.underdog, null); assert.equal(s.tw.down.p3, TW.downs + 1, 'only once');
  const t = mk(4, 6); t.scores = { p0: 300, p1: 200, p2: 0, p3: 0 }; twRound(t, 4, 0); assert.equal(t.tw.underdog, null, 'a tie at the bottom: no boost');
}
console.log('ok extras');

// The phone's short game list (js/games/list.js) must match the games themselves, and each game must be loadable
// on its own by its id.
{ const { GAMES } = await import('../js/games/index.js'), { INFO } = await import('../js/games/list.js'), fs = await import('node:fs');
  assert.deepEqual(Object.keys(INFO).sort(), Object.keys(GAMES).sort(), 'run node tools/gamelist.mjs');
  for (const [id, G] of Object.entries(GAMES)) { assert.deepEqual(INFO[id], [G.meta.name, G.meta.min, G.meta.max], id + ': run node tools/gamelist.mjs'); assert.ok(fs.existsSync(new URL(`../js/games/${id}.js`, import.meta.url)), id); assert.ok(!/from '\.\/index\.js'/.test(fs.readFileSync(new URL(`../js/games/${id}.js`, import.meta.url), 'utf8')), id + ' must not pull in every game'); }
  console.log('ok game list'); }
