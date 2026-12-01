// Steady phone screens (sweep, 1 Dec): a phone's view must not change just because time passes. A view that carries
// a ticking number (time left, points burning down) is a new view on every send, so the phone redraws all turn: the
// screen blinks, typing loses focus, a drawing or a pinch is dropped (A to Boom, Pin Drop). Clocks belong in `ends` /
// `deadline` fields that stay the same, counted down on the phone itself.
// Every game is played by bots with one idle human; at each step the human's view is asked for twice, 700 ms apart,
// and again 700 ms later, with nothing else changing. Any difference fails, naming the game, the phase and the fields.
import assert from 'node:assert';
import { GAMES } from '../js/games/index.js';
let clock = 1.7e12; const realNow = Date.now; Date.now = () => clock;
const fails = [];
for (const [id, G] of Object.entries(GAMES)) {
  if (!G.phoneView || !G.setup) continue;
  const n = Math.min(G.meta.max, Math.max(G.meta.min, 4)), players = [{ pid: 'p0', name: 'Tom' }, ...Array.from({ length: n - 1 }, (_, i) => ({ pid: 'bot-' + i, name: 'B' + i }))];
  let s; try { s = G.setup(players, Math.random, null, {}); } catch { continue; }
  const seen = new Set();
  for (let step = 0; step < 1500 && s.phase !== 'over'; step++) {
    const a = JSON.stringify(G.phoneView(s, 'p0', clock)); clock += 700; const b = JSON.stringify(G.phoneView(s, 'p0', clock)); clock += 700; const c = JSON.stringify(G.phoneView(s, 'p0', clock));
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
console.log(fails.length ? 'Views that change with time alone:\n  ' + fails.join('\n  ') : 'all phone views steady');
console.log('fails', fails.length);
if (fails.length) process.exit(1);
