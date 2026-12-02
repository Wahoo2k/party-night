// Steady TV screens (2 Dec, smoothness pass): the TV redraws the whole game screen whenever its view changes, apart
// from the seconds left (counted down in place). A view that carries a ticking number makes the TV rebuild every
// screen several times a second, which is what makes a cheap TV box stutter. Same method as steady.test.js.
import assert from 'node:assert';
import { GAMES } from '../js/games/index.js';
let clock = 1.7e12; const realNow = Date.now; Date.now = () => clock;
const fails = [];
for (const [id, G] of Object.entries(GAMES)) {
  if (!G.tvView || !G.setup) continue;
  const n = Math.min(G.meta.max, Math.max(G.meta.min, 4)), players = [{ pid: 'p0', name: 'Tom' }, ...Array.from({ length: n - 1 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }))];
  let s; try { s = G.setup(players, Math.random, null, {}); } catch { continue; }
  const seen = new Set();
  for (let step = 0; step < 1500 && s.phase !== 'over'; step++) {
    const tvv = () => { try { return JSON.stringify({ ...G.tvView(s, clock), left: 0 }); } catch { return ''; } };
    const a = tvv(); clock += 700; const b = tvv(); clock += 700; const c = tvv();
    // One change is fine (a hint that appears, an animation that ends); changing again and again is a ticking view.
    if (a !== b && b !== c && !seen.has(s.phase)) {
      seen.add(s.phase); const A = JSON.parse(a), B = JSON.parse(b);
      const keys = [...new Set([...Object.keys(A || {}), ...Object.keys(B || {})])].filter(k => JSON.stringify(A?.[k]) !== JSON.stringify(B?.[k]));
      fails.push(`${id} · ${s.phase}: ${keys.join(', ')}`);
    }
    for (const p of players.slice(1)) { try { const act = G.botAct?.(G.phoneView(s, p.pid, clock), Math.random); if (act) G.act(s, p.pid, act, clock); } catch {} }
    clock += 800; try { G.tick?.(s, clock, Math.random); } catch {}
    if (step % 60 === 59) try { G.hostAct?.(s, 'next', clock, Math.random); } catch {}
  }
}
Date.now = realNow;
console.log(fails.length ? 'Views that change with time alone:\n  ' + fails.join('\n  ') : 'all TV views steady');
console.log('fails', fails.length);
if (fails.length) process.exit(1);
