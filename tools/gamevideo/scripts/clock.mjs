import { E } from '../kit.mjs';
// Nora counts well, not perfectly: how far off she stops each round, in ms.
const OFF = [180, -420, 260, 70]; let done = '';
export default { tick: async (F, step) => { if (!step.startsWith('run') || done === step) return false;
  const left = await F.tv.evaluate(() => { const s = __st(); return s.rounds[s.i].target * 1000 - (Date.now() - s.goAt); }) + OFF[+step.split(':')[1] - 1];
  if (left > 520 || !await F.ph.$('#ckstop')) return false; done = step; await F.press('#ckstop', 0.35); await F.run(0.4); F.hideFinger(); return true; }, edit: E(`
  ready:1 .7 2.6 full quiet
  ready:1 20 7.4 tv,4.4:both | .1 The TV names a time, like 9 seconds. | 3.9 A clock starts, then vanishes.
  run:1 0 10 tv,3.4:both,5:phone quiet | .8 Count in your head and tap STOP on your phone as close to that time as you can.
  result:1 11.6 7 tv | .4 Closest scores 300, then 200, then 100.
  ready:2 6 8 tv,5:both | .1 Watch for Blind rounds with no clock at all, and Decoy rounds where the clock on screen is lying.
  run:2 0 9 both
  result:2 13 6 tv
  ready:4 3.6 4 tv big quiet | .2 The last round is double points.
  run:4 14 6 both
  result:4 8 8 tv
  over:1 .3 8 tv
`) };
