// Bridge Out rules: every gap can be crossed inside its budget, an empty road never holds, the same bridge always ends
// the same way, phones can't send an illegal bridge, every bridge gets exactly one visitor (never its owner), a loose
// bolt pays only when it is what brought the bridge down, and a tightened one does nothing.
import assert from 'node:assert';
import * as G from '../js/games/bridge.js';
import { LEVELS, PIECES, TRUCKS, clean, cost, crossing, preview, refuse, makeRun, stepRun, spot, hasJoint, STEP, LOOSE } from '../js/games/bridge-kit.js';
const P = n => Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
const pk = ms => ms.map(m => [m[0], m[1], m[2], m[3], PIECES.indexOf(m[4])]);
// The gaps.
for (const [id, L] of Object.entries(LEVELS)) {
  assert.ok(TRUCKS[L.truck] && L.name && L.tip); assert.ok(L.fix.every(([x, y]) => spot(L, x, y)), id + ' bolts are reachable');
  const e = crossing(L, []); assert.equal(e.ok, false, id + ': the bare road falls'); assert.ok(e.dist > 0, id + ': but not before the truck comes');
  assert.ok(G.PLANS[id].length, id + ' has a plan');
  assert.ok(Math.min(...G.PLANS[id].map(cost)) <= L.budget * 0.9, id + ': money to spare');
  for (const p of G.PLANS[id]) { const c = clean(L, p); assert.equal(c.length, p.length, id + ' plan is legal and in budget'); const r = crossing(L, c); assert.ok(r.ok, id + ' can be crossed'); assert.ok(r.frames < 1000, 'and not all night'); assert.deepEqual(crossing(L, c), r, 'the same every time'); }
}
// The picture's run ends exactly as the scored one did, however unevenly the frames come.
{ const L = LEVELS.creek, ms = clean(L, G.PLANS.creek[1]), r = crossing(L, ms, [0, -2]), R = makeRun(L, ms, [0, -2]); while (stepRun(R)); assert.equal(R.frame, r.frames); assert.equal(R.ok === true, r.ok); assert.equal(r.ok, false, 'the thrifty one falls to a loose bolt'); }
// A sturdy bridge shrugs off any loose bolt, and its preview is green.
{ const L = LEVELS.posts, ms = clean(L, G.PLANS.posts[1]); assert.ok(Math.max(...preview(L, ms).s) < LOOSE); for (const m of ms) for (const j of [[m[0], m[1]], [m[2], m[3]]]) assert.ok(crossing(L, ms, j).ok); }
// Easy to start, harder later (Tom, 21 Dec): one wood prop under each joint carries the first bridge, with a few pieces;
// the last ones need steel or a better idea. A joint nothing holds always falls. Nothing needs more than five pieces.
for (const [id, L] of Object.entries(LEVELS)) {
  const best = G.PLANS[id][0]; assert.ok(Math.min(...G.PLANS[id].map(p => p.length)) <= 5, id + ': few pieces');
  if (L.tier === 0) assert.ok(best.every(m => m[4] === 'wood') && best.length === L.W / STEP - 1 && crossing(L, best).ok && !L.tools.includes('cable'), id + ': plain wood does it');
  if (L.tier === 2) assert.equal(crossing(L, best.map(m => [...m.slice(0, 4), m[4] === 'steel' ? 'wood' : m[4]])).ok, false, id + ': wood alone does not');
  for (let i = 0; i < best.length; i++) { const less = best.filter((_, k) => k !== i); assert.equal(crossing(L, less).ok, false, id + ': every joint needs holding'); assert.ok(Math.max(...preview(L, less).s) > 0.92, 'and the phone says so'); }
}
// Illegal pieces.
{ const L = LEVELS.creek;
  for (const m of [[0, -2, 2, 0, 'cable'], [2, 0, 4, 0, 'wood'], [0, -2, 0, 0, 'wood'], [0, -2, 4, 0, 'wood'], [0, -2, 1, 0, 'wood'], [2, 0, 2, 0, 'wood'], [2, 0, 2, 9, 'wood'], [2, 0, 4, 2, 'gold'], [1.5, 0, 2, 2, 'wood']]) assert.ok(refuse(L, [], m), JSON.stringify(m));
  assert.equal(clean(L, [[0, -2, 2, 0, 'wood'], [2, 0, 0, -2, 'wood'], null, 'x', [1, 2]]).length, 1, 'no doubles, no junk');
  const many = []; for (let x = 0; x < 6; x += 2) for (let y = -2; y < 2; y += 2) many.push([x, y, x + 2, y + 2, 'steel']); assert.ok(cost(clean(L, many)) <= L.budget); assert.deepEqual(clean(L, 'nope'), []); }
{ const L = LEVELS.mill; assert.ok(!spot(L, 3, -2)); assert.ok(spot(L, 4, -2)); assert.ok(!spot(L, 4, -4)); }
// Bots play whole games at every room size, with and without the bolts.
for (let g = 0; g < 26; g++) {
  const n = G.meta.min + (g % (G.meta.max - G.meta.min + 1)), ps = P(n), opts = { short: g % 3 === 0, long: g % 3 === 1, bolts: g % 5 === 4 ? 'off' : 'on' }, s = G.setup(ps, Math.random, null, opts); let t = Date.now(), k = 0; const seen = new Set();
  assert.equal(s.rounds, opts.short ? 2 : opts.long ? 5 : 3); assert.equal(new Set(s.plan).size, s.rounds, 'no gap twice');
  while (s.phase !== 'over' && k++ < 4000) {
    seen.add(s.phase);
    for (const p of ps) { const v = G.phoneView(s, p.pid); JSON.stringify(v); const a = G.botAct(v); if (a) G.act(s, p.pid, a, t); }
    assert.notEqual(s.phase, 'intro');   // the shell's Ready screen has that name: phones would show Start again every bridge
    if (s.phase === 'site') { assert.deepEqual(Object.values(s.visit).sort(), ps.map(p => p.pid).sort()); assert.ok(Object.entries(s.visit).every(([a, b]) => a !== b)); assert.equal(s.heats.flat().length, n); assert.ok(s.heats.length <= 4 && s.heats.every(h => h.length <= 4)); }
    const v = G.tvView(s); JSON.stringify(v); assert.equal(typeof G.narration(s), 'string'); G.cue(s); G.moments(v);
    if (s.phase === 'drive') assert.ok(v.show.length >= 1 && s.deadline - t < 25000);
    t += 1000; G.tick(s, t);
  }
  assert.equal(s.phase, 'over'); assert.equal(seen.has('bolt'), opts.bolts === 'on'); assert.ok(Object.values(s.scores).every(x => Number.isInteger(x) && x >= 0)); G.endAwards(s);
  assert.equal(G.phoneView(s, 'nobody').phase, 'spectate');
}
// One round by hand on Goose Creek: b loosens the bolt that ends a's thrifty bridge; c guesses right; the odds are fixed.
{ const s = G.setup(['a', 'b', 'c'].map(p => ({ pid: p, name: p }))); s.plan[0] = 'creek'; s.visit = { a: 'c', b: 'a', c: 'b' }; let t = 1e6; const thrifty = pk(clean(LEVELS.creek, G.PLANS.creek[1])), strong = pk(clean(LEVELS.creek, G.PLANS.creek[2]));
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'build');
  assert.equal(G.liveAct(s, 'a', { type: 'build', r: 0, m: thrifty }, t), true, 'edits take the fast lane'); assert.equal(G.liveAct(s, 'a', { type: 'build', r: 0, m: thrifty, done: 1 }, t), false, 'Done goes the full way');
  G.act(s, 'a', { type: 'build', r: 0, m: thrifty, done: 1 }, t); G.act(s, 'c', { type: 'build', r: 0, m: thrifty, done: 1 }, t); G.act(s, 'b', { type: 'build', r: 3, m: strong }, t); assert.equal(s.b.b, undefined, 'another round\'s bridge is ignored');
  assert.ok(!JSON.stringify(G.tvView(s)).includes('"m"'), 'nobody\'s bridge is on the TV while people build');
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'bolt'); G.act(s, 'b', { type: 'build', r: 0, m: strong }, t + 500); assert.equal(s.b.b.length, 2, 'an edit just after the bell counts');
  G.act(s, 'b', { type: 'loosen', j: [4, 2] }, t); assert.equal(s.loose.b, undefined, 'only a real bolt'); G.act(s, 'b', { type: 'loosen', j: [0, -2] }, t); G.act(s, 'b', { type: 'loosen', j: [2, 0] }, t); assert.deepEqual(s.loose.b, [0, -2], 'one each, final');
  G.act(s, 'a', { type: 'loosen', j: [6, -2] }, t); G.act(s, 'c', { type: 'tighten', j: [6, -2] }, t); G.act(s, 'c', { type: 'loosen', j: [2, 0] }, t); G.act(s, 'b', { type: 'build', r: 0, m: [] }, t + 600); assert.equal(s.b.b.length, 2, 'too late once someone has been at it');
  assert.ok(!JSON.stringify(G.phoneView(s, 'a')).includes('"by"'), 'nobody is told who visited');
  G.hostAct(s, 'next', t); assert.equal(s.phase, 'check'); G.hostAct(s, 'next', t); assert.equal(s.phase, 'drive'); assert.deepEqual(s.scores, { a: 0, b: 0, c: 0 }, 'no points until every truck has gone');
  assert.ok(!s.runs.a.ok && s.runs.a.blame && s.runs.a.by === 'b'); assert.ok(s.runs.c.ok && s.runs.c.caught); assert.ok(s.runs.b.ok && !s.runs.b.blame);
  while (s.phase === 'drive') G.hostAct(s, 'next', t); assert.equal(s.phase, 'result');
  const got = Object.fromEntries(s.res.map(x => [x.pid, x])); assert.equal(got.b.sab, 100); assert.equal(got.c.caught, 50); assert.ok(got.a.own <= 80 && got.a.sab === 0); assert.ok(got.c.own > got.b.own, 'money left over counts'); assert.equal(s.scores.b, got.b.got); }
for (const l of Object.values(G.SAY).flat()) assert.ok(/[.!?]$/.test(l) && !/Couch|Commotion/.test(l), l);
console.log('ok bridge');
