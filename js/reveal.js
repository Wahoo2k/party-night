// The hidden-role reveal card (1 Dec, from Imposter to Act Natural and Inside Job): a card with the secret role's
// drawing flips over to show who it was, then a stamp lands: CAUGHT, ESCAPED, STOLE IT…
import { esc } from './ui.js';
import { IMPOSTER_ART } from './games/imposter.js';
export function revealCard(names, stamp, good, art = IMPOSTER_ART, sub = '') {
  const list = (Array.isArray(names) ? names : [names]).filter(Boolean);
  return `<div class="ipreveal ${good ? 'caught' : 'escaped'}"><div class="ipcard"><div class="ipfront">${art}</div><div class="ipback">${list.length > 1 ? `<div class="ipfew">${list.map(n => `<i class="ipbig" data-face="${esc(n)}"></i>`).join('')}</div>` : `<i class="ipbig" data-face="${esc(list[0] || '')}"></i>`}<b>${list.map(esc).join(' & ')}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div><div class="ipstamp">${esc(stamp)}</div></div>`;
}
