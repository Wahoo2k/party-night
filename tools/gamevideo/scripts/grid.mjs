import { E } from '../kit.mjs';
import { trace } from '../../../js/games/grid.js';
const said = new Set();
export default { think: { play: 1.6 }, do: { word: async (F, a) => { if (said.has(a.w) || a.w.length < 4) { return true; } said.add(a.w); const path = trace(await F.ph.evaluate(() => __P.v.grid), a.w); if (!path) return true; await F.run(0.4); await F.drag('#wsg', path.map(i => `#wsg [data-i="${i}"]`), 0.18); await F.run(0.6); F.hideFinger(); return true; } }, edit: E(`
  ready:1 .9 2.2 full quiet
  play:1 0 6 tv,2:both quiet | .1 A grid of letters appears on the TV and on your phone.
  play:1 8.8 5.8 both,.2:phone quiet | .1 Make words by dragging or tapping through letters that touch, in any direction.
  play:1 21 4.6 phone quiet | .3 Use each tile once per word.
  play:1 27.3 5.6 phone quiet | .1 Three letters or more. | 2.4 Longer words score more.
  play:1 44.8 4.8 tv
  play:1 62 3.8 both
  pick:1 .8 6.2 both,.3:phone quiet | .1 A word that nobody else found scores double, or triple if you starred it when time was up.
  result:1 .8 7 tv
  result:1 14 6 tv
  result:1 33.6 6.2 tv big
  over:1 1.2 9.4 tv
`) };
