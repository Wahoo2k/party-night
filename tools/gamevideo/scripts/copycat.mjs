import { E } from '../kit.mjs';
let done = '';
// Who slips in which round, so the hearts run out one player at a time.
const SLIP = '{ Ben: [2, 4, 5], Fay: [3, 5, 6], Cleo: [4, 6, 7], Eli: [3, 6, 7] }';
export default { tunes: {"title": "bed-think-kids", "*": "bed-think-kids", "show": "", "input": "", "over": "music-win"}, bots: `(name, s, v, a) => { if (!a || a.type !== 'tap') return a; const L = ${SLIP}[name] || [], n = v._p.length - 1, right = v._p[v.progress]; const bad = (L.includes(n) || n > L.at(-1)) && v.progress >= Math.min(1, v._p.length - 1); return { type: 'tap', k: bad ? (right + 1) % 6 : right, _now: true }; }`,
  tick: async (F, step, el) => { if (!step.startsWith('input')) return false; if (done === step || el < 0.5) { await F.run(0.05); return true; } done = step;
  const pat = await F.tv.evaluate(() => __st().pattern);
  for (const [i, k] of pat.entries()) { if (!await F.ph.$(`[data-k="${k}"]`)) break; await F.press(`[data-k="${step === 'input:6' && i === 5 ? (k + 1) % 6 : k}"]`, 0.27); await F.run(0.12); }
  F.hideFinger(); return true; }, edit: E(`
  show:1 .7 2.6 full quiet
  show:1 13.8 3.2 tv quiet | .1 The TV lights up a pattern of animals, each with its own call.
  input:1 0 3 both,.2:phone quiet | .9 Copy it on your phone in the same order.
  result:1 0 4 both,1:tv
  show:2 2.6 4.4 tv quiet | .4 Every round the pattern gets one longer.
  input:2 0 3 both,.2:phone
  result:2 0 5 tv quiet | 1.2 A mistake costs a heart.
  show:5 2.4 6.6 tv
  input:5 0 6 both,.3:phone
  result:5 0 5 both,1.6:tv
  show:7 2.4 6.6 tv big
  input:7 0 4.6 both,.2:phone big
  result:7 0 7.2 tv big | 1.6 Whoever copies the longest pattern wins.
  over:1 1.5 9.3 tv
`) };
