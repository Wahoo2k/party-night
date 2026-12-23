// The shared twist kit: one twist per player per round, final and public; double rounds, double down, steal, freeze, side bet.
import assert from 'node:assert';
import { twInit, twRound, twAct, twFrozen, twSettle, twSettleOne, twPhone, twTv, twTvHtml, twClose, twBot, TW, DOWN_ONLY, ALL_KINDS, twDone } from '../js/twists.js';
const mk = (n = 4, opts = {}) => { const s = { players: Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), scores: {} }; s.players.forEach(p => (s.scores[p.pid] = 500)); twInit(s, opts, () => 0.99, 8, 100, { bar: 'the right answer', kinds: [...ALL_KINDS, 'revenge'] }); return s; };   // the whole engine, off-by-default parts included
// res(s, { p0: 100 }): who scored what this round; anything above zero counts as right.
const res = (s, got) => { const r = Object.fromEntries(s.players.map(p => [p.pid, { right: (got[p.pid] || 0) > 0, pts: got[p.pid] || 0 }])); s.players.forEach(p => (s.scores[p.pid] += r[p.pid].pts)); return r; };
const T = (kind, target) => ({ type: 'twist', kind, target });
// off switches
assert.equal(mk(4, { twists: false }).tw, undefined);
{ const s = mk(4, { sharp: false }); assert.equal(s.tw.steal.p0, 0); assert.equal(s.tw.freeze.p0, 0); assert.equal(s.tw.down.p0, TW.downs); }
assert.equal(mk(2).tw.freeze.p0, 0, 'no freeze with two players'); assert.equal(mk(2).tw.bet.p0, 0, 'no side bet with two players');
// double round
{ const s = mk(); s.tw.doubles = [1]; twRound(s, 1, 0); const x = twSettle(s, res(s, { p0: 100 })); assert.equal(x.p0, 100); assert.equal(s.scores.p0, 700); assert.equal(s.scores.p1, 500); }
// one twist a round, and it cannot be taken back or swapped
{ const s = mk(); twRound(s, 1, 0);
  twAct(s, 'p0', T('down')); twAct(s, 'p0', T('down')); twAct(s, 'p0', T('steal', 'p1'));
  assert.deepEqual(s.tw.use.p0, { kind: 'down', target: null }); assert.equal(s.tw.plays.length, 1); assert.equal(s.tw.down.p0, TW.downs - 1); assert.equal(s.tw.steal.p0, TW.steals);
  assert.equal(twTv(s, 0).plays[0].name, 'P0'); assert.equal(twPhone(s, 'p0', 0).used.kind, 'down'); assert.equal(twPhone(s, 'p1', 0).used, null);
  twRound(s, 2, 0); assert.equal(twPhone(s, 'p0', 0).used, null); twAct(s, 'p0', T('steal', 'p1')); assert.equal(s.tw.use.p0.kind, 'steal'); }
// double down: beating the bar doubles, missing costs a unit (never below zero), runs out
{ const s = mk(); twRound(s, 1, 0);
  twAct(s, 'p0', T('down')); twAct(s, 'p1', T('down')); s.scores.p1 = 40; twSettle(s, res(s, { p0: 100 }));
  assert.equal(s.scores.p0, 700); assert.equal(s.scores.p1, 0);
  twRound(s, 2, 0); twAct(s, 'p0', T('down')); twSettle(s, res(s, {})); assert.equal(s.scores.p0, 600);
  twRound(s, 3, 0); twAct(s, 'p0', T('down')); assert.ok(!s.tw.use.p0, 'none left'); }
