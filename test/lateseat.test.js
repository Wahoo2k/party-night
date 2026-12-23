// Somebody arriving mid-game gets a seat at the next good moment (js/games/seat.js, 23 Dec): for every game that says when
// (seatNow), whole games with bots where one more person arrives at each such moment in turn. The game must end, scores must be
// numbers, every screen must build, and the newcomer must be able to do something.
import assert from 'node:assert';
import { GAMES } from '../js/games/index.js';
import { loadBots, botView } from '../js/games/bot-brain.js';
await loadBots(); await GAMES.grid.ready?.();
const real = Date.now, prng = a => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const N = ['Ava', 'Ben', 'Cleo', 'Dax', 'Eve', 'Fay', 'Gus', 'Hal', 'Ivy', 'Jo'];
let games = 0, runs = 0;
for (const [id, G] of Object.entries(GAMES)) {
  if (!G.seatNow) continue; games++;
  assert.ok(G.addPlayer, id);
  for (const n of [...new Set([G.meta.min, 4, 6])].filter(n => n >= G.meta.min && n < G.meta.max)) for (let nth = 1; nth <= 3; nth++) {
    const rnd = prng(nth * 100 + n), all = N.slice(0, n).map((name, i) => ({ pid: 'bot-' + i, name })), late = { pid: 'bot-9', name: 'Zed' };
    let t = real(), sim = t; const t0 = t; Date.now = () => sim;
    const s = G.setup(all.map(p => ({ ...p })), rnd, null, {}), wait = {}; let key = '', keyAt = t, act = t, hits = 0, was = false, seated = false, acted = 0;
    const kf = () => `${s.phase}|${s.round}|${s.step ?? ''}|${s.turn ?? ''}|${s.m ?? ''}|${s.n ?? ''}|${s.i ?? ''}|${s.tg?.step ?? ''}${s.tg?.wave ?? ''}`;
    const look = () => { const bad = (o, w) => assert.doesNotMatch(JSON.stringify(o) || '', /undefined|NaN/, `${id} ${n}+1 ${w} ${s.phase}`); try { bad(G.tvView(s, t), 'tv'); for (const p of all) bad(G.phoneView(s, p.pid, t), p.name); bad(G.narration?.(s) || '', 'line'); } catch (e) { e.message = `${id} ${n}+1 (${nth}) ${s.phase}: ${e.message}`; throw e; } };
    while (s.phase !== 'over' && t - t0 < 5.4e6) {
      sim = t; if (kf() !== key) { key = kf(); keyAt = t; if (seated) look(); }
      const now = !!G.seatNow(s); if (now && !was) hits++; was = now;
      if (!seated && now && hits === nth && t - keyAt >= 1000) { G.addPlayer(s, late); G.addPlayer(s, late); all.push(late); seated = true; assert.equal(s.players.filter(p => p.pid === late.pid).length, 1); look(); }
      let any = false;
      for (const p of all) {
        const a = G.botAct?.(botView(G, s, p.pid, t), rnd); if (!a) continue; any = true; const { _now, ...m } = a;
        if (!_now) { wait[p.pid] ??= t + 1500 + rnd() * 5000; if (t < wait[p.pid]) continue; delete wait[p.pid]; }
        G.act(s, p.pid, m, t, rnd); act = t; if (p === late) acted++; if (kf() !== key) break;
      }
      if (kf() === key) G.tick(s, t, rnd);
      if (kf() === key && ((!(s.deadline > t) && !any && t - Math.max(keyAt, act) > 6500) || t - Math.max(act, keyAt) > 90000)) { G.hostAct?.(s, 'next', t, rnd); act = t; }
      t += 500;
    }
    if (seated) { runs++; look(); assert.ok(acted > 0, `${id} ${n}+1 (${nth}): the newcomer never had a move`); if (s.scores) { assert.ok(Object.values(s.scores).every(Number.isFinite), id + ' scores'); assert.equal(Object.keys(s.scores).length, n + 1, id); } }
    assert.equal(s.phase, 'over', `${id} ${n}+1 (${nth}) ends`);
    Date.now = real;
  }
}
console.log('late seats ok', games, 'games', runs, 'runs');
