import { E } from '../kit.mjs';
export default { tunes: {"title": "bed-think-comic", "*": "", "pick": "bed-think-comic", "over": "music-win"}, think: { 'pick:1': 4.4 }, nora: (v, a) => (a && a.type === 'pick' && window.__mine ? { type: 'pick', cards: window.__mine } : a && a.type === 'pick' ? (window.__mine = a.cards, a) : a), do: {
  // Two cards from the hand, in order, then lock in.
  pick: async (F, a) => { for (const id of a.cards) { const q = await F.ph.evaluate(id => { const v = __P.v, i = v.hand.findIndex(c => c.id === id), b = document.querySelectorAll('.nch')[i]; b.id = 'gvh' + i; return '#gvh' + i; }, id); await F.tap(q, 0.6); await F.run(0.5); } await F.tap('#ncgo', 0.5); await F.run(0.4); F.hideFinger(); } }, edit: E(`
  pick:1 .7 2.6 full quiet
  pick:1 14.2 11.2 tv,2.6:phone,10.4:both | .1 Everyone gets a secret situation on their phone. | 3.6 Make yours out of two sounds from your hand, in order.
  guess:1 0 9 tv,5:both | .1 The TV plays each player's sounds. | 5.2 Everyone else picks which of four situations it was.
  show:1 0 8.6 tv,6:both | 3.7 Right guesses score, and you score for everyone who gets yours.
  guess:2 0 9 both,5.6:phone
  show:2 0 8.4 tv
  guess:5 0 9 tv big
  show:5 0 7 tv,4.6:both
  over:1 .3 7.8 tv
`) };
