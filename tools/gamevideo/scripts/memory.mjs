import { E } from '../kit.mjs';
let done = '';
export default { tick: async (F, step, el) => { if (!step.startsWith('play') || done === step || el < 1) return false; done = step;
  const cards = await F.tv.evaluate(() => __st().cards), at = {}; cards.forEach((c, i) => (at[c] ||= []).push(i)); const pairs = Object.values(at);
  // One honest mistake first, then the pairs, a little slower on the last ones.
  const plan = [[pairs[0][0], pairs[1][0]], pairs[0], pairs[2], pairs[1], ...pairs.slice(3)];
  for (const [n, p] of plan.entries()) { for (const i of p) { for (let t = 0; t < 30 && !await F.ph.$(`[data-i="${i}"]`); t++) await F.run(0.1); if (!await F.ph.$(`[data-i="${i}"]`)) break; await F.tap(`[data-i="${i}"]`, n > 3 ? 0.6 : 0.4); await F.run(0.35); } await F.run(n === 0 ? 1.3 : 0.4 + n * 0.12); }
  F.hideFinger(); return true; }, edit: E(`
  look:1 .7 2.6 full quiet
  look:1 10.2 6.6 tv | .1 The TV shows the animal cards face up for a few seconds. | 4.4 Remember where they are.
  play:1 0 9.4 both,1.6:phone | .1 Then the same cards lie face down on every phone, and everyone hunts for pairs at the same time. | 6.9 Tap two cards to flip them.
  play:1 9.4 10 phone,5:both | .4 A matching pair is a point. | 6 Clear your board first for two more points.
  play:1 20 9 tv
  result:1 0 5.8 tv
  over:1 .3 8 tv
`) };