// steal: pays when the thief makes the bar and the target doesn't (19 Dec); spent either way; not yourself; not after answering
{ const s = mk(); twRound(s, 1, 0);
  twAct(s, 'p0', T('steal', 'p0')); assert.ok(!s.tw.use.p0);
  twAct(s, 'p0', T('steal', 'p1')); twAct(s, 'p2', T('steal', 'p3')); twAct(s, 'p3', T('steal', 'p0'), true); assert.ok(!s.tw.use.p3);
  twSettle(s, res(s, { p0: 100, p1: 0, p2: 100, p3: 100 }));
  assert.equal(s.scores.p0, 700); assert.equal(s.scores.p1, 400); assert.equal(s.scores.p2, 600, 'both made it: nothing stolen'); assert.equal(s.scores.p3, 600);
  assert.equal(s.tw.steal.p0, 0); assert.equal(s.tw.steal.p2, 0); assert.equal(s.tw.steal.p3, 1);
  assert.equal(twTv(s, 0).events.length, 2); assert.ok(twPhone(s, 'p1', 0).mine[0].includes('stole 100 from you'));
  // revenge: the victim steals back for double
  twRound(s, 2, 0); s.tw.steal.p1 = 1; twAct(s, 'p1', T('steal', 'p0')); twSettle(s, res(s, { p1: 100 })); assert.equal(s.tw.events[0].revenge, true); assert.equal(s.tw.events[0].n, 200); }
// side bet: pays a unit when the rival tops the round (ties count), costs half when not; allowed after answering
{ const s = mk(); twRound(s, 1, 0);
  twAct(s, 'p0', T('bet', 'p1'), true); twAct(s, 'p2', T('bet', 'p3'), true);
  twSettle(s, res(s, { p1: 100, p0: 100, p3: 50 }));
  assert.equal(s.scores.p0, 700); assert.equal(s.scores.p2, 450); assert.equal(s.tw.bet.p0, TW.bets - 1); }
// nothing can be played once the round is settled
{ const s = mk(); twRound(s, 1, 0); twSettle(s, res(s, {})); twAct(s, 'p0', T('down')); assert.ok(!s.tw.use.p0); }
// freeze: takes effect next round for five seconds, one freeze per target, counts as the round's twist
{ const s = mk(); twRound(s, 1, 1000);
  twAct(s, 'p0', T('freeze', 'p1')); twAct(s, 'p2', T('freeze', 'p1')); twAct(s, 'p0', T('down'));
  assert.equal(s.tw.freeze.p0, 0); assert.equal(s.tw.freeze.p2, 1); assert.ok(!s.tw.use.p2); assert.equal(s.tw.use.p0.kind, 'freeze'); assert.ok(!twFrozen(s, 'p1', 1500));
  twRound(s, 2, 10000); assert.ok(twFrozen(s, 'p1', 10000 + TW.freezeMs - 1)); assert.ok(!twFrozen(s, 'p1', 10000 + TW.freezeMs)); assert.ok(!twFrozen(s, 'p0', 10001));
  assert.equal(twPhone(s, 'p1', 12000).frozenMs, 5000, 'steady while frozen'); assert.equal(twPhone(s, 'p1', 99000).frozenMs, 0); assert.equal(twTv(s, 12000).frozen[0].name, 'P1');
  twRound(s, 3, 20000); assert.ok(!twFrozen(s, 'p1', 20001)); }
