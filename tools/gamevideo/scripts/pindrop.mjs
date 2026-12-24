import { E } from '../kit.mjs';
// Where Nora taps: the part of the world she jumps to first, then how far off she is.
const STOPS = ['the Eiffel Tower', 'Machu Picchu', 'Mount Fuji', 'the Cape of Good Hope', 'the Sydney Opera House'];
const AIM = [[2, 2.294, 48.858, 0.5, -0.3], [1, -72.545, -13.163, 4, 7], [4, 138.727, 35.361, -1, 0.6], [3, 18.474, -34.357, 2, 1.5], [5, 151.215, -33.857, -0.7, 0.4]];
let done = '';
export default { patch: [['js/games/pindrop.js', 'const order = shuffle(pool.filter(i => !ALL[i][6]), rnd).slice(0, n);', `const order = ${JSON.stringify(STOPS)}.map(t => ALL.findIndex(p => p[0] === t)).slice(0, n);`], ['js/games/pinmap.js', '  const S = () => fitScale(', '  window.__toC = ll => { const r = cv.getBoundingClientRect(), b = box(), q = o.toXY(ll); return [r.left + (q[0] - b[0]) / b[2] * r.width, r.top + (q[1] - b[1]) / b[3] * r.height]; };\n  const S = () => fitScale(']],
  tick: async (F, step, el) => { if (!step.startsWith('place') || done === step || !await F.ph.$('#pdlock') || await F.ph.evaluate(() => !__P.v || __P.v._listen)) return false; done = step; const [chip, lon, lat, dx, dy] = AIM[+step.split(':')[1] - 1]; if (step !== 'place:1' && el < 4) await F.run(4 - el);
    await F.run(0.8); await F.tap(`[data-jump="${chip}"]`, 0.4); await F.run(1.3); await F.tap('#zin', 0.3); await F.run(0.8);
    const [x, y] = await F.ph.evaluate(([a, b]) => __toC([a, b]), [lon + dx, lat + dy]), r = await F.box('#pdpad'); const X = Math.max(r[0] - r[2] / 2 + 12, Math.min(r[0] + r[2] / 2 - 12, x)), Y = Math.max(r[1] - r[3] / 2 + 12, Math.min(r[1] + r[3] / 2 - 12, y));
    await F.to(X, Y, 0.6); const ev = t => F.ph.evaluate(([t, x, y]) => { __finger(null, null, t !== 'pointerup'); document.querySelector('#pdpad canvas').dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: x, clientY: y })); }, [t, X, Y]);
    await ev('pointerdown'); await F.run(0.12); await ev('pointerup'); await F.run(1.1); await F.tap('#pdlock', 0.4); await F.run(0.4); F.hideFinger(); return true; }, edit: E(`
  place:1 .7 2.6 full quiet
  place:1 12.6 6.7 tv,3.6:phone quiet | .2 The TV names a place, like the Eiffel Tower. | 3.9 On your phone, tap the map where you think it is.
  reveal:1 .4 10.6 tv quiet | .5 Everyone's pins land on the TV, then the real spot is shown. | 5.6 The closer your pin, the more points: up to 1,000 for a bullseye.
  place:2 .8 9.4 both,3.4:phone quiet | 3.5 Pinch to zoom in, drag to move the map, then lock it in.
  reveal:2 9.6 6.4 tv
  place:3 .6 8.4 both
  place:4 .7 5.4 tv
  reveal:4 .6 7.6 tv
  place:5 7 5.4 tv
  reveal:5 .5 8.8 both
  over:1 1 8 tv big
`) };
