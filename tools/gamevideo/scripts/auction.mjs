import { E } from '../kit.mjs';
export default { think: { duel: 2.5 }, do: { bid: async (F, a) => { const q = await F.ph.evaluate(n => { const b = [...document.querySelectorAll('[data-bid]')]; if (!b.length) return null; b.sort((x, y) => Math.abs(x.dataset.bid - n) - Math.abs(y.dataset.bid - n)); return `[data-bid="${b[0].dataset.bid}"]`; }, a.amount); if (!q) return true; await F.tap(q, 0.3).catch(() => {}); await F.run(0.4); F.hideFinger(); return true; } }, edit: E(`
  brief:1 .9 2.2 full quiet
  brief:1 3.2 8 tv quiet | .1 Everyone gets $1,000 and the same job: build a pool, a team, a pizza, a heist crew.
  bid:1 2.8 9 tv,3.6:both quiet | .2 Lots come up one at a time and the bidding is live. | 3.7 Tap to raise, or tap "I'm out".
  sold:1 .2 4.8 tv quiet | .1 When nobody raises: going once, going twice, sold.
  bid:3 .3 5.6 tv
  sold:3 2.8 3.6 tv
  inspect:1 .5 7.4 tv quiet | .2 At the end the client inspects each build: stars for quality and for each thing they asked for.
  inspect:5 1 5.6 both quiet
  duel:2 .3 4.2 both quiet | .1 The room votes, and the client's stars plus the votes pick each winner.
  duelEnd:2 .3 4.8 tv quiet
  final:1 .3 8.4 tv big
  over:1 1.8 8 tv
`) };
