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
// Only the full-screen part, for games whose result screen already says who it was.
export function revealStage(names, stamp, good, art = IMPOSTER_ART, sub = '', q = 'Who was it?') {
  const card = revealCardSmall(names, stamp, good, art, sub);
  return `<div class="ipstage"><p class="ipq">${esc(q)}</p>${card.replace('class="ipreveal', 'class="ipreveal big')}</div>`;
}
function revealCardSmall(names, stamp, good, art, sub) {
  const list = (Array.isArray(names) ? names : [names]).filter(Boolean);
  return `<div class="ipreveal ${good ? 'caught' : 'escaped'}"><div class="ipcard"><div class="ipfront">${art}</div><div class="ipback">${list.length > 1 ? `<div class="ipfew">${list.map(n => `<i class="ipbig" data-face="${esc(n)}"></i>`).join('')}</div>` : `<i class="ipbig" data-face="${esc(list[0] || '')}"></i>`}<b>${list.map(esc).join(' & ')}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></div><div class="ipstamp">${esc(stamp)}</div></div>`;
}

// Voters' characters slamming down on the answer they picked (3 Dec, from Bracket Battle to every voting game).
// d: when the first one lands (CSS time, e.g. '1.2s'), so it can follow a game's own reveal timing.
export function voterFaces(names, d = '0.4s') {
  const list = (names || []).filter(Boolean);
  return list.length ? `<div class="vslam" style="--d:${d}">${list.map((n, j) => `<i class="sfmini fa-slam" style="--j:${j}" data-face="${esc(n)}" title="${esc(n)}"></i>`).join('')}</div>` : '';
}

// A big moment that isn't a hidden role (3 Dec): a card turns over full screen to show a result, then a stamp.
// quick: a shorter version for moments that come one after another (each case in Pick a Case).
export function momentStage(q, front, back, stamp, good, quick = false) {
  return `<div class="ipstage ${quick ? 'quick' : ''}"><p class="ipq">${esc(q)}</p><div class="ipreveal big ${good ? 'caught' : 'escaped'}"><div class="ipcard"><div class="ipfront">${front}</div><div class="ipback">${back}</div></div>${stamp ? `<div class="ipstamp">${esc(stamp)}</div>` : ''}</div></div>`;
}
