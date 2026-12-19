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
  assert.ok(!aw.some(a => /Comeback/.test(a[0])), 'three players: no comeback award (review 7 Dec: trivially true)');
  assert.ok(aw.some(a => /Most robbed/.test(a[0]) && a[1] === 'A' && /100/.test(a[2])));
  assert.ok(aw.some(a => /folded/.test(a[0]) && a[1] === 'B'));
  assert.deepEqual(pickAwards(newStats(), ['A', 'B']), [], 'nothing happened, no awards');
  assert.deepEqual(pickAwards(st, ['A']), []);
  const fan = newStats(); fan.fans = { x: 'B', y: 'B', z: 'A' };
  assert.ok(pickAwards(fan, ['A', 'B']).some(a => /Crowd favourite/.test(a[0]) && a[1] === 'B'));
}
// Comeback: four players, alone at the bottom twice, finished on top.
{
  const st = newStats(), r = (a, b, c, d) => noteRound(st, [{ name: 'A', score: a }, { name: 'B', score: b }, { name: 'C', score: c }, { name: 'D', score: d }]);
  r(100, 50, 50, 0); r(200, 100, 100, 50); r(250, 150, 150, 400);
  const aw = pickAwards(st, ['D', 'A', 'B', 'C']);
  assert.ok(aw.some(a => /Comeback/.test(a[0]) && a[1] === 'D' && /on top/.test(a[2])));
  const once = newStats(); noteRound(once, [{ name: 'A', score: 100 }, { name: 'B', score: 50 }, { name: 'C', score: 50 }, { name: 'D', score: 0 }]); noteRound(once, [{ name: 'D', score: 300 }, { name: 'A', score: 100 }, { name: 'B', score: 50 }, { name: 'C', score: 50 }]); noteRound(once, [{ name: 'D', score: 400 }, { name: 'A', score: 100 }, { name: 'B', score: 50 }, { name: 'C', score: 50 }]);
  assert.ok(!pickAwards(once, ['D', 'A', 'B', 'C']).some(a => /Comeback/.test(a[0])), 'last only once: no comeback');
}
// ----- hats -----
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 2 }, { name: 'C', val: 1 }]), { crown: 'A', cap: 'C' });
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 3 }, { name: 'C', val: 1 }]), { crown: null, cap: 'C' });
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 1 }]), { crown: 'A', cap: null }, 'two players: no cap');
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 1 }, { name: 'C', val: 1 }]), { crown: 'A', cap: null });
assert.deepEqual(hatsFor(null, ['Z']), { crown: 'Z', cap: null });
assert.deepEqual(hatsFor([{ name: 'A', val: 3 }, { name: 'B', val: 0 }, { name: 'C', val: 0 }, { name: 'D', val: 0 }]), { crown: 'A', cap: null }, 'many tied on nothing: no cap');

// ----- the underdog boost in the twist kit -----
const mk = (n = 3, rounds = 6) => { const s = { players: Array.from({ length: n }, (_, i) => ({ pid: 'p' + i, name: 'N' + i })), scores: {} }; s.players.forEach(p => (s.scores[p.pid] = 0)); twInit(s, {}, () => 0.99, rounds, 100); return s; };
// (side bets and revenge are covered in test/twists.test.js)
{
  const s = mk(4, 6); s.scores = { p0: 300, p1: 200, p2: 100, p3: 0 };
  twRound(s, 3, 0); assert.equal(s.tw.underdog, null);
  twRound(s, 4, 0); assert.equal(s.tw.underdog, 'p3'); assert.equal(s.tw.down.p3, TW.downs + 1); assert.equal(s.tw.steal.p3, 0, 'no steal any more (19 Dec)');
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

// Every Fill in the Funny prompt has bot answers written for it, and each fits the game's own length limit.
{ const F = await import('../js/games/funny.js'), { BOT_ANSWERS } = await import('../js/games/funny-bots.js');
  for (const p of [...F.PROMPTS, ...F.FINALS]) { assert.ok(BOT_ANSWERS[p]?.length >= 3, 'no bot answers for: ' + p); for (const a of BOT_ANSWERS[p]) assert.equal(F.cleanAnswer(a).text, a, a); }
  console.log('ok bot answers'); }

// The pages' own scripts must at least parse. (Nothing else in the tests loads them, and a stray comment once
// swallowed half a line of the TV page and took the live site down.)
{ const fs = await import('node:fs'), os = await import('node:os'), path = await import('node:path'), { execFileSync } = await import('node:child_process');
  for (const f of ['tv.js', 'play.js', 'ui.js', 'sfx.js', 'own.js', 'clip.js', 'sharecard.js']) { const tmp = path.join(os.tmpdir(), 'syntax-' + f.replace('.js', '.mjs')); fs.copyFileSync(new URL('../js/' + f, import.meta.url), tmp); execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); fs.unlinkSync(tmp); }
  for (const f of ['site.js', 'account.js']) { const tmp = path.join(os.tmpdir(), 'syntax-site-' + f.replace('.js', '.mjs')); fs.copyFileSync(new URL('../site/' + f, import.meta.url), tmp); execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); fs.unlinkSync(tmp); }
  console.log('ok scripts parse'); }

// Numbers written into the site's pages must match what the page's script will put there, or they visibly change
// a moment after the page opens.
{ const fs = await import('node:fs'), P = await import('../js/packs.js'), { GAMES } = await import('../js/games/index.js');
  const idx = fs.readFileSync(new URL('../site/index.html', import.meta.url), 'utf8'), pr = fs.readFileSync(new URL('../site/pricing.html', import.meta.url), 'utf8');
  const num = (html, re) => Number((html.match(re) || [])[1]);
  assert.equal(num(pr, /data-p="free">(\d+)</), P.FREE.filter(P.COUNTED).length, 'pricing.html free count');
  assert.equal(num(idx, /data-n="free">(\d+)</), P.FREE.filter(P.COUNTED).length, 'index.html free count');
  console.log('ok site numbers'); }
// tv.html preloads every module js/tv.js imports (16 Dec, cold start on the onn): the list must be current.
{ const { tvGraph, preloadBlock } = await import('../tools/tvgraph.mjs'), fs = await import('node:fs');
  assert.ok(fs.readFileSync(new URL('../tv.html', import.meta.url), 'utf8').includes(preloadBlock(tvGraph())), 'tv.html preload list is stale: run node tools/gamelist.mjs'); }
