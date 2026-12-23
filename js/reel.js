// The highlight reel (22 Dec, Tom: "is there anything we can show/replay on screen afterwards?"): after the winner's podium
// and before the final results, two or three moments from the game just played, redrawn from what happened (no recorded
// video). It plays by itself, never longer than REEL_MAX, and any button on the remote ends it (js/tv.js playReel).
//
// A game keeps what it needs as it goes (s.reel) and exports reel(s) → [{ kind, ms, html, beats }], best moment last.
// Everything moves by CSS (css/reel.css): --s is when the moment starts, and at(ms) starts a piece that long into it, so the
// whole reel is one still page the box only has to composite. beats: [[ms into the moment, sound], …].
import { esc } from './ui.js';
export const REEL_MAX = 15000, LEAD = 1000;
const CSS_V = '2026-12-23-reel3';

export const at = ms => `--d:calc(var(--s) + ${Math.round(ms)}ms)`;
export const face = (name, mood = 'happy', cls = '', style = '') => `<i class="rface ${cls}" data-face="${esc(name)}" data-mood="${mood}" style="${style}"></i>`;
export const kicker = t => `<h3 class="rkick rin" style="${at(100)}">${esc(t)}</h3>`;

// The moment most games need (23 Dec): what was asked, one player's words large on a card, who wrote them, and the faces of
// everyone it got, popping in one by one. pic: a picture's address, art: a drawing (svg), beside the words. crowd: names, mood: how those faces look; end: the last sound.
export function quote({ kick, ask = '', pic = '', art = '', text, by = [], byLine = 'Written by', mid = '', crowd = [], mood = 'happy', foot = '', tone = '', end = 'laugh', ms = 4600 }) {
  const n = text.length, who = by.length ? `<div class="rwho rin" style="${at(1300)}">${by.length <= 2 ? by.map(w => face(w)).join('') : ''}<span>${byLine ? esc(byLine) + ' ' : ''}${by.map(esc).join(' &amp; ')}</span></div>` : mid ? `<div class="rwho rmid rslam" style="${at(1300)}">${esc(mid)}</div>` : '';
  return { kind: pic || art ? `lie rm-pic${ask ? ' rm-ask' : ''}` : 'lie', ms, beats: [[700, 'stamp'], ...crowd.slice(0, 6).map((_, i) => [1900 + i * 140, 'pop']), [3000, end]],
    html: `${kicker(kick)}${pic ? `<img class="rpic rin" style="${at(250)}" src="${pic}" alt="">` : art ? `<div class="rpic rart rin" style="${at(250)}">${art}</div>` : ''}${ask ? `<div class="rfact rin" style="${at(250)}"><span>${esc(ask)}</span></div>` : ''}<div class="rcard rslam ${tone} ${n > 60 ? 'xlong' : n > 20 ? 'long' : ''}" style="${at(700)}">${esc(text)}</div>${who}
      <div class="rgot ${crowd.length > 7 ? 'many' : ''}">${crowd.slice(0, 12).map((c, i) => `<span class="rslam" style="${at(1900 + i * 140)}">${face(c, mood)}<b>${esc(c)}</b></span>`).join('')}</div>${foot ? `<div class="rfoot rslam" style="${at(3000)}">${esc(foot)}</div>` : ''}` };
}

// Lays the moments end to end. Too long for REEL_MAX: the earliest go first, because the best one is last.
export function buildReel(moments) {
  const list = (moments || []).filter(m => m?.html && m.ms > 0);
  while (list.length && LEAD + list.reduce((t, m) => t + m.ms, 0) > REEL_MAX) list.shift();
  if (!list.length) return null;
  let t = LEAD; const beats = [[0, 'whoosh']], parts = [], bars = [];
  for (const m of list) {
    parts.push(`<section class="rm rm-${m.kind}" style="--s:${t}ms;--len:${m.ms}ms">${m.html}</section>`);
    bars.push(`<i style="--s:${t}ms;--len:${m.ms}ms;flex:${m.ms}"><b></b></i>`);
    for (const [ms, name] of m.beats || []) beats.push([t + ms, name]);
    t += m.ms;
  }
  return { ms: t, beats, html: `<div class="rbox"><h2 class="rlead">Highlights</h2><div class="rbars">${bars.join('')}</div>${parts.join('')}<p class="rskip">Press any button to skip</p></div>` };
}
// The stylesheet, and any pictures the reel needs, fetched while the podium is still up.
export function warmReel(reel) {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('css-reel')) document.head.append(Object.assign(document.createElement('link'), { id: 'css-reel', rel: 'stylesheet', href: new URL('../css/reel.css?v=' + CSS_V, import.meta.url).href }));
  warmReel.keep = [...new Set([...(reel?.html || '').matchAll(/src="(art\/[^"]+)"/g)].map(m => m[1]))].map(u => { const im = new Image(); im.src = u; im.decode?.().catch(() => {}); return im; });
}