// DOWN_ONLY: the double down on its own, for vote games (stake your own answer). No steal, freeze, bet or double rounds;
// played after your answer is in (the game passes answered = false), shut by twClose before the votes are counted.
{ const s = { players: Array.from({ length: 6 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), scores: {} }; s.players.forEach(p => (s.scores[p.pid] = 500));
  twInit(s, {}, () => 0, 3, 100, { ...DOWN_ONLY, bar: 'win your matchup' });
  assert.deepEqual(s.tw.doubles, [], 'no double rounds'); assert.equal(s.tw.steal.p0, 0); assert.equal(s.tw.freeze.p0, 0); assert.equal(s.tw.bet.p0, 0); assert.equal(s.tw.down.p0, TW.downs);
  assert.equal(s.tw.sharp, false); assert.equal(s.tw.canFreeze, false);
  twRound(s, 1, 0);
  twAct(s, 'p0', T('steal', 'p1')); twAct(s, 'p0', T('bet', 'p1'), true); assert.ok(!s.tw.use.p0, 'only the double down');
  twAct(s, 'p0', T('down'), false); twAct(s, 'p1', T('down'), false); assert.equal(s.tw.use.p0.kind, 'down');
  twClose(s); twAct(s, 'p2', T('down'), false); assert.ok(!s.tw.use.p2, 'shut once the votes are counted'); assert.equal(twPhone(s, 'p2', 0).open, false);
  for (let i = 0; i < 200; i++) { const b = twBot({ ...twPhone(s, 'p3', 0), open: true }, Math.random); assert.ok(!b || b.kind === 'down'); }
  twSettle(s, res(s, { p0: 200 })); assert.equal(s.scores.p0, 900, 'won: points double'); assert.equal(s.scores.p1, 400, 'lost: a unit');
  twRound(s, 2, 0); assert.equal(twPhone(s, 'p2', 0).open, true, 'open again next round'); }
// staking one answer and settling it as it comes up
{ const s = { players: ['a', 'b', 'c'].map(pid => ({ pid, name: pid })), scores: { a: 300, b: 300, c: 50 } }; twInit(s, {}, () => 0, 2, 100, { ...DOWN_ONLY, each: 3600 });
  assert.equal(s.tw.each, 3600); twRound(s, 1, 0);
  twAct(s, 'a', { type: 'twist', kind: 'down', on: 2 }); twAct(s, 'c', { type: 'twist', kind: 'down', on: 0 });
  assert.equal(s.tw.use.a.on, 2); assert.equal(twPhone(s, 'a', 0).used.on, 2);
  assert.equal(twSettleOne(s, 'a', { right: true, pts: 200 }), 200); assert.equal(s.scores.a, 500);
  assert.equal(twSettleOne(s, 'a', { right: true, pts: 200 }), 0, 'once only'); assert.equal(twSettleOne(s, 'b', { right: true, pts: 100 }), 0, 'no stake');
  assert.equal(twSettleOne(s, 'c', { right: false }), -50); assert.equal(s.scores.c, 0); assert.equal(s.tw.events.length, 2); assert.equal(twPhone(s, 'c', 0).used.done, true); }
// a custom number of double downs
{ const s = { players: [{ pid: 'a', name: 'A' }, { pid: 'b', name: 'B' }], scores: { a: 0, b: 0 } }; twInit(s, {}, () => 0, 3, 100, { ...DOWN_ONLY, downs: 1 }); assert.equal(s.tw.down.a, 1); }
// 19 Dec (Tom): by default the kit is Double down plus the game's own jam; no steal, freeze, side bet or revenge
{ const s = { players: Array.from({ length: 4 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), scores: {} }; s.players.forEach(p => (s.scores[p.pid] = 500));
  const jam = { name: 'Fog', icon: '🌫️', verb: 'fogged', look: 'fog', what: 'Fogged.' };
  twInit(s, {}, () => 0.99, 8, 100, { jam });
  assert.equal(s.tw.steal.p0, 0); assert.equal(s.tw.freeze.p0, 0); assert.equal(s.tw.bet.p0, 0); assert.equal(s.tw.jam.p0, TW.jams); assert.equal(s.tw.down.p0, TW.downs);
  twRound(s, 1, 1000);
  twDone(s, 'p2'); twAct(s, 'p1', T('jam', 'p2'), false, 1000); assert.ok(!s.tw.use.p1, 'no jamming someone who has answered');
  twAct(s, 'p0', T('jam', 'p1'), false, 1000); assert.equal(s.tw.use.p0.kind, 'jam');
  twAct(s, 'p3', T('jam', 'p1'), false, 1000); assert.ok(!s.tw.use.p3, 'one jam per target');
  assert.ok(twFrozen(s, 'p1', 1000 + TW.jamMs - 1)); assert.ok(!twFrozen(s, 'p1', 1000 + TW.jamMs)); assert.ok(!twFrozen(s, 'p0', 1500));
  const v = twPhone(s, 'p1', 2000); assert.equal(v.frozenMs, TW.jamMs); assert.equal(v.frozenBy, 'P0'); assert.equal(v.jamLook, 'fog');
  assert.deepEqual(twPhone(s, 'p1', 2000), twPhone(s, 'p1', 3000), 'steady while jammed');
  assert.ok(twPhone(s, 'p3', 2000).targets.find(x => x.pid === 'p1').done, 'jammed already: greyed out');
  { const t = { ...s.tw, jammed: { p1: { by: 'p0', at: '1000' } } }; const shifted = JSON.parse(JSON.stringify(t)); assert.equal(typeof shifted.jammed.p1.at, 'string', 'a pause on the TV does not move it'); }
  twRound(s, 2, 20000); assert.ok(!twFrozen(s, 'p1', 20001)); assert.deepEqual(s.tw.done, {});
  // the underdog gets one more jam, too
  const u = { players: Array.from({ length: 4 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), scores: { p0: 0, p1: 100, p2: 100, p3: 100 } };
  twInit(u, {}, () => 0.99, 8, 100, { jam }); twRound(u, 5, 0); assert.equal(u.tw.jam.p0, TW.jams + 1); }
// a game with no jam of its own gets Double down only
// ... and its underdog is not promised a Steal nobody has (23 Dec: Read the Room's TV said so)
{ const u = { players: Array.from({ length: 4 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), scores: { p0: 0, p1: 100, p2: 100, p3: 100 } };
  twInit(u, {}, () => 0.99, 8, 100, DOWN_ONLY); twRound(u, 5, 0); const h = twTvHtml(twTv(u, 0)); assert.match(h, /Underdog boost/); assert.doesNotMatch(h, /Steal/); }
{ const s = { players: Array.from({ length: 4 }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })), scores: {} }; twInit(s, {}, () => 0.99, 8, 100, {}); assert.equal(s.tw.jam.p0, 0); assert.equal(s.tw.steal.p0, 0); }
console.log('ok twists');
// 22 Dec (Tom: "very obvious on their phone of how to use them (and how many they have to use/left)"): every button
// says how many are left, a spent one stays and says so, and every game that hands out twists is in TWIST_GAMES with a
// plain How-to step, so no How-to leaves them out again.
{ const { twPhoneHtml, twHow, TWIST_GAMES } = await import('../js/twists.js'), { GAMES } = await import('../js/games/index.js');
  const s = { players: ['a', 'b', 'c'].map(pid => ({ pid, name: pid.toUpperCase() })), scores: { a: 0, b: 0, c: 0 } };
  twInit(s, {}, () => 0.99, 8, 100, { bar: 'solve it', jam: { name: 'Fog', icon: '🌫️', verb: 'fogged', look: 'fog', what: 'Fogged.' } }); twRound(s, 1, 0);
  assert.match(twPhoneHtml(twPhone(s, 'a', 0)), /Double down<small>2 left.*Fog<small>1 left/);
  twAct(s, 'a', T('jam', 'b'), false, 0); assert.match(twPhoneHtml(twPhone(s, 'a', 0)), /That was your last Fog/);
  twRound(s, 2, 0); assert.match(twPhoneHtml(twPhone(s, 'a', 0)), /disabled>[^<]*Fog<small>none left/);
  twAct(s, 'a', T('down')); assert.match(twPhoneHtml(twPhone(s, 'a', 0)), /If you solve it, your points double\. If not, you lose 100\..*1 more Double down/);
  twRound(s, 3, 0); twAct(s, 'a', T('down')); twRound(s, 4, 0); assert.match(twPhoneHtml(twPhone(s, 'a', 0)), /no twists left/);
  const g = mk(4); const gentle = { players: s.players, scores: {} }; twInit(gentle, { sharp: false }, () => 0, 8, 100, { jam: { name: 'Fog', what: 'Fogged.' } }); assert.equal(gentle.tw.jam.a, 0); assert.equal(gentle.tw.jamCfg, null);
  for (const [id, G] of Object.entries(GAMES)) {
    const ps = Array.from({ length: Math.max(G.meta.min, Math.min(G.meta.max, 6)) }, (_, i) => ({ pid: 'p' + i, name: 'P' + i })); let t = null; try { t = G.setup(ps, Math.random, null, {}).tw; } catch { continue; }
    if (t) assert.ok(TWIST_GAMES.has(id), id + ' hands out twists: add it to TWIST_GAMES');
    if (TWIST_GAMES.has(id)) { assert.ok(t, id + ' is in TWIST_GAMES but has none'); assert.ok(twHow(t).length < 340, id); assert.match(t.bar, /^(get|dig|put|drop|match|solve|win|guess|side|read) /, id + ': the bar must follow "if you …"'); }
  }
}
