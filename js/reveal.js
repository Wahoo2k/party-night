// The hidden-role reveal card (1 Dec, from Category Crasher to Odd Hand Out and Crooked Crew): a card with the secret role's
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
// quick: a shorter version for moments that come one after another (each safe in Crack the Safe).
export function momentStage(q, front, back, stamp, good, quick = false) {
  return `<div class="ipstage ${quick ? 'quick' : ''}"><p class="ipq">${esc(q)}</p><div class="ipreveal big ${good ? 'caught' : 'escaped'}"><div class="ipcard"><div class="ipfront">${front}</div><div class="ipback">${back}</div></div>${stamp ? `<div class="ipstamp">${esc(stamp)}</div>` : ''}</div></div>`;
}

// Head-to-head slam (5 Dec, from looking at other TV party games): two characters slam in from each side, VS lands between
// them. Plays once, full screen, about three seconds (js/tv.js hoistStages), and never waits for a hold.
export function versusStage(a, b, sub = '') {
  return `<div class="ipstage quick vsslam"><div class="vsrow"><div class="vsside l"><i class="vsface" data-face="${esc(a)}"></i><b>${esc(a)}</b></div><b class="vsx">VS</b><div class="vsside r"><i class="vsface" data-face="${esc(b)}"></i><b>${esc(b)}</b></div></div>${sub ? `<p class="ipq">${esc(sub)}</p>` : ''}</div>`;
}

// Slow-motion replay of a close finish (5 Dec): the top two race to a finish line in slow motion, the winner by a
// hair. rows: [{ name, v }] with v in ms, smaller is better (a reaction time, or how far off the target). Nothing when
// the top two aren't within 'close' ms of each other. d: when the replay starts (CSS time).
export function slowmoHtml(rows, close = 150, d = '0.4s', what = 'by') {
  const r = (rows || []).filter(x => Number.isFinite(x.v)).sort((a, b) => a.v - b.v).slice(0, 2);
  if (r.length < 2 || r[1].v - r[0].v > close) return '';
  const max = Math.max(1, r[1].v), gap = ((r[1].v - r[0].v) / 1000).toFixed(2);
  return `<div class="slowmo" style="--d:${d}"><p><b>📼 Instant replay</b> · slow motion</p>${r.map((x, i) => `<div class="smlane"><div class="smgo" style="--t:${(1.6 + 2.4 * (x.v / max)).toFixed(2)}s"><i class="sfmini smrun" data-face="${esc(x.name)}"></i></div><span>${esc(x.name)}</span></div>`).join('')}<div class="smline"></div><p class="smwin"><b>${esc(r[0].name)}</b> ${what} ${gap}s!</p></div>`;
}

// Full-room reveals (5 Dec): split n items into even pages of at most six: [[start, end], …].
export const pageOf = (n, max = 6) => { const per = Math.ceil(n / Math.max(1, Math.ceil(n / max))), out = []; for (let a = 0; a < n; a += per) out.push([a, Math.min(n, a + per)]); return out; };

// How long each spotlit row holds the middle of the screen (js/tv.js spotRow), for games that time their own phones and
// host lines to the TV's beats.
export const SPOT_GAP = 2600;
// Vote spotlight (10 Dec, Tom: "make the voting reveal exciting across all games"): put these attributes on a result row
// that has a data-beat and the voters' faces in it (voterFaces). As the row's beat lands the TV plays it big in the
// middle of the screen (js/tv.js spotRow). face: the player voted for (or ''), title: what was voted for,
// stamp: { stamp: 'FAKER!', good: true } for the deciding row. unit: what the count says instead of 'votes' ('guessed it').
export function spotRowAttrs(face, title, stamp = null, unit = '') {
  return `data-spot="${esc(title || '')}"${unit ? ` data-spot-unit="${esc(unit)}"` : ''}${face ? ` data-spot-face="${esc(face)}"` : ''}${stamp?.stamp ? ` data-spot-stamp="${esc(stamp.stamp)}" data-spot-tone="${stamp.good ? 'good' : 'bad'}"` : ''}`;
}
