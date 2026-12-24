import { E } from '../kit.mjs';
// How far off Nora ends up each round: hue, strength, light.
const OFF = [[5, -4, 2], [-14, 8, -5], [3, 3, 2], [7, -5, 3], [4, 2, -2]];
let done = '';
const wheel = async (F, to) => { let [wx, wy, ww] = await F.box('#shw'); const at = (h, s) => [wx + (s / 100) * (ww / 2) * Math.sin(h * Math.PI / 180), wy - (s / 100) * (ww / 2) * Math.cos(h * Math.PI / 180)];
  const ev = (t, x, y) => F.ph.evaluate(([t, x, y]) => { const W = document.querySelector('#shw'); W.setPointerCapture = () => {}; __finger(x, y, t !== 'pointerup'); W.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, isPrimary: true, bubbles: true })); }, [t, x, y]);
  const d = to.h > 180 ? -1 : 1, path = [[to.h - d * 70, 55, 0], [to.h + d * 16, Math.min(96, to.s + 12), 0.9], [to.h, to.s, 0.7]], p0 = at(path[0][0], path[0][1]); await F.to(...p0, 0.5); await ev('pointerdown', ...p0);
  for (let i = 1; i < path.length; i++) { const [h0, s0] = path[i - 1], [h1, s1, t] = path[i], n = Math.round(t * 30); for (let k = 1; k <= n; k++) { const e = k / n, u = e < 0.5 ? 2 * e * e : 1 - (-2 * e + 2) ** 2 / 2; [wx, wy, ww] = await F.box('#shw'); F.pos = at(h0 + (h1 - h0) * u, s0 + (s1 - s0) * u); await ev('pointermove', ...F.pos); await F.run(0.034); } await F.run(0.2); }
  await ev('pointerup', ...F.pos); await F.run(0.3);
  const [lx, ly, lw] = await F.box('#shl'), X = l => lx - lw / 2 + 14 + ((l - 5) / 90) * (lw - 28); await F.to(X(55), ly, 0.4); await F.ph.evaluate(() => __finger(null, null, true));
  for (let k = 1; k <= 22; k++) { const l = 55 + (to.l - 55) * (1 - (1 - k / 22) ** 2); F.pos = [X(l), ly]; await F.ph.evaluate(([x, y, l]) => { __finger(x, y); const L = document.querySelector('#shl'); L.value = l; L.dispatchEvent(new Event('input')); }, [X(l), ly, Math.round(l)]); await F.run(0.034); }
  await F.ph.evaluate(() => __finger(null, null, false)); await F.run(0.4); await F.tap('#shgo', 0.45); await F.run(0.4); F.hideFinger(); };
export default { tick: async (F, step, el) => { if (!step.startsWith('match') || done === step || !await F.ph.$('#shgo') || await F.ph.evaluate(() => !__P.v || __P.v._listen)) return false; done = step; const i = +step.split(':')[1] - 1; await F.run(i ? 2.6 : 0.8);
    const h = await F.tv.evaluate(() => __game().phoneView(__st(), 'bot-v0').hint); const o = OFF[i] || [0, 0, 0]; await wheel(F, { h: h.h + o[0], s: Math.max(5, Math.min(98, h.s + o[1])), l: Math.max(8, Math.min(92, h.l + o[2])) }); return true; }, edit: E(`
  match:1 .9 2.2 full quiet
  match:1 3.2 4.7 tv quiet | .1 A drawing appears on the TV and one part of it is named.
  match:1 15.1 6.7 phone quiet | .1 Mix that exact color on your phone with the color wheel and the light slider, then lock it in.
  reveal:1 1.6 9.2 tv quiet | .4 The closer your color, the more you score. | 5.4 The closest match gets a bonus.
  match:2 .2 4.4 tv
  reveal:2 4.6 5.2 tv quiet
  look:1 .7 5.6 tv
  match:3 .6 5 tv,2:both
  reveal:3 4.7 6.6 tv
  match:4 .4 6.8 tv,3.6:both big
  reveal:4 .4 9.6 tv
  over:1 1.6 8.2 tv
`) };
