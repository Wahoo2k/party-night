// The hidden-role reveal card (1 Dec, from Imposter to Act Natural and Inside Job): a card with the secret role's
// drawing flips over to show who it was, then a stamp lands: CAUGHT, ESCAPED, STOLE IT…
import { esc } from './ui.js';
import { IMPOSTER_ART } from './games/imposter.js';
// 3 Dec (Tom: "better reveal… more dramatic. This should be the design method across all games"): the card first plays
// big in the middle of a darkened screen ("Who was it?" → it turns over → the stamp lands), then settles into its
// place on the result screen. A redraw doesn't replay it (js/tv.js settles what was already showing).
export function revealCard(names, stamp, good, art = IMPOSTER_ART, sub = '') {
  const card = revealCardSmall(names, stamp, good, art, sub);
  return `<div class="ipstage"><p class="ipq">Who was it?</p>${card.replace('class="ipreveal', 'class="ipreveal big')}</div>${card}`;
}
function revealCardSmall(names, stamp, good, art, sub) {
  const list = (Array.isArray(names) ? names : [names]).filter(Boolean);
  return `<div class="ipreveal ${good ? 'caught' : 'escaped'}"><div class="ipcard"><div class="ipfront">${art}</div><div class="ipback">${list.length > 1 ? `<div class="ipfew">${list.map(n => `<i class="ipbig" data-face="${esc(n)}"></i>`).join('')}</div>` : `<i class="ipbig" data-face="${esc(list[0] || '')}"></i>`}<b>${list.map(esc).join(' & ')}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div><div class="ipstamp">${esc(stamp)}</div></div>`;
}
