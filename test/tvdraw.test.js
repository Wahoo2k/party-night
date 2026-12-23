// Every game's TV screens are drawn, step by step to the end (23 Dec: a new `const story` inside Werewolf's renderTV hid the
// function of that name, so its final screen crashed in every real game and no test drew one). The page here is a stand-in
// with no layout, so only mistakes in the code count (a name that isn't there, used too early, or called when it is no function).
import assert from 'node:assert';
import { GAMES } from '../js/games/index.js';
const fake = () => { const f = new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : k === 'then' ? undefined : k === 'innerHTML' || k === 'textContent' ? '' : k in t && typeof k === 'string' && ['call', 'apply', 'bind'].includes(k) ? t[k] : f,
  set: () => true, has: () => true, apply: () => f, construct: () => f }); return f; };
const el = fake();
for (const k of ['document', 'window', 'localStorage']) if (!globalThis[k]) globalThis[k] = fake();
globalThis.requestAnimationFrame ??= () => 0; globalThis.cancelAnimationFrame ??= () => {}; globalThis.matchMedia ??= () => ({ matches: false }); globalThis.getComputedStyle ??= () => fake();
let clock = 1.7e12; const realNow = Date.now; Date.now = () => clock;
const later = globalThis.setTimeout, every = globalThis.setInterval; globalThis.setTimeout = () => 0; globalThis.setInterval = () => 0;
const fails = new Set(), ended = [], open = [];
for (const [id, G] of Object.entries(GAMES)) {
  if (!G.renderTV || !G.tvView) continue;
  const n = Math.min(G.meta.max, Math.max(G.meta.min, 5)), players = Array.from({ length: n }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }));
  let s; try { s = G.setup(players, Math.random, null, {}); } catch { continue; }
  let last = '';
  for (let step = 0; step < 4000; step++) {
    if (s.phase !== last || s.phase === 'over') {
      last = s.phase;
      try { G.renderTV({ ...G.tvView(s, clock), fresh: true }, el); }
      catch (e) { if (e instanceof ReferenceError || /is not a function|constant variable/.test(e.message)) fails.add(`${id} · ${s.phase}: ${e.message}`); }
      if (s.phase === 'over') break;
    }
    for (const p of players) try { const a = G.botAct?.(G.phoneView(s, p.pid, clock), Math.random); if (a) G.act(s, p.pid, a, clock); } catch {}
    clock += 1500; try { G.tick?.(s, clock, Math.random); } catch {}
    if (step % 40 === 39) try { G.hostAct?.(s, 'next', clock, Math.random); } catch {}
  }
  (s.phase === 'over' ? ended : open).push(id);
}
Date.now = realNow; globalThis.setTimeout = later; globalThis.setInterval = every;
console.log(`drew ${ended.length + open.length} games, ${ended.length} to the end${open.length ? '; not to the end: ' + open.join(' ') : ''}`);
if (fails.size) console.log([...fails].join('\n'));
assert.equal(fails.size, 0); assert.ok(ended.length > 50);
process.exit(0);
